"use client"

import { Fragment, useId, useState } from "react"
import Link from "next/link"
import { EllipsisIcon } from "lucide-react"

import { cn } from "./cn.js"
import { igrpFormatMessage, useIGRPi18n } from "../../i18n/index.js"
import { useIGRPCoarsePointer } from "../../hooks/use-coarse-pointer.js"
import { IGRPIcon, type IGRPIconName } from "./icon/index.js"
import { Button } from "../primitives/button.js"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../primitives/dropdown-menu.js"
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "../primitives/drawer.js"

// Canvas «Horizon DS v3 — Fundações e componentes», board «Ações por linha»: one ⋯ menu per row in
// any container (tree, card, list), named after the row, destructive last, disabled with a reason.

type IGRPRowAction = {
  id: string
  label: string
  iconName?: IGRPIconName
  onSelect?: () => void
  href?: string
  /** Destructive actions go last, after a separator. End the label with «…» when it opens a confirmation. */
  tone?: "default" | "destructive"
  disabled?: boolean
  /** Shown under the label and read as its description. */
  disabledReason?: string
  hidden?: boolean
}

type IGRPRowActionsProps = {
  /** The row's name: the trigger reads «Ações para {itemLabel}». */
  itemLabel: string
  actions: IGRPRowAction[]
  className?: string
}

function ordered(actions: IGRPRowAction[]) {
  const visible = actions.filter((action) => !action.hidden)
  return {
    visible,
    regular: visible.filter((action) => action.tone !== "destructive"),
    destructive: visible.filter((action) => action.tone === "destructive"),
  }
}

/** The row's actions: a direct button when there is one, a ⋯ menu (a bottom sheet on touch screens) otherwise. */
function IGRPRowActions({ itemLabel, actions, className }: IGRPRowActionsProps) {
  const i18n = useIGRPi18n()
  const coarse = useIGRPCoarsePointer()
  const baseId = useId()
  const [sheetOpen, setSheetOpen] = useState(false)
  const { visible, regular, destructive } = ordered(actions)
  if (visible.length === 0) return null

  if (visible.length === 1) {
    const only = visible[0]!
    const content = (
      <>
        {only.iconName && <IGRPIcon iconName={only.iconName} size={16} aria-hidden="true" />}
        {only.label}
      </>
    )
    return only.href && !only.disabled ? (
      <Button variant="outline" size="sm" className={className} asChild>
        <Link href={only.href}>{content}</Link>
      </Button>
    ) : (
      <Button
        type="button"
        variant="outline"
        size="sm"
        className={className}
        aria-disabled={only.disabled || undefined}
        title={only.disabled ? only.disabledReason : undefined}
        onClick={only.disabled ? undefined : only.onSelect}
      >
        {content}
      </Button>
    )
  }

  const name = igrpFormatMessage(i18n.dataTable.actionsFor, { name: itemLabel })
  const trigger = (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={name}
      className={cn("text-muted-foreground", className)}
    >
      <EllipsisIcon aria-hidden="true" />
    </Button>
  )
  const reasonId = (action: IGRPRowAction) => `${baseId}-${action.id}-reason`

  const itemBody = (action: IGRPRowAction) => (
    <span className="flex flex-col">
      <span className="flex items-center gap-2.5">
        {action.iconName && <IGRPIcon iconName={action.iconName} size={16} aria-hidden="true" />}
        {action.label}
      </span>
      {action.disabled && action.disabledReason && (
        <span id={reasonId(action)} className="text-xs text-muted-foreground">
          {action.disabledReason}
        </span>
      )}
    </span>
  )

  if (coarse) {
    // Touch: a bottom sheet with 44px targets, same names and order.
    const sheetItem = (action: IGRPRowAction) => {
      const common = {
        className: cn("h-auto min-h-11 w-full justify-start", action.tone === "destructive" && "text-destructive"),
        "aria-describedby": action.disabled && action.disabledReason ? reasonId(action) : undefined,
      }
      return action.href && !action.disabled ? (
        <Button key={action.id} variant="ghost" {...common} asChild>
          <Link href={action.href} onClick={() => setSheetOpen(false)}>
            {itemBody(action)}
          </Link>
        </Button>
      ) : (
        <Button
          key={action.id}
          type="button"
          variant="ghost"
          {...common}
          aria-disabled={action.disabled || undefined}
          onClick={() => {
            if (action.disabled) return
            setSheetOpen(false)
            action.onSelect?.()
          }}
        >
          {itemBody(action)}
        </Button>
      )
    }
    return (
      <Drawer open={sheetOpen} onOpenChange={setSheetOpen}>
        <DrawerTrigger asChild>{trigger}</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{itemLabel}</DrawerTitle>
          </DrawerHeader>
          <div className="flex flex-col gap-1 p-2 pb-4">
            {regular.map(sheetItem)}
            {destructive.length > 0 && regular.length > 0 && <hr className="my-1 border-border" />}
            {destructive.map(sheetItem)}
          </div>
        </DrawerContent>
      </Drawer>
    )
  }

  const menuItem = (action: IGRPRowAction) => (
    <DropdownMenuItem
      key={action.id}
      variant={action.tone === "destructive" ? "destructive" : "default"}
      disabled={action.disabled}
      aria-describedby={action.disabled && action.disabledReason ? reasonId(action) : undefined}
      onSelect={action.onSelect}
      asChild={!!action.href && !action.disabled}
    >
      {action.href && !action.disabled ? <Link href={action.href}>{itemBody(action)}</Link> : itemBody(action)}
    </DropdownMenuItem>
  )

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {regular.map(menuItem)}
        {destructive.length > 0 && regular.length > 0 && <DropdownMenuSeparator />}
        {destructive.map((action) => (
          <Fragment key={action.id}>{menuItem(action)}</Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { IGRPRowActions, type IGRPRowActionsProps, type IGRPRowAction }
