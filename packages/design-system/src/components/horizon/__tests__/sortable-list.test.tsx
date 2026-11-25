import { beforeAll, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"

import { IGRPSortableList, igrpMoveItem } from "../sortable-list.js"

// Canvas T06 «Aplicações» (menus of an application) and M06: reorder with drag and keyboard, position announced.
beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia
})

type Menu = { id: string; name: string }
const MENUS: Menu[] = [
  { id: "a", name: "Início" },
  { id: "b", name: "Pedidos" },
  { id: "c", name: "Relatórios" },
  { id: "d", name: "Definições" },
  { id: "e", name: "Ajuda" },
]

function Harness({ onReorder, disabled }: { onReorder?: (next: Menu[]) => void; disabled?: boolean }) {
  const [items, setItems] = useState(MENUS)
  return (
    <IGRPSortableList
      label="Menus"
      items={items}
      getId={(m) => m.id}
      getLabel={(m) => m.name}
      disabled={disabled}
      onReorder={(next) => {
        setItems(next)
        onReorder?.(next)
      }}
    />
  )
}

const names = () =>
  within(screen.getByRole("list", { name: "Menus" }))
    .getAllByRole("listitem")
    .map((li) => li.textContent)
const order = () => names().map((t) => MENUS.find((m) => t!.includes(m.name))!.id)
const live = () => screen.getByRole("status")
const handle = (name: string) => screen.getByRole("button", { name: `Reordenar ${name}` })

describe("igrpMoveItem", () => {
  it("moves an item down, up, and to the ends", () => {
    expect(igrpMoveItem(["a", "b", "c", "d"], 0, 2)).toEqual(["b", "c", "a", "d"])
    expect(igrpMoveItem(["a", "b", "c", "d"], 3, 1)).toEqual(["a", "d", "b", "c"])
    expect(igrpMoveItem(["a", "b", "c"], 2, 0)).toEqual(["c", "a", "b"])
    expect(igrpMoveItem(["a", "b", "c"], 0, 2)).toEqual(["b", "c", "a"])
  })

  it("returns a copy, and the same order when from equals to or an index is out of range", () => {
    const ids = ["a", "b", "c"]
    expect(igrpMoveItem(ids, 1, 1)).toEqual(ids)
    expect(igrpMoveItem(ids, 1, 1)).not.toBe(ids)
    expect(igrpMoveItem(ids, -1, 1)).toEqual(ids)
    expect(igrpMoveItem(ids, 0, 3)).toEqual(ids)
    expect(ids).toEqual(["a", "b", "c"])
  })
})

