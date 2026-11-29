# shadcn/ui — referência especializada (lida em 2026-11-24)

Fonte: as 111 páginas de https://ui.shadcn.com/llms.txt. Cada página também existe em Markdown (acrescentar `.md`).
Lacunas: `/docs/v0` dá 404. As páginas de detalhe do changelog anteriores a jul/2026 não foram lidas (só os títulos). A API completa do Sonner está em sonner.emilkowal.ski (não lida).

## 1. Modelo e estado atual

- O shadcn não é uma biblioteca: é distribuição de código (CLI + schema de registry). O código fica no projeto.
- **Base UI é o default desde jul/2026.** Cada componente tem 3 variantes: Base UI (`/docs/components/base/*`), Radix (`/radix/*`) e React Aria (`/aria/*`, desde jul/2026). Menubar, Navigation Menu e Drawer não têm a variante React Aria.
- Há 8 estilos: `new-york`, `base-nova`, `radix-nova`, Luma, Sera, Rhea, etc. `default` está deprecated.
- **Composição na variante Base UI:** o prop `render={<Button/>}` substitui `asChild`. Exemplo: `<PopoverTrigger render={<Button variant="outline" />} />`. A variante Radix mantém `asChild`.
- `cn` (set/2026) é o pacote `cn` e substitui `twMerge(clsx())`. `lib/utils.ts` contém `export { cn } from "cn"`. Para migrar: `shadcn migrate cn`.
- O padrão Tailwind v4 + React 19: sem `forwardRef`, com `React.ComponentProps<...>`, `data-slot="<nome>"` em cada parte, `size-*` em vez de `w-* h-*`, OKLCH e `tw-animate-css` (substitui `tailwindcss-animate`).
- `shadcn/tailwind.css` (import do init) fornece as variantes `data-open:`/`data-closed:`, as animações do accordion e `@utility no-scrollbar`. `shadcn eject` copia este ficheiro para o CSS global e remove a dependência. A operação é irreversível.
- Componentes novos em 2026: Trace, Code Block, Questionnaire (headless em `@shadcn/react`), Message, Message Scroller, Bubble, Attachment, Marker, Toast (Base UI) e 21 AI Elements (copy-in em `components/ai-elements`).

## 2. CLI (`pnpm dlx shadcn@latest <cmd>`)

| Comando                             | Flags-chave                                                                                                                                                                                                                     |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `init` (alias `create`)             | `-t next\|vite\|start\|react-router\|laravel\|astro`, `-b base\|radix\|aria`, `-p <preset>`, `-d` (= next + nova), `-n <name>`, `--monorepo`, `--rtl`, `--pointer`, `--no-css-variables`, `--reinstall`, `-f`, `-y`, `-c <cwd>` |
| `add <itens>`                       | `-o` overwrite, `-a` all, `-p <path>`, `--dry-run`, `--diff [path]`, `--view [path]`. Aceita nome, URL, ficheiro local, `@ns/item` ou `owner/repo/item#ref`                                                                     |
| `apply <preset>`                    | `--only theme\|font`                                                                                                                                                                                                            |
| `preset decode\|resolve\|url\|open` | `--json`                                                                                                                                                                                                                        |
| `view`, `search` (alias `list`)     | `-q`, `-l` (default 100), `-o`                                                                                                                                                                                                  |
| `build [registry.json]`             | `-o ./public/r` (default)                                                                                                                                                                                                       |
| `docs [comp]`                       | `-b base\|radix\|aria`, `--json`                                                                                                                                                                                                |
| `info`                              | `--json` (usado pelo Skill)                                                                                                                                                                                                     |
| `migrate <m> [path]`                | `cn`, `icons` (`--from lucide --to phosphor`), `base-color` (`--to zinc`), `rtl`, `radix` (`@radix-ui/react-*` → `radix-ui`); `-l` lista                                                                                        |
| `eject`                             | inline de `shadcn/tailwind.css`                                                                                                                                                                                                 |
| `mcp init --client claude`          | configura o servidor MCP                                                                                                                                                                                                        |

## 3. components.json

