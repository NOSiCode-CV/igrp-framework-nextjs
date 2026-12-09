import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { IGRPSettingsCard, IGRPSettingsNav } from "../settings.js"

describe("IGRPSettingsCard", () => {
  it("is titled and saves with its own named button when dirty", async () => {
    const onSave = vi.fn()
    render(
      <IGRPSettingsCard
        title="Sessões"
        description="Quanto tempo dura."
        saveLabel="Guardar sessões"
        dirty
        onSave={onSave}
      >
        <input aria-label="Minutos" />
      </IGRPSettingsCard>
    )
    expect(screen.getByRole("region", { name: "Sessões" })).toContainElement(screen.getByLabelText("Minutos"))
    expect(screen.getByText("Alterações por guardar")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Guardar sessões" }))
    expect(onSave).toHaveBeenCalledTimes(1)
  })

  it("offers Cancelar when dirty and given onCancel", async () => {
    const onCancel = vi.fn()
    render(<IGRPSettingsCard title="Sessões" saveLabel="Guardar sessões" dirty onSave={() => {}} onCancel={onCancel} />)
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it("when clean, disables Save and says when it was saved", () => {
    render(
      <IGRPSettingsCard
        title="Sessões"
        saveLabel="Guardar sessões"
        onSave={() => {}}
        savedAt={<time dateTime="2026-11-24T10:42">hoje às 10h42</time>}
      />
    )
    expect(screen.getByRole("button", { name: "Guardar sessões" })).toHaveAttribute("aria-disabled", "true")
    expect(screen.getByText(/Guardado/)).toHaveTextContent("Guardado hoje às 10h42")
  })

  it("when clean and never saved, says «Sem alterações»", () => {
    render(<IGRPSettingsCard title="Sessões" saveLabel="Guardar sessões" onSave={() => {}} />)
    expect(screen.getByText("Sem alterações")).toBeInTheDocument()
  })

  it("while pending, Save is focusable but aria-disabled", async () => {
    const onSave = vi.fn()
    render(<IGRPSettingsCard title="Sessões" saveLabel="Guardar sessões" dirty pending onSave={onSave} />)
    const save = screen.getByRole("button")
    expect(save).toHaveAttribute("aria-disabled", "true")
    expect(save).not.toBeDisabled()
    await userEvent.click(save)
    expect(onSave).not.toHaveBeenCalled()
  })

  it("read-only: shows who can change and no Save", () => {
    render(
      <IGRPSettingsCard
        title="Sessões"
        saveLabel="Guardar sessões"
        onSave={() => {}}
        readOnlyNote="Só um administrador da entidade pode alterar."
      />
    )
    expect(screen.getByText("Só um administrador da entidade pode alterar.")).toBeInTheDocument()
    expect(screen.queryByRole("button")).toBeNull()
  })
})

describe("IGRPSettingsNav", () => {
  it("is a list of links, the current one with aria-current=page", () => {
    render(
      <IGRPSettingsNav
        aria-label="Secções de definições"
        current="seguranca"
        sections={[
          { id: "geral", label: "Geral", href: "/definicoes/geral" },
          { id: "seguranca", label: "Segurança", href: "/definicoes/seguranca" },
        ]}
      />
    )
    expect(screen.getByRole("navigation", { name: "Secções de definições" })).toBeInTheDocument()
    expect(screen.getAllByRole("listitem")).toHaveLength(2)
    expect(screen.getByRole("link", { name: "Segurança" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("link", { name: "Geral" })).not.toHaveAttribute("aria-current")
    expect(screen.queryByRole("tab")).toBeNull()
  })
})
