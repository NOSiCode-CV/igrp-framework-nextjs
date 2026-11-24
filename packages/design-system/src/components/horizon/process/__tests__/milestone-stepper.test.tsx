import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { IGRPMilestoneStepper, type IGRPMilestonePhase } from "../milestone-stepper.js"

const phases: IGRPMilestonePhase[] = [
  { label: "Pré-admissão", start: "2026-10-20", end: "2026-11-02", done: 3, total: 3 },
  { label: "1.º dia", start: "2026-11-03", end: "2026-11-03", done: 3, total: 3 },
  { label: "1.ª semana", start: "2026-11-04", end: "2026-11-09", done: 1, total: 3 },
  { label: "1.º mês", start: "2026-11-10", end: "2026-12-03", done: 0, total: 4 },
  { label: "3 meses", start: "2026-12-04", end: "2027-02-01", done: 0, total: 1 },
]
const label = "Integração de Ana Lopes"

describe("IGRPMilestoneStepper", () => {
  it("is a named ordered list with one item per phase", () => {
    render(<IGRPMilestoneStepper label={label} phases={phases} today="2026-11-07" />)
    const list = screen.getByRole("list", { name: label })
    expect(list.tagName).toBe("OL")
    expect(within(list).getAllByRole("listitem")).toHaveLength(5)
  })

  it("puts the state in each phase's text and marks the current one", () => {
    render(<IGRPMilestoneStepper label={label} phases={phases} today="2026-11-07" />)
    const items = screen.getAllByRole("listitem")
    expect(items[0]).toHaveTextContent("Pré-admissão (concluída)")
    expect(items[2]).toHaveTextContent("1.ª semana (etapa atual)")
    expect(items[2]).toHaveAttribute("aria-current", "step")
    expect(items[3]).toHaveTextContent("1.º mês (por fazer)")
    expect(items.filter((i) => i.hasAttribute("aria-current"))).toHaveLength(1)
  })

  it("shows the date range, a single day with the year, and the task count", () => {
    render(<IGRPMilestoneStepper label={label} phases={phases} today="2026-11-07" />)
    const items = screen.getAllByRole("listitem")
    expect(items[0]).toHaveTextContent("20 Out – 02 Nov")
    expect(items[1]).toHaveTextContent("03 Nov 2026")
    expect(items[2]).toHaveTextContent("1/3")
    expect(items[2]).toHaveTextContent("1 de 3 tarefas")
  })

  it("says the current phase is late instead of its dates", () => {
    render(<IGRPMilestoneStepper label={label} phases={phases} today="2026-11-11" />)
    const current = screen.getAllByRole("listitem")[2]!
    expect(current).toHaveTextContent("1.ª semana (etapa atual, atrasada)")
    expect(current).toHaveTextContent("Atrasada 2 dias")
    expect(current).not.toHaveTextContent("04 Nov")
  })

  it("shows the summary header in the vertical view", () => {
    render(<IGRPMilestoneStepper label={label} phases={phases} today="2026-11-07" orientation="vertical" />)
    expect(screen.getByText("Fase 3 de 5 · 7 de 14 tarefas feitas")).toBeInTheDocument()
    expect(screen.getByRole("list", { name: label })).toHaveAttribute("data-orientation", "vertical")
  })

  it("is always vertical with more than five phases", () => {
    const many = [...phases, { label: "6 meses", start: "2027-02-02", end: "2027-05-01", done: 0, total: 1 }]
    render(<IGRPMilestoneStepper label={label} phases={many} today="2026-11-07" />)
    expect(screen.getByRole("list", { name: label })).toHaveAttribute("data-orientation", "vertical")
  })

  it("has no current phase when every task is done", () => {
    const done = phases.map((p) => ({ ...p, done: p.total }))
    render(<IGRPMilestoneStepper label={label} phases={done} today="2026-11-07" />)
    expect(screen.getAllByRole("listitem").filter((i) => i.hasAttribute("aria-current"))).toHaveLength(0)
  })
})
