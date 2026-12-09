"use client"

import Link from "next/link"
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react"

import { cn } from "./cn.js"
import { useIGRPi18n } from "../../i18n/index.js"
import { igrpGetInitials } from "../../lib/utilities.js"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../primitives/dropdown-menu.js"

// Canvas «Horizon DS v3 · Identidade», board «Marca e lockup», and «Horizon Templates v3», IGRPAppShell
// (top of the sidebar, entity switch): the mark never takes the entity accent, and an entity without an
// emblem shows only its name, never a monogram in the lockup.

type IGRPEmblem = React.ReactNode | string

function Emblem({ emblem, className }: { emblem: IGRPEmblem; className?: string }) {
  // The entity name always sits next to it, so the image is decorative.
  return typeof emblem === "string" ? (
    <img src={emblem} alt="" className={cn("w-auto object-contain", className)} />
  ) : (
    <span aria-hidden="true" className={cn("inline-flex", className)}>
      {emblem}
    </span>
  )
}

/** The Horizon symbol: half sun over the horizon line, always 28 × 16. */
function HorizonSymbol({ className }: { className?: string }) {
  // Sun: --brand-sun (#5F86C6 / Névoa). Line: --focus-ring (Atlântico / Névoa). Neither follows the entity accent.
  return (
    <svg
      viewBox="0 0 28 16"
      width="28"
      height="16"
      aria-hidden="true"
      focusable="false"
      className={cn("h-4 w-7 shrink-0 fill-focus-ring", className)}
    >
      <path d="M6 13a8 8 0 0 1 16 0Z" className="fill-brand-sun" />
      <rect x="0" y="13" width="28" height="3" rx="1.5" />
    </svg>
  )
}

type IGRPBrandLockupProps = {
  /** The app name, in Portuguese («Centro de Aplicações»). */
  appName: string
  /** Shown after a separator: emblem (node or image URL), name and optional unit line. */
  entity?: { name: string; unit?: string; emblem?: IGRPEmblem }
  /** Shows the «Horizon» wordmark. Only for brand screens (site, sign-in), not in each app. */
  showWordmark?: boolean
  /** Turns the symbol and app name into a link (usually home). */
  href?: string
  className?: string
}

/** The app header lockup: Horizon symbol, app name and, optionally, the entity. */
function IGRPBrandLockup({ appName, entity, showWordmark, href, className }: IGRPBrandLockupProps) {
  const brand = (
    <>
      <HorizonSymbol />
      {showWordmark && (
        <span className="text-sm font-bold tracking-[-0.01em]">
          {/* igrp-i18n-ignore */}
          Horizon
        </span>
      )}
      {/* Canvas «Marca e lockup»: the app name is 15 px bold, 14 px from the symbol. */}
      <span className="text-[15px] font-bold">{appName}</span>
    </>
  )
  return (
    <div className={cn("flex min-w-0 items-center gap-3.5 text-foreground", className)}>
      {href ? (
        <Link href={href} className="flex items-center gap-3.5 rounded-sm focus-visible:focus-ring">
          {brand}
        </Link>
      ) : (
        <span className="flex items-center gap-3.5">{brand}</span>
      )}
      {entity && (
        <>
          <span aria-hidden="true" className="h-6 w-px shrink-0 bg-border" />
          <span className="flex min-w-0 items-center gap-2">
            {entity.emblem != null && <Emblem emblem={entity.emblem} className="h-7 shrink-0" />}
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-[13px] font-semibold">{entity.name}</span>
              {entity.unit && <span className="truncate text-xs text-muted-foreground">{entity.unit}</span>}
            </span>
          </span>
        </>
      )}
    </div>
  )
}

type IGRPEntity = {
  id: string
  name: string
  /** Two letters for the badge («NO»). Defaults to the name's initials. */
  shortName?: string
  /** Official emblem (node or image URL); replaces the badge. */
  emblem?: IGRPEmblem
}

type IGRPEntitySwitcherProps = {
  entities: IGRPEntity[]
  currentId: string
  /** Called with the chosen entity id; the app opens the same page in that entity. */
  onEntityChange?: (id: string) => void
  /** Accessible name of the switch button. Defaults to «Trocar de entidade». */
  label?: string
  /** Collapsed sidebar: only the badge or emblem shows. */
  collapsed?: boolean
  className?: string
}

function EntityBadge({ entity }: { entity: IGRPEntity }) {
  if (entity.emblem != null) return <Emblem emblem={entity.emblem} className="size-8 shrink-0" />
  return (
    <span
      aria-hidden="true"
      // Canvas «Acento por entidade»: without the official emblem, a dashed placeholder, never an accent square.
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-dashed border-input text-xs font-semibold text-muted-foreground"
    >
      {entity.shortName ?? igrpGetInitials(entity.name)}
    </span>
  )
}

/** Top of the sidebar: the current entity, and a menu to switch when the person has more than one. */
function IGRPEntitySwitcher({
  entities,
  currentId,
  onEntityChange,
  label,
  collapsed,
  className,
}: IGRPEntitySwitcherProps) {
  const i18n = useIGRPi18n()
  const current = entities.find((entity) => entity.id === currentId) ?? entities[0]
  if (!current) return null

  const body = (
    <>
      <EntityBadge entity={current} />
      <span className={cn("flex min-w-0 flex-1 flex-col text-left leading-tight", collapsed && "sr-only")}>
        <span className={cn("truncate text-sm font-medium", collapsed && "sr-only")}>{current.name}</span>
        {/* A text space, so the accessible name reads «NOSi Entidade» and not «NOSiEntidade». */}
        {!collapsed && " "}
        {!collapsed && <span className="text-xs text-muted-foreground">{i18n.entitySwitcher.caption}</span>}
      </span>
    </>
  )

  // Only people with access to more than one entity get the button.
  if (entities.length < 2) {
    return <div className={cn("flex min-w-0 items-center gap-2.5 p-2", className)}>{body}</div>
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex min-h-11 w-full min-w-0 items-center gap-2.5 rounded-md p-2 text-foreground hover:bg-muted focus-visible:focus-ring",
            collapsed && "w-auto justify-center",
            className
          )}
        >
          {body}
          {/* The name comes from the visible text, then says what the button does (WCAG 2.5.3). */}
          <span className="sr-only">, {label ?? i18n.entitySwitcher.label}</span>
          {!collapsed && <ChevronsUpDownIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-64">
        {entities.map((entity) => {
          const isCurrent = entity.id === current.id
          return (
            <DropdownMenuItem
              key={entity.id}
              className="pointer-coarse:min-h-11"
              onSelect={() => onEntityChange?.(entity.id)}
            >
              <EntityBadge entity={entity} />
              <span className="min-w-0 flex-1 truncate">{entity.name}</span>
              {isCurrent && (
                <>
                  <CheckIcon aria-hidden="true" />
                  <span className="sr-only">{i18n.entitySwitcher.current}</span>
                </>
              )}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { IGRPBrandLockup, type IGRPBrandLockupProps, IGRPEntitySwitcher, type IGRPEntitySwitcherProps, type IGRPEntity }
