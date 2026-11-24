import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"

import { IGRPDueIndicator, igrpDueStatus } from "../due-indicator.js"

// 24/11/2026, 18:30 local time: the time of day must not change the day count.
const now = new Date(2026, 10, 24, 18, 30)

describe("igrpDueStatus", () => {
  it("conta dias de calendário em hora local", () => {
    expect(igrpDueStatus({ due: new Date(2026, 10, 27, 8, 0), now })).toEqual({ kind: "left", days: 3 })
    expect(igrpDueStatus({ due: new Date(2026, 10, 25, 0, 1), now })).toEqual({ kind: "left", days: 1 })
    expect(igrpDueStatus({ due: new Date(2026, 10, 24, 9, 0), now })).toEqual({ kind: "today", days: 0 })
    expect(igrpDueStatus({ due: new Date(2026, 10, 22, 23, 59), now })).toEqual({ kind: "overdue", days: 2 })
  })

  it("lê uma data ISO sem hora como data local", () => {
    expect(igrpDueStatus({ due: "2026-11-24", now })).toEqual({ kind: "today", days: 0 })
    expect(igrpDueStatus({ due: "2026-11-23", now })).toEqual({ kind: "overdue", days: 1 })
  })

  it("atravessa a mudança de hora sem perder um dia", () => {
    expect(igrpDueStatus({ due: "2027-04-01", now: new Date(2027, 2, 20, 12) })).toEqual({ kind: "left", days: 12 })
  })

  it("concluída vence parado, que vence sem prazo", () => {
    expect(igrpDueStatus({ due: "2026-11-01", paused: true, completedAt: "2026-11-08", now })).toEqual({
      kind: "done",
      date: new Date(2026, 10, 8),
    })
    expect(igrpDueStatus({ due: "2026-11-01", paused: true, now })).toEqual({ kind: "paused" })
    expect(igrpDueStatus({ now })).toEqual({ kind: "none" })
    expect(igrpDueStatus({ due: "não é data", now })).toEqual({ kind: "none" })
  })
})

describe("IGRPDueIndicator", () => {
  const text = (ui: React.ReactElement) => {
    const { container } = render(ui)
    return container.firstElementChild as HTMLElement
  }

  it("diz sempre o prazo em texto, com o tom certo", () => {
    expect(text(<IGRPDueIndicator due="2026-11-27" now={now} />)).toHaveTextContent("Faltam 3 dias")
    expect(text(<IGRPDueIndicator due="2026-11-25" now={now} />)).toHaveTextContent("Falta 1 dia")
    expect(screen.getByText("Falta 1 dia").closest("[data-tone]")).toHaveAttribute("data-tone", "neutral")
    const today = text(<IGRPDueIndicator due="2026-11-24" now={now} />)
    expect(today).toHaveTextContent("Vence hoje")
    expect(today).toHaveAttribute("data-tone", "warning")
    const late = text(<IGRPDueIndicator due="2026-11-22" now={now} />)
    expect(late).toHaveTextContent("Atrasada 2 dias")
    expect(late).toHaveAttribute("data-tone", "destructive")
    expect(text(<IGRPDueIndicator due="2026-11-23" now={now} />)).toHaveTextContent("Atrasada 1 dia")
    const none = text(<IGRPDueIndicator now={now} />)
    expect(none).toHaveTextContent("Sem prazo")
    expect(none).toHaveAttribute("data-tone", "muted")
  })

  it("parado: «Prazo parado», em tom neutro apagado", () => {
    const chip = text(<IGRPDueIndicator due="2026-11-22" paused now={now} />)
    expect(chip).toHaveTextContent("Prazo parado")
    expect(chip).toHaveAttribute("data-tone", "muted")
    expect(chip.querySelector("svg, [data-icon]")).not.toBeNull()
  })

  it("concluída: «Concluída a 08/11» em dd/MM, a verde", () => {
    const chip = text(<IGRPDueIndicator due="2026-11-01" completedAt="2026-11-08" now={now} />)
    expect(chip).toHaveTextContent("Concluída a 08/11")
    expect(chip).toHaveAttribute("data-tone", "success")
  })
})
