import { describe, expect, it } from "vitest"

import { igrpFormatMessage } from "./context.js"

// Ticket 09: counts in messages use the package's number format (1.284), when the caller passes the locale.
describe("igrpFormatMessage", () => {
  it("leaves numbers as they are without a locale (references, codes)", () => {
    expect(igrpFormatMessage("Ref. {ref}", { ref: 104523 })).toBe("Ref. 104523")
  })

  it("groups thousands with a dot in Portuguese when given the locale", () => {
    expect(igrpFormatMessage("Selecionar todos os {total}", { total: 1250 }, "pt-PT")).toBe("Selecionar todos os 1.250")
    expect(igrpFormatMessage("{count} de {total}", { count: 3, total: 12500 }, "pt-PT")).toBe("3 de 12.500")
  })

  it("does not touch string values", () => {
    expect(igrpFormatMessage("{name}: {count}", { name: "2026", count: 1000 }, "pt-PT")).toBe("2026: 1.000")
  })
})
