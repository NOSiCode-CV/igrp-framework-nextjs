import { describe, expect, it, vi } from "vitest"
import { createRef } from "react"
import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { z } from "zod"

import { IGRPDateField } from "../input/date-field.js"
import { IGRPForm, type IGRPFormHandle } from "../form/index.js"

const field = () => screen.getByRole("textbox", { name: "Data de nascimento" })

describe("IGRPDateField", () => {
  it("escreve-se à mão com as barras a entrar sozinhas e guarda em ISO 8601", async () => {
    const onValueChange = vi.fn()
    render(<IGRPDateField name="nascimento" label="Data de nascimento" onValueChange={onValueChange} />)
    await userEvent.type(field(), "10112026")
    expect(field()).toHaveValue("10/11/2026")
    expect(onValueChange).toHaveBeenLastCalledWith("2026-11-10")
  })

  it("mostra o dia por extenso por baixo, para confirmar", async () => {
    render(<IGRPDateField name="nascimento" label="Data de nascimento" defaultValue="2026-11-10" />)
    expect(field()).toHaveValue("10/11/2026")
    expect(field()).toHaveAccessibleDescription("terça-feira, 10 de novembro de 2026")
  })

  it("uma data impossível diz porquê ao sair do campo", async () => {
    render(<IGRPDateField name="nascimento" label="Data de nascimento" />)
    await userEvent.type(field(), "31112026")
    expect(field()).not.toHaveAttribute("aria-invalid", "true")
    await userEvent.tab()
    expect(field()).toHaveAttribute("aria-invalid", "true")
    expect(field()).toHaveAccessibleDescription("Novembro tem 30 dias.")
  })

  it("um mês que não existe e uma data por acabar dizem porquê", async () => {
    render(<IGRPDateField name="nascimento" label="Data de nascimento" />)
    await userEvent.type(field(), "10132026")
    await userEvent.tab()
    expect(field()).toHaveAccessibleDescription("O mês vai de 1 a 12.")

    await userEvent.clear(field())
    await userEvent.type(field(), "1011")
    await userEvent.tab()
    expect(field()).toHaveAccessibleDescription("Escreva a data como dd/mm/aaaa.")
  })

  it("as datas fora do intervalo dizem o limite", async () => {
    render(<IGRPDateField name="nascimento" label="Data de nascimento" min="2026-01-01" max="2026-12-31" />)
    await userEvent.type(field(), "31122025")
    await userEvent.tab()
    expect(field()).toHaveAccessibleDescription("Indique uma data a partir de 01/01/2026.")

    await userEvent.clear(field())
    await userEvent.type(field(), "01012027")
    await userEvent.tab()
    expect(field()).toHaveAccessibleDescription("Indique uma data até 31/12/2026.")
  })

  it("passar pelo campo não apaga uma data guardada fora do intervalo", async () => {
    const onValueChange = vi.fn()
    render(
      <IGRPDateField
        name="nascimento"
        label="Data de nascimento"
        defaultValue="2025-06-01"
        min="2026-01-01"
        onValueChange={onValueChange}
      />
    )
    await userEvent.click(field())
    await userEvent.tab()
    expect(field()).toHaveAccessibleDescription("Indique uma data a partir de 01/01/2026.")
    expect(field()).toHaveValue("01/06/2025")
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it("depois do erro, o erro sai assim que a data fica certa", async () => {
    render(<IGRPDateField name="nascimento" label="Data de nascimento" />)
    await userEvent.type(field(), "31112026")
    await userEvent.tab()
    await userEvent.clear(field())
    await userEvent.type(field(), "30112026")
    expect(field()).not.toHaveAttribute("aria-invalid", "true")
  })

  it("o calendário abre pelo botão com a data atual, com a semana a começar à segunda", async () => {
    render(<IGRPDateField name="nascimento" label="Data de nascimento" defaultValue="2026-11-10" />)
    expect(
      screen.getByRole("button", { name: "Escolher data, terça-feira, 10 de novembro de 2026" })
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: /Escolher data/ }))
    const grid = await screen.findByRole("grid")
    // The weekday names are hidden from assistive tech; each day says its own weekday.
    const [first] = within(grid).getAllByRole("gridcell")
    expect(within(first!).getByRole("button")).toHaveAccessibleName(/^segunda-feira/i)
  })

  it("escolher um dia no calendário escreve a data e devolve o foco ao campo", async () => {
    const onValueChange = vi.fn()
    render(
      <IGRPDateField
        name="nascimento"
        label="Data de nascimento"
        defaultValue="2026-11-10"
        onValueChange={onValueChange}
      />
    )
    await userEvent.click(screen.getByRole("button", { name: /Escolher data/ }))
    await userEvent.click(await screen.findByRole("button", { name: /12 de novembro de 2026/ }))
    expect(onValueChange).toHaveBeenLastCalledWith("2026-11-12")
    expect(field()).toHaveValue("12/11/2026")
    await waitFor(() => expect(field()).toHaveFocus())
  })

  it("dentro do IGRPForm o valor do formulário é a data em ISO 8601", async () => {
    const schema = z.object({ nascimento: z.string().nullable() })
    const onSubmit = vi.fn()
    render(
      <IGRPForm
        schema={schema}
        formRef={createRef<IGRPFormHandle<typeof schema>>()}
        onSubmit={onSubmit}
        defaultValues={{ nascimento: null }}
      >
        <IGRPDateField name="nascimento" label="Data de nascimento" />
        <button type="submit">Guardar</button>
      </IGRPForm>
    )
    await userEvent.type(field(), "05072026")
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ nascimento: "2026-07-05" }))
  })
})

