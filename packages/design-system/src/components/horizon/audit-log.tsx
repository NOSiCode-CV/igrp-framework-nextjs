"use client"

import type { ReactNode } from "react"

import { igrpFormatMessage, useIGRPi18n, useIGRPLocale, useIGRPTimeZone } from "../../i18n/index.js"
import { igrpDateTimeFormat } from "../../lib/intl.js"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../primitives/collapsible.js"
import { IGRPAvatar } from "./avatar.js"
import { IGRPButton } from "./button.js"
import { cn } from "./cn.js"
import { IGRPEmptyState, IGRPInlineError, IGRPLoadingState } from "./feedback-states.js"
import { IGRPTimestamp } from "./timestamp.js"

/** Cabo Verde time, unless the `IGRPI18nProvider` names another zone (as `IGRPTimestamp`). */
const DEFAULT_TIME_ZONE = "Atlantic/Cape_Verde"

interface IGRPChange {
  /** The field's label: «Email», «Perfis». */
  field: string
  /** The old value; `null`, `undefined` or `""` reads «(vazio)». */
  before?: ReactNode | null
  /** The new value; `null`, `undefined` or `""` reads «(vazio)». */
  after?: ReactNode | null
}

interface IGRPChangeDiffProps {
  changes: IGRPChange[]
  className?: string
}

/**
 * Before and after of a change, one field per row: the old value struck, an arrow, the new
 * one. Colour is never the only sign: each value carries «antes» / «depois» for screen
 * readers, and the rows wrap into a compact list on narrow screens.
 */
function IGRPChangeDiff({ changes, className }: IGRPChangeDiffProps) {
  const i18n = useIGRPi18n()
  const show = (value: ReactNode | null | undefined) =>
    value === null || value === undefined || value === "" ? (
      <span className="italic">{i18n.auditLog.empty}</span>
    ) : (
      value
    )
  return (
    <dl className={cn("flex flex-col gap-2 text-sm", className)}>
      {changes.map((change, index) => (
        <div key={`${change.field}-${index}`} className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
          <dt className="shrink-0 font-medium text-foreground sm:w-40">{change.field}</dt>
          <dd className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <del className="break-words text-muted-foreground">
              <span className="sr-only">{i18n.auditLog.before}: </span>
              {show(change.before)}
            </del>
            <span aria-hidden="true" className="text-muted-foreground">
              {"→" /* igrp-i18n-ignore */}
            </span>
            <ins className="font-medium break-words text-foreground no-underline">
              <span className="sr-only">{i18n.auditLog.after}: </span>
              {show(change.after)}
            </ins>
          </dd>
        </div>
      ))}
    </dl>
  )
}

interface IGRPAuditEvent {
  id: string
  /** A `Date` or an ISO 8601 string. */
  at: Date | string
  /** Who did it. What the system does on its own is «Sistema», never blank. */
  actor: { name: string; initials?: string }
  /** What they did, already localised by the app: «alterou o perfil». */
  action: string
  /** On what or whom: «Ana Lopes». */
  target?: ReactNode
  /** Before and after, behind «Ver alterações». */
  changes?: IGRPChange[]
  /** The reason given (access changes). */
  reason?: string
}

interface IGRPAuditLogProps {
  /** Newest first; consecutive events of one day share a heading. */
  events: IGRPAuditEvent[]
  /**
   * `"entity"` (default): the «Histórico» tab of a detail page, time of day under each day.
   * `"page"`: the audit page, full date and time on every entry.
   */
  variant?: "entity" | "page"
  /**
   * The filters (`IGRPListToolbar`, `IGRPFacetFilter`, a date range). The app owns them and
   * keeps them in the URL; this component does no routing.
   */
  toolbar?: ReactNode
  /** Shows «Exportar». The app exports with its current filters. */
  onExport?: () => void
  loading?: boolean
  /** A failure message; replaces the list with `IGRPInlineError`. */
  error?: string
  onRetry?: () => void | Promise<unknown>
  /** Replaces the default empty state, e.g. «Nenhum registo com estes filtros» + «Limpar filtros». */
  empty?: ReactNode
  /** Shows «Ver mais», which calls `onLoadMore`. */
  hasMore?: boolean
  onLoadMore?: () => void
  /** Heading level of each day. Default 3. */
  level?: 2 | 3 | 4
  className?: string
}

