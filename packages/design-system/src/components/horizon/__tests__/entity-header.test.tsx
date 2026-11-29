import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPEntityHeader } from "../entity-header.js"
import { IGRPPageHeader } from "../page-header/index.js"

vi.mock("next/navigation", () => ({ useRouter: () => ({ back: vi.fn(), push: vi.fn() }) }))

describe("IGRPEntityHeader", () => {
  it("renders the title as h1, subtitle, status and meta", () => {
    render(
      <IGRPEntityHeader
        title="Portal do Cidadão"
        subtitle="Cliente OAuth"
        status={<span>Ativo</span>}
        meta={[
          { label: "Criado", value: "12/09/2026" },
          { label: "Último uso", value: "hoje" },
        ]}
      />
    )
    expect(screen.getByRole("heading", { level: 1, name: "Portal do Cidadão" })).toBeInTheDocument()
    expect(screen.getByText("Cliente OAuth")).toBeInTheDocument()
    expect(screen.getByText("Ativo")).toBeInTheDocument()
    expect(screen.getByText("Criado").tagName).toBe("DT")
    expect(screen.getByText("12/09/2026").tagName).toBe("DD")
  })

  it("builds initials from the avatar name and never uses «avatar» as alt", () => {
    const { container } = render(<IGRPEntityHeader title="Ana Lopes" avatar={{ name: "Ana Lopes" }} />)
    expect(screen.getByText("AL")).toBeInTheDocument()
    expect(container.querySelector('[alt="avatar"]')).toBeNull()
  })

  it("renders an avatar node as given", () => {
    render(<IGRPEntityHeader title="X" avatar={<span>custom</span>} />)
    expect(screen.getByText("custom")).toBeInTheDocument()
  })

  it("copies the identifier and announces «Copiado» in a status region", async () => {
    const user = userEvent.setup()
    const writeText = vi.fn().mockResolvedValue(undefined)
    render(
      <IGRPEntityHeader
        title="Portal"
        identifier={{ label: "ID do cliente", value: "portal-cidadao", copyable: true }}
      />
    )
    // userEvent.setup() installs its own clipboard stub; replace it after setup.
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true })
    expect(screen.getByText("ID do cliente")).toBeInTheDocument()
    expect(screen.getByText("portal-cidadao")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Copiar ID do cliente" }))
    expect(writeText).toHaveBeenCalledWith("portal-cidadao")
    expect(await screen.findByRole("status")).toHaveTextContent("Copiado")
  })

  it("has no copy button when the identifier is not copyable", () => {
    render(<IGRPEntityHeader title="Portal" identifier={{ label: "Código", value: "DEPT_RH" }} />)
    expect(screen.queryByRole("button")).toBeNull()
  })

  it("keeps the primary action visible and puts secondary actions in the ⋯ menu below sm", async () => {
    const user = userEvent.setup()
    render(
      <IGRPEntityHeader
        title="Portal"
        actions={<button type="button">Editar</button>}
        secondaryActions={[
          { id: "rotate", label: "Rodar segredo", onSelect: vi.fn() },
          { id: "delete", label: "Eliminar…", tone: "destructive", onSelect: vi.fn() },
        ]}
      />
    )
    expect(screen.getByRole("button", { name: "Editar" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Rodar segredo" }).className).toMatch(/max-sm:hidden/)
    await user.click(screen.getByRole("button", { name: "Mais ações" }))
    expect(await screen.findByRole("menuitem", { name: "Rodar segredo" })).toBeInTheDocument()
    expect(screen.getByRole("menuitem", { name: "Eliminar…" })).toBeInTheDocument()
  })

  it("renders an editable title through IGRPInlineEdit inside the h1", () => {
    render(<IGRPEntityHeader title="Portal" editableTitle={{ value: "Portal", label: "nome", onSave: vi.fn() }} />)
    expect(screen.getByRole("heading", { level: 1, name: "Portal" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Editar nome" })).toBeInTheDocument()
  })
})

describe("IGRPPageHeader meta slot", () => {
  it("renders meta under the title", () => {
    render(<IGRPPageHeader title="Portal" description="Cliente" meta={<span>Ativo</span>} />)
    expect(screen.getByText("Ativo")).toBeInTheDocument()
  })
})
