"use client"

import { Children, isValidElement } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { XIcon } from "lucide-react"
import {
  Dialog as IGRPModalDialog,
  DialogClose as IGRPModalDialogClose,
  DialogTrigger as IGRPModalDialogTrigger,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../primitives/dialog.js"
import { cn } from "cn"
import { Button } from "../primitives/button.js"
import { useIGRPi18n } from "../../i18n/index.js"

const igrpModalDialogContentVariants = cva("flex max-h-[90vh] w-full flex-col overflow-hidden", {
  variants: {
    size: {
      sm: "sm:max-w-[440px]",
      md: "sm:max-w-[560px]",
      lg: "sm:max-w-[720px]",
      xl: "sm:max-w-4xl",
      full: "h-[95vh] max-h-[95vh] sm:max-w-[95vw]",
    },
  },
  defaultVariants: {
    size: "md",
  },
})

interface IGRPModalDialogContentProps
  extends React.ComponentProps<typeof DialogContent>, VariantProps<typeof igrpModalDialogContentVariants> {
  contentClassName?: string
  /**
   * @deprecated Style the close button through `className` on the content instead
   * (e.g. `[&_[data-slot=dialog-close]]:…`). Will be removed in the next release.
   */
  showCloseButtonClassName?: string
}

/**
 * Modal dialog content with size variants and optional sticky header/footer.
 */
function IGRPModalDialogContent({
  className,
  size,
  children,
  contentClassName,
  showCloseButton = true,
  showCloseButtonClassName,
  ...props
}: IGRPModalDialogContentProps) {
  const i18n = useIGRPi18n()
  // A sticky header/footer must sit flush against the dialog edge. `DialogContent`'s
  // `p-6` would otherwise clamp `sticky top-0`/`bottom-0` to the padded content box
  // (sticky is constrained by its containing block), so we drop the matching padding
  // when a sticky section is present. Reference equality is intentional — it survives
  // minification, unlike a displayName string compare.
  const hasStickyHeader = Children.toArray(children).some(
    (child) =>
      isValidElement(child) &&
      child.type === IGRPModalDialogHeader &&
      (child.props as IGRPModalDialogHeaderProps).stickyHeader === true
  )

  const hasStickyFooter = Children.toArray(children).some(
    (child) =>
      isValidElement(child) &&
      child.type === IGRPModalDialogFooter &&
      (child.props as IGRPModalDialogFooterProps).stickyFooter === true
  )

  // Header and footer stay put; only the body scrolls (D38#2). Leading headers and
  // trailing footers are lifted out of the scroller; anything else is body.
  const items = Children.toArray(children)
  const isHeader = (c: unknown) => isValidElement(c) && c.type === IGRPModalDialogHeader
  const isFooter = (c: unknown) => isValidElement(c) && c.type === IGRPModalDialogFooter
  let start = 0
  while (start < items.length && isHeader(items[start])) start++
  let end = items.length
  while (end > start && isFooter(items[end - 1])) end--

  return (
    <DialogContent
      className={cn(
        igrpModalDialogContentVariants({ size }),
        hasStickyHeader && "pt-0",
        hasStickyFooter && "pb-0",
        className
      )}
      {...props}
      // The deprecated class needs a close button we render ourselves — the primitive's takes none.
      showCloseButton={showCloseButton && !showCloseButtonClassName}
    >
      <div className={cn("flex min-h-0 flex-1 flex-col gap-4", contentClassName)}>
        {items.slice(0, start)}
        {/* -m-1 p-1 keeps the focus ring of the body's controls inside the scroller. */}
        <div data-igrp-slot="modal-dialog-body" className="-m-1 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-1">
          {items.slice(start, end)}
        </div>
        {items.slice(end)}
      </div>
      {showCloseButton && showCloseButtonClassName && (
        <IGRPModalDialogClose data-slot="dialog-close" asChild>
          <Button variant="ghost" className={cn("absolute top-4 right-4", showCloseButtonClassName)} size="icon-sm">
            <XIcon />
            <span className="sr-only">{i18n.modalDialog.close}</span>
          </Button>
        </IGRPModalDialogClose>
      )}
    </DialogContent>
  )
}

interface IGRPModalDialogHeaderProps extends React.ComponentProps<typeof DialogHeader> {
  /** Pin header to top when scrolling. */
  stickyHeader?: boolean
}

/**
 * Modal dialog header with optional sticky positioning.
 *
 * `IGRPModalDialogContent` drops its top padding when this is sticky, so `top-0` pins
 * flush to the dialog edge. The horizontal `-mx-6 px-6` lets the frosted bar span the
 * full width while keeping its text aligned with the body.
 */
function IGRPModalDialogHeader({ className, stickyHeader, ...props }: IGRPModalDialogHeaderProps) {
  return (
    <DialogHeader
      data-igrp-slot="modal-dialog-header"
      className={cn(
        stickyHeader &&
          // pr-12 leaves room for the close button, drawn above it (D38#1).
          "sticky top-0 z-10 -mx-6 border-b bg-background/80 py-3 pr-12 pl-6 backdrop-blur-2xl [@media(max-height:479px)]:static",
        className
      )}
      {...props}
    />
  )
}

interface IGRPModalDialogFooterProps extends React.ComponentProps<typeof DialogFooter> {
  stickyFooter?: boolean
}

function IGRPModalDialogFooter({ className, stickyFooter, ...props }: IGRPModalDialogFooterProps) {
  return (
    <DialogFooter
      data-igrp-slot="modal-dialog-footer"
      className={cn(
        "flex-col",
        stickyFooter &&
          "sticky bottom-0 z-10 -mx-6 bg-background/80 px-6 py-3 backdrop-blur-2xl [@media(max-height:479px)]:static",
        className
      )}
      {...props}
    />
  )
}

/**
 * Modal dialog title.
 */
function IGRPModalDialogTitle({ className, ...props }: React.ComponentProps<typeof DialogTitle>) {
  return <DialogTitle className={className} {...props} />
}

/**
 * Modal dialog description.
 */
function IGRPModalDialogDescription({
  className,
  name,
  children,
  ...props
}: React.ComponentProps<typeof DialogDescription> & {
  /** @deprecated Pass the text as `children`. Rendered only when there are no children. Will be removed in the next release. */
  name?: string
}) {
  return (
    <DialogDescription className={className} {...props}>
      {children ?? name}
    </DialogDescription>
  )
}

export {
  IGRPModalDialog,
  IGRPModalDialogClose,
  IGRPModalDialogContent,
  type IGRPModalDialogContentProps,
  IGRPModalDialogDescription,
  IGRPModalDialogFooter,
  type IGRPModalDialogFooterProps,
  IGRPModalDialogHeader,
  type IGRPModalDialogHeaderProps,
  IGRPModalDialogTitle,
  IGRPModalDialogTrigger,
  igrpModalDialogContentVariants,
}
