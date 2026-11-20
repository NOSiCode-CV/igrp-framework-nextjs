import { describe, expect, it } from "vitest"

import { igrpFormatEscudos, igrpParseEscudos } from "./escudos.js"

describe("igrpFormatEscudos", () => {
  it("põe o cifrão antes dos centavos e ponto nos milhares", () => {
    expect(igrpFormatEscudos(1250050)).toBe("12.500$50")
    expect(igrpFormatEscudos(125000000)).toBe("1.250.000$00")
    expect(igrpFormatEscudos(5)).toBe("0$05")
  })

  it("escreve os negativos com o sinal de menos", () => {
    expect(igrpFormatEscudos(-1250050)).toBe("−12.500$50")
  })
})

describe("igrpParseEscudos", () => {
  it.each([
    ["12500", 1250000],
    ["12500,5", 1250050],
    ["12500.50", 1250050],
    ["12.500$50", 1250050],
    ["12.500", 1250000],
    ["1.250.000,00", 125000000],
    ["-12500,50", -1250050],
    ["−12.500$50", -1250050],
    [" 12 500 ", 1250000],
  ])("lê %s como %i centavos", (text, cents) => {
    expect(igrpParseEscudos(text)).toBe(cents)
  })

  it("lê «-0» como zero e não como zero negativo", () => {
    expect(Object.is(igrpParseEscudos("-0"), 0)).toBe(true)
  })

  it("devolve null para vazio e undefined para o que não é um montante", () => {
    expect(igrpParseEscudos("")).toBeNull()
    expect(igrpParseEscudos("abc")).toBeUndefined()
    expect(igrpParseEscudos("12,505")).toBeUndefined()
  })
})
