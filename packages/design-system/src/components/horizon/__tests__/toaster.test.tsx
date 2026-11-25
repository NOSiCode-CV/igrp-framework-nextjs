import { useEffect } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { act, render, screen } from "@testing-library/react"
import { toast } from "sonner"

import { IGRPToaster, useIGRPToast } from "../toaster.js"

const probe: { api?: ReturnType<typeof useIGRPToast> } = {}
function Probe() {
  const api = useIGRPToast()
  useEffect(() => {
    probe.api = api
  })
  return null
}
const api = new Proxy({} as ReturnType<typeof useIGRPToast>, { get: (_, key) => probe.api![key as "info"] })

const mount = () =>
  render(
    <>
      <IGRPToaster />
      <Probe />
    </>
  )

/** The duration sonner holds for the toast showing `text`. */
const durationOf = (text: string) =>
  // A dismissed toast has no `duration` in sonner's types: read it from the shown ones only.
  (
    toast.getToasts().find((t) => "title" in t && (t.title === text || t.description === text)) as
      { duration?: number } | undefined
  )?.duration

/** Advance sonner's timers, including its 200 ms exit before unmounting a toast. */
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms))

afterEach(() => {
  act(() => toast.dismiss())
  vi.useRealTimers()
})

describe("IGRPToaster defaults", () => {
  it("closes a plain toast after 5 s, with a close button, at the bottom right", async () => {
    vi.useFakeTimers()
    mount()
    act(() => {
      api.info("Ficheiro anexado.")
    })
    advance(1)
    expect(screen.getByText("Ficheiro anexado.")).toBeInTheDocument()
    expect(document.querySelector("[data-sonner-toaster]")).toHaveAttribute("data-x-position", "right")
    expect(document.querySelector("[data-sonner-toaster]")).toHaveAttribute("data-y-position", "bottom")
    expect(screen.getByRole("button", { name: "Fechar notificação" })).toBeInTheDocument()
    expect(screen.getByRole("region", { name: /^Notificações/ })).toBeInTheDocument()
    expect(document.querySelector("[data-sonner-toast].cn-toast")).not.toBeNull()

    advance(4500)
    expect(screen.getByText("Ficheiro anexado.")).toBeInTheDocument()
    advance(1000)
    expect(screen.queryByText("Ficheiro anexado.")).toBeNull()
  })
})

