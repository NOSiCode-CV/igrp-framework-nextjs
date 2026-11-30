"use client"

import { lazy, Suspense, useId, useState, useSyncExternalStore } from "react"
import { useFormContext, Controller } from "react-hook-form"
import * as RPNInput from "react-phone-number-input"

import { cn } from "../cn.js"
import { useIGRPi18n, useIGRPLocale } from "../../../i18n/index.js"
import type { IGRPDisabledReasonProps, IGRPInputProps } from "../../../types.js"
import { Input } from "../../primitives/input.js"
import { IGRPIcon } from "../icon/index.js"
import { igrpOmitNonDomProps } from "../../../lib/dom-props.js"
import { igrpChainHandlers } from "../../../lib/form-binding.js"
import { IGRPLabel } from "../label.js"
import { Field } from "../../primitives/field.js"
import { IGRPFieldDescription, igrpDisabledProps, igrpFieldDescribedBy } from "../field-description.js"

/**
 * Props for the IGRPInputPhone component.
 * @see IGRPInputPhone
 */
interface IGRPInputPhoneProps extends Omit<IGRPInputProps, "onChange" | "ref">, IGRPDisabledReasonProps {
  /** Description text. */
  description?: string
  /** Helper text below the input. */
  helperText?: string
  /** Default phone value. */
  defaultValue?: string
  /** Controlled phone value. */
  value?: string
  /** Use international format. */
  international?: boolean
  /** Default country code. */
  defaultCountry?: RPNInput.Country
  /** Allowed countries. */
  countries?: RPNInput.Country[]
  /** Countries listed first, in this order; the rest follow by name. Defaults to Cabo Verde and its diaspora. */
  priorityCountries?: RPNInput.Country[]
  /** Called when phone value changes. */
  onChange?: (value: string | undefined) => void
  /** Text direction. */
  dir?: "ltr" | "rtl"
}

const noopSubscribe = () => () => {}

/**
 * Pasting a number with its calling code ("+351 912 345 678", "00351…") takes the whole number, so the code moves
 * to the selector. Typed in a national field, the "+" would otherwise be dropped and the code read as digits.
 */
function pasteInto(change: (value: string | undefined) => void) {
  return (event: React.ClipboardEvent<HTMLInputElement>) => {
    // Disabled with a reason, the input is read-only: the paste must not reach the value either.
    if (event.currentTarget.readOnly) return
    const text = event.clipboardData.getData("text").trim().replace(/^00/, "+")
    if (!text.startsWith("+")) return
    const parsed = RPNInput.parsePhoneNumber(text)
    if (!parsed) return
    event.preventDefault()
    change(parsed.number)
  }
}

/** Cabo Verde, then the countries where most of its diaspora lives (canvas «Morada e telefone»). */
const PRIORITY_COUNTRIES: RPNInput.Country[] = ["CV", "PT", "US", "FR", "NL", "SN"]

/** The priority countries on top, then every other country by name. */
function countryOrder(priority: RPNInput.Country[], countries?: RPNInput.Country[]) {
  // The library removes the last option for a code it does not list, so keep only the allowed ones.
  const top = countries ? priority.filter((code) => countries.includes(code)) : priority
  return [...top, "|", "..."] as RPNInput.Props<typeof RPNInput.default>["countryOptionsOrder"]
}
// ~250 lookups per locale: built once per module, not once per mounted input.
const countryLabelsByLocale = new Map<string, Record<string, string>>()

/** @internal Country names in `locale`, in the shape react-phone-number-input expects for `labels`. */
function countryLabels(locale: string) {
  let labels = countryLabelsByLocale.get(locale)
  if (!labels) {
    const names = new Intl.DisplayNames([locale], { type: "region" })
    labels = { ext: "ext." }
    for (const code of RPNInput.getCountries()) labels[code] = names.of(code) ?? code
    countryLabelsByLocale.set(locale, labels)
  }
  return labels
}

/** @internal Wrapper for phone input styling. */
function PhoneInput({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <Input
      data-slot="phone-input"
      autoComplete="tel"
      className={cn("-ms-px rounded-s-none shadow-none focus-visible:z-10 focus-visible:outline-none", className)}
      {...props}
    />
  )
}

