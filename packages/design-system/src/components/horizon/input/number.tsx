"use client"

import { useState, useEffect, useId, useRef } from "react"
import { useFormContext, Controller } from "react-hook-form"

import { cn } from "../cn.js"
import { igrpOmitNonDomProps } from "../../../lib/dom-props.js"
import { igrpMergeRefs } from "../../../lib/form-binding.js"
import { igrpNumberFormat } from "../../../lib/intl.js"
import { useIGRPi18n, useIGRPLocale } from "../../../i18n/index.js"
import type { IGRPDisabledReasonProps, IGRPInputProps } from "../../../types.js"
import { Input } from "../../primitives/input.js"
import { IGRPLabel } from "../label.js"
import { Field } from "../../primitives/field.js"
import { IGRPFieldDescription, igrpFieldDescribedBy } from "../field-description.js"

/**
 * Props for the IGRPInputNumber component.
 * @see IGRPInputNumber
 */
interface IGRPInputNumberProps extends Omit<IGRPInputProps, "onChange">, IGRPDisabledReasonProps {
  /** Field label. */
  label?: string
  /** Helper text below the input. */
  helperText?: string
  /** Description text. */
  description?: string
  /** Default numeric value. */
  defaultValue?: number
  /** Controlled numeric value. */
  value?: number
  /** Intl.NumberFormat options for display. */
  formatOptions?: Intl.NumberFormatOptions
  /** Minimum value. */
  min?: number
  /** Maximum value. */
  max?: number
  /** Step applied by the ArrowUp/ArrowDown keys. */
  step?: number
  /**
   * Called when the value changes. Receives `undefined` when the field is
   * cleared — clearing used to be unobservable, which made "no value" and
   * "unchanged" indistinguishable to the caller.
   *
   * Declared with method syntax on purpose: it checks the parameter bivariantly, so handlers
   * written for the old `(value: number) => void` signature still compile. Guard for `undefined`.
   */
  onChange?(value: number | undefined): void
  /** Validation error message. */
  error?: string
  /** Message shown when validation fails. */
  errorMessage?: string
}

type NumberValue = number | ""

const separatorCache = new Map<string, { group: string; decimal: string }>()

/**
 * @internal Group/decimal separators of `locale`.
 *
 * Cached per locale: this runs on every keystroke, and constructing an
 * `Intl.NumberFormat` is one of the more expensive things in the input path.
 */
function getLocaleSeparators(locale: string): { group: string; decimal: string } {
  const cached = separatorCache.get(locale)
  if (cached) return cached

  const parts = igrpNumberFormat(locale, { minimumFractionDigits: 1 }).formatToParts(12345.6)
  const separators = {
    group: parts.find((part) => part.type === "group")?.value ?? ",",
    decimal: parts.find((part) => part.type === "decimal")?.value ?? ".",
  }
  separatorCache.set(locale, separators)
  return separators
}

/**
 * @internal Parses what the user typed into a number.
 * Unformatted fields accept the locale decimal separator as well as "." (so
 * pt-PT "1,5" is 1.5, not 15); formatted fields are parsed with the locale
 * separators used to display them, so a value such as "1 234,56" can be
 * edited in place instead of collapsing into 123456.
 */
function parseInputToNumber(inputValue: string, locale: string, formatOptions?: Intl.NumberFormatOptions): number {
  const { group, decimal } = getLocaleSeparators(locale)
  if (!formatOptions) {
    const normalized = decimal === "." ? inputValue : inputValue.split(decimal).join(".")
    return parseFloat(normalized.replace(/[^\d.-]/g, ""))
  }

  let cleaned = inputValue
  // With a dot between thousands (pt), a lone dot that is not followed by a group of three is the decimal mark: "12.5".
  if (group === "." && !cleaned.includes(decimal) && /^[^.]*\.(\d{0,2}|\d{4,})$/.test(cleaned)) {
    cleaned = cleaned.replace(".", decimal)
  }
  cleaned = cleaned.split(group).join("")
  cleaned = cleaned.replace(/[\s\u00a0\u202f]/g, "")
  if (decimal !== ".") cleaned = cleaned.split(decimal).join(".")
  cleaned = cleaned.replace(/[^\d.-]/g, "")

  const parsed = parseFloat(cleaned)
  return formatOptions.style === "percent" ? parsed / 100 : parsed
}

