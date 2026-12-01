import { describe, expect, it } from "vitest"
import { act, render, screen } from "@testing-library/react"
import { toast } from "sonner"

import { Card, CardTitle } from "../card.js"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../dialog.js"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "../dropdown-menu.js"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../select.js"
import { IGRPToaster } from "../../horizon/toaster.js"

// Canvas «Horizon · Identidades v3», boards «IGRPDashboardPage» and «Superfícies elevadas»:
// cards, menus, dialogs, toasts and the chart legend. jsdom computes no Tailwind, so the look is
// read from the classes.
const SELECTED = [
  "data-[state=checked]:bg-accent",
  "data-[state=checked]:font-semibold",
  "data-[state=checked]:shadow-[inset_2px_0_0_var(--active-bar)]",
]

describe("canvas Identidades v3 · surfaces (area 4)", () => {
  it("Card: 1px --border edge, radius 12, padding 16 18, gap 10, no shadow", () => {
    render(<Card data-testid="card">x</Card>)
    const card = screen.getByTestId("card")
    expect(card).toHaveClass(
      "border",
      "border-border",
      "rounded-surface",
      "py-4",
      "gap-2.5",
      "[--card-spacing:--spacing(4.5)]"
    )
    expect(card.className).not.toMatch(/ring-1|ring-foreground|shadow-xs|(^|\s)rounded-xl(\s|$)/)
  })

  it("CardTitle: 15px bold", () => {
    render(<CardTitle>Sessões por dia</CardTitle>)
    expect(screen.getByText("Sessões por dia")).toHaveClass("text-[15px]", "font-bold")
  })

  it("Dialog: radius 12, padding 18, gap 10; title 17/600; description at line-height 1.5", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Reenviar o convite?</DialogTitle>
          <DialogDescription>O convite anterior deixa de funcionar.</DialogDescription>
        </DialogContent>
      </Dialog>
    )
    expect(screen.getByRole("dialog")).toHaveClass("rounded-surface", "p-[18px]", "gap-2.5")
    expect(screen.getByText("Reenviar o convite?")).toHaveClass("text-[17px]", "font-semibold")
    expect(screen.getByText("O convite anterior deixa de funcionar.")).toHaveClass("leading-normal")
  })

  it("menu: radius 10; items 36 tall, padding 0 10, gap 10; disabled muted; selected radio on accent", () => {
    render(
      <DropdownMenu open>
        <DropdownMenuContent data-testid="menu">
          <DropdownMenuItem>Editar</DropdownMenuItem>
          <DropdownMenuItem disabled>Arquivar</DropdownMenuItem>
          <DropdownMenuRadioGroup value="rh">
            <DropdownMenuRadioItem value="rh">Recursos Humanos</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    )
    expect(screen.getByTestId("menu")).toHaveClass("rounded-inner")
    const edit = screen.getByRole("menuitem", { name: "Editar" })
    expect(edit).toHaveClass("min-h-(--item-h)", "px-2.5", "gap-2.5")
    expect(screen.getByRole("menuitem", { name: "Arquivar" })).toHaveClass("data-disabled:text-muted-foreground")
    expect(screen.getByRole("menuitem", { name: "Arquivar" }).className).not.toMatch(/data-disabled:opacity-50/)
    expect(screen.getByRole("menuitemradio", { name: "Recursos Humanos" })).toHaveClass(...SELECTED)
  })

  it("select item: same size and the same selected state as the menu", () => {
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
    expect(screen.getByRole("option", { name: "Recursos Humanos" })).toHaveClass(
      "min-h-(--item-h)",
      "pl-2.5",
      "gap-2.5",
      ...SELECTED
    )
  })

  it("IGRPToaster: no rich colours; card surface, overlay shadow, padding 12 14, status edge at 35%", async () => {
    render(<IGRPToaster />)
    act(() => {
      toast.success("Convite enviado", { description: "Chega em poucos minutos." })
    })
    const item = (await screen.findByText("Convite enviado")).closest("[data-sonner-toast]")!
    expect(item).toHaveAttribute("data-rich-colors", "false")
    expect(item).toHaveClass("px-3.5!", "py-3!", "shadow-(--shadow-overlay)!")
    expect(item.className).toContain("border-[color-mix(in_oklch,var(--success)_35%,transparent)]!")
    expect(screen.getByText("Convite enviado")).toHaveClass("font-semibold!")
    expect(screen.getByText("Chega em poucos minutos.")).toHaveClass("text-muted-foreground!")
  })
})
