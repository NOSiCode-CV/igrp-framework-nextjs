/* shadcn: 2026-09-15 */
"use client"

import * as React from "react"
import { cn } from "cn"
import { Switch as SwitchPrimitive } from "radix-ui"

function Switch({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: "sm" | "default"
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        // IGRP: canvas «Switch»: 36×20 track; off is muted with an --input edge, disabled is muted with no
        // opacity, an error is the border only (record 31); 44 px tall touch area below 768 px (record 46).
        "peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-input transition-all outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:focus-ring in-[[data-slot=field-label]:has(>[data-slot=field])]:outline-none! aria-invalid:border-destructive aria-invalid:outline-focus-ring-destructive data-disabled:cursor-not-allowed data-disabled:border-transparent! data-disabled:bg-muted! data-[size=default]:h-5 data-[size=default]:w-9 data-[size=default]:px-0.5 data-[size=sm]:h-[14px] data-[size=sm]:w-[24px] max-md:after:-inset-y-3 data-checked:border-control-checked-border data-checked:bg-control-checked data-unchecked:bg-muted data-unchecked:hover:border-foreground",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        // IGRP: 14 px thumb, --input when off and muted-foreground when disabled (canvas «Switch»).
        className="pointer-events-none block rounded-full ring-0 transition-transform group-data-disabled/switch:bg-muted-foreground! group-data-[size=default]/switch:size-3.5 group-data-[size=sm]/switch:size-3 data-checked:bg-control-checked-foreground group-data-[size=default]/switch:data-checked:translate-x-4 group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-2px)] data-unchecked:bg-input group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
