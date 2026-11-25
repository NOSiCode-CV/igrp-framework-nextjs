"use client"

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { LockIcon } from "lucide-react"

import { igrpFormatMessage, useIGRPi18n } from "../../i18n/index.js"
import { IGRPButton } from "./button.js"
import { cn } from "./cn.js"
import { IGRPEmptyState, IGRPInlineError, IGRPLoadingState } from "./feedback-states.js"

// Canvas «Horizon Templates v3», board «Caixa de trabalho»: list and detail side by side from 1024 px.

/**
 * Props for the IGRPSplitView component.
 * @see IGRPSplitView
 */
type IGRPSplitViewProps = {
  list: ReactNode
  detail: ReactNode
  /** Below 1024 px only one pane shows: the detail when true, the list otherwise. */
  showDetail: boolean
  /** The «Voltar à lista» control, below 1024 px. */
  onBack: () => void
  /** Region names. Default «Lista» and «Detalhe». */
  listLabel?: string
  detailLabel?: string
  className?: string
}

/**
 * A list and the open item side by side from 1024 px (`lg`); below that, one pane at a time with
 * «Voltar à lista». The breakpoint is CSS only, so server and client render the same markup.
 */
function IGRPSplitView({ list, detail, showDetail, onBack, listLabel, detailLabel, className }: IGRPSplitViewProps) {
  const t = useIGRPi18n().workQueue
  return (
    <div className={cn("grid min-h-0 gap-4 lg:grid-cols-[minmax(18rem,2fr)_3fr]", className)}>
      <section
        aria-label={listLabel ?? t.list}
        className={cn("min-w-0 flex-col gap-3", showDetail ? "hidden lg:flex" : "flex")}
      >
        {list}
      </section>
      <section
        aria-label={detailLabel ?? t.detail}
        className={cn("min-w-0 flex-col gap-3", showDetail ? "flex" : "hidden lg:flex")}
      >
        <div className={cn("lg:hidden")}>
          <IGRPButton variant="ghost" size="sm" showIcon iconName="ArrowLeft" onClick={onBack}>
            {t.back}
          </IGRPButton>
        </div>
        {detail}
      </section>
    </div>
  )
}

/** Who holds an item. `null`: no one yet, so opening it claims it. */
type IGRPWorkQueueAssignee = { name: string; isMe?: boolean } | null

/**
 * Props for the IGRPWorkQueue component.
 * @see IGRPWorkQueue
 */
type IGRPWorkQueueProps<T> = {
  /** Names the list: «Pedidos de acesso». */
  label: string
  /** In the order to handle them: overdue first. */
  items: T[]
  getId: (item: T) => string
  /** The row's content: who, what, and the deadline in words. No buttons or links: the row is an option. */
  renderItem: (item: T) => ReactNode
  /** The open item. `locked` is true while someone else holds it or the claim has not gone through: do not decide then. */
  renderDetail: (item: T, state: { locked: boolean }) => ReactNode
  selectedId: string | null
  /** Click or Enter opens an item; «Voltar à lista» passes `null`. */
  onSelect: (id: string | null) => void
  /** Who holds each item. Without it there is no claiming or locking. */
  getAssignee?: (item: T) => IGRPWorkQueueAssignee
  /** Called when the person opens an item no one holds. Update `getAssignee` when it resolves. */
  onClaim?: (id: string) => Promise<void>
  /** Views, filters, counts: above the list. */
  toolbar?: ReactNode
  loading?: boolean
  /** The public message of a failed load. */
  error?: string
  onRetry?: () => void | Promise<unknown>
  /** Replaces «Não há pedidos por tratar.». */
  empty?: ReactNode
  className?: string
}

/**
 * The work queue: items that wait for a decision, with the open one beside the list. ↑ ↓ move through
 * the list, Enter opens. Opening an item no one holds claims it; an item someone else holds says
 * «{name} está a tratar» and its detail is locked.
 */
