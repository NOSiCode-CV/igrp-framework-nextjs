import { describe, expect, it } from "vitest"

import { igrpDateTimeFormat, igrpNumberFormat } from "./intl.js"

describe("Intl formatter cache", () => {
  it("returns the same formatter for the same locale and options", () => {
    expect(igrpNumberFormat("pt-PT", { maximumFractionDigits: 2 })).toBe(
      igrpNumberFormat("pt-PT", { maximumFractionDigits: 2 })
    )
    expect(igrpDateTimeFormat("pt-PT", { timeZone: "UTC" })).toBe(igrpDateTimeFormat("pt-PT", { timeZone: "UTC" }))
  })

  it("keys on locale, options and formatter kind", () => {
    const base = igrpNumberFormat("pt-PT", { maximumFractionDigits: 2 })
    expect(igrpNumberFormat("en-US", { maximumFractionDigits: 2 })).not.toBe(base)
    expect(igrpNumberFormat("pt-PT", { maximumFractionDigits: 1 })).not.toBe(base)
    expect(igrpNumberFormat("pt-PT")).not.toBe(igrpDateTimeFormat("pt-PT"))
    expect(igrpNumberFormat("en-US", { style: "currency", currency: "EUR" }).format(1.5)).toBe("€1.50")
  })
})

describe("igrpNumberFormat: ponto nos milhares (DS v3, R45)", () => {
  it("separa os milhares com ponto em português, também com 4 algarismos", () => {
    expect(igrpNumberFormat("pt-PT").format(1284)).toBe("1.284")
    expect(igrpNumberFormat("pt-CV").format(1234567.5)).toBe("1.234.567,5")
    expect(
      igrpNumberFormat("pt-PT")
        .formatToParts(1284)
        .find((part) => part.type === "group")?.value
    ).toBe(".")
  })

  it("respeita useGrouping: false e as outras línguas", () => {
    expect(igrpNumberFormat("pt-PT", { useGrouping: false }).format(1284)).toBe("1284")
    expect(igrpNumberFormat("en-US").format(1284)).toBe("1,284")
  })
})
