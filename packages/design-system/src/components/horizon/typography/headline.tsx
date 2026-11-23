"use client"

import { useId } from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { IGRPIcon } from "../icon/index.js"
import { type IGRPColorRole, type IGRPColorVariants } from "../../../lib/colors.js"
import { cn } from "../cn.js"
import { igrpOmitNonDomProps } from "../../../lib/dom-props.js"
import type { IGRPBaseAttributes } from "../../../types.js"

const igrpHeadlineVariants = cva("scroll-m-20 font-bold tracking-tight text-balance", {
  variants: {
    variant: {
      h1: "text-4xl font-extrabold lg:text-5xl",
      h2: "text-3xl lg:text-4xl",
      h3: "text-2xl lg:text-3xl",
      h4: "text-xl lg:text-2xl",
      h5: "text-lg lg:text-xl",
      h6: "text-base lg:text-lg",
    },
  },
  defaultVariants: {
    variant: "h3",
  },
})

/**
 * Props for the IGRPHeadline component.
 * @see IGRPHeadline
 */
interface IGRPHeadlineProps
  extends
    VariantProps<typeof igrpHeadlineVariants>,
    Omit<React.ComponentProps<"div">, "title">,
    Partial<IGRPBaseAttributes> {
  /** Headline text. */
  title: string
  /** Optional description below the title. */
  description?: string
  /** Color role (solid, soft, outline). */
  /** @deprecated Use className or headlineContentClassName instead.  */
  roleColor?: IGRPColorRole
  /** Color theme. */
  /** @deprecated Use className or headlineContentClassName instead.  */
  color?: IGRPColorVariants
  /** HTML id attribute. */
  id?: string
  headlineContentClassName?: string
  /** Heading level (the tag). Defaults to `variant`, which only sets the size. */
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6"
}

/**
 * Headline (h1–h6) with optional description and icon.
 */
function IGRPHeadline({
  variant = "h3",
  as,
  title,
  description,
  className,
  name,
  id,
  iconName = "Info",
  showIcon = false,
  iconClassName,
  iconPlacement = "start",
  iconSize,
  headlineContentClassName,
  roleColor: _deprecatedRoleColor,
  color: _deprecatedColor,
  ...props
}: IGRPHeadlineProps) {
  // Retain the deprecated API for older generated pages, without DOM attributes.
  void _deprecatedRoleColor
  void _deprecatedColor
  const _id = useId()
  const ref = id ?? name ?? _id

  const Tag = as ?? variant ?? "h3"

  return (
    <div
      id={ref}
      className={cn(
        "flex items-start gap-2 text-link",
        iconPlacement === "end" && "flex-row-reverse justify-between",
        className
      )}
      {...igrpOmitNonDomProps(props)}
    >
      {showIcon && <IGRPIcon iconName={iconName} size={iconSize} className={cn("mt-1", iconClassName)} />}
      <div className={cn("flex flex-col gap-1", headlineContentClassName)}>
        <Tag className={cn(igrpHeadlineVariants({ variant }))}>{title}</Tag>
        <p className="text-sm">{description}</p>
      </div>
    </div>
  )
}

export { IGRPHeadline, type IGRPHeadlineProps, igrpHeadlineVariants }
