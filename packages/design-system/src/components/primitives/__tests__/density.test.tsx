import { createRef } from "react"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"

import { Button } from "../button.js"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../dropdown-menu.js"
import { Input } from "../input.js"
import { InputGroup, InputGroupInput } from "../input-group.js"
import { NativeSelect } from "../native-select.js"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../select.js"
import { Toggle } from "../toggle.js"
import { Command, CommandItem, CommandList } from "../command.js"
import { Table, TableBody, TableHead, TableHeader, TableRow } from "../table.js"
import { IGRPDataTable } from "../../horizon/data-table/index.js"
import { IGRPForm, type IGRPFormHandle } from "../../horizon/form/index.js"
import { z } from "zod"

// Canvas «Densidade» (R35): data-density="compact|normal|comfortable" on a screen container,
// normal by default, always comfortable below 768 px. Values in px, written in rem (16 px = 1rem).
const tokens = readFileSync(join(__dirname, "..", "..", "..", "tokens.css"), "utf8")
const block = (selector: string) => {
  const start = tokens.indexOf(selector)
  return start === -1 ? "" : tokens.slice(start, tokens.indexOf("}", start))
}
const rem = (px: number) => `${px / 16}rem`

const DENSITY = {
  "control-h": [32, 36, 44],
  "control-px": [12, 16, 24],
  "icon-btn": [32, 36, 44],
  "item-h": [32, 36, 44],
  "th-h": [32, 40, 44],
  "row-h": [36, 52, 52],
  "option-h": [32, 32, 44],
  "field-gap": [12, 16, 24],
} as const

describe("density tokens in tokens.css", () => {
  const blocks = {
    normal: block(':root,\n[data-density="normal"] {'),
    compact: block('[data-density="compact"] {'),
    comfortable: block('[data-density="comfortable"] {'),
    // The one place for the 768 px rule: every screen, whatever it chose, is comfortable.
    "below 768 px": block("@media (width < 48rem) {\n  :root,\n  [data-density] {"),
  }

  it("declares every block", () => {
    for (const body of Object.values(blocks)) expect(body).not.toBe("")
  })

  it.each(Object.entries(DENSITY))("--%s is compact / normal / comfortable", (name, [compact, normal, comfortable]) => {
    expect(blocks.compact).toContain(`--${name}: ${rem(compact)};`)
    expect(blocks.normal).toContain(`--${name}: ${rem(normal)};`)
    expect(blocks.comfortable).toContain(`--${name}: ${rem(comfortable)};`)
    expect(blocks["below 768 px"]).toContain(`--${name}: ${rem(comfortable)};`)
  })

  it("the below-768 px block comes after the density blocks, so it wins", () => {
    expect(tokens.indexOf("@media (width < 48rem)")).toBeGreaterThan(tokens.indexOf('[data-density="comfortable"] {'))
  })
})

const classes = (el: Element) => el.className.split(/\s+/)

describe("components read the density tokens", () => {
  it("Button default and icon", () => {
    render(
      <>
        <Button>Guardar</Button>
        <Button size="icon" aria-label="Fechar" />
      </>
    )
    expect(classes(screen.getByRole("button", { name: "Guardar" }))).toEqual(
      expect.arrayContaining(["min-h-(--control-h)", "px-(--control-px)"])
    )
    expect(classes(screen.getByRole("button", { name: "Fechar" }))).toContain("size-(--icon-btn)")
  })

  it("fields and triggers", () => {
    render(
      <>
        <Input aria-label="Nome" />
        <InputGroup data-testid="group">
          <InputGroupInput aria-label="Pesquisa" />
        </InputGroup>
        <NativeSelect aria-label="Estado" />
        <Select>
          <SelectTrigger aria-label="Departamento">
            <SelectValue />
          </SelectTrigger>
        </Select>
        <Toggle aria-label="Negrito" />
      </>
    )
    expect(classes(screen.getByRole("textbox", { name: "Nome" }))).toContain("h-(--control-h)")
    expect(classes(screen.getByTestId("group"))).toContain("h-(--control-h)")
    expect(classes(screen.getByRole("combobox", { name: "Estado" }))).toContain("h-(--control-h)")
    expect(classes(screen.getByRole("combobox", { name: "Departamento" }))).toContain(
      "data-[size=default]:h-(--control-h)"
    )
    expect(classes(screen.getByRole("button", { name: "Negrito" }))).toContain("h-(--control-h)")
  })

  it("menu and select items", () => {
    render(
      <>
        <DropdownMenu open>
          <DropdownMenuTrigger>Mais</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Editar</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </>
    )
    expect(classes(screen.getByRole("menuitem", { name: "Editar" }))).toContain("min-h-(--item-h)")
  })

  it("select item", () => {
    render(
      <Select open value="rh">
        <SelectTrigger aria-label="Departamento">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="rh">Recursos Humanos</SelectItem>
        </SelectContent>
      </Select>
    )
    expect(classes(screen.getByRole("option", { name: "Recursos Humanos" }))).toContain("min-h-(--item-h)")
  })

  it("the gap between form fields", () => {
    const schema = z.object({})
    const { container } = render(
      <IGRPForm schema={schema} formRef={createRef<IGRPFormHandle<typeof schema>>()} onSubmit={() => {}}>
        <span>campo</span>
      </IGRPForm>
    )
    expect(container.querySelector(".gap-\\(--field-gap\\)")).not.toBeNull()
  })
})

// The sizes in use before density are the normal column: table header 40, rows 52, list options 32.
describe("tables and list options read the density tokens", () => {
  it("Table header cell", () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody />
      </Table>
    )
    expect(classes(screen.getByRole("columnheader", { name: "Nome" }))).toContain("h-(--th-h)")
  })

  it("IGRPDataTable header and rows", () => {
    render(<IGRPDataTable data={[{ nome: "Maria" }]} columns={[{ accessorKey: "nome", header: "Nome" }]} />)
    expect(classes(screen.getByRole("columnheader", { name: /Nome/ }))).toContain("h-(--th-h)")
    expect(classes(screen.getByRole("cell", { name: "Maria" }))).toContain("h-(--row-h)")
  })

  it("combobox list option", () => {
    render(
      <Command>
        <CommandList>
          <CommandItem>Praia</CommandItem>
        </CommandList>
      </Command>
    )
    expect(classes(screen.getByRole("option", { name: "Praia" }))).toContain("min-h-(--option-h)")
  })
})
