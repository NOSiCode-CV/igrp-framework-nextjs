import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { z } from "zod"

import { IGRPForm } from "../form/index.js"
import { IGRPInputNumber } from "../input/number.js"
import { IGRPInputPassword } from "../input/password.js"
import { IGRPInputPhone } from "../input/phone.js"
import { IGRPInputSearch } from "../input/search.js"
import { IGRPInputText } from "../input/text.js"
import { IGRPInputTime } from "../input/time.js"
import { IGRPInputUrl } from "../input/url.js"
import { IGRPTextarea } from "../input/textarea.js"

type FieldProps = { label?: string; error?: string; disabled?: boolean; disabledReason?: string; helperText?: string }

// The text-entry family (ticket 07). Each renders a control labelled «Campo».
const family: Array<[string, (p: FieldProps) => React.ReactElement]> = [
  ["IGRPInputText", (p) => <IGRPInputText name="campo" label="Campo" {...p} />],
  ["IGRPTextarea", (p) => <IGRPTextarea name="campo" label="Campo" {...p} />],
  ["IGRPInputPassword", (p) => <IGRPInputPassword name="campo" label="Campo" {...p} />],
  ["IGRPInputUrl", (p) => <IGRPInputUrl name="campo" label="Campo" {...p} />],
  ["IGRPInputNumber", (p) => <IGRPInputNumber name="campo" label="Campo" {...p} />],
  ["IGRPInputTime", (p) => <IGRPInputTime name="campo" label="Campo" {...p} />],
  ["IGRPInputPhone", (p) => <IGRPInputPhone name="campo" label="Campo" {...p} />],
  ["IGRPInputSearch", (p) => <IGRPInputSearch name="campo" label="Campo" {...p} />],
]

const control = () => screen.getByLabelText("Campo") as HTMLInputElement

describe.each(family)("%s (campo v4)", (_name, Field) => {
  it("liga o erro por aria-describedby, com um ícone que não é anunciado", () => {
    render(Field({ error: "Valor inválido" }))

    expect(control()).toHaveAccessibleDescription("Valor inválido")
    const alert = screen.getByRole("alert")
    expect(alert).toHaveTextContent(/^Valor inválido$/)
    expect(alert.querySelector("svg[aria-hidden='true']")).not.toBeNull()
  })

  it("desativado com motivo: continua focável, aria-disabled, e diz porquê", async () => {
    const user = userEvent.setup()
    render(Field({ disabled: true, disabledReason: "Só o gestor pode alterar", helperText: "Ajuda" }))

    const input = control()
    expect(input).toHaveAttribute("aria-disabled", "true")
    expect(input).not.toBeDisabled()
    expect(input).toHaveAccessibleDescription("Só o gestor pode alterar")

    await user.tab()
    expect(input).toHaveFocus()

    const before = input.value
    await user.type(input, "12")
    expect(input.value).toBe(before)
  })

  it("desativado com motivo: fica fora dos dados do formulário e Enter não o submete", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((e: React.FormEvent<HTMLFormElement>) => e.preventDefault())
    render(<form onSubmit={onSubmit}>{Field({ disabled: true, disabledReason: "Bloqueado" })}</form>)

    expect(new FormData(control().form!).has("campo")).toBe(false)
    await user.click(control())
    await user.keyboard("{Enter}")
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("sem rótulo nem mensagem, não reserva a linha (campo em linha com um botão)", () => {
    const { container } = render(Field({ label: undefined }))
    expect(container.querySelector("[data-slot='field-message']")).toBeNull()
  })

  it("sem rótulo, a mensagem continua a aparecer e ligada", () => {
    render(Field({ label: undefined, error: "Valor inválido" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Valor inválido")
  })

  it("com rótulo, reserva a linha mesmo sem mensagem", () => {
    const { container } = render(Field({}))
    expect(container.querySelector("[data-slot='field-message']")).not.toBeNull()
  })

  it("desativado sem motivo continua a ser disabled", () => {
    render(Field({ disabled: true }))

    expect(control()).toBeDisabled()
  })
})

describe("IGRPInputText dentro do IGRPForm (campo v4)", () => {
  const schema = z.object({ nif: z.string().min(9, "Escreva os 9 algarismos") })

  it("liga o erro do formulário com ícone e o motivo de desativação", async () => {
    const user = userEvent.setup()
    render(
      <IGRPForm schema={schema} formRef={{ current: null }} onSubmit={vi.fn()} defaultValues={{ nif: "" }}>
        <IGRPInputText name="nif" label="NIF" inputMode="numeric" />
        <IGRPInputText name="outro" label="Outro" disabled disabledReason="Preenchido pelo serviço" />
        <button type="submit">Enviar</button>
      </IGRPForm>
    )

    const outro = screen.getByLabelText("Outro")
    expect(outro).toHaveAttribute("aria-disabled", "true")
    expect(outro).toHaveAccessibleDescription("Preenchido pelo serviço")

    await user.click(screen.getByRole("button", { name: "Enviar" }))

    const nif = await screen.findByRole("textbox", { name: "NIF" })
    expect(nif).toHaveAccessibleDescription("Escreva os 9 algarismos")
    expect(nif).toHaveAttribute("inputmode", "numeric")
    expect(screen.getByRole("alert").querySelector("svg[aria-hidden='true']")).not.toBeNull()
  })
})

describe("identificadores e códigos", () => {
  it('nenhum campo da família usa type="number" (usa-se inputMode="numeric")', () => {
    const dir = join(__dirname, "..", "input")
    const files = readdirSync(dir, { recursive: true })
      .map(String)
      .filter((f) => f.endsWith(".tsx") && !f.includes("__tests__"))
      .map((f) => join(dir, f))
      .filter((f) => statSync(f).isFile())

    expect(files.length).toBeGreaterThan(10)
    const offenders = files.filter((f) => /type=["{]*"?number"/.test(readFileSync(f, "utf8")))
    expect(offenders).toEqual([])
  })
})
