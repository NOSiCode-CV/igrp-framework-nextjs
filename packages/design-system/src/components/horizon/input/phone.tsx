"use client"

import { Fragment, useId, useRef, useState, useSyncExternalStore } from "react"
import { useFormContext, Controller } from "react-hook-form"
import * as RPNInput from "react-phone-number-input"

import { cn } from "../cn.js"
import { igrpFormatMessage, useIGRPi18n, useIGRPLocale } from "../../../i18n/index.js"
import type { IGRPDisabledReasonProps, IGRPInputProps } from "../../../types.js"
import { Input } from "../../primitives/input.js"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "../../primitives/command.js"
import { Popover, PopoverContent, PopoverTrigger } from "../../primitives/popover.js"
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

/** @internal The number, in a box of its own next to the calling code (canvas «Morada e telefone»). */
function PhoneInput({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <Input
      data-slot="phone-input"
      autoComplete="tel"
      className={cn("min-w-0 flex-1 font-mono tabular-nums", className)}
      {...props}
    />
  )
}

/** Accents and case do not count: "franca" finds França. */
const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()

/** @internal cmdk filter: digits (with or without "+") match the start of the calling code, anything else the name. */
function filterCountry(_value: string, search: string, keywords?: string[]) {
  const [name = "", code = ""] = keywords ?? []
  const digits = search.trim().replace(/^\+/, "")
  if (/^\d+$/.test(digits)) return code.startsWith(digits) ? 1 : 0
  return fold(name).includes(fold(search.trim())) ? 1 : 0
}

/** @internal Country selector for phone input. */
type CountrySelectProps = {
  disabled?: boolean
  /** Set by the phone input while it is disabled with a reason; the country cannot change either. */
  readOnly?: boolean
  value: RPNInput.Country
  onChange: (value: RPNInput.Country) => void
  options: { label: string; value: RPNInput.Country | undefined; divider?: boolean }[]
  "aria-invalid"?: boolean
}

/** @internal Searchable calling-code picker: the priority countries, a separator, then every other country. */
function CountrySelect({ disabled, readOnly, value, onChange, options, "aria-invalid": invalid }: CountrySelectProps) {
  const i18n = useIGRPi18n()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const listId = useId()
  // After a pick the library has already focused the number; the popover must not take focus back.
  const picked = useRef(false)
  const divider = options.findIndex((option) => option.divider)
  const groups = (divider < 0 ? [options] : [options.slice(0, divider), options.slice(divider + 1)]).map((group) =>
    group.filter((option): option is { label: string; value: RPNInput.Country } => !!option.value)
  )
  const name = options.find((option) => option.value === value)?.label
  const code = value ? RPNInput.getCountryCallingCode(value) : undefined

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next && !readOnly)
        if (!next) setQuery("")
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          disabled={disabled}
          // Read-only (disabled with a reason) stays legible at full contrast (R01): aria-disabled, not disabled.
          aria-disabled={readOnly || undefined}
          // One tab stop for a read-only field: the number, which carries the reason.
          tabIndex={readOnly ? -1 : undefined}
          aria-invalid={invalid || undefined}
          aria-label={
            value && name
              ? igrpFormatMessage(i18n.inputPhone.countrySelectorValue, { country: name, code: code ?? "" })
              : i18n.inputPhone.countrySelectorLabel
          }
          className={cn(
            "inline-flex h-(--control-h) w-[104px] shrink-0 items-center justify-between gap-2 rounded-control border border-input bg-card px-3 text-sm text-foreground transition-[color,box-shadow] outline-none focus-visible:focus-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive",
            // Read-only takes the number's read-only fill (canvas «Campo»); only an editable selector reacts to hover.
            readOnly ? "cursor-not-allowed bg-muted" : "hover:bg-muted"
          )}
        >
          {code ? (
            <span className="font-mono tabular-nums">+{code}</span>
          ) : (
            <IGRPIcon iconName="Phone" size={16} aria-hidden="true" />
          )}
          <IGRPIcon iconName="ChevronDown" size={16} className={cn("text-muted-foreground")} aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[300px] max-w-[calc(100vw-2rem)] p-0"
        align="start"
        onCloseAutoFocus={(event) => {
          if (picked.current) event.preventDefault()
          picked.current = false
        }}
      >
        {/* cmdk names its search box from the Command label (aria-labelledby). */}
        <Command filter={filterCountry} label={i18n.inputPhone.searchCountry}>
          <CommandInput placeholder={i18n.inputPhone.searchCountry} value={query} onValueChange={setQuery} />
          {/* Keep native wheel scrolling in this portaled list from reaching a parent dialog's document scroll lock. */}
          <CommandList id={listId} onWheel={(event) => event.stopPropagation()}>
            <CommandEmpty>{igrpFormatMessage(i18n.combobox.noResultsFor, { query })}</CommandEmpty>
            {groups.map((group, index) => (
              <Fragment key={index}>
                {index > 0 && <CommandSeparator />}
                <CommandGroup>
                  {group.map((option) => {
                    const optionCode = RPNInput.getCountryCallingCode(option.value)
                    return (
                      <CommandItem
                        key={option.value}
                        value={option.value}
                        keywords={[option.label, optionCode]}
                        data-checked={option.value === value}
                        // cmdk uses aria-selected for the highlighted option, so the chosen one is exposed as checked.
                        aria-checked={option.value === value}
                        onSelect={() => {
                          picked.current = true
                          onChange(option.value)
                          setOpen(false)
                          setQuery("")
                        }}
                      >
                        <span className={cn("min-w-0 flex-1 truncate")}>{option.label}</span>
                        <span className="font-mono text-muted-foreground tabular-nums">+{optionCode}</span>
                      </CommandItem>
                    )
                  })}
                </CommandGroup>
              </Fragment>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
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
      <Field data-disabled={disabled || undefined} className={className} dir={dir}>
        {label && <IGRPLabel label={label} className={labelClassName} required={required} htmlFor={fieldId} />}

        <RPNInput.default
          className={cn("flex gap-2")}
          international={international}
          labels={labels}
          countrySelectComponent={CountrySelect}
          countrySelectProps={{ "aria-invalid": !!error }}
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
          aria-describedby={igrpFieldDescribedBy(fieldId, {
            error,
            disabledReason: reason,
            disabled,
            helperText: hint,
          })}
          {...domProps}
          {...igrpDisabledProps(disabled, reason)}
        />

        <IGRPFieldDescription
          reserve={!!label}
          id={fieldId}
          error={error}
          disabledReason={reason}
          disabled={disabled}
          helperText={hint}
        />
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
        <Field data-disabled={disabled || undefined} className={className} dir={dir}>
          {label && <IGRPLabel label={label} className={labelClassName} required={required} htmlFor={fieldId} />}

          <RPNInput.default
            className={cn("flex gap-2")}
            international={international}
            labels={labels}
            countrySelectComponent={CountrySelect}
            countrySelectProps={{ "aria-invalid": !!fieldState.error || !!error }}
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
              disabled,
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
            disabled={disabled}
            helperText={hint}
          />
        </Field>
      )}
    />
  )
}

export { IGRPInputPhone, type IGRPInputPhoneProps }
