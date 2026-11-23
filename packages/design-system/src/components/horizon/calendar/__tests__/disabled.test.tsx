import { describe, expect, it } from "vitest"
import { render } from "@testing-library/react"

import { IGRPCalendarMultiple } from "../multiple.js"
import { IGRPCalendarRange } from "../range.js"

const NOV = new Date(2026, 10, 1)
const day = (iso: string) => document.querySelector(`[data-day="${iso}"]`)

describe.each([
  ["IGRPCalendarMultiple", IGRPCalendarMultiple],
  ["IGRPCalendarRange", IGRPCalendarRange],
] as const)("%s: disabled", (_, Calendar) => {
  it("junta os dias que recebe em disabled aos calculados", () => {
    render(<Calendar defaultMonth={NOV} disabled={{ dayOfWeek: [0] }} disableAfter={new Date(2026, 10, 20)} />)
    expect(day("2026-11-08")).toHaveAttribute("data-disabled", "true")
    expect(day("2026-11-25")).toHaveAttribute("data-disabled", "true")
    expect(day("2026-11-09")).not.toHaveAttribute("data-disabled")
  })
})
