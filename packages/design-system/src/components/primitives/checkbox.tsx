/* shadcn: 2026-09-15 */

import * as React from "react"
import { cn } from "cn"
import { Checkbox as CheckboxPrimitive } from "radix-ui"
import { CheckIcon, MinusIcon } from "lucide-react"

function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center rounded-checkbox border border-input shadow-xs transition-shadow outline-none group-has-disabled/field:opacity-50 after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:focus-ring disabled:cursor-not-allowed disabled:opacity-50 in-[[data-slot=field-label]:has(>[data-slot=field])]:outline-none! aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-control-checked-border data-[state=indeterminate]:border-control-checked-border data-[state=indeterminate]:bg-control-checked data-[state=indeterminate]:text-control-checked-foreground dark:bg-input/30 dark:aria-invalid:ring-destructive/40 dark:data-[state=indeterminate]:bg-control-checked data-checked:border-control-checked-border data-checked:bg-control-checked data-checked:text-control-checked-foreground",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none [&>svg]:size-3.5"
      >
        <CheckIcon className="in-data-[state=indeterminate]:hidden" />
        <MinusIcon className="hidden in-data-[state=indeterminate]:block" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
