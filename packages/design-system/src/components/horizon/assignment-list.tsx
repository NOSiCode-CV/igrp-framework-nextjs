"use client"

import { useId, useState } from "react"
import { toast } from "sonner"

import { cn } from "./cn.js"
import { igrpFormatMessage, useIGRPi18n, useIGRPLocale } from "../../i18n/index.js"
import { Button } from "../primitives/button.js"
import { Checkbox } from "../primitives/checkbox.js"
import { Input } from "../primitives/input.js"
import { Label } from "../primitives/label.js"
import { Textarea } from "../primitives/textarea.js"
import { IGRPSwitch } from "./input/switch.js"

/** One thing that can be assigned: a profile, an application, a permission. */
type IGRPAssignmentItem = {
  /** Stable id, handed back in the changes. */
  id: string
  /** Name shown in the row; long names wrap. */
  name: string
  /** Optional line under the name. */
  description?: string
  /** Whether it is assigned now. */
  assigned: boolean
}

/** A change waiting for Save: the item and its new state. */
type IGRPAssignmentChange = { id: string; assigned: boolean }

type IGRPAssignmentListCommonProps = {
  /** What is assigned ("Perfis", "Aplicações"): names the search box. */
  label: string
  /** The items, in the order to show them. */
  items: IGRPAssignmentItem[]
  /** While the list loads: shows "A carregar…" and no count. */
  loading?: boolean
  /** Additional CSS classes for the wrapper. */
  className?: string
}

/**
 * Props for the IGRPAssignmentList component.
 * @see IGRPAssignmentList
 */
type IGRPAssignmentListProps = IGRPAssignmentListCommonProps &
  (
    | {
        /** Checkboxes that wait for Save. For access: profiles, applications, permissions. */
        mode: "batch"
        /** Saves the changes with the optional reason, which goes into the audit log. Reject to keep them pending. */
        onSave: (changes: IGRPAssignmentChange[], reason: string) => Promise<unknown>
        onToggle?: never
      }
    | {
        /** Switches that save on change, row by row. Only for preferences with no effect on access. */
        mode: "immediate"
        /** Saves one row. Reject to revert it; reject with a sentence for the user to show it, else a generic message. */
        onToggle: (id: string, assigned: boolean) => Promise<unknown>
        onSave?: never
      }
  )

/** Lower case without accents, so "gestao" finds "Gestão". */
const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()

/**
 * A list to assign profiles, applications or permissions. In `batch` mode it uses checkboxes, counts the changes
 * waiting for Save, takes an optional reason and ends with a toast that sums them up ("1 ativada, 1 desativada").
 * In `immediate` mode it uses switches that save row by row and revert when they fail. Both have a search and a
 * count of what is on, which stays hidden while the list loads.
 */
