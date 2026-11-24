"use client"

import * as React from "react"
import Link from "next/link"
import { cn } from "cn"

import { useIGRPi18n } from "../../i18n/index.js"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../primitives/card.js"
import { IGRPButton } from "./button.js"

interface IGRPSettingsCardProps {
  title: React.ReactNode
  description?: React.ReactNode
  /** Named after the card, e.g. «Guardar sessões». */
  saveLabel: string
  onSave: () => void
  /** Shown as Cancelar while dirty. */
  onCancel?: () => void
  dirty?: boolean
  pending?: boolean
  /** When it was last saved, e.g. an `IGRPTimestamp`; shown as «Guardado {time}» while clean. */
  savedAt?: React.ReactNode
  /** Who can change these settings. When set, the card is read-only: this line replaces the buttons. */
  readOnlyNote?: React.ReactNode
  className?: string
  children?: React.ReactNode
}

/** A settings card that saves on its own, with a Save button named after the card. */
function IGRPSettingsCard({
  title,
  description,
  saveLabel,
  onSave,
  onCancel,
  dirty = false,
  pending = false,
  savedAt,
  readOnlyNote,
  className,
  children,
}: IGRPSettingsCardProps) {
  const i18n = useIGRPi18n()
  const titleId = React.useId()
  const [savedBefore, savedAfter = ""] = i18n.settings.savedAt.split("{time}")

  const status = dirty ? (
    i18n.formDialog.unsaved
  ) : savedAt ? (
    <>
      {savedBefore}
      {savedAt}
      {savedAfter}
    </>
  ) : (
    i18n.settings.noChanges
  )

  return (
    <Card role="region" aria-labelledby={titleId} data-slot="settings-card" className={className}>
      <CardHeader>
        <CardTitle id={titleId}>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      {children && <CardContent>{children}</CardContent>}
      <CardFooter className="flex-wrap gap-2 border-t">
        {readOnlyNote ? (
          <p className="text-sm text-muted-foreground">{readOnlyNote}</p>
        ) : (
          <>
            <span role="status" className="min-w-40 flex-1 text-sm text-muted-foreground">
              {status}
            </span>
            {dirty && onCancel && (
              <IGRPButton
                variant="outline"
                aria-disabled={pending || undefined}
                onClick={(event) => (pending ? event.preventDefault() : onCancel())}
              >
                {i18n.formDialog.cancel}
              </IGRPButton>
            )}
            <IGRPButton disabled={!dirty} loading={pending} onClick={onSave}>
              {saveLabel}
            </IGRPButton>
          </>
        )}
      </CardFooter>
    </Card>
  )
}

interface IGRPSettingsNavSection {
  id: string
  label: React.ReactNode
  href: string
}

interface IGRPSettingsNavProps extends Omit<React.ComponentProps<"nav">, "children"> {
  sections: IGRPSettingsNavSection[]
  /** `id` of the section on screen; its link gets `aria-current="page"`. */
  current?: string
}

/** Settings section navigation: a list of links (each section has its own URL), not tabs. */
function IGRPSettingsNav({ sections, current, className, ...props }: IGRPSettingsNavProps) {
  return (
    <nav data-slot="settings-nav" className={cn("text-sm", className)} {...props}>
      <ul className="flex flex-col gap-0.5">
        {sections.map((section) => (
          <li key={section.id}>
            <Link
              href={section.href}
              aria-current={section.id === current ? "page" : undefined}
              className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:font-semibold aria-[current=page]:text-foreground"
            >
              {section.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export {
  IGRPSettingsCard,
  IGRPSettingsNav,
  type IGRPSettingsCardProps,
  type IGRPSettingsNavProps,
  type IGRPSettingsNavSection,
}
