/**
 * IGRPSwitch with `onSave` (DS v4, ticket 06): the switch saves the moment it changes,
 * says so while it saves, and reverts with the reason when the save fails.
 */
import { describe, expect, it, vi } from "vitest"
import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { FormProvider, useForm } from "react-hook-form"

import { IGRPSwitch } from "../switch.js"

function deferred() {
  let resolve!: () => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<void>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

describe("IGRPSwitch onSave", () => {
  it("marks the row busy and announces «A guardar…» while saving", async () => {
    const save = deferred()
    render(<IGRPSwitch label="Notificações por email" onSave={() => save.promise} />)

    const control = screen.getByRole("switch", { name: "Notificações por email" })
    await userEvent.click(control)

    expect(control).toHaveAttribute("aria-checked", "true")
    expect(screen.getByRole("group")).toHaveAttribute("aria-busy", "true")
    expect(screen.getByRole("status")).toHaveTextContent("A guardar…")
  })

  it("announces «Preferência guardada.» and keeps the new value when the save succeeds", async () => {
    const onCheckedChange = vi.fn()
    render(<IGRPSwitch label="Alertas" onSave={async () => {}} onCheckedChange={onCheckedChange} />)

    const control = screen.getByRole("switch", { name: "Alertas" })
    await userEvent.click(control)

    expect(await screen.findByText("Preferência guardada.")).toHaveAttribute("role", "status")
    expect(control).toHaveAttribute("aria-checked", "true")
    expect(screen.getByRole("group")).not.toHaveAttribute("aria-busy")
    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })

  it("reverts, shows the reason on the row and keeps focus when the save fails", async () => {
    const save = deferred()
    const onCheckedChange = vi.fn()
    render(<IGRPSwitch label="Alertas" defaultChecked onSave={() => save.promise} onCheckedChange={onCheckedChange} />)

    const control = screen.getByRole("switch", { name: "Alertas" })
    await userEvent.click(control)
    expect(control).toHaveAttribute("aria-checked", "false")

    await act(async () => save.reject("Sem ligação ao servidor."))

    expect(control).toHaveAttribute("aria-checked", "true")
    // Board «Switch»: the failure is said in the row's polite status, not in an alert.
    expect(screen.getByRole("status")).toHaveTextContent("Sem ligação ao servidor.")
    expect(control).toHaveAccessibleDescription("Sem ligação ao servidor.")
    expect(control).toHaveAttribute("aria-invalid", "true")
    expect(control).toHaveFocus()
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  it("shows a generic reason, never an Error's technical text", async () => {
    render(<IGRPSwitch label="Alertas" onSave={() => Promise.reject(new TypeError("Failed to fetch"))} />)

    await userEvent.click(screen.getByRole("switch", { name: "Alertas" }))

    expect(
      (await screen.findByText("Não foi possível guardar. Tente de novo.")).closest("[role=status]")
    ).not.toBeNull()
  })

  it("ignores further toggles while a save is pending", async () => {
    const save = deferred()
    const onSave = vi.fn(() => save.promise)
    render(<IGRPSwitch label="Alertas" onSave={onSave} />)

    const control = screen.getByRole("switch", { name: "Alertas" })
    await userEvent.click(control)
    await userEvent.click(control)

    expect(onSave).toHaveBeenCalledTimes(1)
    expect(control).toHaveAttribute("aria-checked", "true")
  })

  it("saves on change even inside a react-hook-form form, without binding to it", async () => {
    function Wrapper() {
      const form = useForm({ defaultValues: { alertas: false } })
      return (
        <FormProvider {...form}>
          <IGRPSwitch name="alertas" label="Alertas" onSave={async () => {}} />
        </FormProvider>
      )
    }
    render(<Wrapper />)

    await userEvent.click(screen.getByRole("switch", { name: "Alertas" }))

    expect(await screen.findByRole("status")).toHaveTextContent("Preferência guardada.")
  })

  it("keeps the saved value when a controlled caller does not update checked", async () => {
    render(<IGRPSwitch label="Alertas" checked={false} onSave={async () => {}} />)

    const control = screen.getByRole("switch", { name: "Alertas" })
    await userEvent.click(control)

    expect(await screen.findByText("Preferência guardada.")).toBeInTheDocument()
    expect(control).toHaveAttribute("aria-checked", "true")
  })

  it("keeps the helper text described next to the save error", async () => {
    render(<IGRPSwitch label="Alertas" helperText="Um email por pedido." onSave={() => Promise.reject("Sem rede.")} />)

    const control = screen.getByRole("switch", { name: "Alertas" })
    await userEvent.click(control)

    await screen.findByText("Sem rede.")
    expect(control).toHaveAccessibleDescription("Sem rede. Um email por pedido.")
  })

  it("does not call onCheckedChange when the save settles after unmount", async () => {
    const save = deferred()
    const onCheckedChange = vi.fn()
    const { unmount } = render(
      <IGRPSwitch label="Alertas" onSave={() => save.promise} onCheckedChange={onCheckedChange} />
    )

    await userEvent.click(screen.getByRole("switch", { name: "Alertas" }))
    unmount()
    await act(async () => save.resolve())

    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  it("renders no status region without onSave", () => {
    render(<IGRPSwitch label="Alertas" />)

    expect(screen.queryByRole("status")).not.toBeInTheDocument()
  })
})
