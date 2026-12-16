"use client"

import type * as React from "react"
import { useEffect, useRef } from "react"
import { CheckIcon, CircleAlertIcon } from "lucide-react"

import { cn } from "./cn.js"
import { igrpFormatMessage, useIGRPi18n } from "../../i18n/index.js"
import { IGRPCard } from "./card.js"

// Canvas «Horizon Templates v3», board «IGRPAuthCardLayout»: invites, password recovery, verification codes.

interface IGRPAuthCardLayoutProps {
  /** Top-left: logo and app name. */
  brand?: { logo?: React.ReactNode; name: string }
  /** Top-right bar (language, theme): in its own region, never over the card. */
  controls?: React.ReactNode
  /** Small line above the title, e.g. «Convite de Marta Silva · Ministério das Finanças». */
  eyebrow?: string
  /** The page h1. */
  title: string
  /**
   * Moves focus to the h1 on mount and whenever `title` or `current` changes, so a screen reader
   * reads the new step. Pass `false` for the first step of a flow, `true` after it. A blocking
   * `error` still takes focus over it.
   */
  autoFocusTitle?: boolean
  description?: React.ReactNode
  /** Compact progress «Etapa n de m»; the dots mark state by shape. */
  steps?: { id: string; title: string }[]
  current?: string
  /** Blocking error: role="alert", focused when it appears or its text changes. */
  error?: React.ReactNode
  /** Shows the «* obrigatório» legend above the fields. */
  required?: boolean
  footer?: React.ReactNode
  children: React.ReactNode
  className?: string
}

// Rings are for focus only (src/lib/focus-ring.test.ts), so the state is in the fill and the border width.
const DOT = "flex size-3 items-center justify-center rounded-full border-2"
const DOT_STATE = {
  done: "border-control-checked bg-control-checked text-control-checked-foreground",
  current: "size-3.5 border-[3px] border-control-checked-border bg-card",
  future: "border-muted-foreground bg-card",
} as const

/** Public layout without app navigation: brand and preferences bar, then a centred 440 px card. */
function IGRPAuthCardLayout({
  brand,
  controls,
  eyebrow,
  title,
  autoFocusTitle,
  description,
  steps,
  current,
  error,
  required,
  footer,
  children,
  className,
}: IGRPAuthCardLayoutProps) {
  const i18n = useIGRPi18n()
  const alertRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const lastError = useRef("")

  // Declared before the error effect, so a blocking error that appears with the new step wins focus.
  useEffect(() => {
    if (autoFocusTitle) titleRef.current?.focus()
  }, [autoFocusTitle, title, current])

  // Compares the rendered text, so a parent re-render with an equal JSX error does not steal focus again.
  useEffect(() => {
    const text = alertRef.current?.textContent ?? ""
    if (text && text !== lastError.current) alertRef.current?.focus()
    lastError.current = text
  })

  const index = steps?.findIndex((s) => s.id === current) ?? -1

  return (
    <div className={cn("flex min-h-svh flex-col bg-background text-foreground", className)}>
      <header className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          {brand?.logo}
          {brand && <span className="font-heading truncate text-sm font-bold">{brand.name}</span>}
        </div>
        {controls && (
          <section aria-label={i18n.authCard.controls} className="flex items-center gap-2">
            {controls}
          </section>
        )}
      </header>
      <main className="flex flex-1 justify-center px-4 py-8 sm:items-center">
        <IGRPCard data-slot="auth-card" className="w-full max-w-[440px] gap-4 px-(--card-spacing) py-6">
          <div className="flex flex-col gap-1">
            {eyebrow && <p className="text-xs text-muted-foreground">{eyebrow}</p>}
            <h1
              ref={titleRef}
              tabIndex={autoFocusTitle ? -1 : undefined}
              className="font-heading text-xl font-bold outline-none"
            >
              {title}
            </h1>
            {description && <div className="text-sm text-muted-foreground">{description}</div>}
          </div>
          {steps && index >= 0 && (
            <div className="flex items-center gap-3">
              <span data-slot="auth-card-steps" aria-hidden="true" className="flex items-center gap-2">
                {steps.map((s, i) => {
                  const state = i < index ? "done" : i === index ? "current" : "future"
                  return (
                    <span key={s.id} data-state={state} className={cn(DOT, DOT_STATE[state])}>
                      {state === "done" && <CheckIcon className="size-2.5" strokeWidth={4} aria-hidden="true" />}
                    </span>
                  )
                })}
              </span>
              <p className="text-xs font-medium text-muted-foreground">
                {igrpFormatMessage(i18n.stepper.stepOf, { step: index + 1, total: steps.length })}
              </p>
            </div>
          )}
          {error && (
            <div
              ref={alertRef}
              role="alert"
              tabIndex={-1}
              className="flex gap-2 rounded-inner border border-destructive bg-card p-3 text-sm text-foreground outline-none focus-visible:focus-ring"
            >
              <CircleAlertIcon className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
              <div className="min-w-0">{error}</div>
            </div>
          )}
          {required && (
            <p className="text-xs text-muted-foreground">
              <span className="text-destructive">{"*" /* igrp-i18n-ignore */}</span> {i18n.authCard.required}
            </p>
          )}
          {children}
          {footer && <div className="border-t border-border pt-4 text-sm">{footer}</div>}
        </IGRPCard>
      </main>
    </div>
  )
}

export { IGRPAuthCardLayout, type IGRPAuthCardLayoutProps }
