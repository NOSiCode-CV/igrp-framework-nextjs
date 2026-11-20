// Constructing an `Intl` formatter costs far more than formatting with one, and
// cells, chart ticks and labels format on every render. Formatters are immutable,
// so one per (locale, options) pair is shared module-wide.
const cache = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat>()

function cached<T extends Intl.NumberFormat | Intl.DateTimeFormat>(
  kind: string,
  locale: string,
  options: object | undefined,
  create: () => T
): T {
  const key = `${kind}|${locale}|${JSON.stringify(options ?? {})}`
  let formatter = cache.get(key) as T | undefined
  if (!formatter) {
    formatter = create()
    cache.set(key, formatter)
  }
  return formatter
}

/**
 * Portuguese as written in Cabo Verde: a dot between thousands, from 1.284 up (DS v3, R45).
 * `Intl` writes pt-PT and pt-CV with a space and leaves four-digit numbers ungrouped.
 */
class IGRPDotGroupedNumberFormat extends Intl.NumberFormat {
  constructor(locale: string, options?: Intl.NumberFormatOptions) {
    super(locale, { useGrouping: "always", ...options })
  }

  override formatToParts(value: number | bigint): Intl.NumberFormatPart[] {
    return super.formatToParts(value).map((part) => (part.type === "group" ? { ...part, value: "." } : part))
  }

  // `Intl.NumberFormat#format` is a getter returning a bound function, so it is shadowed by another getter.
  // @ts-expect-error -- ECMA-402 defines `format` as a getter; lib.d.ts declares it as a method.
  override get format(): (value: number | bigint) => string {
    return (value) =>
      this.formatToParts(value)
        .map((part) => part.value)
        .join("")
  }
}

/**
 * @internal Shared `Intl.NumberFormat` for `locale` + `options`, and the one number formatter of the
 * package: in Portuguese it separates thousands with a dot (1.284), unless `useGrouping` is false.
 * NIF and phone numbers are not numbers and never go through it.
 */
export function igrpNumberFormat(locale: string, options?: Intl.NumberFormatOptions): Intl.NumberFormat {
  return cached("n", locale, options, () =>
    /^pt\b/i.test(locale) ? new IGRPDotGroupedNumberFormat(locale, options) : new Intl.NumberFormat(locale, options)
  )
}

/** @internal Shared `Intl.DateTimeFormat` for `locale` + `options`. */
export function igrpDateTimeFormat(locale: string, options?: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  return cached("d", locale, options, () => new Intl.DateTimeFormat(locale, options))
}
