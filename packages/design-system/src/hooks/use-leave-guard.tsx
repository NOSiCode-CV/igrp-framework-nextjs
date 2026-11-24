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
}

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
 * shortcut: browser Back/Forward is not guarded (popstate cannot be cancelled); add a history trap if a page needs it.
 */
function useIGRPLeaveGuard(dirty: boolean, options: IGRPLeaveGuardOptions = {}): IGRPLeaveGuard {
  const t = useIGRPi18n().formDialog
  const [open, setOpen] = React.useState(false)
  const resolveRef = React.useRef<((leave: boolean) => void) | null>(null)
  const bypassRef = React.useRef(false)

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

  React.useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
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
        try {
          anchor.click()
        } finally {
          bypassRef.current = false
        }
      })
    }
    window.addEventListener("beforeunload", onBeforeUnload)
    document.addEventListener("click", onClick, true)
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload)
      document.removeEventListener("click", onClick, true)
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

  return { dialog, confirmLeave }
}

export { useIGRPLeaveGuard, type IGRPLeaveGuard, type IGRPLeaveGuardOptions }
