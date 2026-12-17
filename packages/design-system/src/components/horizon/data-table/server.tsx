"use client"
// `table` keeps its identity across renders, so compiler memoization would freeze the rows.
"use no memo"

import { type ReactElement, useState } from "react"
import { useTable } from "@tanstack/react-table"
import {
  igrpDataTableFeatures,
  type ColumnDef,
  type ExpandedState,
  type PaginationState,
  type Row,
  type RowData,
  type SortingState,
  type TableOptions,
  type Updater,
} from "./tanstack.js"

import { useIGRPi18n } from "../../../i18n/index.js"
import { cn } from "../cn.js"
import { Table, TableBody, TableCaption, TableHeader } from "../../primitives/table.js"
import { igrpDataTableTableClassName } from "./layout.js"
import { Spinner } from "../../primitives/spinner.js"
import { IGRPDataTablePagination, IGRPDataTablePaginationNumeric } from "./pagination.js"
import { IGRPDataTableBodyRows, IGRPDataTableHeaderRows, useIGRPDataTableRowIdWarning } from "./table-rows.js"
import type { IGRPDataTableItemNoun, IGRPDataTableLayout, IGRPServerPaginationState } from "./types.js"

/**
 * Props for the IGRPServerDataTable component.
 * @see IGRPServerDataTable
 */
interface IGRPServerDataTableProps<TData extends RowData, TValue> {
  /** TanStack column definitions. Keep the array referentially stable (module scope or `useMemo`). */
  columns: ColumnDef<TData, TValue>[]
  /** The current page's rows. Keep it referentially stable. */
  data: TData[]
  /** Pagination state, owned by the parent. */
  pagination: IGRPServerPaginationState
  /** Called with the requested page; the table does not move until `pagination` changes. */
  onPaginationChange: (pageIndex: number, pageSize: number) => void
  /** Page-size choices. */
  pageSizeOptions?: number[]
  /** Show the pagination bar. */
  enablePagination?: boolean
  /** Pagination bar style: previous/next ("simple", default) or numbered pages. */
  paginationType?: "simple" | "numeric"
  /** Appended to the range line, singular when the total is 1: «1 de 1 evento». */
  itemNoun?: IGRPDataTableItemNoun
  /** `paginationType="numeric"`: first and last page buttons. The simple pagination always has them. */
  showFirstLast?: boolean
  /** Disables the pagination controls, e.g. while the next page loads. `isLoading` alone leaves them on. */
  paginationPending?: boolean
  /** Overlay a spinner and mark the table busy; rows stay rendered. */
  isLoading?: boolean
  /** Controlled sorting; together with `onSortingChange` the rows are not sorted here. */
  sorting?: SortingState
  onSortingChange?: (sorting: SortingState) => void
  layout?: IGRPDataTableLayout
  /** Row identity. Pass it with `renderSubComponent`, or expansion follows the index. */
  getRowId?: TableOptions<TData>["getRowId"]
  getRowCanExpand?: TableOptions<TData>["getRowCanExpand"]
  renderSubComponent?: (row: Row<TData>) => ReactElement | undefined
  /** Empty-state text. Defaults to the catalog string. */
  notFoundLabel?: string
  /** Controls rendered above the table (search box, filters, buttons). */
  toolbar?: React.ReactNode
  id?: string
  className?: string
  /** Accessible table name, rendered as a visually hidden `<caption>`. */
  caption?: string
  tableClassName?: string
  tableHeaderClassName?: string
  tableBodyClassName?: string
  paginationClassName?: string
}

const noExpand = () => false

