import { createRef } from "react"
import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { z } from "zod"

import { IGRPBanner } from "../banner.js"
import { IGRPForm, type IGRPFormHandle } from "../form/index.js"
import { IGRPCombobox } from "../input/combobox.js"
import { IGRPCurrencyField } from "../input/currency.js"

const schema = z.object({ estado: z.string().optional(), valor: z.number().optional() })

describe("a disabled IGRPForm", () => {
  it("hides the help of every field, as a disabled field does (board «Campo»)", () => {
    render(
      <IGRPForm schema={schema} formRef={createRef<IGRPFormHandle<typeof schema>>()} onSubmit={vi.fn()} disabled>
        <IGRPCombobox
          name="estado"
          label="Estado"
          helperText="Escolha o estado."
          options={[{ value: "a", label: "Ativo" }]}
        />
        <IGRPCurrencyField name="valor" label="Valor" helperText="Em escudos." />
      </IGRPForm>
    )
    expect(screen.queryByText("Escolha o estado.")).toBeNull()
    expect(screen.queryByText("Em escudos.")).toBeNull()
  })
})

describe("maintenance banner", () => {
  it("is not a live region: it is on the page from the start (R16)", () => {
    const { container } = render(<IGRPBanner variant="maintenance">Manutenção no sábado.</IGRPBanner>)
    expect(container.querySelector("[role=status], [role=alert]")).toBeNull()
  })
})
