/* shadcn: 2026-09-15 */

import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-md border border-input bg-transparent px-2.5 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:focus-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        // IGRP CUSTOM (DS v4): autofill keeps the theme's colours; a disabled field with a reason is aria-disabled, not disabled, and keeps its text at full contrast.
        "aria-disabled:cursor-not-allowed aria-disabled:bg-muted [&:-webkit-autofill]:inset-shadow-[0_0_0_1000px_var(--card)] [&:-webkit-autofill]:[-webkit-text-fill-color:var(--foreground)]",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
