"use client"

import { useId, useRef, useState } from "react"
import { DownloadIcon } from "lucide-react"

import { cn } from "./cn.js"
import { igrpFormatMessage, useIGRPi18n, useIGRPLocale } from "../../i18n/index.js"
import { igrpNumberFormat } from "../../lib/intl.js"
import { Button } from "../primitives/button.js"
import { IGRPButton } from "./button.js"
import { IGRPEntityHeader, type IGRPEntityHeaderProps } from "./entity-header.js"
import { IGRPTextarea } from "./input/textarea.js"
import { IGRPTabs } from "./tabs.js"
import { IGRPTimestamp } from "./timestamp.js"

// Canvas «Horizon DS v3 — Onda 6», board «Dossiê»: the case file of a long-lived entity (a user, an
// application, a process), with its sections, documents, internal notes and the history always beside it.

/** One section of the case file. With `href` on every section the bar is a navigation of links. */
type IGRPCaseFileSection = { id: string; label: string; count?: number; href?: string; content: React.ReactNode }

/** An internal note. Read-only: once saved it is corrected with a new note, never edited. */
type IGRPCaseFileNote = { id: string; author: string; at: Date | string | number; text: string }

/** A document of the case file. `size` is in bytes. */
type IGRPCaseFileDocument = {
  id: string
  name: string
  type?: string
  size?: number
  addedBy?: string
  addedAt?: Date | string | number
  href?: string
}

/**
 * Props for the IGRPCaseFile component.
 * @see IGRPCaseFile
 */
type IGRPCaseFileProps = {
  /** The entity header (`IGRPEntityHeader`): the name is the page's h1, one primary action. */
  header: IGRPEntityHeaderProps
  sections: IGRPCaseFileSection[]
  /** The active section, controlled. Required with link sections (the one matching the route). */
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  /** The entity's history, usually its audit log. From `xl` up it is a 360 px column; below it, under the sections. */
  history?: React.ReactNode
  className?: string
}

/** Case file layout: entity header, sections, and the «Histórico» column. */
function IGRPCaseFile({ header, sections, value, defaultValue, onValueChange, history, className }: IGRPCaseFileProps) {
  const t = useIGRPi18n().caseFile
  const historyId = useId()
  const nav = sections.length > 0 && sections.every((section) => section.href)

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      <IGRPEntityHeader {...header} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <IGRPTabs
          as={nav ? "nav" : "tabs"}
          aria-label={t.sections}
          variant="underline"
          className="min-w-0"
          items={sections.map((section) => ({
            value: section.id,
            label: section.label,
            href: section.href,
            badge: section.count,
            content: section.content,
          }))}
          value={value}
          defaultValue={defaultValue ?? sections[0]?.id}
          onValueChange={onValueChange}
        />
        {history != null && (
          <aside aria-labelledby={historyId} className="flex min-w-0 flex-col gap-3">
            <h2 id={historyId} className="text-base font-semibold text-foreground">
              {t.history}
            </h2>
            {history}
          </aside>
        )}
      </div>
    </div>
  )
}

/**
 * Props for the IGRPCaseFileNotes component.
 * @see IGRPCaseFileNotes
 */
type IGRPCaseFileNotesProps = {
  notes: IGRPCaseFileNote[]
  /** Shows the «Nota nova» form. Resolve once saved (the box clears); reject to keep the text. */
  onAddNote?: (text: string) => Promise<void>
  className?: string
}

