import { afterEach, describe, expect, it, vi } from "vitest"
import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPSignInForm, type IGRPSignInResult } from "../sign-in-form.js"

// Canvas board «Iniciar sessão e código de verificação» (WCAG 3.3.8 / 3.3.7).

const INVALID = "Os dados de acesso não estão corretos. Confirme e tente de novo."

function renderForm(
  onSubmit: (v: { username: string; password: string }) => IGRPSignInResult | Promise<IGRPSignInResult>
) {
  render(<IGRPSignInForm forgotPasswordHref="/recuperar-acesso" onSubmit={onSubmit} />)
  return {
    username: screen.getByRole("textbox", { name: "Email ou nome de utilizador" }),
    password: screen.getByLabelText("Palavra-passe") as HTMLInputElement,
    submit: screen.getByRole("button", { name: "Entrar" }),
  }
}

async function fillAndSubmit(user: ReturnType<typeof userEvent.setup>, f: ReturnType<typeof renderForm>) {
  await user.type(f.username, "ana.lopes")
  await user.type(f.password, "segredo1")
  await user.click(f.submit)
}

describe("IGRPSignInForm", () => {
  afterEach(() => vi.useRealTimers())

  it("has the title, the intro, both fields with their autocomplete and the forgot-password link", () => {
    const f = renderForm(() => ({ ok: true }))
    expect(screen.getByRole("heading", { level: 1, name: "Iniciar sessão" })).toBeInTheDocument()
    expect(screen.getByText("Use o email ou o nome de utilizador da sua conta institucional.")).toBeInTheDocument()
    expect(f.username).toHaveAttribute("autocomplete", "username")
    expect(f.password).toHaveAttribute("autocomplete", "current-password")
    expect(f.password).toHaveAttribute("type", "password")
    const link = screen.getByRole("link", { name: "Esqueceu-se da palavra-passe?" })
    expect(link).toHaveAttribute("href", "/recuperar-acesso")
    expect(link.className).toMatch(/underline/)
  })

  it("never blocks paste", async () => {
    const user = userEvent.setup()
    const f = renderForm(() => ({ ok: true }))
    await user.click(f.password)
    await user.paste("colado123")
    expect(f.password).toHaveValue("colado123")
  })

  it("«Mostrar» is a pressed toggle that controls the password, keeps the text and hides it again on submit", async () => {
    const user = userEvent.setup()
    const f = renderForm(() => new Promise(() => {}))
    const show = screen.getByRole("button", { name: "Mostrar" })
    expect(show).toHaveAttribute("aria-pressed", "false")
    expect(show).toHaveAttribute("aria-controls", f.password.id)
    await user.type(f.password, "segredo1")
    await user.click(show)
    expect(show).toHaveAttribute("aria-pressed", "true")
    expect(f.password).toHaveAttribute("type", "text")
    expect(f.password).toHaveValue("segredo1")
    await user.type(f.username, "ana")
    await user.click(f.submit)
    expect(f.password).toHaveAttribute("type", "password")
    expect(show).toHaveAttribute("aria-pressed", "false")
  })

  it("passes username and password to onSubmit", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn(() => ({ ok: true }) as const)
    const f = renderForm(onSubmit)
    await fillAndSubmit(user, f)
    expect(onSubmit).toHaveBeenCalledWith({ username: "ana.lopes", password: "segredo1" })
  })

  it("while submitting: «A entrar…» with aria-busy, keeps focus, fields read-only", async () => {
    const user = userEvent.setup()
    const f = renderForm(() => new Promise(() => {}))
    await fillAndSubmit(user, f)
    const busy = screen.getByRole("button", { name: /A entrar…/ })
    expect(busy).toBe(f.submit)
    expect(busy).toHaveAttribute("aria-busy", "true")
    expect(busy).toHaveFocus()
    expect(f.username).toHaveAttribute("readonly")
    expect(f.password).toHaveAttribute("readonly")
  })

  it("wrong credentials: focused alert that names no field, with the attempts left; username kept, password cleared", async () => {
    const user = userEvent.setup()
    const f = renderForm(async () => ({ error: "invalid", attemptsLeft: 3 }))
    await fillAndSubmit(user, f)
    const alert = await screen.findByRole("alert")
    expect(alert).toHaveTextContent(
      `${INVALID} Tem mais 3 tentativas antes de a conta ficar bloqueada durante 15 minutos.`
    )
    expect(alert).toHaveFocus()
    expect(f.username).toHaveValue("ana.lopes")
    expect(f.password).toHaveValue("")
    expect(f.username).not.toHaveAttribute("aria-invalid", "true")
    expect(f.password).not.toHaveAttribute("aria-invalid", "true")
    expect(f.username).not.toHaveAttribute("readonly")
  })

  it("wrong credentials with one attempt left uses the singular, and without attemptsLeft drops the sentence", async () => {
    const user = userEvent.setup()
    const results: IGRPSignInResult[] = [{ error: "invalid", attemptsLeft: 1 }, { error: "invalid" }]
    const f = renderForm(async () => results.shift()!)
    await fillAndSubmit(user, f)
    expect(await screen.findByRole("alert")).toHaveTextContent(
      `${INVALID} Tem mais 1 tentativa antes de a conta ficar bloqueada durante 15 minutos.`
    )
    await user.type(f.password, "outra")
    await user.click(f.submit)
    await act(async () => {})
    expect(screen.getByRole("alert").textContent).toBe(INVALID)
    expect(screen.getByRole("alert")).toHaveFocus()
  })

  it("locked: says until when, keeps the forgot link, and the button stays aria-disabled until then", async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 1, 13, 52, 0))
    const retryAt = new Date(2026, 11, 1, 14, 5, 0)
    const f = renderForm(async () => ({ error: "locked", retryAt }))
    fireEvent.change(f.username, { target: { value: "ana" } })
    fireEvent.change(f.password, { target: { value: "x" } })
    fireEvent.click(f.submit)
    await act(async () => {})
    const alert = screen.getByRole("alert")
    expect(alert).toHaveTextContent(
      "A conta está bloqueada depois de 5 tentativas falhadas. Pode tentar de novo às 14:05, daqui a 13 minutos. Pode recuperar a palavra-passe já."
    )
    expect(alert).toHaveFocus()
    expect(f.submit).toHaveAttribute("aria-disabled", "true")
    expect(screen.getByRole("link", { name: "Esqueceu-se da palavra-passe?" })).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(13 * 60 * 1000))
    expect(f.submit).not.toHaveAttribute("aria-disabled")
  })

  it("locked for one minute uses the singular", async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 1, 14, 4, 30))
    const f = renderForm(async () => ({ error: "locked", retryAt: new Date(2026, 11, 1, 14, 5, 0) }))
    fireEvent.click(f.submit)
    await act(async () => {})
    expect(screen.getByRole("alert")).toHaveTextContent("Pode tentar de novo às 14:05, daqui a 1 minuto.")
  })

  it("prefills the username (back from the code step) and takes a custom username label", () => {
    render(
      <IGRPSignInForm
        usernameLabel="Email"
        defaultUsername="ana.lopes@gov.cv"
        forgotPasswordHref="/r"
        onSubmit={() => ({ ok: true })}
      />
    )
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveValue("ana.lopes@gov.cv")
  })
})
