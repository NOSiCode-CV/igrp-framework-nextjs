import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { SidebarMenuButton, SidebarProvider } from "../../primitives/sidebar.js"
import { TooltipProvider } from "../../primitives/tooltip.js"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../primitives/dropdown-menu.js"
import { IGRPButton } from "../button.js"
import { IGRPInfoTip } from "../info-tip.js"
import { IGRPPageHeader } from "../page-header/index.js"

// Record 67: leftovers of records 61, 64 and 65.
describe("IGRPButton · disabled reason (record 64, leftovers)", () => {
  it("the accessible description holds the reason exactly once, tooltip closed or open", async () => {
    render(
      <IGRPButton disabled disabledReason="Preencha o nome">
        Criar departamento
      </IGRPButton>
    )
    const button = screen.getByRole("button", { name: "Criar departamento" })
    expect(button).toHaveAccessibleDescription("Preencha o nome")
    await userEvent.tab()
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Preencha o nome")
    expect(button).toHaveAccessibleDescription("Preencha o nome")
  })

  it("a popup trigger with a reason never opens its menu, by keyboard or pointer", async () => {
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IGRPButton disabled disabledReason="Sem permissão">
            Ações
          </IGRPButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Apagar</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
    const trigger = screen.getByRole("button", { name: "Ações" })
    expect(trigger).toHaveAttribute("aria-disabled", "true")
    expect(trigger).not.toBeDisabled()
    await userEvent.tab()
    expect(trigger).toHaveFocus()
    for (const key of ["{Enter}", " ", "{ArrowDown}"]) {
      await userEvent.keyboard(key)
      expect(screen.queryByRole("menu")).not.toBeInTheDocument()
    }
    await userEvent.click(trigger)
    await act(async () => {})
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()
    expect(trigger).toHaveAttribute("aria-expanded", "false")
  })
})

describe("IGRPPageHeader · horizon stroke (record 64, H1)", () => {
  // jsdom has no layout: the stroke sits under the title because it is an absolute child of the
  // title column with no left offset (its static position), anchored to the header's bottom.
  for (const [name, props] of [
    ["without a back button", {}],
    ["with a back button", { backButton: <button type="button">Voltar</button> }],
    ["with meta and a back button", { meta: "Ativo", backButton: <button type="button">Voltar</button> }],
  ] as const) {
    it(`the stroke starts where the title starts, ${name}`, () => {
      const { container } = render(<IGRPPageHeader title="Utilizadores" {...props} />)
      const header = container.firstElementChild as HTMLElement
      const stroke = header.querySelector("[data-slot=page-header-horizon]") as HTMLElement
      const title = screen.getByRole("heading", { name: "Utilizadores" })
      const column = stroke.parentElement as HTMLElement
      expect(column).toContainElement(title)
      expect(column).not.toContainElement(screen.queryByRole("button", { name: "Voltar" }))
      expect(column.firstElementChild).toBe(stroke)
      expect(stroke).toHaveClass("absolute", "-bottom-px")
      expect(stroke.className).not.toMatch(/(^|\s)(left|start|inset)-/)
      // No positioned box between the stroke and the header, so -bottom-px is the header's line.
      for (let el = column; el !== header; el = el.parentElement as HTMLElement) {
        expect(el.className).not.toMatch(/(^|\s)(relative|absolute|fixed|sticky)(\s|$)/)
      }
    })
  }
})

const wait = (ms: number) => act(() => new Promise((r) => setTimeout(r, ms)))

describe("Tooltip delay of 300 ms everywhere (record 61, leftovers)", () => {
  it("the collapsed sidebar's tooltip waits 300 ms, even under a 0 ms provider", async () => {
    const user = userEvent.setup()
    render(
      <TooltipProvider delayDuration={0}>
        <SidebarProvider defaultOpen={false}>
          <SidebarMenuButton tooltip="Início">I</SidebarMenuButton>
        </SidebarProvider>
      </TooltipProvider>
    )
    await user.hover(screen.getByRole("button", { name: "I" }))
    await wait(150)
    expect(screen.queryByRole("tooltip")).toBeNull()
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Início")
  })

  it("InfoTip: hover previews after 300 ms; a click pins it at once", async () => {
    const user = userEvent.setup()
    render(<IGRPInfoTip label="NIF" content="Número de identificação fiscal." />)
    const button = screen.getByRole("button", { name: /NIF/ })
    await user.hover(button)
    await wait(150)
    expect(screen.queryByRole("tooltip")).toBeNull()
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Número de identificação fiscal.")

    await user.unhover(button)
    await user.click(document.body)
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull())
    await user.click(button)
    expect(screen.getByRole("tooltip")).toHaveTextContent("Número de identificação fiscal.")
    expect(button).toHaveAttribute("aria-expanded", "true")
  })
})
