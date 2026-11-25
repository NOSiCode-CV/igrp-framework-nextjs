"use client"

import type { ReactNode } from "react"
import QRCode from "qrcode"

import { igrpFormatMessage, useIGRPi18n, useIGRPLocale, useIGRPTimeZone } from "../../i18n/index.js"
import { igrpDateTimeFormat } from "../../lib/intl.js"
import { IGRPAlert } from "./alert.js"
import { IGRPButton } from "./button.js"
import { cn } from "./cn.js"
import { IGRPStatusBadge } from "./status-badge.js"

// Canvas «Horizon Templates v3 · Padrões do Estado», board «Comprovativo»: an A4 sheet that prints in
// black and white, with a QR and a 12-character code to verify it on the entity's public page.

const DEFAULT_TIME_ZONE = "Atlantic/Cape_Verde"
const QUIET_ZONE = 4

/** @internal The QR modules of `value` as one SVG path, inside a 4-module quiet zone. */
export function igrpQRCodePath(value: string): { size: number; d: string } {
  const { size, data } = QRCode.create(value, { errorCorrectionLevel: "M" }).modules
  let d = ""
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (data[row * size + col]) d += `M${col + QUIET_ZONE} ${row + QUIET_ZONE}h1v1h-1z`
    }
  }
  return { size: size + QUIET_ZONE * 2, d }
}

/** @internal `value` as a CSS string: escapes what could close the string or the `<style>`. */
export function igrpCssString(value: string): string {
  return `"${value.replace(/[\\"<>\n\r]/g, (c) => `\\${c.charCodeAt(0).toString(16)} `)}"`
}

interface IGRPQRCodeProps {
  /** What the code holds, e.g. the public verification URL. */
  value: string
  /** Accessible name. */
  label: string
  /** Width and height in px. Default 112. */
  size?: number
  className?: string
}

/** A QR code as an inline SVG: renders on the server and prints sharp. */
function IGRPQRCode({ value, label, size = 112, className }: IGRPQRCodeProps) {
  const qr = igrpQRCodePath(value)
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${qr.size} ${qr.size}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      // Always dark on light, in both themes: phone scanners and paper need it.
      className={cn("shrink-0 bg-paper text-ink", className)}
    >
      <path fill="currentColor" d={qr.d} />
    </svg>
  )
}

type IGRPReceiptIssuer = {
  name: string
  /** Service or department under the entity's name. */
  unit?: string
  /** The entity's official emblem (an image). */
  emblem?: ReactNode
}

type IGRPReceiptDocumentProps = {
  variant?: "document"
  /** «CMP-2026-000142»: shown in the header and on every printed page. */
  number: string
  title: string
  issuer: IGRPReceiptIssuer
  items: { label: string; value: ReactNode }[]
  /** `url` goes in the QR; `code` (12 characters) is shown in groups of four. */
  verification?: { code: string; url: string }
  issuedAt: Date | string | number
  /** Who issued it, in the footer: «Centro de Aplicações». */
  issuedBy?: string
  /** "void": marks it «Anulado», with `replacedBy`. */
  status?: "valid" | "void"
  replacedBy?: string
  /** Replaces `window.print()`. */
  onPrint?: () => void
  /** IANA zone. Default: the `IGRPI18nProvider` zone, else `Atlantic/Cape_Verde`. */
  timeZone?: string
  className?: string
}

/** The result on the entity's public verification page: never the holder's data. */
type IGRPReceiptVerificationProps = {
  variant: "verification"
  status: "valid" | "void" | "notFound"
  issuer: IGRPReceiptIssuer
  /** Type of document, for "valid". */
  title?: string
  /** For "valid". */
  issuedAt?: Date | string | number
  /** For "void". */
  voidedAt?: Date | string | number
  replacedBy?: string
  timeZone?: string
  className?: string
}

type IGRPReceiptProps = IGRPReceiptDocumentProps | IGRPReceiptVerificationProps

function useFormatDate(timeZoneProp: string | undefined, withTime: boolean) {
  const locale = useIGRPLocale()
  const providerTimeZone = useIGRPTimeZone()
  const timeZone = timeZoneProp ?? providerTimeZone ?? DEFAULT_TIME_ZONE
  const format = igrpDateTimeFormat(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone,
  })
  return (value: Date | string | number | undefined) => (value === undefined ? "" : format.format(new Date(value)))
}

/**
 * A printable proof of a decision (A4), or with `variant="verification"` the result of checking its code.
 * Printing hides only this component's own button: hiding the app's navigation is the app's job.
 */
function IGRPReceipt(props: IGRPReceiptProps) {
  return props.variant === "verification" ? <ReceiptVerification {...props} /> : <ReceiptDocument {...props} />
}

