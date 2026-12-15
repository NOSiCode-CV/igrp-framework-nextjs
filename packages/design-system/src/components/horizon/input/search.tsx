"use client"

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react"
import { useFormContext } from "react-hook-form"
import type { VariantProps } from "class-variance-authority"

import { cn } from "../cn.js"
import { igrpOmitNonDomProps } from "../../../lib/dom-props.js"
import { igrpChainHandlers, igrpMergeRefs } from "../../../lib/form-binding.js"
import type { IGRPDisabledReasonProps, IGRPInputProps } from "../../../types.js"
import { InputGroup, InputGroupAddon, InputGroupInput } from "../../primitives/input-group.js"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../../primitives/form.js"
import { IGRPButton } from "../button.js"
import {
  IGRPFieldDescription,
  IGRPFieldMessageSlot,
  igrpDisabledProps,
  igrpFieldDescribedBy,
} from "../field-description.js"
import { IGRPIcon, type IGRPIconName } from "../icon/index.js"
import { IGRPLabel, IGRPRequiredMark } from "../label.js"
import { Field } from "../../primitives/field.js"
import { useIGRPi18n } from "../../../i18n/index.js"

/**
 * Props for the IGRPInputSearch component.
 * @see IGRPInputSearch
 */
interface IGRPInputSearchProps
  extends
    Omit<IGRPInputProps, "value" | "defaultValue" | "iconName" | "showIcon" | "iconPlacement">,
    IGRPDisabledReasonProps {
  /** Controlled search value. */
  value?: string
  /** Default search value. */
  defaultValue?: string
  /** Called on search (with optional debounce). */
  onSearch?: (value: string) => void
  /** Called when input value changes. */
  setValueChange?: (value: string) => void
  /**
   * Leading adornment. A node replaces the search icon; `false` removes it.
   * When set, `showStartIcon` / `startIcon` are ignored.
   */
  startAdornment?: ReactNode | false
  /**
   * Trailing submit control. A node replaces the default submit button; `false`
   * removes it. When set, `showSubmitButton` and the `submit*` props are ignored.
   */
  submit?: ReactNode | false
  /**
   * Debounce `onSearch` while typing, by this many ms; `false` (default) only
   * searches on Enter / submit. Wins over `isDebounce` / `debounceMs`.
   */
  debounce?: number | false
  /**
   * Ignored: the input has no icon of its own. Use `startAdornment`.
   * @deprecated No effect.
   */
  iconName?: IGRPIconName | string
  /**
   * Shows the icon on the default submit button.
   * @deprecated Use `submit` to render your own submit control.
   */
  showIcon?: boolean
  /**
   * Icon position on the default submit button.
   * @deprecated Use `submit` to render your own submit control.
   */
  iconPlacement?: IGRPInputProps["iconPlacement"]
  /**
   * Show icon at start of input.
   * @deprecated Use `startAdornment` (`false` to hide).
   */
  showStartIcon?: boolean
  /**
   * Icon name for start icon.
   * @deprecated Use `startAdornment={<IGRPIcon iconName="…" />}`.
   */
  startIcon?: IGRPIconName | string
  /**
   * Show submit button.
   * @deprecated Use `submit` (`false` to hide).
   */
  showSubmitButton?: boolean
  /** Icon for submit button. */
  submitIcon?: IGRPIconName | string
  /** Label for submit button. */
  submitButtonLabel?: string
  /** CSS classes for submit button. */
  submitButtonClassName?: string
  /**
   * Enable debounce for onSearch.
   * @deprecated Use `debounce={ms}`.
   */
  isDebounce?: boolean
  /**
   * Debounce delay in ms.
   * @deprecated Use `debounce={ms}`.
   */
  debounceMs?: number
  /** Submit button variant. */
  submitVariant?: VariantProps<typeof IGRPButton>["variant"]
  /** Show loading state. */
  loading?: boolean
}

/**
 * @internal Wraps the supplied input element with the start-icon and submit-button decorations.
 * The caller owns the input element so it can optionally be wrapped in `<FormControl>` for proper
 * label↔input id forwarding under form context.
 */
