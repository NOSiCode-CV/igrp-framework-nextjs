"use client"

import { useSyncExternalStore } from "react"

const QUERY = "(pointer: coarse)"

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(QUERY)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

/**
 * Whether the primary pointer is a finger (a touch screen) rather than a mouse or pen.
 * Asks the pointer, not the width: a narrow desktop window still has a mouse. The server
 * render (and hydration) assume a mouse.
 */
export function useIGRPCoarsePointer(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false
  )
}
