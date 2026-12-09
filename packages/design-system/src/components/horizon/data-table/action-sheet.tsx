"use client"

import { isValidElement, useRef, useState } from "react"
import Link from "next/link"
import type { Row, RowData } from "./tanstack.js"

import { cn } from "../cn.js"
import { Button, buttonVariants } from "../../primitives/button.js"
import { Dialog } from "../../primitives/dialog.js"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "../../primitives/drawer.js"
import { IGRPAlertDialog } from "../alert-dialog.js"
import { IGRPIcon } from "../icon/index.js"
import { IGRPDataTableModalContent } from "./action-button-icon.js"
import type { IGRPDataTableAction } from "./types.js"

interface IGRPDataTableActionSheetProps<TData extends RowData> {
  row: Row<TData>
  /** Visible actions, in menu order. */
  actions: IGRPDataTableAction<TData>[]
  /** Name of the ⋯ trigger, and the sheet's title. */
  label: string
}

const itemClassName = "h-12 w-full justify-start gap-3 px-4 text-base font-normal"

/**
 * The row's ⋯ menu as a bottom sheet, for touch screens: the same trigger name and the
 * same actions, in the same order, as the dropdown. An alert or modal action closes the
 * sheet first and then opens its own dialog, so two modal layers never trap focus at once.
 * @internal
 */
function IGRPDataTableActionSheet<TData extends RowData>({
  row,
  actions,
  label,
}: IGRPDataTableActionSheetProps<TData>) {
  const [open, setOpen] = useState(false)
  // The alert or modal action whose dialog is open. The action itself, not its position:
  // `actions` can change while the dialog is open (an action hidden after a save).
  const [dialogAction, setDialogAction] = useState<IGRPDataTableAction<TData> | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeDialog = () => {
    setDialogAction(null)
    // The sheet item that opened the dialog is gone, so focus would fall to <body>:
    // send it back to the row's ⋯ once the dialog has let go of it.
    requestAnimationFrame(() => triggerRef.current?.focus())
  }

  return (
    <>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>
          {/* The dropdown trigger's box (32 px, 44 px below 768 px), so rows keep their height;
              from 768 px the invisible ::after grows the 32 px box to a 44 px touch target. */}
          <button
            ref={triggerRef}
            type="button"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon-sm" }),
              "relative text-muted-foreground md:after:absolute md:after:-inset-1.5 md:after:content-['']"
            )}
            aria-label={label}
          >
            <IGRPIcon iconName="Ellipsis" className={cn("shadow-none")} />
          </button>
        </DrawerTrigger>
        <DrawerContent aria-describedby={undefined}>
          <DrawerHeader>
            <DrawerTitle>{label}</DrawerTitle>
          </DrawerHeader>
          <div className={cn("flex flex-col pb-4")}>
            {actions.map((action, i) => {
              const disabled = action.disabled?.(row)
              // Same icons as the dropdown items: a link only with its own icon.
              const icon =
                action.icon ?? (action.type === "alert" ? "AlertCircle" : action.type === "modal" ? "Edit" : undefined)
              const content = (
                <>
                  {icon && <IGRPIcon iconName={icon} className={cn("text-muted-foreground")} />}
                  <span>{action.label}</span>
                </>
              )
              if (action.type === "link") {
                return disabled ? (
                  <Button key={i} variant="ghost" className={itemClassName} disabled>
                    {content}
                  </Button>
                ) : (
                  <Button key={i} variant="ghost" className={itemClassName} asChild>
                    <Link href={action.href(row)} onClick={() => setOpen(false)}>
                      {content}
                    </Link>
                  </Button>
                )
              }
              if (action.type === "custom") {
                const node = action.render(row)
                return (
                  <DrawerClose key={i} asChild disabled={disabled}>
                    {isValidElement(node) ? node : <span>{node}</span>}
                  </DrawerClose>
                )
              }
              return (
                <Button
                  key={i}
                  variant="ghost"
                  className={itemClassName}
                  disabled={disabled}
                  onClick={() => {
                    setOpen(false)
                    setDialogAction(action)
                  }}
                >
                  {content}
                </Button>
              )
            })}
          </div>
        </DrawerContent>
      </Drawer>

      {dialogAction?.type === "alert" && (
        <IGRPAlertDialog
          open
          onOpenChange={(next) => !next && closeDialog()}
          showIcon={false}
          className="max-w-md"
          title={dialogAction.title}
          description={dialogAction.description}
          onAction={() => {
            dialogAction.onConfirm(row)
          }}
        />
      )}
      {dialogAction?.type === "modal" && (
        <Dialog open onOpenChange={(next) => !next && closeDialog()}>
          <IGRPDataTableModalContent
            labelTrigger={dialogAction.label}
            render={(close) => dialogAction.render(row, close)}
            showConfirm={false}
            close={closeDialog}
          />
        </Dialog>
      )}
    </>
  )
}

export { IGRPDataTableActionSheet, type IGRPDataTableActionSheetProps }
