"use client"

import { useEffect, useId, useRef, useState } from "react"
import { PencilIcon } from "lucide-react"

import { cn } from "./cn.js"
import { igrpFormatMessage, useIGRPi18n } from "../../i18n/index.js"
import { Button } from "../primitives/button.js"
import { Input } from "../primitives/input.js"

// Canvas «Horizon Templates v3 · Organismos», IGRPEntityHeader: rename in place, pencil → field with Guardar / Cancelar.

/**
 * Props for the IGRPInlineEdit component.
 * @see IGRPInlineEdit
 */
interface IGRPInlineEditProps {
  /** Current value, shown in view mode. */
  value: string
  /** What is being edited, lower-case («nome»): names the field and the pencil («Editar nome»). */
  label: string
  /** Called with the new value. Return a Promise to show a pending state; a rejection keeps the field open with the catalog's error (never `error.message`). */
  onSave: (value: string) => void | Promise<void>
  /** Returns an error message to block the save, or `undefined` when the value is valid. */
  validate?: (value: string) => string | undefined
  /** Element that holds the value in view mode (e.g. `"h1"` for a page title). Default `"span"`. */
  as?: "span" | "h1" | "h2" | "h3"
  /** Additional CSS classes for the root. */
  className?: string
}

/** Edits a short text (a name) in place: Enter saves, Esc cancels and returns focus to the pencil. */
function IGRPInlineEdit({ value, label, onSave, validate, as: Tag = "span", className }: IGRPInlineEditProps) {
  const i18n = useIGRPi18n()
  const errorId = useId()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const [error, setError] = useState<string>()
  const [pending, setPending] = useState(false)
  const pencilRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const returnFocus = useRef(false)

  useEffect(() => {
    // The user asked to edit: move focus into the field they opened.
    if (editing) inputRef.current?.focus()
    else if (returnFocus.current) {
      returnFocus.current = false
      pencilRef.current?.focus()
    }
  }, [editing])

  function start() {
    setDraft(value)
    setError(undefined)
    setEditing(true)
  }

  function close() {
    returnFocus.current = true
    setError(undefined)
    setEditing(false)
  }

  async function save() {
    if (pending) return
    const message = validate?.(draft)
    if (message) return setError(message)
    if (draft === value) return close()
    setPending(true)
    setError(undefined)
    try {
      await onSave(draft)
      close()
    } catch (err) {
      // Never the raw message: the catalog text, and the error goes to the global handlers.
      setError(i18n.alertDialog.error)
      if (typeof globalThis.reportError === "function") globalThis.reportError(err)
    } finally {
      setPending(false)
    }
  }

  if (!editing) {
    return (
      <div className={cn("flex min-w-0 items-center gap-1", className)}>
        <Tag className="min-w-0 break-words">{value}</Tag>
        <Button
          ref={pencilRef}
          type="button"
          variant="ghost"
          size="icon-sm"
          className="shrink-0 text-muted-foreground"
          aria-label={igrpFormatMessage(i18n.inlineEdit.edit, { label })}
          onClick={start}
        >
          <PencilIcon aria-hidden="true" />
        </Button>
      </div>
    )
  }

  return (
    <div className={cn("flex w-full flex-col gap-1", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <Input
          ref={inputRef}
          aria-label={label}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="min-w-48 flex-1"
          value={draft}
          readOnly={pending}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault()
              void save()
            } else if (event.key === "Escape") {
              event.preventDefault()
              close()
            }
          }}
        />
        <Button type="button" size="sm" disabled={pending} aria-busy={pending || undefined} onClick={() => void save()}>
          {i18n.inlineEdit.save}
        </Button>
        <Button type="button" variant="outline" size="sm" disabled={pending} onClick={close}>
          {i18n.inlineEdit.cancel}
        </Button>
      </div>
      {error && (
        <span id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </span>
      )}
    </div>
  )
}

export { IGRPInlineEdit, type IGRPInlineEditProps }
