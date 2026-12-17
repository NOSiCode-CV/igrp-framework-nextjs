"use client"
"use no memo"

import { useId } from "react"
import { type Table, type RowData } from "./tanstack.js"
import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight } from "lucide-react"

import { Label } from "../../primitives/label.js"
import { Button } from "../../primitives/button.js"
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from "../../primitives/pagination.js"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "../../primitives/select.js"
import { usePagination } from "./hooks/use-pagination.js"
import { cn } from "../cn.js"
import { igrpFormatMessage, useIGRPi18n, useIGRPLocale } from "../../../i18n/index.js"
import { igrpNumberFormat } from "../../../lib/intl.js"
import type { IGRPDataTableItemNoun } from "./types.js"

/**
 * Props for the IGRPDataTablePagination components.
 * @see IGRPDataTablePagination
 * @see IGRPDataTablePaginationNumeric
 */
interface IGRPDataTablePaginationProps<TData extends RowData> {
  /** TanStack Table instance. */
  table: Table<TData>
  /** Page size options. */
  pageSize?: number[]
  /** Additional CSS classes. */
  className?: string
  /** Appended to the range line, singular when the total is 1: «1 de 1 evento». */
  itemNoun?: IGRPDataTableItemNoun
  /** Disables every control, e.g. while the next page loads; the range line stays. */
  pending?: boolean
  /** Numeric pagination only: first and last page buttons around previous and next. */
  showFirstLast?: boolean
}

/** «1–20 de 12.345 eventos», «1 de 1 evento»: numbers in the locale's grouping, a single row without a range. */
function IGRPRangeLine({
  start,
  end,
  total,
  itemNoun,
  className,
}: {
  start: number
  end: number
  total: number
  itemNoun?: IGRPDataTableItemNoun
  className?: string
}) {
  const i18n = useIGRPi18n()
  const number = igrpNumberFormat(useIGRPLocale())
  const range = start === end && start > 0 ? number.format(start) : `${number.format(start)}–${number.format(end)}`
  const noun = itemNoun && (total === 1 ? itemNoun.one : itemNoun.other)
  return (
    <p className={className} aria-live="polite">
      {[range, i18n.dataTable.rangeOf, number.format(total), noun].filter(Boolean).join(" ")}
    </p>
  )
}

/**
 * Pagination with prev/next buttons and page size selector.
 */
