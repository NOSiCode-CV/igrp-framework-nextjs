"use client"

import { useId, useState } from "react"
import { useFormContext, Controller } from "react-hook-form"

import { useIGRPi18n } from "../../../i18n/index.js"
import { igrpOmitNonDomProps } from "../../../lib/dom-props.js"
import { igrpChainHandlers, igrpMergeRefs } from "../../../lib/form-binding.js"
import type { IGRPDisabledReasonProps, IGRPInputProps } from "../../../types.js"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "../../primitives/input-group.js"
import { IGRPIcon } from "../icon/index.js"
import { IGRPLabel } from "../label.js"
import { Field } from "../../primitives/field.js"
import { IGRPFieldDescription, igrpDisabledProps, igrpFieldDescribedBy } from "../field-description.js"

/**
 * Props for the IGRPInputPassword component.
 * @see IGRPInputPassword
 */
interface IGRPInputPasswordProps extends Omit<IGRPInputProps, "onChange">, IGRPDisabledReasonProps {
  /** Controlled password value. */
  value?: string
  /** Default password value. */
  defaultValue?: string
  /** Called when value changes. */
  onChange?: (value: string) => void
  /** Show toggle to reveal/hide password. */
  showPasswordToggle?: boolean
  /**
   * @deprecated This props will be deprecated in the next release.
   */
  IGRPGridSize?: string
}

/**
 * Password input with optional visibility toggle. Integrates with react-hook-form.
 */
function IGRPInputPassword({
  name,
  id,
  label,
  labelClassName,
  helperText,
  className,
  inputClassName,
  required = false,
  error,
  value,
  defaultValue,
  onChange,
  showPasswordToggle = true,
  disabled,
  disabledReason,
  ...props
}: IGRPInputPasswordProps) {
  const reason = disabled ? disabledReason : undefined
  const _id = useId()
  const fieldName = name ?? id ?? _id
  const fieldId = id ?? name ?? _id
  // Whatever is left belongs to the native element; the IGRP-only keys would
  // otherwise be rendered as invalid DOM attributes.
  const domProps = igrpOmitNonDomProps(props)

  const [showPassword, setShowPassword] = useState(false)
  const formContext = useFormContext()
  const i18n = useIGRPi18n()
  const toggleLabel = showPassword ? i18n.inputPassword.hidePasswordLabel : i18n.inputPassword.showPasswordLabel
  const [localValue, setLocalValue] = useState(value ?? defaultValue ?? "")

  const handleStandaloneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    if (value === undefined) setLocalValue(newValue)
    onChange?.(newValue)
  }

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  if (!formContext) {
    return (
      <Field data-disabled={disabled || undefined} className={className} data-invalid={error ? true : undefined}>
        {label && <IGRPLabel label={label} className={labelClassName} required={required} htmlFor={fieldId} />}

        <InputGroup>
          <InputGroupInput
            className={inputClassName}
            id={fieldId}
            name={fieldName}
            type={showPassword ? "text" : "password"}
            spellCheck={false}
            autoComplete="current-password"
            required={required}
            aria-required={required}
            aria-invalid={!!error || !!props["aria-invalid"]}
            aria-describedby={igrpFieldDescribedBy(fieldId, { error, disabledReason: reason, disabled, helperText })}
            value={value !== undefined ? value : localValue}
            defaultValue={defaultValue}
            onChange={handleStandaloneChange}
            {...domProps}
            {...igrpDisabledProps(disabled, reason)}
          />

          {showPasswordToggle && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-xs"
                onClick={togglePasswordVisibility}
                aria-label={toggleLabel}
                name="toggle-password-visibility"
              >
                <IGRPIcon iconName={showPassword ? "EyeOff" : "Eye"} aria-hidden="true" />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>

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

  // The field owns onBlur/ref; the caller's copies run after it and never replace
  // it (see lib/form-binding.ts).
  const { onBlur, ref, ...callerProps } = domProps

  return (
    <Controller
      name={fieldName}
      control={formContext.control}
      defaultValue={defaultValue || ""}
      render={({ field, fieldState }) => (
        <Field
          data-disabled={disabled || undefined}
          className={className}
          data-invalid={fieldState.error || error ? true : undefined}
        >
          {label && <IGRPLabel label={label} className={labelClassName} required={required} htmlFor={fieldId} />}

          <InputGroup>
            <InputGroupInput
              className={inputClassName}
              id={fieldId}
              type={showPassword ? "text" : "password"}
              spellCheck={false}
              autoComplete="current-password"
              required={required}
              aria-required={required}
              aria-invalid={!!fieldState.error || !!error || !!props["aria-invalid"]}
              aria-describedby={igrpFieldDescribedBy(fieldId, {
                error: error || fieldState.error?.message,
                disabledReason: reason,
                disabled,
                helperText,
              })}
              ref={igrpMergeRefs(field.ref, ref)}
              value={field.value ?? ""}
              onChange={(e) => {
                field.onChange(e)
                onChange?.(e.target.value)
              }}
              onBlur={igrpChainHandlers(field.onBlur, onBlur)}
              {...callerProps}
              {...igrpDisabledProps(disabled, reason)}
            />

            {showPasswordToggle && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton size="icon-xs" onClick={togglePasswordVisibility} aria-label={toggleLabel}>
                  <IGRPIcon iconName={showPassword ? "EyeOff" : "Eye"} aria-hidden="true" />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>

          <IGRPFieldDescription
            reserve={!!label}
            id={fieldId}
            error={error || fieldState.error?.message}
            disabledReason={reason}
            disabled={disabled}
            helperText={helperText}
          />
        </Field>
      )}
    />
  )
}

export { IGRPInputPassword, type IGRPInputPasswordProps }
