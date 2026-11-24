"use client"

import { createContext, useContext, useEffect, useId, useRef, useState } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { XIcon } from "lucide-react"
import { cn } from "cn"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "../primitives/dialog.js"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../primitives/alert-dialog.js"
import { Button } from "../primitives/button.js"
import { IGRPButton } from "./button.js"
import { useIGRPi18n } from "../../i18n/index.js"

// Below 480px of height the header and footer stop being fixed: the whole dialog scrolls instead of the body.
const SHORT = "[@media(max-height:479px)]"

const igrpFormDialogVariants = cva(
  cn(
    "flex max-h-[85vh] flex-col gap-0 overflow-hidden p-0",
    // Phones: full screen.
    "max-sm:top-0 max-sm:left-0 max-sm:h-dvh max-sm:max-h-none max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none",
    `${SHORT}:overflow-y-auto`
  ),
  {
    variants: {
      size: {
        sm: "sm:max-w-[440px]",
        md: "sm:max-w-[560px]",
        lg: "sm:max-w-[720px]",
        xl: "sm:max-w-[960px]",
      },
    },
    defaultVariants: { size: "md" },
  }
)

type FormDialogContextValue = {
  pending: boolean
  setPending: (pending: boolean) => void
  requestClose: (after?: () => void) => void
}

const FormDialogContext = createContext<FormDialogContextValue | null>(null)

interface IGRPFormDialogProps extends VariantProps<typeof igrpFormDialogVariants> {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: React.ReactNode
  description?: React.ReactNode
  /** Ask «Sair sem guardar?» before closing while `dirty` is true. */
  dirtyGuard?: boolean
  /** Unsaved changes, from the caller (e.g. `form.formState.isDirty`). Only read with `dirtyGuard`. */
  dirty?: boolean
  /** Usually an `IGRPDialogFormFooter`; its `pending` blocks every way of closing. */
  footer?: React.ReactNode
  children: React.ReactNode
  className?: string
  bodyClassName?: string
}

const FIRST_FIELD = "input:not([type=hidden]):not([disabled]), select:not([disabled]), textarea:not([disabled])"

/**
 * Form dialog: fixed sizes, fixed header and footer, only the body scrolls.
 * Close (X, Esc, outside, Cancel) is blocked while the footer is `pending`; with `dirtyGuard`
 * and `dirty`, closing asks «Sair sem guardar?» first.
 */
function IGRPFormDialog({
  open,
  onOpenChange,
  title,
  description,
  size,
  dirtyGuard = false,
  dirty = false,
  footer,
  children,
  className,
  bodyClassName,
}: IGRPFormDialogProps) {
  const i18n = useIGRPi18n()
  const [pending, setPending] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const afterLeave = useRef<(() => void) | undefined>(undefined)
  const bodyRef = useRef<HTMLDivElement>(null)
  // Radix returns focus only to a `DialogTrigger`; a controlled dialog opened by any button needs this.
  const returnFocus = useRef<HTMLElement | null>(null)

  const close = (after?: () => void) => (after ? after() : onOpenChange(false))

  const requestClose = (after?: () => void) => {
    if (pending) return
    if (dirtyGuard && dirty) {
      afterLeave.current = after
      setLeaving(true)
      return
    }
    close(after)
  }

  const handleOpenChange = (next: boolean) => (next ? onOpenChange(true) : requestClose())

  return (
    <FormDialogContext.Provider value={{ pending, setPending, requestClose }}>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent
          data-size={size ?? "md"}
          showCloseButton={false}
          {...(!description && { "aria-describedby": undefined })}
          className={cn(igrpFormDialogVariants({ size }), className)}
          onOpenAutoFocus={(event) => {
            returnFocus.current = document.activeElement as HTMLElement | null
            const field = bodyRef.current?.querySelector<HTMLElement>(FIRST_FIELD)
            if (field) {
              event.preventDefault()
              field.focus()
            }
          }}
          onCloseAutoFocus={(event) => {
            if (returnFocus.current?.isConnected) {
              event.preventDefault()
              returnFocus.current.focus()
            }
          }}
        >
          <div data-igrp-slot="form-dialog-header" className="flex shrink-0 items-start gap-3 border-b px-[18px] py-4">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <DialogTitle>{title}</DialogTitle>
              {description && <DialogDescription>{description}</DialogDescription>}
            </div>
            <DialogClose asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-disabled={pending || undefined}
                className="-mt-1 -mr-2 max-sm:size-11"
              >
                <XIcon />
                <span className="sr-only">{i18n.dialog.close}</span>
              </Button>
            </DialogClose>
          </div>

          <div
            ref={bodyRef}
            data-igrp-slot="form-dialog-body"
            className={cn(
              "min-h-0 flex-1 overflow-y-auto px-[18px] py-4",
              `${SHORT}:flex-none ${SHORT}:overflow-visible`,
              bodyClassName
            )}
          >
            {children}
          </div>

          {footer && (
            <div data-igrp-slot="form-dialog-footer" className="shrink-0 border-t px-[18px] py-3">
              {footer}
            </div>
          )}

          <AlertDialog open={leaving} onOpenChange={setLeaving}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{i18n.formDialog.leaveTitle}</AlertDialogTitle>
                <AlertDialogDescription>{i18n.formDialog.leaveDescription}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{i18n.formDialog.keepEditing}</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={() => close(afterLeave.current)}>
                  {i18n.formDialog.leaveConfirm}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DialogContent>
      </Dialog>
    </FormDialogContext.Provider>
  )
}

