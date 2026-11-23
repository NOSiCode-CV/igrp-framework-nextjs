"use client"

import { useId } from "react"
import { useFormContext, Controller } from "react-hook-form"

import { cn } from "../cn.js"
import { igrpOmitNonDomProps } from "../../../lib/dom-props.js"
import { igrpChainHandlers, igrpMergeRefs } from "../../../lib/form-binding.js"
import type { IGRPDisabledReasonProps, IGRPInputProps } from "../../../types.js"
import { Input } from "../../primitives/input.js"
import { IGRPLabel } from "../label.js"
import { Field } from "../../primitives/field.js"
import { IGRPFieldDescription, igrpDisabledProps, igrpFieldDescribedBy } from "../field-description.js"

/**
 * Props for the IGRPInputTime component.
 * @see IGRPInputTime
 */
interface IGRPInputTimeProps extends Omit<IGRPInputProps, "onChange">, IGRPDisabledReasonProps {
  /** Controlled time value (HH:mm). */
  value?: string
  /** Default time value. */
  defaultValue?: string
  /** Called when value changes. */
  onChange?: (value: string) => void
}

/**
 * Time input (native time picker). Integrates with react-hook-form.
 */
function IGRPInputTime({
  name,
  id,
  label,
  labelClassName,
  helperText = "",
  className,
  inputClassName,
  required = false,
  error,
  value,
  defaultValue,
  onChange,
  disabled,
  disabledReason,
  ...props
}: IGRPInputTimeProps) {
  const reason = disabled ? disabledReason : undefined
  const _id = useId()
  const fieldName = name ?? id ?? _id
  const fieldId = id ?? name ?? _id
  // Whatever is left belongs to the native element; the IGRP-only keys would
  // otherwise be rendered as invalid DOM attributes.
  const domProps = igrpOmitNonDomProps(props)

  const formContext = useFormContext()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    onChange?.(newValue)
  }

  if (!formContext) {
    return (
      <Field>
        {label && <IGRPLabel label={label} className={labelClassName} required={required} id={fieldId} />}

        <div className={cn("relative")}>
          <Input
            id={fieldId}
            name={fieldName}
            type="time"
            required={required}
            aria-required={required}
            aria-invalid={!!error || !!props["aria-invalid"]}
            aria-describedby={igrpFieldDescribedBy(fieldId, { error, disabledReason: reason, helperText })}
            className={cn(
              "peer bg-background py-3 text-sm outline-hidden",
              error && "border-destructive",
              className,
              inputClassName
            )}
            value={value}
            defaultValue={defaultValue}
            onChange={handleChange}
            {...domProps}
            {...igrpDisabledProps(disabled, reason)}
          />
        </div>

        <IGRPFieldDescription
          reserve={!!label}
          id={fieldId}
          error={error}
          disabledReason={reason}
          helperText={helperText}
        />
      </Field>
    )
  }

  // The field owns onBlur/ref; the caller's copies run after it and never replace
  // it (see lib/form-binding.ts).
  const { onBlur, ref, ...callerProps } = domProps

  return (
    <Controller
      name={fieldName}
      control={formContext.control}
      defaultValue={defaultValue || ""}
      render={({ field, fieldState }) => (
        <Field>
          {label && <IGRPLabel label={label} className={labelClassName} required={required} id={fieldId} />}

          <div className={cn("relative")}>
            <Input
              id={fieldId}
              name={fieldName}
              type="time"
              required={required}
              aria-required={required}
              aria-invalid={!!fieldState.error || !!error || !!props["aria-invalid"]}
              aria-describedby={igrpFieldDescribedBy(fieldId, {
                error: error || fieldState.error?.message,
                disabledReason: reason,
                helperText,
              })}
              className={cn(
                "peer bg-background py-3 text-sm outline-hidden",
                (fieldState.error || error) && "border-destructive",
                className,
                inputClassName
              )}
              ref={igrpMergeRefs(field.ref, ref)}
              value={field.value ?? ""}
              onChange={(e) => {
                field.onChange(e)
                handleChange(e)
              }}
              onBlur={igrpChainHandlers(field.onBlur, onBlur)}
              {...callerProps}
              {...igrpDisabledProps(disabled, reason)}
            />
          </div>

          <IGRPFieldDescription
            reserve={!!label}
            id={fieldId}
            error={error || fieldState.error?.message}
            disabledReason={reason}
            helperText={helperText}
          />
        </Field>
      )}
    />
  )
}

export { IGRPInputTime, type IGRPInputTimeProps }
