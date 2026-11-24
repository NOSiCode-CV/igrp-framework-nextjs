"use client"

import { Fragment } from "react"
import Link from "next/link"

import { cn } from "./cn.js"
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../primitives/breadcrumb.js"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../primitives/dropdown-menu.js"
import { useIsMobile } from "../../hooks/use-mobile.js"
import { useIGRPi18n } from "../../i18n/index.js"

/** One level of the path. The last one is the current page and is never a link. */
interface IGRPBreadcrumbItem {
  label: string
  href?: string
}

interface IGRPBreadcrumbProps {
  /** The path, root first. The last item is the current page. */
  items: IGRPBreadcrumbItem[]
  className?: string
  /**
   * Most levels shown before the earlier ones collapse into «…», which opens the full path in a menu.
   * Default: 3 on narrow screens (< 768 px), no collapsing on wider ones.
   */
  maxVisible?: number
}

/**
 * The page path for pages outside the app chrome (which has its own breadcrumbs in next-ui).
 * Labels come from the app, already in PT-PT; codes and UUIDs are shown as passed.
 */
function IGRPBreadcrumb({ items, className, maxVisible }: IGRPBreadcrumbProps) {
  const i18n = useIGRPi18n()
  const isMobile = useIsMobile()
  const limit = maxVisible ?? (isMobile ? 3 : Number.POSITIVE_INFINITY)

  if (items.length === 0) return null

  const collapsed = items.length > limit
  // The «…» takes one slot; the current page always stays visible.
  const shown = collapsed ? items.slice(-Math.max(1, limit - 1)) : items
  const ancestors = items.slice(0, -1)
  const last = items.length - 1

  return (
    <Breadcrumb className={cn("min-w-0", className)}>
      <BreadcrumbList className="flex-nowrap">
        {collapsed && (
          <BreadcrumbItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={i18n.breadcrumb.more}
                className="flex items-center rounded-sm focus-visible:focus-ring pointer-coarse:size-11 pointer-coarse:justify-center"
              >
                <BreadcrumbEllipsis />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {ancestors.map((item, index) =>
                  item.href ? (
                    <DropdownMenuItem key={index} asChild>
                      <Link href={item.href}>{item.label}</Link>
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem key={index} disabled>
                      {item.label}
                    </DropdownMenuItem>
                  )
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </BreadcrumbItem>
        )}
        {shown.map((item, index) => {
          const isCurrent = items.length - shown.length + index === last
          return (
            <Fragment key={index}>
              {(collapsed || index > 0) && <BreadcrumbSeparator />}
              <BreadcrumbItem className={cn(isCurrent && "min-w-0")}>
                {isCurrent ? (
                  <BreadcrumbPage title={item.label} className="truncate">
                    {item.label}
                  </BreadcrumbPage>
                ) : item.href ? (
                  <BreadcrumbLink asChild className="whitespace-nowrap">
                    <Link href={item.href}>{item.label}</Link>
                  </BreadcrumbLink>
                ) : (
                  <span className="whitespace-nowrap">{item.label}</span>
                )}
              </BreadcrumbItem>
            </Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}

export { IGRPBreadcrumb, type IGRPBreadcrumbProps, type IGRPBreadcrumbItem }
