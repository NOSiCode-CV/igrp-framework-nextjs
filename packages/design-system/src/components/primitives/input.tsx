/* shadcn: 2026-09-15 */

import * as React from "react"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-(--control-h) w-full min-w-0 border-input selection:bg-primary selection:text-primary-foreground file:text-foreground placeholder:text-muted-foreground",
        "rounded-control border bg-card px-3 py-1 text-base transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm",
        "file:font-medium focus-visible:focus-ring disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground md:text-sm dark:disabled:bg-muted",
        "hover:not-disabled:not-aria-disabled:not-aria-invalid:border-foreground disabled:border-border aria-disabled:border-border aria-invalid:border-destructive aria-invalid:outline-focus-ring-destructive",
        // IGRP CUSTOM (DS v4): autofill keeps the theme's colours; a disabled field with a reason is aria-disabled, not disabled, and keeps its text at full contrast.
        // Read-only (canvas «Campo»): muted fill, --input border and full-contrast text, so it reads apart from disabled.
        "read-only:bg-muted aria-disabled:cursor-not-allowed aria-disabled:bg-muted dark:aria-disabled:bg-muted [&:-webkit-autofill]:inset-shadow-[0_0_0_1000px_var(--card)] [&:-webkit-autofill]:[-webkit-text-fill-color:var(--foreground)]",
        type === "search" &&
          "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none",
        type === "file" &&
          "p-0 pr-3 italic file:me-3 file:h-full file:border-0 file:border-r file:border-solid file:border-input file:bg-transparent file:px-3 file:text-sm file:font-medium file:text-foreground file:not-italic",
        className
      )}
      {...props}
    />
  )
}

export { Input }
