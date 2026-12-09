"use client"
// `table` keeps its identity across renders, so compiler memoization would freeze these rows.
"use no memo"

import { Fragment, type ReactElement, type ReactNode, useEffect, useRef } from "react"
import { flexRender } from "@tanstack/react-table"
import type { Row, Table, RowData } from "./tanstack.js"

import { useIGRPi18n } from "../../../i18n/index.js"
import { cn } from "../cn.js"
import { TableCell, TableHead, TableRow } from "../../primitives/table.js"
import { IGRPIcon } from "../icon/index.js"
import {
  igrpDataTableCellClassName,
  igrpDataTableHeadClassName,
  igrpDataTableHeadStyle,
  igrpDataTablePriorityClassName,
} from "./layout.js"
import type { IGRPDataTableLayout } from "./types.js"

interface IGRPDataTableHeaderRowsProps<TData extends RowData> {
  table: Table<TData>
  layout: IGRPDataTableLayout
  /** Give each header row its `aria-rowindex` (a virtualized body leaves rows out of the DOM). */
  indexRows?: boolean
  /** Hide columns by `meta.priority` (`mobile="priority"`). */
  priority?: boolean
}

function IGRPDataTableHeaderRows<TData extends RowData>({
  table,
  layout,
  indexRows,
  priority,
}: IGRPDataTableHeaderRowsProps<TData>): ReactElement {
  return (
    <>
      {table.getHeaderGroups().map((headerGroup, i) => (
        <TableRow key={headerGroup.id} className={cn("border-b")} aria-rowindex={indexRows ? i + 1 : undefined}>
          {headerGroup.headers.map((header) => {
            // aria-sort is only honoured on the columnheader itself, never on a
            // wrapper inside it — so it is resolved here rather than in header.tsx.
            const sorted = header.column.getIsSorted()
            const ariaSort = !header.column.getCanSort()
              ? undefined
              : sorted === "asc"
                ? "ascending"
                : sorted === "desc"
                  ? "descending"
                  : "none"

            return (
              <TableHead
                key={header.id}
                colSpan={header.colSpan}
                style={igrpDataTableHeadStyle(header.column, layout)}
                className={cn(
                  "h-(--th-h) px-3.5 text-[13px] font-semibold text-muted-foreground",
                  igrpDataTableHeadClassName(header.column.columnDef.meta, layout),
                  priority && igrpDataTablePriorityClassName(header.column.columnDef.meta)
                )}
                aria-sort={ariaSort}
              >
                {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
              </TableHead>
            )
          })}
        </TableRow>
      ))}
    </>
  )
}

interface IGRPDataTableBodyRowsProps<TData extends RowData> {
  table: Table<TData>
  layout: IGRPDataTableLayout
  /** colSpan of the empty-state cell. */
  emptyColSpan: number
  notFoundLabel: string
  /** Replaces `notFoundLabel` in the empty row (an `IGRPEmptyState`). */
  emptyState?: ReactNode
  renderSubComponent?: (row: Row<TData>) => ReactElement | undefined
  /** Classes for the full-width cell of an expanded row. */
  expandedCellClassName?: string
  /** Render only these rows, with spacers for the rest (see `IGRPDataTable`'s `virtualize`). */
  virtual?: IGRPDataTableVirtualRows
  /** Opens a row: the row takes focus, and a click or Enter/Space on it (not on a control inside) calls it. */
  onRowClick?: (row: TData) => void
  /** Hide columns by `meta.priority` (`mobile="priority"`). */
  priority?: boolean
}

// A click on a control inside the row is that control's, not the row's.
const ROW_CONTROLS =
  "a,button,input,select,textarea,label,[role=checkbox],[role=switch],[role=menuitem],[role=combobox]"

function isFromControl(event: { target: EventTarget; currentTarget: Element }): boolean {
  const control = (event.target as Element).closest?.(ROW_CONTROLS)
  return !!control && event.currentTarget.contains(control)
}

interface IGRPDataTableVirtualRows {
  /** Rows in view, by index in the row model. */
  items: { index: number; start: number; end: number }[]
  /** Height of every row together, in px. */
  totalSize: number
  /** `aria-rowindex` of the first row in the row model (after the header rows and earlier pages). */
  firstRowIndex: number
  /** Open details before each row of the row model, by position: each detail is a row too. */
  openBefore: number[]
  /** Measures a rendered row, so rows taller than the estimate scroll right. */
  measureElement: (element: Element | null) => void
}

function IGRPDataTableBodyRows<TData extends RowData>({
  table,
  layout,
  emptyColSpan,
  notFoundLabel,
  emptyState,
  renderSubComponent,
  expandedCellClassName,
  virtual,
  onRowClick,
  priority,
}: IGRPDataTableBodyRowsProps<TData>): ReactElement {
  const i18n = useIGRPi18n()

  const NotFoundRowSubComponent = (
    <div className={cn("flex items-center gap-2 p-3")}>
      <IGRPIcon iconName="OctagonAlert" />
      <span>{i18n.dataTable.notAvailable}</span>
    </div>
  )

  const rows = table.getRowModel().rows

  if (!rows?.length) {
    return (
      <TableRow aria-rowindex={virtual?.firstRowIndex}>
        <TableCell colSpan={emptyColSpan} className={cn(emptyState ? "p-0" : "h-24 text-center font-semibold")}>
          {/* role=status: a filter that empties the table is otherwise silent for screen readers. */}
          {emptyState ?? <span role="status">{notFoundLabel}</span>}
        </TableCell>
      </TableRow>
    )
  }

  // Position in the row model (after sorting and filtering), not `row.index` in `data`.
  const shown = virtual
    ? virtual.items.map((item) => ({ row: rows[item.index]!, at: item.index }))
    : rows.map((row, at) => ({ row, at }))
  const padTop = virtual?.items[0]?.start ?? 0
  const padBottom = virtual ? virtual.totalSize - (virtual.items.at(-1)?.end ?? 0) : 0

  return (
    <>
      {padTop > 0 && <tr aria-hidden="true" style={{ height: padTop }} />}
      {shown.map(({ row, at }) => {
        const rowIndex = virtual ? virtual.firstRowIndex + at + (virtual.openBefore[at] ?? 0) : undefined
        return (
          <Fragment key={row.id}>
            <TableRow
              key={row.id}
              // While a detail is open, a new callback each render re-measures the row with it;
              // swapping back to the stable one re-measures it when the detail closes.
              ref={
                !virtual
                  ? undefined
                  : row.getIsExpanded()
                    ? (element) => virtual.measureElement(element)
                    : virtual.measureElement
              }
              data-index={virtual ? at : undefined}
              aria-rowindex={rowIndex}
              data-state={row.getIsSelected() ? "selected" : undefined}
              // Selection tint plus the 2px bar on the first cell: a box-shadow on <tr> is unreliable.
              className={cn(
                "data-[state=selected]:bg-accent data-[state=selected]:*:first:shadow-[inset_2px_0_0_var(--active-bar)]",
                // The ring is drawn inside: the table box clips anything outside the row.
                onRowClick && "cursor-pointer focus-visible:focus-ring focus-visible:outline-offset-[-2px]"
              )}
              {...(onRowClick && {
                tabIndex: 0,
                onClick: (event: React.MouseEvent<HTMLTableRowElement>) => {
                  if (!isFromControl(event)) onRowClick(row.original)
                },
                onKeyDown: (event: React.KeyboardEvent<HTMLTableRowElement>) => {
                  if (event.target !== event.currentTarget || (event.key !== "Enter" && event.key !== " ")) return
                  event.preventDefault()
                  onRowClick(row.original)
                },
              })}
            >
              {row.getVisibleCells().map((cell) => (
                <TableCell
                  key={cell.id}
                  className={cn(
                    "h-(--row-h) px-3 py-0 [&:has([aria-expanded])]:w-px [&:has([aria-expanded])]:py-0 [&:has([aria-expanded])]:pr-0",
                    igrpDataTableCellClassName(cell.column.columnDef.meta, layout),
                    priority && igrpDataTablePriorityClassName(cell.column.columnDef.meta)
                  )}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>

            {row.getIsExpanded() && (
              <TableRow
                key={`${row.id}-expanded`}
                data-expanded-detail=""
                aria-rowindex={rowIndex === undefined ? undefined : rowIndex + 1}
              >
                <TableCell colSpan={row.getVisibleCells().length} className={expandedCellClassName}>
                  {renderSubComponent ? renderSubComponent(row) : NotFoundRowSubComponent}
                </TableCell>
              </TableRow>
            )}
          </Fragment>
        )
      })}
      {padBottom > 0 && <tr aria-hidden="true" style={{ height: padBottom }} />}
    </>
  )
}

/** Dev-only warning: expansion and selection are keyed by row index unless `getRowId` is given. */
function useIGRPDataTableRowIdWarning(
  componentName: string,
  hasSubComponent: boolean,
  hasRowId: boolean,
  hasSelection = false
): void {
  const warned = useRef(false)
  useEffect(() => {
    if (process.env.NODE_ENV === "production" || warned.current || hasRowId) return
    if (!hasSubComponent && !hasSelection) return
    warned.current = true
    const feature = hasSubComponent ? "renderSubComponent" : "row selection"
    console.warn(
      `${componentName}: ${feature} without getRowId keys rows by index; if data is reordered or replaced (server-side sorting/paging, refetch) a different record is opened or selected. Pass getRowId.`
    )
  }, [componentName, hasSubComponent, hasRowId, hasSelection])
}

export {
  isFromControl,
  IGRPDataTableBodyRows,
  type IGRPDataTableBodyRowsProps,
  type IGRPDataTableVirtualRows,
  IGRPDataTableHeaderRows,
  type IGRPDataTableHeaderRowsProps,
  useIGRPDataTableRowIdWarning,
}