function SearchInputDecoration({
  inputNode,
  startAdornment,
  submit,
  showStartIcon,
  startIcon,
  showSubmitButton,
  submitButtonClassName,
  submitButtonLabel,
  submitIcon,
  submitVariant,
  loading,
  onSearch,
  value,
  iconPlacement,
  showIcon,
  disabled,
}: {
  inputNode: ReactNode
  startAdornment?: ReactNode | false
  submit?: ReactNode | false
  showStartIcon: boolean
  startIcon: IGRPIconName | string
  showSubmitButton: boolean
  submitButtonClassName?: string
  submitButtonLabel?: string
  submitIcon: IGRPIconName | string
  submitVariant: VariantProps<typeof IGRPButton>["variant"]
  loading?: boolean
  onSearch?: (value: string) => void
  value: string
  iconPlacement?: IGRPInputProps["iconPlacement"]
  showIcon?: boolean
  disabled?: boolean
}) {
  const i18n = useIGRPi18n()
  const submitName = submitButtonLabel ?? i18n.inputSearch.submit
  return (
    <InputGroup>
      {startAdornment !== undefined
        ? startAdornment !== false && <InputGroupAddon align="inline-start">{startAdornment}</InputGroupAddon>
        : showStartIcon && (
            <InputGroupAddon align="inline-start">
              <IGRPIcon iconName={startIcon} aria-hidden="true" />
            </InputGroupAddon>
          )}

      {inputNode}

      {submit !== undefined
        ? submit !== false && <InputGroupAddon align="inline-end">{submit}</InputGroupAddon>
        : showSubmitButton && (
            <InputGroupAddon align="inline-end">
              <IGRPButton
                className={cn(submitButtonClassName)}
                aria-label={submitName}
                type="button"
                onClick={() => onSearch?.(value)}
                disabled={disabled}
                showIcon={showIcon}
                iconName={submitIcon}
                variant={submitVariant}
                loading={loading}
                iconPlacement={iconPlacement}
              >
                {submitButtonLabel}
              </IGRPButton>
            </InputGroupAddon>
          )}
    </InputGroup>
  )
}

/**
 * Trailing-edge debounce whose pending timer survives re-renders.
 *
 * The timer lives in a ref and the callback in another, so neither a re-render
 * nor a changing `onSearch` identity restarts the debounce or strands a timer.
 * A previous version built the debouncer during render, which gave every render
 * a fresh `timeout` binding — nothing was ever cancelled and `onSearch` fired
 * once per keystroke.
 *
 * `isCurrent` runs when the timer fires: a value the field no longer holds (a
 * form `reset()`, a programmatic change) is dropped, so stale results never
 * come back. `cancel` lets Enter and the submit button search once, not twice.
 */
function useDebouncedCallback(
  callback: ((value: string) => void) | undefined,
  delay: number,
  isCurrent: (value: string) => boolean
) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const callbackRef = useRef(callback)
  const isCurrentRef = useRef(isCurrent)

  // Synced in an effect rather than during render: the pending timer fires well
  // after commit, so it always sees the latest callback either way.
  useEffect(() => {
    callbackRef.current = callback
    isCurrentRef.current = isCurrent
  }, [callback, isCurrent])

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    },
    []
  )

  const cancel = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = null
  }, [])

  const run = useCallback(
    (value: string) => {
      cancel()
      timeoutRef.current = setTimeout(() => {
        timeoutRef.current = null
        if (isCurrentRef.current(value)) callbackRef.current?.(value)
      }, delay)
    },
    [delay, cancel]
  )

  return { run, cancel }
}

/**
 * Search input with optional icon, submit button, and debounce. Integrates with react-hook-form.
 */
