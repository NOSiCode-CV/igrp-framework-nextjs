import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import type { ColumnDef } from "@tanstack/react-table"

import { IGRPDataTable } from "../index.js"
import { IGRPDataTableCellCheckbox } from "../cell.js"
import { IGRPDataTableHeaderRowsSelect } from "../header.js"

// Canvas «Ações em lote» (IGRPBulkActions).
type Person = { id: string; name: string }

const data: Person[] = Array.from({ length: 4 }, (_, i) => ({ id: `p${i}`, name: `Pessoa ${i}` }))
const columns: ColumnDef<Person>[] = [
  {
    id: "select",
    header: ({ table }) => <IGRPDataTableHeaderRowsSelect table={table} />,
    cell: ({ row }) => <IGRPDataTableCellCheckbox row={row} />,
  },
  { accessorKey: "name", header: "Nome" },
]
const getRowId = (row: Person) => row.id
const rowBoxes = () => screen.getAllByRole("checkbox").slice(1)
const pageBox = () => screen.getAllByRole("checkbox")[0]!

describe("IGRPDataTable bulk actions", () => {
  it("shows no bar until a row is selected, then the count, the actions (destructive last) and clear", async () => {
    render(
      <IGRPDataTable
        columns={columns}
        data={data}
        getRowId={getRowId}
        toolbar={<button type="button">Pesquisar</button>}
        bulkActions={[
          { id: "off", label: "Desativar", tone: "destructive", onAction: vi.fn() },
          { id: "roles", label: "Atribuir perfis", onAction: vi.fn() },
        ]}
      />
    )
    expect(screen.queryByRole("group", { name: "Ações em lote" })).toBeNull()
    expect(screen.getByRole("button", { name: "Pesquisar" })).toBeVisible()

    await userEvent.click(rowBoxes()[0]!)
    expect(screen.getByRole("status")).toHaveTextContent("1 selecionado")
    await userEvent.click(rowBoxes()[1]!)
    expect(screen.getByRole("status")).toHaveTextContent("2 selecionados de 4")

    const bar = screen.getByRole("group", { name: "Ações em lote" })
    const names = Array.from(bar.querySelectorAll("button")).map((b) => b.textContent)
    expect(names).toEqual(["Atribuir perfis", "Desativar", "Limpar seleção"])
    // The bar takes the toolbar's place; the toolbar stays mounted.
    expect(screen.getByRole("button", { name: "Pesquisar", hidden: true })).not.toBeVisible()

    await userEvent.click(screen.getByRole("button", { name: "Limpar seleção" }))
    expect(rowBoxes().every((box) => box.getAttribute("data-state") !== "checked")).toBe(true)
    expect(screen.queryByRole("group", { name: "Ações em lote" })).toBeNull()
  })

  it("offers every matching row when the page is selected (client data)", async () => {
    const onSelectionChange = vi.fn()
    render(
      <IGRPDataTable
        columns={columns}
        data={data}
        getRowId={getRowId}
        showPagination
        pagination={{ defaultPageSize: 2, pageSizeOptions: [2, 4] }}
        onSelectionChange={onSelectionChange}
        bulkActions={[{ id: "off", label: "Desativar", onAction: vi.fn() }]}
      />
    )
    await userEvent.click(pageBox())
    expect(screen.getByRole("status")).toHaveTextContent("2 selecionados de 4")
    await userEvent.click(screen.getByRole("button", { name: "Selecionar todos os 4" }))
    expect(screen.getByRole("status")).toHaveTextContent("Todos os 4 selecionados")
    expect(onSelectionChange).toHaveBeenLastCalledWith(data)
    expect(screen.queryByRole("button", { name: "Selecionar todos os 4" })).toBeNull()
  })

  it("server data: selectAllMatching.onSelectAll is called and the bar says all are selected", async () => {
    const onSelectAll = vi.fn()
    render(
      <IGRPDataTable
        columns={columns}
        data={data}
        getRowId={getRowId}
        onQueryChange={() => {}}
        rowCount={57}
        selectAllMatching={{ total: 57, onSelectAll }}
        bulkActions={[{ id: "off", label: "Desativar", onAction: vi.fn() }]}
      />
    )
    await userEvent.click(pageBox())
    expect(screen.getByRole("status")).toHaveTextContent("4 selecionados de 57")
    await userEvent.click(screen.getByRole("button", { name: "Selecionar todos os 57" }))
    expect(onSelectAll).toHaveBeenCalledOnce()
    expect(screen.getByRole("status")).toHaveTextContent("Todos os 57 selecionados")

    // Any change to the selection drops «all matching».
    await userEvent.click(rowBoxes()[0]!)
    expect(screen.getByRole("status")).toHaveTextContent("3 selecionados de 57")
  })

  it("hands the selected rows to onAction; failed rows stay selected and the bar counts them", async () => {
    const onAction = vi.fn(async () => ({ failed: [{ id: "p2", reason: "única administradora" }] }))
    const onRowSelectionChange = vi.fn()
    render(
      <IGRPDataTable
        columns={columns}
        data={data}
        getRowId={getRowId}
        onRowSelectionChange={onRowSelectionChange}
        bulkActions={[{ id: "off", label: "Desativar", tone: "destructive", onAction }]}
      />
    )
    await userEvent.click(rowBoxes()[1]!)
    await userEvent.click(rowBoxes()[2]!)
    await act(() => userEvent.click(screen.getByRole("button", { name: "Desativar" })))

    expect(onAction).toHaveBeenCalledWith([data[1], data[2]])
    expect(rowBoxes().map((box) => box.getAttribute("data-state"))).toEqual([
      "unchecked",
      "unchecked",
      "checked",
      "unchecked",
    ])
    expect(screen.getByRole("status")).toHaveTextContent("1 selecionado")
    expect(screen.getByRole("group", { name: "Ações em lote" })).toHaveTextContent("1 não foi alterado")
    // The change went through onRowSelectionChange like any other.
    expect(onRowSelectionChange).toHaveBeenCalledTimes(3)
  })

  it("deselects every row when onAction resolves without failures", async () => {
    render(
      <IGRPDataTable
        columns={columns}
        data={data}
        getRowId={getRowId}
        bulkActions={[{ id: "roles", label: "Atribuir perfis", onAction: async () => {} }]}
      />
    )
    await userEvent.click(rowBoxes()[0]!)
    await act(() => userEvent.click(screen.getByRole("button", { name: "Atribuir perfis" })))
    expect(rowBoxes().every((box) => box.getAttribute("data-state") === "unchecked")).toBe(true)
  })

  it("a bulk action that throws keeps the selection and shows the catalog error, never the raw message", async () => {
    const report = vi.fn()
    vi.stubGlobal("reportError", report)
    render(
      <IGRPDataTable
        columns={columns}
        data={data}
        getRowId={getRowId}
        bulkActions={[{ id: "off", label: "Desativar", onAction: () => Promise.reject(new Error("HTTP 500 interno")) }]}
      />
    )
    await userEvent.click(rowBoxes()[0]!)
    await userEvent.click(screen.getByRole("button", { name: "Desativar" }))
    expect(await screen.findByText("Não foi possível concluir. Tente novamente.")).toBeInTheDocument()
    expect(screen.queryByText(/HTTP 500/)).toBeNull()
    expect(screen.getByRole("status")).toHaveTextContent("1 selecionado")
    expect(report).toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})
