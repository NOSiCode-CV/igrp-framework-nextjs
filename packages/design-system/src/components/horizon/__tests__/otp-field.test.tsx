import { afterEach, describe, expect, it, vi } from "vitest"
import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPOtpField, type IGRPOtpFieldProps } from "../otp-field.js"

// Canvas board «Iniciar sessão e código de verificação», step 2.

function renderOtp(props: Partial<IGRPOtpFieldProps> = {}) {
  const onSubmit = props.onSubmit ?? vi.fn(() => new Promise<never>(() => {}))
  const onResend = props.onResend ?? vi.fn(async () => {})
  render(
    <IGRPOtpField
      name="code"
      length={6}
      destination="ana.lopes@gov.cv"
      expiresIn={600}
      resendAfter={60}
      {...props}
      onSubmit={onSubmit}
      onResend={onResend}
    />
  )
  return {
    onSubmit,
    onResend,
    input: screen.getByRole("textbox", { name: "Código de verificação" }) as HTMLInputElement,
  }
}

describe("IGRPOtpField", () => {
  afterEach(() => vi.useRealTimers())

  it("has the title, the text with length, destination and validity, and one numeric one-time-code input", () => {
    const { input } = renderOtp()
    expect(screen.getByRole("heading", { level: 1, name: "Código de verificação" })).toBeInTheDocument()
    expect(
      screen.getByText("Enviámos um código de 6 algarismos para ana.lopes@gov.cv. É válido durante 10 minutos.")
    ).toBeInTheDocument()
    expect(screen.getAllByRole("textbox")).toHaveLength(1)
    expect(input).toHaveAttribute("autocomplete", "one-time-code")
    expect(input).toHaveAttribute("inputmode", "numeric")
    expect(input).toHaveAttribute("name", "code")
    expect(input).toHaveAccessibleDescription("Pode colar o código; espaços e hífenes são ignorados.")
    expect(screen.getByText("Pode pedir outro código daqui a 60 segundos.")).toBeInTheDocument()
  })

  it("strips spaces and hyphens from a pasted code and never submits on its own", async () => {
    const user = userEvent.setup()
    const { input, onSubmit } = renderOtp()
    await user.click(input)
    await user.paste("482 913")
    expect(input).toHaveValue("482913")
    await user.clear(input)
    await user.paste("482-913")
    expect(input).toHaveValue("482913")
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("submits with «Verificar» and with Enter, and shows «A verificar…» while verifying", async () => {
    const user = userEvent.setup()
    const { input, onSubmit } = renderOtp()
    await user.type(input, "482913{Enter}")
    expect(onSubmit).toHaveBeenLastCalledWith("482913")
    const busy = screen.getByRole("button", { name: /A verificar…/ })
    expect(busy).toHaveAttribute("aria-busy", "true")
  })

  it("asks for the missing digits instead of submitting an incomplete code", async () => {
    const user = userEvent.setup()
    const { input, onSubmit } = renderOtp()
    await user.type(input, "482")
    await user.click(screen.getByRole("button", { name: "Verificar" }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input).toHaveAccessibleDescription("Escreva os 6 algarismos do código.")
    expect(input).toHaveFocus()
  })

  it("wrong code: error under the field, aria-invalid, focus back with the text selected", async () => {
    const user = userEvent.setup()
    const { input } = renderOtp({ onSubmit: async () => ({ error: "invalid" }) })
    await user.type(input, "111111")
    await user.click(screen.getByRole("button", { name: "Verificar" }))
    await act(async () => {})
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input).toHaveAccessibleDescription("O código não está correto. Confirme os 6 algarismos e tente de novo.")
    expect(input).toHaveFocus()
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, 6])
  })

  it("expired: focused error in the card and «Enviar novo código» becomes the primary action", async () => {
    const user = userEvent.setup()
    const { input, onResend } = renderOtp({ onSubmit: async () => ({ error: "expired" }) })
    await user.type(input, "111111")
    await user.click(screen.getByRole("button", { name: "Verificar" }))
    const alert = await screen.findByRole("alert")
    expect(alert).toHaveTextContent("O código expirou. Peça um novo código; o anterior deixa de funcionar.")
    expect(alert).toHaveFocus()
    expect(screen.queryByRole("button", { name: "Verificar" })).toBeNull()
    const send = screen.getByRole("button", { name: "Enviar novo código" })
    expect(send).toHaveAttribute("data-variant", "default")

    await user.click(send)
    expect(onResend).toHaveBeenCalledTimes(1)
    expect(await screen.findByText("Enviámos um novo código para ana.lopes@gov.cv.")).toBeInTheDocument()
    expect(screen.queryByRole("alert")).toBeNull()
    expect(screen.getByRole("button", { name: "Verificar" })).toBeInTheDocument()
    expect(screen.getByText("Pode pedir outro código daqui a 60 segundos.")).toBeInTheDocument()
  })

  it("resent: after the countdown, «Reenviar código» announces the new code and restarts the countdown", async () => {
    vi.useFakeTimers()
    const { onResend } = renderOtp({ resendAfter: 2 })
    act(() => vi.advanceTimersByTime(2000))
    expect(screen.getByText("Já pode pedir outro código.")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Reenviar código" }))
    await act(async () => {})
    expect(onResend).toHaveBeenCalledTimes(1)
    const status = screen.getByText("Enviámos um novo código para ana.lopes@gov.cv.")
    expect(status.closest("[role=status]")).not.toBeNull()
    expect(screen.getByText("Pode pedir outro código daqui a 2 segundos.")).toBeInTheDocument()
  })

  it("«Entrar com outra conta» is a link with href, or calls back", async () => {
    const onSwitchAccount = vi.fn()
    const { unmount } = render(
      <IGRPOtpField
        destination="a@b.cv"
        switchAccountHref="/entrar"
        onSubmit={() => ({ ok: true })}
        onResend={() => {}}
      />
    )
    expect(screen.getByRole("link", { name: "Entrar com outra conta" })).toHaveAttribute("href", "/entrar")
    unmount()
    render(
      <IGRPOtpField
        destination="a@b.cv"
        onSwitchAccount={onSwitchAccount}
        onSubmit={() => ({ ok: true })}
        onResend={() => {}}
      />
    )
    await userEvent.setup().click(screen.getByRole("button", { name: "Entrar com outra conta" }))
    expect(onSwitchAccount).toHaveBeenCalledTimes(1)
  })
})
