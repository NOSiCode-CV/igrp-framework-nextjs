"use client"

import { cn } from "./cn.js"
import { FieldDescription, FieldError } from "../primitives/field.js"

/**
 * Props for the IGRPFieldDescription component.
 * @see IGRPFieldDescription
 */
interface IGRPFieldDescriptionProps {
  /** Helper text shown below the field. */
  helperText?: string
  /** Validation error message. */
  error?: string
  /** Why the field is disabled. Pass it only while the field is disabled; it replaces the helper text. */
  disabledReason?: string
  /** A disabled field without a `disabledReason` shows neither help nor error (board «Campo»). */
  disabled?: boolean
  /** Reserve the line even when it is empty. Pass `false` for a field without a label, which usually sits in a row next to a button. */
  reserve?: boolean
  /** Field id: the helper renders as `{id}-description`, the reason as `{id}-reason` and the error as `{id}-error`, for the control's `aria-describedby`. */
  id?: string
}

type IGRPFieldMessages = Pick<IGRPFieldDescriptionProps, "helperText" | "error" | "disabledReason" | "disabled">

/** The id of the one message {@link IGRPFieldDescription} shows for `id`, for the control's `aria-describedby`. */
function igrpFieldDescribedBy(id: string, { error, disabledReason, helperText, disabled }: IGRPFieldMessages) {
  if (disabled && !disabledReason) return undefined
  if (error) return `${id}-error`
  if (disabledReason) return `${id}-reason`
  return helperText ? `${id}-description` : undefined
}

/** Enter in a read-only input still submits its form; a disabled one cannot. */
function preventImplicitSubmit(event: React.KeyboardEvent) {
  if (event.key === "Enter") event.preventDefault()
}

/**
 * A disabled field that says why stays focusable: it is `aria-disabled` and read-only instead of `disabled`.
 * Like a disabled field, it is left out of the form data (no `name`) and Enter does not submit the form.
 * Spread it after the caller's props, with `disabled` destructured out of them.
 */
function igrpDisabledProps(disabled: boolean | undefined, disabledReason: string | undefined) {
  return disabled && disabledReason
    ? { readOnly: true, "aria-disabled": true as const, name: undefined, onKeyDown: preventImplicitSubmit }
    : { disabled }
}

/**
 * Reserves one line under a field, so the content below does not move when an error appears.
 * With `reserve={false}` it renders only its children: an empty wrapper would still add the field's gap.
 */
function IGRPFieldMessageSlot({
  className,
  reserve = true,
  ...props
}: React.ComponentProps<"div"> & { reserve?: boolean }) {
  if (!reserve) return <>{props.children}</>
  return <div data-slot="field-message" className={cn("min-h-5", className)} {...props} />
}

/**
 * The line under a field: the error, else the reason a disabled field gives, else the helper text.
 * The line is reserved even when empty, unless `reserve` is false.
 */
function IGRPFieldDescription({
  helperText,
  error,
  disabledReason,
  disabled,
  id,
  reserve = true,
}: IGRPFieldDescriptionProps) {
  if (disabled && !disabledReason) return <IGRPFieldMessageSlot reserve={reserve} />
  const hint = disabledReason || helperText

  return (
    <IGRPFieldMessageSlot reserve={reserve}>
      {error ? (
        <FieldError id={id && `${id}-error`}>{error}</FieldError>
      ) : (
        hint && (
          <FieldDescription id={id && `${id}-${disabledReason ? "reason" : "description"}`}>{hint}</FieldDescription>
        )
      )}
    </IGRPFieldMessageSlot>
  )
}

export {
  IGRPFieldDescription,
  IGRPFieldMessageSlot,
  igrpDisabledProps,
  igrpFieldDescribedBy,
  type IGRPFieldDescriptionProps,
}
