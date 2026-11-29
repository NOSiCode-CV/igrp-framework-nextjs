"use client"
// `table` keeps its identity across renders, so compiler memoization would freeze `getState()`.
"use no memo"

import { useCallback } from "react"
import { type Table, type RowData } from "../tanstack.js"

function useFilterState<TData extends RowData>(
  table: Table<TData>,
  onFiltersCleared?: () => void
): { isFiltered: boolean; handleClear: () => void } {
  const isFiltered = table.store.state.columnFilters.length > 0

  const handleClear = useCallback(() => {
    table.resetColumnFilters()
    onFiltersCleared?.()
  }, [table, onFiltersCleared])

  return { isFiltered, handleClear }
}

export { useFilterState }
