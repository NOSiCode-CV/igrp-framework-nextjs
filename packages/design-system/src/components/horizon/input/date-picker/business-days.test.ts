import { describe, expect, it } from "vitest"

import { igrpCountBusinessDays } from "./business-days.js"

// 2026-11-02 is a Monday.
const nov = (d: number) => new Date(2026, 10, d)

describe("igrpCountBusinessDays", () => {
  it("counts Monday to Friday", () => {
    expect(igrpCountBusinessDays(nov(2), nov(6))).toBe(5)
  })

  it("skips Saturdays and Sundays", () => {
    expect(igrpCountBusinessDays(nov(7), nov(8))).toBe(0)
    expect(igrpCountBusinessDays(nov(2), nov(15))).toBe(10)
  })

  it("skips holidays, ignoring their time of day", () => {
    expect(igrpCountBusinessDays(nov(2), nov(6), [new Date(2026, 10, 4, 15, 30)])).toBe(4)
  })

  it("counts a single weekday as one and tolerates reversed bounds", () => {
    expect(igrpCountBusinessDays(nov(3), nov(3))).toBe(1)
    expect(igrpCountBusinessDays(nov(6), nov(2))).toBe(5)
  })
})
