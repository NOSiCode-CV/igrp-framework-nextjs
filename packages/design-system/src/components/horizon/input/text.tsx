"use client"

import { useId } from "react"
import { useFormContext } from "react-hook-form"

import { cn } from "../cn.js"
import { igrpChainHandlers, igrpMergeRefs } from "../../../lib/form-binding.js"
import type { IGRPDisabledReasonProps, IGRPInputProps } from "../../../types.js"
import { Input } from "../../primitives/input.js"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../../primitives/form.js"
import { Field } from "../../primitives/field.js"
import {
  IGRPFieldDescription,
  IGRPFieldMessageSlot,
  igrpDisabledProps,
  igrpFieldDescribedBy,
} from "../field-description.js"
import { IGRPIcon } from "../icon/index.js"
import { IGRPLabel, IGRPRequiredMark } from "../label.js"

/**
 * Props for the IGRPInputText component.
 * Extends IGRPInputProps with text input specifics.
 * @see IGRPInputText
 */
interface IGRPInputTextProps extends IGRPInputProps, IGRPDisabledReasonProps {
  /**
   * Input type. Use IGRPInputPassword, IGRPInputNumber or IGRPInputUrl for a toggle, stepper or protocol picker.
   * For identifiers and codes (NIF, postal codes) keep `"text"` and pass `inputMode="numeric"`, never `"number"`:
   * a number input drops leading zeros and changes the value on scroll.
   */
  type?: "text" | "email" | "number" | "url" | "tel" | "search"
  /** Validation error message (overrides form field error). */
  error?: string
}

/**
 * Text input with label, helper text, optional icon, and form integration.
 * Auto-wires to IGRPForm when inside form context.
 */
function IGRPInputText({
  name,
  id,
  type = "text",
  label,
  helperText,
  showIcon = false,
  iconName = "House",
  iconSize = 16,
  iconPlacement = "start",
  iconClassName,
  className,
  labelClassName,
  required,
  inputClassName,
  error,
  disabled,
  disabledReason,
  ...props
}: IGRPInputTextProps) {
  const reason = disabled ? disabledReason : undefined
  const _id = useId()
  const fieldName = name ?? id ?? _id
  const fieldId = id ?? name ?? _id

  const formContext = useFormContext()

  const positionIcon = iconPlacement === "start" ? "start-0 ps-3" : "end-0 pe-3"
  const positionParentIcon = iconPlacement === "start" ? "ps-9" : "pe-9"

  if (formContext) {
    // The field owns value/onChange/onBlur/ref; a caller's copy must never replace
    // the binding (see lib/form-binding.ts). Value props are dropped — the form is
    // the source of truth — and handlers/refs run after the field's.
    const { value: _value, defaultValue: _defaultValue, onChange, onBlur, ref, ...callerProps } = props
    void _value
    void _defaultValue

    return (
      <FormField
        control={formContext.control}
        name={fieldName}
        render={({ field, fieldState }) => (
          <FormItem className={className} data-disabled={disabled || undefined}>
            {label && (
              <FormLabel className={cn("gap-0.5", labelClassName)}>
                {label}
                {required && <IGRPRequiredMark />}
              </FormLabel>
            )}
            <div className={cn("relative")}>
              <FormControl>
                <Input
                  name={fieldName}
                  type={type}
                  required={required}
                  aria-required={required}
                  className={cn("peer py-3 outline-hidden", showIcon && positionParentIcon, inputClassName)}
                  ref={igrpMergeRefs(field.ref, ref)}
                  value={field.value ?? ""}
                  onChange={igrpChainHandlers(field.onChange, onChange)}
                  onBlur={igrpChainHandlers(field.onBlur, onBlur)}
                  {...callerProps}
                  {...igrpDisabledProps(disabled, reason)}
                />
              </FormControl>
              {showIcon && (
                <div
                  className={cn(
                    "pointer-events-none absolute inset-y-0 flex items-center text-muted-foreground",
                    positionIcon
                  )}
                >
                  <IGRPIcon iconName={iconName} size={iconSize} className={iconClassName} />
                </div>
              )}
            </div>
            <IGRPFieldMessageSlot reserve={!!label}>
              {/* Disabled without a reason: neither help nor error (board «Campo»). */}
              {!(disabled && !reason) && (
                <>
                  {(reason || helperText) && !fieldState.error && !error && (
                    <FormDescription>{reason || helperText}</FormDescription>
                  )}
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
    <Field className={className} data-invalid={error ? true : undefined} data-disabled={disabled || undefined}>
      {label && <IGRPLabel label={label} className={labelClassName} required={required} htmlFor={fieldId} />}

      <div className={cn("relative")}>
        <Input
          id={fieldId}
          name={fieldName}
          type={type}
          required={required}
          aria-required={required}
          aria-invalid={!!error || !!props["aria-invalid"]}
          aria-describedby={igrpFieldDescribedBy(fieldId, { error, disabledReason: reason, disabled, helperText })}
          className={cn("peer py-3 outline-hidden", showIcon && positionParentIcon, inputClassName)}
          {...props}
          {...igrpDisabledProps(disabled, reason)}
        />
        {showIcon && (
          <div
            className={cn(
              "pointer-events-none absolute inset-y-0 flex items-center text-muted-foreground",
              positionIcon
            )}
          >
            <IGRPIcon iconName={iconName} size={iconSize} className={iconClassName} />
          </div>
        )}
      </div>

      <IGRPFieldDescription
        reserve={!!label}
        id={fieldId}
        error={error}
        disabledReason={reason}
        disabled={disabled}
        helperText={helperText}
      />
    </Field>
  )
}

export { IGRPInputText, type IGRPInputTextProps }
