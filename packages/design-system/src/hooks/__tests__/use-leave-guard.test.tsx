import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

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

beforeEach(() => {
  window.history.replaceState({ __NA: true }, "", "/form")
  // jsdom traverses asynchronously; the tests fire popstate themselves.
  vi.spyOn(window.history, "back").mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

function pressBack() {
  window.dispatchEvent(new PopStateEvent("popstate", { state: { __NA: true } }))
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

  describe("browser Back", () => {
    it("pushes nothing while never dirty", () => {
      const push = vi.spyOn(window.history, "pushState")
      render(<Page dirty={false} />)
      expect(push).not.toHaveBeenCalled()
    })

    it("pushes one trap entry with the current state when dirty", () => {
      const push = vi.spyOn(window.history, "pushState")
      const { rerender } = render(<Page dirty />)
      rerender(<Page dirty />)
      expect(push).toHaveBeenCalledTimes(1)
      expect(push).toHaveBeenCalledWith({ __NA: true, __igrpLeaveGuard: true }, "", window.location.href)
    })

    it("Back opens the dialog; «Continuar a editar» pushes the trap again", async () => {
      const push = vi.spyOn(window.history, "pushState")
      render(<Page dirty />)
      pressBack()
      await userEvent.click(await screen.findByRole("button", { name: "Continuar a editar" }))
      await waitFor(() => expect(push).toHaveBeenCalledTimes(2))
      expect(push).toHaveBeenLastCalledWith({ __NA: true, __igrpLeaveGuard: true }, "", window.location.href)
      expect(window.history.back).not.toHaveBeenCalled()
    })

    it("«Sair sem guardar» goes back once more and does not ask again", async () => {
      render(<Page dirty />)
      pressBack()
      await userEvent.click(await screen.findByRole("button", { name: "Sair sem guardar" }))
      await waitFor(() => expect(window.history.back).toHaveBeenCalledTimes(1))
      expect(fireBeforeUnload().defaultPrevented).toBe(false) // previous entry may be another site
      pressBack() // the browser leaving to the previous page
      expect(screen.queryByRole("alertdialog")).toBeNull()
    })

    it("removes the trap entry once when the form becomes clean", () => {
      const { rerender } = render(<Page dirty />)
      rerender(<Page dirty={false} />)
      expect(window.history.back).toHaveBeenCalledTimes(1)
    })

    it("a guard armed while another removes its trap does not take that back() for Back", async () => {
      function Two({ a, b }: { a: boolean; b: boolean }) {
        const first = useIGRPLeaveGuard(a)
        const second = useIGRPLeaveGuard(b)
        return (
          <>
            {first.dialog}
            {second.dialog}
          </>
        )
      }
      const push = vi.spyOn(window.history, "pushState")
      const { rerender } = render(<Two a b={false} />)
      rerender(<Two a={false} b />) // the form's guard disarms as the result page's arms
      expect(window.history.back).toHaveBeenCalledTimes(1)
      window.history.replaceState({ __NA: true }, "", window.location.href) // the cleanup back() lands
      pressBack()
      await new Promise((r) => setTimeout(r, 0))
      expect(screen.queryByRole("alertdialog")).toBeNull()
      expect(push).toHaveBeenCalledTimes(2) // the second guard pushes its own trap
      pressBack() // now a real Back
      expect(await screen.findByRole("alertdialog")).toBeInTheDocument()
    })

    it("leaves history alone on unmount after a link navigation", () => {
      const { unmount } = render(<Page dirty />)
      window.history.pushState({ __NA: true }, "", "/departamentos") // next/link's push
      unmount()
      expect(window.history.back).not.toHaveBeenCalled()
    })
  })
  describe("disarmThen", () => {
    function Saved({ navigate }: { navigate: () => void }) {
      const [dirty, setDirty] = React.useState(true)
      const guard = useIGRPLeaveGuard(dirty)
      return (
        <button
          type="button"
          onClick={() => {
            setDirty(false)
            guard.disarmThen(navigate)
          }}
        >
          Já guardei
        </button>
      )
    }

    it("navigates only after the trap's cleanup back() lands", async () => {
      const navigate = vi.fn()
      render(<Saved navigate={navigate} />)
      await userEvent.click(screen.getByRole("button", { name: "Já guardei" }))
      expect(window.history.back).toHaveBeenCalledTimes(1)
      expect(navigate).not.toHaveBeenCalled() // a push now would be undone by that back()
      window.history.replaceState({ __NA: true }, "", window.location.href)
      pressBack() // the cleanup back() lands
      expect(navigate).toHaveBeenCalledTimes(1)
    })

    it("navigates at once when there is no trap", async () => {
      const navigate = vi.fn()
      function Clean() {
        const { disarmThen } = useIGRPLeaveGuard(false)
        return (
          <button type="button" onClick={() => disarmThen(navigate)}>
            Sair
          </button>
        )
      }
      render(<Clean />)
      await userEvent.click(screen.getByRole("button", { name: "Sair" }))
      expect(navigate).toHaveBeenCalledTimes(1)
    })
  })
})
