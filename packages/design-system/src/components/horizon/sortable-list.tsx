"use client"

import { useEffect, useId, useRef, useState, type DragEvent, type KeyboardEvent, type ReactNode } from "react"

import { cn } from "./cn.js"
import { igrpFormatMessage, useIGRPi18n } from "../../i18n/index.js"
import { IGRPIcon } from "./icon/index.js"
import { IGRPRowActions } from "./row-actions-menu.js"
import { Button } from "../primitives/button.js"

// Canvas T06 «Aplicações» (menus of an application) and M06: reorder with native drag and with the keyboard,
// the position announced. Touch browsers have no HTML5 drag, so the row ⋯ menu («Mover para cima / baixo») is
// the touch and fallback path, as on the board «Ações por linha».

/** Returns a copy of `list` with the item at `from` moved to `to`. Out-of-range indexes leave the order as is. */
function igrpMoveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list]
  if (from < 0 || to < 0 || from >= list.length || to >= list.length) return next
  const [moved] = next.splice(from, 1)
  next.splice(to, 0, moved as T)
  return next
}

type IGRPSortableListProps<T> = {
  /** The list's accessible name. */
  label: string
  items: T[]
  getId: (item: T) => string
  /** The row's name: used by the handle («Reordenar {label}»), the ⋯ menu and the announcements. */
  getLabel: (item: T) => string
  /** Receives the items in their new order, once per drop. The list is controlled: pass them back as `items`. */
  onReorder: (nextItems: T[]) => void
  /** Custom row: place `handle` (the drag handle) and `actions` (the ⋯ menu). Default: handle, label, menu. */
  renderItem?: (item: T, parts: { handle: ReactNode; actions: ReactNode }) => ReactNode
  disabled?: boolean
  className?: string
}

type Lifted = { id: string; ids: string[] }

