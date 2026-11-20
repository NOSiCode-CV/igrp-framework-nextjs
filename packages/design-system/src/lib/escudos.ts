import { igrpNumberFormat } from "./intl.js"

// U+2212: a real minus sign, the width of a digit, read as "menos".
const MINUS = "\u2212"

/**
 * A whole amount in centavos as it is written in Cabo Verde: a dot between thousands and the cifrão
 * before the centavos, always with two digits (1250050 → 12.500$50; -1250050 → \u221212.500$50).
 * Only for showing: a screen reader reads the cifrão as "dollar", so pair it with an accessible name.
 */
export function igrpFormatEscudos(cents: number): string {
  const whole = Math.round(Math.abs(cents))
  const escudos = igrpNumberFormat("pt-CV", { maximumFractionDigits: 0 }).format(Math.floor(whole / 100))
  return `${cents < 0 && whole !== 0 ? MINUS : ""}${escudos}$${String(whole % 100).padStart(2, "0")}`
}

/**
 * What someone typed into a field of escudos, in centavos: `null` when empty, `undefined` when it is not
 * an amount. Takes "12500", "12500,50", "12500.50", "12.500" and "12.500$50": the cifrão or a comma is the
 * decimal mark, and so is a dot, unless every group after it has three digits.
 */
export function igrpParseEscudos(text: string): number | null | undefined {
  let value = text.replace(/[\s\u00a0\u202f]/g, "")
  if (value === "") return null

  const negative = /^[-\u2212]/.test(value)
  if (negative) value = value.slice(1)

  let whole: string
  let fraction = ""
  const mark = value.search(/[$,]/)
  if (mark !== -1) {
    whole = value.slice(0, mark).replaceAll(".", "")
    fraction = value.slice(mark + 1)
  } else {
    const groups = value.split(".")
    const thousands = groups.length > 1 && groups.slice(1).every((group) => group.length === 3)
    if (!thousands && groups.length > 2) return undefined
    whole = thousands ? groups.join("") : groups[0]!
    if (!thousands && groups.length === 2) fraction = groups[1]!
  }

  if (!/^\d+$/.test(whole) || !/^\d{0,2}$/.test(fraction)) return undefined
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"))
  // "-0" is zero, not negative zero.
  return negative && cents ? -cents : cents
}
