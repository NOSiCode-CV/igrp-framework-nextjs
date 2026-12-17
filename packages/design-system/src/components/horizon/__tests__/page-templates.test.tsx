import { describe, expect, it, vi } from "vitest"
import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPDashboardPage, IGRPDetailPage, IGRPFormPage, IGRPListPage, IGRPSettingsPage } from "../page-templates.js"

// Canvas «Horizon — Templates v3», «Templates de base»: the page templates compose the pieces of
// waves 1 and 2, so each page reads the same and handles the same states.
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/" }))

describe("IGRPListPage", () => {
  const header = { title: "Utilizadores", description: "42 utilizadores na NOSi" }

  it("ready: header, toolbar and the list", () => {
    render(
      <IGRPListPage header={header} toolbar={<div>barra</div>} status="ready">
        <table aria-label="lista" />
      </IGRPListPage>
    )
    expect(screen.getByRole("heading", { name: "Utilizadores" })).toBeInTheDocument()
    expect(screen.getByText("barra")).toBeInTheDocument()
    expect(screen.getByRole("table", { name: "lista" })).toBeInTheDocument()
  })

  it("empty and no-results use the empty state with the right kind", () => {
    const { container, rerender } = render(
      <IGRPListPage header={header} status="empty" empty={{ title: "Ainda não há utilizadores" }}>
        lista
      </IGRPListPage>
    )
    expect(container.querySelector("[data-kind=no-data]")).not.toBeNull()
    expect(screen.queryByText("lista")).toBeNull()
    rerender(
      <IGRPListPage header={header} status="no-results" empty={{ title: "Nenhum resultado" }}>
        lista
      </IGRPListPage>
    )
    expect(container.querySelector("[data-kind=no-results]")).not.toBeNull()
  })

  it("error keeps the old rows under the inline error", () => {
    render(
      <IGRPListPage header={header} status="error" error={{ message: "Não foi possível atualizar." }}>
        linhas antigas
      </IGRPListPage>
    )
    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível atualizar.")
    expect(screen.getByText("linhas antigas")).toBeInTheDocument()
  })

  it("loading shows the table skeleton", () => {
    vi.useFakeTimers()
    render(
      <IGRPListPage header={header} status="loading" loadingLabel="A carregar utilizadores…">
        lista
      </IGRPListPage>
    )
    act(() => vi.advanceTimersByTime(300))
    expect(screen.getByRole("status")).toHaveTextContent("A carregar utilizadores…")
    vi.useRealTimers()
  })
})

describe("IGRPDetailPage", () => {
  it("back link, entity header as h1, tabs as navigation with the current one", () => {
    render(
      <IGRPDetailPage
        back={{ href: "/utilizadores", label: "Voltar a Utilizadores" }}
        entity={{ title: "Ana Lopes" }}
        tabs={[
          { id: "dados", label: "Dados", href: "/u/1" },
          { id: "perfis", label: "Perfis", href: "/u/1/perfis" },
        ]}
        activeTab="perfis"
        status="ready"
      >
        painel dos perfis
      </IGRPDetailPage>
    )
    expect(screen.getByRole("link", { name: "Voltar a Utilizadores" })).toHaveAttribute("href", "/utilizadores")
    // Record 46: a standalone link keeps 44 px below 768 px.
    expect(screen.getByRole("link", { name: "Voltar a Utilizadores" }).className).toContain("max-md:min-h-11")
    expect(screen.getByRole("heading", { level: 1, name: "Ana Lopes" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Perfis" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByText("painel dos perfis")).toBeInTheDocument()
  })

  it("not-found shows the empty state inside the layout", () => {
    render(
      <IGRPDetailPage
        back={{ href: "/clientes", label: "Voltar a Clientes" }}
        entity={{ title: "Cliente" }}
        status="not-found"
        notFound={{ title: "Este cliente já não existe" }}
      >
        painel
      </IGRPDetailPage>
    )
    expect(screen.getByRole("heading", { name: "Este cliente já não existe" })).toBeInTheDocument()
    expect(screen.queryByText("painel")).toBeNull()
  })
})

describe("IGRPFormPage", () => {
  it("renders the form with a sticky action bar; Cancel with changes asks before leaving", async () => {
    const onCancel = vi.fn()
    render(
      <IGRPFormPage title="Novo departamento" formId="dept" dirty submitLabel="Criar departamento" onCancel={onCancel}>
        <form id="dept">campos</form>
      </IGRPFormPage>
    )
    expect(screen.getByRole("heading", { name: "Novo departamento" })).toBeInTheDocument()
    expect(screen.getByRole("status")).toHaveTextContent("Alterações por guardar")
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    expect(onCancel).not.toHaveBeenCalled()
    await userEvent.click(await screen.findByRole("button", { name: "Sair sem guardar" }))
    expect(onCancel).toHaveBeenCalled()
  })
})

describe("IGRPSettingsPage", () => {
  it("section links with the current one, beside the content", () => {
    render(
      <IGRPSettingsPage
        title="Definições"
        navLabel="Secções das definições"
        sections={[
          { id: "geral", label: "Geral", href: "/definicoes/geral" },
          { id: "seguranca", label: "Segurança", href: "/definicoes/seguranca" },
        ]}
        current="seguranca"
      >
        cartões
      </IGRPSettingsPage>
    )
    expect(screen.getByRole("link", { name: "Segurança" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByText("cartões")).toBeInTheDocument()
  })
})

describe("IGRPDashboardPage", () => {
  it("lays out attention, metrics, activity and shortcuts", () => {
    render(
      <IGRPDashboardPage
        title="Início"
        subtitle="NOSi"
        status="ready"
        attention={<div>atenção</div>}
        metrics={<div>métricas</div>}
        activity={<div>atividade</div>}
        shortcuts={<div>atalhos</div>}
      />
    )
    expect(screen.getByRole("heading", { name: "Início" })).toBeInTheDocument()
    for (const text of ["atenção", "métricas", "atividade", "atalhos"])
      expect(screen.getByText(text)).toBeInTheDocument()
  })
})
