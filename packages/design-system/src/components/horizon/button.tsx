"use client"

import * as React from "react"
import { use, useId, useState, type ReactNode } from "react"
import type { VariantProps } from "class-variance-authority"

import { Button, buttonVariants } from "../primitives/button.js"
import { Spinner } from "../primitives/spinner.js"
import { IGRPIcon } from "./icon/index.js"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../primitives/tooltip.js"
import { IGRP_TOOLTIP_DELAY, IGRPTooltipContext, IGRPTooltipTriggerContext } from "./tooltip.js"
import { cn } from "cn"
import { igrpOmitNonDomProps } from "../../lib/dom-props.js"
import { igrpSpinnerSizeClassName, isIconOnlySize } from "../../lib/button-size.js"
import type { IGRPBaseAttributes } from "../../types.js"
import { useIGRPi18n } from "../../i18n/index.js"

/** @internal Props shared by every IGRPButton, whatever its size. */
interface IGRPButtonBaseProps
  extends
    Omit<React.ComponentProps<typeof Button>, "name">,
    VariantProps<typeof buttonVariants>,
    Omit<IGRPBaseAttributes, "iconSize"> {
  /** Button content. */
  children?: ReactNode
  /** Render as child component (Radix composition). */
  asChild?: boolean
  /** Show loading spinner and ignore clicks; the button stays focusable (`aria-disabled`) and keeps its width. */
  loading?: boolean
  /** Accessible text shown during loading state. */
  loadingText?: string
  /**
   * Why the button is disabled. Shown in a tooltip on hover or focus, and as text under the button
   * below 768 px; linked as its description (`aria-describedby`). Only read with `disabled`.
   */
  disabledReason?: string
  /**
   * @deprecated No longer has any effect — the icon is sized by `size`. Will be removed in the next release.
   */
  iconSize?: string | number
}

type IGRPIconOnlySize = "icon" | "icon-xs" | "icon-sm" | "icon-lg"

/**
 * Props for the IGRPButton component.
 * Extends button primitives with IGRP conventions: icons, loading state, and base attributes.
 * An icon-only size has no visible text, so it requires `aria-label` or `aria-labelledby` (WCAG 4.1.2).
 * @see IGRPButton
 */
type IGRPButtonProps =
  | (IGRPButtonBaseProps & { size: IGRPIconOnlySize } & (
        { "aria-label": string; "aria-labelledby"?: string } | { "aria-label"?: string; "aria-labelledby": string }
      ))
  | (IGRPButtonBaseProps & { size?: Exclude<IGRPButtonBaseProps["size"], IGRPIconOnlySize> })

/** Keys that open a menu, listbox or popover from its trigger. */
const POPUP_OPEN_KEYS = new Set(["Enter", " ", "ArrowDown", "ArrowUp"])

/**
 * The button's own tooltip: its aria-label when icon-only, or why it is disabled. The tree is the same
 * with or without a label, so a reason that comes and goes never remounts the button (focus stays).
 */
function ButtonTooltip({
  label,
  open,
  onOpenChange,
  children,
}: {
  label?: string
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactElement
}) {
  const hasProvider = use(IGRPTooltipContext)
  const node = (
    <Tooltip open={label ? open : false} onOpenChange={onOpenChange}>
      {/* data-slot: the trigger's own would replace the button's. */}
      <TooltipTrigger asChild data-slot="button">
        {children}
      </TooltipTrigger>
      {label && <TooltipContent sideOffset={6}>{label}</TooltipContent>}
    </Tooltip>
  )
  return hasProvider ? node : <TooltipProvider delayDuration={IGRP_TOOLTIP_DELAY}>{node}</TooltipProvider>
}

/**
 * Horizon button with optional icon, loading state, and IGRP attributes.
 * Integrates with form context when used inside IGRPForm.
 */
