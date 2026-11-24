"use client"

import type * as React from "react"
import { SearchIcon } from "lucide-react"

import { cn } from "./cn.js"
import { useIGRPi18n } from "../../i18n/index.js"
import { InputGroup, InputGroupAddon, InputGroupInput } from "../primitives/input-group.js"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../primitives/select.js"

/**
 * The row above a list (canvas «Identidades v3», IGRPListPage): search, filters and actions,
 * 10px apart, wrapping on narrow screens. Put an `IGRPButton variant="outline"` in it for «Filtros».
 */
function IGRPListToolbar({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-wrap items-center gap-2.5", className)} {...props} />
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
  IGRPListToolbarSearch,
  type IGRPListToolbarSearchProps,
  IGRPListToolbarSelect,
  type IGRPListToolbarSelectProps,
  type IGRPListToolbarSelectOption,
}
