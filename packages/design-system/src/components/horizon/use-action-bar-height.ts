"use client"

import { useEffect, type RefObject } from "react"

/** Custom property on `<html>` holding the height of the fixed action bar at the bottom. */
const HEIGHT_VAR = "--action-bar-h"

/**
 * A bar fixed at the bottom covers the field that takes focus unless its height is in
 * `scroll-padding-bottom` (WCAG 2.4.11). While `enabled`, writes the measured height to `--action-bar-h`
 * on `<html>` (kept current by a ResizeObserver) and adds it to the page's `scroll-padding-bottom`;
 * on unmount both are restored. The environment banner does the same for the top.
 */
function useIGRPActionBarHeight(ref: RefObject<HTMLElement | null>, enabled = true) {
  useEffect(() => {
    const el = ref.current
    if (!enabled || !el) return
    const root = document.documentElement.style
    const previous = root.scrollPaddingBottom
    const setHeight = () => root.setProperty(HEIGHT_VAR, `${el.offsetHeight}px`)
    setHeight()
    root.scrollPaddingBottom = `calc(${previous || "0px"} + var(${HEIGHT_VAR}, 0px))`
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(setHeight)
    observer?.observe(el)
    return () => {
      observer?.disconnect()
      root.removeProperty(HEIGHT_VAR)
      root.scrollPaddingBottom = previous
    }
  }, [ref, enabled])
}

export { useIGRPActionBarHeight }