interface IGRPDialogFormFooterProps {
  /** `id` of the `<form>` the submit button submits. */
  form: string
  submitLabel: React.ReactNode
  /** Text while `pending` (e.g. «A criar…»). */
  pendingLabel?: string
  pending?: boolean
  /** Why it cannot be saved yet. Keeps submit focusable but `aria-disabled`, and shows the reason. */
  submitDisabledReason?: string
  /** Called on Cancel, after the dirty guard. Default: closes the dialog. */
  onCancel?: () => void
  cancelLabel?: React.ReactNode
  /** Shows «Criar e adicionar outro». Called on click, then the form submits; keep the dialog open in your submit handler. */
  onSubmitAndAddAnother?: () => void
  submitAndAddAnotherLabel?: React.ReactNode
  className?: string
}

/**
 * Single footer for form dialogs: the reason it cannot save, Cancel (secondary, left) and submit
 * (primary, right; on top on phones).
 */
function IGRPDialogFormFooter({
  form,
  submitLabel,
  pendingLabel,
  pending = false,
  submitDisabledReason,
  onCancel,
  cancelLabel,
  onSubmitAndAddAnother,
  submitAndAddAnotherLabel,
  className,
}: IGRPDialogFormFooterProps) {
  const i18n = useIGRPi18n()
  const ctx = useContext(FormDialogContext)
  const reasonId = useId()
  const setPending = ctx?.setPending

  useEffect(() => {
    setPending?.(pending)
    return () => setPending?.(false)
  }, [pending, setPending])

  const blocked = Boolean(submitDisabledReason)
  const blockClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (blocked) event.preventDefault()
  }
  const buttonClassName = "max-sm:h-11 max-sm:w-full"

  return (
    <div
      data-igrp-slot="dialog-form-footer"
      className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end", className)}
    >
      {submitDisabledReason && (
        <p id={reasonId} className="text-sm text-muted-foreground sm:mr-auto">
          {submitDisabledReason}
        </p>
      )}
      <IGRPButton
        variant="outline"
        className={buttonClassName}
        aria-disabled={pending || undefined}
        onClick={() => {
          if (pending) return
          if (ctx) ctx.requestClose(onCancel)
          else onCancel?.()
        }}
      >
        {cancelLabel ?? i18n.formDialog.cancel}
      </IGRPButton>
      {onSubmitAndAddAnother && (
        <IGRPButton
          type="submit"
          form={form}
          variant="outline"
          className={buttonClassName}
          aria-disabled={blocked || pending || undefined}
          aria-describedby={blocked ? reasonId : undefined}
          onClick={(event) => {
            if (blocked || pending) return event.preventDefault()
            onSubmitAndAddAnother()
          }}
        >
          {submitAndAddAnotherLabel ?? i18n.formDialog.createAnother}
        </IGRPButton>
      )}
      <IGRPButton
        type="submit"
        form={form}
        className={buttonClassName}
        loading={pending}
        loadingText={pendingLabel}
        aria-disabled={blocked || undefined}
        aria-describedby={blocked ? reasonId : undefined}
        onClick={blockClick}
      >
        {submitLabel}
      </IGRPButton>
    </div>
  )
}

export {
  IGRPDialogFormFooter,
  type IGRPDialogFormFooterProps,
  IGRPFormDialog,
  type IGRPFormDialogProps,
  igrpFormDialogVariants,
}
