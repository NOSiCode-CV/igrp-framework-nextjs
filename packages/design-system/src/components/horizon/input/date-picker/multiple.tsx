"use client"

import { useId, useState, useEffect } from "react"
import { format } from "date-fns"
import { useFormContext } from "react-hook-form"

import { toLocalDates } from "../../../../lib/calendar-utils.js"
import { cn } from "../../cn.js"
import type { IGRPDatePickerBaseProps } from "../../../../types.js"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../../../primitives/form.js"
import { Popover, PopoverContent, PopoverTrigger } from "../../../primitives/popover.js"
import { IGRPButton } from "../../button.js"
import { IGRPLabel, IGRPRequiredMark } from "../../label.js"
import { IGRPCalendarMultiple, type IGRPCalendarMultipleProps } from "../../calendar/multiple.js"
import { IGRP_DEFAULT_DATE_FORMAT } from "../../../../lib/utilities.js"
import { Field, FieldError } from "../../../primitives/field.js"
import { useIGRPi18n, useIGRPLocale } from "../../../../i18n/index.js"
import { igrpDateFnsLocale } from "../../../../i18n/date-fns-locale.js"
import { useIGRPDatePickerDisabled, type IGRPDatePickerDisabledProps } from "./disabled.js"

/** @internal Trigger button showing the selected date(s). */
function DatePickerMultipleTrigger({
  value,
  fieldId,
  placeholder,
  dateFormat,
  disabledPicker,
  // `PopoverTrigger asChild` hands its handlers, aria state and ref to this
  // component; they must reach the button. Dropping them left the popover
  // impossible to open and the trigger unreachable for `field.ref`.
  ...triggerProps
}: {
  value: Date[] | undefined
  fieldId: string
  placeholder: string
  dateFormat: string
  disabledPicker?: boolean
} & Omit<React.ComponentProps<"button">, "value">) {
  const locale = igrpDateFnsLocale(useIGRPLocale())
  const displayText = !value?.length
    ? placeholder
    : value.length === 1
      ? format(value[0]!, dateFormat, { locale })
      : value.length === 2
        ? `${format(value[0]!, dateFormat, { locale })} - ${format(value[1]!, dateFormat, { locale })}`
        : `${format(value[0]!, dateFormat, { locale })} - ${format(value[value.length - 1]!, dateFormat, { locale })}`

  return (
    <div
      className={cn(
        "relative flex items-center gap-2",
        "group h-10 w-full justify-between rounded-md border border-input bg-background px-3 font-normal outline-none hover:bg-background focus-visible:focus-ring",
        !value?.length && "text-muted-foreground",
        disabledPicker && "cursor-not-allowed opacity-50"
      )}
    >
      <IGRPButton
        {...triggerProps}
        id={fieldId}
        variant="link"
        className={cn("underline-offset-0 hover:no-underline")}
        disabled={disabledPicker}
        iconName="Calendar"
        iconClassName="text-muted-foreground/80 group-hover:text-foreground shrink-0 transition-colors"
        showIcon={!value?.length}
        iconPlacement="end"
      >
        <span id={`${fieldId}-value`} className={cn("truncate", !value?.length && "text-muted-foreground")}>
          {displayText}
        </span>
      </IGRPButton>
    </div>
  )
}

/** @internal Popover + calendar + clear button for multiple dates. */
function DatePickerMultipleField({
  value,
  onChange,
  fieldId,
  calendarProps,
  placeholder,
  dateFormat,
  disabled,
  disabledPicker,
  id,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  labelId,
  triggerRef,
  onClose,
}: {
  value: Date[] | undefined
  onChange: (date: Date[] | undefined) => void
  fieldId: string
  calendarProps: Omit<IGRPCalendarMultipleProps, "date" | "onDateChange" | "id">
  placeholder: string
  dateFormat: string
  disabled?: IGRPCalendarMultipleProps["disabled"]
  disabledPicker?: boolean
  /** `id` and the aria props below come from `FormControl` (via Slot) in form mode; they go on the trigger. */
  id?: string
  "aria-invalid"?: boolean
  "aria-describedby"?: string
  /** Id of the visible label: the trigger is named by it plus the displayed value. */
  labelId?: string
  /** react-hook-form's `field.ref`, so the trigger is focused when the field is invalid. */
  triggerRef?: React.Ref<HTMLButtonElement>
  /** Called when the popover closes — form-bound fields mark themselves touched here. */
  onClose?: () => void
}) {
  const i18n = useIGRPi18n()
  const triggerId = id ?? fieldId
  return (
    <div className={cn("relative")}>
      <Popover
        onOpenChange={(open) => {
          if (!open) onClose?.()
        }}
      >
        <PopoverTrigger asChild>
          <DatePickerMultipleTrigger
            ref={triggerRef}
            value={value}
            fieldId={triggerId}
            placeholder={placeholder}
            dateFormat={dateFormat}
            disabledPicker={disabledPicker}
            // <label for> would replace the button text as its name; this keeps the dates read too.
            aria-labelledby={labelId ? `${labelId} ${triggerId}-value` : undefined}
            aria-invalid={ariaInvalid || undefined}
            aria-describedby={ariaDescribedBy}
          />
        </PopoverTrigger>
        <PopoverContent className={cn("w-auto p-0 shadow-none")} align="start">
          <IGRPCalendarMultiple
            {...calendarProps}
            id={`${triggerId}-calendar`}
            date={value}
            onDateChange={onChange}
            disabled={disabled}
          />
        </PopoverContent>
      </Popover>
      {!!value?.length && (
        <IGRPButton
          onClick={() => onChange(undefined)}
          variant="link"
          className={cn("absolute top-1/2 right-2 size-3 -translate-y-1/2 text-muted-foreground")}
          size="icon"
          iconName="X"
          aria-label={i18n.datePicker.clear}
          disabled={disabledPicker}
          showIcon
        />
      )}
    </div>
  )
}

