import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPDateTimeInput } from "../input/date-time.js"

describe("IGRPDateTimeInput: placeholder do catálogo (B8)", () => {
  it("o placeholder vem de dateTime.placeholder, sem «dd-MM-yyyy»", () => {
    render(<IGRPDateTimeInput name="quando" label="Quando" />)
    const input = screen.getByRole("textbox", { name: "Quando" })
    expect(input).toHaveAttribute("placeholder", "dd/mm/aaaa, hh:mm")
    expect(document.body.innerHTML).not.toMatch(/dd-MM-yyyy|Digite/)
  })

  it("um placeholder da app continua a ganhar", () => {
    render(<IGRPDateTimeInput name="quando" label="Quando" placeholder="Data e hora" />)
    expect(screen.getByRole("textbox")).toHaveAttribute("placeholder", "Data e hora")
  })

  it("a máscara e o valor não mudam", async () => {
    render(<IGRPDateTimeInput name="quando" label="Quando" />)
    await userEvent.type(screen.getByRole("textbox"), "231120261042")
    expect(screen.getByRole("textbox")).toHaveValue("23/11/2026, 10:42")
  })
})
