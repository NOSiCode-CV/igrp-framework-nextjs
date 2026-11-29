import { cva } from "class-variance-authority"
import type { IGRPIconName } from "../components/horizon/icon/index.js"
import type { IGRPColorVariants } from "./colors.js"

/** True for a calendar-day string ("yyyy-mm-dd") with no time or zone. */
export function igrpIsDateOnly(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

/** Parses "yyyy-mm-dd" or "y-m-d" string to local Date. Throws on invalid input. */
export function parseLocalDate(dateStr: string): Date {
  const [yStr, mStr, dStr] = dateStr.split("-")
  const y = Number(yStr)
  const m = Number(mStr)
  const d = Number(dStr)
  if ([y, m, d].some((part) => Number.isNaN(part) || part === undefined || part === null)) {
    throw new Error(`Invalid date string: ${dateStr}`)
  }
  return new Date(y, m - 1, d)
}

/** Returns true if the URL points to a different origin than the current page. */
export function igrpIsExternalUrl(url?: string): boolean {
  if (!url) return false

  try {
    const urlObj = new URL(url, window.location.origin)
    return urlObj.origin !== window.location.origin
  } catch {
    return false
  }
}

/** Ensures URL has leading slash or full protocol. Relative paths get / prefix. */
export function igrpNormalizeUrl(url: string): string {
  if (!url) return ""
  if (/^https?:\/\//i.test(url)) return url
  if (url.startsWith("/")) return url
  return `/${url}`
}

/**
 * Remove all non-alphabetic characters from the input string.
 * This will remove all spaces, numbers, and special characters, leaving only letters.
 *
 * @param {string} input The string to clean.
 * @returns {string} The cleaned string.
 */
export function igrpCleanString(input: string | null | undefined): string {
  if (!input) return ""
  return input.replace(/[^a-zA-Z]/g, "") as string
}

/** CVA variants for border radius (none, sm, md, lg, xl, 2xl, 3xl, 4xl, full). */
export const igrpRounded = cva("", {
  variants: {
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
    rounded: "md",
  },
})

/** Converts a string to PascalCase (e.g. "hello world" → "HelloWorld"). */
export function igrpToPascalCase(input: string): string {
  return input
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join("")
}

/**
 * Extracts initials from a name (e.g. "John Doe" → "JD").
 * Single word returns its first letter, or the word itself when it has 1–2 letters («AL»). Empty returns "N/A".
 */
export function igrpGetInitials(value: string): string {
  if (!value) return "N/A"
  const parts = value.trim().split(" ").filter(Boolean)
  if (parts.length === 0) return "N/A"

  const firstPart = parts[0]!
  // One word of 1–2 letters is already initials («AL»): keep it whole.
  if (parts.length === 1) return (firstPart.length <= 2 ? firstPart : firstPart.charAt(0)).toUpperCase()

  const lastPart = parts[parts.length - 1]!
  const first = firstPart.charAt(0)
  const last = lastPart.charAt(0)
  return `${first}${last}`.toUpperCase()
}

/** Icon name per color variant for alerts. */
export const igrpAlertIconMappings: Record<IGRPColorVariants, IGRPIconName> = {
  primary: "Info",
  secondary: "Star",
  success: "CircleCheck",
  destructive: "CircleExclamationPoint",
  warning: "TriangleExclamationPoint",
  info: "Info",
  indigo: "Sparkles",
}

/** Tailwind classes to hide native time input picker indicator. */
export const DEFAULT_HIDE_TIME_INDICATOR =
  "appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"

/** Default date-fns format of the date pickers: dd/MM/yyyy, as dates are written in Cabo Verde. */
export const IGRP_DEFAULT_DATE_FORMAT = "dd/MM/yyyy"
