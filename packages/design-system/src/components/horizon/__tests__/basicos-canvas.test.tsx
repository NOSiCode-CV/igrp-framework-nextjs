import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { IGRPAlert } from "../alert.js"
import { IGRPBadge } from "../badge.js"
import { IGRPBanner } from "../banner.js"
import { IGRPStatusBadge } from "../status-badge.js"
import { IGRPCount, IGRPTag } from "../tag.js"

// Canvas boards «Badge e tag» and «Alerta e banner» (audit of the «Especificação» page, record 64).
describe("Badge e tag", () => {
  it("a badge wraps and is never cut: min-height, weight 500, gap 6, pill radius", () => {
    render(<IGRPBadge>Em análise pela Direção de Sistemas</IGRPBadge>)
    const badge = screen.getByText("Em análise pela Direção de Sistemas").closest("[data-slot=badge]") as HTMLElement
    expect(badge).toHaveClass(
      "whitespace-normal",
      "text-left",
      "min-h-[22px]",
      "font-medium",
      "gap-1.5",
      "rounded-pill"
    )
    expect(badge).not.toHaveClass("overflow-hidden", "whitespace-nowrap", "font-semibold")
  })

  it.each([
    ["suspended", "m", "Suspenso", "warning"],
    ["suspended", "f", "Suspensa", "warning"],
    ["review", "m", "Em análise", "info"],
  ] as const)("status %s (%s) reads «%s» in the %s tone", (status, gender, text, tone) => {
    render(<IGRPStatusBadge status={status} gender={gender} />)
    const badge = screen.getByText(text).closest("[data-slot=badge]") as HTMLElement
    expect(badge.className).toContain(`text-${tone}`)
  })

  it("the count uses the pill radius", () => {
    render(<IGRPCount value={3} />)
    expect(screen.getByText("3")).toHaveClass("rounded-pill")
  })

  it("a tag is 13 px, radius 6, no border, padding-left 10", () => {
    render(<IGRPTag>Gestor</IGRPTag>)
    const tag = screen.getByText("Gestor").closest("[data-slot=tag]") as HTMLElement
    expect(tag).toHaveClass("text-[13px]", "rounded-control", "pl-2.5")
    expect(tag).not.toHaveClass("border", "rounded-md", "text-sm")
  })
})

describe("Alerta", () => {
  it("by default: tone tint 8 %, border 35 %, radius 10, padding 14/16, only the icon coloured", () => {
    render(
      <IGRPAlert color="info" title="O convite expira em 2 dias.">
        Reenvie-o se a pessoa ainda não o aceitou.
      </IGRPAlert>
    )
    const alert = screen.getByRole("status")
    expect(alert).toHaveClass("bg-info/8", "border-info/35", "text-foreground", "rounded-inner", "py-3.5", "px-4")
    expect(screen.getByText("O convite expira em 2 dias.")).toHaveClass("font-semibold", "text-foreground")
    expect(screen.getByText("Reenvie-o se a pessoa ainda não o aceitou.")).toHaveClass("text-muted-foreground")
    expect(alert.querySelector("svg")).toHaveClass("text-info", "size-5")
  })

  it("takes one action in a third column that stacks below 768 px", () => {
    render(
      <IGRPAlert
        color="warning"
        title="O segredo expira em 5 dias."
        action={<button type="button">Rodar segredo</button>}
      >
        As aplicações deixam de iniciar sessão.
      </IGRPAlert>
    )
    const grid = screen.getByRole("status").firstElementChild as HTMLElement
    expect(grid).toHaveClass("grid", "grid-cols-[20px_minmax(0,1fr)_auto]", "max-md:grid-cols-[20px_minmax(0,1fr)]")
    const action = screen.getByRole("button", { name: "Rodar segredo" }).parentElement
    expect(action).toHaveClass("max-md:col-start-2")
  })

  it("the older variants still work", () => {
    render(
      <IGRPAlert variant="solid" color="destructive">
        Erro
      </IGRPAlert>
    )
    expect(screen.getByRole("alert")).toHaveClass("bg-destructive-solid")
  })
})

describe("Banner", () => {
  it("environment: Basalto note, 36 px, 13 px, mono badge with a 30 % white border", () => {
    render(<IGRPBanner variant="environment" environment="test" />)
    const note = screen.getByRole("note", { name: "Ambiente" })
    expect(note).toHaveClass("bg-banner-env", "text-banner-env-foreground", "min-h-9", "text-[13px]")
    const badge = screen.getByText("TESTES")
    expect(badge).toHaveClass("font-mono", "text-xs", "border", "border-banner-env-foreground/30", "bg-transparent")
  })

  it("maintenance: 20 px warning icon, 10 % tint, border 30 %, 48 px, bold title, «Fechar» 44 px below 768 px", () => {
    render(<IGRPBanner variant="maintenance" title="Manutenção no sábado." message="O Centro fica indisponível." />)
    // Not a live region: it is on the page from the start (R16, decision 14 of record 65).
    expect(screen.queryByRole("status")).toBeNull()
    const banner = screen.getByText("Manutenção no sábado.").closest('[class~="bg-warning/10"]') as HTMLElement
    expect(banner).toHaveClass("bg-warning/10", "border-b", "border-warning/30", "min-h-12", "py-2", "pr-2", "pl-5")
    expect(banner.querySelector("svg")).toHaveClass("size-5", "text-warning")
    expect(screen.getByText("Manutenção no sábado.")).toHaveClass("font-semibold")
    const close = screen.getByRole("button", { name: "Fechar" })
    expect(close).toHaveClass("size-8", "max-md:size-11")
    fireEvent.click(close)
    expect(screen.queryByText("Manutenção no sábado.")).toBeNull()
  })
})
