"use client"
// `column` keeps its identity across renders, so compiler memoization would freeze its getters.
"use no memo"

import { useCallback, useId, useMemo, useRef, useState, useTransition } from "react"
import { type Column, type Table, type RowData } from "./tanstack.js"
import { cn } from "../cn.js"
import type { IGRPOptionsProps } from "../../../types.js"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "../../primitives/command.js"
import { Input } from "../../primitives/input.js"
import { Calendar } from "../../primitives/calendar.js"
import { Popover, PopoverContent, PopoverTrigger } from "../../primitives/popover.js"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "../../primitives/select.js"
import { IGRPFacetFilter } from "../facet-filter.js"
import { IGRPButton } from "../button.js"
import { IGRPIcon, type IGRPIconName } from "../icon/index.js"
import { igrpFormatMessage, useIGRPi18n, useIGRPLocale } from "../../../i18n/index.js"
import { igrpDateTimeFormat } from "../../../lib/intl.js"

/**
 * Base props for data table filter components.
 * @see IGRPDataTableFilterDropdown
 * @see IGRPDataTableFilterFaceted
 * @see IGRPDataTableFilterInput
 */
interface IGRPDataTableFilterProps<TData extends RowData> {
  /** Column to filter. */
  column?: Column<TData, unknown>
  /** Placeholder text. */
  placeholder?: string
  /** Clear date filter. */
  clearDates?: boolean
  /** Options for select/dropdown filters. */
  options?: IGRPOptionsProps[]
  /** Additional CSS classes. */
  className?: string
  /** Max placeholder (e.g. for min/max). */
  placeholderMax?: string
  /** Disable the filter. */
  disabled?: boolean
  /** Icon name. */
  iconName?: IGRPIconName | string
}

function formatDate(date: Date, locale: string): string {
  return igrpDateTimeFormat(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date)
}

/** Date range filter. Opens a popover with a range calendar. */
function IGRPDataTableFilterDate<TData extends RowData>({
  column,
  clearDates,
  placeholder,
}: Omit<IGRPDataTableFilterProps<TData>, "options" | "placeholderMax">) {
  const i18n = useIGRPi18n()
  const locale = useIGRPLocale()
  const resolvedPlaceholder = placeholder ?? i18n.dataTable.filterDatePlaceholder
  const value = column?.getFilterValue() as { from?: Date; to?: Date } | undefined

  // Controlled rather than remounted. `key={clearDates ? … : …}` tore down the
  // whole popover (and its portal, focus trap and animation state) just to close
  // it; closing it is all that was ever wanted.
  const [open, setOpen] = useState(false)
  const [lastClearDates, setLastClearDates] = useState(clearDates)
  if (lastClearDates !== clearDates) {
    setLastClearDates(clearDates)
    if (clearDates) setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <IGRPButton variant="outline" size="sm" className="justify-start">
          <IGRPIcon iconName="CalendarDays" />
          {value?.from
            ? value.to
              ? `${formatDate(value.from, locale)} – ${formatDate(value.to, locale)}`
              : formatDate(value.from, locale)
            : resolvedPlaceholder}
        </IGRPButton>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="range"
          selected={{ from: value?.from, to: value?.to }}
          onSelect={(range) => column?.setFilterValue(range?.from ? range : undefined)}
        />
      </PopoverContent>
    </Popover>
  )
}

/**
 * Props for the IGRPDataTableFilterDropdown component.
 * @see IGRPDataTableFilterDropdown
 */
interface IGRPDataTableFilterDropdownProps<TData extends RowData> extends Omit<
  IGRPDataTableFilterProps<TData>,
  "clearDates" | "placeholderMax" | "target"
> {
  showFilter?: boolean
  notFoundText?: string
}

