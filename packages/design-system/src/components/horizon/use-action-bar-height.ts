"use client"

import { useEffect, type RefObject } from "react"

/** Custom property on `<html>` holding the height of the fixed action bar at the bottom. */
const HEIGHT_VAR = "--action-bar-h"

/** Below 480 px of height the bars are static (record 60), so they cover nothing. */
const SHORT_QUERY = "(max-height: 479px)"

/** Every bar mounted now, with its height. Two bars sit on the same bottom edge, so the taller one counts. */
const bars = new Map<HTMLElement, number>()
/** The page's own `scroll-padding-bottom`, from before the first bar. */
let previousPadding = ""

function writeHeight() {
  const short = typeof window.matchMedia === "function" && window.matchMedia(SHORT_QUERY).matches
  document.documentElement.style.setProperty(HEIGHT_VAR, `${short ? 0 : Math.max(0, ...bars.values())}px`)
}

/**
 * A bar fixed at the bottom covers the field that takes focus unless its height is in
 * `scroll-padding-bottom` (WCAG 2.4.11). While `enabled`, writes the measured height to `--action-bar-h`
 * on `<html>` (kept current by a ResizeObserver) and adds it to the page's `scroll-padding-bottom`.
 * With two bars mounted the variable holds the taller one; below 480 px of height, where the bars are
 * static, it holds 0. When the last bar unmounts both are restored. The environment banner does the
 * same for the top.
 */
function useIGRPActionBarHeight(ref: RefObject<HTMLElement | null>, enabled = true) {
  useEffect(() => {
    const el = ref.current
    if (!enabled || !el) return
    const root = document.documentElement.style
    if (bars.size === 0) {
      previousPadding = root.scrollPaddingBottom
      root.scrollPaddingBottom = `calc(${previousPadding || "0px"} + var(${HEIGHT_VAR}, 0px))`
    }
    const measure = () => {
      bars.set(el, el.offsetHeight)
      writeHeight()
    }
    measure()
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure)
    observer?.observe(el)
    const media = typeof window.matchMedia === "function" ? window.matchMedia(SHORT_QUERY) : null
    media?.addEventListener("change", writeHeight)
    return () => {
      observer?.disconnect()
      media?.removeEventListener("change", writeHeight)
      bars.delete(el)
      if (bars.size > 0) return writeHeight()
      root.removeProperty(HEIGHT_VAR)
      root.scrollPaddingBottom = previousPadding
    }
  }, [ref, enabled])
}

export { useIGRPActionBarHeight }