function IGRPButton({
  children,
  asChild = false,
  showIcon = false,
  iconName = "ArrowLeft",
  iconPlacement = "start",
  iconClassName,
  className,
  loading = false,
  loadingText,
  disabled,
  disabledReason,
  type = "button",
  name,
  id,
  ...props
}: IGRPButtonProps) {
  const i18n = useIGRPi18n()
  const _id = useId()
  const ref = id ?? name ?? _id
  const resolvedLoadingText = loadingText ?? i18n.button.loadingText

  const { size } = props

  const spinnerSizeClassName = igrpSpinnerSizeClassName(size)

  const inTooltip = use(IGRPTooltipTriggerContext)
  // A popup trigger (menu, listbox, popover) opens from key and pointer handlers that a cancelled
  // click can't stop, so without a reason to show it keeps native `disabled`, as before.
  const popupTrigger = Boolean(props["aria-haspopup"]) || props.role === "combobox"
  const softDisabled = Boolean(disabled) && (!popupTrigger || Boolean(disabledReason))
  const reason = softDisabled ? disabledReason : undefined
  const reasonId = `${ref}-reason`
  // While the tooltip is open Radix adds its own id (the same reason) to aria-describedby, so the
  // reason span steps out then and the description holds the reason once.
  const [tipOpen, setTipOpen] = useState(false)

  // Loading and disabled stay focusable (aria-disabled, not native `disabled`, which drops focus to
  // <body>); cancelling the click also blocks implicit form submit. Loading keeps its fill (canvas
  // «Botão», «A processar»); disabled gets the neutral look, with or without a reason.
  const inertProps = (loading || softDisabled) && {
    "aria-disabled": true as const,
    "aria-busy": loading || undefined,
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => event.preventDefault(),
    // A Radix menu or select trigger opens on pointer down and on keys, not on click: block those too.
    ...(popupTrigger && {
      onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => event.preventDefault(),
      onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (POPUP_OPEN_KEYS.has(event.key)) event.preventDefault()
        else props.onKeyDown?.(event)
      },
    }),
    ...(reason &&
      !(tipOpen && !inTooltip) && {
        "aria-describedby": [props["aria-describedby"], reasonId].filter(Boolean).join(" ") || undefined,
      }),
  }
  const inertClassName = cn(
    loading && "cursor-wait",
    softDisabled &&
      "cursor-not-allowed border-transparent bg-muted text-muted-foreground no-underline hover:bg-muted hover:text-muted-foreground active:bg-muted"
  )
  // Below 768 px there is no hover, so the reason is visible text under the button (canvas «Tooltip»).
  const reasonText = reason && (
    <span id={reasonId} className="hidden text-[13px] text-muted-foreground max-md:block">
      {reason}
    </span>
  )

  if (isIconOnlySize(size)) {
    const hasAccessibleName = Boolean(props["aria-label"] || props["aria-labelledby"])
    if (process.env.NODE_ENV !== "production" && !hasAccessibleName) {
      console.warn(
        `IGRPButton: icon-only button (iconName="${iconName}") has no accessible name. Pass an "aria-label".`
      )
    }

    return (
      <>
        {/* An icon-only button shows its aria-label in a tooltip (canvas «Botão»), unless an IGRPTooltip already wraps it. */}
        <ButtonTooltip
          label={inTooltip ? undefined : (reason ?? props["aria-label"])}
          open={tipOpen}
          onOpenChange={setTipOpen}
        >
          <Button
            aria-label={!hasAccessibleName ? iconName : undefined}
            {...igrpOmitNonDomProps(props)}
            {...inertProps}
            className={cn(inertClassName, className)}
            disabled={softDisabled ? undefined : disabled}
            type={type}
            id={ref}
          >
            {loading ? (
              <>
                <Spinner className={cn(spinnerSizeClassName, iconClassName)} aria-hidden="true" />
                <span className="sr-only">{resolvedLoadingText}</span>
              </>
            ) : (
              <IGRPIcon iconName={iconName} className={iconClassName} aria-hidden="true" />
            )}
          </Button>
        </ButtonTooltip>
        {reasonText}
      </>
    )
  }

  // When asChild, Slot requires a single child — skip icon siblings entirely.
  if (asChild) {
    return (
      <Button
        {...igrpOmitNonDomProps(props)}
        asChild
        className={cn("relative", loading && "pointer-events-none cursor-wait", className)}
        disabled={disabled || loading}
        aria-disabled={disabled || loading || undefined}
        aria-busy={loading || undefined}
        id={ref}
      >
        {children}
      </Button>
    )
  }

  const startIcon = showIcon && iconPlacement === "start" && (
    <IGRPIcon iconName={iconName} data-icon="inline-start" className={iconClassName} aria-hidden="true" />
  )
  const endIcon = showIcon && iconPlacement === "end" && (
    <IGRPIcon iconName={iconName} data-icon="inline-end" className={iconClassName} aria-hidden="true" />
  )
  const spinner = <Spinner className={cn(spinnerSizeClassName, iconClassName)} aria-hidden="true" />

  return (
    <>
      <ButtonTooltip label={inTooltip ? undefined : reason} open={tipOpen} onOpenChange={setTipOpen}>
        <Button
          {...igrpOmitNonDomProps(props)}
          {...inertProps}
          className={cn("relative", inertClassName, className)}
          disabled={softDisabled ? undefined : disabled}
          type={type}
          id={ref}
        >
          {loading ? (
            <>
              {/* The label stays, invisible, so the button keeps its width (canvas «Botão», «A processar»). */}
              <span aria-hidden="true" className="invisible inline-flex items-center gap-[inherit]">
                {startIcon}
                {children}
                {endIcon}
              </span>
              <span className="absolute inset-0 flex items-center justify-center gap-2">
                {iconPlacement === "start" && spinner}
                {resolvedLoadingText}
                {iconPlacement === "end" && spinner}
              </span>
            </>
          ) : (
            <>
              {startIcon}
              {children}
              {endIcon}
            </>
          )}
        </Button>
      </ButtonTooltip>
      {reasonText}
    </>
  )
}

export { IGRPButton, type IGRPButtonProps }
