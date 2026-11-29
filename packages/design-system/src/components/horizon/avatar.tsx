"use client"

import { cva, type VariantProps } from "class-variance-authority"
import { useId } from "react"

import { igrpFormatMessage, useIGRPi18n } from "../../i18n/index.js"
import { IGRPColors, type IGRPColorVariants } from "../../lib/colors.js"
import { cn } from "cn"
import { igrpOmitNonDomProps } from "../../lib/dom-props.js"
import type { IGRPBaseAttributes } from "../../types.js"
import { Avatar, AvatarImage, AvatarFallback } from "../primitives/avatar.js"
import { igrpGetInitials } from "../../lib/utilities.js"
import { IGRPBadge } from "./badge.js"
import { IGRPIcon, type IGRPIconName } from "./icon/index.js"

// First and last name, as everywhere else in the design system; given initials («AL») stay whole.
function convertFallback(fallback?: string) {
  return fallback?.trim() ? igrpGetInitials(fallback) : "?"
}

const avatarVariants = cva("", {
  variants: {
    scale: {
      sm: "size-8 text-xs",
      md: "size-12 text-sm",
      lg: "size-16 text-base",
      xl: "size-24 text-lg",
    },
    rounded: {
      none: "rounded-none",
      sm: "rounded-sm",
      md: "rounded-md",
      lg: "rounded-lg",
      xl: "rounded-xl",
      "2xl": "rounded-2xl",
      "3xl": "rounded-3xl",
      "4xl": "rounded-4xl",
      full: "rounded-full",
    },
  },
  defaultVariants: {
    scale: "md",
    rounded: "full",
  },
})

const iconVariants = cva(
  "absolute flex items-center justify-center rounded-full border-2 border-background bg-background",
  {
    variants: {
      scale: {
        sm: "-right-0.5 -bottom-0.5 size-4",
        md: "-right-1 -bottom-1 size-5",
        lg: "-right-1 -bottom-1 size-6",
        xl: "-right-1 -bottom-1 size-7",
      },
    },
    defaultVariants: {
      scale: "md",
    },
  }
)

const statusVariants = cva("absolute right-0 bottom-0 rounded-full border-2 border-background", {
  variants: {
    scale: {
      sm: "size-2",
      md: "size-3",
      lg: "size-4",
      xl: "size-5",
    },
  },
  defaultVariants: {
    scale: "md",
  },
})

const badgeVariants = cva("absolute flex items-center justify-center rounded-full border-2 px-0 text-xs", {
  variants: {
    scale: {
      sm: "-top-1 -right-1 size-4",
      md: "-top-1.5 -right-1.5 size-5",
      lg: "-top-2 -right-2 size-6",
      xl: "-top-2 -right-2 size-7",
    },
  },
  defaultVariants: {
    scale: "md",
  },
})

/**
 * Props for the IGRPAvatar component.
 * @see IGRPAvatar
 */
interface IGRPAvatarProps
  extends Omit<React.ComponentProps<typeof Avatar>, "size">, IGRPBaseAttributes, VariantProps<typeof avatarVariants> {
  /**
   * @deprecated Use `scale`. Used as `scale` when `scale` is unset (`"default"` reads as `"md"`).
   * Will be removed in the next release.
   */
  size?: "sm" | "md" | "lg" | "xl" | "default" | null
  /** Image URL for the avatar. */
  src?: string
  /** Alt text for the image (e.g. the person's name). Defaults to "" (decorative); pass it whenever no visible name sits beside the avatar. */
  alt?: string
  /** Fallback text (e.g. initials) when image fails to load. */
  fallback?: string
  /** CSS classes for the fallback element. */
  fallbackClassName?: string
  /** Icon name for fallback when hasFallbackIcon is true. */
  fallbackIcon?: IGRPIconName | string
  /** Show icon instead of initials in fallback. */
  hasFallbackIcon?: boolean
  /** Show status indicator dot. */
  hasStatus?: boolean
  /** Color of the status indicator. */
  status?: IGRPColorVariants
  /** Screen-reader text for the status dot, e.g. "Online". Defaults to the colour name. */
  statusLabel?: string
  /** Screen-reader text for the icon overlay. */
  iconLabel?: string
  /** Show icon overlay (e.g. checkmark). */
  showIcon?: boolean
  /** Icon name for the overlay. */
  iconName?: IGRPIconName | string
  /** Show badge overlay with number or icon. */
  showBadge?: boolean
  /** Additional CSS classes. */
  className?: string
  /** Badge content (number). */
  badgeNumber?: number
  /** Badge content (icon label). */
  iconNumber?: string
  /** Badge color theme. */
  badgeColor?: IGRPColorVariants
  /** Icon color (hex). */
  iconColor?: string
  /** Show icon inside the badge. */
  badgeShowIcon?: boolean
  /** Icon name for the badge. */
  badgeIconName?: string
}

/**
 * Avatar with image, fallback, optional status indicator, icon overlay, or badge.
 * Supports size and rounded variants.
 */
function IGRPAvatar({
  src,
  alt = "",
  scale: scaleProp,
  size,
  rounded = "full",
  fallback,
  fallbackIcon = "User",
  hasFallbackIcon = false,
  fallbackClassName,
  hasStatus = false,
  status = "primary",
  statusLabel,
  iconLabel,
  showBadge = false,
  badgeColor = "primary",
  badgeNumber = 6,
  badgeShowIcon = false,
  badgeIconName = "Info",
  showIcon = false,
  iconName = "Check",
  className,
  iconClassName,
  iconColor = "#000000",
  name,
  id,
  ...avatarProps
}: IGRPAvatarProps) {
  const i18n = useIGRPi18n()
  const _id = useId()
  const ref = id ?? name ?? _id
  const scale = scaleProp ?? (size === "default" ? "md" : size) ?? "md"

  const colorClasses = IGRPColors["solid"][status]
  const upperFallBack = convertFallback(fallback)

  return (
    <div className={cn("relative", avatarVariants({ scale, rounded }), className)} id={ref}>
      <Avatar className="size-full" {...igrpOmitNonDomProps(avatarProps)}>
        <AvatarImage src={src} alt={alt} />
        <AvatarFallback className={cn("text-sm font-medium", fallbackClassName)}>
          {hasFallbackIcon ? <IGRPIcon iconName={fallbackIcon} /> : upperFallBack}
        </AvatarFallback>
      </Avatar>

      {hasStatus && status && (
        <span
          role="img"
          className={cn(statusVariants({ scale }), colorClasses.bgForeground)}
          aria-label={statusLabel ?? igrpFormatMessage(i18n.avatar.status, { status })}
        />
      )}

      {showIcon && iconName && (
        <span
          role="img"
          className={cn(iconVariants({ scale }), iconClassName)}
          aria-label={iconLabel ?? i18n.avatar.iconIndicator}
        >
          <IGRPIcon iconName={iconName} color={iconColor} />
        </span>
      )}

      {showBadge && badgeColor && (
        <IGRPBadge
          badgeClassName={cn(badgeVariants({ scale }))}
          color={badgeColor}
          variant="solid"
          showIcon={badgeShowIcon}
          iconName={badgeIconName}
        >
          {badgeNumber}
        </IGRPBadge>
      )}
    </div>
  )
}

export { IGRPAvatar, type IGRPAvatarProps }
