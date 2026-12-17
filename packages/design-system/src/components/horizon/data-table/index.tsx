"use client"
"use no memo"

import { useCallback, useEffect, useId, useMemo, useReducer, useRef, useState } from "react"
import { createColumnHelper, functionalUpdate, useTable } from "@tanstack/react-table"
import {
  igrpDataTableFeatures,
  type ColumnDef,
  type ColumnFiltersState,
  type ExpandedState,
  type IGRPDataTableFeatures,
  type OnChangeFn,
  type PaginationState,
  type Row,
  type RowData,
  type RowSelectionState,
  type SortingState,
  type TableOptions,
  type Updater,
  type VisibilityState,
} from "./tanstack.js"
import { useVirtualizer } from "@tanstack/react-virtual"

import { igrpFormatMessage, useIGRPi18n } from "../../../i18n/index.js"
import { cn } from "../cn.js"
import { TableBody, TableCaption, TableHeader } from "../../primitives/table.js"
import { IGRPDataTableBulkBar } from "./bulk-bar.js"
import { IGRPDataTableCards, useIGRPDataTableWide } from "./mobile-cards.js"
import { IGRPDataTableScrollShadows, useIGRPScrollEdges } from "./scroll-shadow.js"
import { type IGRPDataTableClientFilterListProps, IGRPDataTableClientFilter } from "./client-filter.js"
import type { IGRPAccessorColumnDef } from "./column-helper.js"
import {
  IGRPDataTableFilterDate,
  IGRPDataTableFilterDropdown,
  IGRPDataTableFilterFaceted,
  IGRPDataTableFilterInput,
  IGRPDataTableFilterMinMax,
  IGRPDataTableFilterSelect,
} from "./filter.js"
import { IGRPLoadingState } from "../feedback-states.js"
import { IGRPDataTablePagination, IGRPDataTablePaginationNumeric } from "./pagination.js"
import { IGRPDataTableCellCheckbox, IGRPDataTableCellSwitch } from "./cell.js"
import { IGRPDataTableHeaderRowsSelect } from "./header.js"
import { IGRPDataTableRowActionsCell } from "./row-actions-cell.js"
import { IGRPDataTableBodyRows, IGRPDataTableHeaderRows, useIGRPDataTableRowIdWarning } from "./table-rows.js"
import { IGRPDataTableToggleVisibility } from "./toggle-visibility.js"
import { igrpDataTableTableClassName } from "./layout.js"
import { IGRPDataTableDateRangeFilterFn, IGRPDataTableFacetedFilterFn } from "./lib/filters-utils.js"
import type {
  IGRPDataTableAction,
  IGRPDataTableBulkAction,
  IGRPDataTableFilterType,
  IGRPDataTableLayout,
  IGRPDataTableMobile,
  IGRPDataTableSelectAllMatching,
  IGRPDataTablePaginationConfig,
  IGRPDataTableQuery,
  IGRPDataTableVirtualizeConfig,
} from "./types.js"

/** Default `filterFn` per descriptor type; a column's own `filterFn` wins. */
const DESCRIPTOR_FILTER_FNS: Partial<Record<IGRPDataTableFilterType, typeof IGRPDataTableFacetedFilterFn>> = {
  faceted: IGRPDataTableFacetedFilterFn,
  date: IGRPDataTableDateRangeFilterFn,
}

/**
 * Props for the IGRPDataTable component.
 * @see IGRPDataTable
 */
