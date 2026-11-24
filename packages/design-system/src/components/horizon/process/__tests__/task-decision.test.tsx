import { afterEach, describe, expect, it, vi } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPTaskDecision, type IGRPTaskDecisionOutcome } from "../task-decision.js"

const outcomes: IGRPTaskDecisionOutcome[] = [
  { id: "deferir", label: "Deferir", description: "O acesso é concedido." },
  { id: "indeferir", label: "Indeferir" },
  { id: "devolver", label: "Devolver ao requerente" },
]

const setup = (props: Partial<React.ComponentProps<typeof IGRPTaskDecision>> = {}) => {
  const onComplete = vi.fn()
  render(<IGRPTaskDecision outcomes={outcomes} reasonRequiredFor={["indeferir"]} onComplete={onComplete} {...props} />)
  return { onComplete: (props.onComplete as typeof onComplete | undefined) ?? onComplete }
}

afterEach(() => vi.unstubAllGlobals())

describe("IGRPTaskDecision", () => {
  it("mostra os desfechos do BPMN como cartões de rádio, sob «Decisão»", () => {
    setup()
    expect(screen.getByRole("radiogroup", { name: "Decisão" })).toBeInTheDocument()
    expect(screen.getAllByRole("radio")).toHaveLength(3)
    expect(screen.getByRole("radio", { name: "Devolver ao requerente" })).toBeInTheDocument()
    expect(screen.getByText("O acesso é concedido.")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Guardar rascunho" })).toBeNull()
  })

  it("sem decisão: diz «Escolha uma decisão.», foca o grupo e não chama nada", async () => {
    const { onComplete } = setup()
    await userEvent.click(screen.getByRole("button", { name: "Concluir tarefa" }))
    expect(screen.getByText("Escolha uma decisão.")).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: "Deferir" })).toHaveFocus()
    expect(onComplete).not.toHaveBeenCalled()
  })

  it("o motivo aparece e é obrigatório para os desfechos de reasonRequiredFor", async () => {
    const { onComplete } = setup()
    expect(screen.queryByRole("textbox", { name: /Motivo/ })).toBeNull()
    await userEvent.click(screen.getByRole("radio", { name: "Indeferir" }))
    const reason = screen.getByRole("textbox", { name: /Motivo/ })
    expect(reason).toBeRequired()
    await userEvent.click(screen.getByRole("button", { name: "Concluir tarefa" }))
    expect(reason).toHaveAccessibleDescription("Escreva o motivo: o requerente recebe-o.")
    expect(reason).toHaveFocus()
    expect(onComplete).not.toHaveBeenCalled()

    await userEvent.type(reason, "Falta o comprovativo")
    await userEvent.click(screen.getByRole("button", { name: "Concluir tarefa" }))
    expect(onComplete).toHaveBeenCalledWith("indeferir", "Falta o comprovativo")
  })

  it("válido: chama onComplete e fica «A concluir…» enquanto espera", async () => {
    let resolve!: () => void
    const onComplete = vi.fn(() => new Promise<void>((r) => (resolve = r)))
    setup({ onComplete })
    await userEvent.click(screen.getByRole("radio", { name: "Deferir" }))
    await userEvent.click(screen.getByRole("button", { name: "Concluir tarefa" }))
    expect(onComplete).toHaveBeenCalledWith("deferir", undefined)
    expect(screen.getByRole("button", { name: "A concluir…" })).toHaveAttribute("aria-disabled", "true")
    resolve()
    await waitFor(() => expect(screen.getByRole("button", { name: "Concluir tarefa" })).toBeInTheDocument())
  })

  it("se concluir falha, mantém os valores, reativa e chama reportError", async () => {
    const report = vi.fn()
    vi.stubGlobal("reportError", report)
    const error = new Error("500")
    setup({ onComplete: () => Promise.reject(error) })
    await userEvent.click(screen.getByRole("radio", { name: "Indeferir" }))
    await userEvent.type(screen.getByRole("textbox", { name: /Motivo/ }), "Fora de prazo")
    await userEvent.click(screen.getByRole("button", { name: "Concluir tarefa" }))
    await waitFor(() => expect(report).toHaveBeenCalledWith(error))
    expect(screen.getByRole("button", { name: "Concluir tarefa" })).not.toHaveAttribute("aria-disabled")
    expect(screen.getByRole("radio", { name: "Indeferir" })).toBeChecked()
    expect(screen.getByRole("textbox", { name: /Motivo/ })).toHaveValue("Fora de prazo")
  })

  it("«Guardar rascunho» guarda sem validar", async () => {
    const onSaveDraft = vi.fn()
    const { onComplete } = setup({ onSaveDraft })
    await userEvent.click(screen.getByRole("button", { name: "Guardar rascunho" }))
    expect(onSaveDraft).toHaveBeenCalledWith(undefined, undefined)
    expect(screen.queryByText("Escolha uma decisão.")).toBeNull()
    expect(onComplete).not.toHaveBeenCalled()
  })

  it("aceita um valor inicial", () => {
    setup({ defaultValue: "devolver" })
    expect(screen.getByRole("radio", { name: "Devolver ao requerente" })).toBeChecked()
  })
})
