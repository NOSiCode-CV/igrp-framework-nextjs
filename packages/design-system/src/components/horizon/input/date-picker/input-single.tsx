"use client"

import { useCallback, useEffect, useId, useState } from "react"
import { useFormContext } from "react-hook-form"
import { CalendarIcon, XIcon } from "lucide-react"

import { formatDateToString, getDisabledDays, toLocalDate } from "../../../../lib/calendar-utils.js"
import { getDateFormatMaxLength, maskDateInput, parseDateInput } from "../../../../lib/date-input-format.js"
import { IGRP_DEFAULT_DATE_FORMAT } from "../../../../lib/utilities.js"
import { cn } from "../../cn.js"
import { type IGRPDatePickerBaseProps } from "../../../../types.js"
import { Button } from "../../../primitives/button.js"
import { Calendar } from "../../../primitives/calendar.js"
import {
  useFormField,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../../../primitives/form.js"
import { Input } from "../../../primitives/input.js"
import { Popover, PopoverContent, PopoverTrigger } from "../../../primitives/popover.js"
import { type IGRPCalendarSingleProps } from "../../calendar/single.js"
import { IGRPLabel, IGRPRequiredMark } from "../../label.js"
import { Field, FieldDescription, FieldError } from "../../../primitives/field.js"
import { useIGRPi18n, useIGRPLocale } from "../../../../i18n/index.js"
import { igrpDateFnsLocale } from "../../../../i18n/date-fns-locale.js"

/**
 * Props for the IGRPDatePickerInputSingle component.
 * @see IGRPDatePickerInputSingle
 */
type IGRPDatePickerInputSingleProps = IGRPCalendarSingleProps &
  IGRPDatePickerBaseProps & {
    /** CSS classes for the input group wrapper. */
    inputGroupClassName?: string
  }

/** @internal The handlers a field needs, built once per commit target. */
type DatePickerInputHandlers = {
  onInputChange: (rawValue: string) => void
  onInputBlur: () => void
  onClear: () => void
  onSelect: (date: Date | undefined) => void
}

/** @internal Input + calendar popover field. */
function DatePickerInputSingleField({
  inputId,
  calendarId,
  value,
  displayValue,
  placeholder,
  disabledPicker,
  disabledDays,
  calendarProps,
  className,
  maxLength,
  inputMode,
  ariaInvalid,
  ariaDescribedBy,
  ariaRequired,
  onInputChange,
  onInputBlur,
  onClear,
  onSelect,
  inputRef,
  onTouched,
}: DatePickerInputHandlers & {
  inputId: string
  calendarId: string
  value: Date | undefined
  displayValue: string
  placeholder: string
  disabledPicker: boolean
  disabledDays: ReturnType<typeof getDisabledDays>
  calendarProps: Omit<IGRPCalendarSingleProps, "date" | "onDateChange">
  className?: string
  maxLength?: number
  inputMode?: "numeric"
  ariaInvalid?: boolean
  ariaDescribedBy?: string
  ariaRequired?: boolean
  /** react-hook-form's `field.ref`, so the input is focused when the field is invalid. */
  inputRef?: React.Ref<HTMLInputElement>
  /** react-hook-form's `field.onBlur`, which marks the field touched. */
  onTouched?: () => void
}) {
  const i18n = useIGRPi18n()
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState<Date | undefined>(value)
  const [syncedValueTime, setSyncedValueTime] = useState<number | undefined>(value?.getTime())

  // Follow the field: typing a date scrolls the calendar to it, while a month the user
  // navigated to by hand survives until the value itself changes. Adjusted during render
  // rather than in an effect — https://react.dev/learn/you-might-not-need-an-effect
  const valueTime = value?.getTime()
  if (valueTime !== syncedValueTime) {
    setSyncedValueTime(valueTime)
    if (valueTime !== undefined) setMonth(new Date(valueTime))
  }

  const hasText = displayValue.length > 0

  return (
    <div className={cn("relative flex gap-2")}>
      <Input
        ref={inputRef}
        id={inputId}
        name={inputId}
        value={displayValue}
        placeholder={placeholder}
        // Browser form-history suggestions arrive as plain text that rarely matches
        // `dateFormat`, and the dropdown covers the calendar. The calendar is the picker.
        autoComplete="off"
        inputMode={inputMode}
        maxLength={maxLength}
        aria-invalid={ariaInvalid || undefined}
        aria-describedby={ariaDescribedBy}
        aria-required={ariaRequired || undefined}
        className={cn("bg-background", hasText ? "pr-14" : "pr-10")}
        disabled={disabledPicker}
        onChange={(e) => onInputChange(e.target.value)}
        onBlur={() => {
          onInputBlur()
          onTouched?.()
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !disabledPicker) {
            e.preventDefault()
            setOpen(true)
          }
        }}
      />

      {hasText && (
        <Button
          type="button"
          id={`${inputId}-clean`}
          variant="ghost"
          className={cn("absolute top-1/2 right-8 size-6 -translate-y-1/2")}
          disabled={disabledPicker}
          aria-label={i18n.datePicker.clear}
          onClick={onClear}
        >
          <XIcon className={cn("size-3.5")} />
        </Button>
      )}

      <Popover
        open={disabledPicker ? false : open}
        onOpenChange={(v) => {
          if (!disabledPicker) setOpen(v)
        }}
      >
        {/* Rendered unconditionally: hiding the trigger once a date was picked left the
            popover with no anchor, and no way back into the calendar but an undiscoverable
            ArrowDown. */}
        <PopoverTrigger asChild>
          <Button
            type="button"
            id={`date-picker-btn-${inputId}`}
            variant="ghost"
            className={cn("absolute top-1/2 right-2 size-6 -translate-y-1/2")}
            disabled={disabledPicker}
          >
            <CalendarIcon className={cn("size-3.5")} />
            <span className={cn("sr-only")}>{i18n.datePicker.open}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className={cn("w-auto p-0 shadow-none")} align="start" alignOffset={-8} sideOffset={10}>
          <Calendar
            mode="single"
            id={calendarId}
            selected={value}
            captionLayout="dropdown"
            month={month}
            onMonthChange={setMonth}
            onSelect={(next) => {
              onSelect(next)
              setOpen(false)
            }}
            disabled={disabledDays}
            className={cn("rounded-lg border shadow-sm", className)}
            {...calendarProps}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}

/**
 * @internal Wrapper rendered inside FormItem that reads the form context, so the generated id
 * and the error wiring land on the real `input` element rather than on the wrapper.
 */
function DatePickerInputSingleFieldWithA11y(
  props: Omit<React.ComponentProps<typeof DatePickerInputSingleField>, "inputId" | "ariaInvalid" | "ariaDescribedBy">
) {
  const { formItemId, formInvalid, formDescribedBy } = useFormField()
  return (
    <DatePickerInputSingleField
      {...props}
      inputId={formItemId}
      ariaInvalid={formInvalid}
      ariaDescribedBy={formDescribedBy}
    />
  )
}

/**
 * Single-date picker with text input and calendar popover.
 * Supports typing dates and picking from calendar. Integrates with react-hook-form.
 */
function IGRPDatePickerInputSingle(allProps: IGRPDatePickerInputSingleProps) {
  // See IGRPCalendarSingle: `date ?? localDate` cannot express "cleared".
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
    disabledPicker = false,
    dateFormat = IGRP_DEFAULT_DATE_FORMAT,
    placeholder: placeholderProp,
    disableBefore,
    disableAfter,
    disableDayOfWeek,
    inputGroupClassName,
    ...calendarProps
  } = allProps

  const _id = useId()
  const fieldName = name ?? id ?? _id
  const fieldId = id ?? name ?? _id

  const formContext = useFormContext()
  const locale = igrpDateFnsLocale(useIGRPLocale())

  /**
   * Raw text while the field is being edited; `null` once it settles, so the display falls
   * back to the committed date formatted with `dateFormat`.
   *
   * The draft is what keeps a half-typed date alive. The previous implementation pushed every
   * keystroke into the form and re-read the answer, so the first backspace on `26-08-2026`
   * parsed as invalid, wrote `undefined`, and the sync effect wiped the input.
   */
  const [draft, setDraft] = useState<string | null>(null)
  const [localDate, setLocalDate] = useState<Date | undefined>(undefined)

  const i18n = useIGRPi18n()
  // The default format reads «dd/mm/aaaa» in the catalog; a custom one shows its own pattern.
  const placeholder =
    placeholderProp ?? (dateFormat === IGRP_DEFAULT_DATE_FORMAT ? i18n.dateField.placeholder : dateFormat)
  const disabledDays = getDisabledDays({ disableBefore, disableAfter, disableDayOfWeek })
  const maxLength = getDateFormatMaxLength(dateFormat)

  useEffect(() => {
    if (!formContext && typeof onDateChange !== "function") {
      console.warn("DatePicker in standalone mode requires `onDateChange`")
    }
  }, [formContext, onDateChange])

  /**
   * Builds the field handlers around a single commit path, so `onDateChange` fires exactly
   * once per change — it used to be invoked by both the handler and its own callback.
   */
  const buildHandlers = useCallback(
    (commit: (next: Date | null) => void): DatePickerInputHandlers => ({
      onInputChange: (rawValue) => {
        const masked = maskDateInput(rawValue, dateFormat)
        setDraft(masked)

        if (!masked.trim()) {
          commit(null)
          return
        }

        // Half-typed text is not a new value. Committing `undefined` on every keystroke
        // dropped the stored date and fired validation for something nobody finished typing.
        const parsed = parseDateInput(masked, dateFormat, locale)
        if (parsed) commit(parsed)
      },
      onInputBlur: () => setDraft(null),
      onClear: () => {
        setDraft(null)
        commit(null)
      },
      onSelect: (next) => {
        setDraft(null)
        commit(next ?? null)
      },
    }),
    [dateFormat, locale]
  )

  const sharedProps = {
    calendarId: `${fieldId}-calendar`,
    placeholder,
    disabledPicker,
    disabledDays,
    calendarProps,
    className,
    maxLength,
    inputMode: maxLength === undefined ? undefined : ("numeric" as const),
    ariaRequired: required,
  }

  if (formContext) {
    return (
      <Field className={className}>
        <FormField
          control={formContext.control}
          name={fieldName}
          render={({ field, fieldState }) => {
            const selected = toLocalDate(field.value)
            return (
              <FormItem className={inputGroupClassName}>
                {label && (
                  <FormLabel className={cn(labelClassName)}>
                    {label}
                    {required && <IGRPRequiredMark />}
                  </FormLabel>
                )}
                <FormControl>
                  <DatePickerInputSingleFieldWithA11y
                    {...sharedProps}
                    value={selected}
                    displayValue={draft ?? formatDateToString(selected, dateFormat, locale)}
                    {...buildHandlers((next) => {
                      // `null`, not `undefined`: react-hook-form reads an `undefined` field as
                      // "no value set" and `useWatch` hands back the *default*, so a cleared
                      // picker re-rendered the date it had just dropped.
                      field.onChange(next)
                      onDateChange?.(next ?? undefined)
                    })}
                    inputRef={field.ref}
                    onTouched={field.onBlur}
                  />
                </FormControl>

                {helperText && !fieldState.error && !error && <FormDescription>{helperText}</FormDescription>}
                <FormMessage className={cn("text-xs")} message={error} />
              </FormItem>
            )
          }}
        />
      </Field>
    )
  }

  const selected = isControlled ? date : localDate

  return (
    <Field className={className}>
      {label && <IGRPLabel label={label} className={labelClassName} required={required} id={fieldId} />}

      <DatePickerInputSingleField
        {...sharedProps}
        inputId={fieldId}
        value={selected}
        displayValue={draft ?? formatDateToString(selected, dateFormat, locale)}
        ariaInvalid={Boolean(error)}
        ariaDescribedBy={error ? `${fieldId}-error` : helperText ? `${fieldId}-helper` : undefined}
        {...buildHandlers((next) => {
          setLocalDate(next ?? undefined)
          onDateChange?.(next ?? undefined)
        })}
      />

      {helperText && !error && <FieldDescription id={`${fieldId}-helper`}>{helperText}</FieldDescription>}
      {error && <FieldError id={`${fieldId}-error`}>{error}</FieldError>}
    </Field>
  )
}

export { IGRPDatePickerInputSingle, type IGRPDatePickerInputSingleProps }
