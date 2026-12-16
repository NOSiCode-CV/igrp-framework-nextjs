"use client"

import { useId, useRef, useState } from "react"

import { igrpFormatMessage, useIGRPi18n } from "../../../i18n/index.js"
import { Field } from "../../primitives/field.js"
import { cn } from "../cn.js"
import { IGRPFieldDescription, igrpFieldDescribedBy } from "../field-description.js"
import { IGRPLabel } from "../label.js"
import { IGRPTag } from "../tag.js"

/**
 * Props for the IGRPTagInput component.
 * @see IGRPTagInput
 */
interface IGRPTagInputProps {
  label: string
  value: string[]
  onValueChange: (value: string[]) => void
  /** Default «Adicionar…». */
  placeholder?: string
  helperText?: string
  /** Validation error (wins over the field's own duplicate/validate message). */
  error?: string
  required?: boolean
  disabled?: boolean
  /** Returns a message to block adding `text`; the message shows under the field. */
  validate?: (text: string) => string | undefined
  /** No tag is added past this count. */
  maxTags?: number
  /** Leaving the input adds the typed text, as Enter would, so it is not lost when the form is submitted. */
  commitOnBlur?: boolean
  /**
   * Pasted text with commas, spaces or line breaks adds one tag per piece. A piece that is
   * refused (duplicate, `validate`, `maxTags`) stays in the input with the first message.
   */
  splitOnPaste?: boolean
  id?: string
  name?: string
  className?: string
}

/**
 * Free-text values as removable tags (OAuth scopes, keywords). Enter or comma adds the
 * trimmed text (and leaving the input, with `commitOnBlur`; a paste is split with `splitOnPaste`),
 * Backspace in the empty input removes the last tag. Adds and removes are
 * announced. For a closed list of options use IGRPMultiSelect.
 */
function IGRPTagInput({
  label,
  value,
  onValueChange,
  placeholder,
  helperText,
  error,
  required,
  disabled,
  validate,
  maxTags,
  commitOnBlur,
  splitOnPaste,
  id,
  name,
  className,
}: IGRPTagInputProps) {
  const i18n = useIGRPi18n().tagInput
  const _id = useId()
  const fieldId = id ?? name ?? _id
  const [text, setText] = useState("")
  const [message, setMessage] = useState<string>()
  const [announcement, setAnnouncement] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const shownError = error ?? message

  /** Why `next` cannot join `tags`, or undefined. */
  const problemOf = (next: string, tags: string[]) =>
    maxTags !== undefined && tags.length >= maxTags
      ? igrpFormatMessage(i18n.max, { max: maxTags })
      : tags.includes(next)
        ? igrpFormatMessage(i18n.duplicate, { value: next })
        : validate?.(next)

  const add = () => {
    const next = text.trim()
    if (!next) return
    const problem = problemOf(next, value)
    if (problem) {
      setMessage(problem)
      return
    }
    onValueChange([...value, next])
    setText("")
    setAnnouncement(igrpFormatMessage(i18n.added, { value: next }))
  }

  const onPaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text")
    if (!splitOnPaste || !/[\s,]/.test(pasted.trim())) return
    event.preventDefault()
    const tags = [...value]
    const refused: string[] = []
    let problem: string | undefined
    for (const piece of pasted.split(/[\s,]+/).filter(Boolean)) {
      const why = problemOf(piece, tags)
      if (why) {
        refused.push(piece)
        problem ??= why
      } else tags.push(piece)
    }
    const added = tags.slice(value.length)
    if (added.length > 0) {
      onValueChange(tags)
      setAnnouncement(igrpFormatMessage(i18n.added, { value: added.join(", ") }))
    }
    setText(refused.join(" "))
    setMessage(problem)
  }

  const remove = (index: number) => {
    const removed = value[index]
    if (removed === undefined) return
    // The next tag's button is still in the DOM (tags are keyed by value), so focus it now.
    const next = listRef.current?.querySelectorAll("button")[index + 1]
    ;(next ?? inputRef.current)?.focus()
    onValueChange(value.filter((_, i) => i !== index))
    setAnnouncement(igrpFormatMessage(i18n.removed, { value: removed }))
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault()
      add()
    } else if (event.key === "Backspace" && text === "" && value.length > 0) {
      remove(value.length - 1)
    }
  }

  return (
    <Field data-disabled={disabled || undefined} className={className} data-invalid={shownError ? true : undefined}>
      <IGRPLabel label={label} required={required} htmlFor={fieldId} />
      <div
        className={cn(
          "flex min-h-(--control-h) flex-wrap items-center gap-2 rounded-md border border-input bg-transparent px-2 py-1 has-[input:focus-visible]:focus-ring",
          shownError && "border-destructive",
          disabled && "opacity-50"
        )}
      >
        {value.length > 0 && (
          <ul ref={listRef} className={cn("flex max-w-full flex-wrap gap-2")}>
            {value.map((tag, index) => (
              <li key={tag} className={cn("max-w-full")}>
                <IGRPTag onRemove={() => remove(index)} disabled={disabled}>
                  {tag}
                </IGRPTag>
              </li>
            ))}
          </ul>
        )}
        <input
          ref={inputRef}
          id={fieldId}
          name={name}
          type="text"
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setMessage(undefined)
          }}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onBlur={commitOnBlur ? add : undefined}
          placeholder={placeholder ?? i18n.placeholder}
          disabled={disabled}
          required={required && value.length === 0}
          aria-required={required}
          aria-invalid={shownError ? true : undefined}
          aria-describedby={igrpFieldDescribedBy(fieldId, { error: shownError, helperText, disabled })}
          className={cn(
            "min-h-7 min-w-24 flex-1 bg-transparent text-sm outline-hidden placeholder:text-muted-foreground"
          )}
        />
      </div>
      <IGRPFieldDescription id={fieldId} helperText={helperText} error={shownError} disabled={disabled} />
      <span role="status" aria-live="polite" className={cn("sr-only")}>
        {announcement}
      </span>
    </Field>
  )
}

export { IGRPTagInput, type IGRPTagInputProps }
