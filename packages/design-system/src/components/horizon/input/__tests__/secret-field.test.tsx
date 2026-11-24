import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPSecretField } from "../secret-field.js"

const SECRET = "s3cr3t-value-123"

describe("IGRPSecretField", () => {
  let writeText: ReturnType<typeof vi.fn>
  beforeEach(() => {
    writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true })
  })
  afterEach(() => vi.useRealTimers())

  it("masks the value by default and gives it the accessible text «Segredo oculto»", () => {
    render(<IGRPSecretField label="Segredo do cliente" value={SECRET} />)
    const group = screen.getByRole("group", { name: "Segredo do cliente" })
    expect(group).not.toHaveTextContent(SECRET)
    expect(group).toHaveTextContent("Segredo oculto")
  })

  // The name changes («Mostrar» → «Ocultar»), so no aria-pressed: a pressed button whose name also changes reads wrong.
  it("shows and hides the value; the button says what it will do", async () => {
    const user = userEvent.setup()
    render(<IGRPSecretField label="Segredo do cliente" value={SECRET} />)
    const toggle = screen.getByRole("button", { name: "Mostrar" })
    expect(toggle).not.toHaveAttribute("aria-pressed")
    await user.click(toggle)
    expect(screen.getByRole("group", { name: "Segredo do cliente" })).toHaveTextContent(SECRET)
    const hide = screen.getByRole("button", { name: "Ocultar" })
    expect(hide).toHaveAttribute("aria-controls")
    await user.click(hide)
    expect(screen.getByRole("group", { name: "Segredo do cliente" })).not.toHaveTextContent(SECRET)
  })

  it("copies the full value while masked and announces «Copiado» in a status", async () => {
    const onCopy = vi.fn()
    render(<IGRPSecretField label="Segredo do cliente" value={SECRET} onCopy={onCopy} />)
    await act(async () => {
      screen.getByRole("button", { name: "Copiar" }).click()
    })
    expect(writeText).toHaveBeenCalledWith(SECRET)
    expect(onCopy).toHaveBeenCalledWith(SECRET)
    expect(screen.getByRole("status")).toHaveTextContent("Copiado")
  })

  it("clears the «Copiado» status after a while", async () => {
    vi.useFakeTimers()
    render(<IGRPSecretField label="Segredo do cliente" value={SECRET} />)
    await act(async () => {
      screen.getByRole("button", { name: "Copiar" }).click()
    })
    expect(screen.getByRole("status")).toHaveTextContent("Copiado")
    act(() => vi.advanceTimersByTime(3000))
    expect(screen.getByRole("status")).toHaveTextContent("")
  })

  it("describes the value with the catalog help, overridable, and takes a copy label", () => {
    const { rerender } = render(<IGRPSecretField label="Segredo do cliente" value={SECRET} />)
    expect(screen.getByRole("group")).toHaveAccessibleDescription(/O botão Copiar copia sempre o valor completo/)
    rerender(
      <IGRPSecretField label="Segredo do cliente" value={SECRET} helperText="Guarde-o já." copyLabel="Copiar segredo" />
    )
    expect(screen.getByRole("group")).toHaveAccessibleDescription("Guarde-o já.")
    expect(screen.getByRole("button", { name: "Copiar segredo" })).toBeInTheDocument()
  })
})
