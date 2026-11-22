import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { renderToString } from "react-dom/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { IGRPTimestamp } from "../timestamp.js"

// 15:30 UTC is 14:30 in Cabo Verde (UTC−1), whatever zone the test machine runs in.
const NOW = new Date("2026-11-20T15:30:00Z")
const minutesAgo = (n: number) => new Date(NOW.getTime() - n * 60_000)

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] })
  vi.setSystemTime(NOW)
})
afterEach(() => vi.useRealTimers())

describe("IGRPTimestamp", () => {
  it("shows recent times as relative, in a <time> with the ISO instant", () => {
    render(<IGRPTimestamp value={minutesAgo(12)} />)
    const time = screen.getByText("há 12 min")
    expect(time.tagName).toBe("TIME")
    expect(time).toHaveAttribute("datetime", "2026-11-20T15:18:00.000Z")
  })

  it("puts the full date, in Cabo Verde time, in the accessible name", () => {
    render(<IGRPTimestamp value={minutesAgo(12)} />)
    expect(screen.getByText("há 12 min")).toHaveAttribute(
      "aria-label",
      "há 12 min, sexta-feira, 20 de novembro de 2026 às 14:18"
    )
  })

  it("after 24 hours, shows the date and time instead", () => {
    render(<IGRPTimestamp value={minutesAgo(25 * 60)} />)
    expect(screen.getByText("19/11/2026, 13:30")).toBeInTheDocument()
  })

  it("shows the full date in a tooltip that also opens on focus", async () => {
    render(<IGRPTimestamp value={minutesAgo(12)} />)
    await userEvent.tab()
    expect(screen.getByText("há 12 min")).toHaveFocus()
    expect(await screen.findByRole("tooltip")).toHaveTextContent("sexta-feira, 20 de novembro de 2026 às 14:18")
  })

  it("renders the same Cabo Verde date and time on the server, before the clock is read", () => {
    const html = renderToString(<IGRPTimestamp value={minutesAgo(12)} />)
    expect(html).toContain("20/11/2026, 14:18")
    expect(html).not.toContain("há 12 min")
  })

  it("does not round the clock back a tick", () => {
    // 14 s into a tick, exactly 12 minutes after the value: a clock rounded down to the
    // 15 s tick would see 11 min 46 s and read «há 11 min».
    const now = new Date(NOW.getTime() + 14_000)
    vi.setSystemTime(now)
    render(<IGRPTimestamp value={new Date(now.getTime() - 12 * 60_000)} />)
    expect(screen.getByText("há 12 min")).toBeInTheDocument()
  })

  it("does not round the clock back to the second", () => {
    // 999 ms into a second, exactly 12 minutes after the value: a clock rounded down
    // would see 11 min 59.001 s and read «há 11 min».
    const now = new Date(NOW.getTime() + 999)
    vi.setSystemTime(now)
    render(<IGRPTimestamp value={new Date(now.getTime() - 12 * 60_000)} />)
    expect(screen.getByText("há 12 min")).toBeInTheDocument()
  })

  it("can always show the absolute date", () => {
    render(<IGRPTimestamp value={minutesAgo(12)} format="absolute" />)
    expect(screen.getByText("20/11/2026, 14:18")).toBeInTheDocument()
  })

  it("keeps the relative text current as time passes", () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] })
    vi.setSystemTime(NOW)
    render(<IGRPTimestamp value={minutesAgo(12)} />)
    act(() => vi.advanceTimersByTime(60_000))
    expect(screen.getByText("há 13 min")).toBeInTheDocument()
  })

  it("renders nothing for a value that is not a date", () => {
    const { container } = render(<IGRPTimestamp value="não é data" />)
    expect(container).toBeEmptyDOMElement()
  })
})
