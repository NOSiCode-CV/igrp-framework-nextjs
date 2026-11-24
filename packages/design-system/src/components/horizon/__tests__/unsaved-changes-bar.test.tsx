import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { IGRPUnsavedChangesBar } from "../unsaved-changes-bar.js"

describe("IGRPUnsavedChangesBar", () => {
  it("says «Alterações por guardar» only when dirty", () => {
    const { rerender } = render(<IGRPUnsavedChangesBar submitLabel="Criar departamento" onCancel={() => {}} />)
    expect(screen.getByRole("status")).toHaveTextContent(/^$/)
    rerender(<IGRPUnsavedChangesBar dirty submitLabel="Criar departamento" onCancel={() => {}} />)
    expect(screen.getByRole("status")).toHaveTextContent("Alterações por guardar")
  })

  it("has Cancelar and a primary named by the caller", async () => {
    const onCancel = vi.fn()
    const onSubmit = vi.fn()
    render(<IGRPUnsavedChangesBar dirty submitLabel="Criar departamento" onCancel={onCancel} onSubmit={onSubmit} />)
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    await userEvent.click(screen.getByRole("button", { name: "Criar departamento" }))
    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it("submits the form it names when there is no onSubmit", () => {
    render(<IGRPUnsavedChangesBar submitLabel="Guardar" formId="f" onCancel={() => {}} />)
    const primary = screen.getByRole("button", { name: "Guardar" })
    expect(primary).toHaveAttribute("type", "submit")
    expect(primary).toHaveAttribute("form", "f")
  })

  it("while pending, both buttons stay focusable but disabled, and the primary says the pending label", async () => {
    const onCancel = vi.fn()
    const onSubmit = vi.fn()
    render(
      <IGRPUnsavedChangesBar
        dirty
        pending
        submitLabel="Criar departamento"
        pendingLabel="A criar…"
        onCancel={onCancel}
        onSubmit={onSubmit}
      />
    )
    const cancel = screen.getByRole("button", { name: "Cancelar" })
    const primary = screen.getByRole("button", { name: /A criar…/ })
    for (const button of [cancel, primary]) {
      expect(button).toHaveAttribute("aria-disabled", "true")
      expect(button).not.toBeDisabled()
      await userEvent.click(button)
    }
    expect(onCancel).not.toHaveBeenCalled()
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