function IGRPDataTablePagination<TData extends RowData>({
  table,
  pageSize = [50, 100, 150, 200],
  className,
  itemNoun,
  pending = false,
}: IGRPDataTablePaginationProps<TData>) {
  const i18n = useIGRPi18n()
  const id = useId()
  const canPrevious = !pending && table.getCanPreviousPage()
  const canNext = !pending && table.getCanNextPage()

  const rowCount = table.getRowCount()
  const start = rowCount === 0 ? 0 : table.store.state.pagination.pageIndex * table.store.state.pagination.pageSize + 1
  const end = table.getCanNextPage()
    ? table.store.state.pagination.pageIndex * table.store.state.pagination.pageSize +
      table.store.state.pagination.pageSize
    : rowCount
  return (
    <div className={cn("flex flex-wrap items-center justify-end gap-x-6 gap-y-2 px-2 max-sm:gap-x-3", className)}>
      <div className={cn("flex grow items-center justify-end gap-3")}>
        <Label htmlFor={id} className={cn("max-sm:sr-only")}>
          {i18n.dataTable.rowsPerPage}
        </Label>
        <Select
          value={table.store.state.pagination.pageSize.toString()}
          disabled={pending}
          onValueChange={(value) => {
            table.setPageSize(Number(value))
          }}
        >
          <SelectTrigger id={id} className={cn("w-fit whitespace-nowrap")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent
            className={cn(
              "[&_*[role=option]]:ps-2 [&_*[role=option]]:pe-8 [&_*[role=option]>span]:start-auto [&_*[role=option]>span]:end-2"
            )}
          >
            <SelectGroup>
              {pageSize.map((p) => (
                <SelectItem key={p} value={p.toString()}>
                  {p}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className={cn("text-sm whitespace-nowrap text-muted-foreground")}>
        <IGRPRangeLine
          start={start}
          end={end}
          total={rowCount}
          itemNoun={itemNoun}
          className={cn("text-[13px] whitespace-nowrap text-muted-foreground")}
        />
      </div>

      <div>
        <Pagination>
          <PaginationContent>
            <PaginationItem className="max-sm:hidden">
              <Button
                type="button"
                size="icon"
                variant="outline"
                className={cn("disabled:pointer-events-none disabled:opacity-50")}
                onClick={() => table.setPageIndex(0)}
                disabled={!canPrevious}
                aria-label={i18n.dataTable.firstPage}
              >
                <ChevronFirst size={16} aria-hidden="true" />
              </Button>
            </PaginationItem>

            <PaginationItem>
              <Button
                type="button"
                size="icon"
                variant="outline"
                className={cn("disabled:pointer-events-none disabled:opacity-50")}
                onClick={() => table.previousPage()}
                disabled={!canPrevious}
                aria-label={i18n.dataTable.previousPage}
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </Button>
            </PaginationItem>

            <PaginationItem>
              <Button
                type="button"
                size="icon"
                variant="outline"
                className={cn("disabled:pointer-events-none disabled:opacity-50")}
                onClick={() => table.nextPage()}
                disabled={!canNext}
                aria-label={i18n.dataTable.nextPage}
              >
                <ChevronRight size={16} aria-hidden="true" />
              </Button>
            </PaginationItem>

            <PaginationItem className="max-sm:hidden">
              <Button
                type="button"
                size="icon"
                variant="outline"
                className={cn("disabled:pointer-events-none disabled:opacity-50")}
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!canNext}
                aria-label={i18n.dataTable.lastPage}
              >
                <ChevronLast size={16} aria-hidden="true" />
              </Button>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  )
}

/**
 * Pagination with numeric page buttons and page size selector.
 */
function IGRPDataTablePaginationNumeric<TData extends RowData>({
  table,
  pageSize = [50, 100, 150, 200],
  className,
  itemNoun,
  pending = false,
  showFirstLast = false,
}: IGRPDataTablePaginationProps<TData>) {
  const i18n = useIGRPi18n()
  const id = useId()
  const canPrevious = !pending && table.getCanPreviousPage()
  const canNext = !pending && table.getCanNextPage()
  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: table.store.state.pagination.pageIndex + 1,
    totalPages: table.getPageCount(),
    paginationItemsToDisplay: 5,
  })

  const { pageIndex, pageSize: size } = table.store.state.pagination
  const start = pageIndex * size + 1
  const end = Math.min((pageIndex + 1) * size, table.getRowCount())
  // Canvas «Identidades v3»: the range on the left, text buttons for previous and next, 30px pages.
  const pageButton = "size-[30px] rounded-control"
  const stepButton = "h-[30px] gap-1 px-2 text-foreground disabled:pointer-events-none disabled:opacity-50"

  return (
    <div id={id} className={cn("flex items-center justify-between gap-3 max-sm:flex-col", className)}>
      <IGRPRangeLine
        start={start}
        end={end}
        total={table.getRowCount()}
        itemNoun={itemNoun}
        className={cn("flex-1 text-[13px] whitespace-nowrap text-muted-foreground")}
      />

      <div className={cn("grow")}>
        <Pagination>
          <PaginationContent>
            {showFirstLast && (
              <PaginationItem>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className={cn(pageButton, "disabled:pointer-events-none disabled:opacity-50")}
                  onClick={() => table.setPageIndex(0)}
                  disabled={!canPrevious}
                  aria-label={i18n.dataTable.firstPage}
                >
                  <ChevronFirst size={16} aria-hidden="true" />
                </Button>
              </PaginationItem>
            )}
            <PaginationItem>
              <Button
                type="button"
                variant="ghost"
                className={cn(stepButton)}
                onClick={() => table.previousPage()}
                disabled={!canPrevious}
              >
                <ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />
                {i18n.dataTable.previous}
              </Button>
            </PaginationItem>

            {showLeftEllipsis && (
              <PaginationItem>
                <PaginationEllipsis />
              </PaginationItem>
            )}

            {pages.map((page) => {
              const isActive = page === table.store.state.pagination.pageIndex + 1
              return (
                <PaginationItem key={page}>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className={cn(pageButton, isActive && "border-input bg-transparent font-bold")}
                    disabled={pending && !isActive}
                    onClick={() => table.setPageIndex(page - 1)}
                    aria-current={isActive ? "page" : undefined}
                    aria-label={igrpFormatMessage(i18n.dataTable.goToPage, { page })}
                  >
                    {page}
                  </Button>
                </PaginationItem>
              )
            })}

            {showRightEllipsis && (
              <PaginationItem>
                <PaginationEllipsis />
              </PaginationItem>
            )}

            <PaginationItem>
              <Button
                type="button"
                variant="ghost"
                className={cn(stepButton)}
                onClick={() => table.nextPage()}
                disabled={!canNext}
              >
                {i18n.dataTable.next}
                <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
              </Button>
            </PaginationItem>
            {showFirstLast && (
              <PaginationItem>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className={cn(pageButton, "disabled:pointer-events-none disabled:opacity-50")}
                  onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                  disabled={!canNext}
                  aria-label={i18n.dataTable.lastPage}
                >
                  <ChevronLast size={16} aria-hidden="true" />
                </Button>
              </PaginationItem>
            )}
          </PaginationContent>
        </Pagination>
      </div>

      <div className={cn("flex flex-1 justify-end")}>
        <Select
          value={table.store.state.pagination.pageSize.toString()}
          disabled={pending}
          onValueChange={(value) => {
            table.setPageSize(Number(value))
          }}
        >
          {/* Select's root renders no element, so the name belongs on the trigger. */}
          <SelectTrigger
            id={`${id}-page-size`}
            aria-label={i18n.dataTable.resultsPerPage}
            className={cn("w-fit whitespace-nowrap")}
          >
            <SelectValue placeholder={i18n.dataTable.resultsPerPagePlaceholder} />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {pageSize.map((p) => (
                <SelectItem key={p} value={p.toString()}>
                  {p} {i18n.dataTable.perPageSuffix}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}

export { IGRPDataTablePagination, IGRPDataTablePaginationNumeric, type IGRPDataTablePaginationProps }
