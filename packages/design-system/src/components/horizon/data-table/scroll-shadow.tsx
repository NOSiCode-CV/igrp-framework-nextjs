"use client"

import { useEffect, useState, type ReactElement } from "react"

import { cn } from "../cn.js"

/** Which sides of a horizontal scroll box hide columns. */
function useIGRPScrollEdges(element: HTMLElement | null): { start: boolean; end: boolean } {
  const [edges, setEdges] = useState({ start: false, end: false })

  useEffect(() => {
    if (!element) return
    const update = () => {
      // RTL gives a negative scrollLeft; the distance from the start is what counts.
      const fromStart = Math.abs(element.scrollLeft)
      const start = fromStart > 1
      const end = element.scrollWidth - element.clientWidth - fromStart > 1
      setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }))
    }
    update()
    element.addEventListener("scroll", update, { passive: true })
    // A resize of the box, or of the table in it (columns shown or hidden), moves the edges.
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update)
    observer?.observe(element)
    if (element.firstElementChild) observer?.observe(element.firstElementChild)
    return () => {
      element.removeEventListener("scroll", update)
      observer?.disconnect()
    }
  }, [element])

  return edges
}

const shadow =
  "pointer-events-none absolute inset-y-0 z-20 w-6 from-foreground/10 to-transparent opacity-0 transition-opacity"

/**
 * The shadows on the sides of a scroll box that hide columns (canvas «IGRPDataTable em modo
 * mobile», «Scroll horizontal»). The parent sets `data-scroll-start` / `data-scroll-end` and
 * `group/scroll`; they are decoration, so hidden from assistive technology.
 */
function IGRPDataTableScrollShadows(): ReactElement {
  return (
    <>
      <span
        aria-hidden="true"
        data-slot="table-scroll-shadow"
        className={cn(shadow, "start-0 bg-linear-to-r group-data-[scroll-start]/scroll:opacity-100 rtl:bg-linear-to-l")}
      />
      <span
        aria-hidden="true"
        data-slot="table-scroll-shadow"
        className={cn(shadow, "end-0 bg-linear-to-l group-data-[scroll-end]/scroll:opacity-100 rtl:bg-linear-to-r")}
      />
    </>
  )
}

export { IGRPDataTableScrollShadows, useIGRPScrollEdges }
