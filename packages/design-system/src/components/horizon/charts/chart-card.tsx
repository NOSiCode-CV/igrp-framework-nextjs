"use client"

import type * as React from "react"
import { useEffect, useMemo, useRef, useState } from "react"

import { igrpFormatMessage, useIGRPi18n, useIGRPLocale } from "../../../i18n/index.js"
import { igrpNumberFormat } from "../../../lib/intl.js"
import { TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../../primitives/table.js"
import { IGRPCard, IGRPCardContent, IGRPCardDescription, IGRPCardHeader } from "../card.js"
import { cn } from "../cn.js"
import { IGRPEmptyState, IGRPInlineError, IGRPLoadingState } from "../feedback-states.js"
import { IGRPSegmentedControl } from "../segmented-control.js"

// Canvas «Gráficos · paleta e alternativa textual»: title, description, «Gráfico | Tabela» and the four states.

/** The chart's data as a table: the textual alternative screen readers hear in place of the SVG. */
type IGRPChartCardTable = {
  /** Column headers after «Série» (e.g. the days). */
  columns: string[]
  /** One row per series; `null` shows «—». */
  rows: { label: string; values: (number | null)[] }[]
  /** Adds a «Total» column with the sum of each row. */
  total?: boolean
}

type IGRPChartCardProps = {
  title: string
  description?: string
  /** Default "ready". The view toggle shows only when ready. */
  status?: "ready" | "loading" | "empty" | "error"
  /** Empty state: say why there is no data and what to do. */
  empty?: { title?: string; description?: string; action?: React.ReactNode }
  /** Error state: what failed, and a retry. */
  error?: { message?: string; onRetry?: () => void | Promise<void> }
  /** Required: the textual alternative to the chart. */
  table: IGRPChartCardTable
  defaultView?: "chart" | "table"
  /** Heading level of the title. Default 3. */
  headingLevel?: 2 | 3
  className?: string
  /** The chart (IGRPBarChart, IGRPLineChart…). Hidden from screen readers. */
  children: React.ReactNode
}

function ChartCardTable({ table, title, hidden }: { table: IGRPChartCardTable; title: string; hidden: boolean }) {
  const i18n = useIGRPi18n()
  const locale = useIGRPLocale()
  const number = useMemo(() => igrpNumberFormat(locale), [locale])
  const format = (value: number | null) => (value === null ? "—" : number.format(value))
  const numeric = "text-right tabular-nums"
  return (
    // Hidden copy: no scroll box (axe flags a scrollable region without focus). Visible: a named,
    // focusable region, so the wide table scrolls with the keyboard.
    <div
      className={cn(hidden ? "sr-only" : "relative w-full overflow-x-auto rounded-control focus-visible:focus-ring")}
      {...(!hidden && { role: "region", "aria-label": title, tabIndex: 0 })}
    >
      <table data-slot="table" className="w-full caption-bottom text-sm">
        <TableCaption className="sr-only">{title}</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">{i18n.chartCard.series}</TableHead>
            {table.columns.map((column) => (
              <TableHead key={column} scope="col" className={numeric}>
                {column}
              </TableHead>
            ))}
            {table.total && (
              <TableHead scope="col" className={numeric}>
                {i18n.chartCard.total}
              </TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {table.rows.map((row, rowIndex) => (
            <TableRow key={`${row.label}-${rowIndex}`}>
              <TableHead scope="row" className="font-normal">
                {row.label}
              </TableHead>
              {row.values.map((value, i) => (
                <TableCell key={i} className={numeric}>
                  {format(value)}
                </TableCell>
              ))}
              {table.total && (
                <TableCell className={cn(numeric, "font-semibold")}>
                  {format(row.values.reduce<number>((sum, v) => sum + (v ?? 0), 0))}
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </table>
    </div>
  )
}

/** Wraps a chart with its title, description, the «Gráfico | Tabela» toggle, the table view and the states. */
/**
 * The canvas wants the SVG hidden (screen readers hear the table) and the bars reachable by keyboard.
 * A focusable element cannot be aria-hidden (WCAG 4.1.2), and recharts' SVG is focusable
 * (`role="application"`, `tabindex=0`). So the SVG becomes an image named after the table: the
 * keyboard still reaches it and its arrow keys, and a screen reader hears one line, then the table.
 * recharts sets its attributes again on its own renders, so an observer puts them back.
 */
function ChartImage({ label, children }: { label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const apply = () => {
      for (const svg of root.querySelectorAll<SVGElement>('svg[role="application"], svg.recharts-surface')) {
        if (svg.getAttribute("role") !== "img") svg.setAttribute("role", "img")
        if (svg.getAttribute("aria-label") !== label) svg.setAttribute("aria-label", label)
      }
    }
    apply()
    const observer = new MutationObserver(apply)
    observer.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["role", "aria-label"],
    })
    return () => observer.disconnect()
  }, [label])
  return <div ref={ref}>{children}</div>
}

function IGRPChartCard({
  title,
  description,
  status = "ready",
  empty,
  error,
  table,
  defaultView = "chart",
  headingLevel = 3,
  className,
  children,
}: IGRPChartCardProps) {
  const i18n = useIGRPi18n()
  const [view, setView] = useState(defaultView)
  const Heading = `h${headingLevel}` as const

  return (
    <IGRPCard className={className}>
      <IGRPCardHeader className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <Heading className="font-heading text-[15px] leading-normal font-bold">{title}</Heading>
          {description && <IGRPCardDescription>{description}</IGRPCardDescription>}
        </div>
        {status === "ready" && (
          <IGRPSegmentedControl
            label={i18n.chartCard.view}
            size="sm"
            value={view}
            onValueChange={(next) => setView(next as "chart" | "table")}
            options={[
              { value: "chart", label: i18n.chartCard.chart },
              { value: "table", label: i18n.chartCard.table },
            ]}
          />
        )}
      </IGRPCardHeader>
      <IGRPCardContent>
        {status === "loading" && <IGRPLoadingState label={i18n.chartCard.loading} variant="cards" rows={1} />}
        {status === "empty" && (
          <IGRPEmptyState
            title={empty?.title ?? i18n.chartCard.emptyTitle}
            description={empty?.description}
            action={empty?.action}
            level={headingLevel === 2 ? 3 : 4}
          />
        )}
        {status === "error" && (
          <IGRPInlineError
            title={i18n.chartCard.errorTitle}
            message={error?.message ?? i18n.chartCard.errorMessage}
            onRetry={error?.onRetry}
            retryLabel={i18n.chartCard.retry}
          />
        )}
        {status === "ready" && view === "chart" && (
          <ChartImage label={igrpFormatMessage(i18n.chartCard.chartLabel, { title })}>{children}</ChartImage>
        )}
        {status === "ready" && <ChartCardTable table={table} title={title} hidden={view === "chart"} />}
      </IGRPCardContent>
    </IGRPCard>
  )
}

export { IGRPChartCard, type IGRPChartCardProps, type IGRPChartCardTable }
