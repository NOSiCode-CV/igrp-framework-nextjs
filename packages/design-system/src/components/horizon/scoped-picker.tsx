"use client"

import { useId, useState, type KeyboardEvent } from "react"

import { cn } from "./cn.js"
import { igrpFormatMessage, useIGRPi18n, useIGRPLocale } from "../../i18n/index.js"
import { Input } from "../primitives/input.js"
import { IGRPBadge } from "./badge.js"
import { IGRPInlineError } from "./feedback-states.js"
import { IGRPDialogFormFooter, IGRPFormDialog } from "./form-dialog.js"
import { IGRPIcon } from "./icon/index.js"
import { IGRPCombobox } from "./input/combobox.js"
import { IGRPDateField } from "./input/date-field.js"
import { IGRPTextarea } from "./input/textarea.js"

// Canvas «Horizon Templates v3 · Organismos», board «IGRPScopedPickerDialog», and Centro de Aplicações v3
// M22 «Atribuir perfis» (IGRPAssignmentDialog). The scope comes first; the list explains itself until then.

type IGRPScopedPickerDialogProps<T> = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** «Atribuir perfis a Rui Tavares». Also names the listbox. */
  title: string
  description?: string
  /** «Departamento»: labels the scope combobox. */
  scopeLabel: string
  scopes: { value: string; label: string }[]
  /** Controlled scope; without it the dialog keeps its own. */
  scope?: string
  onScopeChange?: (scope: string) => void
  /** Defaults to "alpha". */
  sortScopes?: "alpha" | "none"
  /** The items of the chosen scope; load them on `onScopeChange`. */
  items: T[]
  getId: (item: T) => string
  getLabel: (item: T) => string
  getDescription?: (item: T) => string | undefined
  /** Initial selection, applied each time the dialog opens. */
  selected: string[]
  loading?: boolean
  loadError?: { message?: string; onRetry: () => void }
  /** Defaults to the catalog's «Não há itens neste âmbito.». */
  emptyText?: string
  /** A rejection keeps the dialog open with an inline error; success closes it. */
  onConfirm: (scope: string, ids: string[]) => Promise<void>
  /** A function receives the number of selected items: «Atribuir perfil» / «Atribuir perfis». */
  confirmLabel: string | ((count: number) => string)
  cancelLabel?: string
}

type IGRPAssignmentDialogProps<T> = Omit<IGRPScopedPickerDialogProps<T>, "onConfirm"> & {
  /** Ids already assigned: checked, marked «Já atribuído», not removable here. */
  assigned?: string[]
  /** Shows «Válido até» (ISO date, empty = no expiry). */
  showValidity?: boolean
  /** Shows «Motivo (opcional)». */
  showReason?: boolean
  /** `ids` holds only the new picks. */
  onConfirm: (scope: string, value: { ids: string[]; validUntil?: string; reason?: string }) => Promise<void>
}

/** Lowercase, without accents: «formacao» finds «formação». Same as IGRPFacetFilter. */
const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

/** Arrows, Home and End move focus between options (same as IGRPFacetFilter). */
const onListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
  const options = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("[role=option]"))
  const index = options.indexOf(document.activeElement as HTMLElement)
  const next =
    event.key === "ArrowDown"
      ? options[Math.min(index + 1, options.length - 1)]
      : event.key === "ArrowUp"
        ? options[Math.max(index - 1, 0)]
        : event.key === "Home"
          ? options[0]
          : event.key === "End"
            ? options[options.length - 1]
            : undefined
  if (next) {
    event.preventDefault()
    next.focus()
  }
}

type CoreProps<T> = Omit<IGRPScopedPickerDialogProps<T>, "onConfirm"> & {
  assignment?: { assigned: string[]; showValidity: boolean; showReason: boolean }
  submit: (scope: string, ids: string[], extra: { validUntil?: string; reason?: string }) => Promise<void>
}

