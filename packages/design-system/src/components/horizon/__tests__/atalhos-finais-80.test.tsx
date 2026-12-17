import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import type { ColumnDef } from "../data-table/tanstack.js"
import { IGRPServerDataTable } from "../data-table/server.js"
import { IGRPDataTable } from "../data-table/index.js"
import { IGRPOtpField } from "../otp-field.js"
import { IGRPRowActions } from "../row-actions-menu.js"
import { IGRPEntityHeader } from "../entity-header.js"

// The last features the Application Center worked around with `shortcut:` comments (#80).

type Row = { id: string; name: string }
const rows = (n: number): Row[] => Array.from({ length: n }, (_, i) => ({ id: String(i + 1), name: `Row ${i + 1}` }))
const columns: ColumnDef<Row, unknown>[] = [{ accessorKey: "name", header: "Name" }]
const noun = { one: "evento", other: "eventos" }

function server(props: Partial<React.ComponentProps<typeof IGRPServerDataTable<Row, unknown>>> = {}) {
  return (
    <IGRPServerDataTable<Row, unknown>
      columns={columns}
      data={rows(20)}
      pagination={{ pageIndex: 1, pageSize: 20, totalPages: 618, totalElements: 12345 }}
      onPaginationChange={() => {}}
      pageSizeOptions={[20]}
      {...props}
    />
  )
}

describe("pagination range line", () => {
  it("groups the numbers and appends the noun", () => {
    render(server({ itemNoun: noun }))
    expect(screen.getByText("21–40 de 12.345 eventos")).toBeInTheDocument()
  })

  it("shows a single row without a range, in the singular", () => {
    render(
      server({
        data: rows(1),
        itemNoun: noun,
        pagination: { pageIndex: 0, pageSize: 20, totalPages: 1, totalElements: 1 },
      })
    )
    expect(screen.getByText("1 de 1 evento")).toBeInTheDocument()
  })

  it("IGRPDataTable takes the noun from pagination", () => {
    render(
      <IGRPDataTable<Row, unknown>
        columns={columns}
        data={rows(30)}
        showPagination
        pagination={{ pageSizeOptions: [10], itemNoun: noun }}
      />
    )
    expect(screen.getByText("1–10 de 30 eventos")).toBeInTheDocument()
  })
})

describe("numeric pagination first and last buttons", () => {
  it("adds them with showFirstLast and moves to the first and last page", async () => {
    const onPaginationChange = vi.fn()
    render(server({ paginationType: "numeric", showFirstLast: true, onPaginationChange }))
    await userEvent.click(screen.getByRole("button", { name: "Ir para a última página" }))
    expect(onPaginationChange).toHaveBeenLastCalledWith(617, 20)
    await userEvent.click(screen.getByRole("button", { name: "Ir para a primeira página" }))
    expect(onPaginationChange).toHaveBeenLastCalledWith(0, 20)
  })

  it("leaves them out by default", () => {
    render(server({ paginationType: "numeric" }))
    expect(screen.queryByRole("button", { name: "Ir para a última página" })).toBeNull()
  })
})

describe("paginationPending", () => {
  it.each(["simple", "numeric"] as const)("disables the %s controls while the next page loads", (type) => {
    render(server({ paginationType: type, showFirstLast: true, paginationPending: true }))
    for (const name of ["Ir para a primeira página", "Ir para a última página"]) {
      expect(screen.getByRole("button", { name })).toBeDisabled()
    }
    expect(screen.getByRole("combobox")).toBeDisabled()
  })
})

describe("IGRPOtpField layout props", () => {
  it("forwards autoFocusTitle and steps to the card", () => {
    render(
      <IGRPOtpField
        onSubmit={() => ({ ok: true })}
        onResend={() => {}}
        destination="m***@gov.cv"
        autoFocusTitle
        steps={[
          { id: "email", title: "Email" },
          { id: "code", title: "Código" },
        ]}
        current="code"
      />
    )
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus()
    expect(screen.getByText(/2 de 2/)).toBeInTheDocument()
  })
})

describe("outlined ⋯ trigger", () => {
  const actions = [
    { id: "a", label: "Editar", onSelect: () => {} },
    { id: "b", label: "Eliminar…", tone: "destructive" as const, onSelect: () => {} },
  ]

  it("IGRPRowActions takes triggerVariant='outline', at the control height", () => {
    render(<IGRPRowActions itemLabel="Finanças" actions={actions} triggerVariant="outline" />)
    const trigger = screen.getByRole("button", { name: "Ações para Finanças" })
    expect(trigger).toHaveClass("border-input", "size-(--icon-btn)")
  })

  it("IGRPRowActions stays ghost by default", () => {
    render(<IGRPRowActions itemLabel="Finanças" actions={actions} />)
    expect(screen.getByRole("button", { name: "Ações para Finanças" })).not.toHaveClass("border-input")
  })

  it("IGRPEntityHeader's ⋯ is outlined like the secondary actions beside it", () => {
    render(<IGRPEntityHeader title="Finanças" secondaryActions={actions} />)
    expect(screen.getByRole("button", { name: "Mais ações" })).toHaveClass("border-input", "size-(--icon-btn)")
  })
})
