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

  it("o item realçado tem a barra e o tint de seleção (quadro «Item atual e realçado», registo 63)", () => {
    render(
      <DropdownMenu open>
        <DropdownMenuTrigger>Ações</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Editar</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
    const item = screen.getByRole("menuitem", { name: "Editar" })
    expect(item).toHaveClass("focus:bg-accent", "focus:before:bg-active-bar")
    expect(item.className).not.toMatch(/focus:bg-muted/)
  })
})

describe("superfícies elevadas · anel, borda e hovers", () => {
  // Sources, not the DOM: the content of several overlays only mounts when open, and the rule is the class itself.
  const src = (f: string) => readFileSync(path.join(here, "..", f), "utf8")

  it.each(["popover.tsx", "dropdown-menu.tsx", "context-menu.tsx", "menubar.tsx", "select.tsx", "hover-card.tsx"])(
    "%s: menus e popovers com a borda --border e a sombra --shadow-overlay (anel de 12 % no escuro)",
    (f) => {
      expect(src(f)).toContain("border border-border")
      expect(src(f)).toContain("shadow-(--shadow-overlay)")
      expect(src(f)).not.toMatch(/ring-foreground\/10/)
    }
  )

  it.each(["dialog.tsx", "alert-dialog.tsx"])("%s: o diálogo usa --shadow-overlay", (f) => {
    expect(src(f)).toContain("shadow-(--shadow-overlay)")
    expect(src(f)).not.toMatch(/ring-foreground\/10/)
  })

  it.each([["../horizon/input/number.tsx"], ["../horizon/input/phone.tsx"], ["../horizon/tabs.tsx"], ["badge.tsx"]])(
    "%s: o hover é o muted, não a cor de seleção",
    (f) => {
      expect(src(f)).not.toMatch(/hover:bg-accent/)
    }
  )
})
