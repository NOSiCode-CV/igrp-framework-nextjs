"use client"

import { use } from "react"
import { get, useFormState, type FieldValues, type UseFormReturn } from "react-hook-form"

import { igrpFormatMessage, useIGRPi18n } from "../../../i18n/index.js"
import { igrpOmitNonDomProps } from "../../../lib/dom-props.js"
import { cn } from "../cn.js"
import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "../../primitives/stepper.js"
import { IGRPFormContext } from "../form/form-context.js"
import { IGRPTooltip } from "../tooltip.js"
import { IGRPMultiStepFormBlockingContext, useIGRPMultiStepForm, type IGRPWizardStep } from "./context.js"

interface IGRPMultiStepFormHeaderProps extends React.ComponentProps<"div"> {
  variant?: "ring" | "number"
  /** Clicking a later step calls goToStep (which validates). Completed steps are always clickable. Default false. */
  navigable?: boolean
  /** Spinner on the active step's indicator, e.g. while a step is saved. */
  isLoading?: boolean
  /**
   * Fields to fix per step key. Inside an IGRPForm the count is derived from the step's `fields`;
   * a key set here wins. A step with errors shows «!» and «n campos por corrigir».
   */
  stepErrors?: Record<string, number>
}

const ERROR_INDICATOR =
  "border-destructive-solid bg-destructive-solid font-semibold text-destructive-foreground data-[state=active]:border-destructive-solid data-[state=active]:bg-destructive-solid data-[state=active]:text-destructive-foreground data-[state=completed]:border-destructive-solid data-[state=completed]:bg-destructive-solid data-[state=completed]:text-destructive-foreground"

/**
 * Stepper header for IGRPMultiStepForm. Below `md` it collapses to «Etapa n de m», the current title
 * and the next step. Steps past a blocked current step cannot be jumped to.
 */
function IGRPMultiStepFormHeader(props: IGRPMultiStepFormHeaderProps) {
  const form = use(IGRPFormContext)?.form
  return form ? <FormHeader form={form} {...props} /> : <HeaderView {...props} />
}

/** Subscribes to the form's errors only when there is a form. */
function FormHeader({
  form,
  stepErrors,
  ...props
}: IGRPMultiStepFormHeaderProps & { form: UseFormReturn<FieldValues> }) {
  const { errors } = useFormState({ control: form.control })
  const { steps } = useIGRPMultiStepForm()
  const derived = Object.fromEntries(steps.map((s) => [s.key, s.fields.filter((f) => get(errors, f)).length]))
  return <HeaderView {...props} stepErrors={{ ...derived, ...stepErrors }} />
}

function HeaderView({
  variant = "ring",
  navigable = false,
  isLoading = false,
  stepErrors = {},
  className,
  ...props
}: IGRPMultiStepFormHeaderProps) {
  const { steps, currentStepIndex, goToStep } = useIGRPMultiStepForm()
  const message = use(IGRPMultiStepFormBlockingContext)?.message ?? null
  const i18n = useIGRPi18n()
  const stepOf = (n: number) => igrpFormatMessage(i18n.stepper.stepOf, { step: n, total: steps.length })
  const descriptionOf = (step: IGRPWizardStep) => {
    const count = stepErrors[step.key] ?? 0
    if (!count) return step.description
    return count === 1 ? i18n.stepper.stepErrorsOne : igrpFormatMessage(i18n.stepper.stepErrors, { count })
  }

  const current = steps[currentStepIndex - 1]
  const next = steps[currentStepIndex]
  const compactLine = [
    current && descriptionOf(current),
    next && igrpFormatMessage(i18n.stepper.nextStep, { title: next.title }),
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <div
      {...igrpOmitNonDomProps(props)}
      data-slot="multi-step-form-header"
      className={cn("w-full max-w-full min-w-0", className)}
    >
      <div className="max-md:hidden">
        <Stepper
          value={currentStepIndex}
          onValueChange={(n) => {
            if (navigable || n < currentStepIndex) void goToStep(n)
          }}
        >
          {steps.map((step, i) => {
            const n = i + 1
            const done = n < currentStepIndex
            const hasErrors = Boolean(stepErrors[step.key])
            const blocked = message !== null && n > currentStepIndex
            const description = descriptionOf(step)
            const content = (
              <>
                {hasErrors ? (
                  <StepperIndicator variant={variant} asChild className={ERROR_INDICATOR}>
                    <span aria-hidden="true">!</span>
                  </StepperIndicator>
                ) : (
                  <StepperIndicator variant={variant} />
                )}
                <StepperTitle>
                  <span className="sr-only">{stepOf(n)}:</span> {step.title}
                  {done && <span className="sr-only">, {i18n.stepper.stepDone}</span>}
                </StepperTitle>
                {description && (
                  <StepperDescription className={cn("text-xs", hasErrors && "text-destructive")}>
                    {description}
                  </StepperDescription>
                )}
              </>
            )
            const ariaCurrent = n === currentStepIndex ? ("step" as const) : undefined
            return (
              <StepperItem
                key={step.key}
                step={n}
                loading={isLoading}
                disabled={blocked}
                className="relative flex-1 flex-col items-start"
              >
                {navigable || done ? (
                  <IGRPTooltip label={blocked ? message : undefined}>
                    <StepperTrigger disabled={blocked} className="flex-col" aria-current={ariaCurrent}>
                      {content}
                    </StepperTrigger>
                  </IGRPTooltip>
                ) : (
                  // Not StepperTrigger asChild: that would make the step a button, and here it cannot be chosen.
                  <div
                    data-slot="stepper-trigger"
                    className="flex flex-col items-center gap-3"
                    aria-current={ariaCurrent}
                    aria-disabled={n > currentStepIndex || undefined}
                  >
                    {content}
                  </div>
                )}
                {i < steps.length - 1 && <StepperSeparator className="absolute m-0 w-auto" />}
              </StepperItem>
            )
          })}
        </Stepper>
      </div>
      <div data-slot="multi-step-form-compact" className="flex flex-col gap-1 md:hidden">
        <p className="text-xs font-medium text-muted-foreground">{stepOf(currentStepIndex)}</p>
        {current && <p className="text-base font-semibold">{current.title}</p>}
        {compactLine && (
          <p className={cn("text-sm text-muted-foreground", current && stepErrors[current.key] && "text-destructive")}>
            {compactLine}
          </p>
        )}
      </div>
    </div>
  )
}

export { IGRPMultiStepFormHeader, type IGRPMultiStepFormHeaderProps }
