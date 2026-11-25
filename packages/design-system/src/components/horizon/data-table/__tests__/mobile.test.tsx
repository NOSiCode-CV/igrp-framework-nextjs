import { fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { renderToString } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"
import type { ColumnDef } from "@tanstack/react-table"

import { IGRPDataTable } from "../index.js"
import { IGRPDataTableCellCheckbox } from "../cell.js"

// Canvas «IGRPDataTable em modo mobile».
type Client = { id: string; name: string; type: string; secret: string; status: string }
const data: Client[] = [
  { id: "c1", name: "Portal do Cidadão", type: "Confidencial", secret: "Expira em 5 dias", status: "Ativo" },
]
const columns: ColumnDef<Client>[] = [
  { id: "select", header: "", cell: ({ row }) => <IGRPDataTableCellCheckbox row={row} /> },
  { accessorKey: "name", header: "Cliente", meta: { priority: 1 } },
  { accessorKey: "type", header: "Tipo", meta: { priority: 3 } },
  { accessorKey: "secret", header: "Segredo", meta: { priority: 2, mobileLabel: "Validade" } },
  { accessorKey: "status", header: "Estado", meta: { mobileStatus: true } },
]

// The setup's matchMedia matches nothing: a narrow screen. `wide()` makes it `sm` and up.
const realMatchMedia = window.matchMedia
const wide = () => {
  window.matchMedia = ((query: string) => ({
    ...realMatchMedia(query),
    matches: query === "(min-width: 40rem)",
  })) as typeof window.matchMedia
}
afterEach(() => {
  window.matchMedia = realMatchMedia
  vi.restoreAllMocks()
})

describe("IGRPDataTable mobile layouts", () => {
  it("scroll (default): the scroll box is a named, focusable region", () => {
    render(<IGRPDataTable columns={columns} data={data} />)
    const region = screen.getByRole("region", { name: "Tabela: deslize para ver mais colunas" })
    expect(region).toHaveAttribute("tabindex", "0")
    expect(region).toContainElement(screen.getByRole("table"))
  })

  it("priority: p3 hides below lg, p2 below md, p1 never", () => {
    render(<IGRPDataTable columns={columns} data={data} mobile="priority" />)
    const cell = (text: string) => screen.getByText(text).closest("td")!
    expect(cell("Confidencial")).toHaveClass("hidden", "lg:table-cell")
    expect(cell("Expira em 5 dias")).toHaveClass("hidden", "md:table-cell")
    expect(cell("Portal do Cidadão")).not.toHaveClass("hidden")
    expect(screen.getByRole("columnheader", { name: "Tipo" })).toHaveClass("hidden", "lg:table-cell")
  })

  it("scroll ignores meta.priority", () => {
    render(<IGRPDataTable columns={columns} data={data} />)
    expect(screen.getByText("Confidencial").closest("td")).not.toHaveClass("hidden")
  })

  it("cards: the server renders both and CSS picks; the client renders only one, so no cell renders twice", () => {
    const html = renderToString(<IGRPDataTable columns={columns} data={data} mobile="cards" />)
    expect(html).toContain('data-slot="table"')
    expect(html).toContain("data-table-card-title")

    const { container, unmount } = render(<IGRPDataTable columns={columns} data={data} mobile="cards" />)
    expect(container.querySelector("[data-slot=table]")).toBeNull()
    expect(screen.getAllByText("Portal do Cidadão")).toHaveLength(1)
    unmount()

    wide()
    render(<IGRPDataTable columns={columns} data={data} mobile="cards" />)
    expect(screen.queryByRole("list")).toBeNull()
    expect(screen.getAllByText("Portal do Cidadão")).toHaveLength(1)
  })

  it("cards with virtualize: only the cards in view render, in a scroll box", () => {
    // jsdom lays nothing out: a 400px box and 120px cards, as a browser would.
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(400)
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(120)
    const many = Array.from({ length: 300 }, (_, i) => ({ ...data[0]!, id: `c${i}`, name: `Cliente ${i}` }))
    render(<IGRPDataTable columns={columns} data={many} mobile="cards" virtualize={{ maxHeight: 400 }} />)
    const items = within(screen.getByRole("list")).getAllByRole("listitem")
    expect(items.length).toBeGreaterThan(0)
    expect(items.length).toBeLessThan(300)
  })

  it("cards: title, status, label: value, checkbox and actions", async () => {
    const onEdit = vi.fn()
    const { container } = render(
      <IGRPDataTable
        columns={columns}
        data={data}
        mobile="cards"
        rowTitle={(row) => row.name}
        actions={[{ type: "custom", label: "Editar", render: () => <button onClick={onEdit}>Editar</button> }]}
      />
    )
    expect(container.querySelector("[data-slot=table]")).toBeNull()
    const list = screen.getByRole("list")
    expect(list).toHaveClass("sm:hidden")
    const card = within(list).getByRole("listitem")
    expect(card.querySelector("[data-slot=data-table-card-title]")).toHaveTextContent("Portal do Cidadão")
    expect(card).toHaveTextContent("Ativo")
    expect(card).toHaveTextContent("Tipo")
    expect(card).toHaveTextContent("Confidencial")
    expect(card).toHaveTextContent("Validade")
    // The title and status are not repeated as label: value pairs.
    expect(within(card).queryByText("Cliente")).toBeNull()
    expect(within(card).queryByText("Estado")).toBeNull()

    await userEvent.click(within(card).getByRole("checkbox"))
    expect(within(card).getByRole("checkbox")).toBeChecked()
    await userEvent.click(within(card).getByRole("button", { name: "Editar" }))
    expect(onEdit).toHaveBeenCalled()
  })

  it("cards without rowTitle: the first visible data column is the title", () => {
    render(<IGRPDataTable columns={columns} data={data} mobile="cards" />)
    const card = within(screen.getByRole("list")).getByRole("listitem")
    expect(card.querySelector("[data-slot=data-table-card-title]")).toHaveTextContent("Portal do Cidadão")
  })

  it("scroll: shadows mark the sides that have more columns", () => {
    const { container } = render(<IGRPDataTable columns={columns} data={data} />)
    const region = screen.getByRole("region", { name: "Tabela: deslize para ver mais colunas" })
    const box = container.querySelector("[data-slot=table-scroll]")!
    Object.defineProperties(region, {
      scrollWidth: { configurable: true, value: 900 },
      clientWidth: { configurable: true, value: 300 },
      scrollLeft: { configurable: true, writable: true, value: 0 },
    })
    fireEvent.scroll(region)
    expect(box).toHaveAttribute("data-scroll-end")
    expect(box).not.toHaveAttribute("data-scroll-start")

    region.scrollLeft = 600
    fireEvent.scroll(region)
    expect(box).toHaveAttribute("data-scroll-start")
    expect(box).not.toHaveAttribute("data-scroll-end")
    const shadows = box.querySelectorAll("[data-slot=table-scroll-shadow]")
    expect(shadows).toHaveLength(2)
    for (const shadow of shadows) expect(shadow).toHaveAttribute("aria-hidden", "true")
  })

  // The audit page (Data first on desktop) lost the date on phones: the card took the first column as
  // its title. `meta.mobileTitle` names the title column; every other column stays a field.
  it("cards: meta.mobileTitle picks the title column and keeps the first column as a field", () => {
    const titled: ColumnDef<Client>[] = [
      { accessorKey: "secret", header: "Segredo" },
      { accessorKey: "name", header: "Cliente", meta: { mobileTitle: true } },
      { accessorKey: "type", header: "Tipo" },
    ]
    render(<IGRPDataTable columns={titled} data={data} mobile="cards" />)
    const card = within(screen.getByRole("list")).getByRole("listitem")
    expect(card.querySelector("[data-slot=data-table-card-title]")).toHaveTextContent("Portal do Cidadão")
    expect(card).toHaveTextContent("Segredo")
    expect(card).toHaveTextContent("Expira em 5 dias")
    expect(within(card).queryByText("Cliente")).toBeNull()
  })
})
