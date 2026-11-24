import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPFacetFilter } from "../facet-filter.js"

// Canvas «Horizon DS v3 · Dados e filtros», board «Filtro por facetas».
// vaul's drawer captures the pointer; jsdom has no implementation.
Element.prototype.setPointerCapture ??= () => {}

let coarse = false
const realMatchMedia = window.matchMedia
beforeEach(() => {
  coarse = false
  window.matchMedia = ((query: string) => ({
    matches: query === "(pointer: coarse)" ? coarse : false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  })) as unknown as typeof window.matchMedia
})
afterEach(() => {
  window.matchMedia = realMatchMedia
})

const options = [
  { value: "active", label: "Ativo", count: 42 },
  { value: "inactive", label: "Inativo", count: 7 },
  { value: "pending", label: "Pendente", count: 3 },
  { value: "revoked", label: "Revogado", count: 0 },
]

describe("IGRPFacetFilter", () => {
  it("shows only the label when nothing is chosen", () => {
    render(<IGRPFacetFilter label="Estado" options={options} value={[]} onValueChange={() => {}} />)
    expect(screen.getByRole("button", { name: "Estado" })).toBeTruthy()
  })

  it("shows which values are chosen, and «N selecionados» from 3", () => {
    const { rerender } = render(
      <IGRPFacetFilter label="Estado" options={options} value={["pending", "active"]} onValueChange={() => {}} />
    )
    expect(screen.getByRole("button").textContent).toContain("Ativo, Pendente")
    rerender(
      <IGRPFacetFilter
        label="Estado"
        options={options}
        value={["active", "inactive", "pending"]}
        onValueChange={() => {}}
      />
    )
    expect(screen.getByRole("button").textContent).toContain("3 selecionados")
    expect(screen.getByRole("button").textContent).not.toContain("Ativo")
  })

  it("shows only the count when showSelectedLabels is false", () => {
    render(
      <IGRPFacetFilter
        label="Estado"
        options={options}
        value={["active"]}
        showSelectedLabels={false}
        onValueChange={() => {}}
      />
    )
    const text = screen.getByRole("button").textContent
    expect(text).toContain("1")
    expect(text).not.toContain("Ativo")
  })

  it("opens a multiselectable listbox; one click toggles one value; selection is aria-selected with ✓", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<IGRPFacetFilter label="Estado" options={options} value={["active"]} onValueChange={onValueChange} />)
    await user.click(screen.getByRole("button"))
    const listbox = screen.getByRole("listbox", { name: "Estado" })
    expect(listbox.getAttribute("aria-multiselectable")).toBe("true")
    const active = within(listbox).getByRole("option", { name: /Ativo/ })
    expect(active.getAttribute("aria-selected")).toBe("true")
    expect(active.querySelector("[data-slot=check]")).toBeTruthy()
    expect(within(listbox).queryByRole("checkbox")).toBeNull()
    expect(
      within(listbox)
        .getByRole("option", { name: /Inativo/ })
        .getAttribute("aria-selected")
    ).toBe("false")

    await user.click(within(listbox).getByRole("option", { name: /Pendente/ }))
    expect(onValueChange).toHaveBeenLastCalledWith(["active", "pending"])
    await user.click(active)
    expect(onValueChange).toHaveBeenLastCalledWith([])
    expect(onValueChange).toHaveBeenCalledTimes(2)
  })

  it("keeps an option with 0 selectable and greys only its count, in tabular figures", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<IGRPFacetFilter label="Estado" options={options} value={[]} onValueChange={onValueChange} />)
    await user.click(screen.getByRole("button"))
    const revoked = screen.getByRole("option", { name: /Revogado/ })
    expect(revoked.getAttribute("aria-disabled")).toBeNull()
    const zero = within(revoked).getByText("0")
    const fortyTwo = within(screen.getByRole("option", { name: /Ativo/ })).getByText("42")
    expect(zero.className).toContain("tabular-nums")
    expect(zero.className).not.toBe(fortyTwo.className)
    await user.click(revoked)
    expect(onValueChange).toHaveBeenCalledWith(["revoked"])
  })

  it("toggles with the keyboard and moves with the arrows", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<IGRPFacetFilter label="Estado" options={options} value={[]} onValueChange={onValueChange} />)
    await user.click(screen.getByRole("button"))
    screen.getByRole("option", { name: /Ativo/ }).focus()
    await user.keyboard("{ArrowDown}")
    expect(document.activeElement).toBe(screen.getByRole("option", { name: /Inativo/ }))
    await user.keyboard(" ")
    expect(onValueChange).toHaveBeenLastCalledWith(["inactive"])
  })

  it("offers «Limpar filtro» only when something is chosen", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const { rerender } = render(
      <IGRPFacetFilter label="Estado" options={options} value={[]} onValueChange={onValueChange} />
    )
    await user.click(screen.getByRole("button", { name: "Estado" }))
    expect(screen.queryByRole("button", { name: "Limpar filtro" })).toBeNull()
    rerender(<IGRPFacetFilter label="Estado" options={options} value={["active"]} onValueChange={onValueChange} />)
    await user.click(screen.getByRole("button", { name: "Limpar filtro" }))
    expect(onValueChange).toHaveBeenLastCalledWith([])
  })

  it("says «Sem opções» when there are no options, or the emptyText given", async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <IGRPFacetFilter label="Departamento" options={[]} value={[]} onValueChange={() => {}} />
    )
    await user.click(screen.getByRole("button", { name: "Departamento" }))
    expect(screen.getByText("Sem opções")).toBeTruthy()
    rerender(
      <IGRPFacetFilter
        label="Departamento"
        options={[]}
        value={[]}
        emptyText="Ainda não há departamentos para filtrar."
        onValueChange={() => {}}
      />
    )
    expect(screen.getByText("Ainda não há departamentos para filtrar.")).toBeTruthy()
  })

  it("can be disabled", () => {
    render(<IGRPFacetFilter label="Tipo" options={options} value={[]} disabled onValueChange={() => {}} />)
    expect((screen.getByRole("button", { name: "Tipo" }) as HTMLButtonElement).disabled).toBe(true)
  })

  it("opens a bottom drawer on touch screens, with «Limpar» and «Mostrar {count} resultados»", async () => {
    coarse = true
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <IGRPFacetFilter
        label="Estado"
        options={options}
        value={["active"]}
        resultCount={45}
        onValueChange={onValueChange}
      />
    )
    await user.click(screen.getByRole("button", { name: /Estado/ }))
    const dialog = await screen.findByRole("dialog")
    const listbox = within(dialog).getByRole("listbox", { name: "Estado" })
    await user.click(within(listbox).getByRole("option", { name: /Pendente/ }))
    expect(onValueChange).toHaveBeenLastCalledWith(["active", "pending"])
    await user.click(within(dialog).getByRole("button", { name: "Limpar" }))
    expect(onValueChange).toHaveBeenLastCalledWith([])
    await user.click(within(dialog).getByRole("button", { name: "Mostrar 45 resultados" }))
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })

  it("closes the drawer with «Fechar» when no result count is given", async () => {
    coarse = true
    const user = userEvent.setup()
    render(<IGRPFacetFilter label="Estado" options={options} value={[]} onValueChange={() => {}} />)
    await user.click(screen.getByRole("button", { name: "Estado" }))
    const dialog = await screen.findByRole("dialog")
    expect(within(dialog).getByRole("button", { name: "Fechar" })).toBeTruthy()
  })

  it("searchable: filters the options by label, ignoring case and accents", async () => {
    const user = userEvent.setup()
    render(<IGRPFacetFilter label="Estado" options={options} value={[]} onValueChange={() => {}} searchable />)
    await user.click(screen.getByRole("button", { name: "Estado" }))
    const search = screen.getByRole("searchbox", { name: "Procurar em Estado" })
    await user.type(search, "INAT")
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Inativo7"])
    await user.clear(search)
    await user.type(search, "ção")
    expect(screen.queryAllByRole("option")).toEqual([])
    expect(screen.getByText("Sem resultados")).toBeTruthy()
  })

  it("searchable: ArrowDown moves from the search to the first option", async () => {
    const user = userEvent.setup()
    render(<IGRPFacetFilter label="Estado" options={options} value={[]} onValueChange={() => {}} searchable />)
    await user.click(screen.getByRole("button", { name: "Estado" }))
    await user.type(screen.getByRole("searchbox"), "pen")
    await user.keyboard("{ArrowDown}")
    expect(document.activeElement).toBe(screen.getByRole("option", { name: /Pendente/ }))
  })

  it("a long list scrolls inside the popover", async () => {
    const many = Array.from({ length: 40 }, (_, i) => ({ value: `v${i}`, label: `Opção ${i}` }))
    render(<IGRPFacetFilter label="Estado" options={many} value={[]} onValueChange={() => {}} />)
    await userEvent.click(screen.getByRole("button", { name: "Estado" }))
    expect(screen.getByRole("listbox")).toHaveClass("max-h-72", "overflow-y-auto")
  })
})