function IGRPAssignmentList(props: IGRPAssignmentListProps) {
  const { label, items, loading = false, className } = props
  const i18n = useIGRPi18n()
  const locale = useIGRPLocale()
  const t = i18n.assignmentList
  const ids = useId()
  const [query, setQuery] = useState("")
  // batch: the changes waiting for Save; immediate: the rows saved since `items` arrived.
  const [changes, setChanges] = useState<Map<string, boolean>>(new Map())
  const [reason, setReason] = useState("")
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  const isOn = (item: IGRPAssignmentItem) => changes.get(item.id) ?? item.assigned
  const visible = items.filter((item) => fold(item.name).includes(fold(query.trim())))
  const pending = props.mode === "batch" ? changes.size : 0

  const set = (item: IGRPAssignmentItem, on: boolean) => {
    setFailed(false)
    setChanges((prev) => {
      const next = new Map(prev)
      // In batch, going back to the saved state is no change at all.
      if (props.mode === "batch" && on === item.assigned) next.delete(item.id)
      else next.set(item.id, on)
      return next
    })
  }

  const save = async () => {
    if (props.mode !== "batch" || pending === 0 || saving) return
    const list = items.filter((item) => changes.has(item.id)).map((item) => ({ id: item.id, assigned: isOn(item) }))
    setSaving(true)
    try {
      await props.onSave(list, reason.trim())
      const on = list.filter((change) => change.assigned).length
      const off = list.length - on
      const parts = [
        on === 0 ? "" : on === 1 ? t.activatedOne : igrpFormatMessage(t.activatedOther, { n: on }, locale),
        off === 0 ? "" : off === 1 ? t.deactivatedOne : igrpFormatMessage(t.deactivatedOther, { n: off }, locale),
      ]
      // igrp-i18n-ignore -- a list separator, not text
      toast.success(t.saved, { description: parts.filter(Boolean).join(", ") })
      // Only what was saved: a box changed while the request ran stays waiting.
      setChanges((prev) => {
        const next = new Map(prev)
        for (const change of list) if (next.get(change.id) === change.assigned) next.delete(change.id)
        return next
      })
      setReason("")
    } catch {
      setFailed(true)
    } finally {
      setSaving(false)
    }
  }

  const onCount = items.filter(isOn).length
  const nothingId = `${ids}-nothing`
  const reasonId = `${ids}-reason`

  return (
    <div className={cn("flex flex-col gap-3", className)} aria-busy={loading || undefined}>
      <div className={cn("flex flex-wrap items-center justify-between gap-2")}>
        <Input
          type="search"
          className={cn("max-w-xs")}
          aria-label={igrpFormatMessage(t.searchLabel, { label })}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {!loading && items.length > 0 && (
          <span className={cn("text-sm text-muted-foreground tabular-nums")}>
            {igrpFormatMessage(t.count, { count: onCount, total: items.length }, locale)}
          </span>
        )}
      </div>

      {loading ? (
        <p role="status" className={cn("text-sm text-muted-foreground")}>
          {t.loading}
        </p>
      ) : items.length === 0 ? (
        <p className={cn("text-sm text-muted-foreground")}>{t.noItems}</p>
      ) : visible.length === 0 ? (
        <p className={cn("text-sm text-muted-foreground")}>{igrpFormatMessage(t.noResults, { query: query.trim() })}</p>
      ) : (
        <ul className={cn("flex flex-col divide-y divide-border rounded-md border border-border")}>
          {visible.map((item) => {
            const controlId = `${ids}-${item.id}`
            const descriptionId = item.description ? `${controlId}-description` : undefined
            return (
              <li key={item.id} className={cn("relative flex min-h-11 items-center gap-3 px-3 py-2")}>
                {props.mode === "batch" ? (
                  <>
                    <Checkbox
                      id={controlId}
                      className={cn("relative z-10")}
                      checked={isOn(item)}
                      aria-describedby={descriptionId}
                      onCheckedChange={(checked) => set(item, checked === true)}
                    />
                    <div className={cn("min-w-0 flex-1")}>
                      {/* The ::after covers the row: a tap anywhere on it reaches the checkbox (44 px target). */}
                      <Label htmlFor={controlId} className={cn("break-words after:absolute after:inset-0")}>
                        {item.name}
                      </Label>
                      {item.description && (
                        <p id={descriptionId} className={cn("text-sm text-muted-foreground")}>
                          {item.description}
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  <IGRPSwitch
                    id={controlId}
                    className={cn("min-w-0 flex-1")}
                    label={item.name}
                    helperText={item.description}
                    checked={isOn(item)}
                    onSave={(on) => props.onToggle(item.id, on)}
                    onCheckedChange={(on) => set(item, on)}
                  />
                )}
              </li>
            )
          })}
        </ul>
      )}

      {props.mode === "batch" && (
        <div className={cn("flex flex-col gap-3")}>
          <div className={cn("flex flex-col gap-1")}>
            <Label htmlFor={reasonId}>{t.reason}</Label>
            <Textarea
              id={reasonId}
              rows={2}
              aria-describedby={`${reasonId}-hint`}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
            <p id={`${reasonId}-hint`} className={cn("text-sm text-muted-foreground")}>
              {t.reasonHint}
            </p>
          </div>
          <div className={cn("flex flex-wrap items-center justify-end gap-3")}>
            <p role="status" className={cn("me-auto text-sm text-muted-foreground")}>
              {saving
                ? t.saving
                : pending === 0
                  ? ""
                  : pending === 1
                    ? t.pendingOne
                    : igrpFormatMessage(t.pendingOther, { n: pending }, locale)}
            </p>
            {failed && (
              <p role="alert" className={cn("text-sm text-destructive")}>
                {t.saveFailed}
              </p>
            )}
            {pending === 0 && !saving && (
              <p id={nothingId} className={cn("text-sm text-muted-foreground")}>
                {t.nothingToSave}
              </p>
            )}
            <Button
              type="button"
              aria-disabled={pending === 0 || saving || undefined}
              aria-busy={saving || undefined}
              aria-describedby={pending === 0 && !saving ? nothingId : undefined}
              onClick={save}
            >
              {t.save}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export { IGRPAssignmentList, type IGRPAssignmentListProps, type IGRPAssignmentItem, type IGRPAssignmentChange }
