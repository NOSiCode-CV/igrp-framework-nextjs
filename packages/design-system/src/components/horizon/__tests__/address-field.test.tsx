import { describe, expect, it, vi } from "vitest"
import { createRef, useState } from "react"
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
    // Canvas MoradaTelefone: a blocked level looks blocked (muted, --border), not active.
    expect(select("Concelho")).toHaveClass("aria-disabled:bg-muted", "aria-disabled:border-border")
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
      <IGRPForm
        schema={schema}
        formRef={createRef<IGRPFormHandle<typeof schema>>()}
        onSubmit={vi.fn()}
        defaultValues={{ morada: { abroad: false } }}
      >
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

describe("IGRPAddressField: alternar mantém os dados (B6)", () => {
  const abroad = () => screen.getByRole("checkbox", { name: "A morada é fora de Cabo Verde" })

  it("ir para «fora de Cabo Verde» e voltar mantém ilha, concelho e freguesia, e os dados de fora", async () => {
    const onValueChange = vi.fn()
    render(
      <IGRPAddressField
        name="morada"
        territory={territory}
        defaultValue={{ abroad: false, island: "ST", municipality: "SC", parish: "SSA" }}
        onValueChange={onValueChange}
      />
    )
    await userEvent.click(abroad())
    expect(onValueChange).toHaveBeenLastCalledWith({ abroad: true })
    await userEvent.type(screen.getByRole("textbox", { name: "País" }), "Portugal")

    await userEvent.click(abroad())
    expect(onValueChange).toHaveBeenLastCalledWith({ abroad: false, island: "ST", municipality: "SC", parish: "SSA" })
    expect(select("Freguesia")).toHaveValue("SSA")

    await userEvent.click(abroad())
    expect(onValueChange).toHaveBeenLastCalledWith({ abroad: true, country: "Portugal" })
    expect(screen.getByRole("textbox", { name: "País" })).toHaveValue("Portugal")
  })

  it("dentro do IGRPForm, o valor é só o do modo ativo", async () => {
    const schema = z.object({ morada: z.any() })
    const onSubmit = vi.fn()
    render(
      <IGRPForm
        schema={schema}
        formRef={createRef<IGRPFormHandle<typeof schema>>()}
        onSubmit={onSubmit}
        defaultValues={{ morada: { abroad: false, island: "ST", municipality: "PR", parish: "NSG" } }}
      >
        <IGRPAddressField name="morada" territory={territory} />
        <button type="submit">Guardar</button>
      </IGRPForm>
    )
    await userEvent.click(abroad())
    await userEvent.click(abroad())
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        morada: { abroad: false, island: "ST", municipality: "PR", parish: "NSG" },
      })
    )
  })
})

describe("IGRPAddressField: defeitos da revisão de código", () => {
  const abroad = () => screen.getByRole("checkbox", { name: "A morada é fora de Cabo Verde" })

  it("um valor que chega de fora não traz, ao alternar, os dados do registo anterior", async () => {
    const recordB = { abroad: false, island: "BV", municipality: "BVM", parish: "SJ" }
    const onValueChange = vi.fn()
    function Harness() {
      const [value, setValue] = useState<React.ComponentProps<typeof IGRPAddressField>["value"]>({
        abroad: false,
        island: "ST",
        municipality: "SC",
        parish: "SSA",
      })
      return (
        <>
          <IGRPAddressField
            name="morada"
            territory={territory}
            value={value}
            onValueChange={(next) => {
              setValue(next)
              onValueChange(next)
            }}
          />
          <button type="button" onClick={() => setValue(recordB)}>
            Carregar outro
          </button>
        </>
      )
    }
    render(<Harness />)
    await userEvent.click(abroad())
    await userEvent.type(screen.getByRole("textbox", { name: "País" }), "Portugal")
    await userEvent.click(abroad())

    await userEvent.click(screen.getByRole("button", { name: "Carregar outro" }))
    await userEvent.click(abroad())
    expect(onValueChange).toHaveBeenLastCalledWith({ abroad: true })
    await userEvent.click(abroad())
    expect(onValueChange).toHaveBeenLastCalledWith(recordB)
  })

  it("com id e name diferentes, os ids vêm do id (A1)", () => {
    render(<IGRPAddressField id="addr" name="morada" label="Morada" territory={territory} error="Escolha a ilha." />)
    expect(select("Ilha")).toHaveAttribute("id", "addr-island")
    expect(select("Ilha")).toHaveAccessibleDescription("Escolha a ilha.")
    expect(screen.getByRole("checkbox", { name: "A morada é fora de Cabo Verde" })).toHaveAttribute("id", "addr-abroad")
  })
})
