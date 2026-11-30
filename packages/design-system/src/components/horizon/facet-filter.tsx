"use client"

import { useId, useRef, useState, type KeyboardEvent } from "react"

import { cn } from "./cn.js"
import { igrpFormatMessage, useIGRPi18n, useIGRPLocale } from "../../i18n/index.js"
import { useIGRPCoarsePointer } from "../../hooks/use-coarse-pointer.js"
import { Button } from "../primitives/button.js"
import { Input } from "../primitives/input.js"
import { Popover, PopoverContent, PopoverTrigger } from "../primitives/popover.js"
import { Separator } from "../primitives/separator.js"
import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "../primitives/drawer.js"
import { IGRPBadge } from "./badge.js"
import { IGRPIcon, type IGRPIconName } from "./icon/index.js"

// Canvas «Horizon DS v3 · Dados e filtros», board «Filtro por facetas»: the visual part of a faceted
// filter (value + change), with no table. IGRPDataTableFilterFaceted is an adapter over it.

type IGRPFacetFilterOption = { value: string; label: string; count?: number }

type IGRPFacetFilterProps = {
  /** The facet's name, e.g. «Estado». Names the trigger and the listbox. */
  label: string
  options: IGRPFacetFilterOption[]
  value: string[]
  onValueChange: (value: string[]) => void
  /** Show the chosen labels in the trigger (from 3 on, «N selecionados»). Otherwise a count badge. */
  showSelectedLabels?: boolean
  /** Defaults to the catalog's «Limpar filtro». */
  clearLabel?: string
  /** Shown when `options` is empty. Defaults to the catalog's «Sem opções». */
  emptyText?: string
  /** A search above the options, for long lists. Matches the label, ignoring case and accents. */
  searchable?: boolean
  /** Defaults to the catalog's «Procurar…». */
  searchPlaceholder?: string
  /** Shown when the search matches nothing. Defaults to the catalog's «Sem resultados». */
  noResultsText?: string
  /** The trigger's icon. Defaults to `ListFilter`. */
  iconName?: IGRPIconName | string
  /** Touch drawer: the footer button reads «Mostrar {resultCount} resultados»; without it, «Fechar». */
  resultCount?: number
  disabled?: boolean
  className?: string
}

/** Lowercase, without accents: «Inatívo» finds «inativo». */
const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

