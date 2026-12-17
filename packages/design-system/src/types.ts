import { type IGRPIconName } from "./components/horizon/icon/index.js"
import type { IGRPColorVariants } from "./lib/colors.js"
import { Calendar } from "./components/primitives/calendar.js"

/** Placement options for labels, icons, and alignment. */
export type IGRPPlacementProps = "start" | "end" | "center"

/**
 * Base attributes shared by many IGRP components.
 * Used for labels, icons, helper text, and common HTML attributes.
 */
export type IGRPBaseAttributes = {
  /** Field or element label. */
  label?: string
  /** CSS classes for the label. */
  labelClassName?: string
  /** Helper text shown below the element. */
  helperText?: string
  /** Whether to show an icon. */
  showIcon?: boolean
  /** Lucide icon name. */
  iconName?: IGRPIconName | string
  /** Icon size in pixels. */
  iconSize?: string | number
  /** Icon position relative to content. */
  iconPlacement?: IGRPPlacementProps
  /** CSS classes for the icon. */
  iconClassName?: string
  /** HTML name attribute. */
  name?: string
}

/**
 * Props for IGRP input components.
 * Extends native input props with IGRPBaseAttributes and input-specific options.
 */
export type IGRPInputProps = {
  /** CSS classes for the input element. */
  inputClassName?: string
  /** Validation error message. */
  error?: string
} & Omit<React.ComponentProps<"input">, "type"> &
  IGRPBaseAttributes

/** Text-family fields only (InputText and family): the others do not render a reason. */
export type IGRPDisabledReasonProps = {
  /**
   * Why the field is disabled. Used only with `disabled`: the field then stays focusable
   * (`aria-disabled`, read-only, left out of the form data) and shows the reason under it,
   * linked by `aria-describedby`.
   */
  disabledReason?: string
}

export type IGRPOptionsProps = {
  label: string
  value: string
  color?: string
  status?: IGRPColorVariants
  /** Text for screen readers saying what `status` means; the colour dot alone is not announced. */
  statusLabel?: string
  icon?: IGRPIconName | string
  group?: string
  description?: string
  image?: string
  flag?: string
  /** The option is shown but cannot be picked or unpicked. */
  disabled?: boolean
  /** Short tag next to the label. Rendered only by option cards (`IGRPRadioGroup variant="card"`). */
  badge?: string
  /**
   * Tree level, 0 for the root: `IGRPCombobox` indents the option 1rem per level. Order the options
   * parent first; the indent is visual only, so the label must still read alone. Other fields ignore it.
   */
  depth?: number
}

export type IGRPCalendarProps = Omit<React.ComponentProps<typeof Calendar>, "mode"> & {
  name?: string
  disableBefore?: Date
  disableAfter?: Date
  disableDayOfWeek?: number | number[]
}

export type IGRPCalendarTimeProps = {
  onStartTime?: (value: string | undefined) => void
  onEndTime?: (value: string | undefined) => void
  hideEndTimePicker?: boolean
  startTimePlaceholder?: string
  endTimePlaceholder?: string
  startTimeLabel?: string
  endTimeLabel?: string
  showTimeIndicator?: boolean
}

export type IGRPDatePickerBaseProps = {
  required?: boolean
  disabledPicker?: boolean
  dateFormat?: string
  placeholder?: string
  /** Error message shown in place of the form's own; it hides `helperText`. */
  error?: string
} & Pick<IGRPBaseAttributes, "label" | "helperText" | "labelClassName" | "name">

export type IGRPSize = "sm" | "md" | "lg" | "xl"

export type IGRPRoundSize = "none" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "full"
