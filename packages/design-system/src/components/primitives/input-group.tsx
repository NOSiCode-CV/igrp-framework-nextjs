/* shadcn: 2026-09-15 */

"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import { Button } from "./button.js"
import { Input } from "./input.js"
import { Textarea } from "./textarea.js"

function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group"
      role="group"
      className={cn(
        "group/input-group relative flex h-(--control-h) w-full min-w-0 items-center rounded-control border border-input bg-card transition-[color,box-shadow] outline-none hover:not-has-[:disabled,[aria-invalid=true]]:border-foreground in-data-[slot=combobox-content]:outline-none! has-[[data-slot=input-group-control]:focus-visible]:focus-ring has-[[data-slot][aria-invalid=true]]:border-destructive has-[[data-slot][aria-invalid=true]]:outline-focus-ring-destructive has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>textarea]:h-auto has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-2",
        className
      )}
      {...props}
    />
  )
}

// IGRP: a Select inside an addon sits on the group's dark tint already; its own tint doubled it
// and dropped the muted text to 3.8:1 (same reason InputGroupInput carries dark:bg-transparent).
// IGRP: below md the group is 44 px and is the target, so any button inside it (an IGRPButton in
// IGRPInputSearch or IGRPLookupField too) drops back to 32 px. The descendant selector outranks
// the button's own max-md size.
const ADDON_BUTTONS_BELOW_MD =
  "max-md:[&_[data-slot=button][data-size^=icon]]:size-8 max-md:[&_[data-slot=button]:not([data-size^=icon])]:h-8"

const inputGroupAddonVariants = cva(
  ADDON_BUTTONS_BELOW_MD +
    " flex h-auto cursor-text items-center justify-center gap-2 py-1.5 text-sm font-medium text-muted-foreground select-none group-data-[disabled=true]/input-group:opacity-50 dark:[&_[data-slot=select-trigger]]:bg-transparent [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4",
  {
    variants: {
      align: {
        "inline-start": "order-first pl-3 has-[>button]:-ml-1 has-[>kbd]:ml-[-0.15rem]",
        "inline-end": "order-last pr-2 has-[>button]:-mr-1 has-[>kbd]:mr-[-0.15rem]",
        "block-start":
          "order-first w-full justify-start px-2.5 pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2",
        "block-end": "order-last w-full justify-start px-2.5 pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
)

const INPUT_GROUP_ADDON_INTERACTIVE =
  "button, a[href], input, select, textarea, label, [role='button'], [contenteditable='true'], [tabindex]:not([tabindex='-1'])"

function InputGroupAddon({
  className,
  align = "inline-start",
  onClick,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) {
          return
        }
        const target = e.target as HTMLElement
        const interactive = target.closest(INPUT_GROUP_ADDON_INTERACTIVE)
        if (interactive && e.currentTarget.contains(interactive)) {
          return
        }
        e.currentTarget.parentElement?.querySelector<HTMLElement>("[data-slot='input-group-control']")?.focus()
      }}
      {...props}
    />
  )
}

const inputGroupButtonVariants = cva("flex items-center gap-2 text-sm shadow-none", {
  variants: {
    size: {
      // IGRP: a button inside a field keeps its size below md: the 44 px field is the target.
      xs: "h-6 gap-1 rounded-[calc(var(--radius)-5px)] px-1.5 max-md:h-6 [&>svg:not([class*='size-'])]:size-3.5",
      sm: "max-md:h-9",
      "icon-xs": "size-6 rounded-[calc(var(--radius)-5px)] p-0 has-[>svg]:p-0 max-md:size-6",
      "icon-sm": "size-8 p-0 has-[>svg]:p-0 max-md:size-8",
    },
  },
  defaultVariants: {
    size: "xs",
  },
})

function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size"> & VariantProps<typeof inputGroupButtonVariants>) {
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cn(inputGroupButtonVariants({ size }), className)}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "flex items-center gap-2 text-sm text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function InputGroupInput({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <Input
      data-slot="input-group-control"
      className={cn(
        "flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 focus-visible:outline-none aria-invalid:ring-0 dark:bg-transparent",
        className
      )}
      {...props}
    />
  )
}

function InputGroupTextarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <Textarea
      data-slot="input-group-control"
      className={cn(
        "flex-1 resize-none rounded-none border-0 bg-transparent py-2 shadow-none ring-0 focus-visible:ring-0 focus-visible:outline-none aria-invalid:ring-0 dark:bg-transparent",
        className
      )}
      {...props}
    />
  )
}

export { InputGroup, InputGroupAddon, InputGroupButton, InputGroupText, InputGroupInput, InputGroupTextarea }