/** @internal Country selector for phone input. */
type CountrySelectProps = {
  disabled?: boolean
  /** Set by the phone input while it is disabled with a reason; the country cannot change either. */
  readOnly?: boolean
  value: RPNInput.Country
  onChange: (value: RPNInput.Country) => void
  options: { label: string; value: RPNInput.Country | undefined }[]
}

function CountrySelect({ disabled, readOnly, value, onChange, options }: CountrySelectProps) {
  const i18n = useIGRPi18n()
  const handleSelect = (event: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(event.target.value as RPNInput.Country)
  }

  return (
    <div
      className={cn(
        "relative inline-flex items-center self-stretch rounded-s-control border border-input bg-card py-2 ps-3 pe-2 text-muted-foreground transition-[color,box-shadow] outline-none focus-within:z-10 has-disabled:pointer-events-none has-disabled:opacity-50 has-aria-invalid:border-destructive",
        // Read-only takes the number's read-only fill (canvas «Campo»); only an editable selector reacts to hover.
        readOnly ? "bg-muted" : "hover:bg-muted hover:text-foreground"
      )}
    >
      <div className={cn("inline-flex items-center gap-1")} aria-hidden="true">
        <FlagComponent country={value} countryName={value} aria-hidden="true" />
        {/* The calling code shows apart from the number (DS v3, R44); the select carries the accessible name. */}
        {value && (
          <span className={cn("text-sm text-foreground tabular-nums")}>+{RPNInput.getCountryCallingCode(value)}</span>
        )}
        <span className={cn("text-muted-foreground/80")}>
          <IGRPIcon iconName="ChevronDown" size={16} aria-hidden="true" />
        </span>
      </div>
      {/* Read-only (disabled with a reason) stays legible at full contrast (R01): aria-disabled, not disabled. */}
      <select
        disabled={disabled}
        aria-disabled={readOnly || undefined}
        // One tab stop for a read-only field: the number, which carries the reason.
        tabIndex={readOnly ? -1 : undefined}
        value={value}
        onChange={(event) => {
          if (!readOnly) handleSelect(event)
        }}
        className={cn("absolute inset-0 text-sm opacity-0")}
        aria-label={i18n.inputPhone.countrySelectorLabel}
      >
        <option key="default" value="">
          {i18n.inputPhone.selectCountry}
        </option>
        {options
          .filter((x) => x.value)
          .map((option, i) => (
            <option key={option.value ?? `empty-${i}`} value={option.value}>
              {option.label} {option.value && `+${RPNInput.getCountryCallingCode(option.value)}`}
            </option>
          ))}
      </select>
    </div>
  )
}

// Every country's flag is ~58 KB gzipped: load the set when a phone input first renders, not with the bundle.
const LazyFlag = lazy(() =>
  import("react-phone-number-input/flags").then(({ default: flags }) => ({
    default: function Flag({ country, countryName }: RPNInput.FlagProps) {
      const CountryFlag = flags[country]
      return CountryFlag ? (
        <CountryFlag title={countryName} />
      ) : (
        <IGRPIcon iconName="Phone" size={16} aria-hidden="true" />
      )
    },
  }))
)

function FlagComponent({ country, countryName }: RPNInput.FlagProps) {
  return (
    <span className={cn("w-5 overflow-hidden rounded-sm")}>
      {country ? (
        // Same 3:2 box as a flag, so the selector does not shift when the set arrives.
        <Suspense fallback={<span className={cn("block aspect-[3/2] w-5")} />}>
          <LazyFlag country={country} countryName={countryName} />
        </Suspense>
      ) : (
        <IGRPIcon iconName="Phone" size={16} aria-hidden="true" />
      )}
    </span>
  )
}

/**
 * Phone input with country selector. Integrates with react-hook-form.
 */
