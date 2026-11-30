import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import type { ColumnDef, RowSelectionState } from "../tanstack.js"

import { IGRPDataTable } from "../index.js"
import { IGRPDataTableCellCheckbox } from "../cell.js"
import { IGRPDataTableHeaderRowsSelect } from "../header.js"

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
const selectAll = () => screen.getAllByRole("checkbox")[0]!

describe("IGRPDataTable row selection", () => {
  // Ticket 04: the selection tint and bar hang on this attribute.
  it("marks a selected row with data-state=selected, and only that row", async () => {
    render(<IGRPDataTable columns={columns} data={data} getRowId={getRowId} />)
    await userEvent.click(rowBoxes()[1]!)
    expect(screen.getByText("Pessoa 1").closest("tr")).toHaveAttribute("data-state", "selected")
    expect(screen.getByText("Pessoa 0").closest("tr")).not.toHaveAttribute("data-state")
    await userEvent.click(rowBoxes()[1]!)
    expect(screen.getByText("Pessoa 1").closest("tr")).not.toHaveAttribute("data-state")
  })

  it("reports the selected rows' data, not on mount", async () => {
    const onSelectionChange = vi.fn()
    render(<IGRPDataTable columns={columns} data={data} getRowId={getRowId} onSelectionChange={onSelectionChange} />)
    expect(onSelectionChange).not.toHaveBeenCalled()

    await userEvent.click(rowBoxes()[1]!)
    expect(onSelectionChange).toHaveBeenLastCalledWith([data[1]])
  })

  it("is controlled by rowSelection + onRowSelectionChange", async () => {
    function Controlled() {
      const [selection, setSelection] = useState<RowSelectionState>({ p2: true })
      return (
        <>
          <output data-testid="selected">{Object.keys(selection).join(",")}</output>
          <IGRPDataTable
            columns={columns}
            data={data}
            getRowId={getRowId}
            rowSelection={selection}
            onRowSelectionChange={setSelection}
          />
          <button type="button" onClick={() => setSelection({})}>
            limpar
          </button>
        </>
      )
    }
    render(<Controlled />)
    expect(rowBoxes()[2]).toBeChecked()

    await userEvent.click(rowBoxes()[0]!)
    expect(screen.getByTestId("selected")).toHaveTextContent("p2,p0")

    await act(() => userEvent.click(screen.getByRole("button", { name: "limpar" })))
    expect(rowBoxes().some((box) => box.getAttribute("data-state") === "checked")).toBe(false)
  })

  it("select-all is mixed while some rows are selected, and a click selects them all", async () => {
    render(<IGRPDataTable columns={columns} data={data} getRowId={getRowId} />)
    expect(selectAll()).toHaveAttribute("aria-checked", "false")

    await userEvent.click(rowBoxes()[1]!)
    expect(selectAll()).toHaveAttribute("aria-checked", "mixed")

    await userEvent.click(selectAll())
    expect(selectAll()).toHaveAttribute("aria-checked", "true")
    for (const box of rowBoxes()) expect(box).toBeChecked()
  })

  it("select-all selects the current page only", async () => {
    const onSelectionChange = vi.fn()
    render(
      <IGRPDataTable
        columns={columns}
        data={data}
        getRowId={getRowId}
        showPagination
        pagination={{ defaultPageSize: 2 }}
        onSelectionChange={onSelectionChange}
      />
    )
    await userEvent.click(selectAll())
    expect(onSelectionChange).toHaveBeenLastCalledWith([data[0], data[1]])
  })

  it("without getRowId, drops the selection when the rows at those indexes change", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const onSelectionChange = vi.fn()
    const ui = (rows: Person[]) => <IGRPDataTable columns={columns} data={rows} onSelectionChange={onSelectionChange} />
    const { rerender } = render(ui(data))
    await userEvent.click(rowBoxes()[1]!)
    expect(onSelectionChange).toHaveBeenLastCalledWith([data[1]])

    // Same row objects in a new array (a parent re-deriving its rows): keep the tick.
    rerender(ui([...data]))
    expect(rowBoxes()[1]).toBeChecked()

    // A refetch or the next server page: index 1 is now another record.
    const nextPage = data.map((row) => ({ id: `${row.id}-b`, name: `${row.name} b` }))
    rerender(ui(nextPage))
    expect(rowBoxes().some((box) => box.getAttribute("data-state") === "checked")).toBe(false)
    expect(onSelectionChange).toHaveBeenLastCalledWith([])
    expect(warn.mock.calls.some(([msg]) => /row selection without getRowId/.test(String(msg)))).toBe(true)
    warn.mockRestore()
  })

  it("with getRowId, keeps the selection across a refetch", async () => {
    const { rerender } = render(<IGRPDataTable columns={columns} data={data} getRowId={getRowId} />)
    await userEvent.click(rowBoxes()[1]!)
    rerender(<IGRPDataTable columns={columns} data={data.map((row) => ({ ...row }))} getRowId={getRowId} />)
    expect(rowBoxes()[1]).toBeChecked()
  })

  it("keeps both of two selection updates made in the same event", async () => {
    // Updaters used to resolve against the last render's state, so the second
    // toggle overwrote the first.
    const both: ColumnDef<Person>[] = [
      {
        id: "pick",
        header: ({ table }) => (
          <button
            type="button"
            onClick={() => {
              table.getRow("p0").toggleSelected(true)
              table.getRow("p3").toggleSelected(true)
            }}
          >
            dois
          </button>
        ),
        cell: ({ row }) => <IGRPDataTableCellCheckbox row={row} />,
      },
      { accessorKey: "name", header: "Nome" },
    ]
    render(<IGRPDataTable columns={both} data={data} getRowId={getRowId} />)

    await userEvent.click(screen.getByRole("button", { name: "dois" }))
    expect(screen.getAllByRole("checkbox").map((box) => box.getAttribute("data-state"))).toEqual([
      "checked",
      "unchecked",
      "unchecked",
      "checked",
    ])
  })
})