/** @internal Decimal places held by a value, capped at a sane precision. */
function countDecimals(value: number): number {
  if (!Number.isFinite(value)) return 0

  const text = String(value)
  if (text.includes("e-")) {
    const [mantissa, exponent] = text.split("e-")
    return Math.min(10, countDecimals(Number(mantissa)) + Number(exponent))
  }

  const separator = text.indexOf(".")
  return separator === -1 ? 0 : Math.min(10, text.length - separator - 1)
}

/** @internal The resolved `Intl.NumberFormat` options that decide how a value is rounded. */
const ROUNDING_OPTION_KEYS = [
  "minimumFractionDigits",
  "maximumFractionDigits",
  "minimumSignificantDigits",
  "maximumSignificantDigits",
  "roundingMode",
  "roundingPriority",
  "roundingIncrement",
] as const

/** @internal Rounds away binary floating point noise (12.549999999999999 -> 12.55). */
function roundToPrecision(value: number, decimals: number): number {
  if (!Number.isFinite(value)) return value
  const factor = 10 ** Math.min(10, Math.max(0, decimals))
  return Math.round(value * factor) / factor
}

/**
 * @internal Turns the stored value into the string the user edits while the
 * field is focused — unformatted, and in the same unit they type in (percent
 * fields are edited as 25, not 0.25). A formatted field is edited with the
 * locale decimal mark, which its parser reads back ("12,55" in pt).
 */
function toEditableString(
  value: NumberValue,
  formatOptions: Intl.NumberFormatOptions | undefined,
  locale: string
): string {
  if (value === "") return ""
  const text =
    formatOptions?.style === "percent" ? String(roundToPrecision(value * 100, countDecimals(value) + 2)) : String(value)
  return formatOptions ? text.replace(".", getLocaleSeparators(locale).decimal) : text
}

/** @internal Props for the number input field UI. */
type NumberInputFieldProps = {
  value: NumberValue
  onValueChange?: (newValue: NumberValue) => void
  fieldError?: boolean
  label?: string
  fieldName: string
  fieldId: string
  labelClassName?: string
  /** Raw text being typed; `null` when the field is not being edited. */
  draft: string | null
  onFieldFocus: (val: NumberValue) => void
  onFieldBlur: (updateFn?: (v: NumberValue) => void) => void
  onInputChange: (raw: string, updateFn?: (v: NumberValue) => void) => void
  error?: string
  validationError: boolean
  formatOptions?: Intl.NumberFormatOptions
  min?: number
  max?: number
  disabled: boolean
  readOnly: boolean
  required?: boolean
  onIncrement: (val: NumberValue, updateFn?: (v: NumberValue) => void) => void
  onDecrement: (val: NumberValue, updateFn?: (v: NumberValue) => void) => void
  getDisplayValue: (v: NumberValue) => string
  /** react-hook-form's `field.ref`, so the field can be focused when invalid. */
  fieldRef?: React.Ref<HTMLInputElement>
  /** react-hook-form's `field.onBlur`, which marks the field touched. */
  onFieldTouched?: () => void
  /** Id of the rendered helper or error text. */
  ariaDescribedBy?: string
} & Omit<IGRPInputNumberProps, "value" | "onChange" | "label" | "helperText" | "description" | "error" | "errorMessage">

/** @internal Renders the number input field. */
function NumberInputField({
  value,
  onValueChange,
  fieldError,
  label,
  fieldName,
  fieldId,
  labelClassName,
  inputClassName,
  draft,
  onFieldFocus,
  onFieldBlur,
  onInputChange,
  error,
  validationError,
  // Destructured only to keep it out of `inputProps` — formatting happens in
  // `getDisplayValue`, and the option object must never reach the DOM.
  formatOptions: _formatOptions,
  min,
  max,
  disabled,
  readOnly,
  required,
  onIncrement,
  onDecrement,
  getDisplayValue,
  fieldRef,
  onFieldTouched,
  ariaDescribedBy,
  // The caller's handlers run after the component's own, never instead of them.
  onFocus,
  onBlur,
  onKeyDown,
  ref,
  ...inputProps
}: NumberInputFieldProps) {
  void _formatOptions
  // While editing, show exactly what was typed — reformatting per keystroke
  // would swallow a half-typed decimal such as "3.".
  const displayValue = draft ?? getDisplayValue(value)

  return (
    <Field data-disabled={disabled || undefined}>
      {label ? <IGRPLabel label={label} className={labelClassName} required={required} htmlFor={fieldId} /> : null}
      <Input
        id={fieldId}
        // With a reason the field is read-only, not disabled: keep it out of the form data like a disabled one.
        name={inputProps["aria-disabled"] ? undefined : fieldName}
        type="text"
        ref={igrpMergeRefs(fieldRef, ref)}
        value={displayValue}
        onChange={(e) => onInputChange(e.target.value, onValueChange)}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp") {
            e.preventDefault()
            onIncrement(value, onValueChange)
          } else if (e.key === "ArrowDown") {
            e.preventDefault()
            onDecrement(value, onValueChange)
          } else if (e.key === "Enter" && inputProps["aria-disabled"]) {
            e.preventDefault() // a read-only input still submits on Enter; a disabled one cannot
          }
          onKeyDown?.(e)
        }}
        onFocus={(e) => {
          onFieldFocus(value)
          onFocus?.(e)
        }}
        onBlur={(e) => {
          onFieldBlur(onValueChange)
          onFieldTouched?.()
          onBlur?.(e)
        }}
        className={cn("font-mono text-sm tabular-nums", inputClassName)}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={!!(error || validationError || fieldError)}
        aria-describedby={ariaDescribedBy}
        aria-required={required || undefined}
        aria-valuenow={typeof value === "number" ? value : undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        role="spinbutton"
        {...igrpOmitNonDomProps(inputProps)}
      />
    </Field>
  )
}

