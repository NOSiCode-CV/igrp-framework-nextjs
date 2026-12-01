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

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react"

import { igrpFormatMessage, useIGRPi18n } from "../../i18n/index.js"
import { cn } from "./cn.js"
import { IGRPEmptyState, IGRPLoadingState } from "./feedback-states.js"
import { IGRPIcon, type IGRPIconName } from "./icon/index.js"
import { IGRPRowActions, type IGRPRowAction } from "./row-actions-menu.js"
import { IGRPCount } from "./tag.js"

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
  /** How many (usually children), after the label. Hidden at 0, «99+» above 99. */
  count?: number
  /**
   * The row's ⋯ menu. Any item with actions (or `onReorder`) makes the tree a treegrid:
   * → enters the actions cell, ← goes back to the row, Shift+F10 opens the menu from the row.
   */
  actions?: IGRPRowAction[]
  /** Plain-text name for the actions menu and the announcements when `label` is not a string. */
  textValue?: string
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
  /**
   * Adds «Mover para cima» / «Mover para baixo» to each row's menu and Alt+↑/↓ on the row.
   * Called with the parent's id (`null` at the top level) and its children's ids in the new order;
   * the new position is announced. Apply the order by passing new `items`.
   */
  onReorder?: (parentId: string | null, orderedChildIds: string[]) => void
  /** Screen-reader text after each count. Default «itens». */
  countLabel?: string
  /** Shows a tree skeleton instead of the items. */
  loading?: boolean
  /** Status text while loading. Default «A carregar a árvore…». */
  loadingLabel?: string
  /** Replaces the default empty state shown when `items` is empty. */
  emptyState?: ReactNode
  className?: string
}

type VisibleItem = {
  item: IGRPTreeViewItem
  level: number
  parent: IGRPTreeViewItem | undefined
  siblings: IGRPTreeViewItem[]
}

/** Items in the order they show, skipping the children of closed items. */
function visibleItems(
  items: IGRPTreeViewItem[],
  expanded: ReadonlySet<string>,
  level = 1,
  parent?: IGRPTreeViewItem
): VisibleItem[] {
  return items.flatMap((item) => [
    { item, level, parent, siblings: items },
    ...(item.children?.length && expanded.has(item.id) ? visibleItems(item.children, expanded, level + 1, item) : []),
  ])
}

const hasActions = (items: IGRPTreeViewItem[]): boolean =>
  items.some((item) => !!item.actions?.length || hasActions(item.children ?? []))

const textOf = (item: IGRPTreeViewItem) => item.textValue ?? (typeof item.label === "string" ? item.label : item.id)

const ACTIONS_CONTROL = "[data-slot=tree-view-actions] :is(a, button)"

