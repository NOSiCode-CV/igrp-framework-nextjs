// A2: the rows-per-page select had a fixed id="results-per-page", repeated by every table.
import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import type { ColumnDef } from "@tanstack/react-table"

import { IGRPDataTable } from "../index.js"

type Row = { name: string }
const data: Row[] = Array.from({ length: 120 }, (_, i) => ({ name: `Linha ${i}` }))
const columns: ColumnDef<Row>[] = [{ accessorKey: "name", header: "Nome" }]

describe("data table pagination ids", () => {
  it.each([
    ["numeric", true],
    ["default", false],
  ])("two %s paginations in one tree repeat no id", (_, isNumericPagination) => {
    const { container } = render(
      <>
        <IGRPDataTable columns={columns} data={data} showPagination isNumericPagination={isNumericPagination} />
        <IGRPDataTable columns={columns} data={data} showPagination isNumericPagination={isNumericPagination} />
      </>
    )
    const ids = [...container.querySelectorAll("[id]")].map((el) => el.id)
    expect(ids.length).toBeGreaterThan(0)
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
    expect(container.querySelector("#results-per-page")).toBeNull()
  })
})
