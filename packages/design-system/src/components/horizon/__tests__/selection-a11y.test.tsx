/**
 * Ticket ds-v3-p1/01, A4, A5, A6 (combobox), A7 (chips) e A10.
 */
import { afterEach, describe, expect, it, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { Column } from "../data-table/tanstack.js"

import { IGRPSelect } from "../input/select.js"
import { IGRPMultiSelect } from "../input/multi-select.js"
import { IGRPCombobox } from "../input/combobox.js"
import { IGRPInputSearch } from "../input/search.js"
import { IGRPDataTableFilterFaceted } from "../data-table/filter.js"

const OPTIONS = [
  { label: "Praia", value: "praia" },
  { label: "Mindelo", value: "mindelo" },
]

afterEach(() => vi.restoreAllMocks())

describe("A4: IGRPSelect names its trigger", () => {
  it("puts aria-label on the trigger", () => {
    render(<IGRPSelect options={OPTIONS} aria-label="Cidade" />)
    expect(screen.getByRole("combobox", { name: "Cidade" })).toBeInTheDocument()
  })

  it("puts aria-labelledby on the trigger", () => {
    render(
      <>
        <span id="ext">Ilha</span>
        <IGRPSelect options={OPTIONS} aria-labelledby="ext" />
      </>
    )
    expect(screen.getByRole("combobox", { name: "Ilha" })).toBeInTheDocument()
  })

  it("warns in development when the select has no name", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<IGRPSelect options={OPTIONS} />)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("IGRPSelect"))
  })

  it("does not warn when the select has a name", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<IGRPSelect options={OPTIONS} label="Cidade" />)
    render(<IGRPSelect options={OPTIONS} aria-label="Cidade" />)
    expect(warn).not.toHaveBeenCalled()
  })
})

// cmdk spreads our props before its own `aria-selected` (the active option) and finds that option by
// `[aria-selected="true"]`, so it can't mean «chosen»: no `aria-multiselectable`, the choice is `aria-checked`.
describe("A5: multiple choice lists", () => {
  it("IGRPMultiSelect: aria-checked options, no multiselectable, no checkbox inside", async () => {
    render(<IGRPMultiSelect label="Cidades" options={OPTIONS} value={["praia"]} />)
    await userEvent.click(screen.getByRole("combobox"))

    expect(screen.getByRole("listbox")).not.toHaveAttribute("aria-multiselectable")
    const praia = screen.getByRole("option", { name: /Praia/ })
    const mindelo = screen.getByRole("option", { name: /Mindelo/ })
    expect(praia).toHaveAttribute("aria-checked", "true")
    expect(mindelo).toHaveAttribute("aria-checked", "false")
    expect(within(praia).queryByRole("checkbox")).toBeNull()
    expect(within(mindelo).queryByRole("checkbox")).toBeNull()
  })

  // An adapter over IGRPFacetFilter since wave 3: a real multiselect listbox, not cmdk.
  it("IGRPDataTableFilterFaceted: multiselectable listbox, aria-selected options, no checkbox inside", async () => {
    const column = {
      getFacetedUniqueValues: () => new Map([["praia", 3]]),
      getFilterValue: () => ["praia"],
      setFilterValue: vi.fn(),
    } as unknown as Column<{ estado: string }, unknown>
    render(<IGRPDataTableFilterFaceted column={column} placeholder="Estado" options={OPTIONS} />)
    await userEvent.click(screen.getByRole("button", { name: /Estado/ }))

    expect(screen.getByRole("listbox")).toHaveAttribute("aria-multiselectable", "true")
    const praia = screen.getByRole("option", { name: /Praia/ })
    const mindelo = screen.getByRole("option", { name: /Mindelo/ })
    expect(praia).toHaveAttribute("aria-selected", "true")
    expect(mindelo).toHaveAttribute("aria-selected", "false")
    expect(within(praia).queryByRole("checkbox")).toBeNull()
    // The facet count stays.
    expect(praia).toHaveTextContent("3")
    expect(mindelo).toHaveTextContent("0")

    await userEvent.click(mindelo)
    expect(column.setFilterValue).toHaveBeenCalledWith(["praia", "mindelo"])
  })
})

describe("A6: disabled combobox without opacity", () => {
  it("styles the disabled state with muted tokens, not opacity", () => {
    render(<IGRPCombobox label="Cidade" options={OPTIONS} disabled />)
    const trigger = screen.getByRole("combobox")
    expect(trigger).toBeDisabled()
    const tokens = trigger.className.split(/\s+/)
    expect(tokens).toEqual(expect.arrayContaining(["disabled:bg-muted", "disabled:text-muted-foreground"]))
    expect(tokens.filter((t) => /(^|:)opacity-50$/.test(t))).toEqual([])
  })
})

describe("A7: chip remove buttons are 24 px", () => {
  it("IGRPMultiSelect", () => {
    render(<IGRPMultiSelect label="Cidades" options={OPTIONS} value={["praia"]} />)
    const x = screen.getByRole("button", { name: /Praia/ })
    expect(x).toHaveAttribute("data-size", "icon-xs")
    expect(x.className.split(/\s+/)).not.toContain("size-5")
  })

  it("IGRPCombobox", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<IGRPCombobox variant="multiple" label="Cidades" options={OPTIONS} value={["praia"]} />)
    const x = screen.getByRole("button", { name: /Praia/ })
    expect(x).toHaveAttribute("data-size", "icon-xs")
    expect(x.className.split(/\s+/)).not.toContain("size-5")
  })
})

describe("A10: search submit button always has a name", () => {
  it("falls back to the catalog name", () => {
    render(<IGRPInputSearch name="q" label="Pesquisa" />)
    expect(screen.getByRole("button", { name: "Pesquisar" })).toBeInTheDocument()
  })

  it("keeps the app's submitButtonLabel", () => {
    render(<IGRPInputSearch name="q" label="Pesquisa" submitButtonLabel="Procurar" />)
    expect(screen.getByRole("button", { name: "Procurar" })).toBeInTheDocument()
  })
})
