/* shadcn: 2026-09-15 */

"use client"

import * as React from "react"
import { cn } from "cn"

import { useIGRPi18n } from "../../i18n/context.js"
import { Button } from "./button.js"
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "lucide-react"

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  const i18n = useIGRPi18n()
  return (
    <nav
      role="navigation"
      aria-label={i18n.pagination.label}
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  )
}

function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="pagination-content" className={cn("flex items-center gap-1", className)} {...props} />
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationLinkProps = {
  isActive?: boolean
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">

function PaginationLink({ className, isActive, size = "icon", ...props }: PaginationLinkProps) {
  return (
    // IGRP: the current page is 600 (canvas «--input e --border nos controlos»).
    <Button
      asChild
      variant={isActive ? "outline" : "ghost"}
      size={size}
      className={cn(isActive && "font-semibold", className)}
    >
      <a aria-current={isActive ? "page" : undefined} data-slot="pagination-link" data-active={isActive} {...props} />
    </Button>
  )
}

function PaginationPrevious({
  className,
  text,
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  const i18n = useIGRPi18n()
  return (
    <PaginationLink
      aria-label={i18n.pagination.goToPrevious}
      size="default"
      className={cn("pl-2!", className)}
      {...props}
    >
      <ChevronLeftIcon data-icon="inline-start" />
      <span className="hidden sm:block">{text ?? i18n.pagination.previous}</span>
    </PaginationLink>
  )
}

function PaginationNext({
  className,
  text,
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  const i18n = useIGRPi18n()
  return (
    <PaginationLink aria-label={i18n.pagination.goToNext} size="default" className={cn("pr-2!", className)} {...props}>
      <span className="hidden sm:block">{text ?? i18n.pagination.next}</span>
      <ChevronRightIcon data-icon="inline-end" />
    </PaginationLink>
  )
}

function PaginationEllipsis({ className, ...props }: React.ComponentProps<"span">) {
  const i18n = useIGRPi18n()
  return (
    // IGRP: upstream hides the whole span, which also silenced the sr-only text below.
    <span
      data-slot="pagination-ellipsis"
      className={cn(
        "flex size-(--icon-btn) items-center justify-center [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <MoreHorizontalIcon aria-hidden="true" />
      <span className="sr-only">{i18n.pagination.morePages}</span>
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
}
