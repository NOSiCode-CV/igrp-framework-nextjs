"use client"

import { useEffect, useRef, useState } from "react"

import { igrpFormatMessage, useIGRPi18n } from "../../i18n/index.js"
import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperTitle,
  StepperTrigger,
} from "../primitives/stepper.js"
import { IGRPButton } from "./button.js"
import { cn } from "./cn.js"

interface IGRPWizardStepDef {
  id: string
  title: string
  description?: string
  optional?: boolean
}

interface IGRPWizardProps {
  steps: IGRPWizardStepDef[]
  /** Id of the current step. Steps before it are completed. */
  current: string
  /** Called with a completed step's id when the user clicks it. Later steps are not clickable. */
  onStepChange?(id: string): void
  /** `auto`: vertical list beside the content from `lg`, a step row from `md`, compact below `md`. Default `auto`. */
  orientation?: "vertical" | "horizontal" | "auto"
  /** Fields to fix per step id: shows «!» and «n campos por corrigir». */
  stepErrors?: Record<string, number>
  footer?: {
    back?: { label?: string; onClick(): void }
    /** A returned promise keeps the button pending until it settles; a rejection goes to `reportError`. */
    next: { label: string; onClick(): void | Promise<void>; pending?: boolean; pendingLabel?: string }
    cancel?: { label?: string; onClick(): void }
  }
  /** Optional page title above the wizard. */
  title?: string
  className?: string
  /** The current step's content. */
  children: React.ReactNode
}

// Same look as IGRPMultiStepFormHeader's error marker.
const ERROR_INDICATOR =
  "border-destructive-solid bg-destructive-solid font-semibold text-destructive-foreground data-[state=active]:border-destructive-solid data-[state=active]:bg-destructive-solid data-[state=active]:text-destructive-foreground data-[state=completed]:border-destructive-solid data-[state=completed]:bg-destructive-solid data-[state=completed]:text-destructive-foreground"

const LAYOUT = {
  vertical: {
    root: "md:flex-row md:items-start",
    nav: "md:w-56 md:shrink-0",
    list: "flex-col",
    separator: "hidden",
  },
  horizontal: { root: "", nav: "", list: "w-full flex-row items-start", separator: "" },
  auto: {
    root: "lg:flex-row lg:items-start",
    nav: "max-md:hidden lg:w-56 lg:shrink-0",
    list: "w-full flex-row items-start lg:w-auto lg:flex-col",
    separator: "lg:hidden",
  },
}

/**
 * Controlled wizard shell: step list, the current step's title (focused when the step changes),
 * its content and a Back / Cancel / Next footer. The app validates in `footer.next.onClick`.
 */
