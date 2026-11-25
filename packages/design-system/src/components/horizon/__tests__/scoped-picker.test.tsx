import { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPAssignmentDialog, IGRPScopedPickerDialog } from "../scoped-picker.js"

// Canvas «Horizon Templates v3 · Organismos», board «IGRPScopedPickerDialog»; M22 «Atribuir perfis».
type Profile = { id: string; name: string; description?: string }

const SCOPES = [
  { value: "rh", label: "Recursos Humanos" },
  { value: "fin", label: "Finanças" },
]
const PROFILES: Profile[] = [
  { id: "gestor", name: "Gestor", description: "Gere utilizadores e perfis do departamento" },
  { id: "leitor", name: "Leitor" },
  { id: "formador", name: "Formador", description: "Gere ações de formação" },
]

type PickerOverrides = Partial<React.ComponentProps<typeof IGRPScopedPickerDialog<Profile>>>

function Picker(props: PickerOverrides) {
  const [open, setOpen] = useState(true)
  return (
    <IGRPScopedPickerDialog<Profile>
      open={open}
      onOpenChange={setOpen}
      title="Atribuir perfis a Rui Tavares"
      scopeLabel="Departamento"
      scopes={SCOPES}
      items={PROFILES}
      getId={(p) => p.id}
      getLabel={(p) => p.name}
      getDescription={(p) => p.description}
      selected={[]}
      onConfirm={() => Promise.resolve()}
      confirmLabel={(n) => (n === 1 ? "Atribuir perfil" : "Atribuir perfis")}
      {...props}
    />
  )
}

const confirmButton = () => screen.getByRole("button", { name: /Atribuir perf/ })

describe("IGRPScopedPickerDialog", () => {
  it("without a scope replaces the list with the explanation", () => {
    render(<Picker />)
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
    expect(screen.getByText("Escolha primeiro um valor em «Departamento»: a lista depende dele.")).toBeInTheDocument()
  })

  it("labels the scope trigger and sorts scopes alphabetically", async () => {
    const onScopeChange = vi.fn()
    render(<Picker onScopeChange={onScopeChange} />)
    await userEvent.click(screen.getByRole("combobox", { name: /Departamento/ }))
    const options = screen.getAllByRole("option").map((o) => o.textContent)
    expect(options).toEqual(["Finanças", "Recursos Humanos"])
    await userEvent.click(screen.getByRole("option", { name: "Recursos Humanos" }))
    expect(onScopeChange).toHaveBeenCalledWith("rh")
    expect(screen.getByRole("listbox", { name: "Atribuir perfis a Rui Tavares" })).toBeInTheDocument()
  })

  it("keeps scope order with sortScopes='none'", async () => {
    render(<Picker sortScopes="none" />)
    await userEvent.click(screen.getByRole("combobox", { name: /Departamento/ }))
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Recursos Humanos", "Finanças"])
  })

  it("multi-selects with aria-selected, arrows and Space; counts in the footer", async () => {
    render(<Picker scope="rh" />)
    const list = screen.getByRole("listbox")
    expect(list).toHaveAttribute("aria-multiselectable", "true")
    const [gestor, leitor] = within(list).getAllByRole("option")
    expect(gestor).toHaveAttribute("aria-selected", "false")
    await userEvent.click(gestor!)
    expect(gestor).toHaveAttribute("aria-selected", "true")
    expect(screen.getByText("1 selecionado")).toBeInTheDocument()
    expect(confirmButton()).toHaveTextContent("Atribuir perfil")
    gestor!.focus()
    await userEvent.keyboard("{ArrowDown}")
    expect(leitor).toHaveFocus()
    await userEvent.keyboard(" ")
    expect(leitor).toHaveAttribute("aria-selected", "true")
    expect(screen.getByText("2 selecionados")).toBeInTheDocument()
    expect(confirmButton()).toHaveTextContent("Atribuir perfis")
  })

  it("starts from `selected`", () => {
    render(<Picker scope="rh" selected={["leitor"]} />)
    expect(screen.getByRole("option", { name: /Leitor/ })).toHaveAttribute("aria-selected", "true")
  })

  it("with 0 selected the confirm is aria-disabled and says why", async () => {
    const onConfirm = vi.fn(() => Promise.resolve())
    render(<Picker scope="rh" onConfirm={onConfirm} />)
    const button = confirmButton()
    expect(button).toHaveAttribute("aria-disabled", "true")
    expect(button).toHaveAccessibleDescription("Escolha pelo menos um.")
    await userEvent.click(button)
    expect(onConfirm).not.toHaveBeenCalled()
  })

  it("confirms with the scope and ids, then closes", async () => {
    const onConfirm = vi.fn(() => Promise.resolve())
    render(<Picker scope="rh" onConfirm={onConfirm} />)
    await userEvent.click(screen.getByRole("option", { name: /Formador/ }))
    await userEvent.click(confirmButton())
    expect(onConfirm).toHaveBeenCalledWith("rh", ["formador"])
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })

  it("a rejected confirm keeps the dialog open with an inline error", async () => {
    const report = vi.fn()
    vi.stubGlobal("reportError", report)
    render(<Picker scope="rh" onConfirm={() => Promise.reject(new Error("boom"))} />)
    await userEvent.click(screen.getByRole("option", { name: /Gestor/ }))
    await userEvent.click(confirmButton())
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível concluir. Tente novamente.")
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(report).toHaveBeenCalled()
    vi.unstubAllGlobals()
  })

  it("shows loading, load error with retry, and empty states", async () => {
    const onRetry = vi.fn()
    const { rerender } = render(<Picker scope="rh" loading />)
    expect(screen.getByText("A carregar…")).toBeInTheDocument()
    rerender(<Picker scope="rh" loadError={{ onRetry }} />)
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Não foi possível carregar as opções. Verifique a ligação e tente novamente."
    )
    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }))
    expect(onRetry).toHaveBeenCalled()
    rerender(<Picker scope="rh" items={[]} />)
    expect(screen.getByText("Não há itens neste âmbito.")).toBeInTheDocument()
    rerender(<Picker scope="rh" items={[]} emptyText="Atendimento ainda não tem perfis." />)
    expect(screen.getByText("Atendimento ainda não tem perfis.")).toBeInTheDocument()
  })
})

