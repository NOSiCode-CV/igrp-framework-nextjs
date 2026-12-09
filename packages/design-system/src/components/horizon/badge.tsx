"use client"

import { cva, type VariantProps } from "class-variance-authority"
import { useId } from "react"

import { type IGRPColorRole, IGRPColors, type IGRPColorVariants } from "../../lib/colors.js"
import { cn } from "cn"
import { igrpOmitNonDomProps } from "../../lib/dom-props.js"
import { type IGRPBaseAttributes } from "../../types.js"
import { IGRPIcon } from "./icon/index.js"

// Canvas «Badge e tag»: min-height, never a fixed height or a cut; the text wraps (WCAG 1.4.12).
const igrpBadgeVariants = cva(
  "inline-flex min-h-[22px] w-fit shrink-0 items-center justify-center gap-1.5 rounded-pill border px-2 py-0.5 text-left text-xs font-medium whitespace-normal shadow-none transition-[color,box-shadow] focus-visible:focus-ring [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      size: {
        sm: "text-xs [&>svg]:size-2.5",
        md: "text-sm [&>svg]:size-3",
        lg: "text-md [&>svg]:size-3.5",
      },
    },
    defaultVariants: {
      size: "sm",
    },
  }
)

/**
 * Props for the IGRPBadge component.
 * @see IGRPBadge
 */
interface IGRPBadgeProps
  extends
    Omit<IGRPBaseAttributes, "helperText">,
    Omit<React.ComponentProps<"div">, "color">,
    VariantProps<typeof igrpBadgeVariants> {
  /** Show a colored dot indicator. */
  dot?: boolean
  /** Badge style variant (e.g. 'solid', 'soft', 'outline'). */
  variant?: IGRPColorRole
  /** Color theme (e.g. 'primary', 'success', 'destructive'). */
  color?: IGRPColorVariants
  /** Additional CSS classes for the badge. */
  badgeClassName?: string
}

/**
 * Badge for labels, status indicators, and counts.
 * Supports icon, dot indicator, and size variants.
 */
function IGRPBadge({
  dot = false,
  variant = "solid",
  color = "primary",
  badgeClassName,
  size,
  showIcon = false,
  iconName = "Info",
  iconPlacement = "start",
  children,
  className,
  name,
  id,
  ...props
}: IGRPBadgeProps) {
  const _id = useId()
  const ref = id ?? name ?? _id

  const colorClasses = IGRPColors[variant][color]
  const isIconOnly = (!children || children === "") && (showIcon || iconName)
  const isNumberOnly = typeof children === "number" && !showIcon && !iconName && !dot
  const isCircular = isIconOnly || isNumberOnly

  if (
    process.env.NODE_ENV !== "production" &&
    !children &&
    showIcon &&
    !props["aria-label"] &&
    !props["aria-labelledby"]
  ) {
    console.warn(`IGRPBadge: icon-only badge (iconName="${iconName}") has no accessible name. Pass an "aria-label".`)
  }

  const getCircularSizeClass = () => {
    if (size === "sm") return "size-5"
    if (size === "lg") return "size-7"
    return "size-6"
  }

  return (
    <div
      data-slot="badge"
      id={ref}
      // An aria-label on a role-less div is ignored, so an icon-only badge is exposed as an image.
      role={isIconOnly ? "img" : undefined}
      className={cn(
        igrpBadgeVariants({ size }),
        colorClasses.badge,
        isCircular && "flex aspect-square items-center justify-center",
        isCircular && getCircularSizeClass(),
        className,
        badgeClassName
      )}
      {...igrpOmitNonDomProps(props)}
    >
      {dot && <div aria-hidden="true" className={cn("size-1.5 rounded-full", colorClasses.bgForeground)} />}

      <div className={cn("flex items-center", children && showIcon && "gap-1")}>
        {showIcon && <IGRPIcon iconName={iconName} strokeWidth={2} />}

        <div className={cn(iconPlacement === "end" && "order-first")}>{children}</div>
      </div>
    </div>
  )
}

export { IGRPBadge, type IGRPBadgeProps, igrpBadgeVariants }
