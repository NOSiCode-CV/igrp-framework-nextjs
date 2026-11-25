import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { IGRPTreeView, type IGRPTreeViewItem } from "../tree-view.js"

// Canvas board «TreeView» (Templates v3): actions per row (treegrid), counts, reorder, empty and loading.

const tree = (over: Partial<IGRPTreeViewItem> = {}): IGRPTreeViewItem[] => [
  {
    id: "rh",
    label: "Recursos Humanos",
    count: 3,
    children: [
      { id: "form", label: "Formação" },
      { id: "recr", label: "Recrutamento" },
      { id: "sel", label: "Seleção" },
    ],
    ...over,
  },
  { id: "fin", label: "Finanças", count: 120 },
]

const row = (name: string) => screen.getByRole("row", { name: new RegExp(`^${name}`) })

describe("IGRPTreeView v3", () => {
  // jsdom ignores the flex layout that puts spaces between the parts of the name in a browser.
  it("shows a count per node with an accessible text, hidden at 0, «99+» above 99", () => {
    render(<IGRPTreeView aria-label="Departamentos" items={[...tree(), { id: "z", label: "Zero", count: 0 }]} />)
    expect(screen.getByRole("treeitem", { name: /^Recursos Humanos ?3 ?itens$/ })).toBeInTheDocument()
    expect(screen.getByRole("treeitem", { name: /^Finanças ?99\+ ?itens$/ })).toBeInTheDocument()
    expect(screen.getByRole("treeitem", { name: "Zero" })).toBeInTheDocument()
  })

  it("stays a plain tree without actions or reorder", () => {
    render(<IGRPTreeView aria-label="Departamentos" items={tree()} />)
    expect(screen.getByRole("tree")).toBeInTheDocument()
    expect(screen.queryByRole("treegrid")).not.toBeInTheDocument()
  })

  it("becomes a treegrid with name and actions cells when items have actions", () => {
    const onEdit = vi.fn()
    render(
      <IGRPTreeView
        aria-label="Departamentos"
        defaultExpandedIds={["rh"]}
        items={tree({
          actions: [
            { id: "edit", label: "Editar", onSelect: onEdit },
            { id: "del", label: "Eliminar…", tone: "destructive" },
          ],
        })}
      />
    )
    expect(screen.getByRole("treegrid", { name: "Departamentos" })).toBeInTheDocument()
    const rh = row("Recursos Humanos")
    expect(rh).toHaveAccessibleName(/^Recursos Humanos ?3 ?itens$/)
    expect(rh).toHaveAttribute("aria-level", "1")
    expect(rh).toHaveAttribute("aria-expanded", "true")
    expect(row("Formação")).toHaveAttribute("aria-level", "2")
    expect(row("Formação")).toHaveAttribute("aria-posinset", "1")
    expect(row("Formação")).toHaveAttribute("aria-setsize", "3")
    expect(within(rh).getAllByRole("gridcell")).toHaveLength(2)
    expect(screen.queryByRole("treeitem")).not.toBeInTheDocument()
  })

  it("keeps one Tab stop: the action buttons are reached with the arrows, not Tab", async () => {
    render(
      <>
        <IGRPTreeView
          aria-label="Departamentos"
          items={tree({
            actions: [
              { id: "edit", label: "Editar" },
              { id: "del", label: "Eliminar…", tone: "destructive" },
            ],
          })}
        />
        <button type="button">depois</button>
      </>
    )
    await userEvent.tab()
    expect(row("Recursos Humanos")).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole("button", { name: "depois" })).toHaveFocus()
  })

  it("→ opens a closed row, then enters the actions cell; ← goes back to the row", async () => {
    render(
      <IGRPTreeView
        aria-label="Departamentos"
        items={tree({
          actions: [
            { id: "edit", label: "Editar" },
            { id: "del", label: "Eliminar…", tone: "destructive" },
          ],
        })}
      />
    )
    await userEvent.tab()
    await userEvent.keyboard("{ArrowRight}")
    expect(row("Recursos Humanos")).toHaveAttribute("aria-expanded", "true")
    await userEvent.keyboard("{ArrowRight}")
    expect(screen.getByRole("button", { name: "Ações para Recursos Humanos" })).toHaveFocus()
    await userEvent.keyboard("{ArrowLeft}")
    expect(row("Recursos Humanos")).toHaveFocus()
    // Down still moves between rows.
    await userEvent.keyboard("{ArrowDown}")
    expect(row("Formação")).toHaveFocus()
  })

  it("Shift+F10 on a row opens its actions menu; choosing an action does not select the row", async () => {
    const onEdit = vi.fn()
    const onSelect = vi.fn()
    render(
      <IGRPTreeView
        aria-label="Departamentos"
        onSelect={onSelect}
        items={tree({
          actions: [
            { id: "edit", label: "Editar", onSelect: onEdit },
            { id: "del", label: "Eliminar…", tone: "destructive" },
          ],
        })}
      />
    )
    await userEvent.tab()
    await userEvent.keyboard("{Shift>}{F10}{/Shift}")
    await userEvent.click(await screen.findByRole("menuitem", { name: "Editar" }))
    expect(onEdit).toHaveBeenCalledOnce()
    expect(onSelect).not.toHaveBeenCalled()
  })

  it("reorders siblings from the row menu and announces the new position", async () => {
    const onReorder = vi.fn()
    render(<IGRPTreeView aria-label="Departamentos" items={tree()} defaultExpandedIds={["rh"]} onReorder={onReorder} />)
    expect(screen.getByRole("treegrid")).toBeInTheDocument()

    await userEvent.click(screen.getByRole("button", { name: "Ações para Formação" }))
    // First sibling: cannot move up.
    expect(screen.getByRole("menuitem", { name: "Mover para cima" })).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(screen.getByRole("menuitem", { name: "Mover para baixo" }))
    expect(onReorder).toHaveBeenLastCalledWith("rh", ["recr", "form", "sel"])
    expect(screen.getByRole("status")).toHaveTextContent("«Formação» movido. Posição 2 de 3 em Recursos Humanos.")
  })

  it("reorders top-level items with Alt+↑/↓ and announces it", async () => {
    const onReorder = vi.fn()
    render(<IGRPTreeView aria-label="Departamentos" items={tree()} onReorder={onReorder} />)
    await userEvent.tab()
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}")
    expect(onReorder).toHaveBeenLastCalledWith(null, ["fin", "rh"])
    expect(screen.getByRole("status")).toHaveTextContent("«Recursos Humanos» movido. Posição 2 de 2.")
    // The last one cannot move further down.
    await userEvent.keyboard("{ArrowDown}{Alt>}{ArrowDown}{/Alt}")
    expect(onReorder).toHaveBeenCalledOnce()
  })

  it("keeps focus on the moved row once the parent applies the new order", async () => {
    const items = tree()
    const { rerender } = render(<IGRPTreeView aria-label="Departamentos" items={items} onReorder={() => {}} />)
    await userEvent.tab()
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}")
    rerender(<IGRPTreeView aria-label="Departamentos" items={[items[1]!, items[0]!]} onReorder={() => {}} />)
    expect(row("Recursos Humanos")).toHaveFocus()
  })

  it("shows a tree skeleton while loading", async () => {
    render(<IGRPTreeView aria-label="Departamentos" items={[]} loading />)
    expect(screen.queryByRole("tree")).not.toBeInTheDocument()
    expect(await screen.findByText("A carregar a árvore…")).toBeInTheDocument()
  })

  it("shows an empty state, replaceable by the caller", () => {
    const { rerender } = render(<IGRPTreeView aria-label="Departamentos" items={[]} />)
    expect(screen.getByRole("heading", { name: "Ainda não há elementos" })).toBeInTheDocument()
    rerender(<IGRPTreeView aria-label="Departamentos" items={[]} emptyState={<p>Ainda não há departamentos</p>} />)
    expect(screen.getByText("Ainda não há departamentos")).toBeInTheDocument()
  })
})