describe("useIGRPToast", () => {
  it("keeps error toasts and toasts with an action open", () => {
    vi.useFakeTimers()
    mount()
    act(() => {
      api.error("Não foi possível guardar.")
      api.igrpToast({ type: "error", title: "Falhou o envio." })
      api.info("Item arquivado.", { action: { label: "Anular", onClick: () => {} } })
    })
    advance(1)
    advance(60_000)
    expect(screen.getByText("Não foi possível guardar.")).toBeInTheDocument()
    expect(screen.getByText("Falhou o envio.")).toBeInTheDocument()
    expect(screen.getByText("Item arquivado.")).toBeInTheDocument()
    expect(durationOf("Não foi possível guardar.")).toBe(Number.POSITIVE_INFINITY)
    expect(durationOf("Falhou o envio.")).toBe(Number.POSITIVE_INFINITY)
    expect(durationOf("Item arquivado.")).toBe(Number.POSITIVE_INFINITY)
  })

  it("keeps the app's own promise error open too", async () => {
    mount()
    let fail!: (e: unknown) => void
    const promise = new Promise((_, reject) => (fail = reject))
    promise.catch(() => {})
    act(() => {
      api.igrpToast({ promise, error: "O pedido falhou." })
    })
    await act(async () => fail(new Error("boom")))
    expect(await screen.findByText("O pedido falhou.")).toBeInTheDocument()
    expect(durationOf("O pedido falhou.")).toBe(Number.POSITIVE_INFINITY)
  })

  it("shows the catalog text of its type when a toast has neither title nor description", async () => {
    mount()
    act(() => {
      api.igrpToast({ type: "success" })
      api.igrpToast({ type: "error" })
      api.igrpToast({ type: "warning" })
      api.igrpToast({ type: "info" })
    })
    expect(await screen.findByText("Concluído.")).toBeInTheDocument()
    expect(screen.getByText("Não foi possível concluir. Tente novamente.")).toBeInTheDocument()
    expect(screen.getByText("Verifique antes de continuar.")).toBeInTheDocument()
    expect(screen.getByText("Tem uma nova informação.")).toBeInTheDocument()
  })

  it("never shows the rejection's message in the default promise error, and keeps it open", async () => {
    mount()
    let fail!: (e: unknown) => void
    const promise = new Promise((_, reject) => (fail = reject))
    promise.catch(() => {})
    act(() => {
      api.igrpToast({ promise })
    })
    await act(async () => fail(new Error("ECONNREFUSED 10.0.0.1:5432")))
    expect(await screen.findByText("Não foi possível concluir. Tente novamente.")).toBeInTheDocument()
    expect(screen.queryByText(/ECONNREFUSED/)).toBeNull()
    expect(durationOf("Não foi possível concluir. Tente novamente.")).toBe(Number.POSITIVE_INFINITY)
  })

  it("uses a short past-tense success without «!», and no generic title", async () => {
    mount()
    await act(async () => {
      api.igrpToast({ promise: Promise.resolve({ id: 1 }) })
    })
    expect(await screen.findByText("Concluído.")).toBeInTheDocument()

    act(() => {
      api.igrpToast({ type: "success", description: "Pedido enviado." })
    })
    expect(await screen.findByText("Pedido enviado.")).toBeInTheDocument()
    expect(screen.queryByText("Notificação")).toBeNull()
  })
})

describe("repeated toast", () => {
  const toastWith = (text: string) => screen.getByText(text).closest("[data-sonner-toast]")!

  it("counts a repeat with the same id instead of stacking, without touching the read text", () => {
    vi.useFakeTimers()
    mount()
    act(() => {
      api.error("Não foi possível guardar.", { id: "save-client" })
    })
    advance(1)
    const textNode = screen.getByText("Não foi possível guardar.").firstChild
    act(() => {
      api.error("Não foi possível guardar.", { id: "save-client" })
      api.igrpToast({ type: "error", title: "Não foi possível guardar.", id: "save-client" })
    })
    advance(1)
    expect(document.querySelectorAll("[data-sonner-toast]")).toHaveLength(1)
    const counter = screen.getByText("3×")
    expect(counter.closest("[aria-hidden=true]")).not.toBeNull()
    expect(toastWith("Não foi possível guardar.")).toContainElement(counter)
    // Same text node: the live region sees no new text, so the message is not read again.
    expect(screen.getByText("Não foi possível guardar.").firstChild).toBe(textNode)
  })

  it("does not count a loading toast turning into its outcome", () => {
    vi.useFakeTimers()
    mount()
    act(() => {
      api.loading("A guardar…", { id: "save" })
    })
    advance(1)
    act(() => {
      api.success("Guardado.", { id: "save" })
    })
    advance(1)
    expect(screen.getByText("Guardado.")).toBeInTheDocument()
    expect(screen.queryByText(/×$/)).toBeNull()
  })

  it("starts again at one after the toast closes", () => {
    vi.useFakeTimers()
    mount()
    act(() => {
      api.info("Copiado.", { id: "copy" })
      api.info("Copiado.", { id: "copy" })
    })
    advance(1)
    expect(screen.getByText("2×")).toBeInTheDocument()
    advance(6000)
    expect(screen.queryByText("Copiado.")).toBeNull()
    act(() => {
      api.info("Copiado.", { id: "copy" })
    })
    advance(1)
    expect(screen.getByText("Copiado.")).toBeInTheDocument()
    expect(screen.queryByText(/×$/)).toBeNull()
  })
})
