"use client"

import type * as React from "react"
import { useEffect, useState } from "react"
import { CheckCircle2Icon, FolderPlusIcon, InboxIcon, SearchXIcon } from "lucide-react"

import { cn } from "./cn.js"
import { igrpFormatMessage, useIGRPi18n } from "../../i18n/index.js"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader } from "../primitives/empty.js"
import { Skeleton } from "../primitives/skeleton.js"
import { Spinner } from "../primitives/spinner.js"
import { Button } from "../primitives/button.js"

// Canvas «Horizon DS v3 — Fundações e componentes», Feedback: «Estado vazio», «A carregar», «Erros».

type IGRPEmptyStateKind = "first-time" | "no-results" | "done" | "no-data"

const EMPTY_ICONS: Record<IGRPEmptyStateKind, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  "first-time": FolderPlusIcon,
  "no-results": SearchXIcon,
  done: CheckCircle2Icon,
  "no-data": InboxIcon,
}

/** Kinds that show the horizon motif; «no-results» and «done» keep the icon of the situation. */
const HORIZON_KINDS = new Set<IGRPEmptyStateKind>(["first-time", "no-data"])

type IGRPEmptyStateProps = {
  /** first-time: nothing created yet · no-results: the search or filters match nothing · done: nothing left to do · no-data: nothing recorded yet. */
  kind?: IGRPEmptyStateKind
  title: string
  /** What happened and what to do next. */
  description?: React.ReactNode
  /** The next step (a button or link). Full width on phones. */
  action?: React.ReactNode
  /** Heading level of the title. Default 3. */
  level?: 2 | 3 | 4
  className?: string
}

/** Says why there is nothing to show and what to do next; inside a table or as a whole page. */
function IGRPEmptyState({ kind = "no-data", title, description, action, level = 3, className }: IGRPEmptyStateProps) {
  const Icon = EMPTY_ICONS[kind]
  const Heading = `h${level}` as const
  return (
    <Empty role="status" className={cn("gap-4 p-6", className)} data-kind={kind}>
      <EmptyHeader>
        {HORIZON_KINDS.has(kind) ? (
          // Canvas «Marca e lockup»: the only brand drawing inside content, a sun rising on a thin horizon.
          <svg
            data-slot="empty-horizon"
            viewBox="0 0 72 28"
            width="72"
            height="28"
            aria-hidden="true"
            focusable="false"
            className="mb-2 shrink-0"
          >
            <path d="M24 24a12 12 0 0 1 24 0Z" className="fill-brand-sun" />
            <rect y="24" width="72" height="2" rx="1" className="fill-border" />
          </svg>
        ) : (
          <div
            data-slot="empty-icon"
            className="mb-2 flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground"
          >
            <Icon aria-hidden="true" className="size-5" />
          </div>
        )}
        <Heading className="text-base font-semibold text-balance text-foreground">{title}</Heading>
        {description && <EmptyDescription className="max-w-[40ch]">{description}</EmptyDescription>}
      </EmptyHeader>
      {action && (
        <EmptyContent className="w-full sm:w-auto [&>*]:h-11 [&>*]:w-full sm:[&>*]:h-9 sm:[&>*]:w-auto">
          {action}
        </EmptyContent>
      )}
    </Empty>
  )
}

type IGRPLoadingStateProps = {
  /** «A carregar {objeto}…», read by screen readers. */
  label: string
  /** The shape of what comes next. Default "spinner". */
  variant?: "spinner" | "list" | "table" | "detail" | "tree" | "cards"
  rows?: number
  columns?: number
  /** Spinner size: 14, 20 or 32 px. Default "md". */
  size?: "sm" | "md" | "lg"
  /** Shows nothing before this, so fast requests do not flash. Default 300. */
  delayMs?: number
  /** After this, shows `slowMessage` and «Cancelar». Default 10000. */
  slowAfterMs?: number
  slowMessage?: string
  onCancel?: () => void
  /** Also shows `label` as text under the shape (a panel that says «A carregar {secção}…»). */
  showLabel?: boolean
  className?: string
}

const SPINNER_SIZE = { sm: "size-3.5", md: "size-5", lg: "size-8" } as const

