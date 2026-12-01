"use client"

import * as React from "react"
import { endOfMonth, format, isSameDay, startOfDay, startOfMonth, subDays, subMonths } from "date-fns"
import { useFormContext } from "react-hook-form"
import { type DateRange } from "react-day-picker"
import { CalendarIcon } from "lucide-react"

import { toLocalDateRange } from "../../../../lib/calendar-utils.js"
import { cn } from "../../cn.js"
import type { IGRPDatePickerBaseProps } from "../../../../types.js"
import { Button } from "../../../primitives/button.js"
import { Calendar, useIGRPCalendarLabels } from "../../../primitives/calendar.js"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../../../primitives/form.js"
import { Popover, PopoverContent, PopoverTrigger } from "../../../primitives/popover.js"
import { IGRPLabel, IGRPRequiredMark } from "../../label.js"
import { type IGRPCalendarRangeProps } from "../../calendar/range.js"
import { IGRP_DEFAULT_DATE_FORMAT } from "../../../../lib/utilities.js"
import { Field, FieldError } from "../../../primitives/field.js"
import { igrpFormatMessage, useIGRPi18n, useIGRPLocale } from "../../../../i18n/index.js"
import { igrpDateFnsLocale } from "../../../../i18n/date-fns-locale.js"
import { useIGRPDatePickerDisabled, type IGRPDatePickerDisabledProps } from "./disabled.js"
import { igrpCountBusinessDays } from "./business-days.js"

/** A named period offered beside the range calendar; `range` runs when it is clicked. */
type IGRPDateRangePreset = { label: string; range: () => { from: Date; to: Date } }

/** A day marked as a holiday by the range calendar. */
type IGRPDateHoliday = { date: Date; name: string }

/** Range-picker options on top of the calendar's own. */
type IGRPDatePickerRangeExtras = {
  /** Period shortcuts beside the calendar: `true` gives the default list (today, last 7/30 days, this/last month). */
  presets?: boolean | IGRPDateRangePreset[]
  /** Picking only changes a draft; a Cancelar / Aplicar período footer drops or commits it. */
  confirm?: boolean
  /** Days marked as holidays: a visual mark and «Feriado: {name}» in the day's accessible name. */
  holidays?: IGRPDateHoliday[]
  /** Shows the working days of the range under the calendar (no Saturdays, Sundays or `holidays`). */
  countBusinessDays?: boolean
}

/** @internal Default presets; each builds its range from "today" when clicked. */
function defaultPresets(text: ReturnType<typeof useIGRPi18n>["datePicker"]): IGRPDateRangePreset[] {
  const today = () => startOfDay(new Date())
  const wholeMonth = (date: Date) => ({ from: startOfMonth(date), to: startOfDay(endOfMonth(date)) })
  return [
    { label: text.presetToday, range: () => ({ from: today(), to: today() }) },
    { label: text.presetLast7, range: () => ({ from: subDays(today(), 6), to: today() }) },
    { label: text.presetLast30, range: () => ({ from: subDays(today(), 29), to: today() }) },
    { label: text.presetThisMonth, range: () => wholeMonth(today()) },
    { label: text.presetLastMonth, range: () => wholeMonth(subMonths(today(), 1)) },
  ]
}

