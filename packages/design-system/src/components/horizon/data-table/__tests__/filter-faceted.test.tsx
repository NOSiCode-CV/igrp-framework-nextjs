import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { IGRPDataTableFilterFaceted } from "../filter.js"

const options = Array.from({ length: 40 }, (_, i) => ({ value: `v${i}`, label: `Opção ${i}` }))

describe("IGRPDataTableFilterFaceted", () => {
  // An adapter over IGRPFacetFilter: its listbox scrolls, and showFilter is its search.
  it("renders its options inside the scrollable listbox, with a search", async () => {
    render(<IGRPDataTableFilterFaceted placeholder="Estado" options={options} showFilter />)
    await userEvent.click(screen.getByRole("button", { name: "Estado" }))
    expect(screen.getByRole("listbox")).toHaveClass("overflow-y-auto")
    expect(screen.getAllByRole("option")).toHaveLength(40)
    await userEvent.type(screen.getByRole("searchbox"), "39")
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Opção 390"])
  })
})
