"use client"

import type * as React from "react"
import Link from "next/link"

import { cn } from "./cn.js"
import { useIGRPLocale } from "../../i18n/index.js"
import { igrpNumberFormat } from "../../lib/intl.js"
import { IGRPIcon, type IGRPIconName } from "./icon/index.js"
import { IGRPLink } from "./typography/link.js"
import { Button } from "../primitives/button.js"
import { Card, CardContent, CardHeader, CardTitle } from "../primitives/card.js"

// Canvas «Horizon · Identidades v3», board «IGRPDashboardPage»: the metric row, the
// «Precisa de atenção» card and the shortcuts card.

/** The metric row: the first metric takes 2fr and the next three 1fr; it stacks on narrow screens. */
function IGRPMetricGrid({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-3 sm:grid-cols-2 sm:*:first:col-span-2 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))] lg:*:first:col-span-1",
        className
      )}
      {...props}
    />
  )
}

/** A small line of the recent trend. Decorative: the value beside it carries the meaning. */
function IGRPSparkline({ values, className }: { values: number[]; className?: string }) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const range = Math.max(...values) - min || 1
  const points = values.map((v, i) => `${(i / (values.length - 1)) * 100},${34 - ((v - min) / range) * 32}`).join(" ")
  return (
    <svg
      viewBox="0 0 100 36"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn("mt-1 block h-9 w-full max-w-60", className)}
    >
      <polyline
        points={points}
        fill="none"
        stroke="var(--active-bar)"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

type IGRPMetricCardProps = {
  label: React.ReactNode
  /** Makes the label a link to the list behind the number. */
  href?: string
  /** A number is formatted in the provider's locale. */
  value: React.ReactNode
  caption?: React.ReactNode
  /** The row's first metric: a 40px value. */
  emphasis?: boolean
  /** Recent values, drawn as a sparkline under the value. */
  trend?: number[]
  className?: string
}

function IGRPMetricCard({ label, href, value, caption, emphasis = false, trend, className }: IGRPMetricCardProps) {
  const locale = useIGRPLocale()
  const shown = typeof value === "number" ? igrpNumberFormat(locale).format(value) : value
  const labelClass = "text-[13px] text-foreground"
  return (
    <Card className={cn("gap-1", className)}>
      <CardContent className="gap-1">
        {href ? (
          <IGRPLink href={href} showIcon={false} className={cn(labelClass, "decoration-input!")}>
            {label}
          </IGRPLink>
        ) : (
          <span className={labelClass}>{label}</span>
        )}
        <span className={cn("font-bold tabular-nums", emphasis ? "text-[40px] leading-[1.1]" : "text-2xl")}>
          {shown}
        </span>
        {trend && <IGRPSparkline values={trend} />}
        {caption && <span className="text-xs text-muted-foreground">{caption}</span>}
      </CardContent>
    </Card>
  )
}

type IGRPDashboardAction = { label: React.ReactNode; href?: string; onClick?: () => void }

type IGRPAttentionItem = {
  id: string
  iconName?: IGRPIconName
  text: React.ReactNode
  action?: IGRPDashboardAction
}

type IGRPAttentionCardProps = { title: React.ReactNode; items: IGRPAttentionItem[]; className?: string }

function DashboardAction({ action }: { action: IGRPDashboardAction }) {
  if (action.href) {
    return (
      <IGRPLink href={action.href} showIcon={false} className="shrink-0">
        {action.label}
      </IGRPLink>
    )
  }
  return (
    <Button type="button" variant="link" className="h-auto shrink-0 p-0" onClick={action.onClick}>
      {action.label}
    </Button>
  )
}

/** What needs the user now: one row per item, with the action that settles it. Renders nothing when empty. */
function IGRPAttentionCard({ title, items, className }: IGRPAttentionCardProps) {
  if (items.length === 0) return null
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-2">
          {items.map((item, index) => (
            <li key={item.id} className={cn("flex items-center gap-2.5", index > 0 && "border-t pt-2")}>
              {item.iconName && (
                <span className="flex text-muted-foreground">
                  <IGRPIcon iconName={item.iconName} size={16} aria-hidden="true" />
                </span>
              )}
              <span className="min-w-0 flex-1">{item.text}</span>
              {item.action && <DashboardAction action={item.action} />}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

type IGRPShortcut = {
  id: string
  label: React.ReactNode
  iconName?: IGRPIconName
  href?: string
  onClick?: () => void
}

type IGRPShortcutsCardProps = { title: React.ReactNode; items: IGRPShortcut[]; className?: string }

/** Frequent tasks as full-width outline buttons, left aligned. */
function IGRPShortcutsCard({ title, items, className }: IGRPShortcutsCardProps) {
  const buttonClass = "w-full justify-start"
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="gap-2.5">
        {items.map((item) => {
          const content = (
            <>
              {item.iconName && <IGRPIcon iconName={item.iconName} size={16} aria-hidden="true" />}
              {item.label}
            </>
          )
          return item.href ? (
            <Button key={item.id} variant="outline" className={buttonClass} asChild>
              <Link href={item.href}>{content}</Link>
            </Button>
          ) : (
            <Button key={item.id} type="button" variant="outline" className={buttonClass} onClick={item.onClick}>
              {content}
            </Button>
          )
        })}
      </CardContent>
    </Card>
  )
}

export {
  IGRPMetricGrid,
  IGRPMetricCard,
  type IGRPMetricCardProps,
  IGRPAttentionCard,
  type IGRPAttentionCardProps,
  type IGRPAttentionItem,
  IGRPShortcutsCard,
  type IGRPShortcutsCardProps,
  type IGRPShortcut,
  type IGRPDashboardAction,
}
