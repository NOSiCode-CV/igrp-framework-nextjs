"use client"

import { useId, useState } from "react"
import { Slot } from "radix-ui"

import { IGRPColors, type IGRPColorVariants } from "../../lib/colors.js"
import { igrpAlertIconMappings } from "../../lib/utilities.js"
import { cn } from "cn"
import { type IGRPBaseAttributes } from "../../types.js"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../primitives/alert-dialog.js"
import { IGRPButton } from "./button.js"
import { IGRPIcon, type IGRPIconName } from "./icon/index.js"
import { igrpFormatMessage, useIGRPi18n } from "../../i18n/index.js"
import { Input } from "../primitives/input.js"
import { Textarea } from "../primitives/textarea.js"
import { Button } from "../primitives/button.js"

/**
 * Props for the IGRPAlertDialog component.
 * @see IGRPAlertDialog
 */
interface IGRPAlertDialogProps extends Omit<IGRPBaseAttributes, "ref" | "iconPlacement"> {
  /**
   * Icon position: beside the text (`"start"`, default) or above it (`"center"`).
   * `"end"` is deprecated and renders as `"start"`.
   */
  iconPlacement?: "start" | "center" | "end"
  /** Element that opens the dialog (rendered through `AlertDialogTrigger asChild`), e.g. an `IGRPButton`. */
  trigger?: React.ReactNode
  /** Whether the dialog is open (controlled). Leave unset with `trigger` to let the dialog manage itself. */
  open?: boolean
  /** Called when open state changes. */
  onOpenChange?: (open: boolean) => void
  /** Color theme (e.g. 'primary', 'destructive'). */
  variant?: IGRPColorVariants
  /** Additional CSS classes. */
  className?: string
  /** Dialog title. */
  title?: string
  /** CSS classes for the title. */
  titleClassName?: string
  /** Dialog description (announced as the dialog's accessible description). */
  description?: React.ReactNode
  /** CSS classes for the description. */
  descriptionClassName?: string
  /** Additional content. */
  children?: React.ReactNode
  /** CSS classes for the footer. */
  footerClassName?: string
  /** Label for the confirm/action button. Defaults to the catalog's `alertDialog.action` («Confirmar»). */
  actionLabel?: string
  /** Label for the cancel button. */
  cancelLabel?: string
  /**
   * Called when the action button is clicked. Return a Promise to keep the dialog
   * open with the action button loading until it settles: it closes on resolve and
   * stays open on reject, with the catalog's error message in an alert inside the dialog.
   * The rejection goes to `reportError`, so global error handlers still see it.
   */
  onAction?: (details: { reason?: string }) => void | Promise<unknown>
  /**
   * Typed confirmation (canvas «Confirmações»): the code the user must type, e.g. the record's code.
   * The action stays `aria-disabled` (still focusable) until the text matches exactly, capitals
   * included, ignoring spaces around it. The code is selectable and has a Copy button.
   */
  confirmText?: string
  /** A reason field for the audit log. `"required"` blocks the action until it is filled. It reaches `onAction`. */
  reason?: "optional" | "required"
  /** Called when the cancel button is clicked. */
  onCancel?: () => void
  /** Whether to show the cancel button. */
  showCancel?: boolean
  /** Whether to show the action button. Default `true`. */
  showAction?: boolean
  /** Props passed to the action button. */
  actionProps?: Partial<React.ComponentProps<typeof AlertDialogAction>>
  /** Props passed to the cancel button. */
  cancelProps?: Partial<React.ComponentProps<typeof AlertDialogCancel>>
  /** HTML id attribute. */
  id?: string
}

/**
 * Alert dialog for confirmations and destructive actions.
 * Supports icon, title, description, and action/cancel buttons.
 */
