"use client"

import { useEffect, useId, useSyncExternalStore, type ReactNode } from "react"
import { XIcon } from "lucide-react"

import { useIGRPi18n } from "../../i18n/index.js"
import { Button } from "../primitives/button.js"
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "../primitives/drawer.js"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "../primitives/sheet.js"
import { cn } from "./cn.js"

/** Tailwind's default breakpoints, in px. */
const BREAKPOINTS = { sm: 640, md: 768, lg: 1024 } as const
type Mode = "inline" | "sheet" | "drawer"

const minWidth = (px: number) => window.matchMedia(`(min-width: ${px}px)`).matches
function subscribeWidth(onChange: () => void) {
  const lists = Object.values(BREAKPOINTS).map((px) => window.matchMedia(`(min-width: ${px}px)`))
  lists.forEach((list) => list.addEventListener("change", onChange))
  return () => lists.forEach((list) => list.removeEventListener("change", onChange))
}

/** The server and hydration assume a wide screen, so the inline column renders there. */
function usePanelMode(breakpoint: keyof typeof BREAKPOINTS): Mode {
  return useSyncExternalStore(
    subscribeWidth,
    () => (minWidth(BREAKPOINTS[breakpoint]) ? "inline" : minWidth(BREAKPOINTS.sm) ? "sheet" : "drawer"),
    () => "inline"
  )
}

interface IGRPResponsivePanelProps {
  /** One state for every layout, so a Sheet and a Drawer are never open together. */
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Required: names the panel and the dialog. */
  title: string
  description?: string
  /** Edge the Sheet slides from, and the border side of the inline column. Default `right`. */
  side?: "left" | "right"
  /** At and above: inline column. Below: Sheet (at least sm) or bottom Drawer (under sm). Default `lg`. */
  breakpoint?: "sm" | "md" | "lg"
  /** `id` of the element that opens the panel: it gets `aria-controls`/`aria-expanded`, and focus on close. */
  trigger?: string
  className?: string
  /** The body; it scrolls on its own, below the title. */
  children: ReactNode
}

/**
 * A side panel that adapts to the width: an inline `<aside>` next to the content on wide
 * screens, a Sheet on medium ones and a bottom Drawer on phones. Title and close button
 * are always present, and closing returns focus to the trigger.
 */
function IGRPResponsivePanel({
  open,
  onOpenChange,
  title,
  description,
  side = "right",
  breakpoint = "lg",
  trigger,
  className,
  children,
}: IGRPResponsivePanelProps) {
  const i18n = useIGRPi18n()
  const mode = usePanelMode(breakpoint)
  const id = useId()
  const titleId = `${id}-title`
  const descriptionId = `${id}-description`

  useEffect(() => {
    const element = trigger ? document.getElementById(trigger) : null
    if (!element) return
    element.setAttribute("aria-controls", id)
    element.setAttribute("aria-expanded", String(open))
    return () => {
      element.removeAttribute("aria-controls")
      element.removeAttribute("aria-expanded")
    }
  }, [trigger, id, open])

  const focusTrigger = () => {
    if (trigger) document.getElementById(trigger)?.focus()
  }
  const returnFocus = (event: Event) => {
    if (!trigger) return
    event.preventDefault()
    focusTrigger()
  }

  const closeButton = (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={i18n.responsivePanel.close}
      onClick={() => {
        onOpenChange(false)
        // The dialogs return focus in onCloseAutoFocus; the inline column has no such hook.
        if (mode === "inline") focusTrigger()
      }}
    >
      <XIcon aria-hidden />
    </Button>
  )
  const header = (titleNode: ReactNode, descriptionNode: ReactNode) => (
    <div className="flex shrink-0 items-start justify-between gap-2 border-b p-4">
      <div className="flex min-w-0 flex-col gap-1">
        {titleNode}
        {descriptionNode}
      </div>
      {closeButton}
    </div>
  )
  const body = <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
  const titleClass = "text-base font-semibold text-foreground"
  const descriptionClass = "text-sm text-muted-foreground"

  if (mode === "inline") {
    if (!open) return null
    return (
      <aside
        id={id}
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className={cn(
          "flex h-full w-72 shrink-0 flex-col bg-background",
          side === "left" ? "border-r" : "border-l",
          className
        )}
      >
        {header(
          <h2 id={titleId} className={titleClass}>
            {title}
          </h2>,
          description && (
            <p id={descriptionId} className={descriptionClass}>
              {description}
            </p>
          )
        )}
        {body}
      </aside>
    )
  }

  if (mode === "sheet") {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          id={id}
          side={side}
          showCloseButton={false}
          onCloseAutoFocus={returnFocus}
          className={cn("gap-0", className)}
        >
          {header(
            <SheetTitle className={titleClass}>{title}</SheetTitle>,
            description && <SheetDescription className={descriptionClass}>{description}</SheetDescription>
          )}
          {body}
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction="bottom">
      <DrawerContent id={id} onCloseAutoFocus={returnFocus} className={className}>
        {header(
          <DrawerTitle className={titleClass}>{title}</DrawerTitle>,
          description && <DrawerDescription className={descriptionClass}>{description}</DrawerDescription>
        )}
        {body}
      </DrawerContent>
    </Drawer>
  )
}

export { IGRPResponsivePanel, type IGRPResponsivePanelProps }
