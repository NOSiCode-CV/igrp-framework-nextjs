"use client"

import { cn } from "../cn.js"
import { igrpFormatMessage, useIGRPi18n, useIGRPLocale } from "../../../i18n/index.js"
import { parseLocalDate } from "../../../lib/utilities.js"
import type { IGRPColorVariants } from "../../../lib/colors.js"
import { IGRPBadge } from "../badge.js"

// Canvas «Horizon DS v3 — Onda 5», board «Tarefas de processo»: the deadline is always said in words, never by colour alone.

type IGRPDueStatus =
  | { kind: "none" }
  | { kind: "paused" }
  | { kind: "done"; date: Date }
  | { kind: "left" | "today" | "overdue"; days: number }

/** A date-only ISO string ("2026-11-24") is a local date; anything else goes through `Date`. */
function toDate(value: Date | string): Date {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? parseLocalDate(value) : new Date(value)
}

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

/**
 * Where a deadline stands, in calendar days of local time. Completed beats paused, which beats no deadline.
 * An unreadable date counts as no deadline.
 */
function igrpDueStatus({
  due,
  paused,
  completedAt,
  now,
}: {
  due?: Date | string
  paused?: boolean
  completedAt?: Date | string
  now: Date
}): IGRPDueStatus {
  const done = completedAt === undefined ? undefined : toDate(completedAt)
  if (done && !Number.isNaN(done.getTime())) return { kind: "done", date: done }
  if (paused) return { kind: "paused" }
  const date = due === undefined ? undefined : toDate(due)
  if (!date || Number.isNaN(date.getTime())) return { kind: "none" }
  // Rounded: a day across a daylight-saving change is 23 or 25 hours long.
  const days = Math.round((startOfDay(date).getTime() - startOfDay(now).getTime()) / 86_400_000)
  if (days > 0) return { kind: "left", days }
  if (days === 0) return { kind: "today", days: 0 }
  return { kind: "overdue", days: -days }
}

type IGRPDueTone = "neutral" | "warning" | "destructive" | "muted" | "success"

const TONE: Record<IGRPDueTone, { color: IGRPColorVariants; className?: string }> = {
  neutral: { color: "secondary", className: "text-foreground" },
  muted: { color: "secondary" },
  warning: { color: "warning" },
  destructive: { color: "destructive" },
  success: { color: "success" },
}

/**
 * Props for the IGRPDueIndicator component.
 * @see IGRPDueIndicator
 */
type IGRPDueIndicatorProps = {
  /** The deadline. A date-only ISO string is read as a local date. */
  due?: Date | string
  /** The process is suspended: the clock stops and the chip says so. */
  paused?: boolean
  /** The task is done: the chip shows the date, in dd/MM. */
  completedAt?: Date | string
  /** "Today", for the day count. Default: the current time. */
  now?: Date
  className?: string
}

/**
 * A small chip with a task's deadline in words: «Faltam 3 dias», «Vence hoje», «Atrasada 2 dias», «Sem prazo»,
 * «Prazo parado» or «Concluída a 08/11». The tone backs the text up; it never carries the meaning alone.
 */
function IGRPDueIndicator({ due, paused, completedAt, now, className }: IGRPDueIndicatorProps) {
  const t = useIGRPi18n().dueIndicator
  const locale = useIGRPLocale()
  const status = igrpDueStatus({ due, paused, completedAt, now: now ?? new Date() })

  let tone: IGRPDueTone = "neutral"
  let icon = "Clock"
  let text: string
  if (status.kind === "done") {
    tone = "success"
    icon = "CircleCheck"
    const date = new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit" }).format(status.date)
    text = igrpFormatMessage(t.doneOn, { date })
  } else if (status.kind === "paused") {
    tone = "muted"
    icon = "Pause"
    text = t.paused
  } else if (status.kind === "none") {
    tone = "muted"
    icon = "CalendarOff"
    text = t.none
  } else if (status.kind === "today") {
    tone = "warning"
    icon = "Hourglass"
    text = t.today
  } else if (status.kind === "overdue") {
    tone = "destructive"
    icon = "TriangleAlert"
    text = status.days === 1 ? t.overdueDay : igrpFormatMessage(t.overdueDays, { count: status.days })
  } else {
    text = status.days === 1 ? t.dayLeft : igrpFormatMessage(t.daysLeft, { count: status.days })
  }

  return (
    <IGRPBadge
      variant="soft"
      color={TONE[tone].color}
      showIcon
      iconName={icon}
      data-tone={tone}
      className={cn("font-medium", TONE[tone].className, className)}
    >
      {text}
    </IGRPBadge>
  )
}

export { IGRPDueIndicator, igrpDueStatus, type IGRPDueIndicatorProps, type IGRPDueStatus }
