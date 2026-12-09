import { afterEach, describe, expect, it, vi } from "vitest"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPDataTable } from "../index.js"
import { createIGRPColumnHelper } from "../column-helper.js"
import type { IGRPDataTableAction } from "../types.js"

type Row = { id: number; name: string }

const col = createIGRPColumnHelper<Row>()
const columns = [col.accessor("name", { header: "Nome" })]
const data: Row[] = [{ id: 1, name: "Alice" }]
const getRowLabel = (row: Row) => row.name

const actions: IGRPDataTableAction<Row>[] = [
  { type: "link", label: "Ver", href: () => "/x" },
  { type: "alert", label: "Eliminar", title: "Eliminar Alice?", onConfirm: () => {} },
  {
    type: "modal",
    label: "Editar",
    render: (row, close) => (
      <button type="button" onClick={close}>
        Fechar {row.original.name}
      </button>
    ),
  },
]

// The presentation follows the pointer, not the width: stub `(pointer: coarse)`.
function usePointer(coarse: boolean) {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches: coarse && query.includes("pointer: coarse"),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList
  )
}
afterEach(() => vi.restoreAllMocks())

// vaul captures the pointer when a drag starts; jsdom has no pointer capture.
if (!Element.prototype.setPointerCapture) {
  Element.prototype.setPointerCapture = () => {}
  Element.prototype.releasePointerCapture = () => {}
}

describe("IGRPDataTable adaptive row actions", () => {
  it("with a mouse, opens a menu from «Ações para {nome}»", async () => {
    usePointer(false)
    render(<IGRPDataTable columns={columns} data={data} actions={actions} getRowLabel={getRowLabel} />)

    await userEvent.click(screen.getByRole("button", { name: "Ações para Alice" }))
    const menu = await screen.findByRole("menu")
    expect(
      within(menu)
        .getAllByRole("menuitem")
        .map((item) => item.textContent)
    ).toEqual(["Ver", "Eliminar", "Editar"])
  })

  it("on a touch screen, opens a bottom sheet with the same name and the actions in the same order", async () => {
    usePointer(true)
    render(<IGRPDataTable columns={columns} data={data} actions={actions} getRowLabel={getRowLabel} />)

    await userEvent.click(screen.getByRole("button", { name: "Ações para Alice" }))
    const sheet = await screen.findByRole("dialog", { name: "Ações para Alice" })
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()
    expect(
      // DOM order is Tab order.
      [...sheet.querySelectorAll("a, button")].map((item) => item.textContent)
    ).toEqual(["Ver", "Eliminar", "Editar"])
  })

  it("on a touch screen, an action in the sheet opens its own dialog", async () => {
    usePointer(true)
    render(<IGRPDataTable columns={columns} data={data} actions={actions} getRowLabel={getRowLabel} />)

    await userEvent.click(screen.getByRole("button", { name: "Ações para Alice" }))
    await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Editar" }))

    const closeButton = await screen.findByRole("button", { name: "Fechar Alice" })
    await userEvent.click(closeButton)
    expect(screen.queryByRole("button", { name: "Fechar Alice" })).not.toBeInTheDocument()
    // Focus goes back to the row's ⋯, not to <body>.
    await waitFor(() => expect(screen.getByRole("button", { name: "Ações para Alice" })).toHaveFocus())
  })

  it("on a touch screen, an alert action asks before it runs", async () => {
    usePointer(true)
    const onConfirm = vi.fn()
    render(
      <IGRPDataTable
        columns={columns}
        data={data}
        actions={[...actions.slice(0, 1), { ...actions[1]!, onConfirm } as IGRPDataTableAction<Row>, actions[2]!]}
        getRowLabel={getRowLabel}
      />
    )

    await userEvent.click(screen.getByRole("button", { name: "Ações para Alice" }))
    await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Eliminar" }))
    const alert = await screen.findByRole("alertdialog", { name: "Eliminar Alice?" })
    await userEvent.click(within(alert).getByRole("button", { name: "Confirmar" }))
    expect(onConfirm).toHaveBeenCalledOnce()
  })

  // Canvas «Ações por linha»: a 32 px target (44 px below 768 px) with the standard focus ring.
  it.each([
    ["a mouse", false],
    ["a touch screen", true],
  ])("with %s, the ⋯ is a 32 px target, 44 px below 768 px, with the focus ring", (_, coarse) => {
    usePointer(coarse)
    render(<IGRPDataTable columns={columns} data={data} actions={actions} getRowLabel={getRowLabel} />)
    expect(screen.getByRole("button", { name: "Ações para Alice" })).toHaveClass(
      "size-8",
      "max-md:size-11",
      "focus-visible:focus-ring"
    )
  })

  it("names the actions column header for screen readers", () => {
    usePointer(false)
    render(<IGRPDataTable columns={columns} data={data} actions={actions} />)
    expect(screen.getByRole("columnheader", { name: "Ações" })).toBeInTheDocument()
  })

  it("without getRowLabel, keeps «Abrir ações»", () => {
    usePointer(false)
    render(<IGRPDataTable columns={columns} data={data} actions={actions} />)
    expect(screen.getByRole("button", { name: "Abrir ações" })).toBeInTheDocument()
  })
})
