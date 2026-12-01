"use client"

import { useEffect, useId, useRef, useState } from "react"
import { useFormContext } from "react-hook-form"
import { CalendarIcon } from "lucide-react"

import { cn } from "../cn.js"
import { igrpFormatMessage, useIGRPi18n, useIGRPLocale } from "../../../i18n/index.js"
import type { IGRPI18nStrings } from "../../../i18n/strings.js"
import { maskDateInput } from "../../../lib/date-input-format.js"
import { igrpMergeRefs } from "../../../lib/form-binding.js"
import { igrpDateTimeFormat } from "../../../lib/intl.js"
import { useIGRPExternalFieldChange } from "../../../lib/use-external-field-change.js"
import type { IGRPDisabledReasonProps } from "../../../types.js"
import { Button } from "../../primitives/button.js"
import { Calendar } from "../../primitives/calendar.js"
import { Field } from "../../primitives/field.js"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../../primitives/form.js"
import { Input } from "../../primitives/input.js"
import { Popover, PopoverContent, PopoverTrigger } from "../../primitives/popover.js"
import {
  IGRPFieldDescription,
  IGRPFieldMessageSlot,
  igrpDisabledProps,
  igrpFieldDescribedBy,
} from "../field-description.js"
import { IGRPLabel, IGRPRequiredMark } from "../label.js"

const FORMAT = "dd/MM/yyyy" // igrp-i18n-ignore -- a date-fns pattern, not text

/**
 * Props for the IGRPDateField component.
 * @see IGRPDateField
 */
interface IGRPDateFieldProps extends IGRPDisabledReasonProps {
  /** Field name; inside IGRPForm, the form value it binds to (`yyyy-MM-dd`, or `null` when empty). */
  name?: string
  /** HTML id attribute. */
  id?: string
  /** Visible label. */
  label?: string
  /** Helper text, shown until there is a date; then the date in full takes its place. */
  helperText?: string
  /** Validation error message (overrides the form's and the field's own). */
  error?: string
  /** Whether the field is required. */
  required?: boolean
  /** Whether the field is disabled. */
  disabled?: boolean
  /** Shows the date at full contrast, without editing it or the calendar button. */
  readOnly?: boolean
  /** Controlled value, ISO 8601 (`2026-11-10`), outside a form. */
  value?: string | null
  /** Initial value, ISO 8601, outside a form. */
  defaultValue?: string | null
  /** Called with the date in ISO 8601, or `null` when emptied or not a valid date. */
  onValueChange?: (value: string | null) => void
  /** First allowed date, ISO 8601. */
  min?: string
  /** Last allowed date, ISO 8601. */
  max?: string
  /** Additional CSS classes for the wrapper. */
  className?: string
}

type Ymd = { y: number; m: number; d: number }

const pad = (n: number, width = 2) => String(n).padStart(width, "0")
const toIso = ({ y, m, d }: Ymd) => `${pad(y, 4)}-${pad(m)}-${pad(d)}`
const fromIso = (iso: string): Ymd => {
  const [y, m, d] = iso.split("-").map(Number)
  return { y: y!, m: m!, d: d! }
}
const toText = (iso: string) => {
  const { y, m, d } = fromIso(iso)
  return `${pad(d)}/${pad(m)}/${pad(y, 4)}`
}
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate()

type Checked = { iso: string | null; error?: undefined } | { iso?: undefined; error: string }

/** Reads typed text: a date in ISO 8601, `null` for empty, or the reason it is not a date. */
function checkDate(
  text: string,
  strings: IGRPI18nStrings["dateField"],
  locale: string,
  min?: string,
  max?: string
): Checked {
  if (!text.trim()) return { iso: null }
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim())
  if (!match) return { error: strings.format }
  const [d, m, y] = [Number(match[1]), Number(match[2]), Number(match[3])]
  if (m < 1 || m > 12) return { error: strings.month }
  // Date.UTC reads 0 to 99 as 1900 to 1999, and no date this field takes is that old.
  if (y < 1000) return { error: strings.year }
  const days = daysIn(y, m)
  if (d < 1 || d > days) {
    const month = igrpDateTimeFormat(locale, { month: "long", timeZone: "UTC" }).format(Date.UTC(y, m - 1, 1))
    return {
      error: igrpFormatMessage(strings.daysInMonth, {
        month: month.charAt(0).toLocaleUpperCase(locale) + month.slice(1),
        days,
      }),
    }
  }
  const iso = toIso({ y, m, d })
  if (min && iso < min) return { error: igrpFormatMessage(strings.min, { date: toText(min) }) }
  if (max && iso > max) return { error: igrpFormatMessage(strings.max, { date: toText(max) }) }
  return { iso }
}

