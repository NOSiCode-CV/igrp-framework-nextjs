import { describe, expect, it, vi } from "vitest"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPAssignmentList, type IGRPAssignmentItem } from "../assignment-list.js"
import { IGRPToaster } from "../toaster.js"

const items: IGRPAssignmentItem[] = [
  { id: "admin", name: "Administrador", assigned: true },
  { id: "gestor", name: "Gestor de processos", assigned: false },
  { id: "leitor", name: "Leitor", assigned: true, description: "Só consulta" },
]

const statusWith = (text: string | RegExp) =>
  screen
    .getAllByRole("status")
    .find((element) => (typeof text === "string" ? element.textContent === text : text.test(element.textContent ?? "")))

describe("IGRPAssignmentList, modo batch", () => {
  it("anuncia a falha ao guardar", async () => {
    const onSave = vi.fn().mockRejectedValue(new Error("500"))
    render(<IGRPAssignmentList mode="batch" label="Perfis" items={items} onSave={onSave} />)
    await userEvent.click(screen.getByRole("checkbox", { name: /Gestor de processos/ }))
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível guardar. Tente novamente.")
  })

  it("toda a linha liga e desliga a checkbox (alvo de 44 px a 375 px)", () => {
    render(<IGRPAssignmentList mode="batch" label="Perfis" items={items} onSave={vi.fn()} />)
    const checkbox = screen.getByRole("checkbox", { name: /Gestor de processos/ })
    const row = checkbox.closest("li")!
    expect(row).toHaveClass("relative", "min-h-11")
    // The label's ::after covers the row, so a tap anywhere on it reaches the checkbox.
    expect(within(row).getByText("Gestor de processos")).toHaveClass("after:absolute", "after:inset-0")
    expect(checkbox).toHaveClass("relative", "z-10")
  })

  it("usa checkboxes e conta as alterações por guardar", async () => {
    render(<IGRPAssignmentList mode="batch" label="Perfis" items={items} onSave={vi.fn()} />)
    await userEvent.click(screen.getByRole("checkbox", { name: /Gestor de processos/ }))
    expect(statusWith("1 alteração por guardar")).toBeDefined()
    await userEvent.click(screen.getByRole("checkbox", { name: /Leitor/ }))
    expect(statusWith("2 alterações por guardar")).toBeDefined()
  })

  it("sem alterações, Guardar diz porquê em vez de só ficar desativado", () => {
    render(<IGRPAssignmentList mode="batch" label="Perfis" items={items} onSave={vi.fn()} />)
    const save = screen.getByRole("button", { name: "Guardar" })
    expect(save).toHaveAttribute("aria-disabled", "true")
    expect(save).toHaveAccessibleDescription("Não há alterações para guardar.")
  })

  it("guarda as alterações com o motivo e termina com um toast com o resumo", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined)
    render(
      <>
        <IGRPAssignmentList mode="batch" label="Perfis" items={items} onSave={onSave} />
        <IGRPToaster />
      </>
    )
    await userEvent.click(screen.getByRole("checkbox", { name: /Gestor de processos/ }))
    await userEvent.click(screen.getByRole("checkbox", { name: /Leitor/ }))
    await userEvent.type(screen.getByRole("textbox", { name: "Motivo (opcional)" }), "Mudança de funções")
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))

    expect(onSave).toHaveBeenCalledWith(
      [
        { id: "gestor", assigned: true },
        { id: "leitor", assigned: false },
      ],
      "Mudança de funções"
    )
    expect(await screen.findByText("1 ativada, 1 desativada")).toBeInTheDocument()
    expect(screen.queryByText(/não pode ser desfeita/i)).toBeNull()
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Guardar" })).toHaveAttribute("aria-disabled", "true")
    )
  })

  it("se guardar falha, mantém as alterações e diz porquê", async () => {
    render(
      <IGRPAssignmentList mode="batch" label="Perfis" items={items} onSave={() => Promise.reject(new Error("500"))} />
    )
    await userEvent.click(screen.getByRole("checkbox", { name: /Gestor de processos/ }))
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    expect(await screen.findByText("Não foi possível guardar. Tente novamente.")).toBeInTheDocument()
    expect(screen.getByRole("checkbox", { name: /Gestor de processos/ })).toBeChecked()
  })
})

