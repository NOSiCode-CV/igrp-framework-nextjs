"use client"

import { useEffect, useId, useMemo, type ReactNode } from "react"
import { useFormContext } from "react-hook-form"

import { cn } from "../cn.js"
import { igrpChainHandlers, igrpMergeRefs } from "../../../lib/form-binding.js"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../../primitives/form.js"
import { igrpOmitNonDomProps } from "../../../lib/dom-props.js"
import type { IGRPInputProps, IGRPOptionsProps } from "../../../types.js"
import { Input } from "../../primitives/input.js"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../../primitives/select.js"
import { useIGRPi18n } from "../../../i18n/index.js"
import { IGRPLabel, IGRPRequiredMark } from "../label.js"
import { Field } from "../../primitives/field.js"
import { IGRPFieldDescription, IGRPFieldMessageSlot, igrpFieldDescribedBy } from "../field-description.js"

/**
 * Props for the IGRPInputAddOn component.
 * @see IGRPInputAddOn
 */
interface IGRPInputAddOnProps extends Omit<
  IGRPInputProps,
  "showIcon" | "iconName" | "iconSize" | "iconPlacement" | "iconClassName"
> {
  /** Options for the addon select. */
  options: IGRPOptionsProps[]
  /** Label for the option group. */
  optionLabel?: string
  /** Selected addon value. */
  selectValue?: string
  /** Called when addon selection changes. */
  onSelectValueChange?(value: string): void
  /** CSS classes for the label. */
  classNameLabel?: string
}

/**
 * Input with a select addon (e.g. prefix/suffix). Submits under `name` and binds to IGRPForm when inside one.
 */
function IGRPInputAddOn({
  optionLabel,
  options,
  selectValue,
  onSelectValueChange,
  label,
  className: classNameGlobal,
  classNameLabel,
  name,
  id,
  error,
  helperText,
  required,
  ...props
}: IGRPInputAddOnProps) {
  const i18n = useIGRPi18n()
  const _id = useId()
  const ref = id ?? name ?? _id
  const fieldName = name ?? id ?? _id
  const formContext = useFormContext()

  const defaultValue = useMemo(() => options?.[0]?.value, [options])

  useEffect(() => {
    if (defaultValue && !selectValue) {
      onSelectValueChange?.(String(defaultValue))
    }
  }, [defaultValue, selectValue, onSelectValueChange])

  const inputClassName =
    "flex-1 rounded-none border-0 px-3 py-2 shadow-none focus-visible:ring-0 focus-visible:outline-none"

  const group = (input: ReactNode) => (
    /* The embedded select/input drop their own rings, so the wrapper shows focus. */
    <div
      className={cn(
        "flex overflow-hidden rounded-control border border-input transition-[color,box-shadow] hover:not-has-[:disabled,[aria-invalid=true]]:border-foreground has-[:focus-visible]:focus-ring",
        // The error edge and focus ring follow the input inside (WCAG 1.4.11).
        "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:outline-focus-ring-destructive"
      )}
    >
      <Select value={selectValue} onValueChange={onSelectValueChange}>
        <SelectTrigger
          aria-label={optionLabel ?? i18n.inputAddons.selectOption}
          className={cn(
            "min-w-20 rounded-none border-0 border-r px-3 py-2 shadow-none focus:ring-0 focus-visible:ring-0 focus-visible:outline-none"
          )}
        >
          <SelectValue>
            {selectValue && (
              <span className={cn("font-semibold", options.find((color) => color.value === selectValue)?.color)}>
                {options.find((color) => color.value === selectValue)?.label}
              </span>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {optionLabel && <SelectLabel className={cn("text-sm")}>{optionLabel}</SelectLabel>}
            {options?.map((option) => (
              <SelectItem
                key={option.value}
                value={String(option.value)}
                className={cn("cursor-pointer font-semibold", option.color)}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      {input}
    </div>
  )

  if (formContext) {
    // The field owns value/onChange/onBlur/ref; the caller's handlers run after it (lib/form-binding.ts).
    const { value: _value, defaultValue: _defaultValue, onChange, onBlur, ref: callerRef, ...callerProps } = props
    void _value
    void _defaultValue
    return (
      <FormField
        control={formContext.control}
        name={fieldName}
        render={({ field, fieldState }) => (
          <FormItem className={classNameGlobal} data-disabled={props.disabled || undefined}>
            {label && (
              <FormLabel className={cn("gap-0.5", classNameLabel)}>
                {label}
                {required && <IGRPRequiredMark />}
              </FormLabel>
            )}
            {group(
              <FormControl>
                <Input
                  name={fieldName}
                  required={required}
                  className={inputClassName}
                  ref={igrpMergeRefs(field.ref, callerRef)}
                  value={field.value ?? ""}
                  onChange={igrpChainHandlers(field.onChange, onChange)}
                  onBlur={igrpChainHandlers(field.onBlur, onBlur)}
                  {...igrpOmitNonDomProps(callerProps)}
                />
              </FormControl>
            )}
            <IGRPFieldMessageSlot reserve={false}>
              {/* Disabled: neither help nor error (board «Campo»). */}
              {!props.disabled && (
                <>
                  {helperText && !fieldState.error && !error && <FormDescription>{helperText}</FormDescription>}
                  <FormMessage message={error} />
                </>
              )}
            </IGRPFieldMessageSlot>
          </FormItem>
        )}
      />
    )
  }

  return (
    <Field className={classNameGlobal} data-disabled={props.disabled || undefined}>
      {label && <IGRPLabel label={label} className={classNameLabel} required={required} htmlFor={ref} />}
      {group(
        <Input
          id={ref}
          name={fieldName}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={igrpFieldDescribedBy(ref, { error, helperText, disabled: props.disabled })}
          className={inputClassName}
          {...igrpOmitNonDomProps(props)}
        />
      )}
      <IGRPFieldDescription reserve={false} id={ref} error={error} helperText={helperText} disabled={props.disabled} />
    </Field>
  )
}

export { IGRPInputAddOn, type IGRPInputAddOnProps }
