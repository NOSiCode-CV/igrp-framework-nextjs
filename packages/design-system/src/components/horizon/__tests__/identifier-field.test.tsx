import { describe, expect, it, vi } from "vitest"
import { createRef } from "react"
import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { z } from "zod"

import { IGRPForm, type IGRPFormHandle } from "../form/index.js"

import { IGRPIdentifierField, type IGRPIdentifierLookup } from "../input/identifier-field.js"

const field = (name = "NIF") => screen.getByRole("textbox", { name })
const search = () => screen.getByRole("button", { name: "Pesquisar" })

const found: IGRPIdentifierLookup = async () => ({
  status: "found",
  fields: [
    { label: "Nome", value: "Ana Lopes" },
    { label: "Concelho", value: "Praia" },
  ],
})

describe("IGRPIdentifierField", () => {
  it("o botão «Pesquisar» só fica ativo no mínimo de algarismos, e a ajuda diz quantos faltam", async () => {
    render(<IGRPIdentifierField name="nif" label="NIF" documentType="nif" lookup={found} />)
    expect(field()).toHaveAttribute("inputmode", "numeric")
    await userEvent.type(field(), "12345")
    expect(search()).toHaveAttribute("aria-disabled", "true")
    expect(field()).toHaveAccessibleDescription("Faltam 4 algarismos.")

    await userEvent.type(field(), "6789")
    expect(search()).not.toHaveAttribute("aria-disabled")
  })

  it.each([
    ["cni", 13],
    ["passport", 9],
    ["residence", 9],
  ] as const)("o mínimo de %s é %i", async (documentType, min) => {
    render(<IGRPIdentifierField name="doc" label="Documento" documentType={documentType} lookup={found} />)
    await userEvent.type(field("Documento"), "1".repeat(min - 1))
    expect(search()).toHaveAttribute("aria-disabled", "true")
    await userEvent.type(field("Documento"), "1")
    expect(search()).not.toHaveAttribute("aria-disabled")
  })

  it("o CNI guarda a letra do sexo (DL 19/2014, art. 15.º) e recusa outras letras", async () => {
    render(<IGRPIdentifierField name="cni" label="CNI" documentType="cni" lookup={found} />)
    await userEvent.type(field("CNI"), "19900101mx001")
    expect(field("CNI")).toHaveValue("19900101M001")
    expect(field("CNI")).toHaveAccessibleDescription("Falta 1 carácter.")
    await userEvent.type(field("CNI"), "3")
    expect(field("CNI")).toHaveValue("19900101M0013")
    expect(search()).not.toHaveAttribute("aria-disabled")
  })

  it("o NIF só aceita algarismos; o passaporte aceita letras", async () => {
    const { unmount } = render(<IGRPIdentifierField name="nif" label="NIF" documentType="nif" />)
    await userEvent.type(field(), "12a3")
    expect(field()).toHaveValue("123")
    unmount()

    render(<IGRPIdentifierField name="pp" label="Passaporte" documentType="passport" />)
    await userEvent.type(field("Passaporte"), "pa12")
    expect(field("Passaporte")).toHaveValue("PA12")
  })

  it("a pesquisar diz «A pesquisar…» e depois mostra os dados confirmados", async () => {
    let resolve: () => void = () => {}
    const lookup = vi.fn<IGRPIdentifierLookup>(
      () =>
        new Promise(
          (done) => (resolve = () => done({ status: "found", fields: [{ label: "Nome", value: "Ana Lopes" }] }))
        )
    )
    render(<IGRPIdentifierField name="nif" label="NIF" documentType="nif" lookup={lookup} />)
    await userEvent.type(field(), "123456789")
    await userEvent.click(search())

    expect(lookup).toHaveBeenCalledWith("123456789")
    expect(screen.getByRole("status")).toHaveTextContent("A pesquisar…")
    resolve()
    expect(await screen.findByText("Ana Lopes")).toBeInTheDocument()
  })

  it("a pesquisa corre com Enter, nunca sozinha", async () => {
    const lookup = vi.fn(found)
    render(<IGRPIdentifierField name="nif" label="NIF" documentType="nif" lookup={lookup} />)
    await userEvent.type(field(), "123456789")
    expect(lookup).not.toHaveBeenCalled()
    await userEvent.keyboard("{Enter}")
    expect(lookup).toHaveBeenCalledTimes(1)
  })

  it("registo indisponível dá «Por verificar»", async () => {
    render(
      <IGRPIdentifierField name="nif" label="NIF" documentType="nif" lookup={async () => ({ status: "unverified" })} />
    )
    await userEvent.type(field(), "123456789")
    await userEvent.click(search())
    expect(await screen.findByText("Por verificar")).toBeInTheDocument()
  })

  it("uma pesquisa que falha mostra o erro, sem a mensagem do serviço", async () => {
    render(
      <IGRPIdentifierField
        name="nif"
        label="NIF"
        documentType="nif"
        lookup={() => Promise.reject(new Error("HTTP 503"))}
      />
    )
    await userEvent.type(field(), "123456789")
    await userEvent.click(search())
    expect(await screen.findByText("Não foi possível pesquisar. Tente novamente.")).toBeInTheDocument()
    expect(screen.queryByText(/503/)).toBeNull()
  })

  it("mudar o número limpa o resultado", async () => {
    render(<IGRPIdentifierField name="nif" label="NIF" documentType="nif" lookup={found} />)
    await userEvent.type(field(), "123456789")
    await userEvent.click(search())
    await screen.findByText("Ana Lopes")
    await userEvent.type(field(), "{Backspace}")
    expect(screen.queryByText("Ana Lopes")).toBeNull()
  })

  it("dentro do IGRPForm, o rótulo nomeia o campo e o número vai no envio; Enter pesquisa e não submete", async () => {
    const schema = z.object({ nif: z.string() })
    const onSubmit = vi.fn()
    const lookup = vi.fn(found)
    render(
      <IGRPForm
        schema={schema}
        formRef={createRef<IGRPFormHandle<typeof schema>>()}
        onSubmit={onSubmit}
        defaultValues={{ nif: "" }}
      >
        <IGRPIdentifierField name="nif" label="NIF" documentType="nif" lookup={lookup} />
        <button type="submit">Guardar</button>
      </IGRPForm>
    )
    await userEvent.type(field(), "123456789{Enter}")
    expect(lookup).toHaveBeenCalledTimes(1)
    expect(onSubmit).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ nif: "123456789" }))
  })

  it("sem permissão (sem lookup) não há botão", () => {
    render(<IGRPIdentifierField name="nif" label="NIF" documentType="nif" />)
    expect(screen.queryByRole("button", { name: "Pesquisar" })).toBeNull()
  })
})

