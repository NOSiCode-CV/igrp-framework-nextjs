"use client"

/*
 * The keyboard model (arrows over visible items, right opens or enters, left closes or
 * goes to the parent, Home/End, Enter/Space, one roving Tab stop) and the ARIA tree
 * pattern are adapted from Astryx's TreeList and useTreeFocus (v0.7.16).
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this
 * software and associated documentation files (the "Software"), to deal in the Software
 * without restriction, including without limitation the rights to use, copy, modify,
 * merge, publish, distribute, sublicense, and/or sell copies of the Software, and to
 * permit persons to whom the Software is furnished to do so, subject to the following
 * conditions:
 *
 * The above copyright notice and this permission notice shall be included in all copies
 * or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
 * INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
 * PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
 * HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF
 * CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR
 * THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react"

import { cn } from "./cn.js"
import { IGRPIcon, type IGRPIconName } from "./icon/index.js"

/** One node of an `IGRPTreeView`. */
interface IGRPTreeViewItem {
  /** Unique across the whole tree. */
  id: string
  /** The item's name. The accessible name is the row's text: this label and any text in `endContent`. */
  label: ReactNode
  /** Icon before the label. */
  icon?: IGRPIconName
  /**
   * Content after the label: a count or a badge. Its text joins the item's accessible name
   * («Recursos Humanos 12»). Keep it non-interactive: a control inside a treeitem is out
   * of reach of the arrows.
   */
  endContent?: ReactNode
  /** Child items. With them, the item opens and closes. */
  children?: IGRPTreeViewItem[]
  /** Skipped by the arrows and cannot be selected. */
  disabled?: boolean
}

interface IGRPTreeViewProps {
  items: IGRPTreeViewItem[]
  /** Name of the tree. Give this or `aria-labelledby`. */
  "aria-label"?: string
  "aria-labelledby"?: string
  /** Open items (controlled). */
  expandedIds?: string[]
  /** Open items on first render (uncontrolled). */
  defaultExpandedIds?: string[]
  /** Called with the new open ids when an item opens or closes. */
  onExpandedChange?: (ids: string[]) => void
  /** Selected item (controlled). */
  selectedId?: string | null
  /** Selected item on first render (uncontrolled). Open its ancestors with `defaultExpandedIds`, or it stays hidden. */
  defaultSelectedId?: string | null
  /** Called when an item is chosen with a click, Enter or Space. */
  onSelect?: (item: IGRPTreeViewItem) => void
  className?: string
}

type VisibleItem = {
  item: IGRPTreeViewItem
  level: number
  parentId: string | undefined
}

/** Items in the order they show, skipping the children of closed items. */
function visibleItems(
  items: IGRPTreeViewItem[],
  expanded: ReadonlySet<string>,
  level = 1,
  parentId?: string
): VisibleItem[] {
  return items.flatMap((item) => [
    { item, level, parentId },
    ...(item.children?.length && expanded.has(item.id)
      ? visibleItems(item.children, expanded, level + 1, item.id)
      : []),
  ])
}

/**
 * A navigable tree (departments, folders, menus). One Tab stop; the arrows move
 * between visible items, right opens or enters an item, left closes it or goes to its
 * parent, Home and End jump to the ends, Enter or Space selects. Each item announces
 * its level and its position among its siblings.
 */
