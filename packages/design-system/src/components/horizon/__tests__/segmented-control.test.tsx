import { useState } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPSegmentedControl, type IGRPSegmentedControlOption } from "../segmented-control.js"

const VIEWS: IGRPSegmentedControlOption[] = [
  { value: "day", label: "Diário" },
  { value: "week", label: "Semanal" },
  { value: "month", label: "Mensal", disabled: true },
]

function Controlled({ onValueChange = () => {} }: { onValueChange?: (value: string) => void }) {
  const [value, setValue] = useState("day")
  return (
    <IGRPSegmentedControl
      label="Vista"
      options={VIEWS}
      value={value}
      onValueChange={(next) => {
        setValue(next)
        onValueChange(next)
      }}
    />
  )
}

const segment = (name: string) => screen.getByRole("radio", { name })

describe("IGRPSegmentedControl", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("is a radio group named by its label, with one checked option", () => {
    render(<Controlled />)
    expect(screen.getByRole("radiogroup", { name: "Vista" })).toBeInTheDocument()
    expect(segment("Diário")).toHaveAttribute("aria-checked", "true")
    expect(segment("Semanal")).toHaveAttribute("aria-checked", "false")
  })

  it("selects another option on click", async () => {
    const onValueChange = vi.fn()
    render(<Controlled onValueChange={onValueChange} />)
    await userEvent.click(segment("Semanal"))
    expect(onValueChange).toHaveBeenCalledWith("week")
    expect(segment("Semanal")).toHaveAttribute("aria-checked", "true")
  })

  it("never becomes empty: clicking the selected option keeps it", async () => {
    const onValueChange = vi.fn()
    render(<Controlled onValueChange={onValueChange} />)
    await userEvent.click(segment("Diário"))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(segment("Diário")).toHaveAttribute("aria-checked", "true")
  })

  it("moves between options with the arrow keys", async () => {
    render(<Controlled />)
    await userEvent.tab()
    expect(segment("Diário")).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}")
    expect(segment("Semanal")).toHaveFocus()
  })

  it("disables one option or the whole control", () => {
    const { rerender } = render(<Controlled />)
    expect(segment("Mensal")).toBeDisabled()
    rerender(<IGRPSegmentedControl label="Vista" options={VIEWS} value="day" onValueChange={() => {}} disabled />)
    expect(segment("Diário")).toBeDisabled()
  })

  it("can show its label and still names the group with it", () => {
    render(
      <IGRPSegmentedControl label="Tipo de página" showLabel options={VIEWS} value="day" onValueChange={() => {}} />
    )
    expect(screen.getByText("Tipo de página")).toBeVisible()
    expect(screen.getByRole("radiogroup", { name: "Tipo de página" })).toBeInTheDocument()
  })

  it("warns in development with fewer than 2 or more than 4 options", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<IGRPSegmentedControl label="Vista" options={VIEWS.slice(0, 1)} value="day" onValueChange={() => {}} />)
    expect(warn).toHaveBeenCalledTimes(1)
    warn.mockClear()
    const five = ["a", "b", "c", "d", "e"].map((value) => ({ value, label: value }))
    render(<IGRPSegmentedControl label="Letras" options={five} value="a" onValueChange={() => {}} />)
    expect(warn).toHaveBeenCalledTimes(1)
    warn.mockClear()
    render(<IGRPSegmentedControl label="Vista 2" options={VIEWS} value="day" onValueChange={() => {}} />)
    expect(warn).not.toHaveBeenCalled()
  })
})