/** The date in full, to confirm it: "terça-feira, 10 de novembro de 2026". */
function fullDate(iso: string, locale: string) {
  const { y, m, d } = fromIso(iso)
  return igrpDateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(Date.UTC(y, m - 1, d))
}

type DateInputProps = {
  id: string
  name: string
  iso: string | null | undefined
  min?: string
  max?: string
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  disabledReason?: string
  ariaInvalid?: boolean
  ariaDescribedBy?: string
  inputRef?: React.Ref<HTMLInputElement>
  /** Called with a valid date in ISO 8601, or `null` when emptied or left invalid. */
  onCommit: (iso: string | null) => void
  /** The field's own error, or `undefined` once the text is a valid date. */
  onError: (error: string | undefined) => void
  hasError: boolean
  onBlur?: () => void
}

/** Typed as dd/mm/aaaa, with the calendar behind a button as a help. */
function DateInput({
  id,
  name,
  iso,
  min,
  max,
  required,
  disabled,
  readOnly: plainReadOnly,
  disabledReason,
  ariaInvalid,
  ariaDescribedBy,
  inputRef,
  onCommit,
  onError,
  hasError,
  onBlur,
}: DateInputProps) {
  const i18n = useIGRPi18n()
  const locale = useIGRPLocale()
  const input = useRef<HTMLInputElement | null>(null)
  const picked = useRef(false)
  const [draft, setDraft] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  // The value this input last wrote: any other value came from outside (a new `value`, `reset()`, `setValue()`).
  const written = useRef(iso)
  const write = (next: string | null) => {
    written.current = next
    onCommit(next)
  }
  const drop = () => {
    setDraft(null)
    onError(undefined)
  }
  useEffect(() => {
    if (iso === written.current) return
    written.current = iso
    setDraft(null)
    onError(undefined)
  }, [iso, onError])
  // A reset to the value the field already had changes nothing above, so the form says so itself.
  useIGRPExternalFieldChange(name, drop)
  const locked = disabled || undefined
  const readOnly = !!(disabled && disabledReason)

  const text = draft ?? (iso ? toText(iso) : "")
  const check = (value: string) => checkDate(value, i18n.dateField, locale, min, max)
  const selected = iso ? (({ y, m, d }) => new Date(y, m - 1, d))(fromIso(iso)) : undefined

  return (
    <div className={cn("relative")}>
      <Input
        ref={igrpMergeRefs(input, inputRef)}
        id={id}
        name={name}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        maxLength={10}
        placeholder={i18n.dateField.placeholder}
        required={required}
        aria-required={required}
        aria-invalid={ariaInvalid || undefined}
        aria-describedby={ariaDescribedBy}
        className={cn("font-mono tabular-nums", !plainReadOnly && "pe-10")}
        value={text}
        readOnly={plainReadOnly}
        onChange={(event) => {
          const masked = maskDateInput(event.target.value, FORMAT)
          setDraft(masked)
          const result = check(masked)
          if (result.error === undefined) {
            onError(undefined)
            write(result.iso)
          } else if (hasError) {
            // After the first error the field re-checks on every change, so the error goes as soon as it is right.
            onError(result.error)
          }
        }}
        onBlur={() => {
          const result = check(text)
          onError(result.error)
          if (result.error === undefined) setDraft(null)
          // Only what was typed is dropped: passing through a stored date out of range keeps it and shows why.
          else if (draft !== null) write(null)
          onBlur?.()
        }}
        onKeyDown={(event) => {
          // Enter submits the form without a blur: hold it while the text is not a date, and say why.
          if (event.key !== "Enter" || draft === null) return
          const result = check(draft)
          if (result.error === undefined) return
          event.preventDefault()
          onError(result.error)
        }}
        {...igrpDisabledProps(disabled, disabledReason)}
      />
      {/* Read-only shows no calendar (canvas «Escudos e datas»): there is nothing to pick. */}
      {!plainReadOnly && (
        <Popover open={open && !locked && !readOnly} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn("absolute end-1 top-1/2 size-7 -translate-y-1/2")}
              disabled={locked || readOnly}
              aria-label={
                iso ? igrpFormatMessage(i18n.dateField.pick, { date: fullDate(iso, locale) }) : i18n.dateField.pickEmpty
              }
            >
              <CalendarIcon aria-hidden="true" className={cn("size-4")} />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className={cn("w-auto p-0")}
            align="end"
            onCloseAutoFocus={(event) => {
              // After a pick, focus goes back to the field, where the date is now written.
              if (!picked.current) return
              picked.current = false
              event.preventDefault()
              input.current?.focus()
            }}
          >
            <Calendar
              mode="single"
              weekStartsOn={1}
              selected={selected}
              defaultMonth={selected}
              disabled={[
                ...(min ? [{ before: (({ y, m, d }) => new Date(y, m - 1, d))(fromIso(min)) }] : []),
                ...(max ? [{ after: (({ y, m, d }) => new Date(y, m - 1, d))(fromIso(max)) }] : []),
              ]}
              onSelect={(date) => {
                if (!date) return
                picked.current = true
                setDraft(null)
                onError(undefined)
                write(toIso({ y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate() }))
                setOpen(false)
              }}
            />
          </PopoverContent>
        </Popover>
      )}
    </div>
  )
}

