import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPListToolbar, IGRPListToolbarSearch, IGRPListToolbarSelect } from "../list-toolbar.js"
import { IGRPAttentionCard, IGRPMetricCard, IGRPMetricGrid, IGRPShortcutsCard } from "../dashboard.js"

// Canvas «Horizon · Identidades v3», boards «IGRPListPage» and «IGRPDashboardPage»: the pieces
// that had no component. jsdom computes no Tailwind, so the look is read from the classes.
describe("canvas Identidades v3 · list toolbar", () => {
  it("lays out search, select and actions 10px apart; the search takes the free space", async () => {
    const onSearch = vi.fn()
    render(
      <IGRPListToolbar data-testid="bar">
        <IGRPListToolbarSearch value="" onValueChange={onSearch} placeholder="Pesquisar por nome ou email" />
        <IGRPListToolbarSelect
          label="Departamento"
          value="all"
          onValueChange={() => {}}
          options={[
            { value: "all", label: "Todos" },
            { value: "rh", label: "Recursos Humanos" },
          ]}
        />
      </IGRPListToolbar>
    )
    expect(screen.getByTestId("bar")).toHaveClass("flex", "flex-wrap", "gap-2.5")
    const search = screen.getByRole("searchbox", { name: "Pesquisar por nome ou email" })
    expect(search.closest("[data-slot=input-group]")).toHaveClass("flex-1")
    await userEvent.type(search, "a")
    expect(onSearch).toHaveBeenLastCalledWith("a")
    expect(screen.getByRole("combobox", { name: "Departamento" })).toHaveTextContent("Departamento: Todos")
  })
})

describe("canvas Identidades v3 · dashboard cards", () => {
  it("metric grid: the first metric is 2fr, the other three 1fr, 12px apart", () => {
    render(<IGRPMetricGrid data-testid="grid">x</IGRPMetricGrid>)
    expect(screen.getByTestId("grid")).toHaveClass("gap-3", "lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]")
  })

  it("metric card: fg label link, 700 tabular value (40px when emphasised), muted caption, sparkline", () => {
    render(
      <>
        <IGRPMetricCard label="Utilizadores ativos" href="/u" value={1284} caption="+12 em 7 dias" emphasis trend={[3, 5, 4, 8]} />
        <IGRPMetricCard label="Convites pendentes" value={12} />
      </>
    )
    expect(screen.getByRole("link", { name: "Utilizadores ativos" })).toHaveClass("text-foreground", "text-[13px]")
    const big = screen.getByText("1284")
    expect(big).toHaveClass("text-[40px]", "font-bold", "tabular-nums")
    expect(screen.getByText("12")).toHaveClass("text-2xl")
    expect(screen.getByText("+12 em 7 dias")).toHaveClass("text-xs", "text-muted-foreground")
    const spark = big.closest("[data-slot=card]")!.querySelector("svg polyline")!
    expect(spark).toHaveAttribute("stroke", "var(--active-bar)")
    expect(spark.closest("svg")).toHaveAttribute("aria-hidden", "true")
  })

  it("attention card: rows with a muted icon, the text and an action link, split by a border", () => {
    render(
      <IGRPAttentionCard
        title="Precisa de atenção"
        items={[
          { id: "a", iconName: "UserPlus", text: "5 pedidos à espera", action: { label: "Rever pedidos", href: "/p" } },
          { id: "b", iconName: "KeyRound", text: "Segredo expira em 5 dias", action: { label: "Rodar segredo", href: "/s" } },
        ]}
      />
    )
    expect(screen.getByText("Precisa de atenção")).toHaveClass("text-[15px]", "font-bold")
    const rows = screen.getAllByRole("listitem")
    expect(rows).toHaveLength(2)
    expect(rows[1]).toHaveClass("border-t", "pt-2")
    expect(rows[0]!.querySelector("svg")!.parentElement).toHaveClass("text-muted-foreground")
    expect(screen.getByRole("link", { name: "Rever pedidos" })).toBeInTheDocument()
  })

  it("shortcuts card: full-width outline buttons, left aligned", () => {
    render(
      <IGRPShortcutsCard
        title="Atalhos"
        items={[
          { id: "i", label: "Convidar utilizador", iconName: "UserPlus", href: "/convidar" },
          { id: "d", label: "Criar departamento", iconName: "Building2", onClick: () => {} },
        ]}
      />
    )
    const link = screen.getByRole("link", { name: "Convidar utilizador" })
    expect(link).toHaveClass("w-full", "justify-start", "border-input", "bg-card")
    expect(screen.getByRole("button", { name: "Criar departamento" })).toHaveClass("w-full", "justify-start")
  })
})
