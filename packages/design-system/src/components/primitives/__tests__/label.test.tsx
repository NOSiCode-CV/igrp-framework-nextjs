import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"

import { Field, FieldLabel } from "../field.js"
import { Label } from "../label.js"

describe("Label", () => {
  it("is 13 px, weight 500, as in the canvas", () => {
    render(<Label>Nome</Label>)
    expect(screen.getByText("Nome")).toHaveClass("text-[13px]", "font-medium")
  })

  // R01: a disabled label is --muted-foreground at full strength, never faded text.
  it("marks a disabled label with --muted-foreground, never opacity", () => {
    render(
      <>
        <Label>Nome</Label>
        <Field data-disabled="true">
          <FieldLabel>Morada</FieldLabel>
        </Field>
      </>
    )
    for (const text of ["Nome", "Morada"]) {
      const label = screen.getByText(text)
      expect(label.className).not.toMatch(/opacity-/)
      expect(label.className).toMatch(/disabled[^ ]*:text-muted-foreground/)
    }
  })
})
