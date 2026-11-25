import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { IGRPAuditLog, IGRPChangeDiff, type IGRPAuditEvent } from "../audit-log.js"

const events: IGRPAuditEvent[] = [
  {
    id: "1",
    at: "2026-11-10T11:42:07Z",
    actor: { name: "Marta Silva" },
    action: "alterou os perfis",
    target: "Ana Lopes",
    changes: [{ field: "Perfis", before: "Leitor", after: "Leitor, Gestor de RH" }],
    reason: "Passa a gerir as férias do departamento.",
  },
  { id: "2", at: "2026-11-10T10:05:51Z", actor: { name: "Rui Tavares", initials: "RT" }, action: "alterou o email" },
  { id: "3", at: "2026-11-08T18:31:02Z", actor: { name: "Sistema" }, action: "terminou uma sessão" },
]

describe("IGRPChangeDiff", () => {
  it("names each field and marks the old and new values in text, not only colour", () => {
    render(<IGRPChangeDiff changes={[{ field: "Email", before: "ana.lopes@nosi.cv", after: "ana.lopes@gov.cv" }]} />)
    expect(screen.getByText("Email")).toBeInTheDocument()
    const removed = document.querySelector("del")!
    const added = document.querySelector("ins")!
    expect(removed).toHaveTextContent("antes")
    expect(removed).toHaveTextContent("ana.lopes@nosi.cv")
    expect(added).toHaveTextContent("depois")
    expect(added).toHaveTextContent("ana.lopes@gov.cv")
  })

  it("reads an empty value as «(vazio)»", () => {
    render(<IGRPChangeDiff changes={[{ field: "Telefone", before: null, after: "" }]} />)
    expect(document.querySelector("del")).toHaveTextContent("(vazio)")
    expect(document.querySelector("ins")).toHaveTextContent("(vazio)")
  })
})

