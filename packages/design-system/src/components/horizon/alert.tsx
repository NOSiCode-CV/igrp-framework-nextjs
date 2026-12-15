"use client"

import { useId } from "react"

import { IGRPColors, type IGRPColorRole, type IGRPColorVariants } from "../../lib/colors.js"
import { igrpAlertIconMappings } from "../../lib/utilities.js"
import { cn } from "cn"
import type { IGRPBaseAttributes, IGRPPlacementProps } from "../../types.js"
import { IGRPIcon, type IGRPIconName } from "./icon/index.js"
import { IGRPLink } from "./typography/link.js"
import { useIGRPi18n } from "../../i18n/index.js"

/**
 * Default look (canvas «Alerta e banner»): the tone at 8 % over the surface, its border at 35 %,
 * foreground title, muted body; only the icon takes the tone.
 */
const TINT: Record<IGRPColorVariants, { box: string; icon: string }> = {
  primary: { box: "border-primary/35 bg-primary/8", icon: "text-link" },
  secondary: { box: "border-border bg-muted", icon: "text-muted-foreground" },
  success: { box: "border-success/35 bg-success/8", icon: "text-success" },
  destructive: { box: "border-destructive/35 bg-destructive/8", icon: "text-destructive" },
  warning: { box: "border-warning/35 bg-warning/8", icon: "text-warning" },
  info: { box: "border-info/35 bg-info/8", icon: "text-info" },
  indigo: { box: "border-indigo/35 bg-indigo/8", icon: "text-indigo" },
}

/**
 * Props for the IGRPAlert component.
 * @see IGRPAlert
 */
interface IGRPAlertProps extends Pick<
  IGRPBaseAttributes,
  "showIcon" | "iconName" | "iconClassName" | "iconPlacement" | "label" | "name"
> {
  /**
   * Alert style. Default `tint`: the tone at 8 % with a 35 % border, only the icon coloured.
   * `solid`, `soft` and `outline` are the older looks.
   */
  variant?: IGRPColorRole | "tint"
  /** Color theme (e.g. 'primary', 'success', 'destructive'). */
  color?: IGRPColorVariants
  /** What happened, in a line of weight 600 above the text. */
  title?: React.ReactNode
  /** At most one action, e.g. an outline `IGRPButton size="sm"`. Moves under the text below 768 px. */
  action?: React.ReactNode
  /** Alert content. */
  children: React.ReactNode
  /** Label for optional link. */
  linkLabel?: string
  /** URL for optional link. */
  linkUrl?: string
  /** Icon for optional link. */
  linkIcon?: IGRPIconName | string
  /** Whether to show the link. */
  showLink?: boolean
  /** Apply color to text. */
  textColored?: boolean
  /** Apply color to border. */
  borderColored?: boolean
  /** Apply color to background. */
  bgColored?: boolean
  /** Additional CSS classes. */
  className?: string
  /** Content alignment ('start' | 'center' | 'end'). */
  alignment?: IGRPPlacementProps
  /** HTML id attribute. */
  id?: string
}

/**
 * Alert component for notifications, warnings, and informational messages.
 * Supports a title, one action, an optional link, icon, and color variants.
 */
function IGRPAlert({
  variant = "tint",
  color = "primary",
  showIcon = true,
  iconName,
  iconClassName,
  iconPlacement = "end",
  title,
  action,
  children,
  label,
  linkUrl,
  linkIcon = "ArrowRight",
  showLink,
  textColored = true,
  borderColored = true,
  bgColored = true,
  className,
  name,
  id,
  alignment = "start",
}: IGRPAlertProps) {
  const i18n = useIGRPi18n()
  const _id = useId()
  const ref = id ?? name ?? _id
  // The icon is hidden from screen readers, so the severity it shows is spoken as a prefix.
  const severity: string | undefined = (
    {
      destructive: i18n.severity.error,
      warning: i18n.severity.warning,
      success: i18n.severity.success,
      info: i18n.severity.info,
    } as Partial<Record<string, string>>
  )[color]

  const iconDefault = igrpAlertIconMappings[color]
  const tint = variant === "tint"
  const colors = tint ? null : IGRPColors[variant][color]
  // Without its fill, a solid alert sits on the page: use the role text, not *-foreground (DS1).
  const onPage = !tint && !bgColored
  const boxClassName = tint
    ? cn("text-foreground", TINT[color].box)
    : cn(colors?.alert, onPage && IGRPColors.outline[color].text)
  const iconColorClassName = tint ? TINT[color].icon : onPage ? IGRPColors.outline[color].text : colors?.text
  const alertIcon = iconName !== undefined ? iconName : iconDefault
  const alignmentClass = alignment === "start" ? "items-start" : alignment === "center" ? "items-center" : "items-end"
  const trailing = showLink || action

  const isAssertive = color === "destructive"

  return (
    <div
      role={isAssertive ? "alert" : "status"}
      aria-live={isAssertive ? "assertive" : "polite"}
      className={cn(
        "rounded-inner border px-4 py-3.5",
        // colors.alert already pairs each solid fill with its own *-foreground token;
        // overriding it with the page background breaks contrast on light fills.
        boxClassName,
        !borderColored && "border-transparent",
        !bgColored && "bg-transparent",
        className
      )}
      id={ref}
    >
      {/* Grid 20px · text · action (canvas «Alerta e banner»); below 768 px the action stacks under the text. */}
      <div
        className={cn(
          "grid gap-3",
          alignmentClass,
          showIcon
            ? trailing
              ? "grid-cols-[20px_minmax(0,1fr)_auto] max-md:grid-cols-[20px_minmax(0,1fr)]"
              : "grid-cols-[20px_minmax(0,1fr)]"
            : trailing
              ? "grid-cols-[minmax(0,1fr)_auto] max-md:grid-cols-1"
              : "grid-cols-1"
        )}
      >
        {showIcon && (
          <IGRPIcon
            iconName={alertIcon}
            className={cn("size-5 shrink-0", textColored ? iconColorClassName : undefined, iconClassName)}
          />
        )}

        <div className="flex min-w-0 flex-col gap-0.5 text-sm leading-normal">
          {severity && <span className="sr-only">{severity}: </span>}
          {title && <p className={cn("font-semibold", tint && "text-foreground")}>{title}</p>}
          {tint ? <div className="text-muted-foreground">{children}</div> : children}
        </div>

        {trailing && (
          <div className={cn("flex items-center gap-3", showIcon && "max-md:col-start-2")}>
            {action}
            {showLink && (
              <IGRPLink
                iconName={linkIcon}
                iconPlacement={iconPlacement}
                href={linkUrl}
                showIcon
                className={colors?.alert}
              >
                {label ?? i18n.alert.link}
              </IGRPLink>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export { IGRPAlert, type IGRPAlertProps }
