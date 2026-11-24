import { afterEach, describe, expect, it, vi } from "vitest"
import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPEmptyState, IGRPInlineError, IGRPLoadingState } from "../feedback-states.js"

// Canvas «Horizon DS v3 — Fundações e componentes», boards «Estado vazio», «A carregar» and «Erros».
afterEach(() => {
  vi.useRealTimers()
})

describe("IGRPEmptyState", () => {
  it("shows the title, the explanation and the next action", () => {
    render(
      <IGRPEmptyState
        kind="first-time"
        title="Ainda não há departamentos"
        description="Crie o primeiro para organizar utilizadores, aplicações e menus."
        action={<button type="button">Criar departamento</button>}
      />
    )
    expect(screen.getByRole("heading", { name: "Ainda não há departamentos" })).toBeInTheDocument()
    expect(screen.getByText(/Crie o primeiro/)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Criar departamento" }).parentElement).toHaveClass("w-full", "sm:w-auto")
  })

  it("each kind has its own icon, and the picture is decorative", () => {
    const { container, rerender } = render(<IGRPEmptyState kind="no-results" title="Nada" />)
    const icon = () => container.querySelector("[data-slot=empty-icon] svg")
    expect(icon()).toHaveAttribute("aria-hidden", "true")
    const first = icon()!.outerHTML
    rerender(<IGRPEmptyState kind="done" title="Nada" />)
    expect(icon()!.outerHTML).not.toBe(first)
  })
})

describe("IGRPLoadingState", () => {
  it("announces «A carregar {objeto}…» in a status region, after the delay", () => {
    vi.useFakeTimers()
    const { container } = render(<IGRPLoadingState label="A carregar utilizadores…" variant="list" rows={3} />)
    const status = screen.getByRole("status")
    expect(status).toHaveTextContent("")
    act(() => vi.advanceTimersByTime(300))
    expect(status).toHaveTextContent("A carregar utilizadores…")
    expect(container.querySelectorAll("[data-slot=skeleton]").length).toBeGreaterThanOrEqual(3)
    expect(container.querySelector("[data-slot=skeleton]")).toHaveClass("motion-reduce:animate-none")
  })

  it("after slowAfterMs shows the message and a way out", async () => {
    vi.useFakeTimers()
    const onCancel = vi.fn()
    render(<IGRPLoadingState label="A carregar auditoria…" onCancel={onCancel} slowMessage="Pode demorar." />)
    act(() => vi.advanceTimersByTime(10_000))
    expect(screen.getByText("Pode demorar.")).toBeInTheDocument()
    vi.useRealTimers()
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    expect(onCancel).toHaveBeenCalled()
  })

  it("table variant draws the given columns", () => {
    vi.useFakeTimers()
    const { container } = render(<IGRPLoadingState label="A carregar…" variant="table" rows={2} columns={4} />)
    act(() => vi.advanceTimersByTime(300))
    expect(container.querySelectorAll("[data-slot=loading-row]")).toHaveLength(2)
    expect(container.querySelector("[data-slot=loading-row]")!.children).toHaveLength(4)
  })
})

describe("IGRPLoadingState · showLabel", () => {
  it("shows the label as visible text, still in the status region", () => {
    vi.useFakeTimers()
    render(<IGRPLoadingState label="A carregar Perfis…" variant="detail" showLabel />)
    act(() => vi.advanceTimersByTime(300))
    const status = screen.getByRole("status")
    expect(status).toHaveTextContent("A carregar Perfis…")
    expect(status).not.toHaveClass("sr-only")
  })
})

describe("IGRPInlineError", () => {
  it("is an alert with the message; retry shows «A tentar…» while it runs", async () => {
    let resolve!: () => void
    const onRetry = vi.fn(() => new Promise<void>((r) => (resolve = r)))
    render(<IGRPInlineError message="Não foi possível carregar as sessões." onRetry={onRetry} reference="7f3a9c" />)
    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível carregar as sessões.")
    expect(screen.getByText("ref. 7f3a9c")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }))
    expect(screen.getByRole("button", { name: "A tentar…" })).toHaveAttribute("aria-disabled", "true")
    await act(async () => resolve())
    expect(screen.getByRole("button", { name: "Tentar novamente" })).toBeInTheDocument()
  })

  it("keeps technical details folded under «Detalhe técnico»", () => {
    render(<IGRPInlineError message="Falhou." details="502 Bad Gateway" />)
    const summary = screen.getByText("Detalhe técnico")
    expect(summary.tagName).toBe("SUMMARY")
    expect(summary.closest("details")).not.toHaveAttribute("open")
  })
})
