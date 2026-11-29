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
import { igrpFormatMessage, useIGRPi18n } from "../../../i18n/index.js"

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
}

/**
 * Pagination with prev/next buttons and page size selector.
 */
function IGRPDataTablePagination<TData extends RowData>({
  table,
  pageSize = [50, 100, 150, 200],
  className,
}: IGRPDataTablePaginationProps<TData>) {
  const i18n = useIGRPi18n()
  const id = useId()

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
        <p className={cn("text-[13px] whitespace-nowrap text-muted-foreground")} aria-live="polite">
          {start}–{end} {i18n.dataTable.rangeOf} {table.getRowCount()}
        </p>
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
                disabled={!table.getCanPreviousPage()}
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
                disabled={!table.getCanPreviousPage()}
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
                disabled={!table.getCanNextPage()}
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
                disabled={!table.getCanNextPage()}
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
}: IGRPDataTablePaginationProps<TData>) {
  const i18n = useIGRPi18n()
  const id = useId()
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
      <p className={cn("flex-1 text-[13px] whitespace-nowrap text-muted-foreground")} aria-live="polite">
        {start}–{end} {i18n.dataTable.rangeOf} {table.getRowCount()}
      </p>

      <div className={cn("grow")}>
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <Button
                type="button"
                variant="ghost"
                className={cn(stepButton)}
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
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
                disabled={!table.getCanNextPage()}
              >
                {i18n.dataTable.next}
                <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
              </Button>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>

      <div className={cn("flex flex-1 justify-end")}>
        <Select
          value={table.store.state.pagination.pageSize.toString()}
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
