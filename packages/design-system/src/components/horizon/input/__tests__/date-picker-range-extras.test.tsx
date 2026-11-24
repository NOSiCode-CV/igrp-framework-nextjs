import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPDatePickerRange } from "../date-picker/range.js"

const nov = (d: number) => new Date(2026, 10, d)
const dayButton = (name: RegExp) => screen.getAllByRole("button", { name })[0]!
const trigger = () => screen.getByRole("button", { name: /Selecionar data|\d{2}\/\d{2}\/\d{4}/ })

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] })
  vi.setSystemTime(new Date(2026, 10, 4, 10, 0))
})
afterEach(() => vi.useRealTimers())

describe("IGRPDatePickerRange — confirm footer", () => {
  it("keeps picked days as a draft until Aplicar período", async () => {
    const user = userEvent.setup()
    const onDateChange = vi.fn()
    render(<IGRPDatePickerRange name="r" onDateChange={onDateChange} confirm />)

    await user.click(trigger())
    await user.click(dayButton(/9 de novembro de 2026/))
    await user.click(dayButton(/13 de novembro de 2026/))

    expect(onDateChange).not.toHaveBeenCalled()
    expect(screen.getByText("09/11/2026 – 13/11/2026")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Aplicar período" }))
    expect(onDateChange).toHaveBeenCalledWith({ from: nov(9), to: nov(13) })
    expect(screen.queryByRole("button", { name: "Aplicar período" })).not.toBeInTheDocument()
    expect(trigger()).toHaveTextContent("09/11/2026 - 13/11/2026")
  })

  it("drops the draft on Cancelar", async () => {
    const user = userEvent.setup()
    const onDateChange = vi.fn()
    render(<IGRPDatePickerRange name="r" onDateChange={onDateChange} confirm />)

    await user.click(trigger())
    await user.click(dayButton(/9 de novembro de 2026/))
    await user.click(screen.getByRole("button", { name: "Cancelar" }))

    expect(onDateChange).not.toHaveBeenCalled()
    expect(trigger()).toHaveTextContent("Selecionar data")
  })

  it("keeps the immediate behaviour without confirm", async () => {
    const user = userEvent.setup()
    const onDateChange = vi.fn()
    render(<IGRPDatePickerRange name="r" onDateChange={onDateChange} />)
    await user.click(trigger())
    await user.click(dayButton(/9 de novembro de 2026/))
    expect(onDateChange).toHaveBeenCalled()
    expect(screen.queryByRole("button", { name: "Aplicar período" })).not.toBeInTheDocument()
  })
})

describe("IGRPDatePickerRange — presets", () => {
  it("offers the default periods, built from today, and applies one", async () => {
    const user = userEvent.setup()
    const onDateChange = vi.fn()
    render(<IGRPDatePickerRange name="r" onDateChange={onDateChange} presets />)
    await user.click(trigger())

    const list = screen.getByRole("group", { name: "Períodos" })
    const labels = within(list)
      .getAllByRole("button")
      .map((b) => b.textContent)
    expect(labels).toEqual(["Hoje", "Últimos 7 dias", "Últimos 30 dias", "Este mês", "Mês passado"])

    await user.click(within(list).getByRole("button", { name: "Últimos 7 dias" }))
    expect(onDateChange).toHaveBeenLastCalledWith({ from: new Date(2026, 9, 29), to: nov(4) })

    await user.click(trigger())
    await user.click(screen.getByRole("button", { name: "Mês passado" }))
    expect(onDateChange).toHaveBeenLastCalledWith({ from: new Date(2026, 9, 1), to: new Date(2026, 9, 31) })
  })

  it("takes custom presets and, with confirm, only sets the draft", async () => {
    const user = userEvent.setup()
    const onDateChange = vi.fn()
    render(
      <IGRPDatePickerRange
        name="r"
        onDateChange={onDateChange}
        confirm
        presets={[{ label: "Semana 46", range: () => ({ from: nov(9), to: nov(13) }) }]}
      />
    )
    await user.click(trigger())
    await user.click(screen.getByRole("button", { name: "Semana 46" }))
    expect(onDateChange).not.toHaveBeenCalled()
    expect(screen.getByText("09/11/2026 – 13/11/2026")).toBeInTheDocument()
  })
})

describe("IGRPDatePickerRange — calendar marks", () => {
  it("starts the week on Monday and names holidays", async () => {
    const user = userEvent.setup()
    render(
      <IGRPDatePickerRange name="r" onDateChange={() => {}} holidays={[{ date: nov(11), name: "Dia de teste" }]} />
    )
    await user.click(trigger())
    expect(document.querySelector(".rdp-weekday")).toHaveAttribute("aria-label", "segunda-feira")
    expect(dayButton(/11 de novembro de 2026/)).toHaveAccessibleName(/Feriado: Dia de teste/)
    expect(dayButton(/12 de novembro de 2026/)).not.toHaveAccessibleName(/Feriado/)
  })

  it("counts business days of the range, minus holidays", async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <IGRPDatePickerRange
        name="r"
        date={{ from: nov(2), to: nov(6) }}
        onDateChange={() => {}}
        holidays={[{ date: nov(4), name: "X" }]}
        countBusinessDays
      />
    )
    await user.click(trigger())
    expect(screen.getByText("4 dias úteis")).toBeInTheDocument()

    rerender(
      <IGRPDatePickerRange name="r" date={{ from: nov(2), to: nov(2) }} onDateChange={() => {}} countBusinessDays />
    )
    expect(screen.getByText("1 dia útil")).toBeInTheDocument()
  })
})
