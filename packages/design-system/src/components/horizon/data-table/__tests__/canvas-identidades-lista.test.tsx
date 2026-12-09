import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"

import { IGRPDataTable } from "../index.js"
import { createIGRPColumnHelper } from "../column-helper.js"
import { IGRPDataTableCellLink } from "../cell.js"
import { IGRPBadge } from "../../badge.js"

// Canvas «Horizon · Identidades v3», board «IGRPListPage»: the data table, its status badges and
// its pagination. jsdom computes no Tailwind, so the look is read from the classes.
type Row = { id: string; name: string }
const col = createIGRPColumnHelper<Row>()
const rows = (n: number): Row[] => Array.from({ length: n }, (_, i) => ({ id: String(i), name: `Pessoa ${i + 1}` }))
const columns = [
  col.accessor("name", {
    header: "Nome",
    cell: (info) => <IGRPDataTableCellLink href="/u">{String(info.getValue())}</IGRPDataTableCellLink>,
  }),
]
const threeActions = [
  // `type: "button"` is not an action type; links give the same three menu items.
  { type: "link" as const, label: "Ver", href: () => "#ver" },
  { type: "link" as const, label: "Editar", href: () => "#editar" },
  { type: "link" as const, label: "Arquivar", href: () => "#arquivar" },
]

describe("canvas Identidades v3 · list (area 3)", () => {
  it("table box: radius 10 on the card colour", () => {
    const { container } = render(<IGRPDataTable columns={columns} data={rows(1)} />)
    const box = container.querySelector("table")!.parentElement!.parentElement!
    expect(box.className).toMatch(/rounded-inner/)
    expect(box).toHaveClass("bg-card")
  })

  it("header cell: 40px, padding 14, 13px/600 in muted-fg", () => {
    render(<IGRPDataTable columns={columns} data={rows(1)} />)
    expect(screen.getByRole("columnheader", { name: "Nome" })).toHaveClass(
      "h-(--th-h)", // 40 px in the normal density
      "px-3.5",
      "text-[13px]",
      "font-semibold",
      "text-muted-foreground"
    )
  })

  it("body cell: 52px tall, padding 0 12", () => {
    render(<IGRPDataTable columns={columns} data={rows(1)} />)
    const td = screen.getByText("Pessoa 1").closest("td")!
    expect(td).toHaveClass(
      "h-(--row-h)", // 52 px in the normal density
      "px-3",
      "py-0"
    )
    expect(td.className).not.toMatch(/(^|\s)p-3(\s|$)/)
  })

  it("name link: fg at 500, underlined in --input, no arrow", () => {
    render(<IGRPDataTable columns={columns} data={rows(1)} />)
    const link = screen.getByRole("link", { name: "Pessoa 1" })
    expect(link).toHaveClass("text-foreground", "font-medium", "decoration-input!")
    expect(link.querySelector("svg")).toBeNull()
  })

  it("row actions trigger is muted", () => {
    render(<IGRPDataTable columns={columns} data={rows(1)} actions={threeActions} />)
    const trigger = screen.getAllByRole("button").find((b) => b.getAttribute("aria-haspopup") === "menu")!
    expect(trigger).toHaveClass("text-muted-foreground")
  })

  it("soft status badge: padding 0 8, 12/500 (board «Badge e tag»), 10% tint on the card (decision of 01/12/2026), no edge", () => {
    render(
      <>
        <IGRPBadge variant="soft" color="success" dot>
          Ativo
        </IGRPBadge>
        <IGRPBadge variant="soft" color="secondary" dot>
          Inativo
        </IGRPBadge>
      </>
    )
    const badgeOf = (text: string) => {
      let el: HTMLElement | null = screen.getByText(text)
      while (el && !el.className.includes("rounded-pill")) el = el.parentElement
      return el!
    }
    expect(badgeOf("Ativo")).toHaveClass("px-2", "font-medium", "border-transparent")
    expect(badgeOf("Ativo").className).toContain("bg-[color-mix(in_oklch,var(--success)_10%,var(--card))]")
    expect(badgeOf("Inativo").className).toContain("bg-[color-mix(in_oklch,var(--muted-foreground)_10%,var(--card))]")
    expect(badgeOf("Inativo").className).not.toMatch(/border-border|(^|\s)bg-muted(\s|$)/)
  })

  it("numeric pagination: «1–50 de 120» on the left, text prev/next, 30px pages, current edged in --input", () => {
    render(<IGRPDataTable columns={columns} data={rows(120)} showPagination pagination={{ type: "numeric" }} />)
    expect(screen.getByText("1–50 de 120")).toHaveClass("text-[13px]", "text-muted-foreground")
    expect(screen.getByRole("button", { name: /Anterior/ })).toHaveClass("h-[30px]", "px-2")
    expect(screen.getByRole("button", { name: /Seguinte/ })).toHaveClass("h-[30px]", "px-2")
    const current = screen.getByRole("button", { current: "page" })
    expect(current).toHaveClass("size-[30px]", "border-input", "font-bold", "bg-transparent")
    const other = screen.getByRole("button", { name: /2$/ })
    expect(other).toHaveClass("size-[30px]")
  })
})
