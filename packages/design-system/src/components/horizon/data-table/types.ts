import type { ReactNode } from "react"
import type { CellData, TableFeatures } from "@tanstack/react-table"
import type { Row, RowData } from "./tanstack.js"
import type { IGRPIconName } from "../icon/index.js"

// ─── Actions ────────────────────────────────────────────────────────────────

export type IGRPDataTableActionType = "link" | "alert" | "modal" | "custom"

export interface IGRPDataTableActionBase<TData extends RowData> {
  type: IGRPDataTableActionType
  label: string
  icon?: IGRPIconName
  hidden?: (row: Row<TData>) => boolean
  disabled?: (row: Row<TData>) => boolean
}

export interface IGRPDataTableActionLink<TData extends RowData> extends IGRPDataTableActionBase<TData> {
  type: "link"
  href: (row: Row<TData>) => string
}

export interface IGRPDataTableActionAlert<TData extends RowData> extends IGRPDataTableActionBase<TData> {
  type: "alert"
  title: string
  description?: string
  onConfirm: (row: Row<TData>) => void | Promise<void>
}

/**
 * Renders a modal dialog, triggered by an icon button inline (≤2 actions) or a menu item
 * in the dropdown (>2). In both, `close` closes the dialog. The dialog shows a cancel
 * button; put your own submit/confirm controls in `render`.
 */
export interface IGRPDataTableActionModal<TData extends RowData> extends IGRPDataTableActionBase<TData> {
  type: "modal"
  render: (row: Row<TData>, close: () => void) => ReactNode
}

/**
 * Renders `render(row)` as-is inline (≤2 actions). In the dropdown (>2) the returned element
 * becomes the menu item itself (its `onClick` runs on select), so return one element such as
 * an `IGRPButton`, and keep any overlay it opens outside the menu.
 */
export interface IGRPDataTableActionCustom<TData extends RowData> extends IGRPDataTableActionBase<TData> {
  type: "custom"
  render: (row: Row<TData>) => ReactNode
}

export type IGRPDataTableAction<TData extends RowData> =
  | IGRPDataTableActionLink<TData>
  | IGRPDataTableActionAlert<TData>
  | IGRPDataTableActionModal<TData>
  | IGRPDataTableActionCustom<TData>

// ─── Filter descriptors ──────────────────────────────────────────────────────

export type IGRPDataTableFilterType = "input" | "select" | "dropdown" | "faceted" | "date" | "range"

export interface IGRPDataTableFilterDescriptor {
  type: IGRPDataTableFilterType
  placeholder?: string
  /** Accessible label for the input and select filters (type "input" | "select"). */
  ariaLabel?: string
  options?: { label: string; value: string }[]
  render?: (column: unknown) => ReactNode
}

// ─── Pagination ──────────────────────────────────────────────────────────────

/** What the pagination's range line counts, e.g. `{ one: "evento", other: "eventos" }`: «1–20 de 12.345 eventos». */
export type IGRPDataTableItemNoun = { one: string; other: string }

export interface IGRPDataTablePaginationConfig {
  type?: "simple" | "numeric"
  pageSizeOptions?: number[]
  defaultPageSize?: number
  /**
   * 0-based page to show, e.g. read from the URL of a server-paginated list. Seeds the table and,
   * when it changes, moves it there (back/forward). The pager still moves on its own and reports
   * through `onQueryChange`; sorting or filtering still returns to page 0.
   */
  pageIndex?: number
  /** Appended to the range line, singular when the total is 1: «1 de 1 evento». */
  itemNoun?: IGRPDataTableItemNoun
  /** Disables the pagination controls, e.g. while the next page loads (`onQueryChange`). */
  pending?: boolean
  /** `type: "numeric"`: first and last page buttons. The simple pagination always has them. */
  showFirstLast?: boolean
}

// ─── Virtualization ──────────────────────────────────────────────────────────

/** Options for `IGRPDataTable`'s `virtualize`. */
export interface IGRPDataTableVirtualizeConfig {
  /** Height of the scrolling box, in px. Default 600. */
  maxHeight?: number
  /** Row height to plan with before a row is measured, in px. Default 45. */
  estimateRowHeight?: number
  /** `mobile="cards"`: card height to plan with before a card is measured, in px. Default 120. */
  estimateCardHeight?: number
}

// ─── Server-side query ───────────────────────────────────────────────────────

export interface IGRPDataTableQuery {
  page: number
  pageSize: number
  sorting: { id: string; desc: boolean }[]
  filters: { id: string; value: unknown }[]
}

/** Pagination state a server-driven table renders; the parent owns it. */
export interface IGRPServerPaginationState {
  /** 0-based. */
  pageIndex: number
  pageSize: number
  totalElements: number
  totalPages: number
}

// ─── Column layout ──────────────────────────────────────────────────────────

export interface IGRPDataTableColumnMeta {
  /** Marks the row-actions column: nowrap, and shrink-to-fit under layout "auto". */
  isActionsColumn?: boolean
  /** Replaces the default cell classes (`truncate`/wrap, or the actions classes). */
  cellClassName?: string
  /** A number column: header and cells right aligned, digits in equal widths (`tabular-nums`). */
  numeric?: boolean
  /**
   * With `mobile="priority"`: 3 hides below `lg`, 2 below `md`; 1 (or none) never hides.
   */
  priority?: 1 | 2 | 3
  /** With `mobile="cards"`: the label of this column's value in a card (default: the header text). */
  mobileLabel?: string
  /** With `mobile="cards"`: this column (a status badge) shows under the card title, without a label. */
  mobileStatus?: boolean
  /** With `mobile="cards"`: this column is the card title (default: the first visible data column). */
  mobileTitle?: boolean
}

export type IGRPDataTableLayout = "auto" | "fixed"

/**
 * How the table fits a narrow screen. "scroll": it scrolls sideways in a focusable region.
 * "priority": columns hide by `meta.priority`. "cards": below `sm` each row is a card.
 */
export type IGRPDataTableMobile = "scroll" | "cards" | "priority"

// ─── Bulk actions ────────────────────────────────────────────────────────────

/** What a bulk action reports: the rows (by row id) it could not change. */
export interface IGRPBulkResult {
  failed: { id: string; reason?: string }[]
}

/** An action on every selected row (canvas «Ações em lote»). Confirmation and reason are the caller's. */
export interface IGRPDataTableBulkAction<TData extends RowData> {
  id: string
  label: string
  iconName?: IGRPIconName
  /** "destructive" actions render last, in the destructive style. */
  tone?: "default" | "destructive"
  /**
   * Gets the selected rows. Resolve to `{ failed }` to keep those rows selected; every other
   * row is deselected.
   */
  onAction: (rows: TData[]) => void | Promise<IGRPBulkResult | void>
}

/** Server data: every row matching the query, beyond the page. */
export interface IGRPDataTableSelectAllMatching {
  total: number
  /** Called when the user picks «Selecionar todos os {total}». */
  onSelectAll: () => void
}

declare module "@tanstack/react-table" {
  // TanStack v9 signature: the feature set comes first.
  /* eslint-disable @typescript-eslint/no-unused-vars -- TanStack's signature */
  interface ColumnMeta<
    TFeatures extends TableFeatures,
    TData extends RowData,
    TValue extends CellData = CellData,
  > extends IGRPDataTableColumnMeta {
    /* eslint-enable @typescript-eslint/no-unused-vars */
    // Without it the all-optional interface is a weak type, and a consumer's own
    // meta keys (`meta: { align: "right" }`) fail with TS2353.
    [key: string]: unknown
  }
}