/**
 * Who did what, to what and when: a read-only list of events grouped by day, each with
 * its avatar, its reason and, behind «Ver alterações», the before and after.
 */
function IGRPAuditLog({
  events,
  variant = "entity",
  toolbar,
  onExport,
  loading = false,
  error,
  onRetry,
  empty,
  hasMore = false,
  onLoadMore,
  level = 3,
  className,
}: IGRPAuditLogProps) {
  const i18n = useIGRPi18n()
  const locale = useIGRPLocale()
  const timeZone = useIGRPTimeZone() ?? DEFAULT_TIME_ZONE
  const dayFormat = igrpDateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone })
  const timeFormat = igrpDateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone })
  const Heading = `h${level}` as const

  const days: { label: string; events: IGRPAuditEvent[] }[] = []
  for (const event of events) {
    const label = dayFormat.format(new Date(event.at))
    const last = days.at(-1)
    if (last && last.label === label) last.events.push(event)
    else days.push({ label, events: [event] })
  }

  let body: ReactNode
  if (error) body = <IGRPInlineError message={error} onRetry={onRetry} />
  else if (loading) body = <IGRPLoadingState label={i18n.auditLog.loading} variant="list" />
  else if (events.length === 0)
    body = empty ?? <IGRPEmptyState title={i18n.auditLog.emptyTitle} description={i18n.auditLog.emptyDescription} />
  else
    body = days.map((day) => (
      <section key={day.label} className="flex flex-col gap-2">
        <Heading className="text-sm font-semibold text-foreground">{day.label}</Heading>
        <ul className="flex flex-col divide-y">
          {day.events.map((event) => {
            const date = new Date(event.at)
            return (
              <li key={event.id} className="flex gap-3 py-3 text-sm">
                <div aria-hidden="true" className="shrink-0">
                  <IGRPAvatar size="sm" fallback={event.actor.initials ?? event.actor.name} />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <p className="min-w-0">
                      <span className="font-medium text-foreground">{event.actor.name}</span>{" "}
                      <span className="text-muted-foreground">{event.action}</span>
                      {event.target ? (
                        <>
                          {" "}
                          <span className="text-foreground">{event.target}</span>
                        </>
                      ) : null}
                    </p>
                    {variant === "page" ? (
                      <IGRPTimestamp value={date} format="absolute" className="text-xs text-muted-foreground" />
                    ) : (
                      <time dateTime={date.toISOString()} className="text-xs text-muted-foreground tabular-nums">
                        {timeFormat.format(date)}
                      </time>
                    )}
                  </div>
                  {event.reason ? (
                    <p className="text-muted-foreground">
                      {igrpFormatMessage(i18n.auditLog.reason, { reason: event.reason })}
                    </p>
                  ) : null}
                  {event.changes && event.changes.length > 0 ? (
                    <Collapsible>
                      <CollapsibleTrigger asChild>
                        <IGRPButton variant="link" size="sm" className="self-start px-0">
                          {i18n.auditLog.showChanges}
                        </IGRPButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="pt-2">
                        <IGRPChangeDiff changes={event.changes} />
                      </CollapsibleContent>
                    </Collapsible>
                  ) : null}
                </div>
              </li>
            )
          })}
        </ul>
      </section>
    ))

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {toolbar || onExport ? (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">{toolbar}</div>
          {onExport ? (
            <IGRPButton variant="outline" showIcon iconName="Download" onClick={onExport}>
              {i18n.auditLog.export}
            </IGRPButton>
          ) : null}
        </div>
      ) : null}
      {body}
      {hasMore && onLoadMore && !loading && !error ? (
        <IGRPButton variant="outline" className="self-center" onClick={onLoadMore}>
          {i18n.auditLog.loadMore}
        </IGRPButton>
      ) : null}
    </div>
  )
}

export {
  IGRPAuditLog,
  type IGRPAuditLogProps,
  type IGRPAuditEvent,
  IGRPChangeDiff,
  type IGRPChangeDiffProps,
  type IGRPChange,
}
