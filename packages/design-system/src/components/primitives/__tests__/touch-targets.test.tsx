import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"

import { Button } from "../button.js"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "../input-group.js"
import { NativeSelect } from "../native-select.js"
import { Select, SelectTrigger, SelectValue } from "../select.js"
import { Toggle } from "../toggle.js"
import { IGRPInputColor } from "../../horizon/input/color.js"
import { IGRPTagInput } from "../../horizon/input/tag-input.js"

// Canvas «Densidade» and «Alvos de toque»: below 768 px every control (button, field, trigger) is
// 44 px, the comfortable density, whatever the screen chose. The default sizes get it from the
// density tokens (tokens.css, density.test.tsx); the fixed sizes keep a max-md class. jsdom applies
// no CSS, so this checks the classes; the sizes themselves were measured in Storybook at 375 px.
const classes = (el: Element) => el.className.split(/\s+/)

describe("controls are 44 px below md", () => {
  // Text sizes are a min-height (WCAG 1.4.12, canvas «Botão»); lg is 44 px at every width.
  it.each([
    ["xs", "max-md:h-11"],
    ["sm", "max-md:min-h-11"],
    ["lg", "min-h-11"],
  ] as const)("Button size=%s", (size, cls) => {
    render(<Button size={size}>Guardar</Button>)
    expect(classes(screen.getByRole("button"))).toContain(cls)
  })

  it.each(["icon-xs", "icon-sm", "icon-lg"] as const)("Button size=%s", (size) => {
    render(<Button size={size} aria-label="Fechar" />)
    expect(classes(screen.getByRole("button"))).toContain("max-md:size-11")
  })

  it("a link button stays inline", () => {
    render(<Button variant="link">Ver mais</Button>)
    expect(classes(screen.getByRole("button"))).not.toContain("max-md:min-h-11")
  })

  it("the sm field sizes and buttons inside a field", () => {
    const { container } = render(
      <>
        <InputGroup>
          <InputGroupInput aria-label="Pesquisa" />
          <InputGroupButton aria-label="Limpar" size="icon-xs" />
        </InputGroup>
        <NativeSelect aria-label="Estado" size="sm" />
        <Select>
          <SelectTrigger aria-label="Departamento" size="sm">
            <SelectValue />
          </SelectTrigger>
        </Select>
        <Toggle aria-label="Negrito" size="sm" />
      </>
    )
    // A data-[size] class outranks a plain max-md one, so the sm size needs its own max-md:data-[size].
    expect(classes(screen.getByRole("combobox", { name: "Estado" }))).toContain("max-md:data-[size=sm]:h-11")
    expect(classes(screen.getByRole("combobox", { name: "Departamento" }))).toContain("max-md:data-[size=sm]:h-11")
    expect(classes(screen.getByRole("button", { name: "Negrito" }))).toContain("max-md:h-11")
    // A button inside a field keeps its size: the field is the target.
    expect(classes(screen.getByRole("button", { name: "Limpar" }))).toContain("max-md:size-6")
    expect(container).toBeTruthy()
  })

  // Seen in Storybook at 375 px: an IGRPButton inside the search and lookup fields grew to 44 px in a
  // 44 px field, over its border.
  it("buttons inside an input group addon drop back to 32 px", () => {
    render(
      <InputGroup>
        <InputGroupInput aria-label="Pesquisa" />
        <InputGroupAddon align="inline-end" data-testid="addon">
          <Button size="icon-xs" aria-label="Pesquisar" />
        </InputGroupAddon>
      </InputGroup>
    )
    expect(classes(screen.getByTestId("addon"))).toContain("max-md:[&_[data-slot=button][data-size^=icon]]:size-8")
  })

  // Seen in Storybook at 375 px: the colour swatch (34 px) and the tag field box (36 px) stayed small.
  it("the colour swatch and the tag field box", () => {
    const { container } = render(
      <>
        <IGRPInputColor label="Cor" defaultValue="#0b3d91" />
        <IGRPTagInput label="Âmbitos" value={[]} onValueChange={() => {}} />
      </>
    )
    const swatch = container.querySelector('input[type="color"]')!.parentElement!
    expect(classes(swatch)).toContain("size-(--control-h)")
    const box = screen.getByRole("textbox", { name: "Âmbitos" }).parentElement!
    expect(classes(box)).toContain("min-h-(--control-h)")
  })
})