/**
 * A navigable tree (departments, folders, menus). One Tab stop; the arrows move
 * between visible items, right opens or enters an item, left closes it or goes to its
 * parent, Home and End jump to the ends, Enter or Space selects. Each item announces
 * its level and its position among its siblings. With row actions or `onReorder` it is a
 * treegrid: each row has a name cell and an actions cell.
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
  onReorder,
  countLabel,
  loading = false,
  loadingLabel,
  emptyState,
  className,
}: IGRPTreeViewProps) {
  const i18n = useIGRPi18n()
  const baseId = useId()
  const [expandedState, setExpandedState] = useState<string[]>(defaultExpandedIds ?? [])
  const expandedList = expandedIds ?? expandedState
  const expanded = new Set(expandedList)
  const [selectedState, setSelectedState] = useState<string | null>(defaultSelectedId)
  const selectedId = selectedIdProp !== undefined ? selectedIdProp : selectedState
  const [activeId, setActiveId] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState("")
  const elements = useRef(new Map<string, HTMLDivElement>())
  const root = useRef<HTMLElement>(null)
  // The board's treegrid: actions as cells. Without actions the tree stays a plain tree.
  const grid = onReorder !== undefined || hasActions(items)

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

  // The focused item went away (hidden, or moved in the DOM by a reorder): give focus to
  // the Tab stop instead of <body>.
  useEffect(() => {
    if (!hasFocus.current || tabStopId == null) return
    const active = document.activeElement
    // DOM focus only: the item's onFocus makes it the active one.
    if (active == null || active === document.body) elements.current.get(tabStopId)?.focus()
  })

  // One Tab stop: the action buttons are reached with → from the row, not with Tab.
  useEffect(() => {
    root.current?.querySelectorAll<HTMLElement>(ACTIONS_CONTROL).forEach((el) => {
      el.tabIndex = -1
    })
  })

  const actionControl = (id: string) => elements.current.get(id)?.querySelector<HTMLElement>(ACTIONS_CONTROL)

  const move = (siblings: IGRPTreeViewItem[], parent: IGRPTreeViewItem | undefined, index: number, delta: number) => {
    const to = index + delta
    if (!onReorder || to < 0 || to >= siblings.length) return
    const ids = siblings.map((s) => s.id)
    ids.splice(to, 0, ...ids.splice(index, 1))
    onReorder(parent ? parent.id : null, ids)
    const values = { name: textOf(siblings[index]!), position: to + 1, total: siblings.length }
    setAnnouncement(
      parent
        ? igrpFormatMessage(i18n.treeView.moved, { ...values, parent: textOf(parent) })
        : igrpFormatMessage(i18n.treeView.movedRoot, values)
    )
  }

  const rowActions = (item: IGRPTreeViewItem, siblings: IGRPTreeViewItem[], parent: IGRPTreeViewItem | undefined) => {
    const index = siblings.indexOf(item)
    const reorder: IGRPRowAction[] =
      onReorder && siblings.length > 1
        ? [
            {
              id: "igrp-tree-move-up",
              label: i18n.treeView.moveUp,
              iconName: "ArrowUp",
              disabled: index === 0,
              onSelect: () => move(siblings, parent, index, -1),
            },
            {
              id: "igrp-tree-move-down",
              label: i18n.treeView.moveDown,
              iconName: "ArrowDown",
              disabled: index === siblings.length - 1,
              onSelect: () => move(siblings, parent, index, 1),
            },
          ]
        : []
    return [...(item.actions ?? []), ...reorder]
  }

  const choose = (item: IGRPTreeViewItem) => {
    if (item.disabled) return
    setActiveId(item.id)
    if (selectedIdProp === undefined) setSelectedState(item.id)
    onSelect?.(item)
    if (item.children?.length) setExpanded(item.id, !expanded.has(item.id))
  }

  const openActions = (id: string) => {
    const control = actionControl(id)
    if (!control) return false
    control.focus()
    // The Radix menu trigger opens on ArrowDown; a single action button just takes focus.
    if (control.getAttribute("aria-haspopup") === "menu")
      control.dispatchEvent(new globalThis.KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }))
    return true
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>, id: string) => {
    if (event.target !== event.currentTarget) {
      // ← on the actions button goes back to its row. Keys from the menu's portal (which bubble
      // here through React) and from controls in `endContent` are left alone.
      const back = getComputedStyle(event.currentTarget).direction === "rtl" ? "ArrowRight" : "ArrowLeft"
      const target = event.target as Element
      if (event.key === back && event.currentTarget.contains(target) && target.matches(ACTIONS_CONTROL)) {
        event.preventDefault()
        focus(id)
      }
      return
    }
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

    if (event.altKey && (key === "ArrowUp" || key === "ArrowDown")) {
      move(current.siblings, current.parent, current.siblings.indexOf(current.item), key === "ArrowUp" ? -1 : 1)
      event.preventDefault()
      return
    }
    if (grid && ((key === "F10" && event.shiftKey) || key === "ContextMenu")) {
      if (openActions(id)) event.preventDefault()
      return
    }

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
        else if (grid && actionControl(id)) actionControl(id)!.focus()
        else if (hasChildren) focus(current.item.children!.find((c) => !c.disabled)?.id)
        break
      case "ArrowLeft":
        if (hasChildren && isOpen) setExpanded(current.item.id, false)
        else focus(current.parent?.id)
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

  const renderItems = (list: IGRPTreeViewItem[], level: number, parent?: IGRPTreeViewItem): ReactNode =>
    list.map((item, i) => {
      const hasChildren = !!item.children?.length
      const isOpen = hasChildren && expanded.has(item.id)
      const isSelected = item.id === selectedId
      const nameId = `${baseId}-${encodeURIComponent(item.id)}`
      const name = (
        <>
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
          <IGRPCount value={item.count} label={countLabel ?? i18n.treeView.countLabel} />
          {item.endContent}
        </>
      )
      // The row is the treeitem and its open children a sibling group, so the item's name is
      // its own row, not its children's text. The hierarchy is in aria-level/posinset/setsize,
      // as the APG asks when the DOM does not nest items inside items. In the treegrid the
      // nested lists are role="none": rows belong to the treegrid, never to a group.
      return (
        <li key={item.id} role="none">
          <div
            ref={(el) => {
              if (el) elements.current.set(item.id, el)
              else elements.current.delete(item.id)
            }}
            role={grid ? "row" : "treeitem"}
            // In the grid the row takes its name from the name cell, not from the actions button.
            aria-labelledby={grid ? nameId : undefined}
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
              // Clicks in the actions menu's portal bubble here through React: they are not the row's.
              if (!event.currentTarget.contains(event.target as Node)) return
              // A control in `endContent` (a button, a link) keeps its click to itself.
              if ((event.target as Element).closest("a, button, input, select, textarea, [role=button]")) return
              choose(item)
            }}
            data-selected={isSelected || undefined}
            style={{ paddingInlineStart: `calc(${level - 1} * 1.25rem + 0.5rem)` }}
            className={cn(
              "flex h-(--item-h) cursor-pointer items-center gap-2 rounded-md pe-2 text-sm outline-none focus-visible:focus-ring pointer-coarse:h-11",
              "hover:bg-muted data-selected:bg-accent data-selected:shadow-[inset_2px_0_0_var(--active-bar)]",
              item.disabled && "cursor-not-allowed text-muted-foreground hover:bg-transparent"
            )}
          >
            {grid ? (
              <>
                <div id={nameId} role="gridcell" className={cn("flex min-w-0 flex-1 items-center gap-2")}>
                  {name}
                </div>
                <div role="gridcell" data-slot="tree-view-actions" className={cn("flex shrink-0 items-center")}>
                  <IGRPRowActions itemLabel={textOf(item)} actions={rowActions(item, list, parent)} />
                </div>
              </>
            ) : (
              name
            )}
          </div>
          {isOpen && (
            <ul role={grid ? "none" : "group"} className={cn("flex flex-col")}>
              {renderItems(item.children!, level + 1, item)}
            </ul>
          )}
        </li>
      )
    })

  if (loading)
    return <IGRPLoadingState variant="tree" label={loadingLabel ?? i18n.treeView.loading} className={className} />
  if (items.length === 0)
    return emptyState !== undefined ? emptyState : <IGRPEmptyState title={i18n.treeView.empty} className={className} />

  const rootProps = {
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    onFocus: () => {
      hasFocus.current = true
    },
    onBlur: (event: FocusEvent<HTMLElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget)) hasFocus.current = false
    },
  }

  return (
    <>
      {grid ? (
        // ARIA in HTML does not allow role="treegrid" on <ul>: the grid is a <div> and the list inside is role="none".
        <div ref={root as RefObject<HTMLDivElement>} role="treegrid" {...rootProps} className={cn(className)}>
          <ul role="none" className={cn("flex flex-col")}>
            {renderItems(items, 1)}
          </ul>
        </div>
      ) : (
        <ul
          ref={root as RefObject<HTMLUListElement>}
          role="tree"
          {...rootProps}
          className={cn("flex flex-col", className)}
        >
          {renderItems(items, 1)}
        </ul>
      )}
      <span role="status" className={cn("sr-only")}>
        {announcement}
      </span>
    </>
  )
}

export { IGRPTreeView, type IGRPTreeViewItem, type IGRPTreeViewProps }
