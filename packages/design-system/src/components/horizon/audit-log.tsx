"use client"

import { useId, useState, type ReactNode } from "react"
import type { ColumnDef } from "./data-table/tanstack.js"

import { igrpFormatMessage, useIGRPi18n, useIGRPLocale, useIGRPTimeZone } from "../../i18n/index.js"
import { igrpDateTimeFormat } from "../../lib/intl.js"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../primitives/collapsible.js"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "../primitives/dialog.js"
import { IGRPAvatar } from "./avatar.js"
import { IGRPButton } from "./button.js"
import { cn } from "./cn.js"
import { IGRPDataTable } from "./data-table/index.js"
import type { IGRPDataTableAction } from "./data-table/types.js"
import { IGRPEmptyState, IGRPInlineError, IGRPLoadingState } from "./feedback-states.js"
import { IGRPStatusBadge } from "./status-badge.js"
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
  /** The audit page's «Resultado»: «Sucesso» / «Recusado». Absent reads «—». */
  result?: "success" | "denied"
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
  /** Replaces the default empty state (and the `onClearFilters` one). */
  empty?: ReactNode
  /**
   * The filters in force, «Últimos 7 dias · sem filtros». With it the `toolbar` sits in a panel,
   * closed by default, behind «Período e filtros».
   */
  filterSummary?: string
  /** No events with filters on: «Nenhum evento corresponde aos filtros» + «Limpar filtros». */
  onClearFilters?: () => void
  /** Shows «Ver mais», which calls `onLoadMore`. */
  hasMore?: boolean
  onLoadMore?: () => void
  /** Heading level of each day. Default 3. */
  level?: 2 | 3 | 4
  className?: string
}

/** «Ver alterações» on an audit page row: the reason and the before and after, in a dialog. */
function IGRPAuditChangesButton({ event }: { event: IGRPAuditEvent }) {
  const i18n = useIGRPi18n()
  return (
    <Dialog>
      <DialogTrigger asChild>
        <IGRPButton variant="ghost" size="icon-sm" iconName="History" aria-label={i18n.auditLog.showChanges} />
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} className="flex flex-col gap-4">
        <DialogTitle>{i18n.auditLog.changesTitle}</DialogTitle>
        {event.reason ? (
          <p className="text-sm text-muted-foreground">
            {igrpFormatMessage(i18n.auditLog.reason, { reason: event.reason })}
          </p>
        ) : null}
        <IGRPChangeDiff changes={event.changes ?? []} />
      </DialogContent>
    </Dialog>
  )
}

/** Canvas T18 · Auditoria: one row per event, a card each below `sm`. */
function IGRPAuditTable({ events, loading, empty }: { events: IGRPAuditEvent[]; loading: boolean; empty: ReactNode }) {
  const t = useIGRPi18n().auditLog
  const date: ColumnDef<IGRPAuditEvent> = {
    id: "at",
    header: t.columnDate,
    cell: ({ row }) => <IGRPTimestamp value={row.original.at} format="absolute" />,
  }
  // Ação is the card title on phones; Data, first on desktop, stays a field there.
  const action: ColumnDef<IGRPAuditEvent> = {
    accessorKey: "action",
    header: t.columnAction,
    meta: { mobileTitle: true },
  }
  const columns: ColumnDef<IGRPAuditEvent>[] = [
    date,
    action,
    { id: "actor", header: t.columnActor, cell: ({ row }) => row.original.actor.name },
    { id: "target", header: t.columnTarget, cell: ({ row }) => row.original.target ?? t.none },
    {
      id: "result",
      header: t.columnResult,
      meta: { mobileStatus: true },
      cell: ({ row }) =>
        row.original.result ? (
          <IGRPStatusBadge
            status={row.original.result}
            statusMap={{
              success: { tone: "success", label: t.resultSuccess },
              denied: { tone: "destructive", label: t.resultDenied },
            }}
          />
        ) : (
          t.none
        ),
    },
  ]
  const actions: IGRPDataTableAction<IGRPAuditEvent>[] = [
    {
      type: "custom",
      label: t.showChanges,
      // The dialog shows the reason too, so an event with only a reason still gets the action.
      hidden: (row) => !row.original.reason && (!row.original.changes || row.original.changes.length === 0),
      render: (row) => <IGRPAuditChangesButton event={row.original} />,
    },
  ]
  return (
    <IGRPDataTable
      columns={columns}
      data={events}
      getRowId={(event) => event.id}
      actions={actions}
      loading={loading}
      loadingLabel={t.loading}
      emptyState={empty}
      mobile="cards"
    />
  )
}

/**
 * Who did what, to what and when. `variant="entity"`: a read-only list of events grouped by
 * day, each with its avatar, its reason and, behind «Ver alterações», the before and after.
 * `variant="page"`: a table (cards on phones), the changes in a dialog.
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
  filterSummary,
  onClearFilters,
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
  const [filtersOpen, setFiltersOpen] = useState(false)
  const panelId = useId()

  const days: { label: string; events: IGRPAuditEvent[] }[] = []
  for (const event of events) {
    const label = dayFormat.format(new Date(event.at))
    const last = days.at(-1)
    if (last && last.label === label) last.events.push(event)
    else days.push({ label, events: [event] })
  }

  let emptyState: ReactNode = empty
  if (emptyState === undefined)
    emptyState = onClearFilters ? (
      <IGRPEmptyState
        kind="no-results"
        title={i18n.auditLog.noMatchTitle}
        description={i18n.auditLog.noMatchText}
        action={
          <IGRPButton variant="outline" onClick={onClearFilters}>
            {i18n.auditLog.clearFilters}
          </IGRPButton>
        }
      />
    ) : (
      <IGRPEmptyState title={i18n.auditLog.emptyTitle} description={i18n.auditLog.emptyDescription} />
    )

  let body: ReactNode
  if (error) body = <IGRPInlineError message={error} onRetry={onRetry} />
  else if (variant === "page") body = <IGRPAuditTable events={events} loading={loading} empty={emptyState} />
  else if (loading) body = <IGRPLoadingState label={i18n.auditLog.loading} variant="list" />
  else if (events.length === 0) body = emptyState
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
                    <time dateTime={date.toISOString()} className="text-xs text-muted-foreground tabular-nums">
                      {timeFormat.format(date)}
                    </time>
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

  const exportButton = onExport ? (
    <IGRPButton variant="outline" showIcon iconName="Download" onClick={onExport}>
      {i18n.auditLog.export}
    </IGRPButton>
  ) : null

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {filterSummary !== undefined ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
              <p className="text-sm text-muted-foreground">{filterSummary}</p>
              {toolbar ? (
                <IGRPButton
                  variant="outline"
                  size="sm"
                  showIcon
                  iconName={filtersOpen ? "X" : "SlidersHorizontal"}
                  aria-expanded={filtersOpen}
                  aria-controls={panelId}
                  onClick={() => setFiltersOpen(!filtersOpen)}
                >
                  {filtersOpen ? i18n.auditLog.filtersClose : i18n.auditLog.filtersOpen}
                </IGRPButton>
              ) : null}
            </div>
            {exportButton}
          </div>
          {/* Hidden, not unmounted, so the app's controls keep their state. */}
          <div id={panelId} hidden={!filtersOpen}>
            {toolbar}
          </div>
        </div>
      ) : toolbar || onExport ? (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">{toolbar}</div>
          {exportButton}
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
