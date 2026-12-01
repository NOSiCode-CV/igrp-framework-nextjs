import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, resolve } from "node:path"

import { afterEach, describe, expect, it } from "vitest"
import { act, fireEvent, render, screen } from "@testing-library/react"
import { toast } from "sonner"

import { Command, CommandItem, CommandList } from "../command.js"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "../context-menu.js"
import { Dialog, DialogContent, DialogTitle } from "../dialog.js"
import { AlertDialog, AlertDialogContent, AlertDialogTitle } from "../alert-dialog.js"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "../dropdown-menu.js"
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarTrigger } from "../menubar.js"
import { Popover, PopoverContent, PopoverTrigger } from "../popover.js"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../select.js"
import { Sheet, SheetContent, SheetTitle } from "../sheet.js"
import { SidebarProvider, useSidebar } from "../sidebar.js"
import { useIsMobile } from "../../../hooks/use-mobile.js"
import { IGRPModalDialog, IGRPModalDialogContent, IGRPModalDialogTitle } from "../../horizon/modal-dialog.js"
import { IGRPToaster } from "../../horizon/toaster.js"
import { IGRPStatsCard } from "../../horizon/stats-card.js"

// Canvas «Horizon DS v3 · Fundações», boards «Item atual e realçado», «Durações, elevação e camadas»
// and «Forma, ícones e grelha». jsdom computes no Tailwind, so the look is read from the classes.
const SRC = resolve(process.cwd(), "src")
const TOKENS = readFileSync(join(SRC, "tokens.css"), "utf8")

/** Highlighted (keyboard or mouse): 2px --active-bar, 6px from top and bottom, on the --accent tint, weight 500. */
const HIGHLIGHT_BAR = ["before:absolute", "before:inset-y-1.5", "before:left-0", "before:w-0.5", "before:rounded-full"]

const OLD_SELECTED = [
  "data-[state=checked]:bg-accent",
  "data-[state=checked]:font-semibold",
  "data-[state=checked]:shadow-[inset_2px_0_0_var(--active-bar)]",
]

function expectHighlighted(el: HTMLElement, variant: "focus" | "data-[selected=true]") {
  expect(el).toHaveClass(
    "relative",
    ...HIGHLIGHT_BAR,
    `${variant}:bg-accent`,
    `${variant}:font-medium`,
    `${variant}:before:bg-active-bar`
  )
  expect(el.className).not.toMatch(/(focus|data-\[selected=true\]):bg-muted/)
}

function expectDestructiveHighlight(el: HTMLElement) {
  expect(el).toHaveClass(
    "data-[variant=destructive]:focus:bg-destructive/10",
    "data-[variant=destructive]:focus:before:bg-destructive"
  )
  expect(el.className).not.toMatch(/dark:/)
}

/** Checked: ✓ and weight 500; no bar, no fill. */
function expectChecked(el: HTMLElement) {
  expect(el).toHaveClass("data-[state=checked]:font-medium")
  for (const old of OLD_SELECTED) expect(el).not.toHaveClass(old)
}

describe("item highlighted and selected (board «Item atual e realçado»)", () => {
  it("DropdownMenu: highlighted bar and tint, destructive in its own colour, checked only ✓ + 500", () => {
    render(
      <DropdownMenu open>
        <DropdownMenuContent>
          <DropdownMenuItem>Editar</DropdownMenuItem>
          <DropdownMenuItem variant="destructive">Eliminar utilizador</DropdownMenuItem>
          <DropdownMenuCheckboxItem checked>Mostrar arquivados</DropdownMenuCheckboxItem>
          <DropdownMenuRadioGroup value="pt">
            <DropdownMenuRadioItem value="pt">Português</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    )
    expectHighlighted(screen.getByRole("menuitem", { name: "Editar" }), "focus")
    expectDestructiveHighlight(screen.getByRole("menuitem", { name: "Eliminar utilizador" }))
    const checkbox = screen.getByRole("menuitemcheckbox", { name: "Mostrar arquivados" })
    expectHighlighted(checkbox, "focus")
    expectChecked(checkbox)
    const radio = screen.getByRole("menuitemradio", { name: "Português" })
    expectHighlighted(radio, "focus")
    expectChecked(radio)
  })

  it("Select: highlighted bar and tint; the selected option only ✓ + 500", () => {
    render(
      <Select open value="pt">
        <SelectTrigger aria-label="Língua">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="pt">Português</SelectItem>
          <SelectItem value="en">English</SelectItem>
        </SelectContent>
      </Select>
    )
    const option = screen.getByRole("option", { name: "English" })
    expectHighlighted(option, "focus")
    expectChecked(option)
  })

  it("ContextMenu: same states as the dropdown", () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Área</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Editar</ContextMenuItem>
          <ContextMenuItem variant="destructive">Eliminar</ContextMenuItem>
          <ContextMenuCheckboxItem checked>Fixar</ContextMenuCheckboxItem>
        </ContextMenuContent>
      </ContextMenu>
    )
    fireEvent.contextMenu(screen.getByText("Área"))
    expectHighlighted(screen.getByRole("menuitem", { name: "Editar" }), "focus")
    expectDestructiveHighlight(screen.getByRole("menuitem", { name: "Eliminar" }))
    expectChecked(screen.getByRole("menuitemcheckbox", { name: "Fixar" }))
  })

  it("Menubar: same states as the dropdown", () => {
    render(
      <Menubar value="f">
        <MenubarMenu value="f">
          <MenubarTrigger>Ficheiro</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>Abrir</MenubarItem>
            <MenubarItem variant="destructive">Apagar</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    )
    expectHighlighted(screen.getByRole("menuitem", { name: "Abrir" }), "focus")
    expectDestructiveHighlight(screen.getByRole("menuitem", { name: "Apagar" }))
  })

  it("Command: the cmdk-selected (highlighted) item gets the bar and tint", () => {
    render(
      <Command>
        <CommandList>
          <CommandItem>Leitor</CommandItem>
        </CommandList>
      </Command>
    )
    expectHighlighted(screen.getByRole("option", { name: "Leitor" }), "data-[selected=true]")
  })
})