describe("IGRPIdentifierField, defeitos da revisão final", () => {
  it("reset() do formulário apaga o resultado do número anterior", async () => {
    const schema = z.object({ nif: z.string() })
    const formRef = createRef<IGRPFormHandle<typeof schema>>()
    render(
      <IGRPForm schema={schema} formRef={formRef} onSubmit={vi.fn()} defaultValues={{ nif: "" }}>
        <IGRPIdentifierField name="nif" label="NIF" documentType="nif" lookup={found} />
      </IGRPForm>
    )
    await userEvent.type(field(), "123456789{Enter}")
    expect(await screen.findByText("Ana Lopes")).toBeInTheDocument()
    act(() => formRef.current?.reset())
    await waitFor(() => expect(screen.queryByText("Ana Lopes")).toBeNull())
  })
})

describe("IGRPIdentifierField: resultado ligado ao campo (A11)", () => {
  const describedBy = () => field().getAttribute("aria-describedby")?.split(" ") ?? []

  it("o resultado tem id derivado do campo e entra no aria-describedby, com a ajuda", async () => {
    render(
      <IGRPIdentifierField
        id="doc"
        name="nif"
        label="NIF"
        helperText="O NIF do requerente."
        documentType="nif"
        lookup={found}
      />
    )
    await userEvent.type(field(), "123456789")
    await userEvent.click(search())
    await screen.findByText("Ana Lopes")
    expect(describedBy()).toEqual(["doc-description", "doc-result"])
    expect(document.getElementById("doc-result")).toHaveTextContent("Ana Lopes")
    expect(field()).toHaveAccessibleDescription(/O NIF do requerente\..*Ana Lopes/)
  })

  it("«Por verificar» e o erro também descrevem o campo, junto com o erro de validação", async () => {
    render(
      <IGRPIdentifierField
        name="nif"
        label="NIF"
        error="Obrigatório"
        documentType="nif"
        lookup={async () => ({ status: "unverified" })}
      />
    )
    await userEvent.type(field(), "123456789{Enter}")
    expect(await screen.findByText("Por verificar")).toBeInTheDocument()
    expect(describedBy()).toEqual(["nif-error", "nif-result"])
    expect(field()).toHaveAccessibleDescription(/Por verificar/)
  })

  it("dentro do IGRPForm, o resultado também descreve o campo", async () => {
    const schema = z.object({ nif: z.string() })
    render(
      <IGRPForm
        schema={schema}
        formRef={createRef<IGRPFormHandle<typeof schema>>()}
        onSubmit={vi.fn()}
        defaultValues={{ nif: "" }}
      >
        <IGRPIdentifierField name="nif" label="NIF" documentType="nif" lookup={() => Promise.reject(new Error("x"))} />
      </IGRPForm>
    )
    await userEvent.type(field(), "123456789{Enter}")
    await screen.findByText("Não foi possível pesquisar. Tente novamente.")
    expect(describedBy()).toContain("nif-result")
    expect(field()).toHaveAccessibleDescription(/Não foi possível pesquisar/)
  })
})
