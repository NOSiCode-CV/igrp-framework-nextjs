import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { IGRPInfoTip } from "../info-tip.js"

const HELP = "Usada para calcular a idade na data do pedido."

function setup() {
  const user = userEvent.setup()
  render(
    <>
      <IGRPInfoTip label="Data de nascimento" content={HELP} />
      <button type="button">Seguinte</button>
    </>
  )
  return { user, button: screen.getByRole("button", { name: "Mais informação sobre Data de nascimento" }) }
}

// jsdom has no layout, so Radix's "pointer still on its way to the content" area never
// closes a hover preview here; closing on pointer leave is checked in the Storybook.
const expectClosed = () => waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument())

describe("IGRPInfoTip", () => {
  it("is a focusable button named after the label, not pinned", () => {
    const { button } = setup()
    expect(button).toHaveAttribute("type", "button")
    expect(button).toHaveAttribute("aria-expanded", "false")
  })

  // Canvas «Campo»: a 24 px button; the invisible ::after makes it a 44 px target below
  // 768 px (record 46), not only with a coarse pointer.
  it("is 24 px, with a 44 px target below 768 px", () => {
    const { button } = setup()
    expect(button).toHaveClass(
      "size-6",
      "max-md:after:absolute",
      "max-md:after:-inset-2.5",
      "max-md:after:content-['']"
    )
  })

  it("opens on focus and announces the help as the button's description", async () => {
    const { user, button } = setup()
    await user.tab()
    expect(button).toHaveFocus()
    expect(await screen.findByRole("tooltip")).toHaveTextContent(HELP)
    expect(button).toHaveAccessibleDescription(HELP)
    expect(button).toHaveAttribute("aria-expanded", "false")
  })

  it("opens on hover", async () => {
    const { user, button } = setup()
    await user.hover(button)
    expect(await screen.findByRole("tooltip")).toHaveTextContent(HELP)
  })

  it("Enter pins it open, and Escape closes it", async () => {
    const { user, button } = setup()
    await user.tab()
    await user.keyboard("{Enter}")
    expect(button).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByRole("tooltip")).toHaveTextContent(HELP)
    await user.keyboard("{Escape}")
    await expectClosed()
    expect(button).toHaveAttribute("aria-expanded", "false")
    expect(button).toHaveFocus()
  })

  it("Space pins it, and a second press closes it", async () => {
    const { user, button } = setup()
    await user.tab()
    await user.keyboard(" ")
    expect(button).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByRole("tooltip")).toBeInTheDocument()
    await user.keyboard(" ")
    expect(button).toHaveAttribute("aria-expanded", "false")
    await expectClosed()
  })

  it("a click on an open preview pins it instead of closing it", async () => {
    const { user, button } = setup()
    await user.hover(button)
    await screen.findByRole("tooltip")
    await user.click(button)
    expect(button).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByRole("tooltip")).toHaveTextContent(HELP)
  })

  it("a second click closes it", async () => {
    const { user, button } = setup()
    await user.click(button)
    expect(button).toHaveAttribute("aria-expanded", "true")
    // Focused, so focus leaving closes it too.
    expect(button).toHaveFocus()
    await user.click(button)
    expect(button).toHaveAttribute("aria-expanded", "false")
    await expectClosed()
  })

  it("a press outside closes it", async () => {
    const { user, button } = setup()
    await user.click(button)
    await user.click(document.body)
    await expectClosed()
    expect(button).toHaveAttribute("aria-expanded", "false")
  })

  it("Escape closes a preview opened by focus", async () => {
    const { user } = setup()
    await user.tab()
    await screen.findByRole("tooltip")
    await user.keyboard("{Escape}")
    await expectClosed()
  })

  it("closes, pinned or not, when focus leaves", async () => {
    const { user, button } = setup()
    await user.tab()
    await user.keyboard("{Enter}")
    await user.tab()
    await expectClosed()
    expect(button).toHaveAttribute("aria-expanded", "false")
  })
})
