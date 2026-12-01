"use client"

// The context is shared with the data-table wrappers; exporting it here avoids a one-symbol file.

import { createContext, use, type ReactElement, type ReactNode } from "react"
import { Slot } from "radix-ui"

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../primitives/tooltip.js"

/** Open delay of every tooltip, in ms (canvas «Tooltip»: `--duration-tooltip`). */
const IGRP_TOOLTIP_DELAY = 300

/** True inside an `IGRPTooltipProvider`. */
const IGRPTooltipContext = createContext(false)

/** True under an `IGRPTooltip` with a label: an `IGRPButton` there skips its own tooltip. */
const IGRPTooltipTriggerContext = createContext(false)

/** Shares one tooltip delay across many `IGRPTooltip`s (e.g. a row of actions). */
function IGRPTooltipProvider({
  children,
  delayDuration = IGRP_TOOLTIP_DELAY,
}: {
  children: ReactNode
  /** Tooltip delay in ms. Default 300. */
  delayDuration?: number
}) {
  return (
    <IGRPTooltipContext value>
      <TooltipProvider delayDuration={delayDuration}>{children}</TooltipProvider>
    </IGRPTooltipContext>
  )
}

interface IGRPTooltipProps {
  /** Tooltip text. Empty or undefined renders `children` unchanged. */
  label?: string
  /** The trigger. May be disabled; the tooltip still opens. */
  children: ReactElement
  side?: "top" | "right" | "bottom" | "left"
  align?: "start" | "center" | "end"
  sideOffset?: number
  /** Open delay in ms for this tooltip. Default: the provider's delay, or 300 with no provider in scope. */
  delayDuration?: number
  /**
   * Classes for the tooltip content. When `IGRPTooltip` is itself the child of an
   * `asChild` parent (e.g. `<DialogTrigger asChild>`), a `className` set on that
   * parent is merged in here too, so style the control directly instead.
   */
  className?: string
  /**
   * Set when the trigger is disabled but the child element doesn't carry `disabled` itself,
   * e.g. a DialogTrigger wrapping a disabled button. `false` never overrides the child's
   * own `disabled` (an `asChild` parent such as `DropdownMenuTrigger` always passes it).
   */
  disabled?: boolean
}

/**
 * Tooltip over any control. The control is the trigger; a disabled control emits no pointer or
 * focus events, so then a focusable wrapper span is the trigger instead.
 */
function IGRPTooltip({
  label,
  children,
  side = "top",
  align = "center",
  sideOffset = 6,
  delayDuration,
  className,
  disabled: disabledProp,
  ...slotProps
}: IGRPTooltipProps &
  Omit<React.HTMLAttributes<HTMLElement>, keyof IGRPTooltipProps> & { ref?: React.Ref<HTMLElement> }) {
  const hasProvider = use(IGRPTooltipContext)

  // Props from an `asChild` parent (e.g. a dialog trigger's onClick and ref) belong to the control, not the span.
  // Always through Slot so the element type doesn't flip when such props appear (that would remount the child).
  const control = <Slot.Root {...slotProps}>{children}</Slot.Root>

  if (!label) return control

  const disabled = Boolean(disabledProp || (children.props as { disabled?: boolean }).disabled)

  const tooltipNode = (
    <Tooltip delayDuration={delayDuration}>
      {/* The trigger gets Radix's aria-describedby, so it must be the focused element: the control
          itself, or, when the control is disabled and can't take focus, a focusable span standing in. */}
      <TooltipTrigger asChild>
        {disabled ? (
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the span stands in for the disabled control so keyboard users reach the tooltip
          <span className="inline-flex" data-slot="tooltip-trigger-wrapper" tabIndex={0}>
            {control}
          </span>
        ) : (
          control
        )}
      </TooltipTrigger>
      <TooltipContent side={side} align={align} className={className} sideOffset={sideOffset}>
        {label}
      </TooltipContent>
    </Tooltip>
  )

  const node = <IGRPTooltipTriggerContext value>{tooltipNode}</IGRPTooltipTriggerContext>

  if (hasProvider) return node

  return <IGRPTooltipProvider delayDuration={delayDuration ?? IGRP_TOOLTIP_DELAY}>{node}</IGRPTooltipProvider>
}

export {
  IGRP_TOOLTIP_DELAY,
  IGRPTooltip,
  IGRPTooltipContext,
  IGRPTooltipProvider,
  IGRPTooltipTriggerContext,
  type IGRPTooltipProps,
}