- `$schema` tem o valor `https://ui.shadcn.com/schema.json`.
- `style`, `tailwind.baseColor` e `tailwind.cssVariables` são fixos depois do init. Para mudar a cor base, use `migrate base-color`.
- `baseColor` aceita: neutral, stone, zinc, mauve, olive, mist, taupe.
- `tailwind.config` fica vazio no Tailwind v4. `tailwind.css` aponta para o CSS global. `prefix` é opcional.
- `rsc: true` faz o CLI acrescentar `"use client"`. `tsx: false` gera `.jsx`. `rtl: true` converte para classes lógicas no `add`.
- `iconLibrary` aceita: lucide, tabler, hugeicons, phosphor, remixicon, radix (legacy).
- `aliases` tem 5 chaves: `components`, `ui`, `lib`, `hooks`, `utils`. Os aliases vêm de `tsconfig paths` ou de `package.json#imports` (`#components/*` + `moduleResolution: "bundler"` + `resolvePackageJsonImports: true`).
- `registries` mapeia `{"@ns": "https://x/{name}.json"}`. A forma objeto é `{url, headers, params}`. `${ENV}` é expandido. `{style}` é opcional.
- Monorepo: cada workspace tem o seu components.json com o mesmo style/iconLibrary/baseColor. O `ui` aponta para `@workspace/ui/components`. O pacote partilhado tem de exportar cada path usado.

## 4. Theming

- Os tokens são pares superfície/`-foreground`: background, card, popover, primary, secondary, muted, accent. Há também `destructive` (sem foreground no scaffold), border, input, ring, chart-1..5, sidebar (8 tokens) e `--radius`.
- Os tokens ficam em `:root` e `.dark`, fora de `@layer base`. `@theme inline { --color-X: var(--X) }` faz o mapeamento.
- `@custom-variant dark (&:is(.dark *));`
- Escala de radius: `sm` = 0.6×, `md` = 0.8×, `lg` = 1×, `xl` = 1.4×, `2xl` = 1.8×, `3xl` = 2.2× e `4xl` = 2.6× de `--radius` (0.625rem).
- Base layer: `* { @apply border-border outline-ring/50 }` e `body { @apply bg-background text-foreground }`.
- Para um token novo (ex.: `warning`), defina `--warning`/`--warning-foreground` em `:root`/`.dark` e mapeie-os em `@theme inline`.
- Charts: use `var(--chart-1)`, não `hsl(var(--chart-1))`.

## 5. Dark mode e RTL

- Next: use `next-themes` com `<ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>` e `<html suppressHydrationWarning>`.
- Vite: use um provider próprio com localStorage `vite-ui-theme`. Remix: use `remix-themes` com cookie session e `PreventFlashOnWrongTheme`.
- RTL precisa de 3 peças: `<html dir="rtl">`, `<DirectionProvider direction="rtl">` (`add direction`, inclui `useDirection`) e `rtl: true` (o CLI converte `left/right` → `start/end`, `slide-in-from-right` → `-end` e acrescenta `rtl:rotate-180` aos ícones).
- Calendar, Pagination e Sidebar exigem migração RTL manual.
- Em portais, passe `dir` diretamente (`<PopoverContent dir="rtl">`), por causa de um bug do tw-animate-css.

## 6. Forms (o componente `Form` antigo saiu; agora usa-se `Field`)