/** @internal Popover + calendar + clear button for date range. */
function DatePickerRangeField({
  value,
  onChange,
  fieldId,
  calendarProps,
  placeholder,
  dateFormat,
  disabled,
  disabledPicker,
  presets,
  confirm,
  holidays,
  countBusinessDays,
  id,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  labelId,
  triggerRef,
  onClose,
}: {
  value: DateRange | undefined
  onChange: (date: DateRange | undefined) => void
  fieldId: string
  calendarProps: React.ComponentProps<typeof Calendar>
  placeholder: string
  dateFormat: string
  disabled?: IGRPCalendarRangeProps["disabled"]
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
} & IGRPDatePickerRangeExtras) {
  const i18n = useIGRPi18n()
  const calendarLabels = useIGRPCalendarLabels()
  const locale = igrpDateFnsLocale(useIGRPLocale())
  const [open, setOpen] = React.useState(false)
  const [draft, setDraft] = React.useState<DateRange | undefined>(undefined)
  const [month, setMonth] = React.useState<Date | undefined>(undefined)
  const fmt = (date: Date) => format(date, dateFormat, { locale })
  const displayText = value?.from ? (value.to ? `${fmt(value.from)} - ${fmt(value.to)}` : fmt(value.from)) : placeholder
  const triggerId = id ?? fieldId
  const shown = confirm ? draft : value
  const presetList = presets === true ? defaultPresets(i18n.datePicker) : presets || []
  const holidayDates = holidays?.map((h) => h.date) ?? []
  const businessDays =
    countBusinessDays && shown?.from ? igrpCountBusinessDays(shown.from, shown.to ?? shown.from, holidayDates) : null
  const baseLabel = calendarProps.labels?.labelDayButton ?? calendarLabels.labelDayButton!

  const onOpenChange = (next: boolean) => {
    setOpen(next)
    if (next) {
      setDraft(value)
    } else {
      setMonth(undefined)
      onClose?.()
    }
  }
  const pick = (range: DateRange | undefined) => {
    if (confirm) setDraft(range)
    else onChange(range)
  }
  const applyPreset = (preset: IGRPDateRangePreset) => {
    const range = preset.range()
    setMonth(range.from)
    pick(range)
    if (!confirm) onOpenChange(false)
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          ref={triggerRef}
          id={triggerId}
          variant="outline"
          disabled={disabledPicker}
          // <label for> would replace the button text as its name; this keeps the dates read too.
          aria-labelledby={labelId ? `${labelId} ${triggerId}-value` : undefined}
          aria-invalid={ariaInvalid || undefined}
          aria-describedby={ariaDescribedBy}
          className={cn("group w-full justify-start border-input shadow-xs", !value?.from && "text-muted-foreground")}
        >
          <CalendarIcon
            className="shrink-0 text-muted-foreground/80 transition-colors group-hover:text-foreground"
            aria-hidden="true"
          />

          <span id={`${triggerId}-value`} className={cn("truncate", !value?.from && "text-muted-foreground")}>
            {displayText}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto max-w-[calc(100vw-2rem)] p-0" align="start">
        <div className={cn("flex flex-col md:flex-row")}>
          {presetList.length > 0 && (
            <div
              role="group"
              aria-label={i18n.datePicker.presets}
              className={cn("flex flex-wrap gap-1 border-b p-2 md:flex-col md:flex-nowrap md:border-e md:border-b-0")}
            >
              {presetList.map((preset) => (
                <Button
                  key={preset.label}
                  type="button"
                  variant="ghost"
                  size="sm"
                  className={cn("justify-start")}
                  onClick={() => applyPreset(preset)}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          )}
          <div className={cn("flex flex-col")}>
            <Calendar
              numberOfMonths={2}
              weekStartsOn={1}
              {...calendarProps}
              id={`${triggerId}-calendar`}
              mode="range"
              defaultMonth={value?.from ?? calendarProps.defaultMonth}
              month={month ?? calendarProps.month}
              onMonthChange={(next) => {
                setMonth(next)
                calendarProps.onMonthChange?.(next)
              }}
              selected={shown}
              onSelect={pick}
              disabled={disabled}
              modifiers={{ ...calendarProps.modifiers, weekend: { dayOfWeek: [0, 6] }, holiday: holidayDates }}
              modifiersClassNames={{
                ...calendarProps.modifiersClassNames,
                weekend: "[&_button]:text-muted-foreground",
                holiday: "[&_button]:font-semibold [&_button]:text-destructive [&_button]:underline",
              }}
              labels={{
                ...calendarProps.labels,
                labelDayButton: (date, modifiers, options, dateLib) => {
                  const label = baseLabel(date, modifiers, options, dateLib)
                  const holiday = holidays?.find((h) => isSameDay(h.date, date))
                  return holiday
                    ? `${label}, ${igrpFormatMessage(i18n.datePicker.holiday, { name: holiday.name })}`
                    : label
                },
              }}
            />
            {businessDays !== null && (
              <p className={cn("px-3 pb-2 text-sm text-muted-foreground")}>
                {businessDays === 1
                  ? i18n.datePicker.businessDaysOne
                  : igrpFormatMessage(i18n.datePicker.businessDays, { count: businessDays })}
              </p>
            )}
            {confirm && (
              <div className={cn("flex flex-wrap items-center justify-end gap-2 border-t p-3")}>
                <span className={cn("me-auto text-sm tabular-nums")}>
                  {draft?.from ? `${fmt(draft.from)} – ${fmt(draft.to ?? draft.from)}` : null}
                </span>
                <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
                  {i18n.datePicker.cancel}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    onChange(draft)
                    onOpenChange(false)
                  }}
                >
                  {i18n.datePicker.apply}
                </Button>
              </div>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

/**
 * Props for the IGRPDatePickerRange component.
 * @see IGRPDatePickerRange
 */
type IGRPDatePickerRangeProps = Omit<IGRPCalendarRangeProps, "disabled"> &
  Omit<IGRPDatePickerBaseProps, "disabledPicker"> &
  IGRPDatePickerDisabledProps &
  IGRPDatePickerRangeExtras

/**
 * Date range picker with popover calendar. Integrates with react-hook-form.
 */
function IGRPDatePickerRange(allProps: IGRPDatePickerRangeProps) {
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
    presets,
    confirm,
    holidays,
    countBusinessDays,
    ...props
  } = allProps

  const i18n = useIGRPi18n()
  const placeholder = placeholderProp ?? i18n.datePicker.placeholder
  const _id = React.useId()
  const fieldName = name ?? id ?? _id
  const fieldId = id ?? name ?? _id

  const [localDate, setLocalDate] = React.useState<DateRange | undefined>(undefined)
  const displayDate = isControlled ? date : localDate
  const formContext = useFormContext()

  React.useEffect(() => {
    if (!formContext && typeof onDateChange !== "function") {
      console.warn("DatePickerRange in standalone mode requires `onDateChange`")
    }
  }, [formContext, onDateChange])

  const { fieldDisabled, days } = useIGRPDatePickerDisabled(
    "IGRPDatePickerRange",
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
    presets,
    confirm,
    holidays,
    countBusinessDays,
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
              <DatePickerRangeField
                {...fieldProps}
                value={toLocalDateRange(field.value)}
                onChange={(val) => {
                  // null on clear: see IGRPDatePickerSingle.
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

      <DatePickerRangeField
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

export { IGRPDatePickerRange, type IGRPDatePickerRangeProps, type IGRPDateRangePreset, type IGRPDateHoliday }
