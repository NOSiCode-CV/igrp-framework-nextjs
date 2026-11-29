import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { IGRPActivityFeed, type IGRPActivityFeedItem } from "../activity-feed.js"

const items: IGRPActivityFeedItem[] = Array.from({ length: 7 }, (_, i) => ({
  id: String(i),
  actor: `Pessoa ${i}`,
  action: `fez a ação ${i}`,
  at: new Date(Date.now() - (i + 1) * 60_000),
}))

describe("IGRPActivityFeed", () => {
  it("shows at most five rows, each with who, what and when", () => {
    render(<IGRPActivityFeed items={items} href="/auditoria" />)
    const rows = screen.getAllByRole("listitem")
    expect(rows).toHaveLength(5)
    expect(rows[0]).toHaveTextContent("Pessoa 0")
    expect(rows[0]).toHaveTextContent("fez a ação 0")
    expect(rows[0]!.querySelector("time")).toBeInTheDocument()
    expect(screen.queryByText("Pessoa 5")).not.toBeInTheDocument()
  })

  it("links to the full audit", () => {
    render(<IGRPActivityFeed items={items} href="/auditoria" />)
    expect(screen.getByRole("link", { name: "Ver auditoria completa" })).toHaveAttribute("href", "/auditoria")
  })

  it("shows the empty text and no list when there is nothing", () => {
    render(<IGRPActivityFeed items={[]} href="/auditoria" />)
    expect(screen.getByText("Sem atividade recente.")).toBeInTheDocument()
    expect(screen.queryByRole("list")).not.toBeInTheDocument()
  })

  it("accepts ISO strings", () => {
    render(
      <IGRPActivityFeed items={[{ id: "a", actor: "Rui", action: "criou", at: "2026-11-08T09:15:00Z" }]} href="/a" />
    )
    const row = screen.getByRole("listitem")
    expect(within(row).getByText("Rui")).toBeInTheDocument()
    expect(row.querySelector("time")).toHaveAttribute("dateTime", "2026-11-08T09:15:00.000Z")
  })
})