function ReceiptDocument({
  number,
  title,
  issuer,
  items,
  verification,
  issuedAt,
  issuedBy,
  status,
  replacedBy,
  onPrint,
  timeZone,
  className,
}: IGRPReceiptDocumentProps) {
  const t = useIGRPi18n().receipt
  const formatDate = useFormatDate(timeZone, true)
  const issued = formatDate(issuedAt)
  const code = verification ? (verification.code.replace(/[^0-9a-z]/gi, "").match(/.{1,4}/g) ?? []).join("-") : ""
  const pageOf = t.pageOf
    .split(/(\{page\}|\{total\})/)
    .filter(Boolean)
    .map((part) => (part === "{page}" ? "counter(page)" : part === "{total}" ? "counter(pages)" : igrpCssString(part)))
    .join(" ")
  // @page margin boxes repeat the number and «Página n de m» on every sheet (Chromium; others omit them).
  const pageCss = `@page { size: A4; margin: 20mm; @bottom-right { content: ${igrpCssString(number)} " · " ${pageOf}; font-size: 9pt; } }` // igrp-i18n-ignore

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <style>{pageCss}</style>
      <IGRPButton
        variant="outline"
        showIcon
        iconName="Printer"
        className="self-end print:hidden"
        onClick={() => (onPrint ? onPrint() : window.print())}
      >
        {t.print}
      </IGRPButton>
      <article
        className={cn(
          "mx-auto flex w-full max-w-[210mm] flex-col gap-8 rounded-lg border bg-card p-10 text-sm text-card-foreground shadow-sm",
          // Printed from the dark theme too: ink on paper, every descendant included.
          "print:max-w-none print:rounded-none print:border-0 print:bg-paper print:p-0 print:text-[10.5pt] print:text-ink print:shadow-none print:**:text-ink"
        )}
      >
        <header className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            {issuer.emblem}
            <div className="flex flex-col">
              <span className="font-semibold">{issuer.name}</span>
              {issuer.unit && <span className="text-muted-foreground">{issuer.unit}</span>}
            </div>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-4">
            <h1 className="text-xl font-semibold print:text-[14pt]">{title}</h1>
            <span className="font-mono">{igrpFormatMessage(t.number, { number })}</span>
          </div>
          {status === "void" && (
            <div className="flex flex-wrap items-center gap-2">
              <IGRPStatusBadge status="void" statusMap={{ void: { tone: "destructive", label: t.void } }} />
              {replacedBy && <span>{igrpFormatMessage(t.replacedBy, { number: replacedBy })}</span>}
            </div>
          )}
        </header>

        <dl className="grid grid-cols-[minmax(0,12rem)_1fr] gap-x-6 gap-y-3">
          {items.map((item, index) => (
            <div key={index} className="col-span-2 grid break-inside-avoid grid-cols-subgrid">
              <dt className="text-muted-foreground">{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>

        {verification && (
          <section className="flex break-inside-avoid items-center gap-6 border-t pt-6">
            <IGRPQRCode value={verification.url} label={t.qrLabel} className="print:size-[30mm]" />
            <div className="flex flex-col gap-1">
              <h2 className="font-semibold">{t.verifyTitle}</h2>
              <p>
                {t.verifyHelp} <code className="font-mono font-semibold tracking-wider">{code}</code>
              </p>
            </div>
          </section>
        )}

        <footer className="flex flex-wrap justify-between gap-2 border-t pt-4 text-xs text-muted-foreground">
          <span>
            {issuedBy
              ? igrpFormatMessage(t.issuedBy, { date: issued, by: issuedBy })
              : igrpFormatMessage(t.issued, { date: issued })}
          </span>
          <span className="font-mono">{number}</span>
        </footer>
      </article>
    </div>
  )
}

function ReceiptVerification({
  status,
  issuer,
  title,
  issuedAt,
  voidedAt,
  replacedBy,
  timeZone,
  className,
}: IGRPReceiptVerificationProps) {
  const t = useIGRPi18n().receipt
  const formatDate = useFormatDate(timeZone, false)
  const result = {
    valid: {
      color: "success",
      heading: t.valid,
      text: igrpFormatMessage(t.validText, { title: title ?? "", date: formatDate(issuedAt), issuer: issuer.name }),
    },
    void: {
      color: "warning",
      heading: t.voidTitle,
      text: igrpFormatMessage(t.voidText, { date: formatDate(voidedAt), number: replacedBy ?? "" }),
    },
    notFound: { color: "destructive", heading: t.notFound, text: t.notFoundText },
  } as const
  const { color, heading, text } = result[status]
  return (
    <IGRPAlert variant="soft" color={color} className={className}>
      <strong className="font-semibold">{heading}</strong>
      <span>{text}</span>
    </IGRPAlert>
  )
}

export { IGRPReceipt, type IGRPReceiptProps, IGRPQRCode, type IGRPQRCodeProps }
