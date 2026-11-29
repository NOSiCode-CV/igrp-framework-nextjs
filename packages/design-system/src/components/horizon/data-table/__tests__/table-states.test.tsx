import { describe, expect, it, vi } from "vitest"
import { act, render, screen } from "@testing-library/react"

import { IGRPDataTable } from "../index.js"
import { createIGRPColumnHelper } from "../column-helper.js"
import { IGRPEmptyState, IGRPInlineError } from "../../feedback-states.js"

// Canvas «Fundações e componentes», board «Tabela de dados»: loading, load error with retry, empty.
type Row = { id: string; name: string; dept: string }
const col = createIGRPColumnHelper<Row>()
const columns = [col.accessor("name", { header: "Nome" }), col.accessor("dept", { header: "Departamento" })]
const data: Row[] = [{ id: "1", name: "Ana Lopes", dept: "RH" }]

describe("IGRPDataTable states", () => {
  it("loading: a table-shaped skeleton with the real column count, announced", () => {
    vi.useFakeTimers()
    const { container } = render(
      <IGRPDataTable columns={columns} data={[]} loading loadingLabel="A carregar utilizadores…" />
    )
    act(() => vi.advanceTimersByTime(300))
    expect(screen.getByRole("status")).toHaveTextContent("A carregar utilizadores…")
    expect(container.querySelector("[data-slot=loading-row]")!.children).toHaveLength(2)
    expect(container.querySelector("table")).toBeNull()
    vi.useRealTimers()
  })

  it("error: shown above the table, and the rows already loaded stay", () => {
    render(
      <IGRPDataTable columns={columns} data={data} error={<IGRPInlineError message="Não foi possível atualizar." />} />
    )
    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível atualizar.")
    expect(screen.getByText("Ana Lopes")).toBeInTheDocument()
  })

  it("empty: the emptyState replaces the bare «not found» text", () => {
    render(
      <IGRPDataTable
        columns={columns}
        data={[]}
        emptyState={<IGRPEmptyState kind="no-results" title="Nenhum utilizador corresponde à pesquisa" />}
      />
    )
    expect(
      screen.getByRole("heading", { name: "Nenhum utilizador corresponde à pesquisa" }).closest("td")
    ).toHaveAttribute("colspan", "2")
  })
})
