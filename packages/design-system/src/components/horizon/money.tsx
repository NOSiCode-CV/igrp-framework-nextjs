"use client"

import { cn } from "./cn.js"
import { igrpFormatMessage, useIGRPi18n, useIGRPLocale } from "../../i18n/index.js"
import { igrpFormatEscudos } from "../../lib/escudos.js"
import { igrpNumberFormat } from "../../lib/intl.js"

/** Fixed exchange rate of the escudo: 110,265 escudos to the euro. */
const IGRP_CVE_PER_EUR = 110.265

/** An amount in centavos of escudo, in euros at the fixed rate, formatted for `locale` (113,37 €). */
function igrpFormatEuros(cents: number, locale: string) {
  return igrpNumberFormat(locale, { style: "currency", currency: "EUR" }).format(cents / 100 / IGRP_CVE_PER_EUR)
}

/**
 * Props for the IGRPMoney component.
 * @see IGRPMoney
 */
interface IGRPMoneyProps {
  /** The amount in centavos, as a whole number (1250050 is 12.500$50). */
  cents: number
  /** `lg` for a large figure: 32 px, and 24 px below 768 px. Default `md` (the surrounding text size). */
  size?: "md" | "lg"
  /** Also show the amount in euros, at the fixed rate, for information. */
  showEuro?: boolean
  /** Additional CSS classes. */
  className?: string
}

/**
 * An amount in escudos as it is written in Cabo Verde (12.500$50), on one line, with tabular figures.
 * A screen reader hears "12.500,50 escudos" instead of the cifrão, which it would read as "dollar".
 */
function IGRPMoney({ cents, size = "md", showEuro = false, className }: IGRPMoneyProps) {
  const i18n = useIGRPi18n()
  const locale = useIGRPLocale()
  const spoken = igrpNumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(cents / 100)
  const euros = igrpFormatEuros(cents, locale)

  return (
    <span className={cn("inline-flex items-baseline gap-2 whitespace-nowrap", className)}>
      <span className={cn("tabular-nums", size === "lg" && "text-2xl leading-tight font-semibold md:text-[2rem]")}>
        <span aria-hidden="true">{igrpFormatEscudos(cents)}</span>
        <span className="sr-only">{igrpFormatMessage(i18n.money.accessible, { amount: spoken })}</span>
      </span>
      {showEuro && (
        <span className={cn("text-sm text-muted-foreground tabular-nums")}>
          {igrpFormatMessage(i18n.money.euros, { amount: euros })}
        </span>
      )}
    </span>
  )
}

export { IGRPMoney, IGRP_CVE_PER_EUR, igrpFormatEuros, type IGRPMoneyProps }
