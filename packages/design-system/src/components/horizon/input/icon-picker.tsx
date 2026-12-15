"use client"

import { useId, useState } from "react"

import { igrpFormatMessage, useIGRPi18n } from "../../../i18n/index.js"
import { Command, CommandInput, CommandItem, CommandList } from "../../primitives/command.js"
import { Field } from "../../primitives/field.js"
import { Popover, PopoverContent, PopoverTrigger } from "../../primitives/popover.js"
import { IGRPButton } from "../button.js"
import { cn } from "../cn.js"
import { IGRPIconObject } from "../icon/catalog.js"
import { IGRPIcon } from "../icon/index.js"
import { IGRPLabel } from "../label.js"

/**
 * Props for the IGRPIconPicker component.
 * @see IGRPIconPicker
 */
interface IGRPIconPickerProps {
  /** Chosen icon name (PascalCase lucide name). */
  value?: string
  /** Called with the chosen name, or `undefined` for «Sem ícone». */
  onValueChange: (name: string | undefined) => void
  /** Defaults to «Ícone». */
  label?: string
  /** Icon names to offer. Defaults to every icon the design system ships. */
  icons?: string[]
  /** Offers «Sem ícone» to clear the choice. */
  clearable?: boolean
  disabled?: boolean
  id?: string
  className?: string
}

// shortcut: renders at most 120 matches so the popover never mounts ~1,700 lazy icons; add virtualisation if people need to scroll the whole catalogue.
const MAX_RESULTS = 120

/**
 * Search and pick an icon by name, e.g. a menu item's icon. The search ignores case.
 */
function IGRPIconPicker({
  value,
  onValueChange,
  label,
  icons = IGRPIconObject,
  clearable = false,
  disabled,
  id,
  className,
}: IGRPIconPickerProps) {
  const i18n = useIGRPi18n()
  const _id = useId()
  const fieldId = id ?? _id
  const listId = `${fieldId}-list`
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")

  const needle = query.trim().toLowerCase()
  const matches = icons.filter((name) => name.toLowerCase().includes(needle)).slice(0, MAX_RESULTS)

  function choose(name: string | undefined) {
    onValueChange(name)
    setOpen(false)
    setQuery("")
  }

  return (
    <Field data-disabled={disabled || undefined} className={className}>
      <IGRPLabel htmlFor={fieldId} labelId={`${fieldId}-label`} label={label ?? i18n.iconPicker.label} />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <IGRPButton
            id={fieldId}
            variant="outline"
            role="combobox"
            // <label for> would replace the button text as its name; this keeps the value read too.
            aria-labelledby={`${fieldId}-label ${fieldId}-value`}
            aria-expanded={open}
            aria-controls={listId}
            disabled={disabled}
            className={cn(
              "w-full justify-between border-input text-left",
              "disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"
            )}
            iconName="ChevronsUpDown"
            iconPlacement="end"
            iconClassName="ml-2 size-4 shrink-0 opacity-50"
            showIcon
          >
            {value ? (
              <span id={`${fieldId}-value`} className="flex min-w-0 items-center gap-2">
                <IGRPIcon iconName={value} aria-hidden="true" />
                <span className="truncate">{value}</span>
              </span>
            ) : (
              <span id={`${fieldId}-value`} className="text-muted-foreground">
                {i18n.iconPicker.placeholder}
              </span>
            )}
          </IGRPButton>
        </PopoverTrigger>
        <PopoverContent className="w-72 max-w-[calc(100vw-2rem)] p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput placeholder={i18n.iconPicker.searchPlaceholder} value={query} onValueChange={setQuery} />
            <CommandList id={listId} onWheel={(event) => event.stopPropagation()}>
              {clearable && (
                <CommandItem value="__none__" onSelect={() => choose(undefined)}>
                  {i18n.iconPicker.none}
                </CommandItem>
              )}
              {matches.map((name) => (
                <CommandItem key={name} value={name} data-checked={name === value} onSelect={() => choose(name)}>
                  <IGRPIcon iconName={name} aria-hidden="true" />
                  {name}
                </CommandItem>
              ))}
            </CommandList>
            {matches.length === 0 && (
              <p className="px-3 py-4 text-center text-sm text-muted-foreground">
                {igrpFormatMessage(i18n.iconPicker.noResults, { query: query.trim() })}
              </p>
            )}
          </Command>
        </PopoverContent>
      </Popover>
    </Field>
  )
}

export { IGRPIconPicker, type IGRPIconPickerProps }
