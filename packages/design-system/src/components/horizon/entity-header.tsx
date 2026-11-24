"use client"

import { isValidElement, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { CopyIcon, EllipsisIcon } from "lucide-react"

import { cn } from "./cn.js"
import { useIGRPi18n } from "../../i18n/index.js"
import { Avatar, AvatarFallback, AvatarImage } from "../primitives/avatar.js"
import { Button } from "../primitives/button.js"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../primitives/dropdown-menu.js"
import { IGRPIcon } from "./icon/index.js"
import { IGRPInlineEdit, type IGRPInlineEditProps } from "./inline-edit.js"
import type { IGRPRowAction } from "./row-actions-menu.js"

// Canvas «Horizon Templates v3 · Organismos», IGRPEntityHeader: one header for every detail page
// (user, OAuth client, department, application). Stacks in a column on phones; the title wraps, never truncates.

/**
 * Props for the IGRPEntityHeader component.
 * @see IGRPEntityHeader
 */
interface IGRPEntityHeaderProps {
  /** The detail page's h1. Ignored when `editableTitle` is set. */
  title: React.ReactNode
  subtitle?: React.ReactNode
  /** A node, or `{ src, name }`: the image is decorative (the title names it) and the initials come from `name`. */
  avatar?: React.ReactNode | { src?: string; name: string }
  /** Usually an `IGRPStatusBadge`. */
  status?: React.ReactNode
  /** «ID do cliente portal-cidadao»; `copyable` adds a copy button that announces «Copiado». */
  identifier?: { label: string; value: string; copyable?: boolean }
  /** Shown as a description list under the header. */
  meta?: { label: string; value: React.ReactNode }[]
  /** The primary action. Always visible, at every width. */
  actions?: React.ReactNode
  /**
   * Secondary actions. Non-destructive ones show as buttons from `sm` up and move into the ⋯ menu
   * below it; destructive ones always live in the ⋯ menu, last.
   */
  secondaryActions?: IGRPRowAction[]
  /** Renders the title with `IGRPInlineEdit` (as the h1). */
  editableTitle?: Omit<IGRPInlineEditProps, "as">
  className?: string
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase()
}

function isAvatarData(avatar: IGRPEntityHeaderProps["avatar"]): avatar is { src?: string; name: string } {
  return typeof avatar === "object" && avatar !== null && !isValidElement(avatar) && "name" in avatar
}

function CopyButton({ label, value }: { label: string; value: string }) {
  const i18n = useIGRPi18n()
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        className="text-muted-foreground"
        aria-label={`${i18n.entityHeader.copy} ${label}`}
        onClick={() =>
          void navigator.clipboard?.writeText(value).then(() => {
            setCopied(true)
            clearTimeout(timer.current)
            timer.current = setTimeout(() => setCopied(false), 2000)
          })
        }
      >
        <CopyIcon aria-hidden="true" />
      </Button>
      <span role="status" className="text-xs text-muted-foreground">
        {copied ? i18n.entityHeader.copied : null}
      </span>
    </>
  )
}

/** Header of a detail page: avatar, title, status, identifier, metadata and actions. */
function IGRPEntityHeader({
  title,
  subtitle,
  avatar,
  status,
  identifier,
  meta,
  actions,
  secondaryActions = [],
  editableTitle,
  className,
}: IGRPEntityHeaderProps) {
  const i18n = useIGRPi18n()
  const visible = secondaryActions.filter((action) => !action.hidden)
  const regular = visible.filter((action) => action.tone !== "destructive")
  const destructive = visible.filter((action) => action.tone === "destructive")

  const menuItem = (action: IGRPRowAction, extra?: string) => (
    <DropdownMenuItem
      key={action.id}
      variant={action.tone === "destructive" ? "destructive" : "default"}
      disabled={action.disabled}
      onSelect={action.onSelect}
      className={extra}
      asChild={!!action.href && !action.disabled}
    >
      {action.href && !action.disabled ? <Link href={action.href}>{action.label}</Link> : action.label}
    </DropdownMenuItem>
  )

  return (
    <header className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start">
          {isAvatarData(avatar) ? (
            <Avatar className="size-12 shrink-0">
              {avatar.src && <AvatarImage src={avatar.src} alt="" />}
              <AvatarFallback className="text-sm font-medium">{initials(avatar.name)}</AvatarFallback>
            </Avatar>
          ) : (
            avatar
          )}
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-foreground [&_:is(h1)]:text-[22px] [&_:is(h1)]:leading-tight [&_:is(h1)]:font-bold [&_:is(h1)]:tracking-[-0.01em]">
              {editableTitle ? <IGRPInlineEdit {...editableTitle} as="h1" /> : <h1 className="break-words">{title}</h1>}
              {status}
            </div>
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
            {identifier && (
              <p className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
                <span>{identifier.label}</span>
                <code className="rounded-control bg-muted px-1.5 font-mono text-xs text-foreground">
                  {identifier.value}
                </code>
                {identifier.copyable && <CopyButton label={identifier.label} value={identifier.value} />}
              </p>
            )}
          </div>
        </div>

        {(actions || visible.length > 0) && (
          <div className="flex shrink-0 items-center gap-2">
            {regular.map((action) =>
              action.href && !action.disabled ? (
                <Button key={action.id} variant="outline" className="max-sm:hidden" asChild>
                  <Link href={action.href}>{action.label}</Link>
                </Button>
              ) : (
                <Button
                  key={action.id}
                  type="button"
                  variant="outline"
                  className="max-sm:hidden"
                  disabled={action.disabled}
                  title={action.disabled ? action.disabledReason : undefined}
                  onClick={action.onSelect}
                >
                  {action.iconName && <IGRPIcon iconName={action.iconName} size={16} aria-hidden="true" />}
                  {action.label}
                </Button>
              )
            )}
            {actions}
            {visible.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={i18n.entityHeader.moreActions}
                    // Only the regular actions use the menu below sm; with no destructive ones it hides from sm up.
                    className={cn("text-muted-foreground", destructive.length === 0 && "sm:hidden")}
                  >
                    <EllipsisIcon aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {regular.map((action) => menuItem(action, "sm:hidden"))}
                  {destructive.length > 0 && regular.length > 0 && <DropdownMenuSeparator className="sm:hidden" />}
                  {destructive.map((action) => menuItem(action))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        )}
      </div>

      {meta && meta.length > 0 && (
        <dl className="flex flex-wrap gap-x-8 gap-y-3">
          {meta.map((item) => (
            <div key={item.label} className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">{item.label}</dt>
              <dd className="text-sm text-foreground">{item.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </header>
  )
}

export { IGRPEntityHeader, type IGRPEntityHeaderProps }
