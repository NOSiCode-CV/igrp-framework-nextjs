import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPAlertDialog } from "../alert-dialog.js"

// Canvas «Horizon DS v3 — Fundações e componentes», board «Confirmações»: typed confirmation, and
// «Templates v3» / «Application Center v3»: a reason that goes to the audit log.
describe("IGRPAlertDialog · typed confirmation", () => {
  const renderDialog = (onAction = vi.fn()) => {
    render(
      <IGRPAlertDialog
        open
        variant="destructive"
        title="Eliminar o perfil «Gestor de aplicações»?"
        description="12 utilizadores perdem as permissões deste perfil."
        actionLabel="Eliminar perfil"
        confirmText="GESTOR_APPS"
        onAction={onAction}
      />
    )
    return onAction
  }

  it("keeps the action aria-disabled and focusable until the code matches exactly", async () => {
    const onAction = renderDialog()
    const action = screen.getByRole("button", { name: "Eliminar perfil" })
    expect(action).toHaveAttribute("aria-disabled", "true")
    const field = screen.getByRole("textbox", { name: "Escreva GESTOR_APPS para confirmar" })
    expect(field).toHaveAttribute("autocomplete", "off")

    await userEvent.type(field, "gestor_apps")
    await userEvent.click(action)
    expect(onAction).not.toHaveBeenCalled()
    expect(screen.getByText("Escreva GESTOR_APPS exatamente, com maiúsculas.")).toBeInTheDocument()

    await userEvent.clear(field)
    await userEvent.type(field, " GESTOR_APPS ")
    expect(action).not.toHaveAttribute("aria-disabled")
    await userEvent.click(action)
    expect(onAction).toHaveBeenCalledWith({ reason: undefined })
  })

  it("no message while typing; the mismatch shows after leaving the field", async () => {
    renderDialog()
    const field = screen.getByRole("textbox", { name: "Escreva GESTOR_APPS para confirmar" })
    await userEvent.type(field, "GEST")
    expect(screen.queryByText(/exatamente/)).toBeNull()
    await userEvent.tab()
    expect(screen.getByText("Escreva GESTOR_APPS exatamente, com maiúsculas.")).toBeInTheDocument()
    expect(field).toHaveAttribute("aria-invalid", "true")
  })

  it("shows the code with a Copy button", () => {
    renderDialog()
    expect(screen.getByRole("button", { name: "Copiar" })).toBeInTheDocument()
  })
})

describe("IGRPAlertDialog · reason", () => {
  it("a required reason blocks the action until it is filled, and reaches onAction", async () => {
    const onAction = vi.fn()
    render(
      <IGRPAlertDialog open title="Desativar a conta?" actionLabel="Desativar" reason="required" onAction={onAction} />
    )
    const action = screen.getByRole("button", { name: "Desativar" })
    await userEvent.click(action)
    expect(onAction).not.toHaveBeenCalled()
    expect(screen.getByText("Indique o motivo.")).toBeInTheDocument()
    await userEvent.type(screen.getByRole("textbox", { name: "Motivo" }), "Saiu da entidade")
    await userEvent.click(action)
    expect(onAction).toHaveBeenCalledWith({ reason: "Saiu da entidade" })
  })

  it("an optional reason is labelled as optional", () => {
    render(<IGRPAlertDialog open title="Revogar?" reason="optional" onAction={() => {}} />)
    expect(screen.getByRole("textbox", { name: "Motivo (opcional)" })).toBeInTheDocument()
  })
})