/** Internal notes: append-only, never edited or deleted, with an optional «Nota nova» form. */
function IGRPCaseFileNotes({ notes, onAddNote, className }: IGRPCaseFileNotesProps) {
  const t = useIGRPi18n().caseFile
  const titleId = useId()
  const [text, setText] = useState("")
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const boxRef = useRef<HTMLTextAreaElement>(null)

  const save = () => {
    const trimmed = text.trim()
    if (busy || !onAddNote) return
    if (!trimmed) {
      setError(t.noteRequired)
      boxRef.current?.focus()
      return
    }
    setError(undefined)
    setBusy(true)
    Promise.resolve()
      .then(() => onAddNote(trimmed))
      .then(
        () => {
          setBusy(false)
          setText("")
        },
        (failure: unknown) => {
          setBusy(false)
          setError(t.noteFailed)
          if (typeof globalThis.reportError === "function") globalThis.reportError(failure)
        }
      )
  }

  return (
    <section aria-labelledby={titleId} className={cn("flex flex-col gap-4", className)}>
      <h2 id={titleId} className="text-base font-semibold text-foreground">
        {t.notes}
      </h2>
      {notes.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.notesEmpty}</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {notes.map((note) => (
            <li key={note.id} className="flex flex-col gap-1 rounded-inner border border-border bg-card p-3">
              <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">{note.author}</span>
                <span aria-hidden="true">·</span>
                <IGRPTimestamp value={note.at} />
              </p>
              <p className="text-sm whitespace-pre-line text-foreground">{note.text}</p>
            </li>
          ))}
        </ol>
      )}
      {onAddNote && (
        <div className="flex flex-col gap-2">
          <IGRPTextarea
            ref={boxRef}
            label={t.newNote}
            helperText={t.notesHelp}
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setError(undefined)
            }}
            error={error}
          />
          <div className="flex justify-end">
            <IGRPButton loading={busy} loadingText={t.savingNote} onClick={save}>
              {t.saveNote}
            </IGRPButton>
          </div>
        </div>
      )}
    </section>
  )
}

const SIZE_UNITS = ["byte", "kilobyte", "megabyte", "gigabyte"] as const

/** `bytes` in the largest decimal unit under 1000, e.g. «184 kB», «1,2 MB». */
function formatSize(locale: string, bytes: number) {
  let unit = 0
  let value = bytes
  while (value >= 1000 && unit < SIZE_UNITS.length - 1) {
    value /= 1000
    unit++
  }
  return igrpNumberFormat(locale, {
    style: "unit",
    unit: SIZE_UNITS[unit],
    unitDisplay: "short",
    maximumFractionDigits: 1,
  }).format(value)
}

/**
 * Props for the IGRPCaseFileDocuments component.
 * @see IGRPCaseFileDocuments
 */
type IGRPCaseFileDocumentsProps = {
  documents: IGRPCaseFileDocument[]
  className?: string
}

/** The case file's documents: type, size, who added it and when, a link that opens it and one that downloads it. */
function IGRPCaseFileDocuments({ documents, className }: IGRPCaseFileDocumentsProps) {
  const t = useIGRPi18n().caseFile
  const locale = useIGRPLocale()
  const titleId = useId()

  return (
    <section aria-labelledby={titleId} className={cn("flex flex-col gap-3", className)}>
      <h2 id={titleId} className="text-base font-semibold text-foreground">
        {t.documents}
      </h2>
      {documents.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.documentsEmpty}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {documents.map((doc) => (
            <li key={doc.id} className="flex items-center justify-between gap-3 py-2">
              <div className="flex min-w-0 flex-col gap-0.5">
                {doc.href ? (
                  <a
                    href={doc.href}
                    className="rounded-sm text-sm font-medium break-words text-foreground underline-offset-4 hover:underline focus-visible:focus-ring"
                  >
                    {doc.name}
                  </a>
                ) : (
                  <span className="text-sm font-medium break-words text-foreground">{doc.name}</span>
                )}
                <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                  {[doc.type, doc.size != null ? formatSize(locale, doc.size) : undefined].filter(Boolean).join(" · ")}
                  {(doc.addedBy || doc.addedAt != null) && (
                    <span>
                      {doc.addedBy}
                      {doc.addedBy && doc.addedAt != null && ", "}
                      {doc.addedAt != null && <IGRPTimestamp value={doc.addedAt} />}
                    </span>
                  )}
                </p>
              </div>
              {doc.href && (
                <Button asChild variant="ghost" size="icon" className="shrink-0 text-muted-foreground">
                  <a href={doc.href} download aria-label={igrpFormatMessage(t.download, { name: doc.name })}>
                    <DownloadIcon aria-hidden="true" />
                  </a>
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export {
  IGRPCaseFile,
  IGRPCaseFileNotes,
  IGRPCaseFileDocuments,
  type IGRPCaseFileProps,
  type IGRPCaseFileNotesProps,
  type IGRPCaseFileDocumentsProps,
  type IGRPCaseFileSection,
  type IGRPCaseFileNote,
  type IGRPCaseFileDocument,
}
