import { readFileSync } from "node:fs"
import { useState } from "react"
import { fileURLToPath } from "node:url"

import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { FormProvider, useForm, type UseFormReturn } from "react-hook-form"

import type { ColumnDef } from "../data-table/tanstack.js"
import { IGRPDataTable } from "../data-table/index.js"
import { IGRPInputFile } from "../input/file.js"
import { IGRPInputColor } from "../input/color.js"
import { IGRPRowActions } from "../row-actions-menu.js"
import { IGRPEntityHeader } from "../entity-header.js"
import { IGRPCombobox } from "../input/combobox.js"
import { IGRPMultiSelect } from "../input/multi-select.js"
import { IGRPTagInput } from "../input/tag-input.js"
import { IGRPAuthCardLayout } from "../auth-card-layout.js"

// Features the Application Center worked around with `shortcut:` comments (#79).

type Row = { id: string; name: string }
const rows = (n: number): Row[] => Array.from({ length: n }, (_, i) => ({ id: String(i + 1), name: `Row ${i + 1}` }))
const columns: ColumnDef<Row, unknown>[] = [{ accessorKey: "name", header: "Name" }]

function InForm({ children, onForm }: { children: React.ReactNode; onForm?: (form: UseFormReturn) => void }) {
  const form = useForm()
  onForm?.(form)
  return <FormProvider {...form}>{children}</FormProvider>
}

describe("IGRPDataTable pagination.pageIndex", () => {
  it("seeds the page and follows a new pageIndex (URL back/forward)", () => {
    const table = (pageIndex: number) => (
      <IGRPDataTable<Row, unknown>
        columns={columns}
        data={rows(30)}
        showPagination
        pagination={{ pageSizeOptions: [10], pageIndex }}
      />
    )
    const { rerender } = render(table(2))
    expect(screen.getByText("Row 21")).toBeInTheDocument()
    expect(screen.queryByText("Row 1")).toBeNull()
    rerender(table(1))
    expect(screen.getByText("Row 11")).toBeInTheDocument()
  })
})

describe("IGRPDataTable selection column", () => {
  it("names each row's checkbox after getRowLabel", () => {
    render(
      <IGRPDataTable<Row, unknown>
        columns={columns}
        data={rows(2)}
        selection="checkbox"
        getRowId={(r) => r.id}
        getRowLabel={(r) => r.name}
      />
    )
    expect(screen.getByRole("checkbox", { name: "Selecionar Row 2" })).toBeInTheDocument()
  })
})

describe("IGRPInputFile dropzone inside a form", () => {
  it("with onFilesChange and no name, is driven by the callback and not bound to the form", () => {
    let form!: UseFormReturn
    render(
      <InForm onForm={(f) => (form = f)}>
        <IGRPInputFile variant="dropzone" label="Logótipo" onFilesChange={() => {}} />
      </InForm>
    )
    expect(Object.keys(form.getValues())).toEqual([])
  })
})

describe("IGRPInputColor inside a form", () => {
  it("honours a controlled value and stays out of the form", async () => {
    let form!: UseFormReturn
    const onChange = vi.fn()
    render(
      <InForm onForm={(f) => (form = f)}>
        <IGRPInputColor label="Primária" value="#ff0000" onChange={onChange} />
      </InForm>
    )
    const text = screen.getByRole("textbox", { name: /Primária/ })
    expect(text).toHaveValue("#ff0000")
    await userEvent.clear(text)
    await userEvent.type(text, "#00ff00{Enter}")
    expect(onChange).toHaveBeenLastCalledWith("#00ff00")
    expect(Object.keys(form.getValues())).toEqual([])
  })
})

describe("igrpContrastRatio", () => {
  it("is exported from a module without 'use client', so server code gets the function", () => {
    const src = (p: string) => readFileSync(fileURLToPath(new URL(p, import.meta.url)), "utf8")
    const from = /igrpContrastRatio[^;]*?from\s+"\.\/([^"]+)\.js"/.exec(src("../../../index.ts"))?.[1]
    expect(from).toBeTruthy()
    expect(src(`../../../${from}.ts`)).not.toMatch(/^\s*["']use client["']/)
  })
})

describe("disabled actions in a ⋯ menu", () => {
  const actions = [
    { id: "edit", label: "Editar", onSelect: vi.fn() },
    { id: "off", label: "Desativar", disabled: true, disabledReason: "Ligação desconhecida." },
  ]

  it("IGRPRowActions: arrow keys reach a disabled action, which is aria-disabled and says why", async () => {
    render(<IGRPRowActions itemLabel="Portal" actions={actions} />)
    await userEvent.click(screen.getByRole("button", { name: "Ações para Portal" }))
    await userEvent.keyboard("{ArrowDown}{ArrowDown}")
    const off = screen.getByRole("menuitem", { name: /Desativar/ })
    expect(off).toHaveFocus()
    expect(off).toHaveAttribute("aria-disabled", "true")
    expect(off).toHaveAccessibleDescription("Ligação desconhecida.")
  })

  it("IGRPEntityHeader: the ⋯ menu shows disabledReason", async () => {
    render(
      <IGRPEntityHeader
        title="Portal"
        secondaryActions={[
          { id: "del", label: "Eliminar…", tone: "destructive", disabled: true, disabledReason: "Tem contas ligadas." },
        ]}
      />
    )
    await userEvent.click(screen.getByRole("button", { name: "Mais ações" }))
    const del = screen.getByRole("menuitem", { name: /Eliminar/ })
    expect(del).toHaveAttribute("aria-disabled", "true")
    expect(del).toHaveAccessibleDescription("Tem contas ligadas.")
  })
})