function IGRPInputPhone({
  name,
  id,
  label,
  description,
  helperText,
  error,
  defaultValue,
  value,
  placeholder,
  disabled,
  international = true,
  defaultCountry,
  countries,
  priorityCountries = PRIORITY_COUNTRIES,
  onChange,
  className,
  labelClassName,
  inputClassName,
  required,
  dir = "ltr",
  disabledReason,
  ...props
}: IGRPInputPhoneProps) {
  const reason = disabled ? disabledReason : undefined
  const hint = description || helperText
  const _id = useId()
  const fieldName = name ?? id ?? _id
  const fieldId = id ?? name ?? _id
  // Whatever is left belongs to the native element; the IGRP-only keys would
  // otherwise be rendered as invalid DOM attributes.
  const domProps = igrpOmitNonDomProps(props)
  const formContext = useFormContext()
  const i18n = useIGRPi18n()
  const localized = countryLabels(useIGRPLocale())
  // Server ICU and browser ICU can name (and so sort) countries differently; localize only after hydration.
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  )
  const labels = hydrated ? localized : undefined
  const resolvedPlaceholder = placeholder ?? i18n.inputPhone.placeholder
  const [localValue, setLocalValue] = useState(value ?? defaultValue ?? "")

  const handleStandaloneChange = (newValue: string | undefined) => {
    if (value === undefined) setLocalValue(newValue || "")
    onChange?.(newValue)
  }

  if (!formContext) {
    return (
      <Field className={className} dir={dir}>
        {label && <IGRPLabel label={label} className={labelClassName} required={required} id={fieldId} />}

        <RPNInput.default
          className={cn("flex rounded-control has-[:focus-visible]:focus-ring")}
          international={international}
          flagComponent={FlagComponent}
          labels={labels}
          countrySelectComponent={CountrySelect}
          countryOptionsOrder={countryOrder(priorityCountries, countries)}
          limitMaxLength
          inputComponent={PhoneInput}
          numberInputProps={{ className: inputClassName, onPaste: pasteInto(handleStandaloneChange) }}
          id={fieldId}
          placeholder={resolvedPlaceholder}
          value={value !== undefined ? value : localValue}
          onChange={handleStandaloneChange}
          defaultCountry={defaultCountry}
          countries={countries}
          aria-invalid={!!error || undefined}
          aria-required={required || undefined}
          aria-describedby={igrpFieldDescribedBy(fieldId, { error, disabledReason: reason, helperText: hint })}
          {...domProps}
          {...igrpDisabledProps(disabled, reason)}
        />

        <IGRPFieldDescription reserve={!!label} id={fieldId} error={error} disabledReason={reason} helperText={hint} />
      </Field>
    )
  }

  // The field owns onBlur/ref; the caller's onBlur runs after it and never
  // replaces it (see lib/form-binding.ts).
  const { onBlur, ...callerProps } = domProps

  return (
    <Controller
      name={fieldName}
      control={formContext.control}
      defaultValue={defaultValue || ""}
      render={({ field, fieldState }) => (
        <Field className={className} dir={dir}>
          {label && <IGRPLabel label={label} className={labelClassName} required={required} id={fieldId} />}

          <RPNInput.default
            className={cn("flex rounded-control has-[:focus-visible]:focus-ring")}
            international={international}
            flagComponent={FlagComponent}
            labels={labels}
            countrySelectComponent={CountrySelect}
            countryOptionsOrder={countryOrder(priorityCountries, countries)}
            limitMaxLength
            inputComponent={PhoneInput}
            numberInputProps={{
              className: inputClassName,
              onPaste: pasteInto((newValue) => {
                field.onChange(newValue ?? "")
                onChange?.(newValue)
              }),
            }}
            id={fieldId}
            placeholder={resolvedPlaceholder}
            ref={field.ref}
            value={field.value || undefined}
            onChange={(newValue) => {
              // "", not undefined: undefined makes useWatch bring the default back,
              // and null fails z.string() schemas.
              field.onChange(newValue ?? "")
              onChange?.(newValue)
            }}
            onBlur={igrpChainHandlers(field.onBlur, onBlur)}
            defaultCountry={defaultCountry}
            countries={countries}
            aria-invalid={!!fieldState.error || !!error || undefined}
            aria-required={required || undefined}
            aria-describedby={igrpFieldDescribedBy(fieldId, {
              error: error || fieldState.error?.message,
              disabledReason: reason,
              helperText: hint,
            })}
            {...callerProps}
            {...igrpDisabledProps(disabled, reason)}
          />

          <IGRPFieldDescription
            reserve={!!label}
            id={fieldId}
            error={error || fieldState.error?.message}
            disabledReason={reason}
            helperText={hint}
          />
        </Field>
      )}
    />
  )
}

export { IGRPInputPhone, type IGRPInputPhoneProps }
