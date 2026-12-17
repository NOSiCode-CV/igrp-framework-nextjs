"use client"

import * as React from "react"

import { useIGRPi18n } from "../i18n/index.js"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../components/primitives/alert-dialog.js"

interface IGRPLeaveGuardOptions {
  /** Replaces the catalog's «As alterações perdem-se.», e.g. to name the entity. */
  description?: React.ReactNode
}

interface IGRPLeaveGuard {
  /** The «Sair sem guardar?» dialog. Render it once, anywhere in the page. */
  dialog: React.ReactNode
  /** For programmatic leaves (a Cancel button): `true` when clean or when the user chose to leave. */
  confirmLeave: () => Promise<boolean>
  /**
   * Runs `navigate` once the guard's history trap is gone, so a `router.push` right after
   * disarming is not undone by the trap's pending `back()`. Call it in the same handler that
   * makes `dirty` false: while dirty it waits for the disarm, when clean it runs at once.
   */
  disarmThen: (navigate: () => void) => void
}

/**
 * A guard's cleanup `back()` that has not landed yet. Shared by every guard: one that arms while
 * another removes its trap (a form page handing over to a result page) must not read that popstate
 * as the user pressing Back.
 */
let trapRemovalInFlight = false

/** A plain left click on a same-origin `<a href>` that leaves the current page. */
function inAppLink(event: MouseEvent): HTMLAnchorElement | null {
  if (event.defaultPrevented || event.button !== 0) return null
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null
  const anchor = (event.target as Element | null)?.closest?.("a[href]")
  if (!(anchor instanceof HTMLAnchorElement)) return null
  if (anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return null
  const url = new URL(anchor.href, window.location.href)
  if (url.origin !== window.location.origin) return null // a full page load: beforeunload covers it
  const here = window.location
  if (url.pathname === here.pathname && url.search === here.search && url.hash) return null // same-page anchor
  return anchor
}

/**
 * Warns before the user leaves a form with unsaved changes.
 *
 * App Router has no route-change events to cancel, so the guard listens to clicks on
 * the document in the capture phase and stops in-app links before `next/link` sees
 * them. «Sair sem guardar» clicks the same link again with the guard off, so the
 * navigation stays client-side. Tab close and reload get the browser's `beforeunload`.
 *
 * Back: popstate cannot be cancelled, so while dirty the guard pushes a trap entry with the
 * same URL. Back lands on the original entry and asks; «Continuar a editar» pushes the trap
 * again, «Sair sem guardar» goes back once more. Saving removes the trap with a silent back.
 * The trap copies `history.state`: App Router keeps its tree there and reloads without it.
 *
 * shortcut: Forward is not trapped, and a Back that skips several entries (long-press menu) leaves after the dialog; add per-entry traps if a page needs it.
 */
function useIGRPLeaveGuard(dirty: boolean, options: IGRPLeaveGuardOptions = {}): IGRPLeaveGuard {
  const t = useIGRPi18n().formDialog
  const [open, setOpen] = React.useState(false)
  const resolveRef = React.useRef<((leave: boolean) => void) | null>(null)
  const bypassRef = React.useRef(false)
  const ignorePopRef = React.useRef(false) // the popstate our own cleanup back() causes
  const afterDisarmRef = React.useRef<(() => void) | null>(null) // disarmThen's navigate, while still dirty

  const settle = React.useCallback((leave: boolean) => {
    setOpen(false)
    resolveRef.current?.(leave)
    resolveRef.current = null
  }, [])

  const confirmLeave = React.useCallback((): Promise<boolean> => {
    if (!dirty) return Promise.resolve(true)
    resolveRef.current?.(false) // a newer question replaces an unanswered one
    setOpen(true)
    return new Promise((resolve) => {
      resolveRef.current = resolve
    })
  }, [dirty])

  const disarmThen = React.useCallback(
    (navigate: () => void) => {
      if (dirty) afterDisarmRef.current = navigate
      // Clean, but a cleanup back() has not landed: navigating now would be undone by it.
      else if (trapRemovalInFlight) window.addEventListener("popstate", () => navigate(), { once: true })
      else navigate()
    },
    [dirty]
  )

  React.useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (bypassRef.current) return // «Sair sem guardar» on Back, to another site: already asked
      event.preventDefault()
      event.returnValue = "" // older browsers need it to show the prompt
    }
    const onClick = (event: MouseEvent) => {
      if (bypassRef.current) return
      const anchor = inAppLink(event)
      if (!anchor) return
      event.preventDefault()
      event.stopPropagation()
      void confirmLeave().then((leave) => {
        if (!leave) return
        bypassRef.current = true
        // click() never throws: the browser reports a listener's error instead of rethrowing it.
        anchor.click()
        bypassRef.current = false
      })
    }
    window.addEventListener("beforeunload", onBeforeUnload)
    document.addEventListener("click", onClick, true)
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload)
      document.removeEventListener("click", onClick, true)
    }
  }, [dirty, confirmLeave])

  React.useEffect(() => {
    if (!dirty) return
    const pushTrap = () =>
      window.history.pushState({ ...window.history.state, __igrpLeaveGuard: true }, "", window.location.href)
    const onTrap = () => window.history.state?.__igrpLeaveGuard === true
    if (onTrap()) {
      // A cleanup back() is still in flight, this guard's (Strict Mode remount) or another's that
      // disarmed as this one armed: re-push when it lands, and do not take it for Back.
      if (trapRemovalInFlight) ignorePopRef.current = true
    } else {
      trapRemovalInFlight = false
      ignorePopRef.current = false
      pushTrap()
    }
    const onPopState = () => {
      if (ignorePopRef.current) {
        ignorePopRef.current = false
        trapRemovalInFlight = false
        if (!onTrap()) pushTrap()
        return
      }
      if (bypassRef.current) {
        bypassRef.current = false
        return
      }
      void confirmLeave().then((leave) => {
        if (!leave) return pushTrap()
        bypassRef.current = true
        window.history.back()
      })
    }
    window.addEventListener("popstate", onPopState)
    return () => {
      window.removeEventListener("popstate", onPopState)
      const afterDisarm = afterDisarmRef.current
      afterDisarmRef.current = null
      // Saved (or unmounted) on the trap: drop it. Same URL, so the App Router shows nothing.
      if (onTrap()) {
        ignorePopRef.current = true
        trapRemovalInFlight = true
        window.addEventListener(
          "popstate",
          () => {
            trapRemovalInFlight = false
            afterDisarm?.()
          },
          { once: true }
        )
        window.history.back()
      } else afterDisarm?.()
    }
  }, [dirty, confirmLeave])

  const dialog = (
    <AlertDialog open={open} onOpenChange={(next) => !next && settle(false)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t.leaveTitle}</AlertDialogTitle>
          <AlertDialogDescription>{options.description ?? t.leaveDescription}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction variant="destructive" onClick={() => settle(true)}>
            {t.leaveConfirm}
          </AlertDialogAction>
          {/* Radix focuses Cancel first: «Continuar a editar» is the safe default. */}
          <AlertDialogCancel onClick={() => settle(false)}>{t.keepEditing}</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )

  return { dialog, confirmLeave, disarmThen }
}

export { useIGRPLeaveGuard, type IGRPLeaveGuard, type IGRPLeaveGuardOptions }
