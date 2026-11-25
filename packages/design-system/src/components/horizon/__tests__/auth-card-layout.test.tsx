import { describe, expect, it } from "vitest"
import { render, screen, within } from "@testing-library/react"

import { IGRPAuthCardLayout } from "../auth-card-layout.js"

// Canvas «Horizon Templates v3», board «IGRPAuthCardLayout» (and T20/T21 invite screens).
const steps = [
  { id: "conta", title: "Conta" },
  { id: "dados", title: "Dados" },
  { id: "confirmar", title: "Confirmar" },
]

describe("IGRPAuthCardLayout", () => {
  it("has a top bar with the brand and the controls in their own «Preferências» region, and one main", () => {
    render(
      <IGRPAuthCardLayout
        brand={{ logo: <svg data-testid="logo" />, name: "Centro de Aplicações" }}
        controls={<button type="button">PT</button>}
        title="Criar a sua conta"
      >
        <form />
      </IGRPAuthCardLayout>
    )
    const banner = screen.getByRole("banner")
    expect(within(banner).getByText("Centro de Aplicações")).toBeInTheDocument()
    expect(within(banner).getByTestId("logo")).toBeInTheDocument()
    const prefs = within(banner).getByRole("region", { name: "Preferências" })
    expect(within(prefs).getByRole("button", { name: "PT" })).toBeInTheDocument()
    expect(screen.getAllByRole("main")).toHaveLength(1)
    expect(within(screen.getByRole("main")).queryByRole("button", { name: "PT" })).toBeNull()
  })

  it("renders eyebrow, the h1 title, description, children and footer inside the main card", () => {
    render(
      <IGRPAuthCardLayout
        eyebrow="Convite de Marta Silva · Ministério das Finanças"
        title="Criar a sua conta"
        description="Confirme os dados."
        footer={<a href="/login">Iniciar sessão</a>}
      >
        <label>
          Nome completo <input />
        </label>
      </IGRPAuthCardLayout>
    )
    const main = screen.getByRole("main")
    expect(within(main).getByRole("heading", { level: 1, name: "Criar a sua conta" })).toBeInTheDocument()
    expect(within(main).getByText("Convite de Marta Silva · Ministério das Finanças")).toBeInTheDocument()
    expect(within(main).getByText("Confirme os dados.")).toBeInTheDocument()
    expect(within(main).getByLabelText("Nome completo")).toBeInTheDocument()
    expect(within(main).getByRole("link", { name: "Iniciar sessão" })).toBeInTheDocument()
  })

  it("caps the card at 440 px and keeps 16 px gutters", () => {
    const { container } = render(
      <IGRPAuthCardLayout title="Entrar">
        <form />
      </IGRPAuthCardLayout>
    )
    expect(container.querySelector("[data-slot=auth-card]")).toHaveClass("max-w-[440px]", "w-full")
    expect(screen.getByRole("main")).toHaveClass("px-4")
  })

  it("shows «Etapa n de m» and decorative dots whose state is shape: done, current, future", () => {
    const { container } = render(
      <IGRPAuthCardLayout title="Criar a sua conta" steps={steps} current="dados">
        <form />
      </IGRPAuthCardLayout>
    )
    expect(screen.getByText("Etapa 2 de 3")).toBeInTheDocument()
    const dots = container.querySelector("[data-slot=auth-card-steps]")!
    expect(dots).toHaveAttribute("aria-hidden", "true")
    const states = [...dots.querySelectorAll("[data-state]")].map((d) => d.getAttribute("data-state"))
    expect(states).toEqual(["done", "current", "future"])
    expect(dots.querySelector("[data-state=done] svg")).not.toBeNull()
    expect(dots.innerHTML).not.toMatch(/opacity/)
  })

  it("shows the «* obrigatório» legend only when required", () => {
    const { rerender } = render(
      <IGRPAuthCardLayout title="Entrar">
        <form />
      </IGRPAuthCardLayout>
    )
    expect(screen.queryByText(/obrigatório/)).toBeNull()
    rerender(
      <IGRPAuthCardLayout title="Entrar" required>
        <form />
      </IGRPAuthCardLayout>
    )
    expect(screen.getByText(/obrigatório/)).toHaveTextContent("* obrigatório")
  })

  it("does not steal focus on first render without an error", () => {
    const { rerender } = render(
      <IGRPAuthCardLayout title="Entrar">
        <input aria-label="Email" />
      </IGRPAuthCardLayout>
    )
    screen.getByLabelText("Email").focus()
    rerender(
      <IGRPAuthCardLayout title="Entrar" description="Outro texto">
        <input aria-label="Email" />
      </IGRPAuthCardLayout>
    )
    expect(screen.queryByRole("alert")).toBeNull()
    expect(screen.getByLabelText("Email")).toHaveFocus()
  })

  it("moves focus to the alert when an error appears and when it changes", () => {
    const { rerender } = render(
      <IGRPAuthCardLayout title="Convite">
        <input aria-label="Email" />
      </IGRPAuthCardLayout>
    )
    rerender(
      <IGRPAuthCardLayout title="Convite" error="Este convite já não é válido">
        <input aria-label="Email" />
      </IGRPAuthCardLayout>
    )
    const alert = screen.getByRole("alert")
    expect(alert).toHaveTextContent("Este convite já não é válido")
    expect(alert).toHaveAttribute("tabindex", "-1")
    expect(alert).toHaveFocus()
    expect(alert).toHaveClass("border-destructive")
    expect(alert.querySelector("svg")).toHaveAttribute("aria-hidden", "true")

    screen.getByLabelText("Email").focus()
    rerender(
      <IGRPAuthCardLayout title="Convite" error="O código expirou">
        <input aria-label="Email" />
      </IGRPAuthCardLayout>
    )
    expect(screen.getByRole("alert")).toHaveFocus()
  })

  it("focuses an error already present on first render", () => {
    render(
      <IGRPAuthCardLayout title="Convite" error="Este convite já não é válido">
        <form />
      </IGRPAuthCardLayout>
    )
    expect(screen.getByRole("alert")).toHaveFocus()
  })
})
