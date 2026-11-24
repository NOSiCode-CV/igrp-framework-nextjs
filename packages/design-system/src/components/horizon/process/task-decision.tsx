"use client"

import { useId, useRef, useState } from "react"

import { cn } from "../cn.js"
import { useIGRPi18n } from "../../../i18n/index.js"
import { IGRPButton } from "../button.js"
import { IGRPRadioGroup } from "../input/radio-group.js"
import { IGRPTextarea } from "../input/textarea.js"

// Canvas «Horizon DS v3 — Onda 5», board «Tarefas de processo»: the decision that closes a user task.

/** One way out of the task: an outgoing flow of the BPMN gateway, its label shown as-is. */
type IGRPTaskDecisionOutcome = { id: string; label: string; description?: string }

/**
 * Props for the IGRPTaskDecision component.
 * @see IGRPTaskDecision
 */
type IGRPTaskDecisionProps = {
  outcomes: IGRPTaskDecisionOutcome[]
  /** Outcomes that need a reason («Indeferir»): the «Motivo» box appears and must be filled. */
  reasonRequiredFor?: string[]
  /** The chosen outcome, controlled. */
  value?: string
  /** The outcome chosen at first, e.g. from a saved draft. */
  defaultValue?: string
  onValueChange?: (outcome: string) => void
  /** Called once the decision is valid. While the promise is pending the button reads «A concluir…»; reject to keep the form as it is. */
  onComplete: (outcome: string, reason?: string) => void | Promise<void>
  /** Saves without validating. The button shows only when this is set. */
  onSaveDraft?: (outcome?: string, reason?: string) => void | Promise<void>
  title?: string
  description?: string
  className?: string
}

/**
 * The decision that completes a process task: the gateway's outcomes as radio cards, a «Motivo» the chosen
 * outcome may require, «Concluir tarefa» that validates on click, and an optional «Guardar rascunho».
 */
function IGRPTaskDecision({
  outcomes,
  reasonRequiredFor,
  value,
  defaultValue,
  onValueChange,
  onComplete,
  onSaveDraft,
  title,
  description,
  className,
}: IGRPTaskDecisionProps) {
  const t = useIGRPi18n().taskDecision
  const titleId = useId()
  const [own, setOwn] = useState(defaultValue ?? "")
  const [reason, setReason] = useState("")
  const [errors, setErrors] = useState<{ decision?: string; reason?: string }>({})
  const [busy, setBusy] = useState<"complete" | "draft" | null>(null)
  const groupRef = useRef<HTMLDivElement>(null)
  const reasonRef = useRef<HTMLTextAreaElement>(null)

  const outcome = value ?? own
  const needsReason = !!outcome && !!reasonRequiredFor?.includes(outcome)
  const trimmed = reason.trim()

  const choose = (next: string) => {
    setOwn(next)
    setErrors({})
    onValueChange?.(next)
  }

  const run = (kind: "complete" | "draft", call: () => void | Promise<void>) => {
    setBusy(kind)
    Promise.resolve()
      .then(call)
      .then(
        () => setBusy(null),
        (error: unknown) => {
          setBusy(null)
          if (typeof globalThis.reportError === "function") globalThis.reportError(error)
        }
      )
  }

  const complete = () => {
    if (busy) return
    if (!outcome) {
      setErrors({ decision: t.decisionRequired })
      groupRef.current?.querySelector<HTMLElement>('[role="radio"]:not([disabled])')?.focus()
      return
    }
    if (needsReason && !trimmed) {
      setErrors({ reason: t.reasonRequired })
      reasonRef.current?.focus()
      return
    }
    setErrors({})
    run("complete", () => onComplete(outcome, needsReason ? trimmed : undefined))
  }

  const saveDraft = () => {
    if (busy || !onSaveDraft) return
    run("draft", () => onSaveDraft(outcome || undefined, trimmed || undefined))
  }

  return (
    <section aria-labelledby={title ? titleId : undefined} className={cn("flex flex-col gap-4", className)}>
      {(title || description) && (
        <div className={cn("flex flex-col gap-1")}>
          {title && (
            <h3 id={titleId} className={cn("text-base font-semibold")}>
              {title}
            </h3>
          )}
          {description && <p className={cn("text-sm text-muted-foreground")}>{description}</p>}
        </div>
      )}

      <div ref={groupRef}>
        <IGRPRadioGroup
          variant="card"
          label={t.decision}
          options={outcomes.map((item) => ({ value: item.id, label: item.label, description: item.description }))}
          value={outcome}
          onValueChange={choose}
          errorText={errors.decision}
        />
      </div>

      {needsReason && (
        <IGRPTextarea
          ref={reasonRef}
          label={t.reason}
          required
          value={reason}
          onChange={(event) => {
            setReason(event.target.value)
            setErrors({})
          }}
          error={errors.reason}
        />
      )}

      <div className={cn("flex flex-wrap justify-end gap-2")}>
        {onSaveDraft && (
          <IGRPButton variant="secondary" loading={busy === "draft"} loadingText={t.saving} onClick={saveDraft}>
            {t.saveDraft}
          </IGRPButton>
        )}
        <IGRPButton loading={busy === "complete"} loadingText={t.completing} onClick={complete}>
          {t.complete}
        </IGRPButton>
      </div>
    </section>
  )
}

export { IGRPTaskDecision, type IGRPTaskDecisionProps, type IGRPTaskDecisionOutcome }
