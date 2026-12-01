import { beforeAll, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPStatusBadge } from "../status-badge.js"
import { IGRPRowActions } from "../row-actions-menu.js"

// Canvas «Horizon DS v3 — Fundações e componentes», boards «Estado da entidade» and «Ações por linha».
beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia
})

const badgeOf = (text: string) => {
  let el: HTMLElement | null = screen.getByText(text)
  while (el && !el.className.includes("rounded-pill")) el = el.parentElement
  return el!
}

describe("IGRPStatusBadge", () => {
  it("maps the platform states to a tone and a catalog label, with a dot", () => {
    render(
      <>
        <IGRPStatusBadge status="active" />
        <IGRPStatusBadge status="active" gender="f" />
        <IGRPStatusBadge status="pending" />
        <IGRPStatusBadge status="expired" />
        <IGRPStatusBadge status="deleted" />
      </>
    )
    expect(badgeOf("Ativo")).toHaveClass("text-success")
    expect(badgeOf("Ativa")).toHaveClass("text-success")
    expect(badgeOf("Pendente")).toHaveClass("text-warning")
    expect(badgeOf("Expirado")).toHaveClass("text-destructive")
    expect(badgeOf("Eliminado")).toHaveClass("text-destructive")
    expect(badgeOf("Ativo").querySelector("[aria-hidden=true]")).not.toBeNull()
  })

  it("an unknown state shows «—» in the neutral tone, never the raw value", () => {
    render(<IGRPStatusBadge status="WEIRD_CODE" />)
    expect(screen.queryByText("WEIRD_CODE")).toBeNull()
    expect(badgeOf("—")).toHaveClass("text-muted-foreground")
  })

  it("takes the app's own states from statusMap", () => {
    render(<IGRPStatusBadge status="revoked" statusMap={{ revoked: { tone: "destructive", label: "Revogado" } }} />)
    expect(badgeOf("Revogado")).toHaveClass("text-destructive")
  })
})

describe("IGRPRowActions", () => {
  const actions = [
    { id: "edit", label: "Editar", onSelect: vi.fn() },
    { id: "delete", label: "Eliminar utilizador…", tone: "destructive" as const, onSelect: vi.fn() },
    { id: "roles", label: "Atribuir perfis", onSelect: vi.fn() },
    { id: "off", label: "Desativar", disabled: true, disabledReason: "Não pode desativar a sua própria conta." },
    { id: "hidden", label: "Escondida", hidden: true },
  ]

  it("one ⋯ trigger named after the row; destructive last after a separator; disabled says why", async () => {
    render(<IGRPRowActions itemLabel="Ana Lopes" actions={actions} />)
    await userEvent.click(screen.getByRole("button", { name: "Ações para Ana Lopes" }))
    const items = screen.getAllByRole("menuitem")
    expect(items.map((i) => i.textContent)).toEqual([
      "Editar",
      "Atribuir perfis",
      "DesativarNão pode desativar a sua própria conta.",
      "Eliminar utilizador…",
    ])
    expect(screen.getByRole("separator")).toBeInTheDocument()
    expect(screen.queryByText("Escondida")).toBeNull()
    const off = screen.getByRole("menuitem", { name: /Desativar/ })
    expect(off).toHaveAttribute("aria-disabled", "true")
    expect(off).toHaveAccessibleDescription("Não pode desativar a sua própria conta.")
    await userEvent.click(screen.getByRole("menuitem", { name: "Editar" }))
    expect(actions[0]!.onSelect).toHaveBeenCalled()
  })

  it("with one visible action, renders it as a direct button", async () => {
    const onSelect = vi.fn()
    render(<IGRPRowActions itemLabel="Convite" actions={[{ id: "resend", label: "Reenviar convite", onSelect }]} />)
    expect(screen.queryByRole("button", { name: /Ações para/ })).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "Reenviar convite" }))
    expect(onSelect).toHaveBeenCalled()
  })
})
