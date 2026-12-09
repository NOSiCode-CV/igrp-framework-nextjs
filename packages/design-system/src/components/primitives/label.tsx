/* shadcn: 2026-09-15 */

import * as React from "react"
import { cn } from "cn"
import { Label as LabelPrimitive } from "radix-ui"

// Canvas: 13 px, weight 500. Disabled is --muted-foreground, never opacity (R01).
function Label({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-[13px] leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:text-muted-foreground peer-disabled:cursor-not-allowed peer-disabled:text-muted-foreground in-data-[disabled=true]:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Label }