/** @internal Props for form-connected number input. */
type FormNumberInputProps = {
  field: { value: unknown; onChange: (v: unknown) => void; onBlur: () => void; ref: React.Ref<HTMLInputElement> }
  fieldState: { error?: { message?: string } }
  controlledValue: number | undefined
  prevControlledValueRef: React.MutableRefObject<number | undefined>
  numberInputFieldProps: Omit<NumberInputFieldProps, "value" | "onValueChange" | "fieldError">
  helperOrDescription: string | undefined
  error: string | undefined
  /** Why the field is disabled, while it is. */
  disabledReason: string | undefined
  errorMessage: string
  validationError: boolean
  setValidationError: (v: boolean) => void
  onValueChange?: (value: number | undefined) => void
  className?: string
  disabled?: boolean
}

/** @internal Syncs controlledValue prop with form field and renders the input. */
function FormNumberInput({
  field,
  fieldState,
  controlledValue,
  prevControlledValueRef,
  numberInputFieldProps,
  helperOrDescription,
  error,
  disabledReason,
  disabled,
  errorMessage,
  validationError,
  setValidationError,
  onValueChange,
  className,
}: FormNumberInputProps) {
  useEffect(() => {
    const controlledValueChanged = prevControlledValueRef.current !== controlledValue
    if (controlledValueChanged) {
      prevControlledValueRef.current = controlledValue
    }
    if (controlledValueChanged && field.value !== controlledValue) {
      field.onChange(controlledValue ?? null)
    }
  }, [field.value, controlledValue, field, prevControlledValueRef])

  const displayValue = (() => {
    if (controlledValue !== undefined) return controlledValue
    const raw = field.value
    if (raw === "" || raw === undefined || raw === null) return ""
    const parsed = typeof raw === "number" ? raw : parseFloat(String(raw))
    return Number.isFinite(parsed) ? parsed : ""
  })() as NumberValue

  const formOnValueChange = (newValue: NumberValue) => {
    if (newValue === "") {
      // null, not undefined: react-hook-form treats undefined as "no value" and
      // `useWatch` falls back to the default, so the cleared number came back.
      field.onChange(null)
      setValidationError(false)
      onValueChange?.(undefined)
      return
    }
    field.onChange(newValue)
    onValueChange?.(newValue)
  }

  const { fieldId } = numberInputFieldProps
  const errorText =
    error || fieldState.error?.message || (fieldState.error || validationError ? errorMessage : undefined)

  return (
    <div className={cn("w-full", className)}>
      <NumberInputField
        {...numberInputFieldProps}
        value={displayValue}
        onValueChange={formOnValueChange}
        fieldError={!!fieldState.error}
        fieldRef={field.ref}
        onFieldTouched={field.onBlur}
        ariaDescribedBy={igrpFieldDescribedBy(fieldId, {
          error: errorText,
          disabledReason,
          disabled,
          helperText: helperOrDescription,
        })}
      />
      <IGRPFieldDescription
        reserve={!!numberInputFieldProps.label}
        id={fieldId}
        error={errorText}
        disabledReason={disabledReason}
        disabled={disabled}
        helperText={helperOrDescription}
      />
    </div>
  )
}

