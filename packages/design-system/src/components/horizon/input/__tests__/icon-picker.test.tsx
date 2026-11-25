import { describe, it, expect, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPIconPicker } from "../icon-picker.js"

const icons = ["House", "HousePlus", "Settings", "User"]

describe("IGRPIconPicker", () => {
  it("shows the placeholder on a labelled trigger", () => {
    render(<IGRPIconPicker icons={icons} onValueChange={() => {}} />)
    const trigger = screen.getByRole("combobox", { name: "Ícone Escolher ícone" })
    expect(trigger).toHaveTextContent("Escolher ícone")
    expect(trigger).toHaveAttribute("aria-expanded", "false")
  })

  // <label for> alone would replace the button text, so the chosen icon was never read.
  it("shows the chosen icon name on the trigger, and reads it with the label", () => {
    render(<IGRPIconPicker icons={icons} value="Settings" onValueChange={() => {}} />)
    expect(screen.getByRole("combobox", { name: "Ícone Settings" })).toHaveTextContent("Settings")
  })

  it("filters icons by name, case-insensitive, and picks one", async () => {
    const onValueChange = vi.fn()
    const user = userEvent.setup()
    render(<IGRPIconPicker icons={icons} onValueChange={onValueChange} />)
    await user.click(screen.getByRole("combobox"))
    await user.type(screen.getByPlaceholderText("Pesquisar ícone"), "hOUSE")
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["House", "HousePlus"])
    await user.click(screen.getByRole("option", { name: "HousePlus" }))
    expect(onValueChange).toHaveBeenCalledWith("HousePlus")
  })

  it("says so when nothing matches", async () => {
    const user = userEvent.setup()
    render(<IGRPIconPicker icons={icons} onValueChange={() => {}} />)
    await user.click(screen.getByRole("combobox"))
    await user.type(screen.getByPlaceholderText("Pesquisar ícone"), "zzz")
    expect(screen.queryAllByRole("option")).toHaveLength(0)
    expect(screen.getByText("Sem ícones para «zzz».")).toBeInTheDocument()
  })

  it("offers «Sem ícone» when clearable", async () => {
    const onValueChange = vi.fn()
    const user = userEvent.setup()
    render(<IGRPIconPicker icons={icons} value="User" clearable onValueChange={onValueChange} />)
    await user.click(screen.getByRole("combobox"))
    await user.click(screen.getByRole("option", { name: "Sem ícone" }))
    expect(onValueChange).toHaveBeenCalledWith(undefined)
  })

  // Renders the whole icon catalog: slow under load (it timed out at 5 s while other packages built).
  it("defaults to the design system's icon names and renders a bounded list", { timeout: 15_000 }, async () => {
    const user = userEvent.setup()
    render(<IGRPIconPicker label="Ícone do menu" onValueChange={() => {}} />)
    await user.click(screen.getByRole("combobox", { name: /^Ícone do menu/ }))
    const count = within(screen.getByRole("listbox")).getAllByRole("option").length
    expect(count).toBeGreaterThan(50)
    expect(count).toBeLessThanOrEqual(120)
  })

  it("can be disabled", () => {
    render(<IGRPIconPicker icons={icons} disabled onValueChange={() => {}} />)
    expect(screen.getByRole("combobox")).toBeDisabled()
  })
})
