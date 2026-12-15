"use client"

import { useEffect, useId, useRef, useState } from "react"
import { useFormContext } from "react-hook-form"

import { cn } from "../cn.js"
import { useIGRPi18n } from "../../../i18n/index.js"
import { igrpOmitNonDomProps } from "../../../lib/dom-props.js"
import { igrpChainHandlers, igrpMergeRefs } from "../../../lib/form-binding.js"
import type { IGRPInputProps } from "../../../types.js"
import { Switch } from "../../primitives/switch.js"
import { IGRPFormField } from "../form/form-field.js"
import { IGRPLabel } from "../label.js"
import { Field, FieldDescription, FieldError } from "../../primitives/field.js"

/**
 * Props for the IGRPSwitch component.
 * @see IGRPSwitch
 */
interface IGRPSwitchProps extends React.ComponentProps<typeof Switch>, Pick<IGRPInputProps, "helperText" | "label"> {
  /** CSS classes for the label. */
  labelClassName?: string
  /** Validation error message. */
  error?: string
  /**
   * Saves the new value the moment the switch changes. While the promise is pending the row is
   * `aria-busy` and says «A guardar…» in a `role="status"`; when it rejects the switch reverts and
   * the row shows the reason: reject with a string written for the user, or anything else for a
   * generic message (an `Error`'s text is technical, so it is never shown). `onCheckedChange`
   * fires only after a successful save; a controlled `checked` need not follow it, the switch
   * keeps the saved value until `checked` changes. So a caller that refetches the value must set
   * `checked` in `onCheckedChange`: if `checked` stays at the old value, a refetch that returns
   * that same value changes nothing and the switch keeps showing the saved one.
   *
   * A switch that saves on change must never sit in a form with a Save button: the user could not
   * tell what is already active from what waits for Save. Use `IGRPCheckbox` in such forms.
   * With `onSave` the switch is not bound to an enclosing `react-hook-form` form.
   */
  onSave?: (checked: boolean) => Promise<unknown>
}

/**
 * Switch/toggle with label, helper text, and form integration.
 * With `onSave` it saves on change (never next to a Save button — see `onSave`).
 */
function IGRPSwitch({
  name,
  id,
  label,
  helperText,
  className,
  labelClassName,
  required,
  error,
  onCheckedChange,
  onSave,
  ...props
}: IGRPSwitchProps) {
  const _id = useId()
  const fielName = name ?? id ?? _id
  const fieldId = id ?? name ?? _id
  const i18n = useIGRPi18n().switch

  const formContext = useFormContext()

  const [savedChecked, setSavedChecked] = useState(props.checked ?? props.defaultChecked ?? false)
  // A newer `checked` from the caller replaces the last saved value; a caller that never
  // updates it still sees the value it saved.
  const [prevChecked, setPrevChecked] = useState(props.checked)
  if (props.checked !== prevChecked) {
    setPrevChecked(props.checked)
    if (props.checked !== undefined) setSavedChecked(props.checked)
  }
  const [status, setStatus] = useState<{ pending?: boolean; saved?: boolean; error?: string }>({})
  // Refs, not state: two change events in one tick would both see a stale `saving`, and a save
  // that settles after unmount must not reach the caller.
  const savingRef = useRef(false)
  const mountedRef = useRef(true)
  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  if (!formContext || onSave) {
    const { checked, defaultChecked, ...domProps } = igrpOmitNonDomProps(props)
    const saving = status.pending !== undefined
    const shownError = status.error ?? error
    // A failed save clears `pending`, which reverts the switch to `savedChecked`.
    const checkedProps = onSave ? { checked: status.pending ?? savedChecked } : { checked, defaultChecked }
    // A disabled switch without a reason shows neither help nor error (board «Campo»).
    const quiet = !!domProps.disabled
    const describedBy = quiet
      ? undefined
      : [shownError && `${fieldId}-error`, helperText && `${fieldId}-description`].filter(Boolean).join(" ") ||
        undefined

    const handleCheckedChange = async (next: boolean) => {
      if (!onSave) return onCheckedChange?.(next)
      if (savingRef.current) return
      savingRef.current = true
      setStatus({ pending: next })
      try {
        await onSave(next)
        if (!mountedRef.current) return
        setSavedChecked(next)
        setStatus({ saved: true })
        onCheckedChange?.(next)
      } catch (reason) {
        // Only a string rejection is meant for the user; an Error carries technical text.
        if (mountedRef.current) setStatus({ error: typeof reason === "string" && reason ? reason : i18n.saveFailed })
      } finally {
        savingRef.current = false
      }
    }

    return (
      <Field aria-busy={saving || undefined} data-disabled={quiet || undefined}>
        <div className={cn("flex items-center gap-2")}>
          <Switch
            id={fieldId}
            name={fielName}
            className={className}
            {...checkedProps}
            onCheckedChange={handleCheckedChange}
            aria-invalid={!!shownError}
            aria-describedby={describedBy}
            aria-required={required || undefined}
            {...domProps}
          />

          {label && (
            <IGRPLabel
              label={label}
              className={cn("text-sm font-normal", labelClassName, shownError && "text-destructive")}
              required={required}
              htmlFor={fieldId}
            />
          )}
        </div>

        {helperText && !quiet && <FieldDescription id={`${fieldId}-description`}>{helperText}</FieldDescription>}

        {/* Board «Switch»: the save outcome, failure included, is a polite status, not an alert. */}
        {onSave && (
          <div role="status" className="text-sm text-muted-foreground">
            {status.error ? (
              <FieldError id={`${fieldId}-error`} role={undefined}>
                {status.error}
              </FieldError>
            ) : saving ? (
              i18n.saving
            ) : status.saved ? (
              i18n.saved
            ) : (
              ""
            )}
          </div>
        )}

        {shownError && !status.error && !quiet && <FieldError id={`${fieldId}-error`}>{shownError}</FieldError>}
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
      name={fielName}
      label={label}
      helperText={helperText}
      required={required}
      control={formContext.control}
      labelPlacement="end"
      isToggle
      labelClassName={cn("text-sm font-normal", labelClassName)}
      disabled={props.disabled}
    >
      {(field, fieldState) => (
        <Switch
          name={fielName}
          required={required}
          className={cn((fieldState.error || error) && "border-destructive", className)}
          ref={igrpMergeRefs(field.ref, ref)}
          checked={field.value === true}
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

export { IGRPSwitch, type IGRPSwitchProps }
