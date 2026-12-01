"use client"

import { cn } from "cn"

import { useIGRPi18n } from "../../i18n/index.js"
import { IGRPButton } from "./button.js"

interface IGRPUnsavedChangesBarProps {
  /** Shows «Alterações por guardar». */
  dirty?: boolean
  /** While sending: both buttons stay focusable but ignore clicks (`aria-disabled`). */
  pending?: boolean
  /** Verb and object, e.g. «Criar departamento», «Guardar alterações». */
  submitLabel: string
  /** Primary label while pending, e.g. «A criar…». Defaults to the button's loading text. */
  pendingLabel?: string
  onCancel: () => void
  /** Without it the primary is a submit button (of `formId`, or of the enclosing form). */
  onSubmit?: () => void
  formId?: string
  className?: string
}

/** Sticky action bar at the bottom of a long form's content area. */
function IGRPUnsavedChangesBar({
  dirty = false,
  pending = false,
  submitLabel,
  pendingLabel,
  onCancel,
  onSubmit,
  formId,
  className,
}: IGRPUnsavedChangesBarProps) {
  const t = useIGRPi18n().formDialog
  return (
    <div
      data-slot="unsaved-changes-bar"
      className={cn(
        "sticky bottom-0 z-10 flex flex-wrap items-center gap-2 border-t border-border bg-background py-3 [@media(max-height:479px)]:static",
        className
      )}
    >
      {/* Always mounted, so screen readers announce the text when it appears. */}
      <span role="status" className="min-w-40 flex-1 text-sm text-muted-foreground">
        {dirty ? t.unsaved : null}
      </span>
      <IGRPButton
        variant="outline"
        aria-disabled={pending || undefined}
        onClick={(event) => (pending ? event.preventDefault() : onCancel())}
      >
        {t.cancel}
      </IGRPButton>
      <IGRPButton
        type={onSubmit ? "button" : "submit"}
        form={formId}
        loading={pending}
        loadingText={pendingLabel}
        onClick={onSubmit}
      >
        {submitLabel}
      </IGRPButton>
    </div>
  )
}

export { IGRPUnsavedChangesBar, type IGRPUnsavedChangesBarProps }