/**
 * Numeric input with locale formatting, min/max and arrow-key stepping. Integrates with react-hook-form.
 */
function IGRPInputNumber({
  name,
  id,
  label,
  labelClassName,
  helperText,
  description,
  className,
  defaultValue,
  value: controlledValue,
  formatOptions,
  min,
  max,
  disabled = false,
  readOnly = false,
  step = 1,
  onChange,
  error,
  errorMessage,
  required,
  disabledReason,
  ...props
}: IGRPInputNumberProps) {
  // A disabled field that says why stays focusable: read-only and aria-disabled instead of disabled.
  const reason = disabled ? disabledReason : undefined
  const i18n = useIGRPi18n()
  const locale = useIGRPLocale()
  const resolvedErrorMessage = errorMessage ?? i18n.inputNumber.invalidValueMessage
  const inputProps = props
  const _id = useId()
  const fieldName = name ?? id ?? _id
  const fieldId = id ?? name ?? _id

  const [localValue, setLocalValue] = useState<NumberValue>(controlledValue ?? defaultValue ?? "")
  const [validationError, setValidationError] = useState(false)
  // Raw text while the field is being edited. Kept verbatim so half-typed
  // decimals ("3.", "-", "1,2") survive until the field is left.
  const [draft, setDraft] = useState<string | null>(null)
  const formContext = useFormContext()
  const prevControlledValueRef = useRef<number | undefined>(controlledValue)

  // Shared per locale + options value: consumers pass `formatOptions` inline, so a
  // memo keyed on its identity rebuilt the formatter on every parent render.
  const formatter = igrpNumberFormat(locale, formatOptions)

  const displayValue = !formContext && controlledValue !== undefined ? controlledValue : localValue

  const constrainValue = (newValue: number): number => {
    if (min !== undefined && newValue < min) {
      return min
    }
    if (max !== undefined && newValue > max) {
      return max
    }
    return newValue
  }

  const updateStandaloneValue = (newValue: number) => {
    const constrainedValue = constrainValue(newValue)
    setLocalValue(constrainedValue)
    onChange?.(constrainedValue)
  }

  /** Writes a value through the form field when there is one, local state otherwise. */
  const writeValue = (newValue: NumberValue, updateFn?: (value: NumberValue) => void) => {
    if (updateFn) {
      updateFn(newValue)
      return
    }
    setLocalValue(newValue)
    onChange?.(newValue === "" ? undefined : newValue)
  }

  const stepBy = (currentValue: NumberValue, direction: 1 | -1, updateFn?: (value: NumberValue) => void) => {
    if (disabled || readOnly) return

    const base = typeof currentValue === "number" ? currentValue : 0
    const decimals = Math.max(countDecimals(base), countDecimals(step))
    const newValue = constrainValue(roundToPrecision(base + direction * step, decimals))

    if (updateFn) {
      updateFn(newValue)
    } else {
      updateStandaloneValue(newValue)
    }
    // Keep the edited text in sync when stepping with the arrow keys.
    if (draft !== null) setDraft(toEditableString(newValue, formatOptions, locale))
  }

  const increment = (currentValue: NumberValue, updateFn?: (value: NumberValue) => void) => {
    stepBy(currentValue, 1, updateFn)
  }

  const decrement = (currentValue: NumberValue, updateFn?: (value: NumberValue) => void) => {
    stepBy(currentValue, -1, updateFn)
  }

  /**
   * Records the typed text and publishes the parsed value. Min/max are NOT
   * applied here — clamping mid-typing makes values such as "15" unreachable
   * when `min` is 10. Clamping happens on blur.
   */
  const handleInputChange = (raw: string, updateFn?: (value: NumberValue) => void) => {
    if (disabled || readOnly) return

    setDraft(raw)

    if (raw.trim() === "") {
      setValidationError(false)
      writeValue("", updateFn)
      return
    }

    const numValue = parseInputToNumber(raw, locale, formatOptions)
    if (isNaN(numValue)) {
      // Drop the old value: the error alone is visual, and the form would still submit it.
      writeValue("", updateFn)
      setValidationError(true)
      return
    }

    setValidationError(false)
    writeValue(numValue, updateFn)
  }

  const handleFieldFocus = (currentValue: NumberValue) => {
    if (disabled || readOnly) return
    // Swap the formatted display for an editable one while the user types.
    setDraft(toEditableString(currentValue, formatOptions, locale))
  }

  const handleFieldBlur = (updateFn?: (value: NumberValue) => void) => {
    const editedText = draft
    setDraft(null)
    if (editedText === null) return

    if (editedText.trim() === "") {
      setValidationError(false)
      writeValue("", updateFn)
      return
    }

    const parsed = parseInputToNumber(editedText, locale, formatOptions)
    if (isNaN(parsed)) {
      writeValue("", updateFn)
      setValidationError(true)
      return
    }

    setValidationError(false)
    writeValue(roundToDisplayed(constrainValue(parsed)), updateFn)
  }

  /**
   * Rounds the way the field shows the value, so "10,01 €" never saves 10.005. It reuses the
   * display's resolved rounding options (fraction or significant digits, `roundingMode`,
   * `roundingIncrement`) through `Intl`, not `Math.round`, which turns 1.005 into 1 while
   * `Intl` shows 1,01. Compact, scientific and engineering notation keep the typed value:
   * "1,2 mil" is a summary, and saving 1200 for 1234.56 would lose data.
   */
  const roundToDisplayed = (value: number): number => {
    if (!formatOptions) return roundToPrecision(value, countDecimals(value))
    const resolved = formatter.resolvedOptions()
    if (resolved.notation !== "standard") return value
    const rounding: Intl.NumberFormatOptions = { useGrouping: false }
    for (const key of ROUNDING_OPTION_KEYS) {
      if (resolved[key] !== undefined) Object.assign(rounding, { [key]: resolved[key] })
    }
    // Percent shows value * 100, so the stored fraction keeps two more decimals.
    if (resolved.style === "percent" && rounding.maximumFractionDigits !== undefined) {
      rounding.minimumFractionDigits = Math.min(20, (rounding.minimumFractionDigits ?? 0) + 2)
      rounding.maximumFractionDigits = Math.min(20, rounding.maximumFractionDigits + 2)
    }
    // en-US output is what Number() parses back; it is never shown to the user.
    return Number(igrpNumberFormat("en-US" /* igrp-i18n-ignore */, rounding).format(value))
  }

  const getDisplayValue = (value: NumberValue) => {
    if (value === "") return ""
    if (formatOptions) {
      return formatter.format(value)
    }
    return value.toString()
  }

  const numberInputFieldProps: Omit<NumberInputFieldProps, "value" | "onValueChange" | "fieldError"> = {
    label,
    fieldName,
    fieldId,
    labelClassName,
    draft,
    onFieldFocus: handleFieldFocus,
    onFieldBlur: handleFieldBlur,
    onInputChange: handleInputChange,
    error,
    validationError,
    formatOptions,
    min,
    max,
    disabled: disabled && !reason,
    readOnly: readOnly || !!reason,
    required,
    onIncrement: increment,
    onDecrement: decrement,
    getDisplayValue,
    ...inputProps,
    ...(reason && { "aria-disabled": true }),
  }

  const helperOrDescription = helperText || description

  if (!formContext) {
    const errorText = error || (validationError ? resolvedErrorMessage : undefined)
    return (
      <div className={cn("w-full", className)}>
        <NumberInputField
          {...numberInputFieldProps}
          value={displayValue}
          ariaDescribedBy={igrpFieldDescribedBy(fieldId, {
            error: errorText,
            disabledReason: reason,
            disabled,
            helperText: helperOrDescription,
          })}
        />

        <IGRPFieldDescription
          reserve={!!label}
          id={fieldId}
          error={errorText}
          disabledReason={reason}
          disabled={disabled}
          helperText={helperOrDescription}
        />
      </div>
    )
  }

  return (
    <Controller
      name={fieldName}
      control={formContext.control}
      // No `?? ""`: `z.number()` rejects "". An untouched empty field falls
      // through to the form-level default (usually undefined) and a cleared one
      // writes null, so an optional number needs `z.number().nullish()`. Never
      // `z.coerce.number()`: it turns null into 0, so a cleared required field passes.
      defaultValue={defaultValue}
      render={({ field, fieldState }) => (
        <FormNumberInput
          field={field}
          fieldState={fieldState}
          controlledValue={controlledValue}
          prevControlledValueRef={prevControlledValueRef}
          numberInputFieldProps={numberInputFieldProps}
          helperOrDescription={helperOrDescription}
          error={error}
          disabledReason={reason}
          disabled={disabled}
          errorMessage={resolvedErrorMessage}
          validationError={validationError}
          setValidationError={setValidationError}
          onValueChange={onChange}
          className={className}
        />
      )}
    />
  )
}

export { IGRPInputNumber, type IGRPInputNumberProps }
