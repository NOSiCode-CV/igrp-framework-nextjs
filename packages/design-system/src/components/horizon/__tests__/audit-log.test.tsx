import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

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

  it("on the audit page, shows the full date and time of each entry", () => {
    render(<IGRPAuditLog variant="page" events={events} />)
    expect(screen.getAllByRole("listitem")[0]!.querySelector("time")).toHaveTextContent("10/11/2026")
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