- **Field family:** `Field` (`orientation` vertical|horizontal|responsive, `data-invalid`, `data-disabled`, `role="group"`), `FieldLabel`, `FieldDescription`, `FieldError` (`errors: Array<{message?}>` ou children, aceita issues de Standard Schema), `FieldGroup` (`@container/field-group`), `FieldSet` + `FieldLegend` (`variant` legend|label), `FieldContent`, `FieldTitle`, `FieldSeparator`.
- **Contrato de erro:** `data-invalid` vai no Field, `aria-invalid` vai no controlo e `FieldError` só aparece quando o campo é inválido.
- **Choice card:** um `FieldLabel` envolve um `Field` horizontal com RadioGroupItem, Checkbox ou Switch.
- **RHF:** `<Controller render={({field, fieldState}) => <Field data-invalid={fieldState.invalid}>…`. Use `zodResolver`, `mode` (onSubmit default/onChange/onBlur/onTouched/all) e `useFieldArray` (key = `field.id`).
- **TanStack Form:** `<form.Field name children={(field)=>…}>`. O estado inválido é `isTouched && !isValid`. Para arrays, use `mode="array"`, `pushValue` e `removeValue`.
- **Formisch (Valibot):** `<Form of={form}>`, `<Field as FormischField of path>`, `{...field.props} value={field.input}`, `insert`/`remove`/`move`.
- **Next (Server Actions):** `useActionState` + `next/form`, com `safeParse` → `error.flatten().fieldErrors`. Os inputs não são controlados (`defaultValue`). O estado pending vai no Button (`disabled` + `<Spinner/>`) e em `data-disabled` no Field.
- O botão Submit pode ficar fora do `<form>` com `form="<id>"`.

## 7. Componentes — API essencial

**Inputs**

- **Button:** `variant` default|outline|ghost|destructive|secondary|link. `size` default|xs|sm|lg|icon|icon-xs|icon-sm|icon-lg. Exporta `buttonVariants`. Ícones levam `data-icon="inline-start|inline-end"`. Para links, use `buttonVariants` num `<a>` (o Base UI Button força `role="button"`). O cursor pointer é opt-in (`--pointer`).
- **ButtonGroup:** `orientation`, `ButtonGroupSeparator` e `ButtonGroupText render`. Aplica `role="group"`. Serve para ações. Para estado, use ToggleGroup.
- **InputGroup:** `InputGroupAddon align` inline-start|inline-end|block-start|block-end (o addon fica depois do input no DOM). `InputGroupButton` (size xs|icon-xs|sm|icon-sm, variant ghost por default), `InputGroupText`, `InputGroupInput`/`Textarea`. Um controlo custom precisa de `data-slot="input-group-control"`.
- **InputOTP** (pacote input-otp): `maxLength`, `pattern={REGEXP_ONLY_DIGITS}`, `InputOTPGroup`, `InputOTPSlot index`, `InputOTPSeparator`.
- **Select:** `items`, `SelectContent alignItemWithTrigger` (default true; na variante Radix chama-se `position="item-aligned"`), `SelectGroup`/`Label`/`Separator`. Para estado inválido, ponha `aria-invalid` no SelectTrigger.
- **NativeSelect:** `NativeSelectOption`, `NativeSelectOptGroup`. Use-o no mobile ou quando a performance importa.
- **Combobox** (Base UI, não usa cmdk): `items`, `itemToStringValue`, `multiple` + `ComboboxChips`/`ComboboxChip`/`ComboboxChipsInput`, `showClear`, `autoHighlight`, `ComboboxGroup`/`Collection`/`Separator`. A lista renderiza com `{(item)=>…}`.
- **Checkbox, Switch** (`size` sm|default), **RadioGroup**, **Slider** (`defaultValue` é array, aceita multi-thumb e `orientation`) e **Label**.
- **Calendar** (react-day-picker + date-fns):
  - Props: `mode` single|range, `captionLayout="dropdown"`, `numberOfMonths`, `showWeekNumber`, `timeZone` (definido no client via useEffect), `disabled`/`modifiers`/`modifiersClassNames`, `locale` + `dir`, `components.DayButton`.
  - O tamanho da célula vem de `[--cell-size:--spacing(8)]`. Para o calendário persa, use `react-day-picker/persian`.
- **DatePicker:** não é um componente. Compõe-se com Popover + Calendar e um trigger com `data-empty`.

**Layout e navegação**

- **Accordion:** `defaultValue` é array, `multiple`. **Tabs:** `TabsList variant="line"`, `orientation="vertical"`. **Separator**, **ScrollArea** + `ScrollBar orientation`. **Breadcrumb** (`BreadcrumbLink render`, `BreadcrumbEllipsis`). **NavigationMenu** (`navigationMenuTriggerStyle()`).
- **Resizable** (react-resizable-panels v4):
  - `ResizablePanelGroup orientation` e `ResizableHandle withHandle`.
  - Mudanças do v3 para o v4: `direction` → `orientation`, `defaultSize="50%"`, `onLayout` → `onLayoutChange`, `ref` → `panelRef`.
