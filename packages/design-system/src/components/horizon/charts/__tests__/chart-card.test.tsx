import { fireEvent, render, screen, within } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { IGRPI18nProvider } from "../../../../i18n/context.js"
import { IGRPChartCard, type IGRPChartCardTable } from "../chart-card.js"

const table: IGRPChartCardTable = {
  columns: ["Seg", "Ter"],
  rows: [
    { label: "Portal", values: [1200, 300] },
    { label: "Balcão", values: [5, null] },
  ],
  total: true,
}

const Chart = () => <svg data-testid="chart" />

describe("IGRPChartCard", () => {
  it("shows title, description, the «Vista» toggle and the table for screen readers", () => {
    const { container } = render(
      <IGRPChartCard title="Entradas por canal" description="Semana de 10 a 16/11" table={table}>
        <Chart />
      </IGRPChartCard>
    )
    expect(screen.getByRole("heading", { level: 3, name: "Entradas por canal" })).toBeTruthy()
    expect(screen.getByText("Semana de 10 a 16/11")).toBeTruthy()
    const toggle = screen.getByRole("radiogroup", { name: "Vista" })
    expect(within(toggle).getByRole("radio", { name: "Gráfico" }).getAttribute("aria-checked")).toBe("true")
    expect(within(toggle).getByRole("radio", { name: "Tabela" })).toBeTruthy()
    // Seen with axe in Storybook: recharts' keyboard layer makes the SVG focusable, and a focusable
    // element inside aria-hidden breaks WCAG. The chart stays exposed; the table is alongside.
    expect(screen.getByTestId("chart").closest("[aria-hidden='true']")).toBeNull()
    // The data stays available to screen readers, visually hidden.
    const t = container.querySelector("table")!
    expect(t.closest(".sr-only")).toBeTruthy()
    // No scroll box around the hidden copy: axe flags a scrollable region that cannot take focus.
    expect(t.closest(".overflow-x-auto")).toBeNull()
    expect(t.querySelector("caption")?.textContent).toBe("Entradas por canal")
  })

  it("honours headingLevel", () => {
    render(
      <IGRPChartCard title="T" table={table} headingLevel={2}>
        <Chart />
      </IGRPChartCard>
    )
    expect(screen.getByRole("heading", { level: 2, name: "T" })).toBeTruthy()
  })

  it("builds the table with series, columns, a total and locale-formatted numbers", () => {
    const { container } = render(
      <IGRPI18nProvider locale="en-US">
        <IGRPChartCard title="T" table={table} defaultView="table">
          <Chart />
        </IGRPChartCard>
      </IGRPI18nProvider>
    )
    const headers = [...container.querySelectorAll("thead th")].map((th) => th.textContent)
    expect(headers).toEqual(["Série", "Seg", "Ter", "Total"])
    const rows = [...container.querySelectorAll("tbody tr")].map((tr) =>
      [...tr.querySelectorAll("th, td")].map((c) => c.textContent)
    )
    expect(rows).toEqual([
      ["Portal", "1,200", "300", "1,500"],
      ["Balcão", "5", "—", "5"],
    ])
    expect(container.querySelector("tbody td")?.className).toContain("tabular-nums")
  })

  it("switches to the table view and drops the chart", () => {
    const { container } = render(
      <IGRPChartCard title="T" table={table}>
        <Chart />
      </IGRPChartCard>
    )
    fireEvent.click(screen.getByRole("radio", { name: "Tabela" }))
    expect(screen.queryByTestId("chart")).toBeNull()
    expect(container.querySelector("table")!.closest(".sr-only")).toBeNull()
  })

  it("starts on the table view with defaultView", () => {
    render(
      <IGRPChartCard title="T" table={table} defaultView="table">
        <Chart />
      </IGRPChartCard>
    )
    expect(screen.queryByTestId("chart")).toBeNull()
    expect(screen.getByRole("radio", { name: "Tabela" }).getAttribute("aria-checked")).toBe("true")
  })

  it("loading: a status message, no toggle, no data", async () => {
    const { container } = render(
      <IGRPChartCard title="T" table={table} status="loading">
        <Chart />
      </IGRPChartCard>
    )
    expect(await screen.findByText("A carregar os dados do gráfico")).toBeTruthy()
    expect(screen.queryByRole("radiogroup", { name: "Vista" })).toBeNull()
    expect(screen.queryByTestId("chart")).toBeNull()
    expect(container.querySelector("table")).toBeNull()
  })

  it("empty: says why and what to do", () => {
    render(
      <IGRPChartCard
        title="T"
        table={table}
        status="empty"
        empty={{ description: "Escolha outro intervalo de datas.", action: <button>Mudar</button> }}
      >
        <Chart />
      </IGRPChartCard>
    )
    expect(screen.getByText("Ainda não há dados")).toBeTruthy()
    expect(screen.getByText("Escolha outro intervalo de datas.")).toBeTruthy()
    expect(screen.getByRole("button", { name: "Mudar" })).toBeTruthy()
    expect(screen.queryByRole("radiogroup", { name: "Vista" })).toBeNull()
    expect(screen.queryByTestId("chart")).toBeNull()
  })

  it("error: says what failed and retries", () => {
    const onRetry = vi.fn()
    render(
      <IGRPChartCard title="T" table={table} status="error" error={{ message: "O serviço não respondeu.", onRetry }}>
        <Chart />
      </IGRPChartCard>
    )
    const alert = screen.getByRole("alert")
    expect(within(alert).getByText("Não foi possível carregar o gráfico")).toBeTruthy()
    expect(within(alert).getByText("O serviço não respondeu.")).toBeTruthy()
    fireEvent.click(within(alert).getByRole("button", { name: "Tentar de novo" }))
    expect(onRetry).toHaveBeenCalledOnce()
    expect(screen.queryByRole("radiogroup", { name: "Vista" })).toBeNull()
  })

  // Seen in Storybook: Intl in pt-PT does not group 4-digit numbers, so the total read «1283»; the canvas shows «1.283».
  it("groups thousands as the canvas does (1.283)", () => {
    render(
      <IGRPChartCard
        title="Entradas"
        table={{ columns: ["Seg", "Ter"], rows: [{ label: "Portal", values: [1000, 283] }], total: true }}
        defaultView="table"
      >
        <Chart />
      </IGRPChartCard>
    )
    expect(screen.getByRole("cell", { name: "1.283" })).toBeInTheDocument()
    expect(screen.getByRole("cell", { name: "1.000" })).toBeInTheDocument()
  })

  it("the visible table scrolls in a named, focusable region", () => {
    render(
      <IGRPChartCard title="Entradas" table={table} defaultView="table">
        <Chart />
      </IGRPChartCard>
    )
    const region = screen.getByRole("region", { name: "Entradas" })
    expect(region).toHaveAttribute("tabindex", "0")
    expect(region).toContainElement(screen.getByRole("table"))
  })

  // Canvas: the SVG is hidden and screen readers hear the table; also, bars take keyboard focus.
  // A focusable element cannot be aria-hidden, so recharts' focusable «application» becomes an image
  // whose name points to the table; it keeps its tabindex, so the keyboard still reaches the bars.
  it("turns recharts' focusable application into an image that points to the table", async () => {
    render(
      <IGRPChartCard title="Entradas" table={table}>
        <svg role="application" tabIndex={0} className="recharts-surface" />
      </IGRPChartCard>
    )
    const img = screen.getByRole("img", { name: "Gráfico «Entradas». Os mesmos dados estão na tabela." })
    expect(img).toHaveAttribute("tabindex", "0")
    expect(screen.queryByRole("application")).toBeNull()
    // recharts may set its role again on a re-render: the card puts it back.
    img.setAttribute("role", "application")
    await vi.waitFor(() => expect(img).toHaveAttribute("role", "img"))
  })
})
