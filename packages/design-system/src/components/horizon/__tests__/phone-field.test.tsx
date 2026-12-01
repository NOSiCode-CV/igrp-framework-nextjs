import { describe, expect, it, vi } from "vitest"
import { createRef } from "react"
import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { z } from "zod"

import { IGRPPhoneField } from "../input/phone-field.js"
import { IGRPForm, type IGRPFormHandle } from "../form/index.js"

const number = () => screen.getByRole("textbox", { name: "Telemóvel" })
const country = () => screen.getByRole("combobox", { name: /^Indicativo:/ })
const search = () => screen.getByRole("combobox", { name: "Pesquisar país ou indicativo" })
const optionValues = () => screen.getAllByRole("option").map((option) => option.getAttribute("data-value"))

describe("IGRPPhoneField", () => {
  it("tem o indicativo à parte, com +238 primeiro", async () => {
    render(<IGRPPhoneField name="telemovel" label="Telemóvel" />)
    expect(country()).toHaveAccessibleName("Indicativo: Cabo Verde +238")
    expect(country()).toHaveTextContent("+238")
    // The number is a box of its own next to the picker, not part of it.
    expect(country()).not.toContainElement(number())
    await userEvent.click(country())
    const [first] = screen.getAllByRole("option")
    expect(first).toHaveTextContent("Cabo Verde")
    expect(first).toHaveTextContent("+238")
    expect(first).toHaveAttribute("aria-checked", "true")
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
    await waitFor(() => expect(country()).toHaveAccessibleName("Indicativo: Portugal +351"))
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
    expect(country()).toHaveAccessibleName("Indicativo: Cabo Verde +238")
  })
})

describe("IGRPPhoneField, quadro «Morada e telefone»", () => {
  it("mostra primeiro os países da diáspora (CV, PT, US, FR, NL, SN) e depois todos", async () => {
    render(<IGRPPhoneField name="telemovel" label="Telemóvel" />)
    await userEvent.click(country())
    expect(optionValues().slice(0, 7)).toEqual(["CV", "PT", "US", "FR", "NL", "SN", expect.any(String)])
    expect(optionValues().length).toBeGreaterThan(200)
  })

  it("aceita outra lista de países primeiro, e ignora os que não estão em countries", async () => {
    render(
      <IGRPPhoneField
        name="telemovel"
        label="Telemóvel"
        priorityCountries={["PT", "CV", "BR"]}
        countries={["CV", "PT", "ES", "FR"]}
      />
    )
    await userEvent.click(country())
    expect(optionValues()).toEqual(["PT", "CV", "ES", "FR"])
  })

  it("o seletor tem raio 6, fundo card, sem sombra, e o erro só na borda", () => {
    render(<IGRPPhoneField name="telemovel" label="Telemóvel" error="Erro." />)
    const selector = country()
    expect(selector).toHaveClass("rounded-control", "bg-card", "aria-invalid:border-destructive", "h-(--control-h)")
    expect(selector).toHaveAttribute("aria-invalid", "true")
    expect(selector.className).not.toMatch(/bg-background|ring-ring-invalid|rounded-md|(^|\s)shadow/)
    expect(selector.parentElement!.className).not.toMatch(/shadow-xs|rounded-md/)
  })

  it("só de leitura: o número não se edita e o seletor fica com o fundo de só leitura", async () => {
    const onChange = vi.fn()
    render(<IGRPPhoneField name="telemovel" label="Telemóvel" value="+2389912345" readOnly onChange={onChange} />)
    expect(number()).toHaveAttribute("readonly")
    expect(number()).not.toBeDisabled()
    expect(country()).toHaveClass("bg-muted")
    expect(country()).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(country())
    expect(screen.queryByRole("listbox")).toBeNull()
    await userEvent.type(number(), "1")
    expect(onChange).not.toHaveBeenCalled()
  })
})

describe("IGRPPhoneField, seletor de indicativo com pesquisa", () => {
  it("pesquisa pelo nome do país, sem contar com os acentos", async () => {
    render(<IGRPPhoneField name="telemovel" label="Telemóvel" />)
    await userEvent.click(country())
    await userEvent.type(search(), "Cabo")
    expect(optionValues()).toEqual(["CV"])
    await userEvent.clear(search())
    await userEvent.type(search(), "franca")
    expect(optionValues()).toEqual(["FR"])
  })

  it("pesquisa pelo indicativo, com ou sem «+»", async () => {
    render(<IGRPPhoneField name="telemovel" label="Telemóvel" />)
    await userEvent.click(country())
    await userEvent.type(search(), "238")
    expect(optionValues()).toEqual(["CV"])
    await userEvent.clear(search())
    await userEvent.type(search(), "+351")
    expect(optionValues()).toEqual(["PT"])
  })

  it("diz quando a pesquisa não encontra nada", async () => {
    render(<IGRPPhoneField name="telemovel" label="Telemóvel" />)
    await userEvent.click(country())
    await userEvent.type(search(), "zzz")
    expect(screen.queryAllByRole("option")).toHaveLength(0)
    expect(screen.getByText(/zzz/)).toBeInTheDocument()
  })

  it("escolhe o país só com o teclado", async () => {
    const user = userEvent.setup()
    render(<IGRPPhoneField name="telemovel" label="Telemóvel" />)
    await user.tab()
    expect(country()).toHaveFocus()
    await user.keyboard("{Enter}")
    expect(search()).toHaveFocus()
    await user.keyboard("351{Enter}")
    expect(screen.queryByRole("listbox")).toBeNull()
    expect(country()).toHaveAccessibleName("Indicativo: Portugal +351")
    // The number is next: focus goes there, not back to the picker.
    await waitFor(() => expect(number()).toHaveFocus())
  })

  it("dentro do IGRPForm, o país escolhido entra no valor E.164", async () => {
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
    await userEvent.click(country())
    await userEvent.type(search(), "Portugal")
    await userEvent.click(screen.getByRole("option", { name: /Portugal/ }))
    await userEvent.type(number(), "912345678")
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ telemovel: "+351912345678" }))
  })
})

describe("IGRPPhoneField: lista do indicativo (registo 52)", () => {
  it("a lista tem 300 px, como no quadro, sem passar da largura do ecrã", async () => {
    render(<IGRPPhoneField name="tel" label="Telemóvel" defaultCountry="CV" />)
    await userEvent.click(country())
    const list = search().closest("[data-slot='popover-content']")!
    expect(list.className.split(" ")).toContain("w-[300px]")
    expect(list.className).toMatch(/max-w-\[calc\(100vw-2rem\)\]/)
  })
})
