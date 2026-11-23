import { afterEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPDatePickerMultiple } from "../date-picker/multiple.js"
import { IGRPDatePickerRange } from "../date-picker/range.js"

const NOV = new Date(2026, 10, 1)
const day = (iso: string) => document.querySelector(`[data-day="${iso}"]`)
const trigger = () => screen.getByRole("button", { name: /Data/ })

afterEach(() => vi.restoreAllMocks())

describe.each([
  ["IGRPDatePickerMultiple", IGRPDatePickerMultiple],
  ["IGRPDatePickerRange", IGRPDatePickerRange],
] as const)("%s: disabled e disabledDays (B7)", (_, Picker) => {
  it("disabled booleano desativa o campo", () => {
    render(<Picker label="Data" onDateChange={() => {}} disabled />)
    expect(trigger()).toBeDisabled()
  })

  it("disabledPicker (deprecado) continua a desativar o campo", () => {
    render(<Picker label="Data" onDateChange={() => {}} disabledPicker />)
    expect(trigger()).toBeDisabled()
  })

  it("disabledDays bloqueia dias sem desativar o campo", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<Picker label="Data" onDateChange={() => {}} defaultMonth={NOV} disabledDays={new Date(2026, 10, 10)} />)
    expect(trigger()).toBeEnabled()
    await userEvent.click(trigger())
    expect(day("2026-11-10")).toHaveAttribute("data-disabled", "true")
    expect(day("2026-11-11")).not.toHaveAttribute("data-disabled")
    expect(warn).not.toHaveBeenCalledWith(expect.stringMatching(/disabledDays/))
  })

  it("um matcher em disabled continua a bloquear dias, com aviso em desenvolvimento", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<Picker label="Data" onDateChange={() => {}} defaultMonth={NOV} disabled={{ dayOfWeek: [0] }} />)
    expect(trigger()).toBeEnabled()
    await userEvent.click(trigger())
    expect(day("2026-11-08")).toHaveAttribute("data-disabled", "true")
    expect(day("2026-11-09")).not.toHaveAttribute("data-disabled")
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/disabledDays/))
  })
})
