"use client"

import { useEffect, useRef } from "react"

import { cn } from "../cn.js"
import { useIGRPMultiStepForm } from "./context.js"

interface IGRPMultiStepFormStepsProps extends React.ComponentProps<"div"> {
  /** Slide the step in when it changes (motion-safe only). Default true. */
  animate?: boolean
  /** Show the step's title (an h2) above its content. Default false: the h2 is sr-only but still takes focus. */
  showTitle?: boolean
}

/** Renders the current step's title and component. Focus moves to the title when the step changes. */
function IGRPMultiStepFormSteps({
  animate = true,
  showTitle = false,
  className,
  ...props
}: IGRPMultiStepFormStepsProps) {
  const { currentStepData } = useIGRPMultiStepForm()
  const key = currentStepData?.key
  const titleRef = useRef<HTMLHeadingElement>(null)
  const prevKey = useRef(key)
  useEffect(() => {
    // Not on first mount: only a step change moves focus.
    if (prevKey.current !== key) titleRef.current?.focus()
    prevKey.current = key
  }, [key])
  if (!currentStepData) return null
  return (
    <div
      {...props}
      // The key restarts the entry animation on every step change. There is no exit animation.
      key={currentStepData.key}
      data-slot="multi-step-form-steps"
      className={cn(
        "w-full max-w-full min-w-0",
        animate && "motion-safe:animate-[igrp-step-in_var(--duration-slow)_var(--ease-standard)_both]",
        className
      )}
    >
      <h2
        ref={titleRef}
        tabIndex={-1}
        data-slot="multi-step-form-step-title"
        className={cn(showTitle ? "mb-4 text-lg font-semibold outline-none" : "sr-only")}
      >
        {currentStepData.title}
      </h2>
      {currentStepData.component}
    </div>
  )
}

export { IGRPMultiStepFormSteps, type IGRPMultiStepFormStepsProps }
