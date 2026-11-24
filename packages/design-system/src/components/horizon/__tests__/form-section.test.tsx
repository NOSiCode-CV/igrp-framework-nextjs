import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { IGRPFormSection } from "../form-section.js"

describe("IGRPFormSection", () => {
  it("is a section named by its title", () => {
    render(
      <IGRPFormSection title="Identificação">
        <input aria-label="Nome" />
      </IGRPFormSection>
    )
    expect(screen.getByRole("region", { name: "Identificação" })).toContainElement(screen.getByLabelText("Nome"))
  })

  it("counts its errors in the title", () => {
    const { rerender } = render(<IGRPFormSection title="Contacto" errorCount={1} />)
    expect(screen.getByRole("heading")).toHaveTextContent("Contacto 1 erro")
    rerender(<IGRPFormSection title="Contacto" errorCount={3} />)
    expect(screen.getByRole("heading")).toHaveTextContent("Contacto 3 erros")
    rerender(<IGRPFormSection title="Contacto" errorCount={0} />)
    expect(screen.getByRole("heading")).toHaveTextContent(/^Contacto$/)
  })
})