/** Table whose pagination (and optionally sorting) is controlled by the parent. */
function IGRPServerDataTable<TData extends RowData, TValue>({
  columns,
  data,
  pagination,
  onPaginationChange,
  pageSizeOptions = [5, 10, 30, 50],
  enablePagination = true,
  paginationType = "simple",
  itemNoun,
  showFirstLast,
  paginationPending,
  isLoading = false,
  sorting,
  onSortingChange,
  layout = "auto",
  getRowId,
  getRowCanExpand = noExpand,
  renderSubComponent,
  notFoundLabel,
  toolbar,
  id,
  className,
  caption,
  tableClassName,
  tableHeaderClassName,
  tableBodyClassName,
  paginationClassName,
}: IGRPServerDataTableProps<TData, TValue>): ReactElement {
  const i18n = useIGRPi18n()
  const [expanded, setExpanded] = useState<ExpandedState>({})
  const manualSorting = !!(sorting && onSortingChange)

  useIGRPDataTableRowIdWarning("IGRPServerDataTable", !!renderSubComponent, !!getRowId)

  const paginationState: PaginationState = { pageIndex: pagination.pageIndex, pageSize: pagination.pageSize }

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useTable({
    // Same features as IGRPDataTable; manualPagination/manualSorting skip the client stages.
    features: igrpDataTableFeatures,
    data,
    // Each column has its own TValue; v9's types are invariant in it, the table reads values as unknown.
    columns: columns as ColumnDef<TData>[],
    getRowCanExpand,
    getRowId,

    manualPagination: true,
    pageCount: pagination.totalPages,
    rowCount: pagination.totalElements,
    onPaginationChange: (updater: Updater<PaginationState>) => {
      const next = typeof updater === "function" ? updater(paginationState) : updater
      onPaginationChange(next.pageIndex, next.pageSize)
    },

    manualSorting,
    enableSortingRemoval: false,
    ...(manualSorting && {
      onSortingChange: (updater: Updater<SortingState>) =>
        onSortingChange(typeof updater === "function" ? updater(sorting) : updater),
    }),

    onExpandedChange: setExpanded,
    // TanStack's auto-reset queues a state update in a microtask that fires before mount
    // under React 19 concurrent rendering; a page change keeps expansion keyed by getRowId.
    autoResetExpanded: false,

    state: { pagination: paginationState, expanded, ...(manualSorting ? { sorting } : {}) },
  })

  return (
    <div id={id} className={cn("flex flex-col gap-4", className)}>
      {toolbar && <div className="flex flex-col gap-2 md:flex-row md:items-center">{toolbar}</div>}
      <div className="relative overflow-hidden rounded-md border">
        <Table className={cn(igrpDataTableTableClassName(layout), tableClassName)} aria-busy={isLoading || undefined}>
          {caption && <TableCaption className="sr-only">{caption}</TableCaption>}
          <TableHeader className={tableHeaderClassName}>
            <IGRPDataTableHeaderRows table={table} layout={layout} />
          </TableHeader>

          <TableBody className={cn(tableBodyClassName)}>
            <IGRPDataTableBodyRows
              table={table}
              layout={layout}
              emptyColSpan={columns.length}
              notFoundLabel={notFoundLabel ?? i18n.dataTable.notFound}
              renderSubComponent={renderSubComponent}
              expandedCellClassName="p-0"
            />
          </TableBody>
          <tbody aria-hidden="true">
            <tr className={cn("h-1")} />
          </tbody>
        </Table>
        {/* Always mounted: a live region that appears with its text is often not announced. */}
        <div role="status" aria-live="polite" className="sr-only">
          {isLoading ? i18n.loadingSpinner.label : null}
        </div>
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/60">
            <Spinner className="size-12 text-link" role={undefined} aria-label={undefined} aria-hidden="true" />
          </div>
        )}
      </div>

      {/* On totalElements, not data: an empty last page (after a delete) must keep the way back. */}
      {enablePagination &&
        pagination.totalElements > 0 &&
        (paginationType === "numeric" ? (
          <IGRPDataTablePaginationNumeric
            table={table}
            pageSize={pageSizeOptions}
            className={cn("justify-between max-sm:flex-col max-sm:items-stretch", paginationClassName)}
            itemNoun={itemNoun}
            pending={paginationPending}
            showFirstLast={showFirstLast}
          />
        ) : (
          <IGRPDataTablePagination
            table={table}
            pageSize={pageSizeOptions}
            className={cn("justify-between max-sm:flex-col max-sm:items-stretch", paginationClassName)}
            itemNoun={itemNoun}
            pending={paginationPending}
          />
        ))}
    </div>
  )
}

export { IGRPServerDataTable, type IGRPServerDataTableProps }
