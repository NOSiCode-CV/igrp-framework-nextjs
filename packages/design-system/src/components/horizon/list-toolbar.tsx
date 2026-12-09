"use client"

import type * as React from "react"
import { ListFilterIcon, SearchIcon } from "lucide-react"

import { cn } from "./cn.js"
import { igrpFormatMessage, useIGRPi18n, useIGRPLocale } from "../../i18n/index.js"
import { Button } from "../primitives/button.js"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "../primitives/drawer.js"
import { InputGroup, InputGroupAddon, InputGroupInput } from "../primitives/input-group.js"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../primitives/select.js"

type IGRPListToolbarProps = React.ComponentProps<"div"> & {
  /** An `IGRPListToolbarSearch`. */
  search?: React.ReactNode
  /** Filter controls. Below `sm` they move into a drawer opened by «Filtros (n)». */
  filters?: React.ReactNode
  activeFilterCount?: number
  /** «Limpar filtros», shown only while filters are active. */
  onClearFilters?: () => void
  /** Table / cards switch. */
  viewToggle?: React.ReactNode
  /** «3 de 18 clientes», announced in a status region. */
  resultCount?: number
  totalCount?: number
  /** Plural noun for the count: «clientes». */
  countNoun?: string
}

/**
 * The row above a list (canvases «Identidades v3» and «Templates v3»): fixed slots for search,
 * filters, clear, view and result count, 10px apart, wrapping on narrow screens. The primary
 * action is not here: it lives in the page header. Children are appended after the slots.
 */
function IGRPListToolbar({
  search,
  filters,
  activeFilterCount = 0,
  onClearFilters,
  viewToggle,
  resultCount,
  totalCount,
  countNoun = "",
  className,
  children,
  ...props
}: IGRPListToolbarProps) {
  const t = useIGRPi18n().listToolbar
  const locale = useIGRPLocale()
  const canClear = activeFilterCount > 0 && !!onClearFilters
  const filtersLabel =
    activeFilterCount > 0 ? igrpFormatMessage(t.filtersCount, { count: activeFilterCount }, locale) : t.filters
  const hasCount = resultCount !== undefined
  const countText = !hasCount
    ? ""
    : totalCount !== undefined && totalCount !== resultCount
      ? igrpFormatMessage(t.resultOf, { count: resultCount, total: totalCount, noun: countNoun }, locale).trim()
      : igrpFormatMessage(t.result, { count: resultCount, noun: countNoun }, locale).trim()
  return (
    <div className={cn("flex flex-wrap items-center gap-2.5", className)} {...props}>
      {search}
      {filters && (
        <>
          <div className="hidden flex-wrap items-center gap-2.5 sm:flex">{filters}</div>
          <Drawer>
            <DrawerTrigger asChild>
              <Button type="button" variant="outline" className="sm:hidden">
                <ListFilterIcon aria-hidden="true" />
                {filtersLabel}
              </Button>
            </DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>{t.filters}</DrawerTitle>
              </DrawerHeader>
              <div className="flex flex-col gap-4 px-4">{filters}</div>
              <DrawerFooter className="flex-row">
                {canClear && (
                  <Button type="button" variant="outline" className="flex-1" onClick={onClearFilters}>
                    {t.clearShort}
                  </Button>
                )}
                <DrawerClose asChild>
                  <Button type="button" className="flex-1">
                    {hasCount
                      ? igrpFormatMessage(t.show, { count: resultCount, noun: countNoun }, locale).trim()
                      : t.filters}
                  </Button>
                </DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        </>
      )}
      {canClear && (
        <Button type="button" variant="ghost" onClick={onClearFilters}>
          {t.clear}
        </Button>
      )}
      {children}
      {viewToggle}
      {hasCount && (
        <p role="status" className="ml-auto text-[13px] text-muted-foreground tabular-nums">
          {countText}
        </p>
      )}
    </div>
  )
}

type IGRPListToolbarSearchProps = {
  value: string
  onValueChange: (value: string) => void
  /** Placeholder and accessible name. Defaults to the catalog's «Pesquisar…». */
  placeholder?: string
  className?: string
}

/** Search field with a leading magnifier; takes the free space of the toolbar row. */
function IGRPListToolbarSearch({ value, onValueChange, placeholder, className }: IGRPListToolbarSearchProps) {
  const i18n = useIGRPi18n()
  const text = placeholder ?? i18n.dataTable.filterSearchPlaceholder
  return (
    <InputGroup className={cn("min-w-60 flex-1", className)}>
      <InputGroupAddon>
        <SearchIcon aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        placeholder={text}
        aria-label={text}
      />
    </InputGroup>
  )
}

type IGRPListToolbarSelectOption = { value: string; label: string }

type IGRPListToolbarSelectProps = {
  /** Shown before the value («Departamento: Todos») and used as the accessible name. */
  label: string
  value: string
  onValueChange: (value: string) => void
  options: IGRPListToolbarSelectOption[]
  className?: string
}

/** A filter select that reads «Label: value» in its trigger. */
function IGRPListToolbarSelect({ label, value, onValueChange, options, className }: IGRPListToolbarSelectProps) {
  const selected = options.find((option) => option.value === value)
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger aria-label={label} className={cn("gap-4", className)}>
        <SelectValue>
          {label}: {selected?.label ?? value}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export {
  IGRPListToolbar,
  type IGRPListToolbarProps,
  IGRPListToolbarSearch,
  type IGRPListToolbarSearchProps,
  IGRPListToolbarSelect,
  type IGRPListToolbarSelectProps,
  type IGRPListToolbarSelectOption,
}