describe("IGRPAssignmentList, modo immediate", () => {
  it("usa switches que gravam por linha", async () => {
    const onToggle = vi.fn().mockResolvedValue(undefined)
    render(<IGRPAssignmentList mode="immediate" label="Notificações" items={items} onToggle={onToggle} />)
    await userEvent.click(screen.getByRole("switch", { name: /Gestor de processos/ }))
    expect(onToggle).toHaveBeenCalledWith("gestor", true)
    expect(screen.queryByRole("button", { name: "Guardar" })).toBeNull()
  })

  it("reverte a linha e mostra o erro quando a gravação falha", async () => {
    render(
      <IGRPAssignmentList
        mode="immediate"
        label="Notificações"
        items={items}
        onToggle={() => Promise.reject(new Error("500"))}
      />
    )
    const toggle = screen.getByRole("switch", { name: /Gestor de processos/ })
    await userEvent.click(toggle)
    await waitFor(() => expect(toggle).not.toBeChecked())
    expect(await screen.findByText("Não foi possível guardar. Tente novamente.")).toBeInTheDocument()
  })
})

describe("IGRPAssignmentList, pesquisa e contagem", () => {
  it("conta as ativas e filtra pelo nome", async () => {
    render(<IGRPAssignmentList mode="batch" label="Perfis" items={items} onSave={vi.fn()} />)
    expect(screen.getByText("2 de 3 ativas")).toBeInTheDocument()
    await userEvent.type(screen.getByRole("searchbox", { name: "Pesquisar em Perfis" }), "gestor")
    const list = screen.getByRole("list")
    expect(within(list).getAllByRole("checkbox")).toHaveLength(1)
  })

  it("diz quando a pesquisa não tem resultados", async () => {
    render(<IGRPAssignmentList mode="batch" label="Perfis" items={items} onSave={vi.fn()} />)
    await userEvent.type(screen.getByRole("searchbox", { name: "Pesquisar em Perfis" }), "xyz")
    expect(screen.getByText("Sem resultados para «xyz».")).toBeInTheDocument()
  })

  it("a contagem não aparece enquanto a lista carrega", () => {
    render(<IGRPAssignmentList mode="batch" label="Perfis" items={[]} loading onSave={vi.fn()} />)
    expect(screen.queryByText(/de \d+ ativas/)).toBeNull()
    expect(statusWith("A carregar…")).toBeDefined()
  })
})

describe("IGRPAssignmentList, estado entre gravações e pesquisas", () => {
  it("em batch, uma alteração feita enquanto se guarda fica por guardar", async () => {
    let finish!: () => void
    const onSave = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)))
    render(<IGRPAssignmentList mode="batch" label="Perfis" items={items} onSave={onSave} />)
    await userEvent.click(screen.getByRole("checkbox", { name: /Gestor de processos/ }))
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    await userEvent.click(screen.getByRole("checkbox", { name: /Administrador/ }))
    finish()

    await waitFor(() => expect(statusWith("1 alteração por guardar")).toBeDefined())
    expect(screen.getByRole("checkbox", { name: /Administrador/ })).not.toBeChecked()
  })

  it("em immediate, um switch gravado continua ligado depois de a pesquisa o esconder", async () => {
    const onToggle = vi.fn().mockResolvedValue(undefined)
    render(<IGRPAssignmentList mode="immediate" label="Notificações" items={items} onToggle={onToggle} />)
    await userEvent.click(screen.getByRole("switch", { name: /Gestor de processos/ }))
    await waitFor(() => expect(screen.getByText("3 de 3 ativas")).toBeInTheDocument())
    const search = screen.getByRole("searchbox", { name: "Pesquisar em Notificações" })
    await userEvent.type(search, "admin")
    await userEvent.clear(search)

    expect(screen.getByRole("switch", { name: /Gestor de processos/ })).toBeChecked()
  })
})
