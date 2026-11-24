"use client"

import { CheckIcon, TriangleAlertIcon } from "lucide-react"

import { cn } from "../cn.js"
import { igrpFormatMessage, useIGRPi18n, useIGRPLocale } from "../../../i18n/index.js"
import { igrpDateTimeFormat } from "../../../lib/intl.js"
import { calendarDays, formatDue, toDate } from "./timeline.js"

/** One phase of a plan with dates. */
interface IGRPMilestonePhase {
  id?: string
  label: string
  start: Date | string
  end: Date | string
  /** Tasks done in this phase. */
  done: number
  total: number
}

interface IGRPMilestoneStepperProps {
  /** Accessible name of the list; also the title of the vertical view. */
  label: string
  phases: IGRPMilestonePhase[]
  /** Decides the delay of the current phase. Default: today. */
  today?: Date | string
  /** `"auto"` (default): horizontal from 768 px with up to five phases, vertical otherwise. */
  orientation?: "auto" | "horizontal" | "vertical"
  className?: string
}

type PhaseState = "done" | "current" | "late" | "pending"

/** «20 Out», or «03 Nov 2026» with the year. */
function formatDay(date: Date, locale: string, withYear: boolean): string {
  const month = igrpDateTimeFormat(locale, { month: "short" }).format(date).replace(".", "")
  const day = `${String(date.getDate()).padStart(2, "0")} ${month.charAt(0).toLocaleUpperCase(locale)}${month.slice(1)}` // igrp-i18n-ignore
  return withYear ? `${day} ${date.getFullYear()}` : day // igrp-i18n-ignore
}

/** «20 Out – 02 Nov»; a single day is «03 Nov 2026». */
function formatRange(start: Date, end: Date, locale: string): string {
  if (calendarDays(start, end) === 0) return formatDay(start, locale, true)
  return `${formatDay(start, locale, false)} – ${formatDay(end, locale, false)}` // igrp-i18n-ignore
}

// Literal per mode so Tailwind sees every class; "auto" switches at md (768 px) in CSS, no hydration flash.
const LAYOUT = {
  vertical: { list: "flex-col", item: "flex-row pb-5 last:pb-0", line: "top-7 bottom-1 left-3 w-0.5 -translate-x-1/2" },
  horizontal: { list: "flex-row", item: "flex-1 flex-col pr-3", line: "top-3 left-7 h-0.5 w-[calc(100%-2rem)]" },
  auto: {
    list: "flex-col md:flex-row",
    item: "flex-row pb-5 last:pb-0 md:flex-1 md:flex-col md:pr-3 md:pb-0",
    line: "top-7 bottom-1 left-3 w-0.5 -translate-x-1/2 md:top-3 md:bottom-auto md:left-7 md:h-0.5 md:w-[calc(100%-2rem)] md:translate-x-0",
  },
}

/**
 * The phases of a plan with dates: each says its date range and how many tasks are done.
 * A check marks the done phases, the number the current one and the ones still to do.
 */
function IGRPMilestoneStepper({ label, phases, today, orientation = "auto", className }: IGRPMilestoneStepperProps) {
  const i18n = useIGRPi18n()
  const locale = useIGRPLocale()
  const strings = i18n.milestoneStepper
  const now = today === undefined ? new Date() : toDate(today)
  const mode = orientation === "auto" && phases.length > 5 ? "vertical" : orientation
  const layout = LAYOUT[mode]
  const currentIndex = phases.findIndex((p) => p.done < p.total)
  const filledUpTo = currentIndex === -1 ? phases.length - 1 : currentIndex
  const doneTasks = phases.reduce((sum, p) => sum + p.done, 0)
  const allTasks = phases.reduce((sum, p) => sum + p.total, 0)

  const stateLabel: Record<PhaseState, string> = {
    done: strings.stateDone,
    current: strings.stateCurrent,
    late: strings.stateLate,
    pending: strings.statePending,
  }

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {mode !== "horizontal" && (
        <div className={cn("flex flex-col gap-0.5", mode === "auto" && "md:hidden")}>
          <p className="text-sm font-semibold text-foreground">{label}</p>
          <p className="text-xs text-muted-foreground">
            {igrpFormatMessage(strings.summary, {
              current: currentIndex === -1 ? phases.length : currentIndex + 1,
              total: phases.length,
              done: doneTasks,
              all: allTasks,
            })}
          </p>
        </div>
      )}
      <ol aria-label={label} data-orientation={mode} className={cn("flex", layout.list)}>
        {phases.map((phase, index) => {
          const end = toDate(phase.end)
          const lateDays = calendarDays(end, now)
          const state: PhaseState =
            index < currentIndex || currentIndex === -1
              ? "done"
              : index > currentIndex
                ? "pending"
                : lateDays > 0
                  ? "late"
                  : "current"
          const isCurrent = state === "current" || state === "late"

          return (
            <li
              key={phase.id ?? index}
              aria-current={isCurrent ? "step" : undefined}
              className={cn("relative flex gap-3", layout.item)}
            >
              {index < phases.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn("absolute", layout.line, index < filledUpTo ? "bg-success" : "bg-border")}
                />
              )}
              <span
                aria-hidden="true"
                className={cn(
                  "relative flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium",
                  state === "done" && "bg-success text-success-foreground",
                  state === "current" &&
                    "border border-control-checked-border bg-control-checked text-control-checked-foreground ring-4 ring-control-checked/20",
                  state === "late" && "bg-warning text-warning-foreground",
                  state === "pending" && "border border-border bg-background text-muted-foreground"
                )}
              >
                {state === "done" && <CheckIcon className="size-3.5 stroke-[2.5]" />}
                {state === "late" && <TriangleAlertIcon className="size-3.5" />}
                {(state === "current" || state === "pending") && index + 1}
              </span>
              <span className="flex min-w-0 flex-col gap-1">
                <span
                  className={cn(
                    "text-sm",
                    state === "pending" ? "text-muted-foreground" : "font-medium text-foreground"
                  )}
                >
                  {phase.label}
                  <span className="sr-only"> ({stateLabel[state]})</span>
                </span>
                <span className="text-xs text-muted-foreground">
                  {state === "late" ? (
                    <span className="font-medium text-warning">{formatDue(end, now, i18n.dueIndicator)}</span>
                  ) : (
                    formatRange(toDate(phase.start), end, locale)
                  )}
                  <span aria-hidden="true">
                    {" "}
                    · {igrpFormatMessage(strings.tasks, { done: phase.done, total: phase.total })}
                  </span>
                  <span className="sr-only">
                    , {igrpFormatMessage(strings.tasksSr, { done: phase.done, total: phase.total })}
                  </span>
                </span>
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export { IGRPMilestoneStepper, type IGRPMilestoneStepperProps, type IGRPMilestonePhase }