function IGRPAlertDialog({
  open,
  onOpenChange,
  variant = "primary",
  className,
  showIcon = true,
  iconName,
  iconPlacement: iconPlacementProp = "start",
  trigger,
  title,
  titleClassName,
  description,
  descriptionClassName,
  children,
  footerClassName,
  actionLabel,
  cancelLabel,
  onAction,
  onCancel,
  showCancel = true,
  showAction = true,
  confirmText,
  reason,
  actionProps,
  cancelProps,
  name,
  id,
}: IGRPAlertDialogProps) {
  const i18n = useIGRPi18n()
  const _id = useId()
  const ref = id ?? name ?? _id

  const iconDefault = igrpAlertIconMappings[variant]
  const softColors = IGRPColors.soft[variant]
  const strongColors = IGRPColors.solid[variant]
  const actionClassName = actionProps ? actionProps.className : `${strongColors.bg} hover:${strongColors.bg}`

  const iconPlacement = iconPlacementProp === "center" ? "center" : "start"
  const [internalOpen, setInternalOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  const [typed, setTyped] = useState("")
  const [typedTouched, setTypedTouched] = useState(false)
  const [reasonText, setReasonText] = useState("")
  const [reasonMissing, setReasonMissing] = useState(false)
  const [copied, setCopied] = useState(false)
  const isOpen = open ?? internalOpen
  // A controlled parent can close it with `open={false}` without going through onOpenChange.
  if (!isOpen && failed) setFailed(false)
  // Closed: the next opening starts clean. Kept while open, also after a failed action.
  if (!isOpen && (typed || typedTouched || reasonText || reasonMissing)) {
    setTyped("")
    setTypedTouched(false)
    setReasonText("")
    setReasonMissing(false)
  }
  const matches = !confirmText || typed.trim() === confirmText
  const showMismatch = !!confirmText && typedTouched && !matches

  const commitOpen = (next: boolean) => {
    setFailed(false)
    if (open === undefined) setInternalOpen(next)
    onOpenChange?.(next)
  }

  // Escape, overlay and cancel can't close the dialog while an async action runs.
  const handleOpenChange = (next: boolean) => {
    if (!next && pending) return
    commitOpen(next)
  }

  const handleAction = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (pending) {
      event.preventDefault()
      return
    }
    if (!matches) {
      event.preventDefault()
      setTypedTouched(true)
      return
    }
    const reasonValue = reasonText.trim()
    if (reason === "required" && !reasonValue) {
      event.preventDefault()
      setReasonMissing(true)
      return
    }
    const result = onAction?.({ reason: reason ? reasonValue || undefined : undefined })
    if (!result || typeof (result as Promise<unknown>).then !== "function") return
    // AlertDialogAction closes on click unless the default is prevented.
    event.preventDefault()
    setFailed(false)
    setPending(true)
    ;(result as Promise<unknown>).then(
      () => {
        setPending(false)
        commitOpen(false)
      },
      (error: unknown) => {
        setPending(false)
        // Shown inside the dialog with the catalog message, never `error.message`. reportError reaches the
        // same global handlers (Sentry, OTel) a rethrow did, without an unhandled rejection.
        setFailed(true)
        if (typeof globalThis.reportError === "function") globalThis.reportError(error)
        else console.error("IGRPAlertDialog onAction failed:", error)
      }
    )
  }

  const handleCancel = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (pending) {
      event.preventDefault()
      return
    }
    if (onCancel) onCancel()
  }

  // While pending, cancel stays focusable (aria-disabled, not native `disabled`) so
  // keyboard focus isn't dropped to <body>; `IGRPButton loading` does the same for the action.
  const pendingClassName = pending && "cursor-wait opacity-50"

  return (
    <Slot.Root id={ref}>
      <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
        {trigger && <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>}
        <AlertDialogContent className={className}>
          {showIcon && iconPlacement === "center" && (
            <div className="-mt-2 flex justify-center">
              <AlertIcon
                iconName={iconName || iconDefault}
                bgClass={softColors.bg}
                textClass={softColors.text}
                iconPlacement={iconPlacement}
              />
            </div>
          )}
          <div className={cn("flex", iconPlacement === "start" && showIcon ? "items-start gap-2" : "flex-col")}>
            {showIcon && iconPlacement === "start" && (
              <AlertIcon
                iconName={iconName || iconDefault}
                bgClass={softColors.bg}
                textClass={softColors.text}
                iconPlacement={iconPlacement}
              />
            )}
            <div className="flex-1">
              <AlertDialogHeader className={cn(iconPlacement === "center" && "items-center")}>
                {/* Always rendered: Radix requires a title for screen readers, even an empty one. */}
                <AlertDialogTitle className={cn(!title && "sr-only", titleClassName)}>{title}</AlertDialogTitle>
                {description && (
                  <AlertDialogDescription className={descriptionClassName}>{description}</AlertDialogDescription>
                )}
              </AlertDialogHeader>
              {confirmText && (
                <div className="mt-3 flex flex-col gap-1.5">
                  <label htmlFor={`${ref}-confirm`} className="text-sm font-medium">
                    {igrpFormatMessage(i18n.confirmDialog.typeToConfirm, { text: confirmText })}
                  </label>
                  <div className="flex gap-2">
                    <Input
                      id={`${ref}-confirm`}
                      value={typed}
                      onChange={(event) => setTyped(event.target.value)}
                      onBlur={() => typed && setTypedTouched(true)}
                      autoComplete="off"
                      spellCheck={false}
                      aria-invalid={showMismatch || undefined}
                      aria-describedby={showMismatch ? `${ref}-confirm-error` : undefined}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        void navigator.clipboard?.writeText(confirmText).then(() => setCopied(true))
                      }}
                    >
                      {copied ? i18n.confirmDialog.copied : i18n.confirmDialog.copy}
                    </Button>
                  </div>
                  {showMismatch && (
                    <p id={`${ref}-confirm-error`} className="text-sm text-destructive">
                      {igrpFormatMessage(i18n.confirmDialog.mismatch, { text: confirmText })}
                    </p>
                  )}
                </div>
              )}
              {reason && (
                <div className="mt-3 flex flex-col gap-1.5">
                  <label htmlFor={`${ref}-reason`} className="text-sm font-medium">
                    {reason === "required" ? i18n.confirmDialog.reason : i18n.confirmDialog.reasonOptional}
                  </label>
                  <Textarea
                    id={`${ref}-reason`}
                    value={reasonText}
                    onChange={(event) => {
                      setReasonText(event.target.value)
                      if (event.target.value.trim()) setReasonMissing(false)
                    }}
                    required={reason === "required"}
                    aria-invalid={reasonMissing || undefined}
                    aria-describedby={reasonMissing ? `${ref}-reason-error` : undefined}
                  />
                  {reasonMissing && (
                    <p id={`${ref}-reason-error`} className="text-sm text-destructive">
                      {i18n.confirmDialog.reasonRequired}
                    </p>
                  )}
                </div>
              )}
              {children && <div className={cn("my-4", iconPlacement === "center" && "text-center")}>{children}</div>}
              {failed && (
                <div
                  role="alert"
                  className={cn(
                    "mt-3 rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive"
                  )}
                >
                  {i18n.alertDialog.error}
                </div>
              )}

              <AlertDialogFooter
                className={cn("mt-3", iconPlacement === "center" && "flex-col sm:flex-row", footerClassName)}
              >
                {showCancel && (
                  <AlertDialogCancel
                    onClick={handleCancel}
                    aria-disabled={pending || undefined}
                    {...cancelProps}
                    className={cn(cancelProps?.className, pendingClassName)}
                  >
                    {cancelLabel ?? i18n.alertDialog.cancel}
                  </AlertDialogCancel>
                )}
                {showAction && (
                  <AlertDialogAction
                    asChild
                    onClick={handleAction}
                    aria-disabled={!matches || undefined}
                    {...actionProps}
                    className={actionClassName}
                  >
                    <IGRPButton loading={pending}>{actionLabel ?? i18n.alertDialog.action}</IGRPButton>
                  </AlertDialogAction>
                )}
              </AlertDialogFooter>
            </div>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </Slot.Root>
  )
}

interface AlertIconProps {
  bgClass: string
  textClass: string
  iconPlacement: "start" | "center"
  iconName: IGRPIconName | string
}

function AlertIcon({ bgClass, iconPlacement, iconName, textClass }: AlertIconProps) {
  return (
    <div
      className={cn(
        "flex size-10 items-center justify-center rounded-full p-1",
        bgClass,
        iconPlacement === "center" && "mx-auto"
      )}
    >
      <IGRPIcon iconName={iconName} className={cn("size-6", textClass)} />
    </div>
  )
}

export { IGRPAlertDialog, type IGRPAlertDialogProps }