describe("disabledReason on choice fields", () => {
  const options = [{ value: "a", label: "Alfa" }]

  it("IGRPCombobox shows the reason while disabled, in a form and standalone, and stays focusable", () => {
    render(
      <>
        <InForm>
          <IGRPCombobox
            name="app"
            label="Aplicação"
            options={options}
            disabled
            helperText="Ajuda"
            disabledReason="Fixada pela conta."
          />
        </InForm>
        <IGRPCombobox label="Solta" options={options} disabled disabledReason="Sem permissão." />
      </>
    )
    const bound = screen.getByRole("combobox", { name: "Aplicação" })
    expect(bound).toHaveAccessibleDescription("Fixada pela conta.")
    expect(bound).not.toBeDisabled()
    expect(bound).toHaveAttribute("aria-disabled", "true")
    expect(screen.queryByText("Ajuda")).toBeNull()
    expect(screen.getByRole("combobox", { name: "Solta" })).toHaveAccessibleDescription("Sem permissão.")
    fireEvent.click(bound)
    expect(bound).toHaveAttribute("aria-expanded", "false")
  })

  it("IGRPCombobox indents an option by its depth", async () => {
    render(
      <IGRPCombobox
        label="Departamento"
        options={[
          { value: "a", label: "Raiz" },
          { value: "b", label: "Filho", depth: 2 },
        ]}
      />
    )
    await userEvent.click(screen.getByRole("combobox", { name: "Departamento" }))
    expect(screen.getByRole("option", { name: "Filho" }).style.paddingInlineStart).toBe("calc(var(--spacing) * 10)")
    expect(screen.getByRole("option", { name: "Raiz" }).style.paddingInlineStart).toBe("")
  })

  it("IGRPMultiSelect shows the reason while disabled, in a form and standalone", () => {
    render(
      <>
        <InForm>
          <IGRPMultiSelect
            name="roles"
            label="Perfis"
            options={options}
            disabled
            disabledReason="Escolha um departamento."
          />
        </InForm>
        <IGRPMultiSelect label="Solto" options={options} disabled disabledReason="Sem permissão." />
      </>
    )
    const bound = screen.getByRole("combobox", { name: "Perfis" })
    expect(bound).toHaveAccessibleDescription("Escolha um departamento.")
    expect(bound).toHaveAttribute("aria-disabled", "true")
    expect(screen.getByRole("combobox", { name: "Solto" })).toHaveAccessibleDescription("Sem permissão.")
  })
})

describe("IGRPTagInput", () => {
  function Tags(props: Partial<React.ComponentProps<typeof IGRPTagInput>>) {
    const [value, setValue] = useState(["read"])
    return <IGRPTagInput label="Âmbitos" value={value} onValueChange={setValue} {...props} />
  }

  it("commitOnBlur adds the typed text when the input loses focus", async () => {
    render(<Tags commitOnBlur />)
    await userEvent.type(screen.getByRole("textbox", { name: "Âmbitos" }), "write")
    await userEvent.tab()
    expect(screen.getByText("write")).toBeInTheDocument()
    expect(screen.getByRole("textbox", { name: "Âmbitos" })).toHaveValue("")
  })

  it("splitOnPaste adds one tag per piece; refused pieces stay in the input", () => {
    render(<Tags splitOnPaste />)
    const input = screen.getByRole("textbox", { name: "Âmbitos" })
    fireEvent.paste(input, { clipboardData: { getData: () => "a, b\nread c" } })
    const list = screen.getByRole("list")
    expect(
      within(list)
        .getAllByRole("listitem")
        .map((li) => li.textContent?.replace(/Remover.*/, ""))
    ).toEqual(["read", "a", "b", "c"])
    expect(input).toHaveValue("read")
    expect(screen.getByText("«read» já está na lista.")).toBeInTheDocument()
  })
})

describe("IGRPAuthCardLayout autoFocusTitle", () => {
  it("focuses the h1 when the step changes, not on a first step without it", () => {
    const card = (title: string, autoFocusTitle: boolean) => (
      <IGRPAuthCardLayout title={title} autoFocusTitle={autoFocusTitle}>
        <input aria-label="Código" />
      </IGRPAuthCardLayout>
    )
    const { rerender } = render(card("Passo 1", false))
    expect(screen.getByRole("heading", { name: "Passo 1" })).not.toHaveFocus()
    rerender(card("Passo 2", true))
    expect(screen.getByRole("heading", { name: "Passo 2" })).toHaveFocus()
  })
})
