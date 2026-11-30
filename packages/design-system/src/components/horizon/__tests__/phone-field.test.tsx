import { describe, expect, it, vi } from "vitest"
import { createRef } from "react"
import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { z } from "zod"

import { IGRPPhoneField } from "../input/phone-field.js"
import { IGRPForm, type IGRPFormHandle } from "../form/index.js"

const number = () => screen.getByRole("textbox", { name: "Telemóvel" })
const country = () => screen.getByRole("combobox", { name: "Selecionar país" })

describe("IGRPPhoneField", () => {
  it("tem o indicativo à parte, com +238 primeiro", () => {
    render(<IGRPPhoneField name="telemovel" label="Telemóvel" />)
    expect(country()).toHaveValue("CV")
    const options = within(country())
      .getAllByRole("option")
      .filter((option) => option.getAttribute("value"))
    expect(options[0]).toHaveTextContent("+238")
    expect(screen.getByText("+238")).toBeInTheDocument()
  })

  it("escreve o número em grupos e guarda em E.164", async () => {
    const onChange = vi.fn()
    render(<IGRPPhoneField name="telemovel" label="Telemóvel" onChange={onChange} />)
    await userEvent.type(number(), "9912345")
    expect(number()).toHaveValue("991 23 45")
    expect(onChange).toHaveBeenLastCalledWith("+2389912345")
  })

  it("não deixa passar dos 7 algarismos de Cabo Verde", async () => {
    render(<IGRPPhoneField name="telemovel" label="Telemóvel" />)
    await userEvent.type(number(), "991234567")
    expect(number()).toHaveValue("991 23 45")
  })

  it("ao colar com indicativo, o indicativo passa para o seletor", async () => {
    const onChange = vi.fn()
    render(<IGRPPhoneField name="telemovel" label="Telemóvel" onChange={onChange} />)
    await userEvent.click(number())
    await userEvent.paste("+351 912 345 678")
    await waitFor(() => expect(country()).toHaveValue("PT"))
    expect(number()).toHaveValue("912 345 678")
    expect(onChange).toHaveBeenLastCalledWith("+351912345678")
  })

  it("um número curto diz quantos algarismos faltam ao sair do campo", async () => {
    render(<IGRPPhoneField name="telemovel" label="Telemóvel" />)
    await userEvent.type(number(), "99123")
    expect(number()).not.toHaveAttribute("aria-invalid", "true")
    await userEvent.tab()
    expect(number()).toHaveAttribute("aria-invalid", "true")
    expect(number()).toHaveAccessibleDescription("Indique os 7 algarismos do número.")
  })

  it("dentro do IGRPForm o valor é E.164", async () => {
    const schema = z.object({ telemovel: z.string() })
    const onSubmit = vi.fn()
    render(
      <IGRPForm
        schema={schema}
        formRef={createRef<IGRPFormHandle<typeof schema>>()}
        onSubmit={onSubmit}
        defaultValues={{ telemovel: "" }}
      >
        <IGRPPhoneField name="telemovel" label="Telemóvel" />
        <button type="submit">Guardar</button>
      </IGRPForm>
    )
    await userEvent.type(number(), "9912345")
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ telemovel: "+2389912345" }))
  })
})

describe("IGRPPhoneField, defeitos da revisão final", () => {
  it("reset() do formulário limpa o erro do campo", async () => {
    const schema = z.object({ telemovel: z.string() })
    const formRef = createRef<IGRPFormHandle<typeof schema>>()
    render(
      <IGRPForm schema={schema} formRef={formRef} onSubmit={vi.fn()} defaultValues={{ telemovel: "" }}>
        <IGRPPhoneField name="telemovel" label="Telemóvel" />
      </IGRPForm>
    )
    await userEvent.type(number(), "991")
    await userEvent.tab()
    expect(await screen.findByText("Indique os 7 algarismos do número.")).toBeInTheDocument()
    act(() => formRef.current?.reset())
    await waitFor(() => expect(screen.queryByText("Indique os 7 algarismos do número.")).toBeNull())
    await userEvent.click(number())
    await userEvent.tab()
    expect(screen.queryByText("Indique os 7 algarismos do número.")).toBeNull()
  })

  it("colar num campo desativado com motivo não muda o valor", async () => {
    const onChange = vi.fn()
    render(
      <IGRPPhoneField name="telemovel" label="Telemóvel" disabled disabledReason="Bloqueado." onChange={onChange} />
    )
    await userEvent.click(number())
    await userEvent.paste("+351 912 345 678")
    expect(onChange).not.toHaveBeenCalled()
    expect(country()).toHaveValue("CV")
  })
})

describe("IGRPPhoneField, quadro «Morada e telefone»", () => {
  const firstValues = (n: number) =>
    within(country())
      .getAllByRole("option")
      .map((option) => option.getAttribute("value"))
      .filter(Boolean)
      .slice(0, n)

  it("mostra primeiro os países da diáspora (CV, PT, US, FR, NL, SN) e depois todos", () => {
    render(<IGRPPhoneField name="telemovel" label="Telemóvel" />)
    expect(firstValues(7)).toEqual(["CV", "PT", "US", "FR", "NL", "SN", expect.any(String)])
    expect(within(country()).getAllByRole("option").length).toBeGreaterThan(200)
  })

  it("aceita outra lista de países primeiro, e ignora os que não estão em countries", () => {
    render(
      <IGRPPhoneField
        name="telemovel"
        label="Telemóvel"
        priorityCountries={["PT", "CV", "BR"]}
        countries={["CV", "PT", "ES", "FR"]}
      />
    )
    expect(firstValues(4)).toEqual(["PT", "CV", "ES", "FR"])
  })

  it("o seletor tem raio 6, fundo card, sem sombra, e o erro só na borda", () => {
    render(<IGRPPhoneField name="telemovel" label="Telemóvel" error="Erro." />)
    const selector = country().parentElement!
    expect(selector).toHaveClass("rounded-s-control", "bg-card", "has-aria-invalid:border-destructive")
    expect(selector.className).not.toMatch(/bg-background|ring-ring-invalid|rounded-s-md/)
    expect(selector.parentElement!.className).not.toMatch(/shadow-xs|rounded-md/)
  })

  it("só de leitura: o número não se edita e o seletor fica com o fundo de só leitura", async () => {
    const onChange = vi.fn()
    render(<IGRPPhoneField name="telemovel" label="Telemóvel" value="+2389912345" readOnly onChange={onChange} />)
    expect(number()).toHaveAttribute("readonly")
    expect(number()).not.toBeDisabled()
    expect(country().parentElement).toHaveClass("bg-muted")
    await userEvent.type(number(), "1")
    expect(onChange).not.toHaveBeenCalled()
  })
})
