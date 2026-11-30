import { describe, expect, it } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPInputNumber } from "../input/number.js"
import { IGRPCurrencyField } from "../input/currency.js"
import { IGRPDateField } from "../input/date-field.js"
import { IGRPPhoneField } from "../input/phone-field.js"

// Canvas «Escudos e datas» and «Morada e telefone»: what the user types as a number is in Atkinson Hyperlegible Mono.
const isMono = (el: Element) => expect(el.className.split(" ")).toContain("font-mono")

describe("campos de números em Mono, como no canvas", () => {
  it("número", () => {
    render(<IGRPInputNumber name="qty" label="Quantidade" />)
    isMono(screen.getByRole("spinbutton", { name: "Quantidade" }))
  })

  it("montante em escudos", () => {
    render(<IGRPCurrencyField name="valor" label="Valor" />)
    isMono(screen.getByRole("textbox", { name: "Valor em escudos" }))
  })

  it("data", () => {
    render(<IGRPDateField name="nascimento" label="Data de nascimento" />)
    isMono(screen.getByRole("textbox", { name: "Data de nascimento" }))
  })

  it("telefone: o número, o indicativo no seletor e os indicativos da lista", async () => {
    render(<IGRPPhoneField name="tel" label="Telemóvel" defaultCountry="CV" />)
    isMono(screen.getByRole("textbox", { name: "Telemóvel" }))
    const country = screen.getByRole("combobox", { name: /^Indicativo:/ })
    isMono(screen.getByText("+238", { selector: "span" }))
    await userEvent.click(country)
    isMono(within(screen.getByRole("option", { name: /Portugal/ })).getByText("+351"))
  })
})
