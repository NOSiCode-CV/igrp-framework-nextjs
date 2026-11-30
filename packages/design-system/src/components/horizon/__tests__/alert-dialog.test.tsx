import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { act, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPAlertDialog } from "../alert-dialog.js"

// A rejected action goes to reportError, which jsdom turns into an uncaught error that fails the run.
beforeEach(() => {
  vi.stubGlobal("reportError", vi.fn())
})
afterEach(() => {
  vi.unstubAllGlobals()
})

function deferred() {
  let resolve!: () => void
  let reject!: (e: unknown) => void
  const promise = new Promise<void>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

const open = () => userEvent.click(screen.getByRole("button", { name: "Apagar" }))

describe("IGRPAlertDialog", () => {
  it("opens from the trigger slot and closes on a sync action", async () => {
    const onAction = vi.fn()
    render(<IGRPAlertDialog title="Confirmar" trigger={<button>Apagar</button>} onAction={onAction} />)
    expect(screen.queryByRole("alertdialog")).toBeNull()
    await open()
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }))
    expect(onAction).toHaveBeenCalledOnce()
    expect(screen.queryByRole("alertdialog")).toBeNull()
  })

  it("stays open and loading while an async action runs, then closes on resolve", async () => {
    const d = deferred()
    render(<IGRPAlertDialog title="Confirmar" trigger={<button>Apagar</button>} onAction={() => d.promise} />)
    await open()
    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }))
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
    // aria-disabled, not native disabled: the button keeps keyboard focus while pending.
    const action = screen.getByRole("button", { name: /A carregar/ })
    expect(action).toHaveAttribute("aria-disabled", "true")
    expect(action).not.toBeDisabled()
    expect(action).toHaveFocus()
    const cancel = screen.getByRole("button", { name: "Cancelar" })
    expect(cancel).toHaveAttribute("aria-disabled", "true")
    expect(cancel).not.toBeDisabled()
    await act(async () => d.resolve())
    expect(screen.queryByRole("alertdialog")).toBeNull()
  })

  it("ignores cancel, Escape and repeat action clicks while pending", async () => {
    const d = deferred()
    const onAction = vi.fn(() => d.promise)
    const onCancel = vi.fn()
    render(
      <IGRPAlertDialog title="Confirmar" trigger={<button>Apagar</button>} onAction={onAction} onCancel={onCancel} />
    )
    await open()
    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }))
    await userEvent.click(screen.getByRole("button", { name: /A carregar/ }))
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    await userEvent.keyboard("{Escape}")
    expect(onAction).toHaveBeenCalledOnce()
    expect(onCancel).not.toHaveBeenCalled()
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
    await act(async () => d.resolve())
  })

  it("stays open when the async action rejects and shows the catalog error inside, not err.message", async () => {
    const d = deferred()
    render(<IGRPAlertDialog title="Apagar o cliente?" trigger={<button>Apagar</button>} onAction={() => d.promise} />)
    await open()
    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }))
    await act(async () => d.reject(new Error("FK_CLIENT_ORDERS violated")))
    const dialog = screen.getByRole("alertdialog")
    expect(within(dialog).getByRole("alert")).toHaveTextContent("Não foi possível concluir. Tente novamente.")
    expect(screen.queryByText(/FK_CLIENT_ORDERS/)).toBeNull()
    expect(screen.getByRole("button", { name: "Confirmar" })).not.toHaveAttribute("aria-disabled")
  })

  it("hands the rejection to the global error reporting without an unhandled rejection", async () => {
    const reportError = vi.fn()
    vi.stubGlobal("reportError", reportError)
    const d = deferred()
    const error = new Error("boom")
    render(<IGRPAlertDialog open title="Apagar o cliente?" onAction={() => d.promise} />)
    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }))
    await act(async () => d.reject(error))
    expect(reportError).toHaveBeenCalledWith(error)
    vi.unstubAllGlobals()
  })

  it("clears the error when a controlled parent closes it without onOpenChange", async () => {
    const d = deferred()
    const { rerender } = render(<IGRPAlertDialog open title="Apagar o cliente?" onAction={() => d.promise} />)
    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }))
    await act(async () => d.reject(new Error("boom")))
    expect(within(screen.getByRole("alertdialog")).getByRole("alert")).toBeInTheDocument()

    rerender(<IGRPAlertDialog open={false} title="Apagar o cliente?" onAction={() => d.promise} />)
    rerender(<IGRPAlertDialog open title="Apagar o cliente?" onAction={() => d.promise} />)
    expect(within(screen.getByRole("alertdialog")).queryByRole("alert")).toBeNull()
  })

  it("labels the action «Confirmar» by default, or with the app's label", () => {
    const { rerender } = render(<IGRPAlertDialog open title="Apagar o cliente?" />)
    expect(screen.getByRole("button", { name: "Confirmar" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Continuar" })).toBeNull()
    rerender(<IGRPAlertDialog open title="Apagar o cliente?" actionLabel="Apagar cliente" />)
    expect(screen.getByRole("button", { name: "Apagar cliente" })).toBeInTheDocument()
  })

  it('renders the deprecated iconPlacement="end" as "start" (icon still shown)', () => {
    render(<IGRPAlertDialog open title="Confirmar" iconPlacement="end" iconName="Trash" />)
    expect(screen.getByRole("alertdialog").querySelector("svg")).not.toBeNull()
  })
})
