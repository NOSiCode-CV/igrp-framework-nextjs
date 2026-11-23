"use client"

import { useEffect } from "react"
import type { Matcher } from "react-day-picker"

/**
 * `disabled`, `disabledDays` and the deprecated `disabledPicker` of the multiple and range date pickers.
 * A day matcher in `disabled` still blocks those days (deprecated branch); `true`/`false` disables the field.
 */
type IGRPDatePickerDisabledProps = {
  /** Days that cannot be picked. */
  disabledDays?: Matcher | Matcher[]
  /** @deprecated Use `disabled`. */
  disabledPicker?: boolean
} & (
  | {
      /** Disables the field. */
      disabled?: boolean
    }
  | {
      /** @deprecated A day matcher here blocks those days, as before; pass it to `disabledDays`. */
      disabled: Exclude<Matcher, boolean> | Matcher[]
    }
)

/** @internal Splits the props into "is the field disabled" and "which days are blocked", warning once in development. */
function useIGRPDatePickerDisabled(
  component: string,
  disabled: boolean | Matcher | Matcher[] | undefined,
  disabledDays: Matcher | Matcher[] | undefined,
  disabledPicker: boolean | undefined
): { fieldDisabled: boolean; days: Matcher[] | undefined } {
  const legacyDays = typeof disabled === "boolean" ? undefined : disabled
  const hasLegacyDays = legacyDays !== undefined

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && hasLegacyDays) {
      console.warn(
        `${component}: a day matcher in \`disabled\` is deprecated. Pass it to \`disabledDays\`; \`disabled\` now takes a boolean and disables the field.`
      )
    }
  }, [component, hasLegacyDays])

  const days = [disabledDays, legacyDays].filter((item) => item !== undefined).flat()
  return { fieldDisabled: disabled === true || !!disabledPicker, days: days.length ? days : undefined }
}

export { useIGRPDatePickerDisabled, type IGRPDatePickerDisabledProps }
