"use client"

import { IGRPBadge } from "./badge.js"
import { useIGRPi18n, type IGRPI18nStrings } from "../../i18n/index.js"
import type { IGRPColorVariants } from "../../lib/colors.js"

// Canvas «Horizon DS v3 — Fundações e componentes», board «Estado da entidade»: the states are the
// platform's, not the app's. Tone → role colour; never colour alone (dot and text).

type IGRPStatusTone = "success" | "warning" | "destructive" | "info" | "neutral"

type IGRPStatus =
  | "active"
  | "inactive"
  | "pending"
  | "expired"
  | "suspended"
  | "review"
  | "deleted"
  | "error"
  | "success"
  | "warning"
  | (string & {})

type IGRPStatusBadgeProps = {
  status: IGRPStatus
  /** Overrides the catalog label. */
  label?: string
  /** «Ativo» / «Ativa» (a conta, a sessão). Default "m". */
  gender?: "m" | "f"
  /** Default true. */
  showDot?: boolean
  size?: "sm" | "md"
  /** The app's own states, beside the platform's. */
  statusMap?: Record<string, { tone: IGRPStatusTone; label: string }>
  className?: string
}

const PLATFORM: Record<string, { tone: IGRPStatusTone; key: keyof IGRPI18nStrings["status"] }> = {
  active: { tone: "success", key: "active" },
  inactive: { tone: "neutral", key: "inactive" },
  pending: { tone: "warning", key: "pending" },
  expired: { tone: "destructive", key: "expired" },
  // Canvas «Badge e tag»: «Suspenso» and «Em análise» close the vocabulary.
  suspended: { tone: "warning", key: "suspended" },
  review: { tone: "info", key: "review" },
  deleted: { tone: "destructive", key: "deleted" },
  error: { tone: "destructive", key: "error" },
  success: { tone: "success", key: "success" },
  warning: { tone: "warning", key: "warning" },
}

const TONE_COLOR: Record<IGRPStatusTone, IGRPColorVariants> = {
  success: "success",
  warning: "warning",
  destructive: "destructive",
  info: "info",
  neutral: "secondary",
}

/** The state of an entity: platform map, catalog label, dot and text. An unknown state reads «—». */
function IGRPStatusBadge({
  status,
  label,
  gender = "m",
  showDot = true,
  size = "sm",
  statusMap,
  className,
}: IGRPStatusBadgeProps) {
  const strings = useIGRPi18n().status
  const own = statusMap?.[status]
  const platform = PLATFORM[status]
  let tone: IGRPStatusTone = "neutral"
  let text = strings.unknown
  if (own) {
    tone = own.tone
    text = own.label
  } else if (platform) {
    tone = platform.tone
    const feminine = `${platform.key}F` as keyof IGRPI18nStrings["status"]
    text = gender === "f" && feminine in strings ? strings[feminine] : strings[platform.key]
  }
  return (
    <IGRPBadge variant="soft" color={TONE_COLOR[tone]} dot={showDot} size={size} className={className}>
      {label ?? text}
    </IGRPBadge>
  )
}

export { IGRPStatusBadge, type IGRPStatusBadgeProps, type IGRPStatus, type IGRPStatusTone }