- **Sidebar:**
  - `SidebarProvider` (`defaultOpen`, `open`, `onOpenChange`, style `--sidebar-width`/`--sidebar-width-mobile`). As constantes são `SIDEBAR_WIDTH = "16rem"`, `SIDEBAR_WIDTH_MOBILE = "18rem"` e `SIDEBAR_KEYBOARD_SHORTCUT = "b"` (⌘/Ctrl+B).
  - `Sidebar` aceita `side` left|right, `variant` sidebar|floating|inset (com `SidebarInset`) e `collapsible` offcanvas|icon|none.
  - `useSidebar()` devolve `{state, open, setOpen, openMobile, setOpenMobile, isMobile, toggleSidebar}`.
  - Partes: Header, Footer, Content, Group (Label/Action/Content), Menu, MenuItem, MenuButton (`isActive`, `render`), MenuAction, MenuBadge, MenuSub (SubItem/SubButton), MenuSkeleton, Trigger e Rail.
  - Para estilizar o modo ícone, use `group-data-[collapsible=icon]:hidden`.
  - A doc atual não menciona a persistência em cookie.

**Overlays**

- **Dialog/Sheet:** `showCloseButton={false}`. Sheet aceita `side` top|right|bottom|left.
- **AlertDialog:** `size` default|sm e `AlertDialogMedia`.
- **Drawer migrou de Vaul para Base UI:**
  - `direction` → `swipeDirection` (up|down|left|right), `activeSnapPoint` → `snapPoint`, `setActiveSnapPoint` → `onSnapPointChange`, `onAnimationEnd` → `onOpenChangeComplete`, `dismissible={false}` → `disablePointerDismissal`.
  - Props novos: `showSwipeHandle` e `modal="trap-focus"`.
  - Variáveis CSS: `--drawer-inset`, `--drawer-bleed-background` e `--drawer-overlay-min-opacity`. Atributos: `data-swipe-direction`, `data-swipe-axis`, `data-expanded`, `data-swiping`, `data-nested-drawer-open`.
  - Acrescente `body { position: relative }` (necessário no iOS).
- **Tooltip:** precisa de `TooltipProvider` na raiz da app. Para mostrar um tooltip num botão desativado, envolva o botão num `span`. **Popover:** `PopoverHeader`/`Title`/`Description`, `align`. **HoverCard:** `delay`, `closeDelay`.
- **DropdownMenu, ContextMenu, Menubar:** grupos, CheckboxItem, RadioGroup/RadioItem, Sub, Shortcut e `variant="destructive"` nos itens. ContextMenu aceita `side="inline-end"`.
- **Command** (cmdk): `CommandDialog`, `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup heading`, `CommandShortcut`.

**Feedback**

- **Alert:** `variant` default|destructive e `AlertAction` (canto superior direito).
- **Badge:** `variant` default|secondary|destructive|outline|ghost|link, `render` e `data-icon`.
- **Toast (Base UI, novo):** `toast.add({title, description, type, actionProps, priority})`, `toast.close(id)` e `toast.promise`. O `type` aceita success|info|warning|error|loading.
- **Sonner:** continua a existir (`toast()` de "sonner", `<Toaster position>`).
- **Progress:** `ProgressLabel`/`Value`/`Track`/`Indicator`. **Spinner:** `LoaderIcon` com `role="status"` e `size-4 animate-spin`. **Skeleton.** **Empty:** Header, Media (`variant="icon"`), Title, Description, Content.

**Display**

- **Card:**
  - Partes: Header, Title, Description, Action, Content, Footer. Aceita `size` default|sm.
  - `--card-spacing` vale 4 no default e 3 com `size="sm"`. Para conteúdo de ponta a ponta, use `-mx-(--card-spacing)`.
