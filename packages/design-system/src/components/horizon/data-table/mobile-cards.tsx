"use client"
// `table` keeps its identity across renders, so compiler memoization would freeze these cards.
"use no memo"

import { useRef, useSyncExternalStore, type ReactElement, type ReactNode } from "react"
import { flexRender } from "@tanstack/react-table"
import type { Row, Table, RowData } from "./tanstack.js"
import { useVirtualizer } from "@tanstack/react-virtual"

import { cn } from "../cn.js"
import { isFromControl } from "./table-rows.js"

// Tailwind's `sm`.
const WIDE_QUERY = "(min-width: 40rem)"

function subscribeWide(onChange: () => void) {
  const mql = window.matchMedia(WIDE_QUERY)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

/**
 * `sm` and up (the table) or below (the cards). `null` on the server and while hydrating, so
 * both render and CSS picks; after that only the one that shows renders.
 */
function useIGRPDataTableWide(): boolean | null {
  return useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(WIDE_QUERY).matches,
    () => null
  )
}

interface IGRPDataTableCardsProps<TData extends RowData> {
  table: Table<TData>
  /** The card title (default: the first visible data column). */
  rowTitle?: (row: TData) => ReactNode
  onRowClick?: (row: TData) => void
  emptyState?: ReactNode
  notFoundLabel: string
  /** Render only the cards in view, in a box of this height (the table's `virtualize`). */
  virtual?: { maxHeight: number; estimateHeight?: number }
}

/**
 * `mobile="cards"`: each row as a card, below `sm` only (see `useIGRPDataTableWide`). Corners: the `select`
 * column and the row actions. Under the title: `meta.mobileStatus` columns. Then the other
 * visible columns as «label: value».
 */
function IGRPDataTableCards<TData extends RowData>({
  table,
  rowTitle,
  onRowClick,
  emptyState,
  notFoundLabel,
  virtual,
}: IGRPDataTableCardsProps<TData>): ReactElement {
  const rows = table.getRowModel().rows
  const scrollRef = useRef<HTMLDivElement>(null)
  const virtualizer = useVirtualizer({
    count: virtual ? rows.length : 0,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => virtual?.estimateHeight ?? 120,
    gap: 8,
    overscan: 4,
    // Cards to render before the box is measured (server render, first paint).
    initialRect: { width: 0, height: virtual?.maxHeight ?? 0 },
  })

  if (!rows.length) {
    return (
      <div className="rounded-inner border bg-card sm:hidden">
        {emptyState ?? <p className="p-6 text-center font-semibold">{notFoundLabel}</p>}
      </div>
    )
  }

  const renderCard = (row: Row<TData>, measured?: { index: number }) => {
    const cells = row.getVisibleCells()
    // "__igrp_select__" is the column the `selection` prop adds; it also carries `isActionsColumn` for its sizing.
    const select = cells.find((cell) => cell.column.id === "select" || cell.column.id === "__igrp_select__")
    const actions = cells.find((cell) => cell !== select && cell.column.columnDef.meta?.isActionsColumn)
    const status = cells.filter((cell) => cell.column.columnDef.meta?.mobileStatus)
    const rest = cells.filter((cell) => cell !== select && cell !== actions && !status.includes(cell))
    // The title is the `meta.mobileTitle` column, else the first one; every other column stays a field.
    const titleCell = rest.find((cell) => cell.column.columnDef.meta?.mobileTitle) ?? rest[0]
    const fields = rest.filter((cell) => cell !== titleCell)
    const render = (cell: (typeof cells)[number]) => flexRender(cell.column.columnDef.cell, cell.getContext())

    return (
      <li
        key={row.id}
        {...(measured && { ref: virtualizer.measureElement, "data-index": measured.index })}
        data-state={row.getIsSelected() ? "selected" : undefined}
        className={cn(
          "rounded-inner border bg-card p-3 data-[state=selected]:bg-accent data-[state=selected]:shadow-[inset_2px_0_0_var(--active-bar)]",
          onRowClick && "cursor-pointer focus-visible:focus-ring"
        )}
        {...(onRowClick && {
          tabIndex: 0,
          onClick: (event: React.MouseEvent<HTMLLIElement>) => {
            if (!isFromControl(event)) onRowClick(row.original)
          },
          onKeyDown: (event: React.KeyboardEvent<HTMLLIElement>) => {
            if (event.target !== event.currentTarget || (event.key !== "Enter" && event.key !== " ")) return
            event.preventDefault()
            onRowClick(row.original)
          },
        })}
      >
        <div className="flex items-start gap-3">
          {select && <div className="flex h-6 items-center">{render(select)}</div>}
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p data-slot="data-table-card-title" className="truncate font-semibold">
              {rowTitle ? rowTitle(row.original) : titleCell && render(titleCell)}
            </p>
            {status.map((cell) => (
              <div key={cell.id}>{render(cell)}</div>
            ))}
          </div>
          {actions && <div className="-my-1 shrink-0">{render(actions)}</div>}
        </div>
        {fields.length > 0 && (
          <div className="mt-2 flex flex-col gap-1 text-sm">
            {fields.map((cell) => {
              const meta = cell.column.columnDef.meta
              const header = cell.column.columnDef.header
              const label = meta?.mobileLabel ?? (typeof header === "string" ? header : undefined)
              return (
                <div key={cell.id} className="flex min-w-0 gap-1.5">
                  {label && <span className="shrink-0 text-muted-foreground after:content-[':']">{label}</span>}
                  <span className={cn("min-w-0 truncate", meta?.numeric && "tabular-nums")}>{render(cell)}</span>
                </div>
              )
            })}
          </div>
        )}
      </li>
    )
  }

  if (virtual) {
    const items = virtualizer.getVirtualItems()
    return (
      <div
        ref={scrollRef}
        // A scroll box takes focus, so it scrolls with the keyboard (axe scrollable-region-focusable).
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="overflow-auto focus-visible:focus-ring sm:hidden"
        style={{ maxHeight: virtual.maxHeight }}
      >
        <ul
          className="flex flex-col gap-2"
          style={{
            paddingTop: items[0]?.start ?? 0,
            paddingBottom: virtualizer.getTotalSize() - (items.at(-1)?.end ?? 0),
          }}
        >
          {items.map((item) => renderCard(rows[item.index]!, { index: item.index }))}
        </ul>
      </div>
    )
  }

  return <ul className="flex flex-col gap-2 sm:hidden">{rows.map((row) => renderCard(row))}</ul>
}

export { IGRPDataTableCards, type IGRPDataTableCardsProps, useIGRPDataTableWide }
