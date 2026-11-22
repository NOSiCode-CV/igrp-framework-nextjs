import { describe, expect, it, vi } from "vitest"
import { createRef } from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { z } from "zod"

import { IGRPAddressField, type IGRPTerritoryIsland } from "../input/address-field.js"
import { IGRPForm, type IGRPFormHandle } from "../form/index.js"

const territory: IGRPTerritoryIsland[] = [
  {
    value: "ST",
    label: "Santiago",
    municipalities: [
      {
        value: "PR",
        label: "Praia",
        parishes: [{ value: "NSG", label: "Nossa Senhora da Graça" }],
      },
      {
        value: "SC",
        label: "Santa Catarina",
        parishes: [
          { value: "SCF", label: "Santa Catarina" },
          { value: "SSA", label: "São Salvador do Mundo" },
        ],
      },
    ],
  },
  {
    value: "BV",
    label: "Boa Vista",
    municipalities: [
      {
        value: "BVM",
        label: "Boa Vista",
        parishes: [
          { value: "SR", label: "Santa Isabel" },
          { value: "SJ", label: "São João Baptista" },
        ],
      },
    ],
  },
]

const select = (name: string) => screen.getByRole("combobox", { name })

describe("IGRPAddressField", () => {
  it("cada nível fica desativado, com o motivo à vista, até haver o anterior", () => {
    render(<IGRPAddressField name="morada" label="Morada" territory={territory} />)
    expect(select("Concelho")).toHaveAttribute("aria-disabled", "true")
    expect(select("Concelho")).toHaveAccessibleDescription("Escolha primeiro a ilha.")
    expect(select("Freguesia")).toHaveAccessibleDescription("Escolha primeiro o concelho.")
  })

  it("escolhe-se por ilha, concelho e freguesia, por esta ordem", async () => {
    const onValueChange = vi.fn()
    render(<IGRPAddressField name="morada" label="Morada" territory={territory} onValueChange={onValueChange} />)
    await userEvent.selectOptions(select("Ilha"), "ST")
    expect(select("Concelho")).not.toHaveAttribute("aria-disabled")
    await userEvent.selectOptions(select("Concelho"), "SC")
    await userEvent.selectOptions(select("Freguesia"), "SSA")
    expect(onValueChange).toHaveBeenLastCalledWith({ abroad: false, island: "ST", municipality: "SC", parish: "SSA" })
  })

  it("uma opção única escolhe-se sozinha e diz isso", async () => {
    const onValueChange = vi.fn()
    render(<IGRPAddressField name="morada" label="Morada" territory={territory} onValueChange={onValueChange} />)
    await userEvent.selectOptions(select("Ilha"), "BV")
    expect(select("Concelho")).toHaveValue("BVM")
    expect(select("Concelho")).toHaveAccessibleDescription("É o único concelho de Boa Vista, já escolhido.")
    expect(onValueChange).toHaveBeenLastCalledWith({ abroad: false, island: "BV", municipality: "BVM" })
  })

  it("mudar um nível limpa os de baixo", async () => {
    const onValueChange = vi.fn()
    render(
      <IGRPAddressField
        name="morada"
        label="Morada"
        territory={territory}
        defaultValue={{ abroad: false, island: "ST", municipality: "SC", parish: "SSA" }}
        onValueChange={onValueChange}
      />
    )
    await userEvent.selectOptions(select("Concelho"), "PR")
    expect(onValueChange).toHaveBeenLastCalledWith({
      abroad: false,
      island: "ST",
      municipality: "PR",
      parish: "NSG",
    })
    await userEvent.selectOptions(select("Ilha"), "BV")
    expect(select("Freguesia")).toHaveValue("")
  })

  it("«A morada é fora de Cabo Verde» troca para país, cidade e morada livre", async () => {
    const onValueChange = vi.fn()
    render(<IGRPAddressField name="morada" label="Morada" territory={territory} onValueChange={onValueChange} />)
    await userEvent.click(screen.getByRole("checkbox", { name: "A morada é fora de Cabo Verde" }))
    expect(screen.queryByRole("combobox", { name: "Ilha" })).toBeNull()
    await userEvent.type(screen.getByRole("textbox", { name: "País" }), "Portugal")
    await userEvent.type(screen.getByRole("textbox", { name: "Cidade" }), "Lisboa")
    await userEvent.type(screen.getByRole("textbox", { name: "Morada" }), "Rua Augusta, 10")
    expect(onValueChange).toHaveBeenLastCalledWith({
      abroad: true,
      country: "Portugal",
      city: "Lisboa",
      address: "Rua Augusta, 10",
    })
  })

  it("em só leitura, mostra-se do mais próximo para o mais geral", () => {
    render(
      <IGRPAddressField
        name="morada"
        label="Morada"
        territory={territory}
        readOnly
        defaultValue={{ abroad: false, island: "ST", municipality: "PR", parish: "NSG" }}
      />
    )
    expect(screen.getByText("Nossa Senhora da Graça, Praia, Santiago")).toBeInTheDocument()
    expect(screen.queryByRole("combobox")).toBeNull()
  })
})

describe("IGRPAddressField, defeitos da revisão final", () => {
  it("dentro do IGRPForm, o erro descreve a ilha e a ligação do resumo leva o foco a ela", async () => {
    const schema = z.object({
      morada: z
        .object({ abroad: z.boolean(), island: z.string().optional() })
        .refine((value) => value.abroad || !!value.island, "Escolha a ilha."),
    })
    render(
      <IGRPForm schema={schema} formRef={createRef<IGRPFormHandle<typeof schema>>()} onSubmit={vi.fn()} defaultValues={{ morada: { abroad: false } }}>
        <IGRPAddressField name="morada" label="Morada" territory={territory} />
        <button type="submit">Guardar</button>
      </IGRPForm>
    )
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    const island = screen.getByRole("combobox", { name: "Ilha" })
    await waitFor(() => expect(island).toHaveAccessibleDescription("Escolha a ilha."))
    expect(island).toHaveAttribute("aria-invalid", "true")
    await userEvent.click(screen.getByRole("link", { name: "Escolha a ilha." }))
    expect(island).toHaveFocus()
  })
})
