import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { IGRPProcessTimeline, type IGRPProcessTimelineStep } from "../timeline.js"

const now = new Date("2026-11-09T12:00:00Z")
const steps: IGRPProcessTimelineStep[] = [
  { id: "1", label: "Pedido feito", state: "completed", actor: "Ana Lopes", at: "2026-11-05T10:12:00Z" },
  {
    id: "2",
    label: "Validação do chefe de serviço",
    state: "completed",
    actor: "Rui Tavares",
    outcome: "Deferida por Rui Tavares",
    at: "2026-11-06T12:30:00Z",
  },
  {
    id: "3",
    label: "Aprovação pelos Recursos Humanos",
    state: "current",
    actor: "Marta Silva",
    at: "2026-11-07T12:00:00Z",
    due: "2026-11-09",
  },
  { id: "4", label: "Atribuição do perfil", state: "pending", detail: "Automática, depois da aprovação" },
  { id: "5", label: "Concluído", state: "pending" },
]

describe("IGRPProcessTimeline", () => {
  it("is a named ordered list with one item per step", () => {
    render(<IGRPProcessTimeline steps={steps} now={now} />)
    const list = screen.getByRole("list", { name: "Etapas do processo" })
    expect(list.tagName).toBe("OL")
    expect(within(list).getAllByRole("listitem")).toHaveLength(5)
  })

  it("shows who decided and when on completed steps, with the state in the name", () => {
    render(<IGRPProcessTimeline steps={steps} now={now} />)
    const [first, second] = screen.getAllByRole("listitem")
    expect(first).toHaveTextContent("Pedido feito")
    expect(first).toHaveTextContent("Ana Lopes · 05/11, 09h12")
    expect(first).toHaveTextContent(", concluída")
    expect(second).toHaveTextContent("Deferida por Rui Tavares · 06/11, 11h30")
    expect(second).not.toHaveAttribute("aria-current")
  })

  it("marks the current step and says who has it, since when and the due", () => {
    render(<IGRPProcessTimeline steps={steps} now={now} />)
    const current = screen.getAllByRole("listitem")[2]!
    expect(current).toHaveAttribute("aria-current", "step")
    expect(current).toHaveTextContent("3")
    expect(current).toHaveTextContent("Com Marta Silva há 2 dias · vence hoje")
    expect(current).toHaveTextContent(", etapa atual")
  })

  it("says how late the current step is", () => {
    render(<IGRPProcessTimeline steps={[{ ...steps[2]!, due: "2026-11-07" }]} now={now} />)
    expect(screen.getByRole("listitem")).toHaveTextContent("atrasada 2 dias")
  })

  it("shows only the label and detail on pending steps", () => {
    render(<IGRPProcessTimeline steps={steps} now={now} />)
    const [, , , fourth, fifth] = screen.getAllByRole("listitem")
    expect(fourth).toHaveTextContent(/^4Atribuição do perfilAutomática, depois da aprovação$/)
    expect(fifth).toHaveTextContent(/^5Concluído$/)
  })

  it("takes a list name and an orientation", () => {
    render(<IGRPProcessTimeline steps={steps} now={now} label="Etapas" orientation="horizontal" />)
    expect(screen.getByRole("list", { name: "Etapas" })).toHaveAttribute("data-orientation", "horizontal")
  })
})
