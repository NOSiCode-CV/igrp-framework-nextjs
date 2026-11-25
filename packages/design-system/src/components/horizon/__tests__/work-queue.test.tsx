import { describe, expect, it, vi } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"

import { IGRPSplitView, IGRPWorkQueue, type IGRPWorkQueueProps } from "../work-queue.js"

type Request = { id: string; name: string; assignee: { name: string; isMe?: boolean } | null }

const items: Request[] = [
  { id: "a", name: "Rui Tavares", assignee: { name: "Marta Silva", isMe: true } },
  { id: "b", name: "Sara Almeida", assignee: null },
  { id: "c", name: "João Pina", assignee: { name: "Marta Silva" } },
]

function Queue(props: Partial<IGRPWorkQueueProps<Request>> & { initial?: string | null }) {
  const [selected, setSelected] = useState<string | null>(props.initial ?? null)
  return (
    <IGRPWorkQueue<Request>
      label="Pedidos de acesso"
      items={items}
      getId={(i) => i.id}
      getAssignee={(i) => i.assignee}
      renderItem={(i) => i.name}
      renderDetail={(i, { locked }) => <p>{`Detalhe ${i.name}${locked ? " bloqueado" : ""}`}</p>}
      selectedId={selected}
      onSelect={setSelected}
      {...props}
    />
  )
}

describe("IGRPSplitView", () => {
  it("names both panes and, below lg, shows only the list until the detail opens", () => {
    const { rerender } = render(
      <IGRPSplitView list="L" detail="D" showDetail={false} onBack={vi.fn()} listLabel="Pedidos" detailLabel="Pedido" />
    )
    expect(screen.getByRole("region", { name: "Pedidos" })).not.toHaveClass("hidden")
    expect(screen.getByRole("region", { name: "Pedido", hidden: true })).toHaveClass("hidden", "lg:flex")

    const onBack = vi.fn()
    rerender(<IGRPSplitView list="L" detail="D" showDetail onBack={onBack} listLabel="Pedidos" detailLabel="Pedido" />)
    expect(screen.getByRole("region", { name: "Pedidos", hidden: true })).toHaveClass("hidden", "lg:flex")
    expect(screen.getByRole("region", { name: "Pedido" })).not.toHaveClass("hidden")
  })

  it("has a «Voltar à lista» control for narrow screens", async () => {
    const onBack = vi.fn()
    render(<IGRPSplitView list="L" detail="D" showDetail onBack={onBack} />)
    const back = screen.getByRole("button", { name: "Voltar à lista" })
    expect(back.closest(".lg\\:hidden")).not.toBeNull()
    await userEvent.click(back)
    expect(onBack).toHaveBeenCalled()
  })
})

describe("IGRPWorkQueue", () => {
  it("lists the items as options and marks the open one", () => {
    render(<Queue initial="a" />)
    const list = screen.getByRole("listbox", { name: "Pedidos de acesso" })
    expect(list).toBeInTheDocument()
    expect(screen.getByRole("option", { name: "Rui Tavares" })).toHaveAttribute("aria-selected", "true")
    expect(screen.getByRole("option", { name: "Sara Almeida" })).toHaveAttribute("aria-selected", "false")
    expect(screen.getByText("Detalhe Rui Tavares")).toBeInTheDocument()
  })

  it("↑ ↓ move through the list and Enter opens", async () => {
    const onSelect = vi.fn()
    render(<Queue onSelect={onSelect} />)
    await userEvent.tab()
    expect(screen.getByRole("option", { name: "Rui Tavares" })).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}{ArrowDown}")
    expect(screen.getByRole("option", { name: "João Pina" })).toHaveFocus()
    await userEvent.keyboard("{ArrowUp}")
    expect(screen.getByRole("option", { name: "Sara Almeida" })).toHaveFocus()
    expect(screen.getAllByRole("option").filter((o) => o.tabIndex === 0)).toHaveLength(1)
    await userEvent.keyboard("{Enter}")
    expect(onSelect).toHaveBeenCalledWith("b")
  })

  it("a click opens, and with nothing open the detail says what to do", async () => {
    render(<Queue />)
    expect(screen.getByText("Escolha um pedido na lista.")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("option", { name: "Rui Tavares" }))
    expect(screen.getByText("Detalhe Rui Tavares")).toBeInTheDocument()
  })

  it("«Voltar à lista» closes the detail", async () => {
    render(<Queue initial="a" />)
    await userEvent.click(screen.getByRole("button", { name: "Voltar à lista" }))
    expect(screen.getByText("Escolha um pedido na lista.")).toBeInTheDocument()
  })

  it("shows loading, error and empty states", () => {
    const { rerender } = render(<Queue loading />)
    expect(screen.queryByRole("listbox")).toBeNull()
    rerender(<Queue error="Não foi possível carregar os pedidos." />)
    expect(screen.getByText("Não foi possível carregar os pedidos.")).toBeInTheDocument()
    rerender(<Queue items={[]} />)
    expect(screen.getByText("Não há pedidos por tratar.")).toBeInTheDocument()
    rerender(<Queue items={[]} empty={<p>Vazio próprio</p>} />)
    expect(screen.getByText("Vazio próprio")).toBeInTheDocument()
  })

  it("someone else's item is locked: «{name} está a tratar»", () => {
    render(<Queue initial="c" />)
    expect(screen.getByText("Marta Silva está a tratar")).toBeInTheDocument()
    expect(screen.getByText("Detalhe João Pina bloqueado")).toBeInTheDocument()
  })

  it("opening an item with no one on it claims it; locked until the claim settles", async () => {
    let resolve = () => {}
    const onClaim = vi.fn(() => new Promise<void>((r) => (resolve = r)))
    render(<Queue onClaim={onClaim} />)
    await userEvent.click(screen.getByRole("option", { name: "Sara Almeida" }))
    expect(onClaim).toHaveBeenCalledWith("b")
    expect(screen.getByText("A atribuir a si…")).toBeInTheDocument()
    expect(screen.getByText("Detalhe Sara Almeida bloqueado")).toBeInTheDocument()
    resolve()
    await waitFor(() => expect(screen.getByText("Detalhe Sara Almeida")).toBeInTheDocument())

    await userEvent.click(screen.getByRole("option", { name: "Rui Tavares" }))
    expect(onClaim).toHaveBeenCalledTimes(1)
  })

  it("a failed claim says so and offers «Atribuir a mim» again", async () => {
    const reportError = vi.fn()
    vi.stubGlobal("reportError", reportError)
    const onClaim = vi.fn().mockRejectedValueOnce(new Error("409")).mockResolvedValueOnce(undefined)
    render(<Queue onClaim={onClaim} />)
    await userEvent.click(screen.getByRole("option", { name: "Sara Almeida" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível atribuir o pedido a si.")
    expect(reportError).toHaveBeenCalled()
    expect(screen.getByText("Detalhe Sara Almeida bloqueado")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Atribuir a mim" }))
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull())
    expect(onClaim).toHaveBeenCalledTimes(2)
    vi.unstubAllGlobals()
  })
})