type AssignOverrides = Partial<React.ComponentProps<typeof IGRPAssignmentDialog<Profile>>>

function Assign(props: AssignOverrides) {
  const [open, setOpen] = useState(true)
  return (
    <IGRPAssignmentDialog<Profile>
      open={open}
      onOpenChange={setOpen}
      title="Atribuir perfis a Tânia dos Santos"
      scopeLabel="Departamento"
      scopes={SCOPES}
      scope="rh"
      items={PROFILES}
      getId={(p) => p.id}
      getLabel={(p) => p.name}
      getDescription={(p) => p.description}
      selected={[]}
      assigned={["gestor"]}
      onConfirm={() => Promise.resolve()}
      confirmLabel="Atribuir perfis"
      {...props}
    />
  )
}

describe("IGRPAssignmentDialog", () => {
  it("is 720 px wide and marks assigned items, checked and not removable", async () => {
    render(<Assign />)
    expect(screen.getByRole("dialog")).toHaveAttribute("data-size", "lg")
    const gestor = screen.getByRole("option", { name: /Gestor/ })
    expect(gestor).toHaveAttribute("aria-selected", "true")
    expect(gestor).toHaveAttribute("aria-disabled", "true")
    expect(within(gestor).getByText("Já atribuído")).toBeInTheDocument()
    await userEvent.click(gestor)
    expect(gestor).toHaveAttribute("aria-selected", "true")
    expect(screen.getByRole("option", { name: /Leitor/ })).toHaveTextContent("Sem descrição")
  })

  it("counts new and existing picks", async () => {
    render(<Assign />)
    expect(screen.getByText("1 já atribuído")).toBeInTheDocument()
    expect(confirmButton()).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(screen.getByRole("option", { name: /Leitor/ }))
    expect(screen.getByText("1 novo · 1 já atribuído")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("option", { name: /Formador/ }))
    expect(screen.getByText("2 novos · 1 já atribuído")).toBeInTheDocument()
  })

  it("filters by label and description, ignoring accents", async () => {
    render(<Assign />)
    const filter = screen.getByRole("searchbox", { name: "Filtrar por nome" })
    await userEvent.type(filter, "formacao")
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([expect.stringContaining("Formador")])
    await userEvent.clear(filter)
    await userEvent.type(filter, "zzz")
    expect(screen.getByText("Sem resultados para «zzz».")).toBeInTheDocument()
  })

  it("shows validity and reason fields only when asked, and sends them with the new ids", async () => {
    const onConfirm = vi.fn(() => Promise.resolve())
    const { rerender } = render(<Assign onConfirm={onConfirm} />)
    expect(screen.queryByText("Válido até")).not.toBeInTheDocument()
    expect(screen.queryByLabelText("Motivo (opcional)")).not.toBeInTheDocument()
    rerender(<Assign onConfirm={onConfirm} showValidity showReason />)
    expect(screen.getByText("Deixe vazio para não expirar.")).toBeInTheDocument()
    expect(screen.getByText("Fica registado na auditoria com a data e o seu nome.")).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText("Motivo (opcional)"), "Nova função")
    await userEvent.click(screen.getByRole("option", { name: /Leitor/ }))
    await userEvent.click(confirmButton())
    expect(onConfirm).toHaveBeenCalledWith("rh", { ids: ["leitor"], validUntil: undefined, reason: "Nova função" })
  })
})
