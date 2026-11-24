"use client"

import { useEffect, useId } from "react"

import { useIGRPCoarsePointer } from "../../hooks/use-coarse-pointer.js"
import { ToggleGroup, ToggleGroupItem } from "../primitives/toggle-group.js"
import { cn } from "./cn.js"
import { IGRPIcon, type IGRPIconName } from "./icon/index.js"

/** One segment of {@link IGRPSegmentedControl}. */
interface IGRPSegmentedControlOption {
  value: string
  label: string
  iconName?: IGRPIconName | string
  disabled?: boolean
}

/**
 * Props for the IGRPSegmentedControl component.
 * @see IGRPSegmentedControl
 */
interface IGRPSegmentedControlProps {
  /** 2 to 4 exclusive options. */
  options: IGRPSegmentedControlOption[]
  /** The selected value. There is always one. */
  value: string
  onValueChange: (value: string) => void
  /** Accessible name of the group. Shown above the control only with `showLabel`. */
  label: string
  /** Show `label` as visible text. */
  showLabel?: boolean
  size?: "sm" | "default"
  disabled?: boolean
  className?: string
}

/**
 * 2 to 4 exclusive options shown as joined buttons, that change the view and stay visible
 * (daily, weekly, monthly). One is always selected; the arrow keys move between them.
 * For a form value use IGRPRadioGroup; for more than 4 options use IGRPSelect.
 */
function IGRPSegmentedControl({
  options,
  value,
  onValueChange,
  label,
  showLabel = false,
  size = "default",
  disabled,
  className,
}: IGRPSegmentedControlProps) {
  const labelId = useId()
  const coarse = useIGRPCoarsePointer()

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && (options.length < 2 || options.length > 4)) {
      console.warn(
        `IGRPSegmentedControl "${label}": use 2 to 4 options (got ${options.length}). Use IGRPSelect for more, a switch or checkbox for one.`
      )
    }
  }, [options.length, label])

  const group = (
    <ToggleGroup
      type="single"
      variant="outline"
      spacing={0}
      size={size}
      value={value}
      // Radix sends "" when the selected item is clicked again: keep the selection.
      onValueChange={(next) => next && onValueChange(next)}
      disabled={disabled}
      aria-label={showLabel ? undefined : label}
      aria-labelledby={showLabel ? labelId : undefined}
      className={cn(!showLabel && className)}
    >
      {options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          className={cn(
            "min-h-8 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:hover:bg-primary/90",
            coarse && "min-h-11"
          )}
        >
          {option.iconName && <IGRPIcon iconName={option.iconName} data-icon="inline-start" aria-hidden />}
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )

  if (!showLabel) return group

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <span id={labelId} className={cn("text-sm font-medium")}>
        {label}
      </span>
      {group}
    </div>
  )
}

export { IGRPSegmentedControl, type IGRPSegmentedControlProps, type IGRPSegmentedControlOption }
