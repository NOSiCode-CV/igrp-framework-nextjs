import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"

import { Button } from "../button.js"
import { Checkbox } from "../checkbox.js"
import { Input } from "../input.js"
import { InputGroup, InputGroupAddon, InputGroupInput } from "../input-group.js"
import { Select, SelectTrigger, SelectValue } from "../select.js"
import { IGRPLink } from "../../horizon/typography/link.js"
import { IGRPInputText } from "../../horizon/input/text.js"

// Canvas «Horizon · Identidades v3», boards «Anel de foco» and «IGRPListPage»: controls are 6px
// boxes on the card colour, edged in --input, with no shadow. jsdom computes no Tailwind, so the
// look is read from the classes.
const DARK_TINT = /dark:bg-input\/30|dark:hover:bg-input\/50/
const HALO = /ring-destructive\/|aria-invalid:ring-3/

describe("canvas Identidades v3 · controls (area 1)", () => {
  it("Button: radius 6, padding 0 16, gap 8 at the default size", () => {
    render(<Button>Guardar</Button>)
    const button = screen.getByRole("button", { name: "Guardar" })
    expect(button).toHaveClass("rounded-control", "px-(--control-px)", "gap-2")
    expect(button.className).not.toMatch(/\brounded-md\b|has-data-\[icon=inline-(start|end)\]:p[lr]-2\b/)
  })

  it("outline button («sec»): transparent background and --input edge in both themes, no shadow", () => {
    render(<Button variant="outline">Cancelar</Button>)
    const button = screen.getByRole("button", { name: "Cancelar" })
    expect(button).toHaveClass("bg-transparent", "border-input")
    expect(button.className).not.toMatch(DARK_TINT)
    expect(button.className).not.toMatch(/\bshadow-xs\b|border-border/)
  })

  it("link button and IGRPLink draw the focus ring with a 3px radius", () => {
    render(
      <>
        <Button variant="link">Ver mais</Button>
        <IGRPLink href="/auditoria" showIcon={false}>
          Ver auditoria
        </IGRPLink>
      </>
    )
    expect(screen.getByRole("button", { name: "Ver mais" })).toHaveClass("rounded-[3px]")
    expect(screen.getByRole("link", { name: "Ver auditoria" })).toHaveClass("rounded-[3px]")
  })

  it("Input: radius 6, card background, no shadow", () => {
    render(<Input aria-label="Nome" />)
    const input = screen.getByRole("textbox", { name: "Nome" })
    expect(input).toHaveClass("rounded-control", "bg-card")
    expect(input.className).not.toMatch(DARK_TINT)
    expect(input.className).not.toMatch(/(^|\s)(shadow-xs|bg-transparent)(\s|$)/)
  })

  it("InputGroup: radius 6, card background, icon 12px in with 8px to the text, no halo", () => {
    render(
      <InputGroup data-testid="group">
        <InputGroupAddon>lupa</InputGroupAddon>
        <InputGroupInput aria-label="Pesquisar" aria-invalid />
      </InputGroup>
    )
    const group = screen.getByTestId("group")
    expect(group).toHaveClass("rounded-control", "bg-card", "has-[>[data-align=inline-start]]:[&>input]:pl-2")
    expect(group.className).not.toMatch(HALO)
    expect(group.className).not.toMatch(DARK_TINT)
    expect(screen.getByText("lupa")).toHaveClass("pl-3")
  })

  it("SelectTrigger: padding 0 12, radius 6, card background, no halo", () => {
    render(
      <Select>
        <SelectTrigger aria-label="Departamento" aria-invalid>
          <SelectValue placeholder="Todos" />
        </SelectTrigger>
      </Select>
    )
    const trigger = screen.getByRole("combobox", { name: "Departamento" })
    expect(trigger).toHaveClass("rounded-control", "bg-card", "px-3")
    expect(trigger.className).not.toMatch(HALO)
    expect(trigger.className).not.toMatch(DARK_TINT)
    expect(trigger.className).not.toMatch(/\bshadow-xs\b/)
  })

  it("Checkbox: card background when unchecked and a 3px check mark", () => {
    render(<Checkbox aria-label="Aceito" defaultChecked />)
    const box = screen.getByRole("checkbox", { name: "Aceito" })
    expect(box).toHaveClass("bg-card")
    expect(box.className).not.toMatch(DARK_TINT)
    expect(box.className).not.toMatch(/\bshadow-xs\b/)
    expect(box.querySelector("svg")).toHaveAttribute("stroke-width", "3")
  })

  it("IGRPInputText: no page-colour background and a muted leading icon", () => {
    render(<IGRPInputText name="pesquisa" label="Pesquisa" showIcon iconName="Search" />)
    const input = screen.getByRole("textbox", { name: "Pesquisa" })
    expect(input.className).not.toMatch(/\bbg-background\b/)
    expect(input.parentElement?.querySelector("svg")?.parentElement).toHaveClass("text-muted-foreground")
  })
})