- **Item:** `variant` default|outline|muted, `size` default|sm|xs e `render`. `ItemMedia variant` aceita icon|image. Use Item para listas e Field para inputs.
- **Avatar:** `size` sm|default|lg, `AvatarBadge`, `AvatarGroup`, `AvatarGroupCount`. **Kbd/KbdGroup.** **AspectRatio** (`ratio`).
- **Carousel** (Embla): `opts`, `plugins` (Autoplay), `orientation` e `setApi` (`scrollSnapList`, `selectedScrollSnap`, `on("select")`). Em RTL, passe `dir` + `opts.direction`.
- **Chart** (Recharts v3):
  - `ChartContainer config` precisa de altura mínima. `ChartConfig` tem a forma `{key: {label, icon, color | theme:{light,dark}}}`. A cor usa a convenção `var(--color-KEY)`.
  - `ChartTooltipContent` aceita `indicator` dot|line|dashed, `hideLabel`, `hideIndicator`, `labelKey` e `nameKey`. Use `ChartLegendContent nameKey` e `accessibilityLayer`.
- **ToggleGroup:** `spacing` default 2 desde mai/2026 (use `spacing={0}` para itens ligados), `orientation`, `variant="outline"`.
- **Pagination:** `isActive`, `text` em Previous/Next (RTL). Para usar `next/link`, troque `<a>` por `Link`.
- **Data Table (TanStack Table v9):**
  - Use `tableFeatures({...})` + `useTable({features, data, columns})`. Os `get*RowModel` foram removidos e passaram a `create*RowModel()` registados nas features.
  - Os helpers são `createColumnHelper<Features, T>()` e `<table.FlexRender>`.
  - Componentes reutilizáveis: `DataTableColumnHeader`, `DataTablePagination` e `DataTableViewOptions`.
- **Typography** passou a ser **Typeset**: um ficheiro CSS (`typeset.css`) com as classes `.typeset .typeset-<preset>` e as variáveis `--typeset-size` (1em), `--typeset-leading` (1.75) e `--typeset-flow` (1.25em). Para excluir uma secção, use `not-typeset`.

## 8. Registry

- **`registry.json`:** `name`, `homepage`, `items[]` ou `include[]` (registries aninhados) e `pagination` (para pesquisa dinâmica).
- **`registry-item.json`:**
  - Obrigatórios: `name` e `type`. Os `type` válidos são `registry:` + ui|component|block|lib|hook|page|file|style|theme|base|font|item.
  - Dependências: `dependencies`, `devDependencies` e `registryDependencies` (nome, `@ns/x`, `owner/repo/x#ref`, URL ou `./local.json`).
  - `files[]` tem `{path, type, target, content}`. O `target` é obrigatório em file/page e aceita `~/`, `@components/`, `@ui/`, `@lib/`, `@hooks/`.
  - `cssVars{theme, light, dark}` e `css` (`@layer`, `@utility`, `@keyframes`, `@plugin`).
  - `envVars` nunca sobrescreve um valor existente.
  - `font` (google), `config` (para base), `extends: "none"` (para style), `docs`, `categories` e `meta`.
- **Build e serve:**
  - `shadcn build` escreve em `public/r/<name>.json`.
  - Para servir de forma dinâmica, use `loadRegistry()` e `loadRegistryItem()` de `shadcn/registry`.
- **Auth:** Bearer, header `X-API-Key`, Basic ou `params.token`, com `${ENV}`. O CLI trata os erros 401, 403 e 429.
  - Para um repo GitHub privado, use `gh auth` ou `GH_TOKEN`. O GitHub Enterprise não é suportado.
- **Resolução:** o CLI resolve as dependências em árvore, ordena-as topologicamente e faz dedupe por target (o último ganha). Depois faz deep-merge de `cssVars`, `css` e `envVars`. O CLI nunca executa código do registry.
- **Directory (índice público):**
  - O registry tem de ser plano e não pode ter `content` nos files.
  - Para submeter, faça um PR para `apps/v4/registry/directory.json`.
- **Open in v0:** só suporta auth `?token=`. Não suporta `cssVars`, `css` nem `envVars`.
- **MCP:**
  - Para o Claude Code, ponha `.mcp.json` → `npx shadcn@latest mcp`.
  - O VS Code usa a chave `"servers"`. O Codex usa `~/.codex/config.toml`.
