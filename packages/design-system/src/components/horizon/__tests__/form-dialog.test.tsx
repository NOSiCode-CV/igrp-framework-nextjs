import { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPDialogFormFooter, IGRPFormDialog } from "../form-dialog.js"

// Canvas «Horizon DS v3 — Padrões», board «Diálogo de formulário» (P1).
type HarnessProps = {
  dirty?: boolean
  pending?: boolean
  reason?: string
  onSubmit?: () => void
  onAddAnother?: () => void
  size?: "sm" | "md" | "lg" | "xl"
}

function Harness({ dirty = false, pending = false, reason, onSubmit, onAddAnother, size }: HarnessProps) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Abrir
      </button>
      <IGRPFormDialog
        open={open}
        onOpenChange={setOpen}
        title="Novo departamento"
        description="Os campos com * são obrigatórios."
        size={size}
        dirtyGuard
        dirty={dirty}
        footer={
          <IGRPDialogFormFooter
            form="dept-form"
            submitLabel="Criar departamento"
            pendingLabel="A criar…"
            pending={pending}
            submitDisabledReason={reason}
            onSubmitAndAddAnother={onAddAnother}
            onCancel={() => setOpen(false)}
          />
        }
      >
        <form
          id="dept-form"
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit?.()
          }}
        >
          <label htmlFor="nome">Nome</label>
          <input id="nome" />
        </form>
      </IGRPFormDialog>
    </>
  )
}

const openDialog = async () => {
  await userEvent.click(screen.getByRole("button", { name: "Abrir" }))
  return screen.getByRole("dialog", { name: "Novo departamento" })
}

describe("IGRPFormDialog", () => {
  it("renders title, description, body and footer; focuses the first field on open", async () => {
    render(<Harness />)
    const dialog = await openDialog()
    expect(dialog).toHaveAccessibleDescription("Os campos com * são obrigatórios.")
    await waitFor(() => expect(screen.getByLabelText("Nome")).toHaveFocus())
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeInTheDocument()
  })

  it("applies the fixed width for each size", async () => {
    render(<Harness size="lg" />)
    const dialog = await openDialog()
    expect(dialog).toHaveAttribute("data-size", "lg")
    expect(dialog.className).toContain("md:max-w-[720px]")
  })

  it("closes with Esc and returns focus to the trigger", async () => {
    render(<Harness />)
    await openDialog()
    await userEvent.keyboard("{Escape}")
    expect(screen.queryByRole("dialog")).toBeNull()
    await waitFor(() => expect(screen.getByRole("button", { name: "Abrir" })).toHaveFocus())
  })

  it("blocks close (Esc, X, cancel) while pending", async () => {
    render(<Harness pending />)
    await openDialog()
    await userEvent.keyboard("{Escape}")
    expect(screen.getByRole("dialog", { name: "Novo departamento" })).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Fechar" }))
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    expect(screen.getByRole("dialog", { name: "Novo departamento" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /A criar…/ })).toHaveAttribute("aria-disabled", "true")
  })

  it("with dirtyGuard and unsaved changes, Esc asks «Sair sem guardar?» focused on «Continuar a editar»", async () => {
    render(<Harness dirty />)
    await openDialog()
    await userEvent.keyboard("{Escape}")
    const confirm = screen.getByRole("alertdialog", { name: "Sair sem guardar?" })
    expect(confirm).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole("button", { name: "Continuar a editar" })).toHaveFocus())

    // Esc in the confirmation = keep editing
    await userEvent.keyboard("{Escape}")
    expect(screen.queryByRole("alertdialog")).toBeNull()
    expect(screen.getByRole("dialog", { name: "Novo departamento" })).toBeInTheDocument()

    // Cancel also goes through the guard; «Sair sem guardar» closes
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    await userEvent.click(screen.getByRole("button", { name: "Sair sem guardar" }))
    expect(screen.queryByRole("dialog")).toBeNull()
  })

  it("closes straight away when nothing changed", async () => {
    render(<Harness />)
    await openDialog()
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    expect(screen.queryByRole("alertdialog")).toBeNull()
    expect(screen.queryByRole("dialog")).toBeNull()
  })
})

describe("IGRPDialogFormFooter", () => {
  it("submits the form by id", async () => {
    const onSubmit = vi.fn()
    render(<Harness onSubmit={onSubmit} />)
    await openDialog()
    await userEvent.click(screen.getByRole("button", { name: "Criar departamento" }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it("submitDisabledReason keeps the button focusable, aria-disabled, described by the visible reason", async () => {
    const onSubmit = vi.fn()
    render(<Harness onSubmit={onSubmit} reason="Indique o código para guardar." />)
    await openDialog()
    const submit = screen.getByRole("button", { name: "Criar departamento" })
    expect(submit).toHaveAttribute("aria-disabled", "true")
    expect(submit).not.toBeDisabled()
    expect(submit).toHaveAccessibleDescription("Indique o código para guardar.")
    expect(screen.getByText("Indique o código para guardar.")).toBeVisible()
    await userEvent.click(submit)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("optional «Criar e adicionar outro» calls its handler and submits", async () => {
    const onSubmit = vi.fn()
    const onAddAnother = vi.fn()
    render(<Harness onSubmit={onSubmit} onAddAnother={onAddAnother} />)
    await openDialog()
    await userEvent.click(screen.getByRole("button", { name: "Criar e adicionar outro" }))
    expect(onAddAnother).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it("hides «Criar e adicionar outro» without a handler", async () => {
    render(<Harness />)
    await openDialog()
    expect(screen.queryByRole("button", { name: "Criar e adicionar outro" })).toBeNull()
  })

  // Canvas (ScopedPicker, M22, M06): «375 px · ecrã inteiro»; the design system's narrow-screen
  // breakpoint is 768 px (md), as for the 44 px controls. It was 640 px (sm).
  it("is full screen below 768 px, and its width applies from 768 px", async () => {
    render(<Harness size="lg" />)
    const dialog = await openDialog()
    const classes = dialog.className.split(/\s+/)
    expect(classes).toEqual(expect.arrayContaining(["max-md:h-dvh", "max-md:max-w-none", "md:max-w-[720px]"]))
    expect(classes.filter((c) => c.startsWith("max-sm:"))).toEqual([])
    const footer = dialog.querySelector('[data-igrp-slot="dialog-form-footer"]')!
    expect(footer.className).toContain("md:flex-row")
  })
})