describe("IGRPAuditLog", () => {
  it("groups events under one heading per day, in Cabo Verde time", () => {
    render(<IGRPAuditLog events={events} />)
    const headings = screen.getAllByRole("heading")
    expect(headings.map((h) => h.textContent)).toEqual(["10 de novembro de 2026", "8 de novembro de 2026"])
    expect(screen.getAllByRole("list")).toHaveLength(2)
  })

  it("shows who, what, on what and when, with an avatar", () => {
    render(<IGRPAuditLog events={events} />)
    const row = screen.getAllByRole("listitem")[0]!
    expect(row).toHaveTextContent("Marta Silva")
    expect(row).toHaveTextContent("alterou os perfis")
    expect(row).toHaveTextContent("Ana Lopes")
    expect(row).toHaveTextContent("MS")
    expect(row).toHaveTextContent("Motivo: Passa a gerir as férias do departamento.")
    expect(row.querySelector("time")).toHaveTextContent("10:42")
    expect(screen.getAllByRole("listitem")[1]).toHaveTextContent("RT")
  })

  it("opens the changes behind «Ver alterações», only where there are any", async () => {
    render(<IGRPAuditLog events={events} />)
    const toggles = screen.getAllByRole("button", { name: "Ver alterações" })
    expect(toggles).toHaveLength(1)
    expect(document.querySelector("ins")).not.toBeInTheDocument()
    await userEvent.click(toggles[0]!)
    expect(toggles[0]).toHaveAttribute("aria-expanded", "true")
    expect(document.querySelector("ins")).toHaveTextContent("Leitor, Gestor de RH")
  })

  it("renders the app's filters and an «Exportar» button", async () => {
    const onExport = vi.fn()
    render(<IGRPAuditLog events={events} toolbar={<div>filtros</div>} onExport={onExport} />)
    expect(screen.getByText("filtros")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Exportar" }))
    expect(onExport).toHaveBeenCalledOnce()
  })

  it("loads more with «Ver mais»", async () => {
    const onLoadMore = vi.fn()
    const { rerender } = render(<IGRPAuditLog events={events} />)
    expect(screen.queryByRole("button", { name: "Ver mais" })).not.toBeInTheDocument()
    rerender(<IGRPAuditLog events={events} hasMore onLoadMore={onLoadMore} />)
    await userEvent.click(screen.getByRole("button", { name: "Ver mais" }))
    expect(onLoadMore).toHaveBeenCalledOnce()
  })

  it("shows loading, error and empty states instead of the list", () => {
    const { rerender } = render(<IGRPAuditLog events={[]} loading />)
    expect(screen.getByRole("status")).toBeInTheDocument()
    expect(screen.queryByRole("list")).not.toBeInTheDocument()

    rerender(<IGRPAuditLog events={events} error="Falhou." />)
    expect(screen.getByRole("alert")).toHaveTextContent("Falhou.")
    expect(screen.queryByRole("list")).not.toBeInTheDocument()

    rerender(<IGRPAuditLog events={[]} />)
    expect(screen.getByText("Sem registos")).toBeInTheDocument()

    rerender(<IGRPAuditLog events={[]} empty={<p>Nenhum registo com estes filtros</p>} />)
    expect(screen.getByText("Nenhum registo com estes filtros")).toBeInTheDocument()
    expect(screen.queryByText("Sem registos")).not.toBeInTheDocument()
  })

  it("keeps the toolbar while empty, so the filters can be cleared", () => {
    render(<IGRPAuditLog events={[]} toolbar={<div>filtros</div>} />)
    expect(within(document.body).getByText("filtros")).toBeInTheDocument()
  })
})

// Canvas T18 · Auditoria: the audit page is a table, cards at 375 px.
const pageEvents: IGRPAuditEvent[] = [
  { ...events[0]!, result: "success" },
  {
    id: "2",
    at: "2026-11-10T09:57:00Z",
    actor: { name: "Anónimo" },
    action: "Acesso negado",
    target: "/api/users",
    result: "denied",
  },
  { id: "3", at: "2026-11-08T18:31:02Z", actor: { name: "Sistema" }, action: "terminou uma sessão" },
]

// The setup's matchMedia matches nothing: a narrow screen. `wide()` makes it `sm` and up.
const realMatchMedia = window.matchMedia
const wide = () => {
  window.matchMedia = ((query: string) => ({
    ...realMatchMedia(query),
    matches: query === "(min-width: 40rem)",
  })) as typeof window.matchMedia
}
afterEach(() => {
  window.matchMedia = realMatchMedia
})

describe("IGRPAuditLog variant=page", () => {
  it("is a table: Data | Ação | Utilizador | Entidade | Resultado", () => {
    wide()
    render(<IGRPAuditLog variant="page" events={pageEvents} />)
    const headers = screen.getAllByRole("columnheader").map((h) => h.textContent)
    expect(headers.slice(0, 5)).toEqual(["Data", "Ação", "Utilizador", "Entidade", "Resultado"])
    const rows = screen.getAllByRole("row").slice(1)
    expect(rows).toHaveLength(3)
    const cells = within(rows[0]!).getAllByRole("cell")
    expect(cells[0]!.querySelector("time")).toHaveTextContent("10/11/2026")
    expect(cells[1]).toHaveTextContent("alterou os perfis")
    expect(cells[2]).toHaveTextContent("Marta Silva")
    expect(cells[3]).toHaveTextContent("Ana Lopes")
    expect(cells[4]).toHaveTextContent("Sucesso")
    expect(within(rows[1]!).getAllByRole("cell")[4]).toHaveTextContent("Recusado")
    expect(within(rows[2]!).getAllByRole("cell")[4]).toHaveTextContent("—")
    expect(screen.queryByRole("list")).not.toBeInTheDocument()
  })

  it("at 375 px, each event is a card titled by its action, with the result and the date", () => {
    render(<IGRPAuditLog variant="page" events={pageEvents} />)
    expect(screen.queryByRole("table")).not.toBeInTheDocument()
    const card = screen.getAllByRole("listitem")[1]!
    expect(card.querySelector('[data-slot="data-table-card-title"]')).toHaveTextContent("Acesso negado")
    expect(card).toHaveTextContent("Recusado")
    expect(card).toHaveTextContent("Anónimo")
    expect(card).toHaveTextContent("/api/users")
    expect(card.querySelector("time")).toHaveTextContent("10/11/2026")
  })

  it("opens the changes of a row in a dialog, only where there are any", async () => {
    wide()
    render(<IGRPAuditLog variant="page" events={pageEvents} />)
    const buttons = screen.getAllByRole("button", { name: "Ver alterações" })
    expect(buttons).toHaveLength(1)
    await userEvent.click(buttons[0]!)
    const dialog = screen.getByRole("dialog", { name: "Alterações" })
    expect(dialog.querySelector("ins")).toHaveTextContent("Leitor, Gestor de RH")
    expect(dialog).toHaveTextContent("Motivo: Passa a gerir as férias do departamento.")
  })

  it("keeps «Exportar», «Ver mais», loading and error", async () => {
    wide()
    const onExport = vi.fn()
    const onLoadMore = vi.fn()
    const { rerender } = render(
      <IGRPAuditLog variant="page" events={pageEvents} onExport={onExport} hasMore onLoadMore={onLoadMore} />
    )
    await userEvent.click(screen.getByRole("button", { name: "Exportar" }))
    await userEvent.click(screen.getByRole("button", { name: "Ver mais" }))
    expect(onExport).toHaveBeenCalledOnce()
    expect(onLoadMore).toHaveBeenCalledOnce()

    rerender(<IGRPAuditLog variant="page" events={[]} loading />)
    expect(screen.getByRole("status")).toBeInTheDocument()
    rerender(<IGRPAuditLog variant="page" events={pageEvents} error="Falhou." />)
    expect(screen.getByRole("alert")).toHaveTextContent("Falhou.")
    expect(screen.queryByRole("table")).not.toBeInTheDocument()
  })
})

describe("IGRPAuditLog filter panel", () => {
  it("is closed by default, with the summary and a «Período e filtros» toggle", async () => {
    render(
      <IGRPAuditLog
        variant="page"
        events={pageEvents}
        filterSummary="Últimos 7 dias · sem filtros"
        toolbar={<div>filtros</div>}
      />
    )
    expect(screen.getByText("Últimos 7 dias · sem filtros")).toBeInTheDocument()
    const toggle = screen.getByRole("button", { name: "Período e filtros" })
    expect(toggle).toHaveAttribute("aria-expanded", "false")
    expect(screen.getByText("filtros")).not.toBeVisible()

    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute("aria-expanded", "true")
    expect(toggle).toHaveAccessibleName("Fechar filtros")
    const panel = document.getElementById(toggle.getAttribute("aria-controls")!)
    expect(panel).toHaveTextContent("filtros")
    expect(screen.getByText("filtros")).toBeVisible()
  })

  it("without a summary, the toolbar shows as before", () => {
    render(<IGRPAuditLog variant="page" events={pageEvents} toolbar={<div>filtros</div>} />)
    expect(screen.getByText("filtros")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Período e filtros" })).not.toBeInTheDocument()
  })

  it("when the filters match nothing, says so and clears them", async () => {
    const onClearFilters = vi.fn()
    render(<IGRPAuditLog variant="page" events={[]} onClearFilters={onClearFilters} />)
    expect(screen.getByText("Nenhum evento corresponde aos filtros")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Limpar filtros" }))
    expect(onClearFilters).toHaveBeenCalledOnce()
  })
})
