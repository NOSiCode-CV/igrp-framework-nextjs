import {
  columnFacetingFeature,
  columnFilteringFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createExpandedRowModel,
  createFacetedMinMaxValues,
  createFacetedRowModel,
  createFacetedUniqueValues,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFns,
  rowExpandingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFns,
  tableFeatures,
} from "@tanstack/react-table"
import type {
  Cell as TanstackCell,
  CellContext as TanstackCellContext,
  Column as TanstackColumn,
  ColumnDef as TanstackColumnDef,
  ColumnHelper as TanstackColumnHelper,
  FilterFn as TanstackFilterFn,
  Header as TanstackHeader,
  HeaderContext as TanstackHeaderContext,
  HeaderGroup as TanstackHeaderGroup,
  Row as TanstackRow,
  RowData,
  Table as TanstackTable,
  TableOptions as TanstackTableOptions,
} from "@tanstack/react-table"

/**
 * The TanStack Table v9 features every `IGRPDataTable` registers. v9 exposes an API only when its
 * feature is registered, so a column or cell that calls `getFacetedUniqueValues()` or `getSize()`
 * needs the matching feature here. The full `filterFns`/`sortFns` registries keep v8 behaviour: a
 * column's `filterFn: "auto"` and built-in names such as `"includesString"` resolve as before.
 */
export const igrpDataTableFeatures = tableFeatures({
  columnFilteringFeature,
  columnFacetingFeature,
  columnVisibilityFeature,
  columnSizingFeature,
  rowSortingFeature,
  rowExpandingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  expandedRowModel: createExpandedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  facetedRowModel: createFacetedRowModel(),
  facetedMinMaxValues: createFacetedMinMaxValues(),
  facetedUniqueValues: createFacetedUniqueValues(),
  filterFns,
  sortFns,
})

/** The feature set of every `IGRPDataTable`, the first generic of every TanStack v9 type. */
export type IGRPDataTableFeatures = typeof igrpDataTableFeatures

// TanStack v9 types with the IGRP feature set filled in, so they keep their v8 generics:
// `ColumnDef<Row>` written against v8 still compiles when imported from the design system.
export type ColumnDef<TData extends RowData, TValue = unknown> = TanstackColumnDef<IGRPDataTableFeatures, TData, TValue>
export type Column<TData extends RowData, TValue = unknown> = TanstackColumn<IGRPDataTableFeatures, TData, TValue>
export type Row<TData extends RowData> = TanstackRow<IGRPDataTableFeatures, TData>
export type Cell<TData extends RowData, TValue = unknown> = TanstackCell<IGRPDataTableFeatures, TData, TValue>
export type Header<TData extends RowData, TValue = unknown> = TanstackHeader<IGRPDataTableFeatures, TData, TValue>
export type HeaderGroup<TData extends RowData> = TanstackHeaderGroup<IGRPDataTableFeatures, TData>
export type CellContext<TData extends RowData, TValue = unknown> = TanstackCellContext<
  IGRPDataTableFeatures,
  TData,
  TValue
>
export type HeaderContext<TData extends RowData, TValue = unknown> = TanstackHeaderContext<
  IGRPDataTableFeatures,
  TData,
  TValue
>
export type Table<TData extends RowData> = TanstackTable<IGRPDataTableFeatures, TData>
export type TableOptions<TData extends RowData> = TanstackTableOptions<IGRPDataTableFeatures, TData>
export type FilterFn<TData extends RowData> = TanstackFilterFn<IGRPDataTableFeatures, TData>
export type ColumnHelper<TData extends RowData> = TanstackColumnHelper<IGRPDataTableFeatures, TData>

export type {
  ColumnFiltersState,
  ColumnVisibilityState,
  // v8 name, kept so apps that import it from the design system still compile.
  ColumnVisibilityState as VisibilityState,
  ExpandedState,
  OnChangeFn,
  PaginationState,
  RowData,
  RowSelectionState,
  SortingState,
  Updater,
} from "@tanstack/react-table"
