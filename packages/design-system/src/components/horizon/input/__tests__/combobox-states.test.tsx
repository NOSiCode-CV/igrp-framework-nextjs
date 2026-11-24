import { describe, it, expect, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPCombobox } from "../combobox.js"

const options = [
  { label: "Alpha", value: "a" },
  { label: "Beta", value: "b" },
]

async function open() {
  await userEvent.click(screen.getByRole("combobox"))
}

describe("IGRPCombobox list states", () => {
  it("shows a loading status and no options while loading", async () => {
    render(<IGRPCombobox name="x" options={options} loading />)
    await open()
    expect(screen.getByRole("status")).toHaveTextContent("A carregar…")
    expect(screen.queryByRole("option")).not.toBeInTheDocument()
  })

  it("shows the default load error and a retry button outside the listbox", async () => {
    const onRetry = vi.fn()
    render(<IGRPCombobox name="x" options={options} loadError={{ onRetry }} />)
    await open()
    expect(screen.getByText(/Não foi possível carregar as opções/)).toBeInTheDocument()
    const retry = screen.getByRole("button", { name: "Tentar novamente" })
    expect(within(screen.getByRole("listbox")).queryByRole("button")).not.toBeInTheDocument()
    expect(screen.queryByRole("option")).not.toBeInTheDocument()
    await userEvent.click(retry)
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it("shows a custom load error message", async () => {
    render(<IGRPCombobox name="x" options={options} loadError={{ message: "Falhou", onRetry: () => {} }} />)
    await open()
    expect(screen.getByText("Falhou")).toBeInTheDocument()
  })

  it("names the query when the search matches nothing", async () => {
    render(<IGRPCombobox name="x" options={options} />)
    await open()
    await userEvent.type(screen.getByPlaceholderText("Pesquisar..."), "zzz")
    expect(await screen.findByText("Sem resultados para «zzz».")).toBeInTheDocument()
  })

  it("keeps the generic empty text when there is no query", async () => {
    render(<IGRPCombobox name="x" options={[]} />)
    await open()
    expect(screen.getByText("Nenhum item encontrado.")).toBeInTheDocument()
  })

  it("accepts emptyMessage as a string or a function of the query", async () => {
    const { unmount } = render(<IGRPCombobox name="x" options={options} emptyMessage="Nada" />)
    await open()
    await userEvent.type(screen.getByPlaceholderText("Pesquisar..."), "zzz")
    expect(await screen.findByText("Nada")).toBeInTheDocument()
    unmount()

    render(<IGRPCombobox name="x" options={options} emptyMessage={(q) => `Nada para ${q}`} />)
    await open()
    await userEvent.type(screen.getByPlaceholderText("Pesquisar..."), "qq")
    expect(await screen.findByText("Nada para qq")).toBeInTheDocument()
  })
})
