"use client"

import { useId, useState } from "react"

import { cn } from "../cn.js"
import { igrpFormatMessage, useIGRPi18n } from "../../../i18n/index.js"
import { Avatar, AvatarFallback } from "../../primitives/avatar.js"
import { IGRPButton } from "../button.js"
import { IGRPButtonLink } from "../button-link.js"
import { IGRPCard } from "../card.js"
import { IGRPStatusBadge, type IGRPStatusTone } from "../status-badge.js"
import { IGRPDueIndicator, igrpDueStatus } from "./due-indicator.js"

// Canvas «Horizon DS v3 — Onda 5», board «Tarefas de processo»: state + deadline, the task, who has it + the one action.

/** A user task of a process instance, as the work list shows it. */
type IGRPTaskCardTask = {
  id: string
  /** The task's name, from the BPMN. */
  name: string
  /** The process it belongs to: «Pedido de acesso». */
  processLabel: string
  /** The process instance's reference: «PA-2026-0142». */
  reference?: string
  due?: Date | string
  completedAt?: Date | string
  state: "unassigned" | "mine" | "other" | "suspended" | "done"
  /** The group that can claim it, while unassigned. */
  candidateGroup?: string
  assignee?: { name: string; initials?: string }
  /** Why the process is suspended. */
  suspendedReason?: string
  /** What came out of a done task: «Deferida por Rui Tavares». */
  outcome?: string
}

/**
 * Props for the IGRPTaskCard component.
 * @see IGRPTaskCard
 */
type IGRPTaskCardProps = {
  task: IGRPTaskCardTask
  /** Claims an unassigned task. While the promise is pending the button reads «A atribuir…». */
  onClaim?: () => void | Promise<void>
  /** The card's action, when there is no `href`. */
  onOpen?: () => void
  /** Makes the card's action a link. */
  href?: string
  /** "Today", for the deadline. Default: the current time. */
  now?: Date
  className?: string
}
const initialsOf = (name: string) => {
  const words = name.trim().split(/\s+/)
  const first = words[0] ?? ""
  const last = words.length > 1 ? (words[words.length - 1] ?? "") : ""
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase()
}

/**
 * One process task in a work list: its state and deadline, its name and process, who has it and the one action
 * that fits — «Atribuir a mim», «Abrir tarefa», «Ver tarefa» or «Ver processo».
 */
function IGRPTaskCard({ task, onClaim, onOpen, href, now, className }: IGRPTaskCardProps) {
  const t = useIGRPi18n().taskCard
  const titleId = useId()
  const [claiming, setClaiming] = useState(false)

  const current = now ?? new Date()
  const overdue =
    task.state === "mine" &&
    igrpDueStatus({ due: task.due, completedAt: task.completedAt, now: current }).kind === "overdue"
  const chip: { tone: IGRPStatusTone; label: string } = overdue
    ? { tone: "destructive", label: t.overdue }
    : {
        unassigned: { tone: "info" as const, label: t.unassigned },
        mine: { tone: "info" as const, label: t.mine },
        other: { tone: "neutral" as const, label: t.other },
        suspended: { tone: "warning" as const, label: t.suspended },
        done: { tone: "success" as const, label: t.done },
      }[task.state]

  const claim = () => {
    if (!onClaim || claiming) return
    setClaiming(true)
    Promise.resolve()
      .then(onClaim)
      .then(
        () => setClaiming(false),
        (error: unknown) => {
          setClaiming(false)
          if (typeof globalThis.reportError === "function") globalThis.reportError(error)
        }
      )
  }

  const action = (label: string, variant: "default" | "secondary" | "outline") =>
    href ? (
      <IGRPButtonLink href={href} label={label} variant={variant} size="sm" />
    ) : (
      <IGRPButton variant={variant} size="sm" onClick={onOpen}>
        {label}
      </IGRPButton>
    )

  const avatar = task.assignee && (
    <Avatar className={cn("size-7 shrink-0")} aria-hidden="true">
      <AvatarFallback className={cn("text-xs font-medium")}>
        {task.assignee.initials ?? initialsOf(task.assignee.name)}
      </AvatarFallback>
    </Avatar>
  )

  let who: React.ReactNode
  let button: React.ReactNode
  if (task.state === "unassigned") {
    who = task.candidateGroup && igrpFormatMessage(t.group, { name: task.candidateGroup })
    button = (
      <IGRPButton size="sm" loading={claiming} loadingText={t.claiming} onClick={claim}>
        {t.claim}
      </IGRPButton>
    )
  } else if (task.state === "mine") {
    who = (
      <>
        {avatar}
        {t.assignedToYou}
      </>
    )
    button = action(t.open, "default")
  } else if (task.state === "other") {
    who = (
      <>
        {avatar}
        {task.assignee && igrpFormatMessage(t.handledBy, { name: task.assignee.name })}
      </>
    )
    button = action(t.view, "secondary")
  } else if (task.state === "suspended") {
    who = task.suspendedReason
    button = action(t.viewProcess, "outline")
  } else {
    who = (
      <>
        {avatar}
        {task.outcome}
      </>
    )
    button = action(t.viewProcess, "outline")
  }

  return (
    <IGRPCard role="article" aria-labelledby={titleId} className={cn("gap-3 px-4", className)}>
      <div className={cn("flex flex-wrap items-center justify-between gap-2")}>
        <IGRPStatusBadge status={task.state} statusMap={{ [task.state]: chip }} />
        <IGRPDueIndicator
          due={task.due}
          paused={task.state === "suspended"}
          completedAt={task.state === "done" ? task.completedAt : undefined}
          now={current}
        />
      </div>
      <div className={cn("flex flex-col gap-0.5")}>
        <h3 id={titleId} className={cn("text-base font-semibold text-pretty")}>
          {task.name}
        </h3>
        <p className={cn("text-sm text-muted-foreground")}>
          {task.reference ? `${task.processLabel} ${task.reference}` : task.processLabel}
        </p>
      </div>
      <div className={cn("flex flex-wrap items-center justify-between gap-2")}>
        <span className={cn("flex min-w-0 items-center gap-2 text-sm text-muted-foreground")}>{who}</span>
        {button}
      </div>
    </IGRPCard>
  )
}

export { IGRPTaskCard, type IGRPTaskCardProps, type IGRPTaskCardTask }
