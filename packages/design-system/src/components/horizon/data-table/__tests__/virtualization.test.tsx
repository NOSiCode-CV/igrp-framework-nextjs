import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { ColumnDef } from "../tanstack.js"

import { IGRPDataTable } from "../index.js"
import { IGRPDataTableCellCheckbox, IGRPDataTableCellExpander } from "../cell.js"
import { IGRPDataTableHeaderRowsSelect } from "../header.js"

type Person = { id: string; name: string }

const data: Person[] = Array.from({ length: 1000 }, (_, i) => ({ id: `p${i}`, name: `Pessoa ${i}` }))
const columns: ColumnDef<Person>[] = [
  {
    id: "select",
    header: ({ table }) => <IGRPDataTableHeaderRowsSelect table={table} />,
    cell: ({ row }) => <IGRPDataTableCellCheckbox row={row} />,
  },
  { accessorKey: "name", header: "Nome" },
]
const getRowId = (row: Person) => row.id

// jsdom lays nothing out: give the scrolling box (the one with a max-height) its 600px and
// every row 45px, as a browser would. The virtualizer reads `clientHeight` for the box and
// `offsetHeight` for a row.
const sizes = { clientHeight: 600, offsetHeight: 45 }
beforeEach(() => {
  for (const [prop, size] of Object.entries(sizes)) {
    vi.spyOn(HTMLElement.prototype, prop as keyof typeof sizes, "get").mockReturnValue(size)
  }
})
afterEach(() => vi.restoreAllMocks())

describe("IGRPDataTable virtualization", () => {
  it("renders only some of the rows, and says how many there are and where each one sits", () => {
    render(<IGRPDataTable columns={columns} data={data} getRowId={getRowId} virtualize />)

    const table = screen.getByRole("table")
    // 1000 data rows plus the header row.
    expect(table).toHaveAttribute("aria-rowcount", "1001")

    const rows = within(table).getAllByRole("row")
    expect(rows.length).toBeGreaterThan(1)
    expect(rows.length).toBeLessThan(100)

    expect(rows[0]).toHaveAttribute("aria-rowindex", "1")
    expect(within(rows[1]!).getByText("Pessoa 0")).toBeInTheDocument()
    expect(rows[1]).toHaveAttribute("aria-rowindex", "2")
    expect(rows[2]).toHaveAttribute("aria-rowindex", "3")
  })

  it("keeps the column headers", () => {
    render(<IGRPDataTable columns={columns} data={data} getRowId={getRowId} virtualize />)
    expect(screen.getByRole("columnheader", { name: "Nome" })).toBeInTheDocument()
  })

  // Canvas «Tabela de dados»: a focused row never hides under the sticky header (WCAG 2.4.11),
  // and below 480 px of height the header stops sticking.
  it("pads the scroll box by the sticky header's height, and the header is static on short screens", () => {
    render(<IGRPDataTable columns={columns} data={data} getRowId={getRowId} virtualize />)
    const thead = screen.getAllByRole("rowgroup")[0]!
    expect(thead.tagName).toBe("THEAD")
    expect(thead).toHaveClass("sticky", "[@media(max-height:479px)]:static")
    const box = thead.closest("table")!.parentElement!
    expect(box).toHaveClass("scroll-pt-(--igrp-table-head-h)", "[@media(max-height:479px)]:scroll-pt-0")
    expect(box.style.getPropertyValue("--igrp-table-head-h")).toBe("45px")
  })

  it("marks a selected row with data-state=selected", async () => {
    render(<IGRPDataTable columns={columns} data={data} getRowId={getRowId} virtualize />)
    await userEvent.click(screen.getAllByRole("checkbox")[2]!)
    expect(screen.getByText("Pessoa 1").closest("tr")).toHaveAttribute("data-state", "selected")
    expect(screen.getByText("Pessoa 0").closest("tr")).not.toHaveAttribute("data-state")
  })

  it("select-all selects every row, including the ones not rendered", async () => {
    const onSelectionChange = vi.fn()
    render(
      <IGRPDataTable
        columns={columns}
        data={data}
        getRowId={getRowId}
        virtualize
        onSelectionChange={onSelectionChange}
      />
    )
    await userEvent.click(screen.getAllByRole("checkbox")[0]!)
    expect(onSelectionChange).toHaveBeenLastCalledWith(data)
    expect(screen.getAllByRole("checkbox")[0]).toHaveAttribute("aria-checked", "true")
  })

  it("counts an open detail as a row of its own", async () => {
    const withExpander: ColumnDef<Person>[] = [
      { id: "expand", cell: ({ row }) => <IGRPDataTableCellExpander row={row} /> },
      ...columns,
    ]
    render(
      <IGRPDataTable
        columns={withExpander}
        data={data}
        getRowId={getRowId}
        virtualize
        getRowCanExpand={() => true}
        renderSubComponent={(row) => <p>Detalhe de {row.original.name}</p>}
      />
    )
    const table = screen.getByRole("table")
    await userEvent.click(within(table).getByText("Pessoa 1").closest("tr")!.querySelector("button")!)
    expect(table).toHaveAttribute("aria-rowcount", "1002")
    const detail = screen.getByText("Detalhe de Pessoa 1").closest("tr")!
    expect(detail).toHaveAttribute("aria-rowindex", "4")
    expect(within(table).getByText("Pessoa 2").closest("tr")).toHaveAttribute("aria-rowindex", "5")
  })

  it("with pagination, counts every row and indexes the page after the earlier ones", async () => {
    render(
      <IGRPDataTable
        columns={columns}
        data={data}
        getRowId={getRowId}
        virtualize
        showPagination
        pagination={{ defaultPageSize: 50 }}
      />
    )
    const table = screen.getByRole("table")
    expect(table).toHaveAttribute("aria-rowcount", "1001")
    await userEvent.click(screen.getByRole("button", { name: /seguinte|next/i }))
    expect(within(table).getByText("Pessoa 50").closest("tr")).toHaveAttribute("aria-rowindex", "52")
  })

  it("adds no row count or row index without virtualize", () => {
    render(<IGRPDataTable columns={columns} data={data.slice(0, 3)} getRowId={getRowId} />)
    const table = screen.getByRole("table")
    expect(table).not.toHaveAttribute("aria-rowcount")
    expect(within(table).getAllByRole("row")).toHaveLength(4)
  })
})
