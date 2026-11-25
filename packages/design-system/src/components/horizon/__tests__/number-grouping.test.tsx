import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"

import { IGRPMetricCard } from "../dashboard.js"

// Intl in pt-PT leaves 4-digit numbers ungrouped («1283»); the canvas writes «1.283» everywhere.
// igrpNumberFormat (src/lib/intl.ts) always groups. Seen first on IGRPChartCard in Storybook.
describe("numbers group thousands as the canvas does", () => {
  it("IGRPMetricCard", () => {
    render(<IGRPMetricCard label="Pedidos" value={1283} />)
    expect(screen.getByText("1.283")).toBeInTheDocument()
  })
})
