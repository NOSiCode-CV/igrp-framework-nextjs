import type { CSSProperties } from "react"
import type { Column, RowData } from "./tanstack.js"

import type { IGRPDataTableColumnMeta, IGRPDataTableLayout } from "./types.js"

const actionsClassName = (layout: IGRPDataTableLayout): string =>
  layout === "auto" ? "w-px whitespace-nowrap" : "whitespace-nowrap"

export function igrpDataTableCellClassName(
  meta: IGRPDataTableColumnMeta | undefined,
  layout: IGRPDataTableLayout
): string {
  if (meta?.cellClassName) return meta.cellClassName
  if (meta?.isActionsColumn) return actionsClassName(layout)
  // Canvas «Densidade»: text wraps at every width and is never cut (an ellipsis needs a focusable
  // element, IGRPDataTableCellTooltip); numbers, dates and states never break.
  return meta?.numeric ? "text-right tabular-nums whitespace-nowrap" : "whitespace-normal wrap-anywhere"
}

export function igrpDataTableHeadClassName(
  meta: IGRPDataTableColumnMeta | undefined,
  layout: IGRPDataTableLayout
): string {
  if (meta?.isActionsColumn) return actionsClassName(layout)
  const base = layout === "fixed" ? "" : "lg:whitespace-normal"
  return meta?.numeric ? `${base} text-right`.trim() : base
}

export function igrpDataTableHeadStyle<TData extends RowData>(
  column: Column<TData, unknown>,
  layout: IGRPDataTableLayout
): CSSProperties | undefined {
  // No width here, so `w-px` on the actions column is not overridden.
  if (layout === "auto" && column.columnDef.meta?.isActionsColumn) return undefined
  return { width: `${column.getSize()}px` }
}

export function igrpDataTableTableClassName(layout: IGRPDataTableLayout): string {
  return layout === "fixed" ? "table-fixed" : ""
}

/** `meta.priority` as responsive visibility (for `mobile="priority"`). */
export function igrpDataTablePriorityClassName(meta: IGRPDataTableColumnMeta | undefined): string {
  if (meta?.priority === 3) return "hidden lg:table-cell"
  if (meta?.priority === 2) return "hidden md:table-cell"
  return ""
}
