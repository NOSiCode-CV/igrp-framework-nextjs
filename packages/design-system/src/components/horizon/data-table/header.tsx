"use client"
// `column`/`table` keep their identity across renders, so compiler memoization would freeze sort and selection state.
"use no memo"

import { type Column, type Table, type RowData } from "./tanstack.js"
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronDown, ChevronsUpDown, ChevronUp } from "lucide-react"

import { Button } from "../../primitives/button.js"
import { Checkbox } from "../../primitives/checkbox.js"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../primitives/dropdown-menu.js"

import { cn } from "../cn.js"
import { useIGRPi18n } from "../../../i18n/index.js"

/**
 * Props for data table header components.
 * @see IGRPDataTableHeaderSortToggle
 * @see IGRPDataTableHeaderSortDropdown
 * @see IGRPDataTableHeaderRowsSelect
 */
interface IGRPDataTableHeaderProps<T extends RowData> {
  /** TanStack Table instance. */
  table: Table<T>
  /** Column for sorting/selection. */
  column: Column<T, unknown>
  /** Header title. */
  title: string
}

/** Sortable header with inline toggle (click to cycle asc/desc). */
function IGRPDataTableHeaderSortToggle<T extends RowData>({
  column,
  title,
  className,
  ...props
}: Omit<IGRPDataTableHeaderProps<T>, "table"> & React.ComponentProps<"div">) {
  const i18n = useIGRPi18n()
  const canSort = column.getCanSort()
  const isSorted = column.getIsSorted()

  return (
    <div className={cn(className)} {...props}>
      {canSort ? (
        <Button
          type="button"
          variant="ghost"
          onClick={(e) => column.toggleSorting(undefined, e.shiftKey)}
          className={cn("px-0 py-0 has-[>svg]:px-0 data-[state=open]:bg-accent")}
          title={i18n.dataTable.sortLabel}
          size="sm"
        >
          <span>{title}</span>

          {isSorted === "asc" ? (
            <ChevronUp className={cn("ms-2 text-muted-foreground")} />
          ) : isSorted === "desc" ? (
            <ChevronDown className={cn("ms-2 text-muted-foreground")} />
          ) : (
            <ArrowUpDown className={cn("ms-2 text-muted-foreground")} />
          )}
        </Button>
      ) : (
        <span>{title}</span>
      )}
    </div>
  )
}

/** Sortable header with dropdown (Asc/Desc options). */
function IGRPDataTableHeaderSortDropdown<T extends RowData>({
  column,
  title,
  className,
  ...props
}: Omit<IGRPDataTableHeaderProps<T>, "table"> & React.ComponentProps<"div">) {
  const i18n = useIGRPi18n()
  const canSort = column.getCanSort()
  const isSorted = column.getIsSorted()

  const handleSortAsc = () => column.toggleSorting(false)
  const handleSortDesc = () => column.toggleSorting(true)

  return (
    <div className={cn(className)} {...props}>
      {canSort ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className={cn("data-[state=open]:border-accent data-[state=open]:bg-accent")}
            >
              <span>{title}</span>
              {isSorted === "desc" ? (
                <ArrowDown className={cn("ms-2 text-muted-foreground")} />
              ) : isSorted === "asc" ? (
                <ArrowUp className={cn("ms-2 text-muted-foreground")} />
              ) : (
                <ChevronsUpDown className={cn("ms-2 text-muted-foreground")} />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={handleSortAsc} aria-label={i18n.dataTable.sortAscending}>
                <ArrowUp className={cn("size-3.5 text-muted-foreground")} />
                {i18n.dataTable.sortAscendingShort}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleSortDesc} aria-label={i18n.dataTable.sortDescending}>
                <ArrowDown className={cn("size-3.5 text-muted-foreground")} />
                {i18n.dataTable.sortDescendingShort}
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <span>{title}</span>
      )}
    </div>
  )
}

/** Checkbox to select/deselect all rows on the current page. */
function IGRPDataTableHeaderRowsSelect<T extends RowData>({
  table,
  className,
  ...props
}: Omit<IGRPDataTableHeaderProps<T>, "column" | "title"> & React.ComponentProps<typeof Checkbox>) {
  const i18n = useIGRPi18n()
  return (
    <Checkbox
      checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
      onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
      aria-label={i18n.dataTable.selectAll}
      className={className}
      {...props}
    />
  )
}

/** Plain header with no sorting or selection. */
function IGRPDataTableHeaderDefault<T extends RowData>({
  title,
  className,
  ...props
}: Omit<IGRPDataTableHeaderProps<T>, "column" | "table"> & React.ComponentProps<"div">) {
  return (
    <div className={cn(className)} {...props}>
      {title}
    </div>
  )
}

export {
  IGRPDataTableHeaderSortToggle,
  IGRPDataTableHeaderSortDropdown,
  IGRPDataTableHeaderRowsSelect,
  IGRPDataTableHeaderDefault,
}