describe("motion tokens (board «Durações, elevação e camadas»)", () => {
  it("defines the durations and curves of the board", () => {
    for (const [name, value] of [
      ["--duration-fast", "150ms"],
      ["--duration-normal", "200ms"],
      ["--duration-slow", "300ms"],
      ["--ease-standard", "cubic-bezier(0.23, 1, 0.32, 1)"],
      ["--ease-move", "cubic-bezier(0.77, 0, 0.175, 1)"],
    ])
      expect(TOKENS).toContain(`${name}: ${value};`)
  })

  it("with prefers-reduced-motion, every tw-animate-css transform and blur is neutralised, opacity kept", () => {
    const twAnimate = readFileSync(resolve(process.cwd(), "node_modules/tw-animate-css/dist/tw-animate.css"), "utf8")
    const vars = [...new Set(twAnimate.match(/--tw-(enter|exit)-[a-z-]+/g))].filter((v) => !v.endsWith("-opacity"))
    expect(vars.length).toBeGreaterThanOrEqual(10)
    const block = TOKENS.match(/@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)\n\}/)?.[1] ?? ""
    for (const v of vars) expect(block).toMatch(new RegExp(`${v}: (0|1) !important;`))
    expect(block).not.toMatch(/--tw-(enter|exit)-opacity/)
  })

  it("popover 200 ms; dialog and sheet 300 ms with --ease-standard", () => {
    render(
      <Popover open>
        <PopoverTrigger>Abrir</PopoverTrigger>
        <PopoverContent>Conteúdo</PopoverContent>
      </Popover>
    )
    expect(screen.getByText("Conteúdo")).toHaveClass("duration-(--duration-normal)", "ease-(--ease-standard)")
  })
})

describe("layers (board «Durações, elevação e camadas»)", () => {
  it("defines the five layers in order", () => {
    for (const [name, value] of [
      ["--z-sticky", "10"],
      ["--z-banner", "20"],
      ["--z-overlay", "40"],
      ["--z-popover", "50"],
      ["--z-toast", "60"],
    ])
      expect(TOKENS).toContain(`${name}: ${value};`)
  })

  it("dialog, alert dialog and sheet sit on --z-overlay; a popover inside sits above on --z-popover", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Novo departamento</DialogTitle>
          <Popover open>
            <PopoverTrigger>Abrir</PopoverTrigger>
            <PopoverContent>Dentro</PopoverContent>
          </Popover>
        </DialogContent>
      </Dialog>
    )
    const dialog = screen.getByRole("dialog", { name: "Novo departamento" })
    expect(dialog).toHaveClass("z-(--z-overlay)", "duration-(--duration-slow)", "ease-(--ease-standard)")
    expect(document.querySelector("[data-slot=dialog-overlay]")).toHaveClass("z-(--z-overlay)")
    expect(screen.getByText("Dentro")).toHaveClass("z-(--z-popover)")
  })

  it("alert dialog and sheet on --z-overlay, 300 ms", () => {
    render(
      <>
        <AlertDialog open>
          <AlertDialogContent>
            <AlertDialogTitle>Eliminar?</AlertDialogTitle>
          </AlertDialogContent>
        </AlertDialog>
        <Sheet open>
          <SheetContent>
            <SheetTitle>Filtros</SheetTitle>
          </SheetContent>
        </Sheet>
      </>
    )
    for (const slot of ["alert-dialog-content", "alert-dialog-overlay", "sheet-content", "sheet-overlay"]) {
      const el = document.querySelector(`[data-slot=${slot}]`)
      expect(el, slot).toHaveClass("z-(--z-overlay)", "duration-(--duration-slow)")
    }
    expect(document.querySelector("[data-slot=sheet-content]")).toHaveClass("shadow-(--shadow-overlay)")
  })

  it("the toaster sits on --z-toast, above the action bar by 16 px", async () => {
    render(<IGRPToaster />)
    act(() => {
      toast("Guardado.")
    })
    await screen.findByText("Guardado.")
    const list = document.querySelector<HTMLElement>("[data-sonner-toaster]")
    expect(list, "toaster list").not.toBeNull()
    // jsdom drops a var() it cannot parse from `style.zIndex`; the attribute keeps it.
    expect(list?.getAttribute("style")).toContain("z-index: var(--z-toast)")
    expect(list?.style.getPropertyValue("--offset-bottom")).toBe("calc(var(--action-bar-h, 0px) + 16px)")
    expect(list?.style.getPropertyValue("--mobile-offset-bottom")).toBe("calc(var(--action-bar-h, 0px) + 16px)")
  })
})