describe("IGRPSortableList", () => {
  it("renders a named list; each handle is named after its row and described by the instructions", () => {
    render(<Harness />)
    expect(names()).toHaveLength(5)
    const h = handle("Pedidos")
    expect(h).toHaveAccessibleDescription(
      "Para reordenar, prima espaço na pega, use as setas e prima espaço para largar. Esc cancela."
    )
    expect(live()).toHaveAttribute("aria-live", "polite")
  })

  describe("keyboard", () => {
    it("Space lifts, arrows move, Space drops; announces each step; focus stays on the handle", async () => {
      const onReorder = vi.fn()
      render(<Harness onReorder={onReorder} />)
      handle("Pedidos").focus()
      await userEvent.keyboard(" ")
      expect(live()).toHaveTextContent("Pedidos levantado. Posição 2 de 5.")
      expect(handle("Pedidos").closest("li")).toHaveAttribute("data-state", "lifted")

      await userEvent.keyboard("{ArrowDown}")
      expect(live()).toHaveTextContent("Posição 3 de 5")
      expect(order()).toEqual(["a", "c", "b", "d", "e"])
      expect(handle("Pedidos")).toHaveFocus()
      expect(onReorder).not.toHaveBeenCalled()

      await userEvent.keyboard("{ArrowDown}{ArrowUp}")
      expect(handle("Pedidos")).toHaveFocus()
      await userEvent.keyboard(" ")
      expect(live()).toHaveTextContent("Pedidos largado na posição 3 de 5")
      expect(onReorder).toHaveBeenCalledTimes(1)
      expect(onReorder.mock.calls[0]![0].map((m: Menu) => m.id)).toEqual(["a", "c", "b", "d", "e"])
      expect(order()).toEqual(["a", "c", "b", "d", "e"])
      expect(handle("Pedidos")).toHaveFocus()
      expect(handle("Pedidos").closest("li")).not.toHaveAttribute("data-state", "lifted")
    })

    it("Esc cancels and restores the original order", async () => {
      const onReorder = vi.fn()
      render(<Harness onReorder={onReorder} />)
      handle("Início").focus()
      await userEvent.keyboard(" {ArrowDown}{ArrowDown}")
      expect(order()).toEqual(["b", "c", "a", "d", "e"])
      await userEvent.keyboard("{Escape}")
      expect(live()).toHaveTextContent("Reordenação cancelada.")
      expect(order()).toEqual(["a", "b", "c", "d", "e"])
      expect(onReorder).not.toHaveBeenCalled()
      expect(handle("Início")).toHaveFocus()
    })

    it("stops at the ends and does not reorder when dropped in place", async () => {
      const onReorder = vi.fn()
      render(<Harness onReorder={onReorder} />)
      handle("Início").focus()
      await userEvent.keyboard(" {ArrowUp}")
      expect(order()).toEqual(["a", "b", "c", "d", "e"])
      await userEvent.keyboard(" ")
      expect(onReorder).not.toHaveBeenCalled()
      expect(live()).toHaveTextContent("Início largado na posição 1 de 5")
    })

    it("arrows do nothing until the item is lifted", async () => {
      render(<Harness />)
      handle("Pedidos").focus()
      await userEvent.keyboard("{ArrowDown}")
      expect(order()).toEqual(["a", "b", "c", "d", "e"])
    })
  })

  describe("menu (touch and fallback)", () => {
    it("«Mover para cima» / «Mover para baixo» reorder and announce", async () => {
      const onReorder = vi.fn()
      render(<Harness onReorder={onReorder} />)
      await userEvent.click(screen.getByRole("button", { name: "Ações para Relatórios" }))
      await userEvent.click(screen.getByRole("menuitem", { name: "Mover para cima" }))
      expect(order()).toEqual(["a", "c", "b", "d", "e"])
      expect(live()).toHaveTextContent("Relatórios largado na posição 2 de 5")

      await userEvent.click(screen.getByRole("button", { name: "Ações para Relatórios" }))
      await userEvent.click(screen.getByRole("menuitem", { name: "Mover para baixo" }))
      await userEvent.click(screen.getByRole("button", { name: "Ações para Relatórios" }))
      await userEvent.click(screen.getByRole("menuitem", { name: "Mover para baixo" }))
      expect(order()).toEqual(["a", "b", "d", "c", "e"])
      expect(onReorder).toHaveBeenCalledTimes(3)
    })

    it("disables «Mover para cima» on the first row and «Mover para baixo» on the last", async () => {
      render(<Harness />)
      await userEvent.click(screen.getByRole("button", { name: "Ações para Início" }))
      expect(screen.getByRole("menuitem", { name: "Mover para cima" })).toHaveAttribute("aria-disabled", "true")
      expect(screen.getByRole("menuitem", { name: "Mover para baixo" })).not.toHaveAttribute("aria-disabled")
      await userEvent.keyboard("{Escape}")
      await userEvent.click(screen.getByRole("button", { name: "Ações para Ajuda" }))
      expect(screen.getByRole("menuitem", { name: "Mover para baixo" })).toHaveAttribute("aria-disabled", "true")
    })
  })

  describe("native drag and drop", () => {
    const dataTransfer = () => ({
      setData: vi.fn(),
      getData: vi.fn(),
      setDragImage: vi.fn(),
      effectAllowed: "",
      dropEffect: "",
    })

    it("drags a row down: dims it, shows the drop line after the target, reorders on drop", () => {
      const onReorder = vi.fn()
      render(<Harness onReorder={onReorder} />)
      const dt = dataTransfer()
      const row = (name: string) => handle(name).closest("li")!
      fireEvent.dragStart(handle("Início"), { dataTransfer: dt })
      expect(dt.setData).toHaveBeenCalledWith("text/plain", "a")
      expect(row("Início")).toHaveAttribute("data-state", "dragging")

      fireEvent.dragOver(row("Relatórios"), { dataTransfer: dt })
      const indicator = row("Relatórios").querySelector("[data-drop-indicator]")
      expect(indicator).toHaveAttribute("data-drop-indicator", "after")
      expect(document.querySelectorAll("[data-drop-indicator]")).toHaveLength(1)

      fireEvent.drop(row("Relatórios"), { dataTransfer: dt })
      fireEvent.dragEnd(handle("Início"), { dataTransfer: dt })
      expect(order()).toEqual(["b", "c", "a", "d", "e"])
      expect(onReorder).toHaveBeenCalledTimes(1)
      expect(live()).toHaveTextContent("Início largado na posição 3 de 5")
      expect(document.querySelectorAll("[data-drop-indicator]")).toHaveLength(0)
      expect(row("Início")).not.toHaveAttribute("data-state")
    })

    it("dragging up shows the line before the target", () => {
      render(<Harness />)
      const dt = dataTransfer()
      const row = (name: string) => handle(name).closest("li")!
      fireEvent.dragStart(handle("Ajuda"), { dataTransfer: dt })
      fireEvent.dragOver(row("Pedidos"), { dataTransfer: dt })
      expect(row("Pedidos").querySelector("[data-drop-indicator]")).toHaveAttribute("data-drop-indicator", "before")
      fireEvent.drop(row("Pedidos"), { dataTransfer: dt })
      expect(order()).toEqual(["a", "e", "b", "c", "d"])
    })

    it("dragend without a drop leaves the order and clears the state", () => {
      const onReorder = vi.fn()
      render(<Harness onReorder={onReorder} />)
      const dt = dataTransfer()
      fireEvent.dragStart(handle("Início"), { dataTransfer: dt })
      fireEvent.dragOver(handle("Ajuda").closest("li")!, { dataTransfer: dt })
      fireEvent.dragEnd(handle("Início"), { dataTransfer: dt })
      expect(onReorder).not.toHaveBeenCalled()
      expect(document.querySelectorAll("[data-drop-indicator]")).toHaveLength(0)
      expect(document.querySelectorAll("[data-state=dragging]")).toHaveLength(0)
    })
  })

  it("disabled: handles are disabled and not draggable, keys and menu moves do nothing", async () => {
    const onReorder = vi.fn()
    render(<Harness onReorder={onReorder} disabled />)
    expect(handle("Pedidos")).toBeDisabled()
    expect(handle("Pedidos")).not.toHaveAttribute("draggable", "true")
    await userEvent.click(screen.getByRole("button", { name: "Ações para Pedidos" }))
    expect(screen.getByRole("menuitem", { name: "Mover para cima" })).toHaveAttribute("aria-disabled", "true")
    expect(screen.getByRole("menuitem", { name: "Mover para baixo" })).toHaveAttribute("aria-disabled", "true")
  })

  it("renderItem places the handle and the actions in a custom row", () => {
    render(
      <IGRPSortableList
        label="Menus"
        items={MENUS}
        getId={(m) => m.id}
        getLabel={(m) => m.name}
        onReorder={() => {}}
        renderItem={(m, { handle: h, actions }) => (
          <div data-testid={`row-${m.id}`}>
            {h}
            <strong>{m.name.toUpperCase()}</strong>
            {actions}
          </div>
        )}
      />
    )
    const row = screen.getByTestId("row-b")
    expect(within(row).getByText("PEDIDOS")).toBeInTheDocument()
    expect(within(row).getByRole("button", { name: "Reordenar Pedidos" })).toBeInTheDocument()
    expect(within(row).getByRole("button", { name: "Ações para Pedidos" })).toBeInTheDocument()
  })
})
