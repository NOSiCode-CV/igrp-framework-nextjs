/* shadcn: 2026-09-15 */

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-control border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:focus-ring active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:text-muted-foreground aria-invalid:border-destructive aria-invalid:outline-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // IGRP: pressed fill --primary-active (canvas «Botão»).
        default: "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active disabled:bg-muted",
        outline:
          // IGRP: pressed fill --muted-active; disabled drops the --input edge (canvas «Botão»).
          "border-input bg-card hover:bg-muted hover:text-foreground active:bg-muted-active disabled:border-transparent disabled:bg-muted aria-expanded:bg-muted aria-expanded:text-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] disabled:bg-muted aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        // IGRP: pressed fill --muted-active (canvas «Botão»).
        ghost:
          "hover:bg-muted hover:text-foreground active:bg-muted-active aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        // IGRP: pressed keeps the hover fill (canvas «Botão»); touch has no hover.
        destructive:
          "bg-destructive-solid text-destructive-foreground hover:bg-destructive-solid-hover active:bg-destructive-solid-hover disabled:bg-muted",
        link: "rounded-[3px] font-normal text-link link-underline hover:decoration-current hover:decoration-2 active:decoration-current active:decoration-2",
      },
      size: {
        default: "h-(--control-h) gap-2 px-(--control-px)",
        xs: "h-6 gap-1 px-2 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 max-md:h-11 [&_svg:not([class*='size-'])]:size-3",
        // IGRP: canvas «Botão» sizes: sm 32 px with padding 12, lg 44 px with padding 20 and 16 px text; gap 8.
        sm: "h-8 gap-2 px-3 max-md:h-11",
        lg: "h-11 gap-2 px-5 text-base max-md:h-11",
        icon: "size-(--icon-btn)",
        "icon-xs": "size-6 max-md:size-11 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8 max-md:size-11",
        "icon-lg": "size-10 max-md:size-11",
      },
    },
    // IGRP: a link is inline text, so no 44 px box on phones (WCAG 2.5.8 exempts inline links).
    // A compound variant comes after the size, so it wins over the size's height below md.
    compoundVariants: [{ variant: "link", class: "max-md:h-auto max-md:w-auto" }],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
