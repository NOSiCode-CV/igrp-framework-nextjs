import { describe, expect, it, vi } from "vitest"
import { createRef } from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { z } from "zod"

import { IGRPMoney } from "../money.js"
import { IGRPCurrencyField } from "../input/currency.js"
import { IGRPForm, type IGRPFormHandle } from "../form/index.js"

describe("IGRPMoney", () => {
  it("mostra 1250050 centavos como 12.500$50 e anuncia escudos, nunca o cifrão", () => {
    render(<IGRPMoney cents={1250050} />)
    const shown = screen.getByText("12.500$50")
    expect(shown.closest("[aria-hidden='true']")).not.toBeNull()
    expect(screen.getByText("12.500,50 escudos")).toBeInTheDocument()
  })

  it("escreve os negativos com sinal de menos", () => {
    render(<IGRPMoney cents={-1250050} />)
    expect(screen.getByText("−12.500$50")).toBeInTheDocument()
    expect(screen.getByText("-12.500,50 escudos")).toBeInTheDocument()
  })

  it("mostra o valor em euros só como informação, ao câmbio fixo", () => {
    render(<IGRPMoney cents={11026500} showEuros />)
    expect(screen.getByText("110.265$00")).toBeInTheDocument()
    expect(screen.getByText("≈ 1.000,00 €")).toBeInTheDocument()
  })
})

describe("IGRPCurrencyField", () => {
  it("o nome acessível diz escudos", () => {
    render(<IGRPCurrencyField name="valor" label="Valor" />)
    expect(screen.getByRole("textbox", { name: "Valor em escudos" })).toHaveAttribute("inputmode", "decimal")
  })

  it("escreve-se como número, formata ao sair e guarda em centavos", async () => {
    const onValueChange = vi.fn()
    render(<IGRPCurrencyField name="valor" label="Valor" onValueChange={onValueChange} />)
    const input = screen.getByRole("textbox", { name: "Valor em escudos" })

    await userEvent.type(input, "12500,5")
    expect(input).toHaveValue("12500,5")
    await userEvent.tab()

    expect(input).toHaveValue("12.500$50")
    expect(onValueChange).toHaveBeenLastCalledWith(1250050)
  })

  it("volta ao número simples para editar", async () => {
    render(<IGRPCurrencyField name="valor" label="Valor" defaultValue={1250050} />)
    const input = screen.getByRole("textbox", { name: "Valor em escudos" })
    expect(input).toHaveValue("12.500$50")
    await userEvent.click(input)
    expect(input).toHaveValue("12500,50")
  })

  it("diz o que fazer quando o texto não é um montante", async () => {
    const onValueChange = vi.fn()
    render(<IGRPCurrencyField name="valor" label="Valor" onValueChange={onValueChange} />)
    const input = screen.getByRole("textbox", { name: "Valor em escudos" })
    await userEvent.type(input, "doze")
    await userEvent.tab()

    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input).toHaveAccessibleDescription("Indique um montante, p. ex. 12.500$50.")
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it("dentro do IGRPForm guarda os centavos no valor do formulário", async () => {
    const schema = z.object({ valor: z.number().nullable() })
    const onSubmit = vi.fn()
    render(
      <IGRPForm
        schema={schema}
        formRef={createRef<IGRPFormHandle<typeof schema>>()}
        onSubmit={onSubmit}
        defaultValues={{ valor: null }}
      >
        <IGRPCurrencyField name="valor" label="Valor" />
        <button type="submit">Guardar</button>
      </IGRPForm>
    )
    await userEvent.type(screen.getByRole("textbox", { name: "Valor em escudos" }), "1.250.000")
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ valor: 125000000 }))
    expect(screen.getByRole("textbox", { name: "Valor em escudos" })).toHaveValue("1.250.000$00")
  })
  it("dentro do IGRPForm, Enter no campo submete o montante escrito", async () => {
    const schema = z.object({ valor: z.number().nullable() })
    const onSubmit = vi.fn()
    render(
      <IGRPForm
        schema={schema}
        formRef={createRef<IGRPFormHandle<typeof schema>>()}
        onSubmit={onSubmit}
        defaultValues={{ valor: 1250000 }}
      >
        <IGRPCurrencyField name="valor" label="Valor" />
        <button type="submit">Guardar</button>
      </IGRPForm>
    )
    const input = screen.getByRole("textbox", { name: "Valor em escudos" })
    await userEvent.clear(input)
    await userEvent.type(input, "9000{Enter}")
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ valor: 900000 }))
  })

  it("dentro do IGRPForm, Enter com um texto que não é montante não submete e diz porquê", async () => {
    const schema = z.object({ valor: z.number().nullable() })
    const onSubmit = vi.fn()
    render(
      <IGRPForm
        schema={schema}
        formRef={createRef<IGRPFormHandle<typeof schema>>()}
        onSubmit={onSubmit}
        defaultValues={{ valor: 1250000 }}
      >
        <IGRPCurrencyField name="valor" label="Valor" />
        <button type="submit">Guardar</button>
      </IGRPForm>
    )
    const input = screen.getByRole("textbox", { name: "Valor em escudos" })
    await userEvent.clear(input)
    await userEvent.type(input, "doze{Enter}")
    expect(await screen.findByText("Indique um montante, p. ex. 12.500$50.")).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("dentro do IGRPForm, clicar em Guardar com um texto que não é montante não submete o valor antigo", async () => {
    const schema = z.object({ valor: z.number().nullable() })
    const onSubmit = vi.fn()
    render(
      <IGRPForm
        schema={schema}
        formRef={createRef<IGRPFormHandle<typeof schema>>()}
        onSubmit={onSubmit}
        defaultValues={{ valor: 1250000 }}
      >
        <IGRPCurrencyField name="valor" label="Valor" />
        <button type="submit">Guardar</button>
      </IGRPForm>
    )
    const input = screen.getByRole("textbox", { name: "Valor em escudos" })
    await userEvent.clear(input)
    await userEvent.type(input, "doze")
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    expect(await screen.findByText("Indique um montante, p. ex. 12.500$50.")).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
    // Back in the field, the text is still what was typed, to be corrected.
    await userEvent.click(input)
    expect(input).toHaveValue("doze")
  })
})