describe("IGRPDateField, defeitos da revisão final", () => {
  const schema = z.object({ nascimento: z.string().nullable() })

  it("Enter depois de uma edição por acabar não submete a data antiga e diz porquê", async () => {
    const onSubmit = vi.fn()
    render(
      <IGRPForm
        schema={schema}
        formRef={createRef<IGRPFormHandle<typeof schema>>()}
        onSubmit={onSubmit}
        defaultValues={{ nascimento: "2026-11-10" }}
      >
        <IGRPDateField name="nascimento" label="Data de nascimento" />
        <button type="submit">Guardar</button>
      </IGRPForm>
    )
    await userEvent.type(field(), "{Backspace}{Enter}")
    expect(await screen.findByText("Escreva a data como dd/mm/aaaa.")).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("um ano antes de 1000 não é aceite", async () => {
    const onValueChange = vi.fn()
    render(<IGRPDateField name="nascimento" label="Data de nascimento" onValueChange={onValueChange} />)
    await userEvent.type(field(), "01010026")
    await userEvent.tab()
    expect(field()).toHaveAttribute("aria-invalid", "true")
    expect(field()).toHaveAccessibleDescription("Indique o ano com 4 algarismos, p. ex. 2026.")
    expect(onValueChange).not.toHaveBeenCalledWith("0026-01-01")
  })

  it("reset() do formulário limpa o texto e o erro, mesmo quando o valor não muda", async () => {
    const formRef = createRef<IGRPFormHandle<typeof schema>>()
    render(
      <IGRPForm schema={schema} formRef={formRef} onSubmit={vi.fn()} defaultValues={{ nascimento: null }}>
        <IGRPDateField name="nascimento" label="Data de nascimento" />
      </IGRPForm>
    )
    await userEvent.type(field(), "31022026")
    await userEvent.tab()
    expect(field()).toHaveAttribute("aria-invalid", "true")
    act(() => formRef.current?.reset())
    await waitFor(() => expect(field()).toHaveValue(""))
    expect(field()).not.toHaveAttribute("aria-invalid", "true")
  })

  it("um value novo vindo de fora substitui o texto e limpa o erro", async () => {
    const { rerender } = render(<IGRPDateField name="nascimento" label="Data de nascimento" value={null} />)
    await userEvent.type(field(), "31022026")
    await userEvent.tab()
    rerender(<IGRPDateField name="nascimento" label="Data de nascimento" value="2026-11-10" />)
    expect(field()).toHaveValue("10/11/2026")
    expect(field()).not.toHaveAttribute("aria-invalid", "true")
  })
})

describe("IGRPDateField, quadro «Escudos e datas»", () => {
  it("o campo tem o fundo dos outros campos (card), não o da página", () => {
    render(<IGRPDateField name="nascimento" label="Data de nascimento" />)
    expect(field()).not.toHaveClass("bg-background")
  })

  it("só de leitura: mostra a data, não se edita e não tem o botão do calendário", async () => {
    const onValueChange = vi.fn()
    render(
      <IGRPDateField
        name="nascimento"
        label="Data de nascimento"
        defaultValue="2026-11-10"
        readOnly
        onValueChange={onValueChange}
      />
    )
    expect(field()).toHaveAttribute("readonly")
    expect(field()).not.toBeDisabled()
    expect(field()).toHaveClass("read-only:bg-muted")
    expect(field()).toHaveValue("10/11/2026")
    expect(screen.queryByRole("button")).toBeNull()
    await userEvent.type(field(), "1")
    expect(field()).toHaveValue("10/11/2026")
    expect(onValueChange).not.toHaveBeenCalled()
  })
})
