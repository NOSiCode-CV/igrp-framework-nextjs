import { describe, expect, it, vi } from "vitest"
import userEvent from "@testing-library/user-event"
import { act, render, screen, within } from "@testing-library/react"

import { IGRPWizard, type IGRPWizardProps } from "../wizard.js"

const steps: IGRPWizardProps["steps"] = [
  { id: "conta", title: "Dados da conta", description: "Nome e descrição" },
  { id: "cliente", title: "Cliente OAuth", description: "Escolha um cliente do tipo «Máquina»." },
  { id: "scopes", title: "Âmbitos (scopes)", description: "Permissões da conta", optional: true },
]

function renderWizard(props: Partial<IGRPWizardProps> = {}) {
  return render(
    <IGRPWizard steps={steps} current="cliente" orientation="vertical" {...props}>
      {props.children ?? <p>conteúdo</p>}
    </IGRPWizard>
  )
}

describe("IGRPWizard steps", () => {
  it("marks completed, current and later steps, each with «Etapa n de m»", () => {
    const { container } = renderWizard()
    const done = screen.getByRole("button", { name: /Etapa 1 de 3: Dados da conta.*concluída/ })
    expect(done).toBeInTheDocument()
    const current = container.querySelector('[aria-current="step"]')
    expect(current).toHaveTextContent("Etapa 2 de 3: Cliente OAuth")
    expect(current).not.toHaveTextContent("concluída")
    const later = container.querySelector('[aria-disabled="true"]')
    expect(later).toHaveTextContent("Etapa 3 de 3: Âmbitos (scopes)")
    expect(later?.className ?? "").not.toMatch(/opacity/)
  })

  it("calls onStepChange only for completed steps", async () => {
    const onStepChange = vi.fn()
    const { container } = renderWizard({ onStepChange })
    await userEvent.click(screen.getByRole("button", { name: /Dados da conta/ }))
    expect(onStepChange).toHaveBeenCalledWith("conta")
    await userEvent.click(container.querySelector('[aria-disabled="true"]') as HTMLElement)
    await userEvent.click(container.querySelector('[aria-current="step"]') as HTMLElement)
    expect(onStepChange).toHaveBeenCalledTimes(1)
  })

  it("shows «!» and the field count for steps with errors", () => {
    const { container, rerender } = renderWizard({ stepErrors: { cliente: 1 } })
    const current = container.querySelector('[aria-current="step"]') as HTMLElement
    expect(within(current).getByText("!")).toBeInTheDocument()
    expect(screen.getAllByText("1 campo por corrigir").length).toBeGreaterThan(0)
    rerender(
      <IGRPWizard steps={steps} current="cliente" orientation="vertical" stepErrors={{ cliente: 3 }}>
        <p>conteúdo</p>
      </IGRPWizard>
    )
    expect(screen.getAllByText("3 campos por corrigir").length).toBeGreaterThan(0)
  })

  it("marks optional steps", () => {
    renderWizard()
    expect(screen.getByText("(opcional)")).toBeInTheDocument()
  })

  it("renders without an app-level TooltipProvider", () => {
    renderWizard()
    expect(screen.getByText("conteúdo")).toBeInTheDocument()
  })
})

describe("IGRPWizard content", () => {
  it("renders the current step's title as a focusable h2 and its description", () => {
    renderWizard()
    const h2 = screen.getByRole("heading", { level: 2, name: "Cliente OAuth" })
    expect(h2).toHaveAttribute("tabindex", "-1")
    expect(screen.getAllByText("Escolha um cliente do tipo «Máquina».").length).toBeGreaterThan(0)
  })

  it("moves focus to the h2 when current changes, not on mount", () => {
    const { rerender } = renderWizard({ current: "conta" })
    expect(document.activeElement).toBe(document.body)
    rerender(
      <IGRPWizard steps={steps} current="cliente" orientation="vertical">
        <p>conteúdo</p>
      </IGRPWizard>
    )
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 2, name: "Cliente OAuth" }))
  })
})

