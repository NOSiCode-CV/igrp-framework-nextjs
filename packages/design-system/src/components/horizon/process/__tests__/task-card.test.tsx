import { afterEach, describe, expect, it, vi } from "vitest"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPTaskCard, type IGRPTaskCardTask } from "../task-card.js"

const now = new Date(2026, 10, 24, 10)

const base: IGRPTaskCardTask = {
  id: "t1",
  name: "Validar documentos",
  processLabel: "Pedido de acesso",
  reference: "PA-2026-0142",
  due: "2026-11-27",
  state: "unassigned",
  candidateGroup: "Atendimento",
}

afterEach(() => vi.unstubAllGlobals())

describe("IGRPTaskCard", () => {
  it("é um article com o nome da tarefa num h3 e o processo por baixo", () => {
    render(<IGRPTaskCard task={base} now={now} />)
    const card = screen.getByRole("article", { name: "Validar documentos" })
    expect(within(card).getByRole("heading", { level: 3, name: "Validar documentos" })).toBeInTheDocument()
    expect(within(card).getByText("Pedido de acesso PA-2026-0142")).toBeInTheDocument()
    expect(within(card).getByText("Por atribuir")).toBeInTheDocument()
    expect(within(card).getByText("Faltam 3 dias")).toBeInTheDocument()
    expect(within(card).getByText("Grupo Atendimento")).toBeInTheDocument()
  })

  it("por atribuir: «Atribuir a mim» fica «A atribuir…» e desativado enquanto espera", async () => {
    let resolve!: () => void
    const onClaim = vi.fn(() => new Promise<void>((r) => (resolve = r)))
    render(<IGRPTaskCard task={base} onClaim={onClaim} now={now} />)
    await userEvent.click(screen.getByRole("button", { name: "Atribuir a mim" }))
    expect(onClaim).toHaveBeenCalledTimes(1)
    const pending = screen.getByRole("button", { name: "A atribuir…" })
    expect(pending).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(pending)
    expect(onClaim).toHaveBeenCalledTimes(1)
    resolve()
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Atribuir a mim" })).not.toHaveAttribute("aria-disabled")
    )
  })

  it("se atribuir falha, o botão volta e o erro vai para reportError", async () => {
    const report = vi.fn()
    vi.stubGlobal("reportError", report)
    const error = new Error("409")
    render(<IGRPTaskCard task={base} onClaim={() => Promise.reject(error)} now={now} />)
    await userEvent.click(screen.getByRole("button", { name: "Atribuir a mim" }))
    await waitFor(() => expect(report).toHaveBeenCalledWith(error))
    expect(screen.getByRole("button", { name: "Atribuir a mim" })).not.toHaveAttribute("aria-disabled")
  })

  it("minha e atrasada: «Em atraso», avatar, «Atribuída a si» e «Abrir tarefa»", async () => {
    const onOpen = vi.fn()
    render(
      <IGRPTaskCard
        task={{ ...base, state: "mine", due: "2026-11-22", assignee: { name: "Ana Lopes", initials: "AL" } }}
        onOpen={onOpen}
        now={now}
      />
    )
    expect(screen.getByText("Em atraso")).toBeInTheDocument()
    expect(screen.getByText("Atrasada 2 dias")).toBeInTheDocument()
    expect(screen.getByText("AL")).toBeInTheDocument()
    expect(screen.getByText("Atribuída a si")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Abrir tarefa" }))
    expect(onOpen).toHaveBeenCalledTimes(1)
  })

  it("minha e no prazo: «Atribuída a mim»", () => {
    render(<IGRPTaskCard task={{ ...base, state: "mine" }} now={now} />)
    expect(screen.getByText("Atribuída a mim")).toBeInTheDocument()
  })

  it("de outra pessoa: «{nome} está a tratar» e «Ver tarefa» como link com href", () => {
    render(
      <IGRPTaskCard
        task={{ ...base, state: "other", assignee: { name: "Rui Tavares" } }}
        href="/tarefas/t1"
        now={now}
      />
    )
    expect(screen.getByText("Atribuída a outra pessoa")).toBeInTheDocument()
    expect(screen.getByText("Rui Tavares está a tratar")).toBeInTheDocument()
    expect(screen.getByText("RT")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Ver tarefa" })).toHaveAttribute("href", "/tarefas/t1")
  })

  it("suspensa: prazo parado, o motivo e «Ver processo»", () => {
    render(
      <IGRPTaskCard
        task={{ ...base, state: "suspended", suspendedReason: "À espera de documentos do requerente" }}
        onOpen={vi.fn()}
        now={now}
      />
    )
    expect(screen.getByText("Processo suspenso")).toBeInTheDocument()
    expect(screen.getByText("Prazo parado")).toBeInTheDocument()
    expect(screen.getByText("À espera de documentos do requerente")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Ver processo" })).toBeInTheDocument()
  })

  it("concluída: «Concluída a 08/11», o desfecho e «Ver processo»", () => {
    render(
      <IGRPTaskCard
        task={{
          ...base,
          state: "done",
          completedAt: "2026-11-08",
          assignee: { name: "Rui Tavares" },
          outcome: "Deferida por Rui Tavares",
        }}
        onOpen={vi.fn()}
        now={now}
      />
    )
    expect(screen.getByText("Concluída")).toBeInTheDocument()
    expect(screen.getByText("Concluída a 08/11")).toBeInTheDocument()
    expect(screen.getByText("Deferida por Rui Tavares")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Ver processo" })).toBeInTheDocument()
  })
})