/** Every component source file, tests and stories excluded. */
function componentSources(dir = join(SRC, "components")): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return name === "__tests__" ? [] : componentSources(path)
    return /\.tsx?$/.test(name) && !/\.(test|stories)\./.test(name) ? [path] : []
  })
}

// Owned by other DS v3 tickets in flight (records 62 and 64); they move to the tokens there.
const ELSEWHERE = /[\\/](page-footer|banner|button|badge|alert|tabs)\.tsx$/

describe("no loose layer, duration or shadow classes", () => {
  const files = componentSources().filter((f) => !ELSEWHERE.test(f))

  it("inspects the components", () => expect(files.length).toBeGreaterThan(100))

  it.each([
    ["page-level z-index (z-40, z-50, z-[n])", /(^|[\s"'`])z-(40|50|\[\d+\])(?=[\s"'`])/],
    ["loose duration (duration-75 … 700)", /(^|[\s"'`:])duration-(75|100|150|200|300|500|700)(?=[\s"'`])/],
    ["loose curve (ease-linear, ease-in-out, ease-[…])", /(^|[\s"'`:])ease-(linear|in|out|in-out|\[)/],
    ["shadow scale (shadow-xs … 2xl)", /(^|[\s"'`:])shadow-(xs|sm|md|lg|xl|2xl)(?=[\s"'`])/],
  ])("%s", (_, pattern) => {
    const offenders = files.filter((f) => pattern.test(readFileSync(f, "utf8")))
    expect(offenders.map((f) => f.slice(SRC.length + 1))).toEqual([])
  })
})

describe("cards have no hover shadow", () => {
  it("interactive stats card", () => {
    render(<IGRPStatsCard title="Pedidos" value="12" onClick={() => {}} data-testid="card" />)
    expect(document.querySelector("[class*='hover:shadow']")).toBeNull()
  })
})

describe("shape and grid (board «Forma, ícones e grelha»)", () => {
  afterEach(() => {
    window.innerWidth = 1024
  })

  it("sidebar 240 px, collapsed 64 px", () => {
    const { container } = render(<SidebarProvider>x</SidebarProvider>)
    const wrapper = container.querySelector<HTMLElement>("[data-slot=sidebar-wrapper]")
    expect(wrapper?.style.getPropertyValue("--sidebar-width")).toBe("15rem")
    expect(wrapper?.style.getPropertyValue("--sidebar-width-icon")).toBe("4rem")
  })

  it("below 1024 px the sidebar is a drawer; the default mobile breakpoint stays 768 px", () => {
    window.innerWidth = 900
    const seen: Record<string, boolean> = {}
    function Probe() {
      seen.sidebar = useSidebar().isMobile
      seen.hook = useIsMobile()
      return null
    }
    render(
      <SidebarProvider>
        <Probe />
      </SidebarProvider>
    )
    expect(seen).toEqual({ sidebar: true, hook: false })
  })

  it("dialogs 440 / 560 / 720 px", () => {
    render(
      <>
        <Dialog open>
          <DialogContent>
            <DialogTitle>Base</DialogTitle>
          </DialogContent>
        </Dialog>
        <AlertDialog open>
          <AlertDialogContent>
            <AlertDialogTitle>Alerta</AlertDialogTitle>
          </AlertDialogContent>
        </AlertDialog>
      </>
    )
    expect(document.querySelector("[data-slot=dialog-content]")).toHaveClass("sm:max-w-[440px]")
    expect(document.querySelector("[data-slot=alert-dialog-content]")).toHaveClass(
      "data-[size=default]:sm:max-w-[440px]"
    )
  })

  it.each([
    ["sm", "sm:max-w-[440px]"],
    ["md", "sm:max-w-[560px]"],
    ["lg", "sm:max-w-[720px]"],
  ] as const)("IGRPModalDialog size %s → %s", (size, cls) => {
    render(
      <IGRPModalDialog open>
        <IGRPModalDialogContent size={size}>
          <IGRPModalDialogTitle>T</IGRPModalDialogTitle>
        </IGRPModalDialogContent>
      </IGRPModalDialog>
    )
    expect(screen.getByRole("dialog")).toHaveClass(cls)
  })
})
