"use client"

import type { Control, ControllerFieldState, ControllerRenderProps } from "react-hook-form"

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
} from "../../primitives/form.js"
import { use } from "react"

import { cn } from "../cn.js"
import { IGRPFormContext } from "./form-context.js"
import { IGRPRequiredMark } from "../label.js"
import { IGRPFieldMessageSlot } from "../field-description.js"
import { type IGRPPlacementProps } from "../../../types.js"

/**
 * Props for the IGRPFormField component.
 * Wraps react-hook-form FormField with IGRP layout and styling.
 * @see IGRPFormField
 */
interface IGRPFormFieldProps {
  /** Form field name (must match schema). */
  name: string
  /** Field label. */
  label?: string
  /** Helper text shown below the field. */
  helperText?: string
  /**
   * Error message that replaces the form's own message for this field. When set it
   * is always shown — the caller owns when the field is in error.
   */
  errorText?: string
  /** Additional CSS classes for the wrapper. */
  className?: string
  /**
   * @deprecated This props will be deprecated in the next release.
   */
  size?: string
  /** Field content or render function receiving field and fieldState. */
  children: React.ReactNode | ((field: ControllerRenderProps, fieldState: ControllerFieldState) => React.ReactNode)
  /** Whether the field is required. */
  required?: boolean
  /** react-hook-form control. Optional inside IGRPForm or any FormProvider, which supply it. */
  // Any-typed so a `Control<MyValues>` from a typed `useForm` is accepted without a cast.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control?: Control<any, any, any>
  /** Label position ('start' | 'end' | 'center'). */
  labelPlacement?: IGRPPlacementProps
  /** Use horizontal layout (label beside control), e.g. for switches. */
  isToggle?: boolean
  /** CSS classes for the label. */
  labelClassName?: string
  /** A disabled field shows neither help nor error (board «Campo»). */
  disabled?: boolean
  /** Why the field is disabled: shown in place of the helper text while `disabled`. */
  disabledReason?: string
}

/**
 * The line under a form-bound field: the error, else the reason a disabled field gives, else the help.
 * A disabled field without a `disabledReason` shows neither (board «Campo»). Render it inside a `FormItem`.
 */
function IGRPFormFieldMessage({
  helperText,
  error,
  disabledReason,
  disabled,
  reserve,
}: {
  helperText?: string
  /** Error that replaces the form's own message. */
  error?: string
  disabledReason?: string
  disabled?: boolean
  reserve: boolean
}) {
  const { error: formError } = useFormField()
  // A disabled IGRPForm disables every field in it, so their help and error go too.
  const off = disabled || !!use(IGRPFormContext)?.disabled
  const hint = disabledReason || helperText
  return (
    <IGRPFieldMessageSlot reserve={reserve}>
      {!(off && !disabledReason) && (
        <>
          {hint && !formError && !error && <FormDescription>{hint}</FormDescription>}
          <FormMessage message={error} />
        </>
      )}
    </IGRPFieldMessageSlot>
  )
}

/**
 * Form field wrapper integrating with react-hook-form.
 * Must be used inside IGRPFormContext. Renders label, control, helper text, and validation errors.
 */
function IGRPFormField({
  name,
  label,
  helperText,
  errorText,
  className,
  children,
  required,
  control,
  labelPlacement = "start",
  isToggle = false,
  labelClassName,
  disabled,
  disabledReason,
}: IGRPFormFieldProps) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className={className}>
          <FormItem data-disabled={disabled || undefined}>
            <div className={cn("flex flex-col gap-1.5", isToggle && "flex-row items-center gap-2")}>
              {label && (
                <FormLabel className={cn(labelPlacement === "end" && "order-last", "gap-0.5", labelClassName)}>
                  {label}
                  {required && <IGRPRequiredMark />}
                </FormLabel>
              )}

              <FormControl aria-required={required || undefined}>
                {typeof children === "function" ? children(field, fieldState) : children}
              </FormControl>
            </div>

            {/* The line is reserved, so nothing below moves when the error appears. errorText replaces the form's message. */}
            <IGRPFormFieldMessage
              reserve={!!label}
              helperText={helperText}
              error={errorText}
              disabled={disabled}
              disabledReason={disabled ? disabledReason : undefined}
            />
          </FormItem>
        </div>
      )}
    />
  )
}

export { IGRPFormField, IGRPFormFieldMessage, type IGRPFormFieldProps }
