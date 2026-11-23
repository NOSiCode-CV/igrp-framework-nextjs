"use client"

import { useId, type ReactNode } from "react"
import Link, { type LinkProps } from "next/link"
import { cva, type VariantProps } from "class-variance-authority"

import { IGRPIcon, type IGRPIconName } from "../icon/index.js"
import { IGRPColors, type IGRPColorRole, type IGRPColorVariants } from "../../../lib/colors.js"
import { igrpColorText } from "../../../lib/colors.js"
import { igrpIsExternalUrl } from "../../../lib/utilities.js"
import { cn } from "../cn.js"
import { useIGRPi18n } from "../../../i18n/index.js"
import { igrpOmitNonDomProps } from "../../../lib/dom-props.js"
import type { IGRPBaseAttributes, IGRPPlacementProps } from "../../../types.js"

const IGRPLinkVariants = cva(
  "rounded-[3px] transition-colors focus-visible:focus-ring",
  {
    variants: {
      size: {
        default: "text-base",
        sm: "text-sm",
        lg: "text-lg",
      },
      underline: {
        none: "no-underline",
        // Always underlined, as in the canvas; the line takes the full link colour on hover.
        hover: "link-underline hover:decoration-current",
        always: "underline underline-offset-3 hover:no-underline",
      },
    },
    defaultVariants: {
      size: "default",
      underline: "hover",
    },
  }
)

type AnchorProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">
type NextLinkProps = Omit<LinkProps, "href" | "as">

function IGRPLinkRender({ showIcon, iconName, iconClassName, iconPlacement, sizeIcon, children }: IGRPLinkIconProps) {
  return (
    <span
      className={cn("group flex items-center gap-1 whitespace-nowrap", iconPlacement === "end" && "flex-row-reverse")}
    >
      {showIcon && iconName && (
        <IGRPIcon
          iconName={iconName}
          className={cn("inline-flex transition-transform group-hover:translate-x-0.5", iconClassName)}
          size={sizeIcon}
        />
      )}
      {children}
    </span>
  )
}

/**
 * Props for the IGRPLink component.
 * @see IGRPLink
 */
interface IGRPLinkProps
  extends AnchorProps, NextLinkProps, Omit<IGRPBaseAttributes, "ref">, VariantProps<typeof IGRPLinkVariants> {
  /** Link URL. */
  href?: string
  /** Link content. */
  children: ReactNode
  /** Additional CSS classes. */
  className?: string
  /** Link target. */
  target?: string
  /** Click handler. */
  onClick?: () => void
  /** Color role. */
  variant?: IGRPColorRole
  /** Color theme. */
  color?: IGRPColorVariants
  /** Show icon. */
  showIcon?: boolean
  /** Icon name. */
  iconName?: IGRPIconName | string
  /** Icon position. */
  iconPlacement?: IGRPPlacementProps
  /** CSS classes for the icon. */
  iconClassName?: string
  /** Icon size. */
  iconSize?: number | string
}

/**
 * Link (Next.js or anchor) with optional icon and color variants.
 */
function IGRPLink({
  href,
  children,
  className,
  target,
  onClick,
  size,
  underline,
  showIcon = true,
  iconName = "ArrowRight",
  iconPlacement = "start",
  iconClassName,
  iconSize,
  variant,
  color = "primary",
  id,
  ...props
}: IGRPLinkProps) {
  const _id = useId()
  const ref = id ?? _id

  const i18n = useIGRPi18n()
  const isExternal = igrpIsExternalUrl(href)
  const linkTarget = isExternal ? target || "_blank" : target
  const newTabHint = linkTarget === "_blank" && (
    <>
      {" "}
      <span className="sr-only">{i18n.pdfViewer.openInNewTab}</span>
    </>
  )
  const colorLink = variant ? IGRPColors[variant][color].text : igrpColorText(color)
  const linkClass = cn(IGRPLinkVariants({ size, underline }), colorLink, className)
  const getIconSize = iconSize || (size === "lg" ? 20 : size === "default" ? 16 : 14)

  if (isExternal) {
    return (
      <a
        href={href}
        className={linkClass}
        target={linkTarget}
        rel="noopener noreferrer"
        onClick={onClick}
        id={ref}
        {...igrpOmitNonDomProps(props)}
      >
        <IGRPLinkRender
          iconName={iconName}
          iconClassName={iconClassName}
          iconPlacement={iconPlacement}
          sizeIcon={getIconSize}
          showIcon={showIcon}
        >
          {children}
        </IGRPLinkRender>
        {newTabHint}
      </a>
    )
  }

  return (
    <Link
      href={href || "#"}
      {...igrpOmitNonDomProps(props)}
      className={linkClass}
      onClick={onClick}
      target={linkTarget}
      id={ref}
    >
      <IGRPLinkRender
        iconName={iconName}
        iconClassName={iconClassName}
        iconPlacement={iconPlacement}
        sizeIcon={getIconSize}
        showIcon={showIcon}
      >
        {children}
      </IGRPLinkRender>
      {newTabHint}
    </Link>
  )
}

interface IGRPLinkIconProps {
  showIcon?: boolean
  iconName: IGRPIconName | string
  iconClassName?: string
  iconPlacement?: IGRPPlacementProps
  sizeIcon: string | number
  children?: ReactNode
}

export { IGRPLink, IGRPLinkVariants, type IGRPLinkProps }
