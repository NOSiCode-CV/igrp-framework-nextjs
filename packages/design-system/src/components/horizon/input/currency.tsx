"use client"

import { useId, useState } from "react"
import { useFormContext } from "react-hook-form"

import { cn } from "../cn.js"
import { useIGRPi18n, useIGRPLocale } from "../../../i18n/index.js"
import { igrpFormatEscudos, igrpParseEscudos } from "../../../lib/escudos.js"
import { igrpNumberFormat } from "../../../lib/intl.js"
import type { IGRPDisabledReasonProps } from "../../../types.js"
import { Input } from "../../primitives/input.js"
import { Label } from "../../primitives/label.js"
import { Field } from "../../primitives/field.js"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "../../primitives/form.js"
import {
  IGRPFieldDescription,
  IGRPFieldMessageSlot,
  igrpDisabledProps,
  igrpFieldDescribedBy,
} from "../field-description.js"
import { IGRPRequiredMark } from "../label.js"
import { FormDescription } from "../../primitives/form.js"

/**
 * Props for the IGRPCurrencyField component.
 * @see IGRPCurrencyField
 */
interface IGRPCurrencyFieldProps extends IGRPDisabledReasonProps {
  /** Field name; inside IGRPForm, the form value it binds to (centavos, or `null` when empty). */
  name?: string
  /** HTML id attribute. */
  id?: string
  /** Visible label. The accessible name adds "em escudos". */
  label?: string
  /** Helper text under the field. */
  helperText?: string
  /** Validation error message (overrides the form's and the field's own). */
  error?: string
  /** Whether the field is required. */
  required?: boolean
  /** Whether the field is disabled. */
  disabled?: boolean
  /** Controlled value in centavos (outside a form). */
  value?: number | null
  /** Initial value in centavos (outside a form). */
  defaultValue?: number | null
  /** Called with the amount in centavos, or `null` when emptied, each time the field is left with a valid amount. */
  onValueChange?: (cents: number | null) => void
  /** Placeholder. */
  placeholder?: string
  /** Additional CSS classes for the wrapper. */
  className?: string
  /** Additional CSS classes for the input. */
  inputClassName?: string
}

/** The plain number someone edits: no groups, a decimal comma (12500,50). */
function toEditable(cents: number | null | undefined, locale: string) {
  if (cents == null) return ""
  return igrpNumberFormat(locale, { useGrouping: false, minimumFractionDigits: 2 }).format(cents / 100)
}

type CurrencyInputProps = Omit<React.ComponentProps<typeof Input>, "value" | "defaultValue" | "onBlur"> & {
  cents: number | null | undefined
  /** Called on leaving the field: the amount, `null` when empty, `undefined` when the text is not an amount. */
  onCommit: (cents: number | null | undefined) => void
  onBlur?: () => void
}

/** Typed as a number while focused, shown as 12.500$50 once left. */
function CurrencyInput({ cents, onCommit, onBlur, onFocus, onKeyDown, className, ...props }: CurrencyInputProps) {
  const locale = useIGRPLocale()
  // The raw text while editing; `null` once the field is left and shows the formatted amount.
  const [draft, setDraft] = useState<string | null>(null)

  /** Hands the draft to the caller: the amount, `null` when empty, `undefined` when not an amount. */
  const commitDraft = () => {
    const parsed = draft === null ? cents : igrpParseEscudos(draft)
    if (draft !== null) onCommit(parsed)
    return parsed
  }

  return (
    <Input
      type="text"
      inputMode="decimal"
      autoComplete="off"
      className={cn("text-right tabular-nums", className)}
      {...props}
      value={draft ?? (cents == null ? "" : igrpFormatEscudos(cents))}
      onFocus={(event) => {
        if (!props.readOnly) setDraft(toEditable(cents, locale))
        onFocus?.(event)
      }}
      onChange={(event) => setDraft(event.target.value)}
      onKeyDown={(event) => {
        // Enter submits the form without a blur: commit first, and hold the submit while the text is not an amount.
        if (event.key === "Enter" && commitDraft() === undefined) event.preventDefault()
        onKeyDown?.(event)
      }}
      onBlur={() => {
        // An invalid text stays, so it can be corrected.
        if (commitDraft() !== undefined) setDraft(null)
        onBlur?.()
      }}
    />
  )
}

/**
 * A field for an amount in escudos. It is typed as a number (12500,50), shown as 12.500$50 once left,
 * and its value is a whole number of centavos. Its accessible name says "escudos", not the cifrão.
 * Binds to IGRPForm by `name` when inside one.
 */
function IGRPCurrencyField({
  name,
  id,
  label,
  helperText,
  error,
  required,
  disabled,
  disabledReason,
  value,
  defaultValue = null,
  onValueChange,
  placeholder,
  className,
  inputClassName,
}: IGRPCurrencyFieldProps) {
  const i18n = useIGRPi18n()
  const _id = useId()
  const fieldName = name ?? id ?? _id
  const fieldId = id ?? name ?? _id
  const reason = disabled ? disabledReason : undefined
  const formContext = useFormContext()

  const [local, setLocal] = useState<number | null>(defaultValue)
  const [invalid, setInvalid] = useState(false)
  const shownError = error || (invalid ? i18n.currencyField.invalid : undefined)

  const labelContent = label && (
    <>
      {/* The space is its own text node: name computation trims each element's text. */}
      {label} <span className="sr-only">{i18n.currencyField.unit}</span>
      {required && <IGRPRequiredMark />}
    </>
  )

  const commit = (cents: number | null | undefined, write: (cents: number | null) => void) => {
    setInvalid(cents === undefined)
    if (cents === undefined) return
    write(cents)
    onValueChange?.(cents)
  }

  if (formContext) {
    return (
      <FormField
        control={formContext.control}
        name={fieldName}
        render={({ field, fieldState }) => (
          <FormItem className={className}>
            {labelContent && <FormLabel className="gap-0.5">{labelContent}</FormLabel>}
            <FormControl>
              <CurrencyInput
                ref={field.ref}
                name={fieldName}
                placeholder={placeholder}
                required={required}
                aria-required={required}
                className={inputClassName}
                cents={field.value}
                onCommit={(cents) => commit(cents, field.onChange)}
                onBlur={field.onBlur}
                {...igrpDisabledProps(disabled, reason)}
              />
            </FormControl>
            <IGRPFieldMessageSlot reserve={!!label}>
              {(reason || helperText) && !fieldState.error && !shownError && (
                <FormDescription>{reason || helperText}</FormDescription>
              )}
              <FormMessage className={cn("text-xs")} message={shownError} />
            </IGRPFieldMessageSlot>
          </FormItem>
        )}
      />
    )
  }

  return (
    <Field className={className} data-invalid={shownError ? true : undefined}>
      {labelContent && (
        <Label htmlFor={fieldId} className="gap-0.5">
          {labelContent}
        </Label>
      )}
      <CurrencyInput
        id={fieldId}
        name={fieldName}
        placeholder={placeholder}
        required={required}
        aria-required={required}
        aria-invalid={!!shownError}
        aria-describedby={igrpFieldDescribedBy(fieldId, { error: shownError, disabledReason: reason, helperText })}
        className={inputClassName}
        cents={value !== undefined ? value : local}
        onCommit={(cents) => commit(cents, setLocal)}
        {...igrpDisabledProps(disabled, reason)}
      />
      <IGRPFieldDescription
        reserve={!!label}
        id={fieldId}
        error={shownError}
        disabledReason={reason}
        helperText={helperText}
      />
    </Field>
  )
}

export { IGRPCurrencyField, type IGRPCurrencyFieldProps }
