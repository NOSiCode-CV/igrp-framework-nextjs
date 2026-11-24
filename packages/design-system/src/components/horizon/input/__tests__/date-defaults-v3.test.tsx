import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPDatePickerSingle } from "../date-picker/single.js"
import { IGRPDatePickerInputSingle } from "../date-picker/input-single.js"
import { IGRPDatePickerMultiple } from "../date-picker/multiple.js"
import { IGRPDatePickerRange } from "../date-picker/range.js"
import { Calendar } from "../../../primitives/calendar.js"
import { IGRP_I18N_DEFAULTS_EN, IGRPI18nProvider } from "../../../../i18n/index.js"

// Canvas «Escudos e datas» and «Datas»: dates read dd/mm/aaaa in every field, and the calendar
// speaks the app's language (react-day-picker's own labels are English: «Today», «selected»).
const d = new Date(2026, 7, 26)

describe("date pickers default to dd/MM/yyyy", () => {
  it("single", () => {
    render(<IGRPDatePickerSingle name="d" date={d} onDateChange={() => {}} />)
    expect(screen.getByText("26/08/2026")).toBeInTheDocument()
  })

  it("range", () => {
    render(<IGRPDatePickerRange name="r" date={{ from: d, to: new Date(2026, 7, 28) }} onDateChange={() => {}} />)
    expect(screen.getByText(/26\/08\/2026 . 28\/08\/2026/)).toBeInTheDocument()
  })

  it("multiple", () => {
    render(<IGRPDatePickerMultiple name="m" date={[d]} onDateChange={() => {}} />)
    expect(screen.getByText(/26\/08\/2026/)).toBeInTheDocument()
  })

  it("typed single: the mask writes slashes and the placeholder reads dd/mm/aaaa", async () => {
    const { container } = render(<IGRPDatePickerInputSingle name="t" onDateChange={() => {}} />)
    const input = container.querySelector("input") as HTMLInputElement
    expect(input).toHaveAttribute("placeholder", "dd/mm/aaaa")
    await userEvent.type(input, "26082026")
    expect(input.value).toBe("26/08/2026")
  })
})

describe("calendar labels come from the catalog", () => {
  const today = new Date()

  it("pt: today, selected and the month buttons", () => {
    render(<Calendar mode="single" selected={today} month={today} />)
    const day = screen.getByRole("button", { name: /^Hoje, .*, selecionado$/ })
    expect(day).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /Today|selected/ })).toBeNull()
    expect(screen.getByRole("button", { name: "Mês seguinte" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Mês anterior" })).toBeInTheDocument()
  })

  it("en", () => {
    render(
      <IGRPI18nProvider locale="en-GB" strings={IGRP_I18N_DEFAULTS_EN}>
        <Calendar mode="single" selected={today} month={today} />
      </IGRPI18nProvider>
    )
    expect(screen.getByRole("button", { name: /^Today, .*, selected$/ })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Next month" })).toBeInTheDocument()
  })
})