describe("IGRPCurrencyField, quadro «Escudos e datas»", () => {
  it("mostra a unidade CVE dentro do campo, sem mudar o nome acessível", () => {
    render(<IGRPCurrencyField name="valor" label="Valor" />)
    const input = screen.getByRole("textbox", { name: "Valor em escudos" })
    const unit = screen.getByText("CVE")
    expect(unit).toHaveAttribute("aria-hidden", "true")
    expect(input.parentElement).toContainElement(unit)
  })

  it("só de leitura: mostra o montante formatado e não passa a editável", async () => {
    render(<IGRPCurrencyField name="valor" label="Valor" defaultValue={1250050} readOnly />)
    const input = screen.getByRole("textbox", { name: "Valor em escudos" })
    expect(input).toHaveAttribute("readonly")
    expect(input).not.toBeDisabled()
    await userEvent.click(input)
    expect(input).toHaveValue("12.500$50")
  })

  it("acima do máximo diz o limite e não guarda o montante", async () => {
    const onValueChange = vi.fn()
    render(<IGRPCurrencyField name="valor" label="Valor" max={50000000} onValueChange={onValueChange} />)
    const input = screen.getByRole("textbox", { name: "Valor em escudos" })
    await userEvent.type(input, "1250000")
    await userEvent.tab()
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input).toHaveAccessibleDescription("O máximo é 500.000$00.")
    expect(onValueChange).not.toHaveBeenCalled()
    await userEvent.clear(input)
    await userEvent.type(input, "500000")
    await userEvent.tab()
    expect(onValueChange).toHaveBeenLastCalledWith(50000000)
    expect(input).not.toHaveAttribute("aria-invalid", "true")
  })

  it("dentro do IGRPForm, acima do máximo não submete", async () => {
    const schema = z.object({ valor: z.number().nullable() })
    const onSubmit = vi.fn()
    render(
      <IGRPForm
        schema={schema}
        formRef={createRef<IGRPFormHandle<typeof schema>>()}
        onSubmit={onSubmit}
        defaultValues={{ valor: 1000000 }}
      >
        <IGRPCurrencyField name="valor" label="Valor" max={50000000} />
        <button type="submit">Guardar</button>
      </IGRPForm>
    )
    const input = screen.getByRole("textbox", { name: "Valor em escudos" })
    await userEvent.clear(input)
    await userEvent.type(input, "1250000")
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    expect(await screen.findByText("O máximo é 500.000$00.")).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
