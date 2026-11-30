"use client"
// `table` keeps its identity across renders, so compiler memoization would freeze the count.
"use no memo"

import { type ReactElement, useState } from "react"
import type { Table, RowData } from "./tanstack.js"

import { igrpFormatMessage, useIGRPi18n, useIGRPLocale } from "../../../i18n/index.js"
import { cn } from "../cn.js"
import { IGRPButton } from "../button.js"
import type { IGRPDataTableBulkAction } from "./types.js"

interface IGRPDataTableBulkBarProps<TData extends RowData> {
  table: Table<TData>
  actions: IGRPDataTableBulkAction<TData>[]
  selectedCount: number
  /** Rows matching the query, beyond the page. */
  total?: number
  /** Every matching row is selected. */
  allMatching: boolean
  /** Set while «Selecionar todos os {total}» is on offer. */
  onSelectAllMatching?: () => void
  /** Rows the last action could not change. */
  failedCount: number
  onFailed: (count: number) => void
}

/**
 * The bar that takes the toolbar's place while rows are selected (canvas «Ações em lote»).
 * The status region stays mounted with no selection, so the first count is announced.
 */
function IGRPDataTableBulkBar<TData extends RowData>({
  table,
  actions,
  selectedCount,
  total,
  allMatching,
  onSelectAllMatching,
  failedCount,
  onFailed,
}: IGRPDataTableBulkBarProps<TData>): ReactElement {
  const i18n = useIGRPi18n()
  const locale = useIGRPLocale()
  const t = i18n.dataTableBulk
  const [busy, setBusy] = useState<string | null>(null)
  const [errored, setErrored] = useState(false)
  const shown = selectedCount > 0

  const countText = !shown
    ? ""
    : allMatching && total !== undefined
      ? igrpFormatMessage(t.allSelected, { total }, locale)
      : selectedCount === 1
        ? t.selectedOne
        : total !== undefined
          ? igrpFormatMessage(t.selectedOf, { count: selectedCount, total }, locale)
          : igrpFormatMessage(t.selected, { count: selectedCount }, locale)

  // Promise handlers, not try/catch/finally: the React Compiler can lower neither `finally` nor `?.` in a try.
  const run = (action: IGRPDataTableBulkAction<TData>) => {
    setBusy(action.id)
    setErrored(false)
    const rows = table.getSelectedRowModel().flatRows.map((row) => row.original)
    return Promise.resolve()
      .then(() => action.onAction(rows))
      .then(
        (result) => {
          const failed = result?.failed ?? []
          // Through TanStack, so onRowSelectionChange hears it like any other change.
          table.setRowSelection(Object.fromEntries(failed.map((row) => [row.id, true])))
          onFailed(failed.length)
          setBusy(null)
        },
        (error: unknown) => {
          // The selection stays, so the user can try again; the catalog text, never `error.message`.
          setErrored(true)
          if (typeof globalThis.reportError === "function") globalThis.reportError(error)
          else console.error("IGRPDataTable bulk action failed:", error)
          setBusy(null)
        }
      )
  }

  // Destructive actions last; the sort is stable, so the caller's order holds otherwise.
  const ordered = [...actions].sort((a, b) => Number(a.tone === "destructive") - Number(b.tone === "destructive"))

  return (
    <div
      role={shown ? "group" : undefined}
      aria-label={shown ? t.toolbar : undefined}
      className={cn(
        shown ? "flex flex-wrap items-center gap-2.5 rounded-inner border bg-accent px-3 py-2" : "contents"
      )}
    >
      <p role="status" className={cn(shown ? "flex flex-wrap gap-x-2.5 text-sm font-semibold" : "sr-only")}>
        <span>{countText}</span>
        {shown && errored && <span className="font-normal text-destructive">{i18n.alertDialog.error}</span>}
        {shown && failedCount > 0 && (
          <span className="font-normal text-destructive">
            {failedCount === 1 ? t.failedOne : igrpFormatMessage(t.failed, { count: failedCount }, locale)}
          </span>
        )}
      </p>
      {shown && (
        <>
          {onSelectAllMatching && total !== undefined && (
            <IGRPButton variant="link" size="sm" onClick={onSelectAllMatching}>
              {igrpFormatMessage(t.selectAll, { total }, locale)}
            </IGRPButton>
          )}
          <div className="flex flex-wrap items-center gap-2.5 sm:ml-auto">
            {ordered.map((action) => (
              <IGRPButton
                key={action.id}
                size="sm"
                variant={action.tone === "destructive" ? "destructive" : "outline"}
                showIcon={!!action.iconName}
                iconName={action.iconName}
                loading={busy === action.id}
                disabled={busy !== null && busy !== action.id}
                onClick={() => void run(action)}
              >
                {action.label}
              </IGRPButton>
            ))}
            <IGRPButton
              variant="ghost"
              size="sm"
              disabled={busy !== null}
              onClick={() => table.resetRowSelection(true)}
            >
              {t.clear}
            </IGRPButton>
          </div>
        </>
      )}
    </div>
  )
}

export { IGRPDataTableBulkBar, type IGRPDataTableBulkBarProps }
