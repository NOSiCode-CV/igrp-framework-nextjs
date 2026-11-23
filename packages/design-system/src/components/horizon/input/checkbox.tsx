"use client"

import { useId } from "react"
import { useFormContext } from "react-hook-form"

import { cn } from "../cn.js"
import { igrpOmitNonDomProps } from "../../../lib/dom-props.js"
import { igrpChainHandlers, igrpMergeRefs } from "../../../lib/form-binding.js"
import type { IGRPInputProps } from "../../../types.js"
import { Checkbox } from "../../primitives/checkbox.js"
import { IGRPFormField } from "../form/form-field.js"
import { IGRPLabel } from "../label.js"
import { Field, FieldDescription, FieldError } from "../../primitives/field.js"

/**
 * Props for the IGRPCheckbox component.
 * @see IGRPCheckbox
 */
interface IGRPCheckboxProps
  extends React.ComponentProps<typeof Checkbox>, Pick<IGRPInputProps, "helperText" | "label"> {
  /** CSS classes for the label. */
  labelClassName?: string
  /** Validation error message. */
  error?: string
}

/**
 * Checkbox with label, helper text, and form integration.
 */
function IGRPCheckbox({
  name,
  id,
  label,
  helperText,
  className,
  labelClassName,
  required,
  error,
  onCheckedChange,
  ...props
}: IGRPCheckboxProps) {
  const _id = useId()
  const fieldName = name ?? id ?? _id
  const fieldId = id ?? name ?? _id

  const formContext = useFormContext()

  if (!formContext) {
    return (
      <Field>
        <div className={cn("flex items-center gap-2")}>
          <Checkbox
            id={fieldId}
            name={fieldName}
            className={cn(className, error && "border-destructive")}
            onCheckedChange={onCheckedChange}
            aria-invalid={!!error}
            aria-describedby={error ? `${fieldId}-error` : helperText ? `${fieldId}-helper` : undefined}
            aria-required={required || undefined}
            {...igrpOmitNonDomProps(props)}
          />

          {label && (
            <IGRPLabel
              label={label}
              className={cn(labelClassName, error && "text-destructive")}
              required={required}
              id={fieldId}
            />
          )}
        </div>

        {helperText && !error && <FieldDescription id={`${fieldId}-helper`}>{helperText}</FieldDescription>}

        {error && <FieldError id={`${fieldId}-error`}>{error}</FieldError>}
      </Field>
    )
  }

  // The field owns checked/onBlur/ref; the caller's copies never replace it
  // (see lib/form-binding.ts).
  const { checked: _checked, defaultChecked: _defaultChecked, onBlur, ref, ...callerProps } = igrpOmitNonDomProps(props)
  void _checked
  void _defaultChecked

  return (
    <IGRPFormField
      errorText={error}
      name={fieldName}
      label={label}
      helperText={helperText}
      required={required}
      control={formContext.control}
      labelPlacement="end"
      isToggle
    >
      {(field, fieldState) => (
        <Checkbox
          required={required}
          className={cn(
            "bg-backsground",
            (fieldState.error || error) && "border-destructive",
            className
          )}
          ref={igrpMergeRefs(field.ref, ref)}
          checked={field.value === "indeterminate" ? "indeterminate" : field.value === true}
          onCheckedChange={(checked) => {
            field.onChange(checked)
            if (onCheckedChange) {
              onCheckedChange(checked)
            }
          }}
          onBlur={igrpChainHandlers(field.onBlur, onBlur)}
          aria-invalid={!!fieldState.error || !!error}
          {...callerProps}
        />
      )}
    </IGRPFormField>
  )
}

export { IGRPCheckbox, type IGRPCheckboxProps }
