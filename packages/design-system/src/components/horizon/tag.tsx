"use client"

import { useIGRPCoarsePointer } from "../../hooks/use-coarse-pointer.js"
import { igrpFormatMessage, useIGRPi18n } from "../../i18n/index.js"
import { Button } from "../primitives/button.js"
import { cn } from "./cn.js"
import { IGRPIcon } from "./icon/index.js"

/**
 * Props for the IGRPCount component.
 * @see IGRPCount
 */
interface IGRPCountProps {
  /** How many. Nothing renders at 0 or while undefined (loading). */
  value: number | undefined
  /** Above this the counter shows «{max}+». Default 99. */
  max?: number
  /** Neutral by default; accent only for what needs attention. */
  tone?: "neutral" | "accent"
  /** Screen-reader text read after the number, e.g. «notificações». */
  label?: string
  className?: string
}

/** How many there are: tabular number, «99+» above `max`, never shown at zero. */
function IGRPCount({ value, max = 99, tone = "neutral", label, className }: IGRPCountProps) {
  if (!value) return null

  return (
    <span
      data-tone={tone}
      className={cn(
        "inline-flex min-h-5 min-w-5 shrink-0 items-center justify-center rounded-pill px-1.5 text-xs font-semibold tabular-nums",
        tone === "accent" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
        className
      )}
    >
      {value > max ? `${max}+` /* igrp-i18n-ignore */ : value}
      {label && <span className={cn("sr-only")}> {label}</span>}
    </span>
  )
}

/**
 * Props for the IGRPTag component.
 * @see IGRPTag
 */
interface IGRPTagProps {
  /** The chosen value. */
  children: React.ReactNode
  /** Shows a remove button that calls this. */
  onRemove?: () => void
  /** Accessible name of the remove button. Default «Remover {value}» (needs string children). */
  removeLabel?: string
  disabled?: boolean
  className?: string
}

/** A chosen value in a filter or multi-value field, optionally removable. Never a status. */
function IGRPTag({ children, onRemove, removeLabel, disabled, className }: IGRPTagProps) {
  const i18n = useIGRPi18n().tag
  const coarse = useIGRPCoarsePointer()
  const text = typeof children === "string" || typeof children === "number" ? String(children) : ""

  return (
    <span
      data-slot="tag"
      className={cn(
        // Canvas «Badge e tag»: 13 px, radius 6, no border, padding 0 2 0 10.
        "inline-flex min-h-7 max-w-full items-center gap-0.5 rounded-control bg-secondary py-0.5 pl-2.5 text-[13px] break-words text-secondary-foreground",
        onRemove ? "pr-0.5" : "pr-2.5",
        disabled && "opacity-60",
        className
      )}
    >
      <span className={cn("min-w-0")}>{children}</span>
      {onRemove && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          disabled={disabled}
          onClick={onRemove}
          aria-label={removeLabel ?? igrpFormatMessage(i18n.remove, { value: text })}
          className={cn("shrink-0 text-muted-foreground hover:text-foreground", coarse && "size-11")}
        >
          <IGRPIcon iconName="X" className={cn("size-3")} aria-hidden />
        </Button>
      )}
    </span>
  )
}

export { IGRPTag, type IGRPTagProps, IGRPCount, type IGRPCountProps }