/** A list the user reorders by dragging a row's handle, with the keyboard on the handle, or from the row's ⋯ menu. */
function IGRPSortableList<T>({
  label,
  items,
  getId,
  getLabel,
  onReorder,
  renderItem,
  disabled,
  className,
}: IGRPSortableListProps<T>) {
  const i18n = useIGRPi18n()
  const t = i18n.sortableList
  const instructionsId = `${useId()}-instructions`
  const [announcement, setAnnouncement] = useState("")
  const [lifted, setLifted] = useState<Lifted | null>(null)
  const [armedId, setArmedId] = useState<string | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const [overIndex, setOverIndex] = useState<number | null>(null)
  const handles = useRef(new Map<string, HTMLButtonElement>())
  const focusId = useRef<string | null>(null)

  const ids = items.map(getId)
  const total = ids.length
  const viewIds = lifted ? lifted.ids : ids

  // React moves keyed rows with insertBefore, which drops focus; put it back on the moved handle.
  useEffect(() => {
    const id = focusId.current
    if (id === null) return
    handles.current.get(id)?.focus()
    if (!lifted) focusId.current = null
  }, [lifted, items])

  const commit = (id: string, to: number) => {
    const from = ids.indexOf(id)
    if (from !== to) onReorder(igrpMoveItem(items, from, to))
    setAnnouncement(igrpFormatMessage(t.dropped, { label: getLabel(items[from]!), position: to + 1, total }))
  }

  const onHandleKeyDown = (event: KeyboardEvent, id: string) => {
    if (disabled || (lifted && lifted.id !== id)) return
    const index = ids.indexOf(id)
    if (event.key === " ") {
      event.preventDefault()
      focusId.current = id
      if (!lifted) {
        setLifted({ id, ids })
        setAnnouncement(igrpFormatMessage(t.lifted, { label: getLabel(items[index]!), position: index + 1, total }))
        return
      }
      setLifted(null)
      commit(id, lifted.ids.indexOf(id))
    } else if (lifted && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault()
      const at = lifted.ids.indexOf(id)
      const to = event.key === "ArrowUp" ? at - 1 : at + 1
      if (to < 0 || to >= total) return
      focusId.current = id
      setLifted({ id, ids: igrpMoveItem(lifted.ids, at, to) })
      setAnnouncement(igrpFormatMessage(t.moved, { position: to + 1, total }))
    } else if (lifted && event.key === "Escape") {
      event.preventDefault()
      focusId.current = id
      setLifted(null)
      setAnnouncement(t.cancelled)
    }
  }

  const endDrag = () => {
    setDragId(null)
    setOverIndex(null)
    setArmedId(null)
  }

  const onDragStart = (event: DragEvent<HTMLLIElement>, id: string) => {
    // Only a drag that starts on the handle (or the row it arms) reorders; a link or image inside the row keeps its own.
    const handle = handles.current.get(id)
    if (disabled || (event.target !== event.currentTarget && !handle?.contains(event.target as Node))) return
    event.dataTransfer.effectAllowed = "move"
    event.dataTransfer.setData("text/plain", id)
    setDragId(id)
  }

  const onDragOver = (event: DragEvent<HTMLLIElement>, index: number) => {
    if (dragId === null) return
    event.preventDefault()
    event.dataTransfer.dropEffect = "move"
    if (overIndex !== index) setOverIndex(index)
  }

  const onDrop = (event: DragEvent<HTMLLIElement>, index: number) => {
    if (dragId === null) return
    event.preventDefault()
    commit(dragId, index)
    endDrag()
  }

  const byId = new Map(items.map((item) => [getId(item), item] as const))
  const dragFrom = dragId === null ? -1 : ids.indexOf(dragId)

  return (
    <div className={className}>
      <ul aria-label={label} className="flex flex-col gap-1">
        {viewIds.map((id, index) => {
          const item = byId.get(id)!
          const itemLabel = getLabel(item)
          const state = dragId === id ? "dragging" : lifted && lifted.id === id ? "lifted" : undefined
          const indicator =
            overIndex === index && dragFrom !== -1 && dragFrom !== index
              ? dragFrom < index
                ? "after"
                : "before"
              : null

          const handle = (
            <Button
              ref={(el: HTMLButtonElement | null) => {
                if (el) handles.current.set(id, el)
                else handles.current.delete(id)
              }}
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={disabled}
              aria-label={igrpFormatMessage(t.handle, { label: itemLabel })}
              aria-describedby={instructionsId}
              className="cursor-grab touch-none text-muted-foreground"
              onKeyDown={(event) => onHandleKeyDown(event, id)}
              onPointerDown={() => setArmedId(id)}
              onPointerUp={() => setArmedId(null)}
            >
              <IGRPIcon iconName="GripVertical" aria-hidden="true" />
            </Button>
          )
          const at = ids.indexOf(id)
          const actions = (
            <IGRPRowActions
              itemLabel={itemLabel}
              actions={[
                {
                  id: "move-up",
                  label: t.moveUp,
                  iconName: "ArrowUp",
                  disabled: disabled || at === 0,
                  onSelect: () => commit(id, at - 1),
                },
                {
                  id: "move-down",
                  label: t.moveDown,
                  iconName: "ArrowDown",
                  disabled: disabled || at === total - 1,
                  onSelect: () => commit(id, at + 1),
                },
              ]}
            />
          )

          return (
            <li
              key={id}
              data-state={state}
              draggable={!disabled && armedId === id}
              onDragStart={(event) => onDragStart(event, id)}
              onDragOver={(event) => onDragOver(event, index)}
              onDrop={(event) => onDrop(event, index)}
              onDragEnd={endDrag}
              className={cn(
                "relative flex items-center gap-2 rounded-inner border border-border bg-card px-2 py-1.5 text-sm text-foreground",
                "data-[state=dragging]:border-dashed data-[state=dragging]:bg-muted data-[state=dragging]:text-muted-foreground",
                "data-[state=lifted]:border-primary data-[state=lifted]:bg-accent data-[state=lifted]:shadow-(--shadow-raised)"
              )}
            >
              {renderItem ? (
                renderItem(item, { handle, actions })
              ) : (
                <>
                  {handle}
                  <span className="min-w-0 flex-1 truncate">{itemLabel}</span>
                  {actions}
                </>
              )}
              {indicator && (
                <span
                  data-drop-indicator={indicator}
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-x-0 h-0.5 rounded-full bg-primary",
                    indicator === "after" ? "-bottom-[3px]" : "-top-[3px]"
                  )}
                />
              )}
            </li>
          )
        })}
      </ul>
      <span id={instructionsId} className="sr-only">
        {t.instructions}
      </span>
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </div>
  )
}

export { IGRPSortableList, igrpMoveItem, type IGRPSortableListProps }
