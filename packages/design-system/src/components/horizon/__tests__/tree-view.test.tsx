import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { IGRPTreeView, type IGRPTreeViewItem } from "../tree-view.js"

const items: IGRPTreeViewItem[] = [
  {
    id: "dg",
    label: "Direção-Geral",
    children: [
      { id: "rh", label: "Recursos Humanos" },
      {
        id: "ti",
        label: "Tecnologias",
        children: [{ id: "infra", label: "Infraestrutura" }],
      },
    ],
  },
  { id: "fin", label: "Finanças" },
  { id: "arq", label: "Arquivo", disabled: true },
]

const item = (name: string) => screen.getByRole("treeitem", { name })

describe("IGRPTreeView", () => {
  it("is a tree whose items say their level and position", () => {
    render(<IGRPTreeView aria-label="Departamentos" items={items} defaultExpandedIds={["dg"]} />)

    expect(screen.getByRole("tree", { name: "Departamentos" })).toBeInTheDocument()
    expect(item("Direção-Geral")).toHaveAttribute("aria-level", "1")
    expect(item("Direção-Geral")).toHaveAttribute("aria-posinset", "1")
    expect(item("Direção-Geral")).toHaveAttribute("aria-setsize", "3")
    expect(item("Direção-Geral")).toHaveAttribute("aria-expanded", "true")

    expect(item("Tecnologias")).toHaveAttribute("aria-level", "2")
    expect(item("Tecnologias")).toHaveAttribute("aria-posinset", "2")
    expect(item("Tecnologias")).toHaveAttribute("aria-setsize", "2")
    expect(item("Tecnologias")).toHaveAttribute("aria-expanded", "false")
    expect(item("Finanças")).not.toHaveAttribute("aria-expanded")

    // The open item's children sit in a group.
    const [group] = screen.getAllByRole("group")
    expect(
      within(group!)
        .getAllByRole("treeitem")
        .map((t) => t.textContent)
    ).toEqual(["Recursos Humanos", "Tecnologias"])
  })

  it("has a single Tab stop", async () => {
    render(
      <>
        <IGRPTreeView aria-label="Departamentos" items={items} defaultExpandedIds={["dg"]} />
        <button type="button">depois</button>
      </>
    )
    await userEvent.tab()
    expect(item("Direção-Geral")).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole("button", { name: "depois" })).toHaveFocus()
  })

  it("moves with the arrows: down and up over visible items, right opens, left closes and goes to the parent", async () => {
    render(<IGRPTreeView aria-label="Departamentos" items={items} />)
    await userEvent.tab()

    await userEvent.keyboard("{ArrowDown}")
    expect(item("Finanças")).toHaveFocus()
    // Disabled items are skipped.
    await userEvent.keyboard("{ArrowDown}")
    expect(item("Finanças")).toHaveFocus()
    await userEvent.keyboard("{ArrowUp}")
    expect(item("Direção-Geral")).toHaveFocus()

    await userEvent.keyboard("{ArrowRight}")
    expect(item("Direção-Geral")).toHaveAttribute("aria-expanded", "true")
    await userEvent.keyboard("{ArrowRight}")
    expect(item("Recursos Humanos")).toHaveFocus()

    await userEvent.keyboard("{ArrowLeft}")
    expect(item("Direção-Geral")).toHaveFocus()
    await userEvent.keyboard("{ArrowLeft}")
    expect(item("Direção-Geral")).toHaveAttribute("aria-expanded", "false")
    expect(screen.queryByRole("treeitem", { name: "Recursos Humanos" })).not.toBeInTheDocument()

    await userEvent.keyboard("{End}")
    expect(item("Finanças")).toHaveFocus()
    await userEvent.keyboard("{Home}")
    expect(item("Direção-Geral")).toHaveFocus()
  })

  it("keeps the Tab stop on the last item reached", async () => {
    render(
      <>
        <button type="button">antes</button>
        <IGRPTreeView aria-label="Departamentos" items={items} />
        <button type="button">depois</button>
      </>
    )
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.keyboard("{ArrowDown}")
    await userEvent.tab()
    await userEvent.tab({ shift: true })
    expect(item("Finanças")).toHaveFocus()
  })

  it("selects with Enter or a click, and marks the selected item", async () => {
    const onSelect = vi.fn()
    render(<IGRPTreeView aria-label="Departamentos" items={items} onSelect={onSelect} />)
    await userEvent.tab()
    await userEvent.keyboard("{ArrowDown}{Enter}")
    expect(onSelect).toHaveBeenLastCalledWith(expect.objectContaining({ id: "fin" }))
    expect(item("Finanças")).toHaveAttribute("aria-selected", "true")

    await userEvent.click(screen.getByText("Direção-Geral"))
    expect(onSelect).toHaveBeenLastCalledWith(expect.objectContaining({ id: "dg" }))
    expect(item("Direção-Geral")).toHaveAttribute("aria-expanded", "true")
  })

  it("does not select a disabled item", async () => {
    const onSelect = vi.fn()
    render(<IGRPTreeView aria-label="Departamentos" items={items} onSelect={onSelect} />)
    expect(item("Arquivo")).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(screen.getByText("Arquivo"))
    expect(onSelect).not.toHaveBeenCalled()
  })

  it("still moves with the arrows after a click on a disabled item", async () => {
    render(<IGRPTreeView aria-label="Departamentos" items={items} />)
    await userEvent.click(screen.getByText("Arquivo"))
    await userEvent.keyboard("{ArrowUp}")
    expect(item("Finanças")).toHaveFocus()
  })

  it("does not select or toggle when a button in endContent is clicked", async () => {
    const onSelect = vi.fn()
    const onEdit = vi.fn()
    render(
      <IGRPTreeView
        aria-label="Departamentos"
        items={[
          {
            ...items[0]!,
            endContent: (
              <button type="button" onClick={onEdit}>
                Editar
              </button>
            ),
          },
        ]}
        onSelect={onSelect}
      />
    )
    await userEvent.click(screen.getByRole("button", { name: "Editar" }))
    expect(onEdit).toHaveBeenCalledOnce()
    expect(onSelect).not.toHaveBeenCalled()
    // endContent's text is part of the item's name.
    expect(screen.getByRole("treeitem", { name: "Direção-Geral Editar" })).toHaveAttribute("aria-expanded", "false")
  })

  it("moves focus to the Tab stop when the focused item is hidden", async () => {
    const { rerender } = render(<IGRPTreeView aria-label="Departamentos" items={items} expandedIds={["dg"]} />)
    await userEvent.tab()
    await userEvent.keyboard("{ArrowDown}")
    expect(item("Recursos Humanos")).toHaveFocus()
    rerender(<IGRPTreeView aria-label="Departamentos" items={items} expandedIds={[]} />)
    expect(item("Direção-Geral")).toHaveFocus()
  })

  it("reports expansion changes when controlled", async () => {
    const onExpandedChange = vi.fn()
    render(
      <IGRPTreeView aria-label="Departamentos" items={items} expandedIds={[]} onExpandedChange={onExpandedChange} />
    )
    await userEvent.tab()
    await userEvent.keyboard("{ArrowRight}")
    expect(onExpandedChange).toHaveBeenLastCalledWith(["dg"])
    // Controlled: stays closed until the parent passes the new ids.
    expect(item("Direção-Geral")).toHaveAttribute("aria-expanded", "false")
  })
})