function IGRPDataTableFilterDropdown<TData extends RowData>({
  column,
  placeholder,
  options,
  className,
  disabled,
  showFilter = false,
  notFoundText,
}: IGRPDataTableFilterDropdownProps<TData>) {
  const i18n = useIGRPi18n()
  const resolvedPlaceholder = placeholder ?? i18n.dataTable.filterSelectPlaceholder
  const id = useId()
  const listId = useId()
  const [open, setOpen] = useState(false)
  const selectedValue = column?.getFilterValue() as string | undefined
  const selectedLabel = useMemo(
    () => options?.find((opt) => opt.value === selectedValue)?.label || resolvedPlaceholder,
    [selectedValue, options, resolvedPlaceholder]
  )

  const handleSelect = useCallback(
    (value: string) => {
      column?.setFilterValue(value)
      setOpen(false)
    },
    [column]
  )

  const handleClear = useCallback(() => {
    column?.setFilterValue(undefined)
    setOpen(false)
  }, [column])

  return (
    <div id={`dropdown-${id}`}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <IGRPButton
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            size="sm"
            disabled={disabled}
            className={cn("w-full justify-between", className)}
          >
            <span>{selectedLabel}</span>
            <IGRPIcon iconName="ChevronsUpDown" />
          </IGRPButton>
        </PopoverTrigger>
        <PopoverContent align="start" className={cn("p-0", className)}>
          <Command>
            {showFilter && <CommandInput placeholder={resolvedPlaceholder} className={cn("h-8")} />}
            <CommandList id={listId}>
              <CommandEmpty>{notFoundText ?? i18n.combobox.notFound}</CommandEmpty>
              <CommandGroup>
                {options?.map((opt) => (
                  <CommandItem
                    key={opt.value}
                    value={opt.value.toString()}
                    keywords={[opt.label]}
                    onSelect={(currentValue) => handleSelect(currentValue)}
                  >
                    <span className={opt.color}>{opt.label}</span>
                    <IGRPIcon
                      iconName="Check"
                      className={cn("ml-auto size-4", selectedValue === opt.value ? "opacity-100" : "opacity-0")}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
              {selectedValue !== undefined && (
                <>
                  <CommandSeparator />
                  <CommandGroup>
                    <CommandItem value="__igrp_clear__" forceMount onSelect={handleClear}>
                      <IGRPIcon iconName="X" />
                      {i18n.dataTable.clearFilter}
                    </CommandItem>
                  </CommandGroup>
                </>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}

interface IGRPDataTableFilterFacetedProps<TData extends RowData> extends Omit<
  IGRPDataTableFilterProps<TData>,
  "clearDates" | "placeholderMax" | "target"
> {
  labelFilter?: string
  labelSearchField?: string
  table?: Table<TData>
  showFilter?: boolean
}

/**
 * Multi-select faceted filter on a table column: an adapter over {@link IGRPFacetFilter}.
 * The counts come from the column's facets; `showFilter` is the search.
 */
function IGRPDataTableFilterFaceted<TData extends RowData>({
  column,
  placeholder,
  options,
  className,
  labelFilter,
  labelSearchField,
  showFilter = false,
  disabled,
  iconName = "BadgePlus",
}: IGRPDataTableFilterFacetedProps<TData>) {
  const i18n = useIGRPi18n()
  const facets = column?.getFacetedUniqueValues()
  const filterValue = (column?.getFilterValue() as (string | number)[] | undefined) ?? []
  // IGRPFacetFilter speaks strings; the column may hold numbers, so map back by key.
  const byKey = new Map((options ?? []).map((option) => [String(option.value), option.value]))

  return (
    <IGRPFacetFilter
      label={placeholder ?? i18n.dataTable.filterSelectPlaceholder}
      options={(options ?? []).map((option) => ({
        value: String(option.value),
        label: option.label,
        count: facets?.get(option.value) ?? 0,
      }))}
      value={filterValue.map(String)}
      onValueChange={(next) => {
        const values = next.map((key) => byKey.get(key) ?? key)
        column?.setFilterValue(values.length ? values : undefined)
      }}
      showSelectedLabels={false}
      searchable={showFilter}
      clearLabel={labelFilter ?? i18n.dataTable.clearFilter}
      noResultsText={labelSearchField ?? i18n.dataTable.filterNoResults}
      iconName={iconName}
      disabled={disabled}
      className={className}
    />
  )
}

type IGRPDataTableFilterInputProps<TData extends RowData> = Pick<
  IGRPDataTableFilterProps<TData>,
  "column" | "placeholder" | "className" | "iconName"
> & {
  /** Accessible label for the filter input. */
  ariaLabel?: string
}

/** Text input filter. */
function IGRPDataTableFilterInput<TData extends RowData>({
  column,
  placeholder,
  className,
  iconName = "Search",
  ariaLabel,
}: IGRPDataTableFilterInputProps<TData>) {
  const i18n = useIGRPi18n()
  const resolvedPlaceholder = placeholder ?? i18n.dataTable.filterSearchPlaceholder
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const resolvedAriaLabel = ariaLabel ?? i18n.dataTable.filterLabel

  // Local state keeps typing responsive; the table re-filters in a transition.
  const columnValue = (column?.getFilterValue() ?? "") as string
  const [value, setValue] = useState(columnValue)
  const [lastColumnValue, setLastColumnValue] = useState(columnValue)
  const [isPending, startTransition] = useTransition()
  // An external change (reset, "clear filters") wins over the local text. While our own
  // transitions are pending the column can show an older keystroke, so wait for them.
  if (!isPending && lastColumnValue !== columnValue) {
    setLastColumnValue(columnValue)
    setValue(columnValue)
  }
  const setFilter = (next: string) => {
    setValue(next)
    startTransition(() => column?.setFilterValue(next))
  }

  return (
    <div className={cn("relative")}>
      <Input
        placeholder={resolvedPlaceholder}
        value={value}
        onChange={(e) => setFilter(e.target.value)}
        className={cn("peer min-w-60 ps-9", Boolean(value) && "pe-9", className)}
        name={`text-${id}`}
        ref={inputRef}
        type="text"
        aria-label={resolvedAriaLabel}
      />
      <div
        className={cn(
          "pointer-events-none absolute inset-y-0 inset-s-0 flex items-center justify-center ps-3 text-muted-foreground peer-disabled:opacity-50"
        )}
      >
        <IGRPIcon iconName={iconName} className={cn("size-4")} />
      </div>
      {Boolean(value) && (
        <button
          type="button"
          className={cn(
            "absolute inset-y-0 inset-e-0 flex h-full w-9 items-center justify-center rounded-e-md text-muted-foreground/80 transition-[color,box-shadow] outline-none hover:text-foreground focus:z-10 focus-visible:focus-ring disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
          )}
          aria-label={i18n.dataTable.clearFilter}
          onClick={() => {
            setFilter("")
            if (inputRef.current) {
              inputRef.current.focus()
            }
          }}
        >
          <IGRPIcon iconName="CircleX" />
        </button>
      )}
    </div>
  )
}

/** Min/max number range filter. */
function IGRPDataTableFilterMinMax<TData extends RowData>({
  column,
  placeholder: placeholderMin,
  placeholderMax,
}: Omit<IGRPDataTableFilterProps<TData>, "options" | "clearDates" | "target">) {
  const i18n = useIGRPi18n()
  const id = useId()
  const columnFilterValue = column?.getFilterValue() as [number, number]
  const columnHeader = typeof column?.columnDef.header === "string" ? column.columnDef.header : ""

  return (
    <div className={cn("flex gap-2")}>
      <Input
        id={`${id}-min`}
        className={cn(
          "flex-1 rounded-e-none [-moz-appearance:textfield] focus:z-10 [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none"
        )}
        value={columnFilterValue?.[0] ?? ""}
        onChange={(e) =>
          column?.setFilterValue((old: [number, number]) => [
            e.target.value ? Number(e.target.value) : undefined,
            old?.[1],
          ])
        }
        placeholder={placeholderMin ?? i18n.dataTable.minPlaceholder}
        type="number"
        aria-label={igrpFormatMessage(i18n.dataTable.minLabel, { label: columnHeader })}
      />
      <Input
        id={`${id}-range-2`}
        className={cn(
          "-ms-px flex-1 rounded-s-none [-moz-appearance:textfield] focus:z-10 [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none"
        )}
        value={(columnFilterValue as [number, number])?.[1] ?? ""}
        onChange={(e) =>
          column?.setFilterValue((old: [number, number]) => [
            old?.[0],
            e.target.value ? Number(e.target.value) : undefined,
          ])
        }
        placeholder={placeholderMax ?? i18n.dataTable.maxPlaceholder}
        type="number"
        aria-label={igrpFormatMessage(i18n.dataTable.maxLabel, { label: columnHeader })}
      />
    </div>
  )
}

function IGRPDataTableFilterSelect<TData extends RowData>({
  column,
  options,
  placeholder,
  className,
  ariaLabel,
}: Omit<IGRPDataTableFilterProps<TData>, "clearDates" | "placeholderMax" | "target"> & {
  /** Accessible label for the trigger, which shows no text until the list first opens. */
  ariaLabel?: string
}) {
  const i18n = useIGRPi18n()
  const resolvedPlaceholder = placeholder ?? i18n.dataTable.filterSelectPlaceholder
  const id = useId()
  const columnFilterValue = column?.getFilterValue()

  return (
    <Select
      value={columnFilterValue?.toString() ?? "all"}
      onValueChange={(value) => {
        column?.setFilterValue(value === "all" ? undefined : value)
      }}
    >
      <SelectTrigger id={`${id}-select`} className={cn(className)} aria-label={ariaLabel ?? i18n.dataTable.filterLabel}>
        <SelectValue placeholder={resolvedPlaceholder} />
      </SelectTrigger>
      <SelectContent className={cn("max-h-72", className)}>
        <SelectGroup>
          <SelectItem value="all">{resolvedPlaceholder}</SelectItem>
          {options?.map((opt) => (
            <SelectItem key={String(opt.value)} value={String(opt.value)}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

export {
  IGRPDataTableFilterDate,
  IGRPDataTableFilterDropdown,
  IGRPDataTableFilterFaceted,
  IGRPDataTableFilterInput,
  IGRPDataTableFilterMinMax,
  IGRPDataTableFilterSelect,
}