function Bar({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <Skeleton className={cn("motion-reduce:animate-none", className)} style={style} />
}

function LoadingShape({
  variant,
  rows,
  columns,
  size,
}: Required<Pick<IGRPLoadingStateProps, "variant" | "rows" | "columns" | "size">>) {
  const list = Array.from({ length: rows }, (_, i) => i)
  switch (variant) {
    case "spinner":
      return <Spinner className={cn("text-muted-foreground", SPINNER_SIZE[size])} role={undefined} aria-hidden="true" />
    case "table":
      return (
        <div className="flex w-full flex-col gap-3">
          {list.map((r) => (
            <div
              key={r}
              data-slot="loading-row"
              className="grid gap-3"
              style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: columns }, (_, c) => (
                <Bar key={c} className="h-4" />
              ))}
            </div>
          ))}
        </div>
      )
    case "detail":
      return (
        <div className="flex w-full flex-col gap-3">
          <Bar className="h-6 w-1/3" />
          {list.map((r) => (
            <div key={r} className="flex gap-4">
              <Bar className="h-4 w-1/4" />
              <Bar className="h-4 flex-1" />
            </div>
          ))}
        </div>
      )
    case "tree":
      return (
        <div className="flex w-full flex-col gap-2">
          {list.map((r) => (
            <Bar key={r} className="h-5" style={{ marginInlineStart: (r % 3) * 16 }} />
          ))}
        </div>
      )
    case "cards":
      return (
        <div className="grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((r) => (
            <Bar key={r} className="h-24 rounded-surface" />
          ))}
        </div>
      )
    default:
      return (
        <div className="flex w-full flex-col gap-3">
          {list.map((r) => (
            <div key={r} className="flex items-center gap-3">
              <Bar className="size-8 rounded-full" />
              <div className="flex flex-1 flex-col gap-1.5">
                <Bar className="h-4 w-2/5" />
                <Bar className="h-3 w-3/5" />
              </div>
            </div>
          ))}
        </div>
      )
  }
}

/** The one way to show that something loads: the shape of what comes next and a status message. */
function IGRPLoadingState({
  label,
  variant = "spinner",
  rows = 5,
  columns = 4,
  size = "md",
  delayMs = 300,
  slowAfterMs = 10_000,
  slowMessage,
  onCancel,
  showLabel = false,
  className,
}: IGRPLoadingStateProps) {
  const i18n = useIGRPi18n()
  const [shown, setShown] = useState(delayMs <= 0)
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const show = setTimeout(() => setShown(true), delayMs)
    const late = setTimeout(() => setSlow(true), slowAfterMs)
    return () => {
      clearTimeout(show)
      clearTimeout(late)
    }
  }, [delayMs, slowAfterMs])

  return (
    <div className={cn("flex flex-col items-center gap-3", variant !== "spinner" && "items-stretch", className)}>
      {shown && <LoadingShape variant={variant} rows={rows} columns={columns} size={size} />}
      <span role="status" className={showLabel ? "text-sm text-muted-foreground" : "sr-only"}>
        {shown ? label : ""}
      </span>
      {slow && (
        <p className="flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">
          {slowMessage ?? i18n.loadingState.slow}
          {onCancel && (
            <Button type="button" variant="link" className="h-auto p-0" onClick={onCancel}>
              {i18n.loadingState.cancel}
            </Button>
          )}
        </p>
      )}
    </div>
  )
}

type IGRPInlineErrorProps = {
  title?: string
  /** The public message, already resolved; never `error.message`. */
  message: string
  /** «Tentar novamente»; a Promise shows «A tentar…» until it settles. */
  onRetry?: () => void | Promise<unknown>
  retryLabel?: string
  /** Technical detail, folded under «Detalhe técnico». */
  details?: string
  /** Shown as «ref. {reference}» so support can find the request. */
  reference?: string
  className?: string
}

/** A request that failed inside a section or a dialog; the rest of the page keeps working. */
function IGRPInlineError({ title, message, onRetry, retryLabel, details, reference, className }: IGRPInlineErrorProps) {
  const i18n = useIGRPi18n()
  const [retrying, setRetrying] = useState(false)
  const retry = () => {
    if (retrying || !onRetry) return
    const result = onRetry()
    if (result && typeof (result as Promise<unknown>).then === "function") {
      setRetrying(true)
      ;(result as Promise<unknown>).finally(() => setRetrying(false))
    }
  }
  return (
    <div
      role="alert"
      className={cn("flex flex-col gap-2 rounded-inner border border-destructive bg-card p-4 text-sm", className)}
    >
      {title && <p className="font-semibold text-foreground">{title}</p>}
      <p className="text-foreground">{message}</p>
      {(reference || details) && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {reference && (
            <span className="font-mono">{igrpFormatMessage(i18n.inlineError.reference, { ref: reference })}</span>
          )}
          {details && (
            <details>
              <summary className="cursor-pointer">{i18n.inlineError.details}</summary>
              <p className="mt-1 font-mono break-all">{details}</p>
            </details>
          )}
        </div>
      )}
      {onRetry && (
        <div>
          <Button type="button" variant="outline" aria-disabled={retrying || undefined} onClick={retry}>
            {retrying ? i18n.inlineError.retrying : (retryLabel ?? i18n.inlineError.retry)}
          </Button>
        </div>
      )}
    </div>
  )
}

export {
  IGRPEmptyState,
  type IGRPEmptyStateProps,
  type IGRPEmptyStateKind,
  IGRPLoadingState,
  type IGRPLoadingStateProps,
  IGRPInlineError,
  type IGRPInlineErrorProps,
}
