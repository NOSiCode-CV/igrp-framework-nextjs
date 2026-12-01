import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import {
  IGRPMenuNavigation,
  IGRPMenuNavigationProvider,
  useIGRPMenuNavigation,
  type IGRPMenuNavigationItem,
} from "../menu-navigation.js"

const sections: IGRPMenuNavigationItem[] = [
  { id: "dados", label: "Dados", icon: "User" },
  { id: "morada", label: <strong>Morada</strong>, icon: "Home", badge: <span>2</span> },
]

function ActiveProbe() {
  const { activeSection } = useIGRPMenuNavigation()
  return <output>{activeSection ?? "nenhuma"}</output>
}

describe("IGRPMenuNavigation", () => {
  it("renders node labels, per-item badges and the badge slot", () => {
    render(<IGRPMenuNavigation sections={sections} badge={<span>novo</span>} badgeContent="velho" />)
    expect(screen.getByRole("button", { name: /Morada/ }).querySelector("strong")).not.toBeNull()
    expect(screen.getByText("2")).toBeInTheDocument()
    expect(screen.getByText("novo")).toBeInTheDocument()
    expect(screen.queryByText("velho")).not.toBeInTheDocument()
  })

  it("active section: 3px --active-bar, weight 600, foreground text (as the app navigation)", () => {
    render(<IGRPMenuNavigation sections={sections} activeSection="dados" />)
    const active = screen.getByRole("button", { name: "Dados" })
    expect(active).toHaveClass(
      "before:w-[3px]",
      "before:bg-active-bar",
      "font-semibold",
      "text-foreground",
      "bg-accent"
    )
    expect(active.className).not.toMatch(/inset_2px|text-link/)
  })

  it("badge={null} hides the badge instead of falling back to badgeContent", () => {
    render(<IGRPMenuNavigation sections={sections} title="Secções" badge={null} badgeContent="velho" />)
    expect(screen.queryByText("velho")).not.toBeInTheDocument()
  })

  it("shares the active section through the provider", async () => {
    const onSectionChange = vi.fn()
    render(
      <IGRPMenuNavigationProvider onSectionChange={onSectionChange}>
        <IGRPMenuNavigation sections={sections} />
        <ActiveProbe />
      </IGRPMenuNavigationProvider>
    )
    expect(screen.getByRole("status")).toHaveTextContent("nenhuma")
    await userEvent.click(screen.getByRole("button", { name: /Morada/ }))
    expect(screen.getByRole("status")).toHaveTextContent("morada")
    expect(screen.getByRole("button", { name: /Morada/ })).toHaveAttribute("aria-current", "true")
    expect(onSectionChange).toHaveBeenCalledWith("morada")
  })

  it("marks exactly one section as the current page, and keeps focus on the one chosen", async () => {
    render(<IGRPMenuNavigation sections={sections} />)
    const dados = screen.getByRole("button", { name: /Dados/ })
    const morada = screen.getByRole("button", { name: /Morada/ })
    expect(dados).toHaveAttribute("aria-current", "true")
    expect(morada).not.toHaveAttribute("aria-current")

    await userEvent.click(morada)
    expect(morada).toHaveAttribute("aria-current", "true")
    expect(dados).not.toHaveAttribute("aria-current")
    expect(morada).toHaveFocus()
  })

  it("follows a controlled provider activeSection", () => {
    render(
      <IGRPMenuNavigationProvider activeSection="morada">
        <IGRPMenuNavigation sections={sections} />
      </IGRPMenuNavigationProvider>
    )
    expect(screen.getByRole("button", { name: /Morada/ })).toHaveAttribute("aria-current", "true")
  })
})