/** @internal Both dialogs: scope, list, selection, footer and the confirm round trip. */
function ScopedPickerCore<T>({
  open,
  onOpenChange,
  title,
  description,
  scopeLabel,
  scopes,
  scope: scopeProp,
  onScopeChange,
  sortScopes = "alpha",
  items,
  getId,
  getLabel,
  getDescription,
  selected,
  loading = false,
  loadError,
  emptyText,
  confirmLabel,
  cancelLabel,
  assignment,
  submit,
}: CoreProps<T>) {
  const i18n = useIGRPi18n()
  const t = i18n.scopedPicker
  const locale = useIGRPLocale()
  const formId = useId()
  const assigned = assignment ? assignment.assigned : []

  const [ownScope, setOwnScope] = useState("")
  const scope = scopeProp ?? ownScope
  const [picked, setPicked] = useState(selected)
  const [query, setQuery] = useState("")
  const [validUntil, setValidUntil] = useState<string | null>(null)
  const [reason, setReason] = useState("")
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  // Each opening starts from `selected` again (adjusting state on a prop change, not an effect).
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setPicked(selected)
      setQuery("")
      setValidUntil(null)
      setReason("")
      setFailed(false)
    }
  }

  const changeScope = (next: string) => {
    if (next === scope) return
    if (scopeProp === undefined) setOwnScope(next)
    // Ids from another scope mean nothing in this one.
    setPicked([])
    setQuery("")
    onScopeChange?.(next)
  }

  const scopeOptions =
    sortScopes === "alpha" ? [...scopes].sort((a, b) => a.label.localeCompare(b.label, locale)) : scopes

  const isAssigned = (id: string) => assigned.includes(id)
  const newIds = picked.filter((id) => !isAssigned(id))
  const count = newIds.length
  const blocked = !scope || loading || Boolean(loadError) || count === 0

  const toggle = (id: string) => {
    if (isAssigned(id)) return
    setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id])
  }

  const needle = fold(query.trim())
  const shown =
    assignment && needle
      ? items.filter((item) =>
          fold(`${getLabel(item)} ${(getDescription && getDescription(item)) || ""}`).includes(needle)
        )
      : items

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pending || blocked) return
    setFailed(false)
    setPending(true)
    const extra = assignment
      ? {
          validUntil: (assignment.showValidity && validUntil) || undefined,
          reason: (assignment.showReason && reason.trim()) || undefined,
        }
      : {}
    submit(scope, newIds, extra).then(
      () => {
        setPending(false)
        onOpenChange(false)
      },
      (error: unknown) => {
        setPending(false)
        // The catalog message, never `error.message`; reportError reaches the global handlers.
        setFailed(true)
        if (typeof globalThis.reportError === "function") globalThis.reportError(error)
        else console.error("IGRPScopedPickerDialog onConfirm failed:", error)
      }
    )
  }

  const listState = !scope ? (
    <p className="rounded-inner border border-dashed px-3 py-6 text-center text-sm text-muted-foreground">
      {igrpFormatMessage(t.scopeFirst, { scope: scopeLabel })}
    </p>
  ) : loading ? (
    <p role="status" className="px-3 py-6 text-center text-sm text-muted-foreground">
      {t.loading}
    </p>
  ) : loadError ? (
    <IGRPInlineError
      message={loadError.message ?? i18n.combobox.loadError}
      onRetry={loadError.onRetry}
      retryLabel={i18n.combobox.retry}
    />
  ) : items.length === 0 ? (
    <p className="px-3 py-6 text-center text-sm text-muted-foreground">{emptyText ?? t.empty}</p>
  ) : shown.length === 0 ? (
    <p className="px-3 py-6 text-center text-sm text-muted-foreground">
      {igrpFormatMessage(i18n.combobox.noResultsFor, { query: query.trim() })}
    </p>
  ) : null

  const list = listState ?? (
    // Not cmdk: its aria-selected marks the active option, and here it must mark the selection.
    <div
      role="listbox"
      aria-multiselectable="true"
      aria-label={title}
      tabIndex={-1}
      onKeyDown={onListKeyDown}
      className="flex max-h-80 flex-col overflow-y-auto rounded-inner border p-1"
    >
      {shown.map((item, index) => {
        const id = getId(item)
        const locked = isAssigned(id)
        const isSelected = locked || picked.includes(id)
        const itemDescription = getDescription && getDescription(item)
        return (
          <div
            key={id}
            role="option"
            aria-selected={isSelected}
            aria-disabled={locked || undefined}
            tabIndex={index === 0 ? 0 : -1}
            onClick={() => toggle(id)}
            onKeyDown={(event) => {
              if (event.key === " " || event.key === "Enter") {
                event.preventDefault()
                toggle(id)
              }
            }}
            className={cn(
              "flex min-h-11 cursor-default items-start gap-2 rounded-sm px-2 py-2 text-sm outline-none select-none hover:bg-accent focus-visible:bg-accent",
              locked && "text-muted-foreground"
            )}
          >
            <IGRPIcon
              iconName="Check"
              aria-hidden="true"
              data-slot="check"
              className={cn("mt-0.5 size-4 shrink-0", !isSelected && "invisible")}
            />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:gap-3">
              <span className="flex items-center gap-2 font-medium text-foreground sm:w-48 sm:shrink-0">
                {getLabel(item)}
                {locked && (
                  <IGRPBadge variant="soft" color="secondary" badgeClassName="font-normal">
                    {t.alreadyAssigned}
                  </IGRPBadge>
                )}
              </span>
              {itemDescription ? (
                <span className="text-muted-foreground">{itemDescription}</span>
              ) : (
                assignment && <span className="text-muted-foreground italic">{t.noDescription}</span>
              )}
            </span>
          </div>
        )
      })}
    </div>
  )

  // Only the assigned ids that belong to this scope: the app may pass ids from other scopes.
  const existing = items.filter((item) => assigned.includes(getId(item))).length
  const counter = assignment
    ? // igrp-i18n-ignore: list separator
      [
        count === 0 ? "" : count === 1 ? t.newOne : igrpFormatMessage(t.newMany, { count }, locale),
        existing === 0
          ? ""
          : existing === 1
            ? t.existingOne
            : igrpFormatMessage(t.existingMany, { count: existing }, locale),
      ]
        .filter(Boolean)
        .join(" · ")
    : count === 0
      ? ""
      : count === 1
        ? t.selectedOne
        : igrpFormatMessage(t.selected, { count }, locale)

  const label = typeof confirmLabel === "function" ? confirmLabel(count) : confirmLabel

  return (
    <IGRPFormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      size={assignment ? "lg" : "md"}
      footer={
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {counter && (
            <p role="status" className="text-sm text-muted-foreground tabular-nums">
              {counter}
            </p>
          )}
          <IGRPDialogFormFooter
            form={formId}
            className="flex-1"
            submitLabel={label}
            pending={pending}
            cancelLabel={cancelLabel ?? i18n.alertDialog.cancel}
            submitDisabledReason={count === 0 ? t.noneSelected : undefined}
          />
        </div>
      }
    >
      <form id={formId} onSubmit={onSubmit} className="flex flex-col gap-4">
        <IGRPCombobox
          label={scopeLabel}
          required
          options={scopeOptions}
          value={scope}
          onChange={(next) => typeof next === "string" && changeScope(next)}
          disabled={pending}
        />
        {assignment && scope && !loading && !loadError && items.length > 0 && (
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={t.filter}
            placeholder={t.filter}
          />
        )}
        {list}
        {assignment && assignment.showValidity && (
          <IGRPDateField
            label={t.validUntil}
            helperText={t.validUntilHelp}
            value={validUntil}
            onValueChange={setValidUntil}
          />
        )}
        {assignment && assignment.showReason && (
          <IGRPTextarea
            label={t.reason}
            helperText={t.reasonHelp}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        )}
        {failed && <IGRPInlineError message={i18n.alertDialog.error} />}
      </form>
    </IGRPFormDialog>
  )
}

/** Pick items inside a scope (profiles in a department, menus in an application). */
function IGRPScopedPickerDialog<T>({ onConfirm, ...props }: IGRPScopedPickerDialogProps<T>) {
  return <ScopedPickerCore<T> {...props} submit={(scope, ids) => onConfirm(scope, ids)} />
}

/** Assign profiles or permissions (M22): already-assigned rows, a name filter, optional validity and reason. */
function IGRPAssignmentDialog<T>({
  assigned = [],
  showValidity = false,
  showReason = false,
  onConfirm,
  ...props
}: IGRPAssignmentDialogProps<T>) {
  return (
    <ScopedPickerCore<T>
      {...props}
      assignment={{ assigned, showValidity, showReason }}
      submit={(scope, ids, extra) => onConfirm(scope, { ids, ...extra })}
    />
  )
}

export {
  IGRPScopedPickerDialog,
  type IGRPScopedPickerDialogProps,
  IGRPAssignmentDialog,
  type IGRPAssignmentDialogProps,
}
