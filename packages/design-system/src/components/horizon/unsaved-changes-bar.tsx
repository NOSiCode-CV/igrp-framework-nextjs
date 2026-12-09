"use client"

import { useRef } from "react"
import { cn } from "cn"

import { useIGRPi18n } from "../../i18n/index.js"
import { IGRPButton } from "./button.js"
import { useIGRPActionBarHeight } from "./use-action-bar-height.js"

interface IGRPUnsavedChangesBarProps {
  /** Shows «Alterações por guardar». */
  dirty?: boolean
  /** While sending: both buttons stay focusable but ignore clicks (`aria-disabled`). */
  pending?: boolean
  /** Verb and object, e.g. «Criar departamento», «Guardar alterações». */
  submitLabel: string
  /** Primary label while pending, e.g. «A criar…». Defaults to «A guardar…» (`form.saving`). */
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
  const i18n = useIGRPi18n()
  const t = i18n.formDialog
  const ref = useRef<HTMLDivElement>(null)
  useIGRPActionBarHeight(ref)
  return (
    <div
      ref={ref}
      data-slot="unsaved-changes-bar"
      className={cn(
        "sticky bottom-0 z-(--z-sticky) flex flex-wrap items-center gap-2 border-t border-border bg-background pt-3 pb-[calc(16px+env(safe-area-inset-bottom))] [@media(max-height:479px)]:static",
        className
      )}
    >
      {/* Always mounted, so screen readers announce the text when it appears. */}
      {/* Empty, it takes no width, so the buttons stay on the first line of a narrow bar. */}
      <span role="status" className="min-w-40 flex-1 text-sm text-muted-foreground empty:min-w-0">
        {dirty ? t.unsaved : null}
      </span>
      {/* One group: when the bar wraps, both buttons move to the next line together, at the end. */}
      <div className="ms-auto flex gap-2">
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
          loadingText={pendingLabel ?? i18n.form.saving}
          onClick={onSubmit}
        >
          {submitLabel}
        </IGRPButton>
      </div>
    </div>
  )
}

export { IGRPUnsavedChangesBar, type IGRPUnsavedChangesBarProps }