function IGRPTreeView({
  items,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  expandedIds,
  defaultExpandedIds,
  onExpandedChange,
  selectedId: selectedIdProp,
  defaultSelectedId = null,
  onSelect,
  className,
}: IGRPTreeViewProps) {
  const [expandedState, setExpandedState] = useState<string[]>(defaultExpandedIds ?? [])
  const expandedList = expandedIds ?? expandedState
  const expanded = new Set(expandedList)
  const [selectedState, setSelectedState] = useState<string | null>(defaultSelectedId)
  const selectedId = selectedIdProp !== undefined ? selectedIdProp : selectedState
  const [activeId, setActiveId] = useState<string | null>(null)
  const elements = useRef(new Map<string, HTMLDivElement>())

  const visible = visibleItems(items, expanded)
  const enabled = visible.filter((v) => !v.item.disabled)
  // Whether focus is inside the tree; removing the focused item fires no blur, so this
  // stays true when an open/close or new `items` takes that item away.
  const hasFocus = useRef(false)
  // The one Tab stop: the last item reached, else the selected one, else the first.
  const tabStopId =
    [activeId, selectedId].find((id) => id != null && enabled.some((v) => v.item.id === id)) ?? enabled[0]?.item.id

  const setExpanded = (id: string, open: boolean) => {
    if (expanded.has(id) === open) return
    const next = open ? [...expandedList, id] : expandedList.filter((x) => x !== id)
    if (expandedIds === undefined) setExpandedState(next)
    onExpandedChange?.(next)
  }

  const focus = (id: string | undefined) => {
    if (id == null) return
    setActiveId(id)
    elements.current.get(id)?.focus()
  }

  // The focused item went away: give focus to the new Tab stop instead of <body>.
  useEffect(() => {
    if (!hasFocus.current || tabStopId == null) return
    if (activeId != null && visible.some((v) => v.item.id === activeId)) return
    const active = document.activeElement
    // DOM focus only: the item's onFocus makes it the active one.
    if (active == null || active === document.body) elements.current.get(tabStopId)?.focus()
  })

  const choose = (item: IGRPTreeViewItem) => {
    if (item.disabled) return
    setActiveId(item.id)
    if (selectedIdProp === undefined) setSelectedState(item.id)
    onSelect?.(item)
    if (item.children?.length) setExpanded(item.id, !expanded.has(item.id))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>, id: string) => {
    // Keys from a control in `endContent` bubble here: only the item itself answers.
    if (event.target !== event.currentTarget) return
    // Indexed in `visible`, so a disabled item focused by a click still moves with the arrows.
    const index = visible.findIndex((v) => v.item.id === id)
    const current = visible[index]
    if (!current) return
    const after = visible.slice(index + 1).filter((v) => !v.item.disabled)
    const before = visible.slice(0, index).filter((v) => !v.item.disabled)
    const hasChildren = !!current.item.children?.length
    const isOpen = expanded.has(current.item.id)
    // Left and right swap in a right-to-left tree.
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const key =
      rtl && event.key === "ArrowLeft" ? "ArrowRight" : rtl && event.key === "ArrowRight" ? "ArrowLeft" : event.key

    switch (key) {
      case "ArrowDown":
        focus(after[0]?.item.id)
        break
      case "ArrowUp":
        focus(before.at(-1)?.item.id)
        break
      case "Home":
        focus(enabled[0]?.item.id)
        break
      case "End":
        focus(enabled.at(-1)?.item.id)
        break
      case "ArrowRight":
        if (hasChildren && !isOpen) setExpanded(current.item.id, true)
        else if (hasChildren) focus(current.item.children!.find((c) => !c.disabled)?.id)
        break
      case "ArrowLeft":
        if (hasChildren && isOpen) setExpanded(current.item.id, false)
        else focus(current.parentId)
        break
      case "Enter":
      case " ":
        choose(current.item)
        break
      default:
        return
    }
    event.preventDefault()
  }

  const renderItems = (list: IGRPTreeViewItem[], level: number): ReactNode =>
    list.map((item, i) => {
      const hasChildren = !!item.children?.length
      const isOpen = hasChildren && expanded.has(item.id)
      const isSelected = item.id === selectedId
      // The row is the treeitem and its open children a sibling group, so the item's name is
      // its own row, not its children's text. The hierarchy is in aria-level/posinset/setsize,
      // as the APG asks when the DOM does not nest items inside items.
      return (
        <li key={item.id} role="none">
          <div
            ref={(el) => {
              if (el) elements.current.set(item.id, el)
              else elements.current.delete(item.id)
            }}
            role="treeitem"
            aria-level={level}
            aria-posinset={i + 1}
            aria-setsize={list.length}
            aria-expanded={hasChildren ? isOpen : undefined}
            aria-selected={isSelected}
            aria-disabled={item.disabled || undefined}
            tabIndex={item.id === tabStopId ? 0 : -1}
            onFocus={(event) => {
              // Focus from a control in `endContent` bubbles here: only the item itself counts.
              if (event.target === event.currentTarget) setActiveId(item.id)
            }}
            onKeyDown={(event) => onKeyDown(event, item.id)}
            onClick={(event) => {
              // A control in `endContent` (a button, a link) keeps its click to itself.
              if ((event.target as Element).closest("a, button, input, select, textarea, [role=button]")) return
              choose(item)
            }}
            data-selected={isSelected || undefined}
            style={{ paddingInlineStart: `calc(${level - 1} * 1.25rem + 0.5rem)` }}
            className={cn(
              "flex h-9 cursor-pointer items-center gap-2 rounded-md pe-2 text-sm outline-none focus-visible:focus-ring pointer-coarse:h-11",
              "hover:bg-muted data-selected:bg-accent data-selected:shadow-[inset_2px_0_0_var(--active-bar)]",
              item.disabled && "cursor-not-allowed text-muted-foreground hover:bg-transparent"
            )}
          >
            {hasChildren ? (
              <IGRPIcon
                iconName="ChevronRight"
                aria-hidden="true"
                className={cn("size-4 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-90")}
              />
            ) : (
              <span className={cn("size-4 shrink-0")} />
            )}
            {item.icon && <IGRPIcon iconName={item.icon} aria-hidden="true" className={cn("size-4 shrink-0")} />}
            <span className={cn("min-w-0 flex-1 truncate")}>{item.label}</span>
            {item.endContent}
          </div>
          {isOpen && (
            <ul role="group" className={cn("flex flex-col")}>
              {renderItems(item.children!, level + 1)}
            </ul>
          )}
        </li>
      )
    })

  return (
    <ul
      role="tree"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      onFocus={() => {
        hasFocus.current = true
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) hasFocus.current = false
      }}
      className={cn("flex flex-col", className)}
    >
      {renderItems(items, 1)}
    </ul>
  )
}

export { IGRPTreeView, type IGRPTreeViewItem, type IGRPTreeViewProps }