describe("IGRPWizard footer", () => {
  it("renders Anterior, Cancelar and the next button with default labels", async () => {
    const back = vi.fn()
    const cancel = vi.fn()
    const next = vi.fn()
    renderWizard({
      footer: { back: { onClick: back }, cancel: { onClick: cancel }, next: { label: "Continuar", onClick: next } },
    })
    await userEvent.click(screen.getByRole("button", { name: "Anterior" }))
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    await userEvent.click(screen.getByRole("button", { name: "Continuar" }))
    expect(back).toHaveBeenCalledOnce()
    expect(cancel).toHaveBeenCalledOnce()
    expect(next).toHaveBeenCalledOnce()
  })

  it("omits back and cancel when they are not given", () => {
    renderWizard({ footer: { next: { label: "Continuar", onClick: () => {} } } })
    expect(screen.queryByRole("button", { name: "Anterior" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Cancelar" })).not.toBeInTheDocument()
  })

  it("shows pendingLabel and ignores clicks while next.pending", async () => {
    const next = vi.fn()
    renderWizard({
      footer: { next: { label: "Criar conta", onClick: next, pending: true, pendingLabel: "A criar a conta…" } },
    })
    const button = screen.getByRole("button", { name: "A criar a conta…" })
    expect(button).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(button)
    expect(next).not.toHaveBeenCalled()
  })

  it("stays pending while the promise from next.onClick runs", async () => {
    let resolve!: () => void
    const next = vi.fn(() => new Promise<void>((r) => (resolve = r)))
    renderWizard({ footer: { next: { label: "Criar conta", onClick: next, pendingLabel: "A criar a conta…" } } })
    await userEvent.click(screen.getByRole("button", { name: "Criar conta" }))
    expect(screen.getByRole("button", { name: "A criar a conta…" })).toHaveAttribute("aria-disabled", "true")
    await act(async () => resolve())
    expect(screen.getByRole("button", { name: "Criar conta" })).not.toHaveAttribute("aria-disabled")
  })

  it("reports a rejected next.onClick and leaves pending", async () => {
    const report = vi.fn()
    vi.stubGlobal("reportError", report)
    const error = new Error("falhou")
    renderWizard({ footer: { next: { label: "Criar conta", onClick: () => Promise.reject(error) } } })
    await userEvent.click(screen.getByRole("button", { name: "Criar conta" }))
    expect(report).toHaveBeenCalledWith(error)
    expect(screen.getByRole("button", { name: "Criar conta" })).not.toHaveAttribute("aria-disabled")
    vi.unstubAllGlobals()
  })
})

describe("IGRPWizard orientation", () => {
  it("auto: compact view below md with «Etapa n de m» and the next step", () => {
    const { container } = renderWizard({ orientation: "auto" })
    const compact = container.querySelector('[data-slot="wizard-compact"]') as HTMLElement
    expect(compact.className).toMatch(/md:hidden/)
    expect(compact).toHaveTextContent("Etapa 2 de 3")
    expect(compact).toHaveTextContent("a seguir: Âmbitos (scopes)")
    const list = container.querySelector('[data-slot="wizard-steps"]') as HTMLElement
    expect(list.className).toMatch(/max-md:hidden/)
    expect(list.className).toMatch(/lg:/)
  })

  it("vertical and horizontal have no compact view", () => {
    const { container, rerender } = renderWizard()
    expect(container.querySelector('[data-slot="wizard-compact"]')).toBeNull()
    expect(container.querySelector('[data-slot="wizard"]')).toHaveAttribute("data-orientation", "vertical")
    rerender(
      <IGRPWizard steps={steps} current="cliente" orientation="horizontal">
        <p>conteúdo</p>
      </IGRPWizard>
    )
    expect(container.querySelector('[data-slot="wizard-compact"]')).toBeNull()
    expect(container.querySelector('[data-slot="wizard"]')).toHaveAttribute("data-orientation", "horizontal")
  })
})
