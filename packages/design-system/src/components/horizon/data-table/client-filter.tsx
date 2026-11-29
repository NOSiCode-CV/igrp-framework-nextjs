"use client"
"use no memo"

import { type Column, type Table, type RowData } from "./tanstack.js"
import { Fragment, type JSX } from "react"

import { cn } from "../cn.js"
import { useFilterState } from "./hooks/use-filter-state.js"
import { IGRPButton } from "../button.js"

/**
 * Single filter config for client-side filtering.
 * @see IGRPDataTableClientFilter
 */
interface IGRPDataTableClientFilterListProps<TData extends RowData> {
  /** Column id to filter. */
  columnId: keyof TData
  /** Filter component receiving the column. */
  component: (props: { column: Column<TData, unknown> }) => JSX.Element
}

/**
 * Props for the IGRPDataTableClientFilter component.
 * @see IGRPDataTableClientFilter
 */
interface IGRPDataTableFilterClientProps<TData extends RowData> {
  /** TanStack Table instance. */
  table: Table<TData>
  /** Filter configurations. */
  filterList: IGRPDataTableClientFilterListProps<TData>[]
  /** Label for clear filters button. */
  filterLabel: string
  /** Optional callback invoked after all filters are cleared. */
  onFiltersCleared?: () => void
  className?: string
}

/**
 * Renders client-side filter components for each configured column.
 */
function IGRPDataTableClientFilter<TData extends RowData>({
  table,
  filterList,
  filterLabel,
  onFiltersCleared,
  className,
}: IGRPDataTableFilterClientProps<TData>) {
  const { isFiltered, handleClear } = useFilterState(table, onFiltersCleared)

  if (!filterList) return null

  return (
    <div className={cn("flex flex-col gap-2 md:flex-row md:items-center", className)}>
      {filterList.map(({ columnId, component }) => {
        const column = table.getColumn(columnId as string)
        return column && <Fragment key={columnId as string}>{component({ column })}</Fragment>
      })}

      {isFiltered && (
        <IGRPButton onClick={handleClear} variant="ghost" showIcon iconName="X">
          {filterLabel}
        </IGRPButton>
      )}
    </div>
  )
}

export { IGRPDataTableClientFilter, type IGRPDataTableFilterClientProps, type IGRPDataTableClientFilterListProps }
