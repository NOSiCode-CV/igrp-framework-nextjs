import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"

import { IGRPDataTable } from "../index.js"
import { createIGRPColumnHelper } from "../column-helper.js"
import { IGRPDataTableCellLink } from "../cell.js"

// Canvas «Horizon · Identidades v3», board «IGRPListPage»: the name cell has a second line (the
// email), and «Perfis» is a numeric column, right aligned with tabular digits.
type Row = { id: string; name: string; email: string; perfis: number }
const col = createIGRPColumnHelper<Row>()
const data: Row[] = [{ id: "1", name: "Ana Lopes", email: "ana.lopes@gov.cv", perfis: 2 }]

describe("canvas Identidades v3 · missing table pieces", () => {
  it("IGRPDataTableCellLink shows a 12px muted second line under the link", () => {
    const columns = [
      col.accessor("name", {
        header: "Nome",
        cell: (info) => (
          <IGRPDataTableCellLink href="/u" description={info.row.original.email}>
            {info.getValue()}
          </IGRPDataTableCellLink>
        ),
      }),
    ]
    render(<IGRPDataTable columns={columns} data={data} />)
    const email = screen.getByText("ana.lopes@gov.cv")
    expect(email).toHaveClass("text-xs", "text-muted-foreground")
    expect(email.closest("a")).toBeNull()
    expect(email.parentElement).toContainElement(screen.getByRole("link", { name: "Ana Lopes" }))
  })

  it("meta.numeric right-aligns the header and the cells with tabular digits", () => {
    const columns = [col.accessor("perfis", { header: "Perfis", meta: { numeric: true } })]
    render(<IGRPDataTable columns={columns} data={data} />)
    expect(screen.getByRole("columnheader", { name: "Perfis" })).toHaveClass("text-right")
    expect(screen.getByText("2").closest("td")).toHaveClass("text-right", "tabular-nums")
  })
})
