import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { renderToString } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"

import { IGRPResponsivePanel } from "../responsive-panel.js"

// jsdom has no layout: answer `(min-width: Npx)` against a chosen window width.
function useWidth(width: number) {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches: Number(/min-width:\s*(\d+)px/.exec(query)?.[1] ?? Infinity) <= width,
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

// jsdom has no pointer capture; vaul calls it when a click lands inside the drawer.
HTMLElement.prototype.setPointerCapture ??= () => {}
HTMLElement.prototype.releasePointerCapture ??= () => {}

function Harness({ initialOpen = true, breakpoint }: { initialOpen?: boolean; breakpoint?: "sm" | "md" | "lg" }) {
  const [open, setOpen] = useState(initialOpen)
  return (
    <>
      <button type="button" id="dep-trigger" onClick={() => setOpen((o) => !o)}>
        Departamentos
      </button>
      <IGRPResponsivePanel
        open={open}
        onOpenChange={setOpen}
        title="Departamentos"
        description="Escolha um departamento"
        trigger="dep-trigger"
        breakpoint={breakpoint}
      >
        <p>Recursos Humanos</p>
      </IGRPResponsivePanel>
    </>
  )
}

// By id: a modal hides the rest of the page from the accessibility tree.
const trigger = () => document.getElementById("dep-trigger")!

describe("IGRPResponsivePanel", () => {
  it("above the breakpoint renders an inline aside named by the title, not a dialog", () => {
    useWidth(1280)
    render(<Harness />)
    const aside = screen.getByRole("complementary", { name: "Departamentos" })
    expect(aside).toHaveTextContent("Recursos Humanos")
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    expect(trigger()).toHaveAttribute("aria-expanded", "true")
    expect(trigger()).toHaveAttribute("aria-controls", aside.id)
  })

  it("inline: «Fechar» closes it, and focus returns to the trigger", async () => {
    useWidth(1280)
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole("button", { name: "Fechar" }))
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument()
    expect(trigger()).toHaveAttribute("aria-expanded", "false")
    expect(trigger()).toHaveFocus()
  })

  it("renders nothing while closed", () => {
    useWidth(1280)
    render(<Harness initialOpen={false} />)
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument()
    expect(screen.queryByText("Recursos Humanos")).not.toBeInTheDocument()
  })

  it("between sm and the breakpoint opens one Sheet dialog with title and description", async () => {
    useWidth(900)
    const user = userEvent.setup()
    render(<Harness />)
    const dialog = await screen.findByRole("dialog", { name: "Departamentos" })
    expect(dialog).toHaveAccessibleDescription("Escolha um departamento")
    expect(dialog).toHaveAttribute("data-slot", "sheet-content")
    expect(screen.getAllByRole("dialog")).toHaveLength(1)
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument()
    expect(trigger()).toHaveAttribute("aria-controls", dialog.id)

    await user.click(screen.getByRole("button", { name: "Fechar" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(trigger()).toHaveFocus()
  })

  it("follows the breakpoint prop: md at 900 px is inline", () => {
    useWidth(900)
    render(<Harness breakpoint="md" />)
    expect(screen.getByRole("complementary", { name: "Departamentos" })).toBeInTheDocument()
  })

  it("below sm opens a Drawer dialog instead", async () => {
    useWidth(375)
    render(<Harness />)
    const dialog = await screen.findByRole("dialog", { name: "Departamentos" })
    expect(dialog).toHaveAttribute("data-slot", "drawer-content")
    expect(screen.getAllByRole("dialog")).toHaveLength(1)
    expect(screen.getByRole("button", { name: "Fechar" })).toBeInTheDocument()
  })

  // vaul defaults autoFocus to false: focus stayed on the trigger behind the open drawer.
  it("below sm moves focus into the drawer when it opens from the trigger", async () => {
    useWidth(375)
    render(<Harness initialOpen={false} />)
    await userEvent.click(trigger())
    const dialog = await screen.findByRole("dialog", { name: "Departamentos" })
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement))
  })

  it("below sm returns focus to the trigger when «Fechar» closes the drawer", async () => {
    useWidth(375)
    render(<Harness initialOpen={false} />)
    await userEvent.click(trigger())
    await screen.findByRole("dialog", { name: "Departamentos" })
    await userEvent.click(screen.getByRole("button", { name: "Fechar" }))
    await waitFor(() => expect(trigger()).toHaveFocus())
  })

  it("on the server renders the inline layout", () => {
    const html = renderToString(<Harness />)
    expect(html).toContain("<aside")
    expect(html).toContain("Recursos Humanos")
  })
})
