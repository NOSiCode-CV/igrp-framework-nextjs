"use client"

import { type VariantProps } from "class-variance-authority"
import { useId } from "react"

import { IGRPPageHeaderBackButton } from "./back-button.js"
import type { IGRPIconName } from "../icon/index.js"
import { IGRPHeadline, igrpHeadlineVariants, type IGRPHeadlineProps } from "../typography/headline.js"
import { cn } from "../cn.js"
import { type IGRPBaseAttributes } from "../../../types.js"

/**
 * Props for the IGRPPageHeader component.
 * @see IGRPPageHeader
 */
interface IGRPPageHeaderProps extends Pick<IGRPBaseAttributes, "name"> {
  /** Page title. */
  title: string
  /** Optional description. */
  description?: string
  /** Headline size. Does not change the heading level; that is `level`. */
  variant?: VariantProps<typeof igrpHeadlineVariants>["variant"]
  /** Heading level of the title. Defaults to `h1`; use another when the page already has its own `h1`. */
  level?: IGRPHeadlineProps["as"]
  /** Additional CSS classes. */
  className?: string
  /** CSS classes for the headline. */
  headlineClassName?: string
  /** Under the title and description: status badge, dates. */
  meta?: React.ReactNode
  /** Right-side content (e.g. actions). */
  children?: React.ReactNode
  /** Stick to top when scrolling. */
  isSticky?: boolean
  /**
   * Back button node, e.g. `<IGRPPageHeaderBackButton url="/x" />`. When set
   * (`null` included, which hides it) it wins over `showBackButton` and the other `backButton*` props.
   */
  backButton?: React.ReactNode
  /**
   * Show back button.
   * @deprecated Use `backButton`.
   */
  showBackButton?: boolean
  /**
   * URL for back button (link mode).
   * @deprecated Use `backButton`.
   */
  urlBackButton?: string
  /**
   * Back button icon.
   * @deprecated Use `backButton`.
   */
  iconBackButton?: IGRPIconName | string
  /**
   * Back button variant.
   * @deprecated Use `backButton`.
   */
  backButtonVariant?: React.ComponentProps<typeof IGRPPageHeaderBackButton>["variant"]
  /**
   * Back button size.
   * @deprecated Use `backButton`.
   */
  backButtonSize?: React.ComponentProps<typeof IGRPPageHeaderBackButton>["size"]
  /**
   * Back button aria-label.
   * @deprecated Use `backButton`.
   */
  backButtonAriaLabel?: string
  /**
   * Show text on back button.
   * @deprecated Use `backButton`.
   */
  backButtonShowText?: boolean
  /**
   * Back button text.
   * @deprecated Use `backButton`.
   */
  backButtonText?: string
  /**
   * CSS classes for back button.
   * @deprecated Use `backButton`.
   */
  backButtonClassName?: string
  /**
   * Use browser history back.
   * @deprecated Use `backButton`.
   */
  backButtonUseBrowserBack?: boolean
  /**
   * Custom back button click handler.
   * @deprecated Use `backButton`.
   */
  backButtonOnClick?: React.ComponentProps<typeof IGRPPageHeaderBackButton>["onClick"]
  /** HTML id attribute. */
  id?: string
  headlineContentClassName?: string
  pageHeaderContentClassName?: string
}

/** @internal */
type BackButtonProps = {
  iconBackButton?: IGRPIconName | string
  backButtonVariant?: React.ComponentProps<typeof IGRPPageHeaderBackButton>["variant"]
  backButtonSize?: React.ComponentProps<typeof IGRPPageHeaderBackButton>["size"]
  backButtonAriaLabel?: string
  backButtonShowText?: boolean
  backButtonText?: string
  backButtonClassName?: string
  urlBackButton?: string
  backButtonUseBrowserBack?: boolean
  backButtonOnClick?: React.ComponentProps<typeof IGRPPageHeaderBackButton>["onClick"]
}

