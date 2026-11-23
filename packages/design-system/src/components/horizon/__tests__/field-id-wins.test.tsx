/**
 * A1: an explicit `id` is the element id; `name` stays the field name.
 * Before, `name ?? id` made `name` the element id, so `#<id>` found nothing.
 */
import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"

import { IGRPInputText } from "../input/text.js"
import { IGRPSelect } from "../input/select.js"
import { IGRPTextarea } from "../input/textarea.js"

function expectWiredTo(control: HTMLElement, id: string) {
  expect(control).toHaveAttribute("id", id)
  expect(document.querySelector(`label[for="${id}"]`)).not.toBeNull()
  const describedBy = control.getAttribute("aria-describedby")
  expect(describedBy).toBeTruthy()
  for (const ref of describedBy!.split(" ")) {
    expect(document.getElementById(ref), `#${ref}`).not.toBeNull()
  }
}

describe("explicit id wins over name", () => {
  it("IGRPInputText", () => {
    render(<IGRPInputText id="a" name="b" label="Nome" helperText="Ajuda" />)
    const input = screen.getByRole("textbox", { name: "Nome" })
    expect(input).toHaveAttribute("name", "b")
    expectWiredTo(input, "a")
  })

  it("IGRPInputText with an error", () => {
    render(<IGRPInputText id="a" name="b" label="Nome" error="Erro" />)
    expectWiredTo(screen.getByRole("textbox", { name: "Nome" }), "a")
  })

  it("IGRPTextarea", () => {
    render(<IGRPTextarea id="a" name="b" label="Notas" helperText="Ajuda" />)
    const textarea = screen.getByRole("textbox", { name: "Notas" })
    expect(textarea).toHaveAttribute("name", "b")
    expectWiredTo(textarea, "a")
  })

  it("IGRPSelect", () => {
    render(
      <IGRPSelect id="a" name="b" label="Cidade" helperText="Ajuda" options={[{ label: "Praia", value: "praia" }]} />
    )
    expectWiredTo(screen.getByRole("combobox"), "a")
  })
})
