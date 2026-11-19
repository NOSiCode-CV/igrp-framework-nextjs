import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { IGRPAlertDialog } from "../alert-dialog.js"
import { IGRPButton } from "../button.js"

// Ticket 03: the destructive button is a solid fill now. Its colour is gated by
// tokens-contrast.test.ts; this file covers what the user does with it.
describe("destructive action", () => {
  it("is a button reached by Tab, announced by its verb and object, and fired by Enter", async () => {
    const onClick = vi.fn()
    render(
      <IGRPButton variant="destructive" onClick={onClick}>
        Eliminar utilizador
      </IGRPButton>
    )
    await userEvent.tab()
    const button = screen.getByRole("button", { name: "Eliminar utilizador" })
    expect(button).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    expect(onClick).toHaveBeenCalledOnce()
  })

  it("is never the default focus of a destructive dialog", async () => {
    render(
      <IGRPAlertDialog
        variant="destructive"
        title="Eliminar utilizador?"
        actionLabel="Eliminar utilizador"
        trigger={<button>Abrir</button>}
      />
    )
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }))
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus()
    expect(screen.getByRole("button", { name: "Eliminar utilizador" })).not.toHaveFocus()
  })
})