function renderBackButton({
  iconBackButton,
  backButtonVariant,
  backButtonSize,
  backButtonAriaLabel,
  backButtonShowText,
  backButtonText,
  backButtonClassName,
  urlBackButton,
  backButtonUseBrowserBack,
  backButtonOnClick,
}: BackButtonProps) {
  const baseProps = {
    iconName: iconBackButton,
    variant: backButtonVariant,
    size: backButtonSize,
    ariaLabel: backButtonAriaLabel,
    showText: backButtonShowText,
    text: backButtonText,
    className: backButtonClassName,
  }

  // Browser back mode - url must not be passed
  if (backButtonUseBrowserBack) {
    return <IGRPPageHeaderBackButton {...baseProps} useBrowserBack={true} onClick={backButtonOnClick} />
  }

  // Custom onClick handler mode - url must not be passed
  if (backButtonOnClick) {
    return <IGRPPageHeaderBackButton {...baseProps} onClick={backButtonOnClick} />
  }

  // Link navigation mode (default) - onClick must not be passed
  return <IGRPPageHeaderBackButton {...baseProps} url={urlBackButton} />
}

/**
 * Page header with title, description, optional back button, and action slot.
 */
function IGRPPageHeader({
  title,
  description,
  variant,
  level = "h1",
  className,
  headlineClassName,
  headlineContentClassName,
  children,
  meta,
  name,
  id,
  isSticky,
  backButton,
  showBackButton,
  urlBackButton,
  iconBackButton,
  backButtonVariant,
  backButtonSize,
  backButtonAriaLabel,
  backButtonShowText,
  backButtonText,
  backButtonClassName,
  backButtonUseBrowserBack,
  backButtonOnClick,
  pageHeaderContentClassName,
}: IGRPPageHeaderProps) {
  const _id = useId()
  const ref = id ?? name ?? _id
  const headline = (
    <IGRPHeadline
      title={title}
      description={description}
      // Canvas «Horizonte»: the page title is fg at 24px; the description muted, 2px below.
      className={cn(
        "text-foreground [&_:is(h1,h2,h3,h4,h5,h6)]:text-2xl [&_:is(h1,h2,h3,h4,h5,h6)]:tracking-[-0.01em] [&_p]:text-muted-foreground",
        headlineClassName
      )}
      variant={variant}
      as={level}
      name={`h-${ref}`}
      headlineContentClassName={cn("gap-0.5", headlineContentClassName)}
    />
  )

  return (
    <div
      className={cn(
        // Canvas «Horizonte»: the header sits on a 1px --border line, the horizon.
        "relative flex flex-col items-start justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-end",
        isSticky && "sticky top-0 z-(--z-sticky) bg-background pt-6 pb-4 [@media(max-height:479px)]:static",
        className
      )}
      id={ref}
    >
      <div className={cn("flex items-center gap-2", pageHeaderContentClassName)}>
        {backButton !== undefined
          ? backButton
          : showBackButton &&
            renderBackButton({
              iconBackButton,
              backButtonVariant,
              backButtonSize,
              backButtonAriaLabel,
              backButtonShowText,
              backButtonText,
              backButtonClassName,
              urlBackButton,
              backButtonUseBrowserBack,
              backButtonOnClick,
            })}

        <div className="flex min-w-0 flex-col gap-2">
          {/* The 2 × 64 px stroke under the start of the title: --active-bar, one per page. Absolute with
              no left offset, it keeps its static x (the title's start, after any back button) and takes
              its bottom from the header, the nearest positioned box. */}
          <span
            aria-hidden="true"
            data-slot="page-header-horizon"
            className="absolute -bottom-px h-0.5 w-16 rounded-[2px] bg-active-bar"
          />
          {headline}
          {meta != null && (
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">{meta}</div>
          )}
        </div>
      </div>

      {children}
    </div>
  )
}

export { IGRPPageHeader, type IGRPPageHeaderProps }
