import { describe, it, expect, vi, afterEach } from "vitest"
import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"

import { IGRPCodeField, type IGRPCodeFieldProps } from "../code-field.js"

function Controlled(props: Partial<IGRPCodeFieldProps>) {
  const [code, setCode] = useState("")
  return (
    <IGRPCodeField
      {...props}
      value={code}
      onValueChange={(next) => {
        setCode(next)
        props.onValueChange?.(next)
      }}
    />
  )
}

describe("IGRPCodeField", () => {
  afterEach(() => vi.useRealTimers())

  it("is one labelled numeric one-time-code input with the catalog help", () => {
    render(<Controlled />)
    const input = screen.getByRole("textbox", { name: "Código de verificação" })
    expect(input).toHaveAttribute("inputmode", "numeric")
    expect(input).toHaveAttribute("autocomplete", "one-time-code")
    expect(Number(input.getAttribute("maxlength"))).toBeGreaterThan(6)
    expect(input).toHaveAccessibleDescription("Pode colar o código; espaços e hífenes são ignorados.")
    expect(screen.getAllByRole("textbox")).toHaveLength(1)
  })

  it("strips spaces, hyphens and other non-digits and keeps at most `length` digits", async () => {
    const onValueChange = vi.fn()
    const user = userEvent.setup()
    render(<Controlled length={4} onValueChange={onValueChange} />)
    const input = screen.getByRole("textbox")
    await user.type(input, "1 2-a34 5")
    expect(input).toHaveValue("1234")
    expect(onValueChange).toHaveBeenLastCalledWith("1234")
  })

  it("accepts a pasted code with separators and calls onComplete once", async () => {
    const onComplete = vi.fn()
    const user = userEvent.setup()
    render(<Controlled onComplete={onComplete} />)
    const input = screen.getByRole("textbox")
    await user.click(input)
    await user.paste("123-456")
    expect(input).toHaveValue("123456")
    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(onComplete).toHaveBeenCalledWith("123456")
    await user.type(input, "7")
    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  it("shows an error with aria-invalid and describes the input with it", () => {
    render(<Controlled error="Código errado." />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input).toHaveAccessibleDescription("Código errado.")
  })

  it("counts down without a live region, then announces once and enables «Reenviar código»", () => {
    vi.useFakeTimers()
    const onResend = vi.fn()
    render(<Controlled resendSeconds={3} onResend={onResend} />)
    const button = screen.getByRole("button", { name: "Reenviar código" })
    expect(button).toHaveAttribute("aria-disabled", "true")
    const ticking = screen.getByText("Pode pedir outro código daqui a 3 segundos.")
    expect(ticking.closest("[role=status],[aria-live]")).toBeNull()
    expect(screen.getByRole("status")).toHaveTextContent("")

    act(() => vi.advanceTimersByTime(1000))
    expect(screen.getByText("Pode pedir outro código daqui a 2 segundos.")).toBeInTheDocument()
    expect(screen.getByRole("status")).toHaveTextContent("")

    act(() => vi.advanceTimersByTime(2000))
    expect(screen.getByRole("status")).toHaveTextContent("Já pode pedir outro código.")
    expect(screen.queryByText(/daqui a/)).toBeNull()
    expect(button).not.toHaveAttribute("aria-disabled")

    fireEvent.click(button)
    expect(onResend).toHaveBeenCalledTimes(1)
    expect(button).toHaveAttribute("aria-disabled", "true")
    expect(screen.getByText("Pode pedir outro código daqui a 3 segundos.")).toBeInTheDocument()
  })

  it("has no resend part without onResend, and takes a label", () => {
    render(<Controlled label="Código" />)
    expect(screen.getByRole("textbox", { name: "Código" })).toBeInTheDocument()
    expect(screen.queryByRole("button")).toBeNull()
  })
})
