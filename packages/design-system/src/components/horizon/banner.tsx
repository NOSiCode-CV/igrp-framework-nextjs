"use client"

import { TriangleAlert, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { cn } from "cn"
import { Button } from "../primitives/button.js"
import { useIGRPi18n } from "../../i18n/index.js"

/** Non-production environment shown by `variant="environment"`. */
type IGRPBannerEnvironment = "test" | "staging" | "training"

interface IGRPBannerProps {
  /**
   * `environment`: sticky at the top, cannot be dismissed, badge + catalog text.
   * `maintenance`: warning tone, dismissible, with the app's text.
   */
  variant: "cookie" | "announcement" | "environment" | "maintenance"
  /** Banner text. For `environment` it replaces the catalog text, like `children`. */
  message?: string
  /** Bold lead before the text (`maintenance`, `announcement`), e.g. «Manutenção no sábado, das 08h00 às 10h00.». */
  title?: string
  /** Replaces `message` (and the environment's catalog text). */
  children?: React.ReactNode
  /** Which environment `variant="environment"` announces. Default: "test". */
  environment?: IGRPBannerEnvironment
  learnMoreHref?: string
  learnMoreLabel?: string
  acceptLabel?: string
  declineLabel?: string
  onAccept?: () => void
  onDecline?: () => void
  onDismiss?: () => void
  className?: string
}

const ENVIRONMENT_KEYS = {
  test: ["environmentTest", "environmentTestText"],
  staging: ["environmentStaging", "environmentStagingText"],
  training: ["environmentTraining", "environmentTrainingText"],
} as const

/** Custom property on `<html>` holding the environment banner's height. */
const HEIGHT_VAR = "--igrp-environment-banner-height"

/**
 * Sticky at the top of the page, so its height must be in `scroll-padding-top` or it covers the
 * element that receives focus (WCAG 2.4.11). While mounted it writes its measured height to
 * `--igrp-environment-banner-height` on `<html>` (kept current by a ResizeObserver) and points
 * `scroll-padding-top` at that variable, added to any padding the app already set; on unmount
 * both are restored.
 */
function EnvironmentBanner({
  environment = "test",
  children,
  className,
}: {
  environment?: IGRPBannerEnvironment
  children?: React.ReactNode
  className?: string
}) {
  const i18n = useIGRPi18n()
  const ref = useRef<HTMLDivElement>(null)
  const [badgeKey, textKey] = ENVIRONMENT_KEYS[environment]

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const root = document.documentElement.style
    const previous = root.scrollPaddingTop
    const setHeight = () => root.setProperty(HEIGHT_VAR, `${el.offsetHeight}px`)
    setHeight()
    root.scrollPaddingTop = `calc(${previous || "0px"} + var(${HEIGHT_VAR}))`
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(setHeight)
    observer?.observe(el)
    return () => {
      observer?.disconnect()
      root.removeProperty(HEIGHT_VAR)
      root.scrollPaddingTop = previous
    }
  }, [])

  return (
    <div
      ref={ref}
      role="note"
      aria-label={i18n.banner.environmentRegion}
      className={cn(
        // Canvas «Alerta e banner»: Basalto in both themes, 36 px, 13 px text.
        "sticky top-0 z-(--z-banner) flex min-h-9 items-center gap-3 bg-banner-env py-1.5 pr-2 pl-5 text-[13px] text-banner-env-foreground [@media(max-height:479px)]:static",
        className
      )}
    >
      <span className="shrink-0 rounded-sm border border-banner-env-foreground/30 bg-transparent px-2 py-0.5 font-mono text-xs">
        {i18n.banner[badgeKey]}
      </span>
      <p className="min-w-0">{children ?? i18n.banner[textKey]}</p>
    </div>
  )
}

function IGRPBanner({
  variant,
  message,
  title,
  children,
  environment,
  learnMoreHref,
  learnMoreLabel,
  acceptLabel,
  declineLabel,
  onAccept,
  onDecline,
  onDismiss,
  className,
}: IGRPBannerProps) {
  const i18n = useIGRPi18n()
  const [visible, setVisible] = useState(true)

  if (variant === "environment") {
    return (
      <EnvironmentBanner environment={environment} className={className}>
        {children ?? message}
      </EnvironmentBanner>
    )
  }

  if (!visible) return null

  if (variant === "cookie") {
    return (
      <div
        role="region"
        aria-label={i18n.banner.cookieLabel}
        className={cn(
          "fixed right-0 bottom-0 left-0 z-(--z-banner) flex items-center justify-between gap-4 border-t bg-background px-6 py-4 shadow-(--shadow-overlay)",
          "motion-safe:animate-in motion-safe:duration-(--duration-normal) motion-safe:slide-in-from-bottom-2",
          className
        )}
      >
        <p className="min-w-0 text-sm text-foreground">{children ?? message}</p>
        <div className="flex shrink-0 gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setVisible(false)
              onDecline?.()
            }}
          >
            {declineLabel ?? i18n.banner.decline}
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setVisible(false)
              onAccept?.()
            }}
          >
            {acceptLabel ?? i18n.banner.accept}
          </Button>
        </div>
      </div>
    )
  }

  const maintenance = variant === "maintenance"
  // announcement and maintenance variants
  return (
    <div
      role={maintenance ? "status" : undefined}
      className={cn(
        "flex items-center gap-3",
        maintenance
          ? // Canvas «Alerta e banner»: warning tint 10 %, border 30 %, 48 px, padding 8 8 8 20.
            "min-h-12 border-b border-warning/30 bg-warning/10 py-2 pr-2 pl-5 text-foreground"
          : "justify-between bg-primary px-6 py-3 text-primary-foreground",
        "motion-safe:animate-in motion-safe:duration-(--duration-fast) motion-safe:fade-in",
        className
      )}
    >
      {maintenance && <TriangleAlert className="size-5 shrink-0 text-warning" aria-hidden="true" />}
      <p className="min-w-0 text-sm">
        {title && <b className="font-semibold">{title} </b>}
        {children ?? message}
        {learnMoreHref && (
          <a
            href={learnMoreHref}
            className="ml-2 rounded-sm underline underline-offset-4 hover:opacity-80 focus-visible:focus-ring"
            target="_blank"
            rel="noopener noreferrer"
          >
            {learnMoreLabel ?? i18n.banner.learnMore} <span className="sr-only">{i18n.pdfViewer.openInNewTab}</span>
          </a>
        )}
      </p>
      <button
        type="button"
        aria-label={i18n.banner.dismiss}
        className="ml-auto inline-flex size-8 shrink-0 items-center justify-center rounded-sm focus-visible:focus-ring max-md:size-11"
        onClick={() => {
          setVisible(false)
          onDismiss?.()
        }}
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  )
}

export { IGRPBanner, type IGRPBannerProps, type IGRPBannerEnvironment }
