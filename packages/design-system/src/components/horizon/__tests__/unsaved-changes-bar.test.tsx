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

  it("keeps both buttons in one group, so a narrow bar never splits them across lines", () => {
    // At 375 px the status text and two loose buttons wrapped: «Guardar» fell alone onto a second line.
    render(<IGRPUnsavedChangesBar submitLabel="Guardar" onCancel={() => {}} />)
    const cancel = screen.getByRole("button", { name: "Cancelar" })
    const primary = screen.getByRole("button", { name: "Guardar" })
    const group = cancel.parentElement!
    expect(primary.parentElement).toBe(group)
    expect(group).not.toHaveAttribute("data-slot", "unsaved-changes-bar")
    expect(screen.getByRole("status").parentElement).toBe(group.parentElement)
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
