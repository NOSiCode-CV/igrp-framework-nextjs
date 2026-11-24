"use client"

import { CheckIcon } from "lucide-react"

import { cn } from "../cn.js"
import { igrpFormatMessage, useIGRPi18n, useIGRPLocale, useIGRPTimeZone } from "../../../i18n/index.js"
import type { IGRPI18nStrings } from "../../../i18n/strings.js"
import { igrpDateTimeFormat } from "../../../lib/intl.js"
import { parseLocalDate } from "../../../lib/utilities.js"

const DEFAULT_TIME_ZONE = "Atlantic/Cape_Verde"
const DAY = 86_400_000

/** One step of a BPMN process instance. */
interface IGRPProcessTimelineStep {
  id: string
  label: string
  state: "completed" | "current" | "pending"
  /** Who decided (completed) or who has the task (current). */
  actor?: string
  /** When it was decided, or since when it is current. */
  at?: Date | string
  /** Shown instead of `actor` on a completed step: «Deferida por Rui Tavares». */
  outcome?: string
  /** Due date of the current step. */
  due?: Date | string
  /** Shown on a pending step: «Automática, depois da aprovação». */
  detail?: string
}

interface IGRPProcessTimelineProps {
  steps: IGRPProcessTimelineStep[]
  orientation?: "vertical" | "horizontal"
  /** Accessible name of the list. Default: «Etapas do processo». */
  label?: string
  /** «Now», for the relative times and the due. Default: the current time. */
  now?: Date
  className?: string
}

/** @internal ISO date-only strings are local dates; anything else goes through `Date`. */
export function toDate(value: Date | string): Date {
  if (value instanceof Date) return value
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? parseLocalDate(value) : new Date(value)
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()

/** @internal Whole calendar days from `from` to `to`. */
export function calendarDays(from: Date, to: Date): number {
  return Math.round((startOfDay(to) - startOfDay(from)) / DAY)
}

/** «05/11, 09h12» in Portuguese; the locale's own short form elsewhere. */
function formatDecidedAt(date: Date, locale: string, timeZone: string): string {
  const format = igrpDateTimeFormat(locale, {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  })
  if (!/^pt\b/i.test(locale)) return format.format(date)
  const part = (type: string) => format.formatToParts(date).find((p) => p.type === type)?.value
  return `${part("day")}/${part("month")}, ${part("hour")}h${part("minute")}` // igrp-i18n-ignore
}

const relativeFormats = new Map<string, Intl.RelativeTimeFormat>()

/** «há 2 dias», «há 3 horas», «há 5 minutos». */
function formatSince(date: Date, now: Date, locale: string): string {
  const minutes = Math.floor((now.getTime() - date.getTime()) / 60_000)
  let format = relativeFormats.get(locale)
  if (!format) {
    // numeric "always": "auto" says «anteontem» where the canvas says «há 2 dias».
    format = new Intl.RelativeTimeFormat(locale, { numeric: "always" })
    relativeFormats.set(locale, format)
  }
  if (minutes >= 1440) return format.format(-Math.floor(minutes / 1440), "day")
  if (minutes >= 60) return format.format(-Math.floor(minutes / 60), "hour")
  return format.format(-Math.max(minutes, 0), "minute")
}

/** @internal «Vence hoje», «Faltam 3 dias», «Atrasada 2 dias». */
export function formatDue(due: Date, now: Date, strings: IGRPI18nStrings["dueIndicator"]): string {
  const days = calendarDays(now, due)
  if (days === 0) return strings.today
  if (days === 1) return strings.dayLeft
  if (days === -1) return strings.overdueDay
  if (days > 0) return igrpFormatMessage(strings.daysLeft, { count: days })
  return igrpFormatMessage(strings.overdueDays, { count: -days })
}

const lowerFirst = (text: string, locale: string) => text.charAt(0).toLocaleLowerCase(locale) + text.slice(1)

/**
 * The steps of a BPMN process instance: who decided and when on the completed ones, who has
 * the current one and since when, and the next ones without detail.
 */
function IGRPProcessTimeline({ steps, orientation = "vertical", label, now, className }: IGRPProcessTimelineProps) {
  const i18n = useIGRPi18n()
  const locale = useIGRPLocale()
  const timeZone = useIGRPTimeZone() ?? DEFAULT_TIME_ZONE
  const clock = now ?? new Date()
  const horizontal = orientation === "horizontal"
  const currentIndex = steps.findIndex((s) => s.state === "current")
  const filledUpTo = currentIndex === -1 ? steps.filter((s) => s.state === "completed").length - 1 : currentIndex

  return (
    <ol
      aria-label={label ?? i18n.processTimeline.label}
      data-orientation={orientation}
      className={cn("flex", horizontal ? "flex-row" : "flex-col", className)}
    >
      {steps.map((step, index) => {
        const completed = step.state === "completed"
        const current = step.state === "current"
        const isLast = index === steps.length - 1
        const meta: string[] = []
        if (completed) {
          const who = step.outcome ?? step.actor
          if (who) meta.push(who)
          if (step.at) meta.push(formatDecidedAt(toDate(step.at), locale, timeZone))
        } else if (current) {
          if (step.actor) {
            const since = step.at ? formatSince(toDate(step.at), clock, locale) : ""
            meta.push(igrpFormatMessage(i18n.processTimeline.currentWith, { name: step.actor, since }).trim())
          }
          if (step.due) meta.push(lowerFirst(formatDue(toDate(step.due), clock, i18n.dueIndicator), locale))
        } else if (step.detail) {
          meta.push(step.detail)
        }

        return (
          <li
            key={step.id}
            aria-current={current ? "step" : undefined}
            className={cn("relative flex gap-3", horizontal ? "flex-1 flex-col pr-3" : "pb-5 last:pb-0")}
          >
            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute",
                  horizontal
                    ? "top-3 left-7 h-0.5 w-[calc(100%-2rem)]"
                    : "top-7 bottom-1 left-3 w-0.5 -translate-x-1/2",
                  index < filledUpTo ? "bg-success" : "bg-border"
                )}
              />
            )}
            <span
              aria-hidden="true"
              className={cn(
                "relative flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium",
                completed && "bg-success text-success-foreground",
                current &&
                  "border border-control-checked-border bg-control-checked text-control-checked-foreground ring-4 ring-control-checked/20",
                !completed && !current && "border border-border bg-background text-muted-foreground"
              )}
            >
              {completed ? <CheckIcon className="size-3.5 stroke-[2.5]" /> : index + 1}
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span
                className={cn(
                  "text-sm",
                  step.state === "pending" ? "text-muted-foreground" : "font-medium text-foreground"
                )}
              >
                {step.label}
                {(completed || current) && (
                  <span className="sr-only">
                    , {completed ? i18n.processTimeline.completed : i18n.processTimeline.current}
                  </span>
                )}
              </span>
              {meta.length > 0 && <span className="text-xs text-muted-foreground">{meta.join(" · ")}</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export { IGRPProcessTimeline, type IGRPProcessTimelineProps, type IGRPProcessTimelineStep }