/**
 * Props for the IGRPDatePickerMultiple component.
 * @see IGRPDatePickerMultiple
 */
type IGRPDatePickerMultipleProps = Omit<IGRPCalendarMultipleProps, "disabled"> &
  Omit<IGRPDatePickerBaseProps, "disabledPicker"> &
  IGRPDatePickerDisabledProps

/**
 * Multi-date picker with popover calendar. Integrates with react-hook-form.
 */
function IGRPDatePickerMultiple(allProps: IGRPDatePickerMultipleProps) {
  // See IGRPDatePickerSingle: `date ?? localDate` cannot express "cleared" by the parent.
  const isControlled = "date" in allProps

  const {
    name,
    id,
    date,
    onDateChange,
    label,
    labelClassName,
    helperText,
    error,
    className,
    required = false,
    disabledPicker,
    disabled,
    disabledDays,
    dateFormat = IGRP_DEFAULT_DATE_FORMAT,
    placeholder: placeholderProp,
    ...props
  } = allProps

  const i18n = useIGRPi18n()
  const placeholder = placeholderProp ?? i18n.datePicker.placeholder
  const _id = useId()
  const fieldName = name ?? id ?? _id
  const fieldId = id ?? name ?? _id

  const [localDate, setLocalDate] = useState<Date[] | undefined>(undefined)
  const displayDate = isControlled ? date : localDate
  const formContext = useFormContext()

  useEffect(() => {
    if (!formContext && typeof onDateChange !== "function") {
      console.warn("DatePickerMultiple in standalone mode requires `onDateChange`")
    }
  }, [formContext, onDateChange])

  const { fieldDisabled, days } = useIGRPDatePickerDisabled(
    "IGRPDatePickerMultiple",
    disabled,
    disabledDays,
    disabledPicker
  )

  const fieldProps = {
    fieldId,
    calendarProps: props,
    placeholder,
    dateFormat,
    disabled: days,
    disabledPicker: fieldDisabled,
    labelId: label ? `${fieldId}-label` : undefined,
  }

  if (formContext) {
    return (
      <FormField
        control={formContext.control}
        name={fieldName}
        render={({ field, fieldState }) => (
          <FormItem data-disabled={disabled || undefined} className={className}>
            {label && (
              <FormLabel id={`${fieldId}-label`} className={cn(labelClassName)}>
                {label}
                {required && <IGRPRequiredMark />}
              </FormLabel>
            )}
            <FormControl>
              <DatePickerMultipleField
                {...fieldProps}
                value={toLocalDates(field.value)}
                onChange={(val) => {
                  // `null`, not `undefined`: react-hook-form reads an `undefined` field as
                  // "no value set" and `useWatch` hands back the *default*, so a cleared
                  // picker re-rendered the dates it had just dropped.
                  field.onChange(val ?? null)
                  onDateChange?.(val)
                }}
                triggerRef={field.ref}
                onClose={field.onBlur}
              />
            </FormControl>

            {helperText && !fieldState.error && !error && <FormDescription>{helperText}</FormDescription>}
            <FormMessage message={error} />
          </FormItem>
        )}
      />
    )
  }

  return (
    <Field data-disabled={disabled || undefined} className={className}>
      {label && (
        <IGRPLabel
          label={label}
          required={required}
          id={fieldId}
          labelId={`${fieldId}-label`}
          className={labelClassName}
        />
      )}

      <DatePickerMultipleField
        {...fieldProps}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${fieldId}-error` : helperText ? `${fieldId}-description` : undefined}
        value={displayDate}
        onChange={(val) => {
          setLocalDate(val)
          onDateChange?.(val)
        }}
      />

      {helperText && !error && (
        <p id={`${fieldId}-description`} className={cn("mt-1 text-sm text-muted-foreground")}>
          {helperText}
        </p>
      )}
      {error && <FieldError id={`${fieldId}-error`}>{error}</FieldError>}
    </Field>
  )
}

export { IGRPDatePickerMultiple, type IGRPDatePickerMultipleProps }
