"use client"

/*
 * The relative-time units and the "absolute until the clock is read" rule that keeps the
 * server and the client rendering the same text are adapted from Astryx's Timestamp
 * (formatRelativeTime, Timestamp, v0.7.16).
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this
 * software and associated documentation files (the "Software"), to deal in the Software
 * without restriction, including without limitation the rights to use, copy, modify,
 * merge, publish, distribute, sublicense, and/or sell copies of the Software, and to
 * permit persons to whom the Software is furnished to do so, subject to the following
 * conditions:
 *
 * The above copyright notice and this permission notice shall be included in all copies
 * or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
 * INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
 * PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
 * HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF
 * CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR
 * THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */

import { useSyncExternalStore } from "react"

import { useIGRPLocale, useIGRPTimeZone } from "../../i18n/index.js"
import { cn } from "./cn.js"
import { IGRPTooltip } from "./tooltip.js"

/** Cabo Verde time, unless a prop or the `IGRPI18nProvider` names another zone. */
const DEFAULT_TIME_ZONE = "Atlantic/Cape_Verde"
const MINUTE = 60
const HOUR = 3600
const DAY = 86400
/** How often the relative text is brought up to date, in ms. */
const TICK = 15_000

// One clock for every timestamp on the page: a single 15 s interval while anything
// listens, and `null` on the server and while hydrating, so both render the absolute text.
const listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | undefined
function subscribeClock(onChange: () => void) {
  listeners.add(onChange)
  timer ??= setInterval(() => listeners.forEach((listener) => listener()), TICK)
  return () => {
    listeners.delete(onChange)
    if (listeners.size === 0) {
      clearInterval(timer)
      timer = undefined
    }
  }
}
const subscribeNothing = () => () => {}
// Rounded up to the second: stable across the reads of one render, and never behind the
// real time (rounding down showed «há 11 min» for a time exactly 12 minutes old).
const readClock = () => Math.ceil(Date.now() / 1000) * 1000
const readServerClock = () => null

const formatters = new Map<string, Intl.DateTimeFormat | Intl.RelativeTimeFormat>()
function dateFormat(locale: string, timeZone: string, full: boolean): Intl.DateTimeFormat {
  const key = `d|${locale}|${timeZone}|${full}`
  let format = formatters.get(key) as Intl.DateTimeFormat | undefined
  if (!format) {
    format = new Intl.DateTimeFormat(
      locale,
      full
        ? { dateStyle: "full", timeStyle: "short", timeZone }
        : {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
            timeZone,
          }
    )
    formatters.set(key, format)
  }
  return format
}
function relativeFormat(locale: string): Intl.RelativeTimeFormat {
  const key = `r|${locale}`
  let format = formatters.get(key) as Intl.RelativeTimeFormat | undefined
  if (!format) {
    format = new Intl.RelativeTimeFormat(locale, { style: "short", numeric: "auto" })
    formatters.set(key, format)
  }
  return format
}

/** «10/11/2026, 10h42» in Portuguese, as `IGRPProcessTimeline` writes it; the locale's own form elsewhere. */
function formatAbsolute(date: Date, locale: string, timeZone: string = DEFAULT_TIME_ZONE): string {
  const format = dateFormat(locale, timeZone, false)
  if (!/^pt\b/i.test(locale)) return format.format(date)
  const part = (type: string) => format.formatToParts(date).find((p) => p.type === type)?.value
  return `${part("day")}/${part("month")}/${part("year")}, ${part("hour")}h${part("minute")}` // igrp-i18n-ignore
}

/** «há 12 min», «daqui a 3 h», «agora». Only under 24 hours: older times show the date. */
function formatRelative(date: Date, now: number, locale: string): string {
  const diff = Math.round((now - date.getTime()) / 1000)
  const abs = Math.abs(diff)
  const format = relativeFormat(locale)
  if (abs < MINUTE) return format.format(0, "second")
  const [count, unit]: [number, Intl.RelativeTimeFormatUnit] =
    abs < HOUR ? [Math.floor(abs / MINUTE), "minute"] : [Math.floor(abs / HOUR), "hour"]
  // Intl counts the past as negative.
  return format.format(diff < 0 ? count : -count, unit)
}

interface IGRPTimestampProps {
  /** The instant: a `Date`, an ISO 8601 string or epoch milliseconds. */
  value: Date | string | number
  /**
   * `"auto"` (default): relative up to 24 hours away («há 12 min»), then date and time.
   * `"absolute"`: always date and time («20/11/2026, 14h18»).
   */
  format?: "auto" | "absolute"
  /** IANA zone. Default: the `IGRPI18nProvider` zone, else `Atlantic/Cape_Verde`. */
  timeZone?: string
  className?: string
}

/**
 * A date as text: relative while recent, then date and time, always in one explicit time
 * zone so the server and the browser print the same hour. The full date shows in a
 * tooltip that also opens on focus, and is part of the accessible name.
 */
function IGRPTimestamp({ value, format = "auto", timeZone: timeZoneProp, className }: IGRPTimestampProps) {
  const locale = useIGRPLocale()
  const providerTimeZone = useIGRPTimeZone()
  const timeZone = timeZoneProp ?? providerTimeZone ?? DEFAULT_TIME_ZONE
  // An absolute timestamp reads the clock once (to leave the server text) but does not tick.
  const now = useSyncExternalStore(format === "auto" ? subscribeClock : subscribeNothing, readClock, readServerClock)

  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return null

  const absolute = formatAbsolute(date, locale, timeZone)
  const full = dateFormat(locale, timeZone, true).format(date)
  const isRelative = format === "auto" && now !== null && Math.abs(now - date.getTime()) < DAY * 1000
  const text = isRelative ? formatRelative(date, now, locale) : absolute

  return (
    <IGRPTooltip label={full}>
      <time
        dateTime={date.toISOString()}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a bare <time> takes no focus; the tab stop lets the keyboard open the tooltip with the full date
        tabIndex={0}
        // The relative text alone loses the date: say both, the visible text first.
        aria-label={isRelative ? `${text}, ${full}` : undefined}
        className={cn("rounded-sm whitespace-nowrap tabular-nums outline-none focus-visible:focus-ring", className)}
      >
        {text}
      </time>
    </IGRPTooltip>
  )
}

export { IGRPTimestamp, type IGRPTimestampProps, formatAbsolute as igrpFormatDateTime }