/** A multi-select faceted filter: a Popover with a listbox, a bottom Drawer on touch screens. */
function IGRPFacetFilter({
  label,
  options,
  value,
  onValueChange,
  showSelectedLabels = true,
  clearLabel,
  emptyText,
  searchable = false,
  searchPlaceholder,
  noResultsText,
  iconName = "ListFilter",
  resultCount,
  disabled,
  className,
}: IGRPFacetFilterProps) {
  const i18n = useIGRPi18n()
  const locale = useIGRPLocale()
  // The pointer, not the width: a narrow desktop window still has a mouse (same as IGRPRowActions).
  const coarse = useIGRPCoarsePointer()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const listRef = useRef<HTMLDivElement>(null)
  const labelId = useId()
  const selected = new Set(value)
  const resolvedClear = clearLabel ?? i18n.facetFilter.clear

  const onOpenChange = (next: boolean) => {
    setOpen(next)
    if (!next) setQuery("")
  }
  const needle = fold(query.trim())
  const shown = needle ? options.filter((o) => fold(o.label).includes(needle)) : options

  const toggle = (v: string) => onValueChange(selected.has(v) ? value.filter((x) => x !== v) : [...value, v])

  const chosenLabels = options.filter((o) => selected.has(o.value)).map((o) => o.label)
  const summary =
    value.length === 0 ? null : !showSelectedLabels ? (
      <IGRPBadge variant="soft" color="primary" badgeClassName="rounded-sm px-1 font-normal tabular-nums">
        {value.length}
      </IGRPBadge>
    ) : value.length >= 3 ? (
      igrpFormatMessage(i18n.facetFilter.selectedCount, { count: value.length }, locale)
    ) : (
      // igrp-i18n-ignore: list punctuation
      chosenLabels.join(", ")
    )

  const trigger = (
    <Button type="button" variant="outline" size="sm" disabled={disabled} className={cn("max-w-full", className)}>
      <IGRPIcon iconName={iconName} aria-hidden="true" />
      <span id={labelId}>{label}</span>
      {summary && (
        <>
          <Separator orientation="vertical" className="h-4" />
          <span className="truncate font-normal">{summary}</span>
        </>
      )}
    </Button>
  )

  const onListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("[role=option]"))
    const index = items.indexOf(document.activeElement as HTMLElement)
    const next =
      event.key === "ArrowDown"
        ? items[Math.min(index + 1, items.length - 1)]
        : event.key === "ArrowUp"
          ? items[Math.max(index - 1, 0)]
          : event.key === "Home"
            ? items[0]
            : event.key === "End"
              ? items[items.length - 1]
              : undefined
    if (next) {
      event.preventDefault()
      next.focus()
    }
  }

  const search = searchable && options.length > 0 && (
    <Input
      type="search"
      value={query}
      onChange={(event) => setQuery(event.target.value)}
      onKeyDown={(event) => {
        if (event.key !== "ArrowDown") return
        event.preventDefault()
        listRef.current?.querySelector<HTMLElement>("[role=option]")?.focus()
      }}
      aria-label={igrpFormatMessage(i18n.facetFilter.search, { label })}
      placeholder={searchPlaceholder ?? i18n.facetFilter.searchPlaceholder}
      className="mb-1 h-8"
    />
  )

  const list =
    shown.length === 0 ? (
      <p className="px-3 py-6 text-center text-sm text-muted-foreground">
        {options.length === 0
          ? (emptyText ?? i18n.facetFilter.noOptions)
          : (noResultsText ?? i18n.facetFilter.noResults)}
      </p>
    ) : (
      // Not cmdk: its aria-selected marks the active option, and here it must mark the selection.
      <div
        ref={listRef}
        role="listbox"
        aria-multiselectable="true"
        tabIndex={-1}
        aria-labelledby={labelId}
        onKeyDown={onListKeyDown}
        className={cn("flex flex-col", !coarse && "max-h-72 overflow-y-auto")}
      >
        {shown.map((option, index) => {
          const isSelected = selected.has(option.value)
          return (
            <div
              key={option.value}
              role="option"
              aria-selected={isSelected}
              tabIndex={index === 0 ? 0 : -1}
              onClick={() => toggle(option.value)}
              onKeyDown={(event) => {
                if (event.key === " " || event.key === "Enter") {
                  event.preventDefault()
                  toggle(option.value)
                }
              }}
              className={cn(
                "flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none hover:bg-accent focus-visible:bg-accent",
                coarse && "min-h-11"
              )}
            >
              <IGRPIcon
                iconName="Check"
                aria-hidden="true"
                data-slot="check"
                className={cn("size-4 shrink-0", !isSelected && "invisible")}
              />
              <span className="flex-1">{option.label}</span>
              {option.count !== undefined && (
                <span
                  className={cn(
                    "ms-auto text-xs tabular-nums",
                    option.count === 0 ? "text-muted-foreground/60" : "text-muted-foreground"
                  )}
                >
                  {option.count}
                </span>
              )}
            </div>
          )
        })}
      </div>
    )

  if (coarse) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerTrigger asChild>{trigger}</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{label}</DrawerTitle>
          </DrawerHeader>
          <div className="overflow-y-auto px-2">
            {search}
            {list}
          </div>
          <DrawerFooter className="flex-row">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              disabled={value.length === 0}
              onClick={() => onValueChange([])}
            >
              {i18n.listToolbar.clearShort}
            </Button>
            <Button type="button" className="flex-1" onClick={() => setOpen(false)}>
              {resultCount === undefined
                ? i18n.responsivePanel.close
                : igrpFormatMessage(i18n.facetFilter.show, { count: resultCount }, locale)}
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align="start" className="w-auto min-w-48 p-1">
        {search}
        {list}
        {value.length > 0 && (
          <>
            <Separator className="my-1" />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="w-full justify-start font-normal"
              onClick={() => onValueChange([])}
            >
              <IGRPIcon iconName="X" aria-hidden="true" />
              {resolvedClear}
            </Button>
          </>
        )}
      </PopoverContent>
    </Popover>
  )
}

export { IGRPFacetFilter, type IGRPFacetFilterProps, type IGRPFacetFilterOption }
