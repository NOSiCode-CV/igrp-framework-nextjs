import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { IGRPButton } from "../button.js"

// Canvas board «Botão»: «A processar» keeps the fill and is aria-busy; «Desativado» is aria-disabled with a reason.
describe("IGRPButton · canvas", () => {
  it("loading keeps the full fill (no opacity) and is aria-busy", () => {
    render(<IGRPButton loading>Guardar</IGRPButton>)
    const button = screen.getByRole("button")
    expect(button).toHaveAttribute("aria-busy", "true")
    expect(button).toHaveAttribute("aria-disabled", "true")
    expect(button.className).not.toMatch(/opacity-50/)
  })

  it("icon-only loading keeps the fill and is aria-busy", () => {
    render(<IGRPButton size="icon" aria-label="Mais ações" loading />)
    const button = screen.getByRole("button")
    expect(button).toHaveAttribute("aria-busy", "true")
    expect(button.className).not.toMatch(/opacity-50/)
  })

  it("disabledReason: focusable, aria-disabled, reason as description, clicks ignored", async () => {
    const onClick = vi.fn()
    render(
      <IGRPButton disabled disabledReason="Preencha o nome" onClick={onClick}>
        Guardar alterações
      </IGRPButton>
    )
    const button = screen.getByRole("button", { name: "Guardar alterações" })
    expect(button).not.toBeDisabled()
    expect(button).toHaveAttribute("aria-disabled", "true")
    expect(button).toHaveAccessibleDescription("Preencha o nome")
    expect(button).toHaveClass("bg-muted", "text-muted-foreground", "border-transparent", "cursor-not-allowed")
    button.focus()
    expect(button).toHaveFocus()
    await userEvent.click(button)
    await userEvent.keyboard("{Enter}")
    expect(onClick).not.toHaveBeenCalled()
  })

  it("disabledReason is ignored while not disabled", () => {
    render(<IGRPButton disabledReason="Preencha o nome">Guardar</IGRPButton>)
    const button = screen.getByRole("button")
    expect(button).not.toHaveAttribute("aria-disabled")
    expect(button).not.toHaveAccessibleDescription("Preencha o nome")
  })

  it("without a reason, disabled is aria-disabled and stays focusable", () => {
    render(<IGRPButton disabled>Guardar</IGRPButton>)
    expect(screen.getByRole("button")).not.toBeDisabled()
    expect(screen.getByRole("button")).toHaveAttribute("aria-disabled", "true")
  })
})
