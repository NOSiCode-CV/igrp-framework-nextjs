"use client"

import { useId, useState } from "react"
import { useFormContext } from "react-hook-form"

import { cn } from "../cn.js"
import { igrpFormatMessage, useIGRPi18n, useIGRPLocale } from "../../../i18n/index.js"
import { igrpFormatEscudos, igrpParseEscudos } from "../../../lib/escudos.js"
import { igrpNumberFormat } from "../../../lib/intl.js"
import type { IGRPDisabledReasonProps } from "../../../types.js"
import { Input } from "../../primitives/input.js"
import { Label } from "../../primitives/label.js"
import { Field } from "../../primitives/field.js"
import { FormControl, FormField, FormItem, FormLabel } from "../../primitives/form.js"
import { IGRPFieldDescription, igrpDisabledProps, igrpFieldDescribedBy } from "../field-description.js"
import { IGRPRequiredMark } from "../label.js"
import { IGRPFormFieldMessage } from "../form/form-field.js"
import { IGRP_CVE_PER_EUR, igrpFormatEuros } from "../money.js"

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
  /** Shows the amount at full contrast, without editing it. */
  readOnly?: boolean
  /** Largest amount allowed, in centavos; above it the field says the limit. */
  max?: number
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
  /** Under a valid amount, shows it in euros at the fixed rate, for information, in place of the helper text. */
  showEuro?: boolean
}

/** The plain number someone edits: no groups, a decimal comma (12500,50). */
function toEditable(cents: number | null | undefined, locale: string) {
  if (cents == null || Number.isNaN(cents)) return ""
  return igrpNumberFormat(locale, { useGrouping: false, minimumFractionDigits: 2 }).format(cents / 100)
}

type CurrencyInputProps = Omit<React.ComponentProps<typeof Input>, "value" | "defaultValue" | "onBlur"> & {
  cents: number | null | undefined
  /**
   * Called on leaving the field: the amount, `null` when empty, `undefined` when the text is not an amount.
   * Returns whether the amount was taken; when not, the text stays to be corrected.
   */
  onCommit: (cents: number | null | undefined) => boolean
  onBlur?: () => void
}

/** Typed as a number while focused, shown as 12.500$50 once left. */
function CurrencyInput({ cents, onCommit, onBlur, onFocus, onKeyDown, className, ...props }: CurrencyInputProps) {
  const locale = useIGRPLocale()
  // The raw text while editing; `null` once the field is left and shows the formatted amount.
  const [draft, setDraft] = useState<string | null>(null)

  /** Hands the draft to the caller: the amount, `null` when empty, `undefined` when not an amount. */
  const commitDraft = () => {
    if (draft === null) return cents
    const parsed = igrpParseEscudos(draft)
    return onCommit(parsed) ? parsed : undefined
  }
  const i18n = useIGRPi18n()

  return (
    <div className={cn("relative")}>
      <Input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        className={cn("pe-13 text-right font-mono tabular-nums", className)}
        {...props}
        value={draft ?? (cents == null || Number.isNaN(cents) ? "" : igrpFormatEscudos(cents))}
        onFocus={(event) => {
          // A text that was not an amount stays as typed, to be corrected.
          if (!props.readOnly && draft === null) setDraft(toEditable(cents, locale))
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
      {/* The unit is seen, not read: the accessible name already says "escudos". */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground"
        )}
      >
        {i18n.currencyField.code}
      </span>
    </div>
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
  readOnly,
  max,
  disabledReason,
  value,
  defaultValue = null,
  onValueChange,
  placeholder,
  className,
  inputClassName,
  showEuro = false,
}: IGRPCurrencyFieldProps) {
  const i18n = useIGRPi18n()
  const locale = useIGRPLocale()
  const _id = useId()
  const fieldName = name ?? id ?? _id
  const fieldId = id ?? name ?? _id
  const reason = disabled ? disabledReason : undefined
  const formContext = useFormContext()

  const [local, setLocal] = useState<number | null>(defaultValue)
  const [ownError, setOwnError] = useState<string | undefined>()
  const shownError = error || ownError

  const labelContent = label && (
    <>
      {/* The space is its own text node: name computation trims each element's text. */}
      {label} <span className="sr-only">{i18n.currencyField.unit}</span>
      {required && <IGRPRequiredMark />}
    </>
  )

  /** The help under the field: the amount in euros with `showEuro` (board «Escudos e datas»), else the helper text. */
  const hint = (cents: number | null | undefined) =>
    showEuro && typeof cents === "number" && Number.isFinite(cents)
      ? igrpFormatMessage(i18n.currencyField.euros, {
          amount: igrpFormatEuros(cents, locale),
          rate: igrpNumberFormat(locale, { maximumFractionDigits: 3 }).format(IGRP_CVE_PER_EUR),
        })
      : helperText

  const commit = (cents: number | null | undefined, write: (cents: number | null) => void) => {
    const problem =
      cents === undefined
        ? i18n.currencyField.invalid
        : max != null && cents != null && cents > max
          ? igrpFormatMessage(i18n.currencyField.max, { max: igrpFormatEscudos(max) })
          : undefined
    setOwnError(problem)
    if (problem) return false
    write(cents!)
    onValueChange?.(cents!)
    return true
  }

  if (formContext) {
    return (
      <FormField
        control={formContext.control}
        name={fieldName}
        render={({ field }) => (
          <FormItem data-disabled={disabled || undefined} className={className}>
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
                readOnly={readOnly}
                // A text that is not an amount (or is above the maximum) writes NaN, so the schema fails and the old
                // amount is never submitted.
                onCommit={(cents) => {
                  if (commit(cents, field.onChange)) return true
                  field.onChange(Number.NaN)
                  return false
                }}
                onBlur={field.onBlur}
                {...igrpDisabledProps(disabled, reason)}
              />
            </FormControl>
            <IGRPFormFieldMessage
              reserve={!!label}
              helperText={hint(field.value)}
              error={shownError}
              disabledReason={reason}
              disabled={disabled}
            />
          </FormItem>
        )}
      />
    )
  }

  const cents = value !== undefined ? value : local
  return (
    <Field data-disabled={disabled || undefined} className={className} data-invalid={shownError ? true : undefined}>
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
        aria-describedby={igrpFieldDescribedBy(fieldId, {
          error: shownError,
          disabledReason: reason,
          disabled,
          helperText: hint(cents),
        })}
        className={inputClassName}
        readOnly={readOnly}
        cents={cents}
        onCommit={(cents) => commit(cents, setLocal)}
        {...igrpDisabledProps(disabled, reason)}
      />
      <IGRPFieldDescription
        reserve={!!label}
        id={fieldId}
        error={shownError}
        disabledReason={reason}
        disabled={disabled}
        helperText={hint(cents)}
      />
    </Field>
  )
}

export { IGRPCurrencyField, type IGRPCurrencyFieldProps }
