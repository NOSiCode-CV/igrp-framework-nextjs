"use client"

import type { ReactNode } from "react"

import { useIGRPi18n } from "../../i18n/index.js"
import { cn } from "./cn.js"
import { IGRPTimestamp } from "./timestamp.js"
import { IGRPLink } from "./typography/link.js"

/** At most this many rows; the rest is in the audit. */
const MAX_ROWS = 5

interface IGRPActivityFeedItem {
  id: string
  /** Who did it: «Marta Silva», «Sistema». */
  actor: ReactNode
  /** What they did, read after the actor: «criou o departamento Contabilidade». */
  action: ReactNode
  /** When: a `Date`, an ISO 8601 string or epoch milliseconds. */
  at: Date | string | number
}

interface IGRPActivityFeedProps {
  /** Newest first; only the first five show. */
  items: IGRPActivityFeedItem[]
  /** The full audit page. */
  href: string
  /** Overrides «Ver auditoria completa». */
  seeAllLabel?: string
  /** Overrides «Sem atividade recente.». */
  emptyText?: string
  className?: string
}

/**
 * The dashboard's recent activity: up to five «who did what, when» rows (relative time up
 * to 24 h, then date and time) and a link to the full audit.
 */
function IGRPActivityFeed({ items, href, seeAllLabel, emptyText, className }: IGRPActivityFeedProps) {
  const i18n = useIGRPi18n()
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyText ?? i18n.activityFeed.empty}</p>
      ) : (
        <ul className="flex flex-col divide-y">
          {items.slice(0, MAX_ROWS).map((item) => (
            <li key={item.id} className="flex items-baseline justify-between gap-3 py-2 text-sm">
              <span className="min-w-0">
                <span className="font-medium text-foreground">{item.actor}</span>{" "}
                <span className="text-muted-foreground">{item.action}</span>
              </span>
              <IGRPTimestamp value={item.at} className="shrink-0 text-xs text-muted-foreground" />
            </li>
          ))}
        </ul>
      )}
      <IGRPLink href={href} showIcon={false} size="sm" className="self-start">
        {seeAllLabel ?? i18n.activityFeed.seeAll}
      </IGRPLink>
    </div>
  )
}

export { IGRPActivityFeed, type IGRPActivityFeedItem, type IGRPActivityFeedProps }