interface IGRPDataTableProps<TData extends RowData, TValue> {
  /**
   * TanStack Table column definitions.
   *
   * @remarks This component opts out of the React Compiler (`"use no memo"`,
   * required by `useTable`). The table memoizes everything it derives from
   * `columns`, but the array identity is the caller's responsibility: define it
   * at module scope or wrap it in `useMemo`, otherwise a new array on every
   * parent render rebuilds the column model and resets per-column caches.
   */
  columns: ColumnDef<TData, TValue>[]
  /**
   * Table data rows.
   *
   * @remarks Like `columns`, `data` must be referentially stable across renders
   * (module scope or `useMemo`) — a fresh array each render makes TanStack
   * recompute its row models. The compiler is off here, so the caller owns this.
   */
  data: TData[]
  /**
   * Show pagination controls. Without them every row renders (no client-side paging);
   * above 500 client-side rows a dev warning says so.
   */
  showPagination?: boolean
  /**
   * Use numeric page selector instead of prev/next.
   * @deprecated Use `pagination={{ type: "numeric" }}`.
   */
  isNumericPagination?: boolean
  /**
   * Available page size options.
   * @deprecated Use `pagination={{ pageSizeOptions }}`.
   */
  pageSizePagination?: number[]
  /**
   * Swaps the client filters for `serverFilterComponent`. It does not page, sort or
   * filter on the server — that is `onQueryChange`.
   * @deprecated For server mode use `IGRPServerDataTable` (or `onQueryChange` here); for custom filter UI use `toolbar`.
   */
  isServerSide?: boolean
  /** Show filter UI. */
  showFilter?: boolean
  /** Client-side filter configurations. */
  clientFilters?: IGRPDataTableClientFilterListProps<TData>[]
  /** Label for clear filters button. */
  clientClearLabel?: string
  /** Show column visibility toggle. */
  showToggleColumn?: boolean
  /** Label for column visibility toggle button. */
  toggleLabel?: string
  /** Label for column visibility dropdown. */
  toggleOptionsLabel?: string
  /** CSS classes for the wrapper. */
  className?: string
  /** CSS classes for the filter wrapper. */
  filterClassName?: string
  /** Accessible table name, rendered as a visually hidden `<caption>`. */
  caption?: string
  /** CSS classes for the table element. */
  tableClassName?: string
  /** CSS classes for the table header. */
  tableHeaderClassName?: string
  /** CSS classes for the table body. */
  tableBodyClassName?: string
  /** CSS classes for pagination. */
  paginationClassName?: string
  /**
   * Custom filter component for server-side mode (only with `isServerSide`).
   * @deprecated Use `toolbar`.
   */
  serverFilterComponent?: React.ReactNode
  /**
   * Extra controls rendered in the toolbar row next to the filters (search box,
   * custom filters, buttons). Shown with or without `showFilter`.
   */
  toolbar?: React.ReactNode
  /** Message when no rows match. */
  notFoundLabel?: string
  /** Whether a row can be expanded. */
  getRowCanExpand?: TableOptions<TData>["getRowCanExpand"]
  /** Render expanded row content. */
  renderSubComponent?: (row: Row<TData>) => React.ReactElement | undefined
  /** Stable row id. Needed for expansion to survive `data` being reordered or replaced, e.g. server-side sorting/paging or a refetch (default: row index). */
  getRowId?: TableOptions<TData>["getRowId"]
  /** HTML id attribute. */
  id?: string
  /** Called after all client-side column filters are cleared via the clear button. */
  onFiltersCleared?: () => void
  /**
   * Row actions. ≤2 actions render as inline icon buttons; >2 render as a dropdown menu.
   * Use `hidden` / `disabled` per-action callbacks to control visibility per row.
   *
   * @remarks Keep the array referentially stable, like `columns` (module scope or
   * `useMemo`): a new array rebuilds the column model on every parent render.
   */
  actions?: IGRPDataTableAction<TData>[]
  /**
   * Opens a row. Rows become focusable (canvas «Identidades v3»: focus ring on the row), and a
   * click or Enter/Space on the row calls it; clicks on links, buttons and checkboxes inside stay
   * theirs.
   */
  onRowClick?: (row: TData) => void
  /**
   * While true, a table-shaped `IGRPLoadingState` with the real column count replaces the table
   * (canvas «Tabela de dados»). `loadingLabel` is read by screen readers: «A carregar utilizadores…».
   */
  loading?: boolean
  loadingLabel?: string
  /** A load error (an `IGRPInlineError` with retry), shown above the table; rows already loaded stay. */
  error?: React.ReactNode
  /** Replaces the bare «not found» text of an empty table (an `IGRPEmptyState`). */
  emptyState?: React.ReactNode
  /** Total row count for server-side pagination display (use with onQueryChange). */
  rowCount?: number
  /** Called whenever pagination, sorting, or filters change. Enables server-side mode. The latest callback is used, so an inline function does not refire it. */
  onQueryChange?: (query: IGRPDataTableQuery) => void
  /** Pagination display configuration. */
  pagination?: IGRPDataTablePaginationConfig
  /** Column sizing. "auto" fits content; "fixed" honours ColumnDef.size. Default "auto". */
  layout?: IGRPDataTableLayout
  /**
   * Selected rows, keyed by row id (TanStack's `RowSelectionState`). Pass it with
   * `onRowSelectionChange` to control the selection. Pair it with `getRowId` so the
   * keys survive `data` being reordered or replaced.
   */
  rowSelection?: RowSelectionState
  /** Called with TanStack's updater when the selection changes, controlled or not. */
  onRowSelectionChange?: OnChangeFn<RowSelectionState>
  /**
   * Called with the selected rows' data whenever the selection changes. The latest
   * callback is used, so an inline function does not refire it.
   */
  onSelectionChange?: (rows: TData[]) => void
  /**
   * The row's name, for the row actions' ⋯ trigger: «Ações para {name}» (i18n
   * `dataTable.actionsFor`), and for the `selection` column's checkbox or switch:
   * «Selecionar {name}» (`dataTable.selectRowFor`). Without it they keep «Abrir ações»
   * and «Selecionar linha». The latest
   * function is used, so an inline one does not rebuild the columns.
   */
  getRowLabel?: (row: TData) => string
  /**
   * Render only the rows in view, for long lists without pagination. The table scrolls
   * inside a box (600px high by default) with the header fixed at the top, and announces
   * the total with `aria-rowcount` and each row's position with `aria-rowindex`.
   */
  virtualize?: boolean | IGRPDataTableVirtualizeConfig
  /**
   * Actions on every selected row (canvas «Ações em lote»). While a row is selected, a bar with
   * the count, these actions (destructive last) and «Limpar seleção» takes the toolbar's place.
   * Needs a selection column (`id: "select"`) and `getRowId`: a failed row is kept by its id.
   */
  bulkActions?: IGRPDataTableBulkAction<TData>[]
  /**
   * Server data: the rows matching the query, beyond the page. With the whole page selected,
   * the bar offers «Selecionar todos os {total}» and calls `onSelectAll`. Client data needs
   * none: the table selects every filtered row itself.
   */
  selectAllMatching?: IGRPDataTableSelectAllMatching
  /**
   * Narrow screens. "scroll" (default): the table scrolls sideways in a focusable region.
   * "priority": columns hide by `meta.priority` (3 below `lg`, 2 below `md`). "cards": below
   * `sm` each row is a card (see `rowTitle`, `meta.mobileLabel`, `meta.mobileStatus`).
   */
  mobile?: IGRPDataTableMobile
  /** `mobile="cards"`: the card title, in place of the first visible data column. */
  rowTitle?: (row: TData) => React.ReactNode
  /**
   * Adds a row-selection column before `columns`: a checkbox or a switch per row, with a
   * select-all checkbox in the header (current page only). Leave unset if `columns`
   * already has its own selection column.
   */
  selection?: "checkbox" | "switch"
}

