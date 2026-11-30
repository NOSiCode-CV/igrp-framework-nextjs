import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPInlineEdit } from "../inline-edit.js"

// A rejected action goes to reportError, which jsdom turns into an uncaught error that fails the run.
beforeEach(() => {
  vi.stubGlobal("reportError", vi.fn())
})
afterEach(() => {
  vi.unstubAllGlobals()
})

describe("IGRPInlineEdit", () => {
  it("shows the value with a pencil named «Editar {label}»", () => {
    render(<IGRPInlineEdit value="Portal do Cidadão" label="nome" onSave={vi.fn()} />)
    expect(screen.getByText("Portal do Cidadão")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Editar nome" })).toBeInTheDocument()
    expect(screen.queryByRole("textbox")).toBeNull()
  })

  it("renders the value in the given element", () => {
    render(<IGRPInlineEdit as="h1" value="Portal" label="nome" onSave={vi.fn()} />)
    expect(screen.getByRole("heading", { level: 1, name: "Portal" })).toBeInTheDocument()
  })

  it("Enter saves the new value and returns to view mode", async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<IGRPInlineEdit value="Portal" label="nome" onSave={onSave} />)
    await user.click(screen.getByRole("button", { name: "Editar nome" }))
    const field = screen.getByRole("textbox", { name: "nome" })
    expect(field).toHaveFocus()
    await user.clear(field)
    await user.type(field, "Portal novo{Enter}")
    expect(onSave).toHaveBeenCalledWith("Portal novo")
    await waitFor(() => expect(screen.queryByRole("textbox")).toBeNull())
  })

  it("Guardar saves; Cancelar does not", async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<IGRPInlineEdit value="A" label="nome" onSave={onSave} />)
    await user.click(screen.getByRole("button", { name: "Editar nome" }))
    await user.type(screen.getByRole("textbox"), "B")
    await user.click(screen.getByRole("button", { name: "Cancelar" }))
    expect(onSave).not.toHaveBeenCalled()
    await user.click(screen.getByRole("button", { name: "Editar nome" }))
    await user.type(screen.getByRole("textbox"), "C")
    await user.click(screen.getByRole("button", { name: "Guardar" }))
    expect(onSave).toHaveBeenCalledWith("AC")
  })

  it("Esc cancels and returns focus to the pencil", async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<IGRPInlineEdit value="A" label="nome" onSave={onSave} />)
    await user.click(screen.getByRole("button", { name: "Editar nome" }))
    await user.type(screen.getByRole("textbox"), "B{Escape}")
    expect(onSave).not.toHaveBeenCalled()
    expect(screen.queryByRole("textbox")).toBeNull()
    expect(screen.getByRole("button", { name: "Editar nome" })).toHaveFocus()
  })

  it("stays in edit mode with the error when the save rejects, busy while pending", async () => {
    const user = userEvent.setup()
    let reject: (e: Error) => void = () => {}
    const onSave = vi.fn(() => new Promise<void>((_, r) => (reject = r)))
    render(<IGRPInlineEdit value="A" label="nome" onSave={onSave} />)
    await user.click(screen.getByRole("button", { name: "Editar nome" }))
    await user.type(screen.getByRole("textbox"), "B{Enter}")
    expect(screen.getByRole("button", { name: "Guardar" })).toBeDisabled()
    reject(new Error("Nome já existe"))
    // The catalog text, never the raw error message.
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível concluir. Tente novamente.")
    expect(screen.getByRole("textbox")).toHaveValue("AB")
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true")
    expect(screen.getByRole("button", { name: "Guardar" })).toBeEnabled()
  })

  it("validate blocks the save and shows its message", async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<IGRPInlineEdit value="A" label="nome" onSave={onSave} validate={(v) => (v ? undefined : "Obrigatório")} />)
    await user.click(screen.getByRole("button", { name: "Editar nome" }))
    await user.clear(screen.getByRole("textbox"))
    await user.keyboard("{Enter}")
    expect(onSave).not.toHaveBeenCalled()
    expect(screen.getByRole("alert")).toHaveTextContent("Obrigatório")
  })
})
