"use client"

import { useId, useRef } from "react"
import { cn } from "cn"

import { useIGRPActionBarHeight } from "./use-action-bar-height.js"

/**
 * Props for the IGRPPageFooter component.
 * @see IGRPPageFooter
 */
interface IGRPPageFooterProps {
  /** Additional CSS classes. */
  className?: string
  /** Footer content. */
  children?: React.ReactNode
  /** Stick to bottom when scrolling. */
  isSticky?: boolean
  /** HTML name attribute. */
  name?: string
  /** HTML id attribute. */
  id?: string
}

/**
 * Page footer with optional sticky positioning.
 */
function IGRPPageFooter({ className, children, name, isSticky, id }: IGRPPageFooterProps) {
  const _id = useId()
  const ref = id ?? name ?? _id
  const barRef = useRef<HTMLDivElement>(null)
  useIGRPActionBarHeight(barRef, !!isSticky)

  return (
    <div
      ref={barRef}
      className={cn(
        "mt-6 border-t bg-background px-4 py-2 shadow-(--shadow-raised)",
        // In flow, so it keeps its own height at the end of the content; the padding clears the phone's home gesture.
        isSticky &&
          "sticky right-0 bottom-0 left-0 z-(--z-sticky) pb-[calc(16px+env(safe-area-inset-bottom))] [@media(max-height:479px)]:static",
        className
      )}
      id={ref}
    >
      <div className={cn("flex w-full items-center justify-between")}>{children}</div>
    </div>
  )
}

export { IGRPPageFooter, type IGRPPageFooterProps }