/** What the table hands its own columns through TanStack's `meta`. */
type IGRPDataTableMeta<TData extends RowData> = { getRowLabel?: (row: TData) => string }

type TableState = {
  columnFilters: ColumnFiltersState
  columnVisibility: VisibilityState
  pagination: PaginationState
  sorting: SortingState
  expanded: ExpandedState
  rowSelection: RowSelectionState
}

// Payloads are TanStack updaters, resolved against the reducer's current state:
// resolving them in the setter used the last render's state, so two updates in
// one tick (a filter keystroke racing a reset) lost one.
type TableAction =
  | { type: "columnFilters"; payload: Updater<ColumnFiltersState> }
  | { type: "columnVisibility"; payload: Updater<VisibilityState> }
  | { type: "pagination"; payload: Updater<PaginationState> }
  | { type: "sorting"; payload: Updater<SortingState> }
  | { type: "expanded"; payload: Updater<ExpandedState> }
  | { type: "rowSelection"; payload: Updater<RowSelectionState> }

function tableReducer(state: TableState, action: TableAction): TableState {
  switch (action.type) {
    case "columnFilters":
      return {
        ...state,
        columnFilters: functionalUpdate(action.payload, state.columnFilters),
        pagination: { ...state.pagination, pageIndex: 0 },
      }
    case "columnVisibility":
      return { ...state, columnVisibility: functionalUpdate(action.payload, state.columnVisibility) }
    case "pagination":
      return { ...state, pagination: functionalUpdate(action.payload, state.pagination) }
    case "sorting":
      return {
        ...state,
        sorting: functionalUpdate(action.payload, state.sorting),
        pagination: { ...state.pagination, pageIndex: 0 },
      }
    case "expanded":
      return { ...state, expanded: functionalUpdate(action.payload, state.expanded) }
    case "rowSelection":
      return { ...state, rowSelection: functionalUpdate(action.payload, state.rowSelection) }
    default:
      return state
  }
}

/**
 * Data table with sorting, filtering, pagination, and expandable rows.
 * Built on TanStack Table. Use IGRPDataTableHeader*, IGRPDataTableCell*, etc. for column setup.
 */