function IGRPInputSearch({
  name,
  id,
  label,
  helperText,
  className,
  required = false,
  error,
  value: controlledValue,
  defaultValue = "",
  onSearch,
  setValueChange,
  showStartIcon = true,
  startIcon = "Search",
  showSubmitButton = true,
  submitIcon = "ArrowRight",
  submitButtonLabel,
  submitButtonClassName,
  debounceMs = 2000,
  isDebounce = false,
  debounce,
  startAdornment,
  submit,
  showIcon = true,
  iconPlacement,
  submitVariant = "ghost",
  loading,
  disabled,
  disabledReason,
  ...props
}: IGRPInputSearchProps) {
  const reason = disabled ? disabledReason : undefined
  const _id = useId()
  const fieldName = name ?? id ?? _id
  const fieldId = id ?? name ?? _id

  const formContext = useFormContext()
  const [localValue, setLocalValue] = useState(controlledValue ?? defaultValue)
  const debounceDelay = debounce !== undefined ? debounce : isDebounce ? debounceMs : false
  const displayValue = controlledValue !== undefined ? controlledValue : localValue
  // Read when the debounce fires, so it sees the field's value at that moment.
  const displayValueRef = useRef(displayValue)
  useEffect(() => {
    displayValueRef.current = displayValue
  }, [displayValue])
  const isCurrent = useCallback(
    (value: string) => (formContext ? (formContext.getValues(fieldName) ?? "") : displayValueRef.current) === value,
    [formContext, fieldName]
  )
  const { run: debouncedSearch, cancel: cancelDebounce } = useDebouncedCallback(
    onSearch,
    debounceDelay === false ? 0 : debounceDelay,
    isCurrent
  )
  // Enter and the submit button search now; a pending debounce must not repeat it.
  const searchNow = useCallback(
    (value: string) => {
      cancelDebounce()
      onSearch?.(value)
    },
    [cancelDebounce, onSearch]
  )

  const handleInputChange = useCallback(
    (value: string) => {
      if (controlledValue === undefined) setLocalValue(value)
      setValueChange?.(value)
      if (debounceDelay !== false) debouncedSearch(value)
    },
    [controlledValue, debouncedSearch, debounceDelay, setValueChange]
  )

  // InputGroup owns the border, focus ring, addon padding and aria-invalid
  // styling, so the control only carries caller overrides.
  const inputClassName = cn(className)

  const decorationProps = {
    startAdornment,
    submit,
    showStartIcon,
    startIcon,
    showSubmitButton,
    submitButtonClassName,
    submitButtonLabel,
    submitIcon,
    submitVariant,
    loading,
    onSearch: searchNow,
    iconPlacement,
    showIcon,
    disabled,
  }

  if (formContext) {
    // The field owns value/onChange/onBlur/ref; the caller's copies run after it
    // and never replace it (see lib/form-binding.ts).
    const {
      onChange: callerOnChange,
      onBlur: callerOnBlur,
      onKeyDown: callerOnKeyDown,
      ref,
      ...callerProps
    } = igrpOmitNonDomProps(props)

    return (
      <FormField
        control={formContext.control}
        name={fieldName}
        render={({ field, fieldState }) => (
          <FormItem data-disabled={disabled || undefined} className={className}>
            {label && (
              <FormLabel className={cn("gap-0.5")}>
                {label}
                {required && <IGRPRequiredMark />}
              </FormLabel>
            )}
            <SearchInputDecoration
              {...decorationProps}
              value={field.value ?? ""}
              inputNode={
                <FormControl>
                  <InputGroupInput
                    name={fieldName}
                    type="search"
                    required={required}
                    aria-required={required}
                    className={inputClassName}
                    ref={igrpMergeRefs(field.ref, ref)}
                    value={field.value ?? ""}
                    onChange={(e) => {
                      field.onChange(e.target.value)
                      handleInputChange(e.target.value)
                      callerOnChange?.(e)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !disabled) {
                        e.preventDefault()
                        searchNow(field.value ?? "")
                      }
                      callerOnKeyDown?.(e)
                    }}
                    onBlur={igrpChainHandlers(field.onBlur, callerOnBlur)}
                    {...callerProps}
                    {...igrpDisabledProps(disabled, reason)}
                  />
                </FormControl>
              }
            />
            <IGRPFieldMessageSlot reserve={!!label}>
              {(reason || helperText) && !fieldState.error && !error && (
                <FormDescription>{reason || helperText}</FormDescription>
              )}
              <FormMessage message={error} />
            </IGRPFieldMessageSlot>
          </FormItem>
        )}
      />
    )
  }

  // The caller's handlers run after the internal ones and never replace them.
  const { onChange: callerOnChange, onKeyDown: callerOnKeyDown, ...domProps } = igrpOmitNonDomProps(props)

  return (
    <Field data-disabled={disabled || undefined} className={className}>
      {label && <IGRPLabel label={label} required={required} htmlFor={fieldId} />}

      <SearchInputDecoration
        {...decorationProps}
        value={displayValue}
        inputNode={
          <InputGroupInput
            id={fieldId}
            name={fieldName}
            type="search"
            required={required}
            aria-required={required}
            aria-invalid={!!error || !!props["aria-invalid"]}
            aria-describedby={igrpFieldDescribedBy(fieldId, { error, disabledReason: reason, disabled, helperText })}
            className={inputClassName}
            value={displayValue}
            onChange={igrpChainHandlers(
              (e: React.ChangeEvent<HTMLInputElement>) => handleInputChange(e.target.value),
              callerOnChange
            )}
            onKeyDown={igrpChainHandlers((e: React.KeyboardEvent<HTMLInputElement>) => {
              if (e.key === "Enter" && !disabled) {
                e.preventDefault()
                searchNow(displayValue)
              }
            }, callerOnKeyDown)}
            {...domProps}
            {...igrpDisabledProps(disabled, reason)}
          />
        }
      />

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

export { IGRPInputSearch, type IGRPInputSearchProps }
