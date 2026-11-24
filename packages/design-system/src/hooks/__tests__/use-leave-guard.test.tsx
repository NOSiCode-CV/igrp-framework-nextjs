import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { useIGRPLeaveGuard } from "../use-leave-guard.js"

function Page({
  dirty,
  onLinkClick,
  onAnswer,
}: {
  dirty: boolean
  onLinkClick?: () => void
  onAnswer?: (leave: boolean) => void
}) {
  const { dialog, confirmLeave } = useIGRPLeaveGuard(dirty)
  return (
    <>
      <button type="button" onClick={() => void confirmLeave().then(onAnswer)}>
        Cancelar
      </button>
      <a
        href="/departamentos"
        onClick={(e) => {
          e.preventDefault() // stands in for next/link's client-side navigation
          onLinkClick?.()
        }}
      >
        Departamentos
      </a>
      <a href="https://example.org/x" onClick={(e) => e.preventDefault()}>
        Fora
      </a>
      {dialog}
    </>
  )
}

function fireBeforeUnload() {
  const event = new Event("beforeunload", { cancelable: true })
  window.dispatchEvent(event)
  return event
}

describe("useIGRPLeaveGuard", () => {
  it("does nothing while clean", async () => {
    const onLinkClick = vi.fn()
    const onAnswer = vi.fn()
    render(<Page dirty={false} onLinkClick={onLinkClick} onAnswer={onAnswer} />)
    expect(fireBeforeUnload().defaultPrevented).toBe(false)
    await userEvent.click(screen.getByRole("link", { name: "Departamentos" }))
    expect(onLinkClick).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole("alertdialog")).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    await waitFor(() => expect(onAnswer).toHaveBeenCalledWith(true))
  })

  it("warns on tab close or reload while dirty", () => {
    render(<Page dirty />)
    expect(fireBeforeUnload().defaultPrevented).toBe(true)
  })

  it("stops an in-app link and asks, with focus on «Continuar a editar»", async () => {
    const onLinkClick = vi.fn()
    render(<Page dirty onLinkClick={onLinkClick} />)
    await userEvent.click(screen.getByRole("link", { name: "Departamentos" }))
    expect(onLinkClick).not.toHaveBeenCalled()
    expect(await screen.findByRole("alertdialog", { name: "Sair sem guardar?" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Continuar a editar" })).toHaveFocus()
  })

  it("«Continuar a editar» stays on the page", async () => {
    const onLinkClick = vi.fn()
    render(<Page dirty onLinkClick={onLinkClick} />)
    await userEvent.click(screen.getByRole("link", { name: "Departamentos" }))
    await userEvent.click(await screen.findByRole("button", { name: "Continuar a editar" }))
    expect(screen.queryByRole("alertdialog")).toBeNull()
    expect(onLinkClick).not.toHaveBeenCalled()
  })

  it("«Sair sem guardar» follows the link, once", async () => {
    const onLinkClick = vi.fn()
    render(<Page dirty onLinkClick={onLinkClick} />)
    await userEvent.click(screen.getByRole("link", { name: "Departamentos" }))
    await userEvent.click(await screen.findByRole("button", { name: "Sair sem guardar" }))
    expect(onLinkClick).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole("alertdialog")).toBeNull()
  })

  it("leaves links to other origins to beforeunload", async () => {
    render(<Page dirty />)
    await userEvent.click(screen.getByRole("link", { name: "Fora" }))
    expect(screen.queryByRole("alertdialog")).toBeNull()
  })

  it("confirmLeave resolves with the answer, for a Cancel button", async () => {
    const onAnswer = vi.fn()
    render(<Page dirty onAnswer={onAnswer} />)
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    await userEvent.click(await screen.findByRole("button", { name: "Sair sem guardar" }))
    await waitFor(() => expect(onAnswer).toHaveBeenLastCalledWith(true))

    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    await userEvent.click(await screen.findByRole("button", { name: "Continuar a editar" }))
    await waitFor(() => expect(onAnswer).toHaveBeenLastCalledWith(false))
    expect(onAnswer).toHaveBeenCalledTimes(2)
  })
})