/**
 * A date written by hand as dd/mm/aaaa, with the calendar as a help behind a button and the date in full
 * under the field to confirm it. Impossible and out-of-range dates say why when the field is left. The value
 * is ISO 8601 (`2026-11-10`). Binds to IGRPForm by `name` when inside one.
 */
function IGRPDateField({
  name,
  id,
  label,
  helperText,
  error,
  required,
  disabled,
  readOnly,
  disabledReason,
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  className,
}: IGRPDateFieldProps) {
  const locale = useIGRPLocale()
  const _id = useId()
  const fieldName = name ?? id ?? _id
  const fieldId = id ?? name ?? _id
  const reason = disabled ? disabledReason : undefined
  const formContext = useFormContext()

  const [local, setLocal] = useState<string | null>(defaultValue)
  const [ownError, setOwnError] = useState<string | undefined>()
  const shownError = error || ownError

  const hint = (iso: string | null | undefined) => (iso ? fullDate(iso, locale) : helperText)

  const commit = (iso: string | null, write: (iso: string | null) => void) => {
    write(iso)
    onValueChange?.(iso)
  }

  const inputProps = {
    min,
    max,
    required,
    disabled,
    readOnly,
    disabledReason: reason,
    onError: setOwnError,
    hasError: !!ownError,
  }

  if (formContext) {
    return (
      <FormField
        control={formContext.control}
        name={fieldName}
        render={({ field, fieldState }) => (
          <FormItem data-disabled={disabled || undefined} className={className}>
            {label && (
              <FormLabel className="gap-0.5">
                {label}
                {required && <IGRPRequiredMark />}
              </FormLabel>
            )}
            <FormControl>
              <DateFormInput
                {...inputProps}
                name={fieldName}
                iso={field.value}
                inputRef={field.ref}
                onBlur={field.onBlur}
                onCommit={(iso) => commit(iso, field.onChange)}
              />
            </FormControl>
            <IGRPFieldMessageSlot reserve={!!label}>
              {(reason || hint(field.value)) && !fieldState.error && !shownError && (
                <FormDescription>{reason || hint(field.value)}</FormDescription>
              )}
              <FormMessage message={shownError} />
            </IGRPFieldMessageSlot>
          </FormItem>
        )}
      />
    )
  }

  const iso = value !== undefined ? value : local
  return (
    <Field data-disabled={disabled || undefined} className={className} data-invalid={shownError ? true : undefined}>
      {label && <IGRPLabel label={label} required={required} id={fieldId} />}
      <DateInput
        {...inputProps}
        id={fieldId}
        name={fieldName}
        iso={iso}
        ariaInvalid={!!shownError}
        ariaDescribedBy={igrpFieldDescribedBy(fieldId, {
          error: shownError,
          disabledReason: reason,
          disabled,
          helperText: hint(iso),
        })}
        onCommit={(next) => commit(next, setLocal)}
      />
      <IGRPFieldDescription
        reserve={!!label}
        id={fieldId}
        error={shownError}
        disabledReason={reason}
        disabled={disabled}
        helperText={hint(iso)}
      />
    </Field>
  )
}

/**
 * @internal Inside a FormControl, which puts the generated id and the error wiring on its child through a Slot:
 * they are read here and handed to the input, not to the wrapper div.
 */
function DateFormInput({
  id = "",
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ...rest
}: Omit<DateInputProps, "id" | "ariaInvalid" | "ariaDescribedBy"> & {
  id?: string
  "aria-invalid"?: boolean
  "aria-describedby"?: string
}) {
  return <DateInput {...rest} id={id} ariaInvalid={ariaInvalid} ariaDescribedBy={ariaDescribedBy} />
}

export { IGRPDateField, type IGRPDateFieldProps }