function IGRPWorkQueue<T>({
  label,
  items,
  getId,
  renderItem,
  renderDetail,
  selectedId,
  onSelect,
  getAssignee,
  onClaim,
  toolbar,
  loading,
  error,
  onRetry,
  empty,
  className,
}: IGRPWorkQueueProps<T>) {
  const t = useIGRPi18n().workQueue
  const listRef = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState<string | null>(null)
  const [claim, setClaim] = useState<{ id: string; failed: boolean } | null>(null)

  const ids = items.map(getId)
  const selected = selectedId !== null && ids.includes(selectedId) ? items[ids.indexOf(selectedId)] : undefined
  const activeId = active !== null && ids.includes(active) ? active : selected ? selectedId : ids[0]

  const runClaim = (id: string) => {
    if (!onClaim) return
    setClaim({ id, failed: false })
    Promise.resolve()
      .then(() => onClaim(id))
      .then(
        () => setClaim((current) => (current && current.id === id ? null : current)),
        (reason: unknown) => {
          setClaim((current) => (current && current.id === id ? { id, failed: true } : current))
          if (typeof globalThis.reportError === "function") globalThis.reportError(reason)
        }
      )
  }

  const open = (item: T) => {
    const id = getId(item)
    setActive(id)
    onSelect(id)
    if (getAssignee && getAssignee(item) === null && !(claim && claim.id === id && !claim.failed)) runClaim(id)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLLIElement>) => {
    const index = ids.indexOf(activeId ?? "")
    const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: ids.length - 1 }[event.key]
    if (next !== undefined) {
      event.preventDefault()
      const to = Math.max(0, Math.min(ids.length - 1, next))
      setActive(ids[to] ?? null)
      const option = listRef.current && listRef.current.querySelectorAll<HTMLElement>("[role=option]")[to]
      if (option) option.focus()
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      const item = items[index]
      if (item !== undefined) open(item)
    }
  }

  let list: ReactNode
  if (loading) list = <IGRPLoadingState label={t.loading} variant="list" />
  else if (error) list = <IGRPInlineError message={error} onRetry={onRetry} />
  else if (items.length === 0) list = empty ?? <IGRPEmptyState kind="done" title={t.empty} />
  else
    list = (
      <ul
        ref={listRef}
        role="listbox"
        aria-label={label}
        className={cn("flex flex-col divide-y rounded-lg border bg-card")}
      >
        {items.map((item, index) => {
          const id = ids[index]
          return (
            <li
              key={id}
              role="option"
              aria-selected={id === selectedId}
              tabIndex={id === activeId ? 0 : -1}
              onClick={() => open(item)}
              onKeyDown={onKeyDown}
              className={cn(
                "flex min-h-11 cursor-pointer flex-col gap-1 px-4 py-3 text-sm outline-none hover:bg-accent focus-visible:focus-ring aria-selected:bg-accent aria-selected:font-medium"
              )}
            >
              {renderItem(item)}
            </li>
          )
        })}
      </ul>
    )

  let detail: ReactNode = <p className={cn("text-sm text-muted-foreground")}>{t.noSelection}</p>
  if (selected) {
    const id = getId(selected)
    const assignee = getAssignee ? getAssignee(selected) : undefined
    const claimState = claim && claim.id === id ? claim : null
    const other = assignee && !assignee.isMe ? assignee.name : undefined
    let note: ReactNode = null
    if (claimState && claimState.failed)
      note = (
        <div
          role="alert"
          className={cn(
            "flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive bg-card p-3 text-sm"
          )}
        >
          {t.claimFailed}
          <IGRPButton size="sm" variant="outline" onClick={() => runClaim(id)}>
            {t.claim}
          </IGRPButton>
        </div>
      )
    else if (other)
      note = (
        <p className={cn("flex items-center gap-2 rounded-lg bg-muted p-3 text-sm")}>
          <LockIcon aria-hidden="true" className={cn("size-4 shrink-0")} />
          {igrpFormatMessage(t.lockedBy, { name: other })}
        </p>
      )
    detail = (
      <>
        <span role="status" className={cn("text-sm text-muted-foreground empty:hidden")}>
          {claimState && !claimState.failed ? t.claiming : ""}
        </span>
        {note}
        {renderDetail(selected, { locked: Boolean(other || claimState) })}
      </>
    )
  }

  return (
    <IGRPSplitView
      className={className}
      listLabel={label}
      showDetail={Boolean(selected)}
      onBack={() => onSelect(null)}
      list={
        <>
          {toolbar}
          {list}
        </>
      }
      detail={detail}
    />
  )
}

export { IGRPSplitView, type IGRPSplitViewProps, IGRPWorkQueue, type IGRPWorkQueueProps, type IGRPWorkQueueAssignee }