function IGRPWizard({
  steps,
  current,
  onStepChange,
  orientation = "auto",
  stepErrors = {},
  footer,
  title,
  className,
  children,
}: IGRPWizardProps) {
  const i18n = useIGRPi18n()
  const index = steps.findIndex((s) => s.id === current)
  const step = steps[index]
  const nextStep = steps[index + 1]
  const layout = LAYOUT[orientation]
  const stepOf = (n: number) => igrpFormatMessage(i18n.stepper.stepOf, { step: n, total: steps.length })
  const errorsOf = (id: string) => {
    const count = stepErrors[id] ?? 0
    if (!count) return undefined
    return count === 1 ? i18n.stepper.stepErrorsOne : igrpFormatMessage(i18n.stepper.stepErrors, { count })
  }

  const titleRef = useRef<HTMLHeadingElement>(null)
  const prev = useRef(current)
  useEffect(() => {
    // Not on first mount: only a step change moves focus.
    if (prev.current !== current) titleRef.current?.focus()
    prev.current = current
  }, [current])

  const [running, setRunning] = useState(false)
  const next = footer?.next
  const pending = Boolean(next?.pending) || running
  const handleNext = () => {
    if (!next || pending) return
    const result = next.onClick()
    if (!result || typeof result.then !== "function") return
    setRunning(true)
    result.then(
      () => setRunning(false),
      (error: unknown) => {
        setRunning(false)
        if (typeof globalThis.reportError === "function") globalThis.reportError(error)
        else console.error("IGRPWizard next.onClick failed:", error)
      }
    )
  }

  const compactLine = [
    step && errorsOf(step.id),
    nextStep && igrpFormatMessage(i18n.stepper.nextStep, { title: nextStep.title }),
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <div
      data-slot="wizard"
      data-orientation={orientation}
      className={cn("flex w-full min-w-0 flex-col gap-4", className)}
    >
      {title && <h1 className="text-xl font-semibold">{title}</h1>}
      <div className={cn("flex min-w-0 flex-col gap-6", layout.root)}>
        <nav data-slot="wizard-steps" className={cn("min-w-0", layout.nav)}>
          <Stepper
            value={index + 1}
            onValueChange={(n) => {
              const target = steps[n - 1]
              if (target && n <= index) onStepChange?.(target.id)
            }}
            // Overrides the primitive's orientation classes: the layout comes from LAYOUT and breakpoints.
            data-orientation={orientation}
            className={cn("flex gap-2", layout.list)}
          >
            {steps.map((s, i) => {
              const n = i + 1
              const done = i < index
              const errors = errorsOf(s.id)
              const description = errors ?? s.description
              const content = (
                <>
                  {errors ? (
                    <StepperIndicator asChild className={ERROR_INDICATOR}>
                      <span aria-hidden="true">!</span>
                    </StepperIndicator>
                  ) : (
                    <StepperIndicator />
                  )}
                  <span className="flex min-w-0 flex-col gap-0.5 text-start">
                    <StepperTitle>
                      <span className="sr-only">{stepOf(n)}:</span> {s.title}
                      {s.optional && (
                        <span className="font-normal text-muted-foreground"> {i18n.formSection.optional}</span>
                      )}
                      {done && <span className="sr-only">, {i18n.stepper.stepDone}</span>}
                    </StepperTitle>
                    {description && (
                      <StepperDescription className={cn("text-xs", errors && "text-destructive")}>
                        {description}
                      </StepperDescription>
                    )}
                  </span>
                </>
              )
              return (
                <StepperItem key={s.id} step={n} className="min-w-0 flex-1 flex-row items-start gap-2 lg:flex-none">
                  {done ? (
                    <StepperTrigger className="items-start rounded-md">{content}</StepperTrigger>
                  ) : (
                    <StepperTrigger asChild>
                      <div
                        className="flex items-start gap-3"
                        aria-current={i === index ? "step" : undefined}
                        aria-disabled={i > index || undefined}
                      >
                        {content}
                      </div>
                    </StepperTrigger>
                  )}
                  {i < steps.length - 1 && (
                    <span aria-hidden="true" className={cn("mt-3 h-0.5 min-w-4 flex-1 bg-muted", layout.separator)} />
                  )}
                </StepperItem>
              )
            })}
          </Stepper>
        </nav>
        {orientation === "auto" && (
          <div data-slot="wizard-compact" className="flex flex-col gap-1 md:hidden">
            <p className="text-xs font-medium text-muted-foreground">{stepOf(index + 1)}</p>
            {compactLine && (
              <p className={cn("text-sm text-muted-foreground", step && stepErrors[step.id] && "text-destructive")}>
                {compactLine}
              </p>
            )}
          </div>
        )}
        <div data-slot="wizard-content" className="flex min-w-0 flex-1 flex-col gap-4">
          {step && (
            <div className="flex flex-col gap-1">
              <h2 ref={titleRef} tabIndex={-1} className="text-lg font-semibold outline-none">
                {step.title}
              </h2>
              {step.description && <p className="text-sm text-muted-foreground">{step.description}</p>}
            </div>
          )}
          {children}
          {footer && (
            <div data-slot="wizard-footer" className="flex w-full flex-wrap items-center justify-end gap-3 pt-3">
              {footer.back && (
                <IGRPButton
                  variant="outline"
                  showIcon
                  iconName="ChevronLeft"
                  className="me-auto"
                  onClick={footer.back.onClick}
                >
                  {footer.back.label ?? i18n.multiStepForm.previous}
                </IGRPButton>
              )}
              {footer.cancel && (
                <IGRPButton variant="ghost" onClick={footer.cancel.onClick}>
                  {footer.cancel.label ?? i18n.alertDialog.cancel}
                </IGRPButton>
              )}
              <IGRPButton loading={pending} loadingText={footer.next.pendingLabel} onClick={handleNext}>
                {footer.next.label}
              </IGRPButton>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export { IGRPWizard, type IGRPWizardProps, type IGRPWizardStepDef }
