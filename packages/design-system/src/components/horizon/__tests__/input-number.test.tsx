import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { FormProvider, useForm } from "react-hook-form"

import { IGRPInputNumber } from "../input/number.js"
import { IGRP_DEFAULT_LOCALE } from "../../../i18n/index.js"

describe("IGRPInputNumber", () => {
  it("renders a spinbutton without stepper buttons", () => {
    render(<IGRPInputNumber name="qty" label="Quantity" />)
    expect(screen.getByRole("spinbutton", { name: /Quantity/ })).toBeInTheDocument()
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  it("applies inputClassName to the input", () => {
    render(<IGRPInputNumber name="qty" label="Quantity" inputClassName="text-right" />)
    expect(screen.getByRole("spinbutton")).toHaveClass("text-right")
  })

  it("increments with ArrowUp and calls onChange", async () => {
    const onChange = vi.fn()
    render(<IGRPInputNumber name="qty" label="Quantity" defaultValue={5} onChange={onChange} />)

    await userEvent.click(screen.getByRole("spinbutton"))
    await userEvent.keyboard("{ArrowUp}")
    expect(onChange).toHaveBeenCalledWith(6)
  })

  it("clamps to max on ArrowUp", async () => {
    const onChange = vi.fn()
    render(<IGRPInputNumber name="qty" label="Quantity" defaultValue={9} max={10} onChange={onChange} />)

    await userEvent.click(screen.getByRole("spinbutton"))
    await userEvent.keyboard("{ArrowUp}{ArrowUp}")
    expect(onChange).toHaveBeenLastCalledWith(10)
  })

  it("exposes aria-valuemin/max for assistive tech", () => {
    render(<IGRPInputNumber name="qty" label="Q" min={0} max={100} defaultValue={50} />)
    const spinbutton = screen.getByRole("spinbutton")
    expect(spinbutton).toHaveAttribute("aria-valuemin", "0")
    expect(spinbutton).toHaveAttribute("aria-valuemax", "100")
    expect(spinbutton).toHaveAttribute("aria-valuenow", "50")
  })

  describe("decimals", () => {
    it("lets the user type a decimal value", async () => {
      const onChange = vi.fn()
      render(<IGRPInputNumber name="weight" label="Weight" onChange={onChange} />)

      const input = screen.getByRole("spinbutton")
      await userEvent.click(input)
      await userEvent.type(input, "3.14")

      expect(input).toHaveValue("3.14")
      expect(onChange).toHaveBeenLastCalledWith(3.14)
    })

    it("lets the user type a decimal value inside a form", async () => {
      const Wrapper = () => {
        const methods = useForm()
        return (
          <FormProvider {...methods}>
            <IGRPInputNumber name="weight" label="Weight" />
          </FormProvider>
        )
      }
      render(<Wrapper />)

      const input = screen.getByRole("spinbutton")
      await userEvent.click(input)
      await userEvent.type(input, "3.14")

      expect(input).toHaveValue("3.14")
      expect(input).toHaveAttribute("aria-valuenow", "3.14")
    })

    it("round-trips a locale-formatted value typed by the user", async () => {
      const formatOptions: Intl.NumberFormatOptions = {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
      const onChange = vi.fn()
      render(<IGRPInputNumber name="price" label="Price" formatOptions={formatOptions} onChange={onChange} />)

      const input = screen.getByRole("spinbutton")
      const typed = new Intl.NumberFormat(IGRP_DEFAULT_LOCALE, formatOptions).format(1234.56)

      await userEvent.click(input)
      await userEvent.type(input, typed)
      expect(onChange).toHaveBeenLastCalledWith(1234.56)

      await userEvent.tab()
      // Shown with a dot between thousands (DS v3, R45).
      expect(input).toHaveValue("1.234,56")
    })

    it("edits a formatted value without corrupting it", async () => {
      const formatOptions: Intl.NumberFormatOptions = {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
      const onChange = vi.fn()
      render(
        <IGRPInputNumber
          name="price"
          label="Price"
          defaultValue={12.55}
          formatOptions={formatOptions}
          onChange={onChange}
        />
      )

      const input = screen.getByRole("spinbutton")
      await userEvent.click(input)
      // Focusing swaps the formatted display for an editable, unformatted one.
      expect(input).toHaveValue("12,55")

      await userEvent.type(input, "5")
      expect(onChange).toHaveBeenLastCalledWith(12.555)
    })

    it("edits percent values in percent units", async () => {
      const onChange = vi.fn()
      render(
        <IGRPInputNumber
          name="discount"
          label="Discount"
          defaultValue={0.25}
          formatOptions={{ style: "percent" }}
          onChange={onChange}
        />
      )

      const input = screen.getByRole("spinbutton")
      await userEvent.click(input)
      expect(input).toHaveValue("25")

      await userEvent.clear(input)
      await userEvent.type(input, "30")
      expect(onChange).toHaveBeenLastCalledWith(0.3)

      await userEvent.tab()
      expect(input).toHaveValue(new Intl.NumberFormat(IGRP_DEFAULT_LOCALE, { style: "percent" }).format(0.3))
    })

    it("does not clamp mid-typing, only on blur", async () => {
      const onChange = vi.fn()
      render(<IGRPInputNumber name="age" label="Age" min={10} max={100} onChange={onChange} />)

      const input = screen.getByRole("spinbutton")
      await userEvent.click(input)
      // "1" alone is below min, but clamping it there would make "15" untypable.
      await userEvent.type(input, "15")
      expect(input).toHaveValue("15")
      expect(onChange).toHaveBeenLastCalledWith(15)

      await userEvent.clear(input)
      await userEvent.type(input, "5")
      await userEvent.tab()
      expect(input).toHaveValue("10")
      expect(onChange).toHaveBeenLastCalledWith(10)
    })

    it("does not accumulate floating point drift when stepping", async () => {
      render(<IGRPInputNumber name="price" label="Price" defaultValue={12.5} step={0.01} />)

      await userEvent.click(screen.getByRole("spinbutton"))
      await userEvent.keyboard("{ArrowUp>5/}")

      expect(screen.getByRole("spinbutton")).toHaveAttribute("aria-valuenow", "12.55")
    })

    it("steps by a fractional step", async () => {
      const onChange = vi.fn()
      render(<IGRPInputNumber name="weight" label="Weight" defaultValue={1.75} step={0.25} onChange={onChange} />)

      await userEvent.click(screen.getByRole("spinbutton"))
      await userEvent.keyboard("{ArrowUp}")
      expect(onChange).toHaveBeenLastCalledWith(2)
      await userEvent.keyboard("{ArrowUp}")
      expect(onChange).toHaveBeenLastCalledWith(2.25)
    })
  })

  it("reads the pt-PT decimal comma in an unformatted field", async () => {
    const onChange = vi.fn()
    render(<IGRPInputNumber name="weight" label="Weight" onChange={onChange} />)

    const input = screen.getByRole("spinbutton")
    await userEvent.click(input)
    await userEvent.type(input, "1,5")

    expect(onChange).toHaveBeenLastCalledWith(1.5)
  })

  it("writes null on clear inside a form so the default does not come back", async () => {
    const onChange = vi.fn()
    let readQty: () => unknown = () => "unset"
    const Wrapper = () => {
      const methods = useForm({ defaultValues: { qty: 5 } })
      readQty = () => methods.getValues("qty")
      return (
        <FormProvider {...methods}>
          <IGRPInputNumber name="qty" label="Quantity" onChange={onChange} />
        </FormProvider>
      )
    }
    render(<Wrapper />)

    const input = screen.getByRole("spinbutton")
    await userEvent.clear(input)
    await userEvent.tab()

    expect(readQty()).toBeNull()
    expect(onChange).toHaveBeenLastCalledWith(undefined)
    expect(input).toHaveValue("")
  })

  it("saves the value rounded to the decimals the format shows", async () => {
    let readPrice: () => unknown = () => "unset"
    const formatOptions: Intl.NumberFormatOptions = { style: "currency", currency: "EUR" }
    const Wrapper = () => {
      const methods = useForm()
      readPrice = () => methods.getValues("price")
      return (
        <FormProvider {...methods}>
          <IGRPInputNumber name="price" label="Price" formatOptions={formatOptions} />
        </FormProvider>
      )
    }
    render(<Wrapper />)

    await userEvent.type(screen.getByRole("spinbutton"), "1,005")
    await userEvent.tab()

    // Math.round(100.49999…) would save 1; Intl shows 1,01 €.
    expect(readPrice()).toBe(1.01)
  })

  it.each<[string, Intl.NumberFormatOptions, string, number]>([
    ["roundingMode", { style: "currency", currency: "EUR", roundingMode: "trunc" }, "10,009", 10],
    [
      "roundingIncrement",
      { style: "currency", currency: "CHF", roundingIncrement: 5, minimumFractionDigits: 2, maximumFractionDigits: 2 },
      "1,07",
      1.05,
    ],
    ["significant digits", { maximumSignificantDigits: 3 }, "1234,5678", 1230],
    ["percent", { style: "percent", maximumFractionDigits: 1 }, "12,345", 0.123],
    ["compact notation (keeps the typed value)", { notation: "compact" }, "1234,56", 1234.56],
  ])("saves what the display shows with %s", async (_case, formatOptions, typed, saved) => {
    let readValue: () => unknown = () => "unset"
    const Wrapper = () => {
      const methods = useForm()
      readValue = () => methods.getValues("amount")
      return (
        <FormProvider {...methods}>
          <IGRPInputNumber name="amount" label="Amount" formatOptions={formatOptions} />
        </FormProvider>
      )
    }
    render(<Wrapper />)

    await userEvent.type(screen.getByRole("spinbutton"), typed)
    await userEvent.tab()

    expect(readValue()).toBe(saved)
  })

  it("writes null on invalid text inside a form so the old value is not submitted", async () => {
    let readQty: () => unknown = () => "unset"
    const Wrapper = () => {
      const methods = useForm({ defaultValues: { qty: 50 } })
      readQty = () => methods.getValues("qty")
      return (
        <FormProvider {...methods}>
          <IGRPInputNumber name="qty" label="Quantity" />
        </FormProvider>
      )
    }
    render(<Wrapper />)

    const input = screen.getByRole("spinbutton")
    await userEvent.clear(input)
    await userEvent.type(input, "abc")
    await userEvent.tab()

    expect(readQty()).toBeNull()
    expect(input).toHaveAttribute("aria-invalid", "true")
  })
})

describe("IGRPInputNumber, quadro «Campo»", () => {
  it("o campo tem o fundo dos outros campos (card), não o da página", () => {
    render(<IGRPInputNumber name="qty" label="Quantidade" />)
    expect(screen.getByRole("spinbutton", { name: "Quantidade" })).not.toHaveClass("bg-background")
  })

  it("só de leitura: legível e distinto de desativado", () => {
    render(<IGRPInputNumber name="qty" label="Quantidade" value={3} readOnly />)
    const input = screen.getByRole("spinbutton", { name: "Quantidade" })
    expect(input).toHaveAttribute("readonly")
    expect(input).not.toBeDisabled()
    expect(input).toHaveClass("read-only:bg-muted")
  })
})
