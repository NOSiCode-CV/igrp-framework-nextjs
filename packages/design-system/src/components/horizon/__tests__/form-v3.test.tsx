import { describe, expect, it, vi } from "vitest"
import { createRef } from "react"
import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { z } from "zod"

import { IGRPForm, type IGRPFormHandle } from "../form/index.js"
import { IGRPFormField } from "../form/form-field.js"
import { IGRPInputText } from "../input/text.js"
import { Input } from "../../primitives/input.js"

const schema = z.object({
  name: z.string().min(2, "Use pelo menos 2 caracteres."),
  email: z.string().email("Indique um email válido."),
})
type Schema = typeof schema

function renderForm(onSubmit = vi.fn()) {
  render(
    <IGRPForm
      schema={schema}
      formRef={createRef<IGRPFormHandle<Schema>>()}
      onSubmit={onSubmit}
      defaultValues={{ name: "", email: "" }}
    >
      <IGRPInputText name="name" label="Nome" />
      <IGRPInputText name="email" label="Email" />
      <button type="submit">Guardar</button>
    </IGRPForm>
  )
  return {
    name: screen.getByRole("textbox", { name: "Nome" }),
    email: screen.getByRole("textbox", { name: "Email" }),
    submit: screen.getByRole("button", { name: "Guardar" }),
  }
}

describe("IGRPForm v3: validação no modo «tocado»", () => {
  it("não mostra erro enquanto se escreve pela primeira vez", async () => {
    const { name } = renderForm()
    await userEvent.type(name, "a")
    expect(name).not.toHaveAttribute("aria-invalid", "true")
    expect(screen.queryByText("Use pelo menos 2 caracteres.")).toBeNull()
  })

  it("mostra o erro ao sair do campo", async () => {
    const { name } = renderForm()
    await userEvent.type(name, "a")
    await userEvent.tab()
    await waitFor(() => expect(name).toHaveAttribute("aria-invalid", "true"))
    expect(screen.getByText("Use pelo menos 2 caracteres.")).toBeInTheDocument()
  })

  it("tira o erro assim que o valor fica certo, sem sair do campo", async () => {
    const { name } = renderForm()
    await userEvent.type(name, "a")
    await userEvent.tab()
    await waitFor(() => expect(name).toHaveAttribute("aria-invalid", "true"))
    await userEvent.click(name)
    await userEvent.type(name, "b")
    await waitFor(() => expect(name).not.toHaveAttribute("aria-invalid", "true"))
    expect(screen.queryByText("Use pelo menos 2 caracteres.")).toBeNull()
  })
})

describe("IGRPForm v3: resumo de erros", () => {
  it("ao submeter com erros, mostra a contagem e recebe o foco", async () => {
    const onSubmit = vi.fn()
    const { submit } = renderForm(onSubmit)
    await userEvent.click(submit)

    const summary = await screen.findByRole("region", { name: "Corrija 2 campos para continuar" })
    await waitFor(() => expect(summary).toHaveFocus())
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("usa o singular com um só campo", async () => {
    const { name, submit } = renderForm()
    await userEvent.type(name, "Ana")
    await userEvent.click(submit)
    expect(await screen.findByRole("region", { name: "Corrija 1 campo para continuar" })).toBeInTheDocument()
  })

  it("cada ligação diz o erro e leva o foco ao campo", async () => {
    const { email, submit } = renderForm()
    await userEvent.click(submit)

    const summary = await screen.findByRole("region", { name: /Corrija/ })
    const links = screen.getAllByRole("link").filter((link) => summary.contains(link))
    expect(links.map((link) => link.textContent)).toEqual([
      "Nome: Use pelo menos 2 caracteres.",
      "Email: Indique um email válido.",
    ])

    await userEvent.click(links[1]!)
    expect(email).toHaveFocus()
  })

  it("a contagem acompanha as correções e o resumo sai quando tudo fica certo", async () => {
    const { name, email, submit } = renderForm()
    await userEvent.click(submit)
    await screen.findByRole("region", { name: "Corrija 2 campos para continuar" })

    await userEvent.type(name, "Ana")
    expect(await screen.findByRole("region", { name: "Corrija 1 campo para continuar" })).toBeInTheDocument()

    await userEvent.type(email, "ana@gov.cv")
    await waitFor(() => expect(screen.queryByRole("region", { name: /Corrija/ })).toBeNull())
  })

  it("um erro posto com setError, sem type, marca o campo sem partir o resumo", async () => {
    const formRef = createRef<IGRPFormHandle<Schema>>()
    render(
      <IGRPForm schema={schema} formRef={formRef} onSubmit={vi.fn()} defaultValues={{ name: "Ana", email: "a@gov.cv" }}>
        <IGRPInputText name="name" label="Nome" />
      </IGRPForm>
    )
    act(() => formRef.current!.setError("name", { message: "Este nome já existe." }))
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Nome" })).toHaveAttribute("aria-invalid", "true"))
  })

  it("liga também os campos do IGRPFormField genérico", async () => {
    const one = z.object({ code: z.string().min(1, "Indique o código.") })
    render(
      <IGRPForm
        schema={one}
        formRef={createRef<IGRPFormHandle<typeof one>>()}
        onSubmit={vi.fn()}
        defaultValues={{ code: "" }}
      >
        <IGRPFormField name="code" label="Código">
          {(field) => <Input {...field} />}
        </IGRPFormField>
        <button type="submit">Guardar</button>
      </IGRPForm>
    )
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    await userEvent.click(await screen.findByRole("link", { name: "Código: Indique o código." }))
    expect(screen.getByRole("textbox", { name: "Código" })).toHaveFocus()
  })
})
