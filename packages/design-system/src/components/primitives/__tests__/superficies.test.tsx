import { readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"

import { Dialog, DialogContent, DialogTitle } from "../dialog.js"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../dropdown-menu.js"

// Canvas «Identidades v3» · Superfícies elevadas. jsdom computes no Tailwind, so the class is what there is to read.
const here = path.dirname(fileURLToPath(import.meta.url))
const css = readFileSync(path.join(here, "../../../tokens.css"), "utf8")
const block = (selector: string) => css.slice(css.indexOf(selector), css.indexOf("}", css.indexOf(selector)))

describe("superfícies elevadas", () => {
  it("--scrim: rgb(15 34 54 / 45%) no claro e rgb(0 0 0 / 60%) no escuro", () => {
    expect(block(":root {")).toMatch(/--scrim:\s*rgb\(15 34 54 \/ 45%\)/)
    expect(block(".dark {")).toMatch(/--scrim:\s*rgb\(0 0 0 \/ 60%\)/)
  })

  it("o fundo por trás do diálogo é o --scrim", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Novo departamento</DialogTitle>
        </DialogContent>
      </Dialog>
    )
    const overlay = document.querySelector("[data-slot=dialog-overlay]")
    expect(overlay).toHaveClass("bg-scrim")
    expect(overlay?.className).not.toMatch(/bg-black/)
  })

  it("o hover de um item de menu é o muted, não a cor de seleção", () => {
    render(
      <DropdownMenu open>
        <DropdownMenuTrigger>Ações</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Editar</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
    const item = screen.getByRole("menuitem", { name: "Editar" })
    expect(item).toHaveClass("focus:bg-muted")
    expect(item.className).not.toMatch(/focus:bg-accent/)
  })
})