function IGRPDataTable<TData extends RowData, TValue>({
  columns,
  data,
  loading = false,
  loadingLabel,
  error,
  emptyState,
  onRowClick,
  showPagination = false,
  isNumericPagination = false,
  pageSizePagination = [50, 100, 150, 200],
  isServerSide = false,
  showFilter = false,
  clientFilters,
  clientClearLabel,
  showToggleColumn = false,
  toggleLabel,
  toggleOptionsLabel,
  className,
  filterClassName,
  caption,
  tableClassName,
  layout = "auto",
  tableHeaderClassName,
  tableBodyClassName,
  paginationClassName,
  serverFilterComponent,
  toolbar,
  notFoundLabel,
  rowSelection: rowSelectionProp,
  onRowSelectionChange,
  onSelectionChange,
  selection,
  getRowCanExpand = () => false,
  renderSubComponent,
  getRowId,
  id,
  onFiltersCleared,
  actions,
  rowCount,
  onQueryChange,
  pagination,
  virtualize,
  getRowLabel,
  bulkActions,
  selectAllMatching,
  mobile = "scroll",
  rowTitle,
}: IGRPDataTableProps<TData, TValue>) {
  const i18n = useIGRPi18n()
  const resolvedClearLabel = clientClearLabel ?? i18n.dataTable.clearFilters
  const resolvedNotFoundLabel = notFoundLabel ?? i18n.dataTable.notFound

  useEffect(() => {
    if (process.env.NODE_ENV === "production" || !isServerSide || onQueryChange) return
    console.warn(
      "IGRPDataTable: isServerSide only swaps in serverFilterComponent; without onQueryChange the rows are still paged, sorted and filtered on the client. Use IGRPServerDataTable or pass onQueryChange."
    )
  }, [isServerSide, onQueryChange])

  // Client mode without pagination renders every row; `content-visibility` can't help
  // here (containment doesn't apply to table rows), so say it instead.
  const rendersEveryRow = !onQueryChange && !showPagination && !virtualize && data.length > 500
  useEffect(() => {
    if (process.env.NODE_ENV === "production" || !rendersEveryRow) return
    console.warn(
      "IGRPDataTable: showPagination is off, so every row renders (more than 500). Turn on showPagination or page on the server with onQueryChange."
    )
  }, [rendersEveryRow])

  const [state, dispatch] = useReducer(tableReducer, {
    columnFilters: [],
    columnVisibility: {},
    pagination: {
      pageIndex: pagination?.pageIndex ?? 0,
      pageSize: pagination?.defaultPageSize ?? pagination?.pageSizeOptions?.[0] ?? pageSizePagination?.[0] ?? 50,
    },
    sorting: [],
    expanded: {},
    rowSelection: {},
  })

  // A new `pagination.pageIndex` (the URL changed) moves the table there; adjusting during render, like the clamp below.
  const pageIndexProp = pagination?.pageIndex
  const [lastPageIndexProp, setLastPageIndexProp] = useState(pageIndexProp)
  if (pageIndexProp !== lastPageIndexProp) {
    setLastPageIndexProp(pageIndexProp)
    if (pageIndexProp !== undefined)
      dispatch({ type: "pagination", payload: (p) => ({ ...p, pageIndex: pageIndexProp }) })
  }

  const controlledSelection = rowSelectionProp !== undefined
  const rowSelection = rowSelectionProp ?? state.rowSelection
  // Bulk bar: «all matching» picked on the server, and rows the last action could not change.
  // Any change to the selection drops both.
  const [matchingAll, setMatchingAll] = useState(false)
  const [failedCount, setFailedCount] = useState(0)

  // Without getRowId a selection is keyed by row index, so once the rows at those
  // indexes change (refetch, server page, delete) it points at other records: drop it.
  // Compared by row reference, so a parent that re-derives the same rows keeps it.
  const [prevData, setPrevData] = useState(data)
  if (prevData !== data) {
    setPrevData(data)
    const rowsChanged = prevData.length !== data.length || prevData.some((row, i) => row !== data[i])
    if (rowsChanged && !getRowId && !controlledSelection && Object.keys(state.rowSelection).length > 0) {
      dispatch({ type: "rowSelection", payload: {} })
    }
  }
  const setRowSelection = useCallback(
    (updater: Updater<RowSelectionState>) => {
      setMatchingAll(false)
      setFailedCount(0)
      if (!controlledSelection) {
        dispatch({ type: "rowSelection", payload: updater })
      }
      onRowSelectionChange?.(updater)
    },
    [controlledSelection, onRowSelectionChange]
  )

  const _id = useId()
  const ref = id ?? _id

  // Column helper is identity-stable per instance (the compiler is off here via
  // "use no memo", so React's own useMemo owns stabilization).
  const tableHelper = useMemo(() => createColumnHelper<IGRPDataTableFeatures, TData>(), [])
  const actionsColumnLabel = i18n.dataTable.actionsColumn
  const selectRowFor = i18n.dataTable.selectRowFor

  // allColumns is rebuilt only when the caller's columns or actions change.
  // Re-running this every render forces useTable to reset its column model
  // (and every faceted/grouped/sorted cache) on any unrelated parent re-render.
  const allColumns = useMemo(() => {
    const actionColumn =
      actions && actions.length > 0
        ? [
            tableHelper.display({
              id: "__igrp_actions__",
              // A column header needs a name; the icons speak for themselves visually.
              header: () => <span className="sr-only">{actionsColumnLabel}</span>,
              // getRowLabel comes through the table's meta, so an inline function neither
              // rebuilds the columns nor goes stale.
              cell: ({ row, table }) => (
                <IGRPDataTableRowActionsCell
                  row={row}
                  actions={actions}
                  rowLabel={(table.options.meta as IGRPDataTableMeta<TData> | undefined)?.getRowLabel?.(row.original)}
                />
              ),
              enableSorting: false,
              enableHiding: false,
              meta: { isActionsColumn: true },
              size: actions.length <= 2 ? actions.length * 44 : 44,
            }),
          ]
        : []
    const selectionColumn = selection
      ? [
          tableHelper.display({
            id: "__igrp_select__",
            header: ({ table }) => <IGRPDataTableHeaderRowsSelect table={table} />,
            // Named after the row when there is a getRowLabel (read through meta, like the actions column).
            cell: ({ row, table }) => {
              const rowLabel = (table.options.meta as IGRPDataTableMeta<TData> | undefined)?.getRowLabel?.(row.original)
              const label = rowLabel ? igrpFormatMessage(selectRowFor, { name: rowLabel }) : undefined
              return selection === "switch" ? (
                <IGRPDataTableCellSwitch row={row} label={label} />
              ) : (
                <IGRPDataTableCellCheckbox row={row} label={label} />
              )
            },
            enableSorting: false,
            enableHiding: false,
            // Same shrink-to-fit sizing as the actions column.
            meta: { isActionsColumn: true },
            size: selection === "switch" ? 56 : 40,
          }),
        ]
      : []
    // Faceted and date filters set an array / a { from, to } value, which TanStack's "auto" filterFn can't match.
    const withFilterFns = (columns as IGRPAccessorColumnDef<TData>[]).map((col) => {
      const filterFn = col.filter && !col.filterFn ? DESCRIPTOR_FILTER_FNS[col.filter.type] : undefined
      return filterFn ? { ...col, filterFn } : col
    })
    return [...selectionColumn, ...withFilterFns, ...actionColumn] as ColumnDef<TData, TValue>[]
  }, [columns, actions, selection, tableHelper, actionsColumnLabel, selectRowFor])

  useIGRPDataTableRowIdWarning(
    "IGRPDataTable",
    !!renderSubComponent,
    !!getRowId,
    !!selection || !!onSelectionChange || !!onRowSelectionChange || controlledSelection
  )

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useTable({
    // Row models and filter/sort registries are feature slots in v9 (see ./tanstack.ts).
    features: igrpDataTableFeatures,
    data,
    // Each column has its own TValue; v9's types are invariant in it, the table reads values as unknown.
    columns: allColumns as ColumnDef<TData>[],

    getRowCanExpand: getRowCanExpand,
    getRowId,

    onColumnFiltersChange: (payload) => dispatch({ type: "columnFilters", payload }),
    onColumnVisibilityChange: (payload) => dispatch({ type: "columnVisibility", payload }),
    onExpandedChange: (payload) => dispatch({ type: "expanded", payload }),
    onPaginationChange: (payload) => dispatch({ type: "pagination", payload }),
    onRowSelectionChange: setRowSelection,
    onSortingChange: (payload) => dispatch({ type: "sorting", payload }),

    state: {
      sorting: state.sorting,
      columnVisibility: state.columnVisibility,
      rowSelection,
      columnFilters: state.columnFilters,
      pagination: state.pagination,
      expanded: state.expanded,
    },

    meta: { getRowLabel } satisfies IGRPDataTableMeta<TData>,

    enableRowSelection: true,
    enableSortingRemoval: false,

    // TanStack's auto-reset queues a setPagination/setExpanded in a microtask,
    // which fires before mount under React 19 concurrent rendering and triggers
    // "Can't perform a React state update on a component that hasn't mounted yet".
    // Page-index reset on filter/sort changes is handled in tableReducer instead.
    autoResetPageIndex: false,
    autoResetExpanded: false,

    // No pagination UI means no way past page 1, so client-side mode renders every row.
    manualPagination: !!onQueryChange || !showPagination,
    manualSorting: !!onQueryChange,
    manualFiltering: !!onQueryChange,
    rowCount: onQueryChange ? (rowCount ?? 0) : undefined,
  })

  const { pageIndex, pageSize } = table.state.pagination
  // `data` shrinking (a refetch, a delete) can leave the page past the end, with
  // an empty body. Clamp during render; dispatching here re-renders before commit.
  // Server-side waits for a known `rowCount`: a loading `undefined` (or the usual `data?.total ?? 0`) must not reset it.
  const pageCount = table.getPageCount()
  if (pageIndex > 0 && pageIndex >= pageCount && (!onQueryChange || rowCount)) {
    dispatch({ type: "pagination", payload: { pageIndex: Math.max(0, pageCount - 1), pageSize } })
  }
  const pageSizeOptions = pagination?.pageSizeOptions ?? pageSizePagination

  const virtualConfig = virtualize === true ? {} : virtualize || undefined
  const maxHeight = virtualConfig?.maxHeight ?? 600
  const scrollRef = useRef<HTMLDivElement | null>(null)
  // State, not only a ref: the box remounts when `mobile="cards"` swaps it out, and the edges follow it.
  const [scrollBox, setScrollBox] = useState<HTMLDivElement | null>(null)
  const attachScrollBox = useCallback((element: HTMLDivElement | null) => {
    scrollRef.current = element
    setScrollBox(element)
  }, [])
  const edges = useIGRPScrollEdges(scrollBox)
  // The sticky header's height, as the box's scroll padding: a row scrolled into view (focus,
  // keyboard) stops below the header, not under it (WCAG 2.4.11).
  useEffect(() => {
    const head = scrollBox?.querySelector("thead")
    if (!scrollBox || !head) return
    const setHeight = () => scrollBox.style.setProperty("--igrp-table-head-h", `${head.offsetHeight}px`)
    setHeight()
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(setHeight)
    observer?.observe(head)
    return () => observer?.disconnect()
  }, [scrollBox])
  // `mobile="cards"`: null on the server and while hydrating (CSS picks), then the one that shows.
  const wide = useIGRPDataTableWide()
  const modelRows = table.getRowModel().rows
  const headerRowCount = table.getHeaderGroups().length
  // aria-rowcount and aria-rowindex count every row, not only the page: earlier pages, and each
  // open detail, which is a row of its own.
  const rowOffset = showPagination || onQueryChange ? pageIndex * pageSize : 0
  const totalRows = onQueryChange ? (rowCount ?? modelRows.length) : table.getPrePaginatedRowModel().rows.length
  let openDetails = 0
  const openBefore = virtualConfig
    ? modelRows.map((row) => {
        const before = openDetails
        if (row.getIsExpanded()) openDetails++
        return before
      })
    : []
  const virtualizer = useVirtualizer({
    count: virtualConfig ? modelRows.length : 0,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => virtualConfig?.estimateRowHeight ?? 53,
    overscan: 10,
    // A row and its open detail (the next <tr>) scroll as one item.
    measureElement: (element, entry) => {
      const detail = element.nextElementSibling
      const detailHeight =
        detail instanceof HTMLElement && detail.hasAttribute("data-expanded-detail") ? detail.offsetHeight : 0
      const rowHeight = entry?.borderBoxSize?.[0]?.blockSize ?? (element as HTMLElement).offsetHeight
      return rowHeight + detailHeight
    },
    // Rows to render before the box is measured (server render, first paint).
    initialRect: { width: 0, height: maxHeight },
  })
  const sorting = table.state.sorting
  const columnFilters = table.state.columnFilters

  // Selected rows' data for onSelectionChange, only when the selection actually changed
  // (not on mount, and not on StrictMode's second effect run).
  const onSelectionChangeRef = useRef(onSelectionChange)
  useEffect(() => {
    onSelectionChangeRef.current = onSelectionChange
  })
  const lastSelection = useRef(rowSelection)
  useEffect(() => {
    if (lastSelection.current === rowSelection) return
    lastSelection.current = rowSelection
    onSelectionChangeRef.current?.(table.getSelectedRowModel().flatRows.map((row) => row.original))
  }, [rowSelection, table])

  // Latest callback in a ref: an inline consumer callback must not refire the query.
  const onQueryChangeRef = useRef(onQueryChange)
  useEffect(() => {
    onQueryChangeRef.current = onQueryChange
  })
  useEffect(() => {
    const onQuery = onQueryChangeRef.current
    if (!onQuery) return
    onQuery({
      page: pageIndex,
      pageSize,
      sorting: sorting.map((s) => ({ id: s.id, desc: s.desc })),
      filters: columnFilters.map((f) => ({ id: f.id, value: f.value })),
    })
  }, [pageIndex, pageSize, sorting, columnFilters])

  const filterDescriptors = useMemo(
    () =>
      (columns as IGRPAccessorColumnDef<TData>[])
        .filter(
          (col): col is IGRPAccessorColumnDef<TData> & { accessorKey: string } =>
            "filter" in col &&
            !!col.filter &&
            "accessorKey" in col &&
            typeof (col as { accessorKey?: unknown }).accessorKey === "string"
        )
        .map((col) => ({ columnId: col.accessorKey, descriptor: col.filter! })),
    [columns]
  )

  // The filter block has always rendered whenever the toolbar row did (showFilter or showToggleColumn).
  const showFilters = showFilter || showToggleColumn

  const hasBulk = !!bulkActions?.length
  const selectedCount = Object.values(rowSelection).filter(Boolean).length
  const bulkShown = hasBulk && selectedCount > 0
  const matchingTotal = selectAllMatching?.total ?? (onQueryChange ? rowCount : totalRows)
  const pageSelected = table.getIsAllPageRowsSelected()
  const allMatching =
    matchingTotal !== undefined &&
    (selectAllMatching
      ? matchingAll && pageSelected
      : !onQueryChange && selectedCount >= matchingTotal && matchingTotal > modelRows.length)
  const canSelectMatching = !!selectAllMatching || !onQueryChange
  const onSelectAllMatching =
    canSelectMatching && !allMatching && pageSelected && matchingTotal !== undefined && matchingTotal > selectedCount
      ? () => {
          if (!selectAllMatching) return table.toggleAllRowsSelected(true)
          selectAllMatching.onSelectAll()
          setMatchingAll(true)
        }
      : undefined
  const priority = mobile === "priority"

  const tableRows = (
    <>
      {caption && <TableCaption className="sr-only">{caption}</TableCaption>}
      <TableHeader
        className={cn(
          // Opaque while it sticks: the page's background, or the card's inside a card. Static
          // below 480 px of height, where a sticky header would take too much of the box.
          virtualConfig &&
            "sticky top-0 z-(--z-sticky) bg-background in-data-[slot=card]:bg-card [@media(max-height:479px)]:static",
          tableHeaderClassName
        )}
      >
        <IGRPDataTableHeaderRows table={table} layout={layout} indexRows={!!virtualConfig} priority={priority} />
      </TableHeader>
      <TableBody className={cn(tableBodyClassName)}>
        <IGRPDataTableBodyRows
          table={table}
          layout={layout}
          emptyColSpan={allColumns.length}
          notFoundLabel={resolvedNotFoundLabel}
          emptyState={emptyState}
          renderSubComponent={renderSubComponent}
          onRowClick={onRowClick}
          priority={priority}
          virtual={
            virtualConfig && {
              items: virtualizer.getVirtualItems(),
              totalSize: virtualizer.getTotalSize(),
              firstRowIndex: headerRowCount + rowOffset + 1,
              openBefore,
              measureElement: virtualizer.measureElement,
            }
          }
        />
      </TableBody>
      <tbody aria-hidden="true">
        <tr className={cn("h-1")} />
      </tbody>
    </>
  )

  const scrollFrame = {
    "data-slot": "table-scroll",
    "data-scroll-start": edges.start || undefined,
    "data-scroll-end": edges.end || undefined,
  }
  const tableBox = virtualConfig ? (
    <div {...scrollFrame} className={cn("group/scroll relative overflow-hidden rounded-inner border bg-card")}>
      {/* The box itself scrolls, so the sticky header holds; `Table` would add its own
          overflow wrapper in between. */}
      <div
        ref={attachScrollBox}
        className={cn("relative scroll-pt-(--igrp-table-head-h) overflow-auto [@media(max-height:479px)]:scroll-pt-0")}
        style={{ maxHeight }}
      >
        <table
          data-slot="table"
          className={cn("w-full caption-bottom text-sm", igrpDataTableTableClassName(layout), tableClassName)}
          // The empty state is one row too.
          aria-rowcount={headerRowCount + Math.max(totalRows, 1) + openDetails}
        >
          {tableRows}
        </table>
      </div>
      <IGRPDataTableScrollShadows />
    </div>
  ) : (
    <div {...scrollFrame} className={cn("group/scroll relative overflow-hidden rounded-inner border bg-card")}>
      {/* `Table`'s own scroll box, named and focusable so it scrolls with the keyboard. */}
      <div
        ref={attachScrollBox}
        data-slot="table-container"
        role="region"
        aria-label={i18n.dataTableMobile.scrollRegion}
        // A scroll box must take focus to scroll with the keyboard (WCAG 2.1.1, axe scrollable-region-focusable).
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="relative w-full overflow-x-auto focus-visible:focus-ring focus-visible:outline-offset-[-2px]"
      >
        <table
          data-slot="table"
          className={cn("w-full caption-bottom text-sm", igrpDataTableTableClassName(layout), tableClassName)}
        >
          {tableRows}
        </table>
      </div>
      <IGRPDataTableScrollShadows />
    </div>
  )

  return (
    <div className={cn("flex flex-col gap-4", className)} id={ref}>
      {hasBulk && (
        <IGRPDataTableBulkBar
          table={table}
          actions={bulkActions}
          selectedCount={selectedCount}
          total={matchingTotal}
          allMatching={allMatching}
          onSelectAllMatching={onSelectAllMatching}
          failedCount={failedCount}
          onFailed={setFailedCount}
        />
      )}
      {showFilters || toolbar ? (
        <div
          // The bulk bar takes its place; hidden, not unmounted, so the controls keep their state.
          hidden={bulkShown}
          className={cn(
            "flex flex-col gap-3 md:flex-1 md:flex-row md:items-center md:justify-between",
            filterClassName
          )}
        >
          <div className="flex flex-col gap-2 md:flex-row">
            {showFilters &&
              (isServerSide ? (
                serverFilterComponent
              ) : (
                <IGRPDataTableClientFilter
                  table={table}
                  filterList={clientFilters || []}
                  filterLabel={resolvedClearLabel}
                  onFiltersCleared={onFiltersCleared}
                />
              ))}
            {showFilters && filterDescriptors.length > 0 && (
              <div className={cn("flex flex-col gap-2 md:flex-row md:items-center")}>
                {filterDescriptors.map(({ columnId, descriptor }) => {
                  const column = table.getColumn(columnId)
                  if (!column) return null

                  switch (descriptor.type) {
                    case "input":
                      return (
                        <IGRPDataTableFilterInput
                          key={columnId}
                          column={column}
                          placeholder={descriptor.placeholder}
                          ariaLabel={descriptor.ariaLabel}
                        />
                      )
                    case "select":
                      return (
                        <IGRPDataTableFilterSelect
                          key={columnId}
                          column={column}
                          placeholder={descriptor.placeholder}
                          options={descriptor.options ?? []}
                          ariaLabel={descriptor.ariaLabel}
                        />
                      )
                    case "faceted":
                      return (
                        <IGRPDataTableFilterFaceted
                          key={columnId}
                          column={column}
                          placeholder={descriptor.placeholder}
                          options={descriptor.options ?? []}
                        />
                      )
                    case "date":
                      return (
                        <IGRPDataTableFilterDate key={columnId} column={column} placeholder={descriptor.placeholder} />
                      )
                    case "range":
                      return <IGRPDataTableFilterMinMax key={columnId} column={column} />
                    case "dropdown":
                      return (
                        <IGRPDataTableFilterDropdown
                          key={columnId}
                          column={column}
                          placeholder={descriptor.placeholder}
                          options={descriptor.options ?? []}
                        />
                      )
                    default:
                      return descriptor.render?.(column) ?? null
                  }
                })}
              </div>
            )}
            {toolbar}
          </div>

          {showToggleColumn && (
            <IGRPDataTableToggleVisibility table={table} label={toggleLabel} optionsLabel={toggleOptionsLabel} />
          )}
        </div>
      ) : null}

      {error}
      {loading ? (
        <IGRPLoadingState
          variant="table"
          columns={table.getVisibleLeafColumns().length}
          label={loadingLabel ?? i18n.loadingSpinner.label}
          className="rounded-inner border bg-card p-4"
        />
      ) : mobile === "cards" ? (
        <>
          {/* The server renders both and CSS picks, so nothing flashes; after hydration only the
              one that shows stays, so no cell renders twice. */}
          {wide !== false && <div className={cn(wide === null && "hidden sm:block")}>{tableBox}</div>}
          {wide !== true && (
            <IGRPDataTableCards
              table={table}
              rowTitle={rowTitle}
              onRowClick={onRowClick}
              emptyState={emptyState}
              notFoundLabel={resolvedNotFoundLabel}
              virtual={virtualConfig && { maxHeight, estimateHeight: virtualConfig.estimateCardHeight }}
            />
          )}
        </>
      ) : (
        tableBox
      )}

      {/* Against the smallest of the options and the current size: picking a size >= the row
          count must not hide the selector that would undo it, and a default size below every
          option must still page. */}
      {table.getRowCount() > Math.min(pageSize, ...pageSizeOptions) &&
        showPagination &&
        (isNumericPagination || pagination?.type === "numeric" ? (
          <IGRPDataTablePaginationNumeric
            table={table}
            pageSize={pageSizeOptions}
            className={paginationClassName}
            itemNoun={pagination?.itemNoun}
            pending={pagination?.pending}
            showFirstLast={pagination?.showFirstLast}
          />
        ) : (
          <IGRPDataTablePagination
            table={table}
            pageSize={pageSizeOptions}
            className={paginationClassName}
            itemNoun={pagination?.itemNoun}
            pending={pagination?.pending}
          />
        ))}
    </div>
  )
}

export { IGRPDataTable, type IGRPDataTableProps }
