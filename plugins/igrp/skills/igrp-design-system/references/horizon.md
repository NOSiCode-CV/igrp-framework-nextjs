# Horizon layer (`IGRP*`): catalog

The default layer. The form fields are in `forms.md`, the data table in `data-table.md` and the charts in `charts.md`. Everything else is here.

Shared vocab: `IGRPColorRole` = `"solid" | "outline" | "soft"` (prop `variant`) and `IGRPColorVariants` = `"primary" | "secondary" | "success" | "destructive" | "warning" | "info" | "indigo"` (prop `color`). Icons use lucide PascalCase names (`iconName="Pencil"`). **On most components an icon renders only when `showIcon` is set** (the defaults are listed per component).

## Actions

**`IGRPButton`**. Variants: `default | outline | secondary | ghost | destructive | link`. Sizes: `default | xs | sm | lg | icon | icon-xs | icon-sm | icon-lg`.
- `type` defaults to `"button"`, so pass `type="submit"` explicitly in forms.
- `loading` lays the spinner and `loadingText` (an i18n default) over the hidden label, so the width never changes; the button stays focusable (`aria-disabled`) and ignores clicks. Inside `IGRPForm` you still set `loading` yourself, from the form handle or a transition, because the button isn't wired to the form.
- `disabled` renders `aria-disabled`, not the native attribute: the button stays focusable and the click (and a form's Enter submit) is cancelled. Exception: a popup trigger (`aria-haspopup` or `role="combobox"`) without a reason keeps native `disabled`. In tests, check `aria-disabled="true"`, not `toBeDisabled()`.
- `disabledReason` (read only with `disabled`): why it is disabled. A tooltip after 300 ms or on focus; below 768 px a 13 px line under the button; linked by `aria-describedby`. Give one whenever the user can fix the cause. No native `title`.
- Icon sizes show their `aria-label` in a tooltip (only one if an `IGRPTooltip` already wraps the button).
- Text sizes need `showIcon` + `iconName` (+ `iconPlacement: "start" | "end"`). `iconName` alone renders nothing.
- Icon sizes always render the icon. **They require `aria-label` or `aria-labelledby`**: `IGRPButtonProps` is a union, so TypeScript rejects an icon size without one.
- `asChild` (e.g. wrapping `IGRPLink` or next `Link`) skips both the icon and the spinner.
- `iconSize` is deprecated and does nothing.

**`IGRPLink`**: next/link, or `<a target="_blank">` for external URLs. Props: `href`, `variant`, `color`, `size: default | sm | lg`, `underline: none | hover | always`. **`showIcon` defaults to true** and shows an `ArrowRight`, so pass `showIcon={false}` for a plain link. `IGRPLinkVariants` is exported for CVA reuse.

**`IGRPButtonLink`**: a button-shaped next/link. Props: `href`, `label`, `variant`, `size`, `iconName`, `iconPlacement`, `iconClassName`, `disabled`, `showPendingIndicator` (default true; set false for `#anchors` and external URLs, where the spinner never fires), `tooltip`, `tooltipSide`, `tooltipAlign`. `disabled` renders a `<button>`, not a link. Icon sizes (`isIconOnlySize`, in `src/lib/button-size.ts`) show no text and use `label` as the tooltip and accessible name; `iconPlacement="center"` falls back to `"start"`. An icon-only or tooltipped link sits inside `IGRPTooltip`'s inline-flex wrapper span. A spinner shows while the route loads, which needs Next >= 15.3. Wrap a list of them in `IGRPTooltipProvider` (not the raw `TooltipProvider`) to share one provider.

**`IGRPLinkPendingIcon`**: put it inside your own `Link` to get the same spinner; outside a `Link` it never spins.

**`IGRPCopyTo`**: a copy icon button with a tooltip and a toast. Props: `value` (required), `successMessage`, `errorMessage`, `tooltipMessage`, `onCopySuccess`, `onCopyError`, `toastDuration` and `tooltipDelayDuration`.

## Surfaces

**`IGRPCard`** is composable: `IGRPCard` > `IGRPCardHeader` (`IGRPCardTitle`, `IGRPCardDescription`, `IGRPCardAction`) + `IGRPCardContent` + `IGRPCardFooter`. These are separate named exports; there's no `IGRPCard.Header`. `size?: "default" | "sm"`. The card title is 15 px / 700, like the `IGRPFormSection` and `IGRPChartCard` titles; don't resize it with `text-lg`.

**`IGRPCardDetails`**: a label/value list inside a card. Props: `items: { label; content: ReactNode; showCopyTo? }[]` (required), `title`, `description` and `contentClassName`. It renders nothing when `items` is empty. Keys come from the label's letters only, so make labels distinct.

**`IGRPInfoCard`**: grouped icon + label + text rows. Props:
- `sections: { items: IGRPInfoItem[] }[]` (required), where `IGRPInfoItem = { label; text: string; icon?; showIcon?; iconClassName?; colorItem? }`.
- `title`, `columns: 1 | 2 | 3`, `orientation: "horizontal" | "vertical"`, `variantSection` / `colorSection`.

**`IGRPStatsCard`**: the configurable KPI tile. It has **no trend/delta prop**.
- Content: `title`, `value`, `titleSize`, `valueSize` (up to `4xl`), `titleColored` / `valueColored`.
- Card: `cardVariant`, `cardBorder` (radius), `cardBorderPosition: none | top | bottom | left | right`.
- Icon: `showIcon` (default true), `iconName` (`Box`), `iconPlacement`, `iconSize: sm | md | lg | xl`, `iconVariant`, `iconAppearance: plain | soft | outline` (plain = coloured icon, soft = tinted background, outline = tinted border; all coloured by `iconVariant`), `iconShape: circle | square` (default circle; only read when `iconAppearance` is set).
- Deprecated: `showIconBackground`, `iconBackground`, `showIconBorder`. Without `iconAppearance` they render as they always did, except the two combinations that dropped the `iconVariant` colour (a background with no shape, a shape with no background), which now get it. Use `iconAppearance` + `iconShape`.
- Also: `image` / `imageAlt` (next/image), `itemPlacement`, and `onClick`, which makes the card a keyboard-accessible button.
- For fixed presets see `IGRPStatsCardMini` / `IGRPStatsCardTopBorderColored` in `custom.md`.

**`IGRPBadge`**. Props: `variant` (default `"solid"`), `color` (default `"primary"`), `size: sm | md | lg` (default `sm`), `dot`, `showIcon` + `iconName` + `iconPlacement`, `badgeClassName`. Icon-only or number-only children render as a circle. Pill radius (`rounded-pill`); the label wraps and is never cut. `soft` is a 10 % tint.

**`IGRPAlert`**: an inline message.
- `children` (required), `variant: "tint" | "solid" | "soft" | "outline"` (default `"tint"`: the tone at 8 % with a 35 % border, foreground text, only the icon coloured), `color` (`"primary"`).
- `title`: what happened, weight 600 above the text. `action`: at most one, e.g. `<IGRPButton variant="outline" size="sm">`; it moves under the text below 768 px.
- `showIcon` (default true; the icon follows `color`).
- `textColored` / `borderColored` / `bgColored` (all default true), `alignment`.
- An optional link: `showLink`, `linkUrl`, `linkIcon`, with **`label` as the link text** (`linkLabel` is unused).
- It gets `role="alert"` for destructive and `role="status"` otherwise.

**`IGRPBanner`**: `variant: "cookie" | "announcement" | "environment" | "maintenance"`; `message` (or `children`) is the text.
- `cookie` is fixed to the bottom with accept/decline buttons (`acceptLabel`, `declineLabel`, `onAccept`, `onDecline`, `learnMoreHref` / `learnMoreLabel`).
- `announcement` is a primary bar with a dismiss button (`onDismiss`).
- `environment` (`environment: "test" | "staging" | "training"`): the «TESTES» bar with the catalog text, Basalto in both themes, `role="note"`, sticky at the top (static below 480 px of height), cannot be dismissed, adds its height to `scroll-padding-top`. Never render it in production.
- `maintenance`: warning tint, dismissible (X «Fechar»), with the app's text; `title` adds a bold lead («Manutenção no sábado, das 08h00 às 10h00.»).
- Visibility is local state only, so persist the dismissal yourself.

**`IGRPNotification`**: a static inline notice, not a toast.
- `content`, `variant: default | error | info | success | warning`, `border: default | colored`.
- `showLink` + `lableLink` (the misspelling is the real prop name) + `actionLink`, `customActions`.
- `showClose` adds a button that hides the notice and calls `onClose`. The dismissal isn't persisted.

**`IGRPAvatar`**. Props: `src`, `alt`, `fallback` (first and last name → «AL»; a 1–2 letter word is kept as given), `scale: sm | md | lg | xl` (`size` is deprecated), `rounded`, `hasStatus` + `status` (+ `statusLabel`, the screen-reader text of the dot, e.g. "Online"), `iconLabel` (screen-reader text of the icon overlay), `showBadge` + `badgeNumber`, `hasFallbackIcon`.

**`IGRPSeparator`**, **`IGRPLoadingSpinner`** (`label` defaults to "A carregar…", `className`), **`IGRPContainer`** (just a `<div className="p-3">`, not a max-width container).

## Page structure

**`IGRPPageHeader`**. Props:
- `title` (required), `description`, `variant: h1 … h6`, and `children` (the right-side actions).
- `isSticky` (static below 480 px of height).
- A `--border` line with a 2 × 64 px `--active-bar` stroke sits under the 24 px title; one header per page.
- Back button: `backButton={<IGRPPageHeaderBackButton url="/pedidos" />}` (any node; `useBrowserBack` or `onClick` for the other modes). The old `showBackButton`, `urlBackButton`, `iconBackButton` and `backButton*` props still work but are deprecated; `backButton` wins when set (`backButton={null}` hides it).
- It has no breadcrumbs (the framework chrome renders those). `IGRPPageHeaderBackButton` is also exported on its own.

**`IGRPPageFooter`**: `children`, `isSticky`. Sticky, it writes its height to `--action-bar-h` and `scroll-padding-bottom` (as `IGRPUnsavedChangesBar` does; toasts sit above it); static below 480 px of height.

**`IGRPListToolbar`**: the row above a list (10px apart, wraps). Slots: `search`, `filters` (below `sm` they move to a drawer opened by «Filtros (n)»), `activeFilterCount` + `onClearFilters` («Limpar filtros» only while filters are active), `viewToggle`, `resultCount` / `totalCount` / `countNoun` («3 de 18 clientes» in `role=status`). The primary action is not in the toolbar: it goes in `IGRPPageHeader`. Pieces:
- **`IGRPListToolbarSearch`**: `value`, `onValueChange`, `placeholder` (also the accessible name; defaults to the catalog's «Pesquisar…»). Takes the free space.
- **`IGRPListToolbarSelect`**: `label`, `value`, `onValueChange`, `options: { value; label }[]`. The trigger reads «Label: value».
- For «Filtros», an `IGRPButton variant="outline"` with an icon.

**Feedback states** (one way each, everywhere)
- **`IGRPEmptyState`**: `kind: "first-time" | "no-results" | "done" | "no-data"` (`first-time` and `no-data` draw the horizon motif, the other two an icon; `role=status`), `title` (heading, `level` 2–4, default 3), `description` (what to do next), `action` (full width on phones). Inside a table: `IGRPDataTable emptyState`.
- **`IGRPLoadingState`**: `label` («A carregar {objeto}…», in `role=status`), `variant: spinner | list | table | detail | tree | cards`, `rows`, `columns`, `size` (spinner), `delayMs` (300: fast requests do not flash), `slowAfterMs` (10000: shows `slowMessage` and «Cancelar» with `onCancel`). `IGRPDataTable loading` uses the table variant with the real columns.
- **`IGRPInlineError`**: a request that failed in a section or dialog (`role=alert`). `message` (the public text, never `error.message`), `title`, `onRetry` (a Promise shows «A tentar…»), `reference` («ref. 7f3a9c»), `details` (folded under «Detalhe técnico»). For a whole page that fails, use the framework's segment error; for the result of an action, a toast.

**`IGRPFacetFilter`**: a faceted filter without a table: `label`, `options: { value, label, count? }[]`, `value: string[]`, `onValueChange`, `showSelectedLabels` (from 3 values the trigger says «N selecionados»), `clearLabel`, `emptyText`, `resultCount` (drawer footer «Mostrar {n} resultados»), `searchable` (a search above the list that ignores case and accents; ↓ moves to the first option), `iconName`. A listbox with ✓ and `aria-selected` (no checkboxes); counts in `tabular-nums`, 0 still selectable. Touch screens get a bottom drawer. Inside an `IGRPDataTable`, use `IGRPDataTableFilterFaceted`: an adapter over this one that reads the column's facets (the column still needs `filterFn: IGRPDataTableFacetedFilterFn`).

**`IGRPCount`**: a counter: `value` (nothing at 0 or undefined), `max` (99 → «99+»), `tone: "neutral" | "accent"`, `label` (screen-reader noun). **`IGRPTag`**: a chosen value with `onRemove` (X «Remover {valor}», 24 px, 44 px on touch). Neither is clickable; for a state use `IGRPStatusBadge`.

**`IGRPBreadcrumb`**: a path for pages outside the app chrome: `items: { label, href? }[]` (last = current page), `maxVisible` (3 below 768 px: the middle levels fold into «…»). Inside the app layout, the framework draws the path.

**Processes** (Process Management; names of steps and outcomes come from the BPMN model, never rewritten):

- **`IGRPDueIndicator`**: `due`, `paused`, `completedAt`, `now`. Text chip: «Faltam 3 dias», «Vence hoje», «Atrasada 2 dias», «Sem prazo», «Prazo parado», «Concluída a 08/11».
- **`IGRPTaskCard`**: `task: { id, name, processLabel, reference?, due?, completedAt?, state: "unassigned" | "mine" | "other" | "suspended" | "done", candidateGroup?, assignee?: { name, initials? }, suspendedReason?, outcome? }`, `onClaim` (a Promise shows «A atribuir…»), `onOpen` or `href`, `now`.
- **`IGRPTaskDecision`**: `outcomes: { id, label, description? }[]`, `reasonRequiredFor: string[]`, `onComplete(outcome, reason?)`, `onSaveDraft`, `title`, `description`. Validates on «Concluir tarefa». Use it outside an `IGRPForm`.
- **`IGRPProcessTimeline`**: `steps: { id, label, state: "completed" | "current" | "pending", actor?, at?, outcome?, due?, detail? }[]`, `orientation`, `now`.
- **`IGRPMilestoneStepper`**: `label`, `phases: { label, start, end, done, total }[]`, `today` (decides the current phase and the delay), `orientation: "auto" | "horizontal" | "vertical"`. For a wizard use `IGRPMultiStepForm`; for a BPMN path, `IGRPProcessTimeline`.

**Domain pieces (wave 6, round 1):**

- **`IGRPChartCard`**: `title`, `description`, `table: { columns, rows: { label, values }[], total? }` (required: the textual alternative), `status: "ready" | "loading" | "empty" | "error"`, `empty`, `error: { message?, onRetry? }`, `defaultView`, `headingLevel`; `children` is the chart (it brings its own legend). «Gráfico | Tabela» toggle; the table is always available to screen readers.
- **`IGRPScopedPickerDialog`**: `open`, `onOpenChange`, `title`, `scopeLabel`, `scopes`, `scope`/`onScopeChange` (load `items` on change), `items`, `getId`, `getLabel`, `getDescription`, `selected`, `loading`, `loadError`, `emptyText`, `onConfirm(scope, ids)` (Promise; errors stay in the dialog), `confirmLabel` (string or `(count) => string`). **`IGRPAssignmentDialog`**: the same plus `assigned`, `showValidity`, `showReason`; `onConfirm(scope, { ids, validUntil?, reason? })` with only the new ids.
- **`IGRPBrandLockup`**: `appName`, `entity: { name, unit?, emblem? }`, `showWordmark` (brand screens only), `href`. **`IGRPEntitySwitcher`**: `entities: { id, name, shortName?, emblem? }[]`, `currentId`, `onEntityChange`, `collapsed`. In an app, don't render it yourself: pass `entities`, `currentEntityId` and `entityHrefTemplate` (`"/{entity}{path}"`) to `IGRPLayoutSidebar`, and the framework sidebar shows it at the top and opens the same page in the new entity.
- **`IGRPAuthCardLayout`**: `brand`, `controls` (language/theme, in their own bar), `eyebrow`, `title` (h1), `description`, `steps` + `current` («Etapa n de m»), `error` (takes focus), `required`, `footer`, `children`. For public screens without app navigation.
- **`IGRPSignInForm`** (sign-in step 1, an auth card): `onSubmit({ username, password })` resolves `{ ok: true }` | `{ error: "invalid", attemptsLeft? }` | `{ error: "locked", retryAt }`; `forgotPasswordHref` (required, always shown), `usernameLabel`, `defaultUsername`, `brand`, `controls`. The error never names the field; the password clears, the username stays. After `ok` it stays pending while the app navigates. Never block paste or autofill.
- **`IGRPOtpField`** (step 2): `onSubmit(code)` resolves `{ ok: true }` | `{ error: "invalid" }` | `{ error: "expired" }`; `onResend`, `destination` (e.g. a masked email; never asked again), `length` (6), `expiresIn` (600 s), `resendAfter` (60 s), `switchAccountHref` or `onSwitchAccount`; the card props `autoFocusTitle`, `eyebrow`, `steps`, `current` pass through to `IGRPAuthCardLayout` (focus the h1 when the flow reaches the code step). One numeric input; submits only on «Verificar» or Enter. Expiry comes from the server, not a timer.
- **`IGRPMoney`**: an amount in escudos (12.500$50, tabular, read as «escudos»). `cents` (whole number), `size: "md" | "lg"`, `showEuro` (adds the euro value at the fixed rate, for information).

**Domain pieces (wave 6, round 2):**

- **`IGRPAuditLog`**: `events: { id, at, actor: { name, initials? }, action, target?, changes?, reason? }[]`, `variant: "entity" | "page"` (page: a data table with Data, Ação, Utilizador, Entidade, Resultado from `result: "success" | "denied"`, cards on phones), `toolbar` (your filters; you sync them with the URL), `filterSummary` (shows «Período e filtros», closed by default), `onClearFilters`, `onExport`, `loading`, `error`, `onRetry`, `empty`, `hasMore`, `onLoadMore`, `level`. **`IGRPChangeDiff`**: `changes: { field, before?, after? }[]`.
- **`IGRPWorkQueue`**: `label`, `items`, `getId`, `renderItem` (text only: rows are options), `renderDetail(item, { locked })`, `selectedId`, `onSelect(id | null)`, `getAssignee(item) => { name, isMe? } | null`, `onClaim(id)` (Promise; opening an unassigned item claims it), `toolbar`, `loading`, `error`, `empty`. Built on **`IGRPSplitView`** (`list`, `detail`, `showDetail`, `onBack`): side by side from 1024 px.
- **`IGRPCaseFile`**: `header` (entity header props), `sections: { id, label, count?, href?, content }[]`, `history` (column from 1280 px, sheet from 1024 px, last tab below), `historyHref` («Ver na auditoria»). Put **`IGRPCaseFileNotes`** (`notes`, `onAddNote`: read-only, append-only) and **`IGRPCaseFileDocuments`** (`documents: { id, name, type?, size? (bytes), addedBy?, addedAt?, href? }[]`) in the sections.
- **`IGRPReceipt`**: `number`, `title`, `issuer`, `items: { label, value }[]`, `verification: { code, url }`, `issuedAt`, `issuedBy`, `status: "valid" | "void"`, `replacedBy`, `onPrint`; `variant="verification"` with `status: "valid" | "void" | "notFound"` for the public check page. Prints A4 with the number on every page (Chromium). Hide your app chrome when printing. **`IGRPQRCode`**: `value`, `label`, `size`.
- **`IGRPSortableList`**: `label`, `items`, `getId`, `getLabel`, `onReorder(nextItems)` (controlled), `renderItem(item, { handle, actions })`. Native drag on the handle, keyboard (Space, arrows, Esc), and «Mover para cima/baixo» in the row menu for touch. `igrpMoveItem(list, from, to)` is exported.
- **`IGRPTreeView`** additions: per item `count`, `actions: IGRPRowAction[]`, `textValue`; on the tree `onReorder(parentId, orderedChildIds)`, `loading`, `emptyState`. With actions or reorder it is a treegrid (Shift+F10 opens the row menu, Alt+↑/↓ reorders).

**`IGRPStatusBadge`**: an entity state from the platform map: `status: active | inactive | pending | expired | suspended | review | deleted | error | success | warning` (tone and catalog label; dot and text; `pending` and `suspended` warning, `expired`, `deleted` and `error` destructive, `review` info, `inactive` neutral), `gender: "m" | "f"` («Ativo» / «Ativa»), `statusMap` for the app's own states (`{ tone, label }`). An unknown state reads «—». Don't build status chips from `IGRPBadge` by hand.

**`IGRPRowActions`**: the ⋯ menu of a row outside the data table (trees, cards, lists). `itemLabel` (trigger reads «Ações para {itemLabel}»), `actions: { id; label; iconName?; onSelect? | href?; tone?: "destructive"; disabled?; disabledReason?; hidden? }[]`. Destructive actions go last after a separator; a disabled action shows its reason; one visible action becomes a direct button; a touch screen gets a bottom sheet. `triggerVariant="outline"` for the ⋯ beside outlined or primary buttons (`ghost` by default).

**Page templates** (canvas «Templates v3»; each one owns the page states)
- **`IGRPListPage`**: `header` (IGRPPageHeader props), `toolbar` (an `IGRPListToolbar`), `status: loading | error | empty | no-results | ready`, `error` (IGRPInlineError props; loaded rows stay under it), `empty` (IGRPEmptyState props; `kind` follows `status`), `loadingLabel`, `children` (the table).
- **`IGRPDetailPage`**: `back: { href, label }` (required), `entity` (IGRPEntityHeader props; its title is the h1), `tabs: { id, label, href, badge? }[]` + `activeTab` (navigation, `aria-current`), `status: loading | not-found | error | ready`, `notFound`, `error`, `children` (the section panel).
- **`IGRPFormPage`**: `title`, `back`, `formId`, `dirty`, `pending`, `submitLabel`, `pendingLabel`, `onCancel` (after «Sair sem guardar?»), `leaveDescription`, `children` (the form with `IGRPFormSection`s). Renders the sticky `IGRPUnsavedChangesBar` and the leave guard.
- **`IGRPSettingsPage`**: `title`, `sections: { id, label, href }[]`, `current`, `navLabel`, `children` (`IGRPSettingsCard`s). Section links, not tabs.
- **`IGRPDashboardPage`**: `title`, `subtitle`, `status: loading | error | ready`, slots `attention`, `metrics`, `activity`, `shortcuts`.

**Page pieces**
- **`IGRPEntityHeader`**: `title` (h1), `subtitle`, `avatar` (node or `{ src?, name }` → initials), `status` (an `IGRPStatusBadge`), `identifier: { label, value, copyable? }`, `meta: { label, value }[]`, `actions` (primary, always visible), `secondaryActions: IGRPRowAction[]` (buttons from `sm`, in «Mais ações» on phones; destructive ones always in the menu), `editableTitle` (IGRPInlineEdit props).
- **`IGRPInlineEdit`**: `value`, `label` (pencil reads «Editar {label}»), `onSave(value)` (a Promise shows pending; a rejection keeps the field open with the catalog error), `validate`, `as`.
- **`IGRPPageHeader meta`**: a line under the title for a status badge or dates.
- **`IGRPTabs as="nav"`**: items with `href` render as links with `aria-current="page"`; `overflow="menu"` measures the bar and puts what does not fit in «Mais secções» (`maxVisible` is an upper bound; the selected item always stays visible). A clicked link is selected at once and the panel says «A carregar {secção}…» until `value` changes. A number `badge` renders as a badge in both modes.
- **`IGRPFormDialog`** + **`IGRPDialogFormFooter`**: sizes sm 440 · md 560 · lg 720 · xl 960; `dirtyGuard` + `dirty` ask «Sair sem guardar?» before closing; footer `form`, `submitLabel`, `pendingLabel`, `pending` (blocks every close), `submitDisabledReason` (submit stays focusable with the reason), `onCancel`, `onSubmitAndAddAnother`. Full screen on phones; only the body scrolls.
- **`useIGRPLeaveGuard(dirty, { description })`** → `{ dialog, confirmLeave, disarmThen }`: render `dialog` once; in-app links, browser Back (a history entry while dirty) and tab close ask before leaving; `await confirmLeave()` before a programmatic leave; after saving, `disarmThen(() => router.push(…))` in the handler that makes `dirty` false, so the trap's `back()` does not undo the push. Forward is not guarded.
- **`IGRPUnsavedChangesBar`**: sticky bar with «Alterações por guardar», Cancelar and the primary (`submitLabel`, `pendingLabel`, `pending`, `formId` or `onSubmit`).
- **`IGRPFormSection`**: `title` (h2) with the error count («1 erro», «{count} erros»), `description`. Never collapsed.
- **`IGRPSettingsCard`**: `title`, `saveLabel` (named after the card), `onSave`, `dirty`, `pending`, `savedAt` («Guardado {time}»), `readOnlyNote` (who can change); **`IGRPSettingsNav`**: `sections`, `current`.
- **`IGRPResponsivePanel`**: `open`, `onOpenChange`, `title`, `side`, `breakpoint` (inline column above it; Sheet from 640px, bottom Drawer below), `trigger` (id of the opener: gets `aria-controls`/`aria-expanded`, focus returns to it).
- **`IGRPActivityFeed`**: `items: { id, actor, action, at }[]` (first 5, relative time), `href` («Ver auditoria completa»), empty text.

**Dashboard**
- **`IGRPMetricGrid`**: the metric row; the first child takes 2fr, the next three 1fr (stacks below `lg`).
- **`IGRPMetricCard`**: `label`, `href` (makes the label a link), `value` (a number is formatted in the provider locale), `caption`, `emphasis` (40px value, for the first metric), `trend: number[]` (sparkline).
- **`IGRPAttentionCard`**: `title`, `items: { id; iconName?; text; action?: { label; href? | onClick? } }[]`. Renders nothing when `items` is empty.
- **`IGRPShortcutsCard`**: `title`, `items: { id; label; iconName?; href? | onClick? }[]`, as full-width outline buttons.

**Typography**
- **`IGRPHeadline`**: `title` (required), `description`, `variant: h1 … h6` (the rendered tag, default `h3`), `showIcon` + `iconName`. It's always `text-link` (in `IGRPPageHeader` the title is in the foreground colour).
- **`IGRPText`**: `as: p | span | div`, `size`, `weight`, `align`, `truncate`, `maxLines`, `highlight: string[]`. **`spacing` defaults to `"tight"` (`mb-2`)**, so pass `spacing="none"` inside flex layouts. `variant` is deprecated and ignored, so use `className`.
- **`IGRPTextList`**: `type: unordered | ordered | checklist | steps | features | custom`, with items built via `igrpCreateListItem` / `igrpListItems`.

## Overlays

**`IGRPModalDialog`** family:
- Parts: `IGRPModalDialog`, `IGRPModalDialogTrigger`, `IGRPModalDialogContent`, `IGRPModalDialogHeader`, `IGRPModalDialogTitle` (required for a11y), `IGRPModalDialogDescription` (text as children), `IGRPModalDialogFooter`, `IGRPModalDialogClose`.
- `IGRPModalDialogContent` takes `size: sm | md | lg | xl | full` (default `md`; sm 440, md 560, lg 720 px), `showCloseButton` (true) and `contentClassName`.
- `stickyHeader` on the Header and `stickyFooter` on the Footer only work when those are **direct children** of Content.

```tsx
<IGRPModalDialog open={open} onOpenChange={setOpen}>
  <IGRPModalDialogContent size="lg">
    <IGRPModalDialogHeader stickyHeader>
      <IGRPModalDialogTitle>Editar utilizador</IGRPModalDialogTitle>
    </IGRPModalDialogHeader>
    {/* body */}
    <IGRPModalDialogFooter stickyFooter>
      <IGRPButton type="submit" form="user-form">Guardar</IGRPButton>
    </IGRPModalDialogFooter>
  </IGRPModalDialogContent>
</IGRPModalDialog>
```

**`IGRPAlertDialog`**: a confirm dialog. Pass `trigger` (rendered through `AlertDialogTrigger asChild`) to let it open itself, or control it with `open` / `onOpenChange`.
- `title`, `description` (a node), `variant: IGRPColorVariants`, `iconPlacement: "start" | "center"` (`"end"` is deprecated and renders as `"start"`).
- `actionLabel` / `cancelLabel` (i18n defaults), `onAction`, `onCancel`, `showCancel`, `showAction` (default true).
- `onAction` may return a Promise: the dialog stays open with the action button loading (cancel, Escape and overlay disabled) until it settles, closes on resolve and stays open on reject. The rejection is rethrown after the button resets, so it also reaches global error reporting (`unhandledrejection`); report or handle the error inside `onAction` if that is unwanted. While pending, both buttons stay focusable (`aria-disabled`) and ignore clicks.
- `confirmText`: typed confirmation. The action stays `aria-disabled` (focusable) until the user types the code exactly (capitals included, spaces around ignored); the mismatch shows after leaving the field or on confirm; the code has a Copy button. Use it for what cannot be undone.
- `reason: "optional" | "required"`: a reason field for the audit log; required blocks the action until filled. `onAction` receives `{ reason }`.
- The icon follows `variant` unless you pass `iconName`.
- Don't put `onClick` or `className` in `actionProps`; they override the built-in handler and colour.

```tsx
<IGRPAlertDialog trigger={<IGRPButton variant="destructive">Eliminar</IGRPButton>} variant="destructive"
  iconName="Trash2" title="Eliminar registo" description="Esta ação é irreversível." actionLabel="Eliminar"
  onAction={() => deleteRecord(id)} />
```

For row deletes in a table, use the `alert` row action instead (`data-table.md`).

**Re-exports under IGRP names** (same API as the primitive, nothing added): `IGRPCommand*`, `IGRPDropdownMenu*`, `IGRPMenubar*`, `IGRPSidebar*` + `IGRPSidebarProvider` + `useIGRPSidebar`.

**Toasts**: `const { success, error, info, warning, loading, dismiss, igrpToast } = useIGRPToast()`. `igrpToast` takes either `{ type, title, description }` or `{ promise, loading, success, error }`. The promise labels default to the catalog, so pass them only for specific copy. The template already mounts `IGRPToaster`, so don't mount a second one. Give a repeatable error an `id` (`error(msg, { id: "save-client" })`): shown again while visible, it updates a «2×» counter instead of stacking.

## Navigation and process

**`IGRPTabs`**:
- `items: IGRPTabItem[]`, where `IGRPTabItem = { value; label: ReactNode; content; icon?; disabled?; keepMounted?; badge?: ReactNode }`.
- `badge` (e.g. `<IGRPBadge color="info">3</IGRPBadge>`) renders at `badgePlacement` whether or not `showBadge` is set, and wins over the old props when set (`null` hides it). The `badgeContent` / `badgeVariant` / `badgeColor` / `badgeClassName` quartet is deprecated and still needs `showBadge`.
- `variant: default | outline | pills | underline | cards` (default `underline`: 40 px tabs, 600 when selected, a 2 px indicator; `default` is the old segmented look), `fullWidth`, `orientation`, and `value` / `defaultValue` / `onValueChange`.
- `showIcon` defaults to false, so set it to show the item icons.

**`IGRPAccordion`**:
- `items: { title; content; value?; iconName?; showIcon? }[]`.
- `type: "single" | "multiple"`. Single (the default) is collapsible and opens the first item by default. `type="multiple"` keeps several items open, and `defaultValue="all"` opens every item (an array opens just those).
- Controlled single-mode `value` defaults to `item-<title letters lowercased>` (e.g. `"item-dadospessoais"`). Multiple mode takes and reports a `string[]`.
- Per-item header extras: `count` (a pill; `0` renders), `badgeIcon` + `badgeColor` (soft-colour chip before the title, default `primary`), `empty` / `emptyIcon` / `emptyLabel` (an empty state replacing `content`). `count={0}` hides `content` unless `empty={false}`.
- Per-item `action`: a node beside the trigger (to the right of the chevron); clicks do not toggle the item.
- Pass `value` per item when titles can collide ("Passo 1" vs "Passo 2"), since they are cleaned to letters only.

**`IGRPMenuNavigation`**: an **in-page section nav** that scrolls to sections; it is not the app menu.
- `sections: { id; label: ReactNode; icon; disabled?; badge?: ReactNode }[]`, `activeSection`, `onSectionChange`, `title`, `badge` (beside the title; wins over the deprecated `badgeContent` quartet when set, `null` hides it), `isStickyTop` (static below 480 px of height). The active section has a 3 px bar and weight 600.
- Wrap the nav and the sections in `IGRPMenuNavigationProvider`, and register each section with `ref={getSectionRef(id)}` from `useIGRPMenuNavigation()`. Outside the provider scrolling silently does nothing.
- The provider owns the active section: `activeSection` / `defaultSection` / `onSectionChange` on the provider, and the nav reads it unless you pass `activeSection` to the nav. `useIGRPMenuNavigation()` also returns `activeSection` and `setActive(id)`. There is no scroll-spy: set the section yourself (e.g. from an `IntersectionObserver`).

**`IGRPTreeView`**: a navigable tree (departments, folders, hierarchies), with the ARIA tree pattern ported from Astryx's TreeList.
- `items: IGRPTreeViewItem[]`, where `IGRPTreeViewItem = { id; label: ReactNode; icon?; endContent?; children?; disabled? }`. `id` must be unique across the whole tree.
- Name it with `aria-label` or `aria-labelledby`.
- Open items: `expandedIds` + `onExpandedChange(ids)` (controlled) or `defaultExpandedIds`. Selection: `selectedId` + `onSelect(item)` (controlled) or `defaultSelectedId`.
- Keyboard: one Tab stop (the last item reached, else the selected one, else the first); Up/Down move over visible, enabled items; Right opens an item or enters it; Left closes it or goes to its parent; Home/End; Enter or Space selects (and opens or closes an item with children). A click does the same as Enter. There is no type-to-search.
- Each item announces `aria-level`, `aria-posinset`, `aria-setsize`, `aria-expanded` (with children) and `aria-selected`. A disabled item stays visible, is skipped by the arrows and cannot be selected.
- An item's accessible name is its row's text: the label plus any text in `endContent` («Recursos Humanos 12»). Keep `endContent` to counts and badges; a control there is out of reach of the arrows. A selected item inside a closed branch stays hidden until its ancestors are open (`defaultExpandedIds` / `expandedIds`).

**`IGRPStepperProcess`**: a wizard/timeline.
- `steps: { step; stepKey; title; description?; status?: "pending" | "completed"; disabled? }[]`, `currentStep` (required). `aria-current` follows `currentStep`.
- Deprecated per-step `isCompleted` (use `status`) and `isActive` (it meant "selectable": `isActive: false` is `disabled: true`).
- `children`: a node, or `(step) => ReactNode` (a render prop, so the file must be a client file).
- `onStepChange(step, data)`, `isLoading`.

**`IGRPWizard`**: the controlled wizard shell of the canvas, without a form: `steps: { id, title, description?, optional? }[]`, `current` (step id), `onStepChange(id)` (completed steps only), `orientation: "auto" | "vertical" | "horizontal"` (auto: vertical list from `lg`, horizontal from `md`, «Etapa n de m» below `md`), `stepErrors: Record<id, number>`, `footer: { back?: { label?, onClick }, cancel?: { label?, onClick }, next: { label, onClick, pending?, pendingLabel? } }` (a Promise from `next.onClick` shows `pendingLabel`), `title` (h1), `children` (the step content). Focus moves to the step's h2 when `current` changes. The app validates in `next.onClick`. For a wizard bound to `IGRPForm`, use `IGRPMultiStepForm`.

**`IGRPMultiStepForm`**: a form-aware wizard. Use it for a multi-step form; use `IGRPStepperProcess` for a process viewer the caller drives.
- Compound shape, all named exports (no `IGRPMultiStepForm.Header`, which fails in a server component): `IGRPMultiStepForm` > `IGRPMultiStepFormHeader`, `IGRPMultiStepFormSteps`, `IGRPMultiStepFormFooter` > `IGRPMultiStepFormPrevious` / `IGRPMultiStepFormNext` / `IGRPMultiStepFormSubmit`. Wrap it in `IGRPForm`.
- `steps: IGRPWizardStep[]` (`{ key; title; description?; fields: string[]; component; blockingMessage? }`), `initialStep` (1-based; changing it re-applies it), `onStepChange(next, prev)`, `onStepValidation(step)`.
- Controlled: `step` (1-based) + `onStepChange`. Navigation (after validation) only calls `onStepChange`; the wizard moves when you update `step`. `initialStep` is ignored then.
- Validation: a step cannot be left until it validates. The default inside `IGRPForm` is `form.trigger(step.fields)`, then errors on fields outside the step are cleared; outside a form it resolves `true`. `onStepValidation` replaces it.
- `blockingMessage(values)` returns why the step cannot be left, or `null`. It disables Next and the header shows the reason; it needs an `IGRPForm` ancestor (it uses `useWatch`).
- `useIGRPMultiStepForm()`: `steps`, `currentStepIndex` (1-based), `currentStepData`, `isFirstStep`, `isLastStep`, `goToNext`, `goToPrevious`, `goToFirstStep`, `goToStep(n, { force })` (`force` skips validating the steps passed over). `setSteps` is deprecated (internal); pass a new `steps` array instead.
- `IGRPMultiStepFormHeader`: `variant` `"ring"` (default) or `"number"`, `navigable` (off by default; a click calls `goToStep`), `isLoading`. `IGRPMultiStepFormSteps` takes `animate` (default true; CSS, motion-safe only).
- Header and steps: focus moves to the step title (an `h2`; `showTitle` on `IGRPMultiStepFormSteps` makes it visible) when the step changes. A step whose `fields` have errors shows «!» and «n campos por corrigir» (`stepErrors: Record<key, number>` on the header overrides); Next with errors focuses the first invalid field. Below `md` the header becomes «Etapa n de m», the title and «a seguir: …». Completed steps are buttons back even when not `navigable`.
- Previous, Next and Submit are `IGRPButton`s: `children` overrides the pt-PT default label. Previous is hidden on the first step, Next and Submit swap on the last.

## Data and media

- **`IGRPTable<T>`**: a lightweight static table without TanStack. Props: `content: T[]`, `columns: { header; accessorKey: keyof T; render? }[]`, `actions?: (row) => ReactNode`, `isStriped`, `isHeaderSticky`, `showFooter` + `footerContent`, `caption` (accessible table name, visually hidden). Use `IGRPDataTable` once you need sorting, filtering or paging.
- **`IGRPRepetitiveComponent<T>`**: `items`, `keyExtractor` (required), `children: (item) => ReactNode`.
- **`IGRPImage`**: next/image + `ratio: "1/1" | "4/3" | "16/9" | "21/9"` (applies when no width/height is given) + `rounded`.
- **`IGRPImageCropper`**: `src`, `variant: basic | circular | zoom | preview`, `onCrop(blob)` (JPEG), `cropLabel`. Cross-origin images need CORS.
- **`IGRPPdfViewer`**: one `document: { id; title; description; author; date?; fileUrl }`, `displayMode: "modal" | "inline"`, `viewerPreference: "native" | "google" | "auto"` (default native; **`google`/`auto` send `fileUrl` to Google**, so avoid them for private documents), `inlineHeight`, `labelButtonCancel` / `labelButtonNewTab`.
- **`IGRPVideoEmbed`**: `src` (an **embed** URL, not a watch URL) + `title` (both required), `aspectRatio`, `autoplay`, `muted`, `controls`, `loop`, `start`.
- **`IGRPChat`** (**deprecated** in DS v3: do not use in new code; build chat UIs in the app): manages its own transcript. Send through `onSend(messages) => Promise<IGRPChatMessage[]>` (resolve with the reply; a rejection shows the catalog error), or give `apiEndpoint` to POST `{ messages }` and get `{ messages }` back. Also `initialMessages`, `renderMessage(message)` (replaces the bubble content), `onAction(message)` for `type: "button"` messages (they render as a button either way; without `onAction` the click does nothing; a message without `type` is text), `labelDescription`.
- **`IGRPTimestamp`**: a date as text, ported from Astryx's Timestamp. `value` (a `Date`, an ISO string or epoch ms), `format: "auto" | "absolute"` (default `"auto"`: relative up to 24 hours away, such as «há 12 min», then «20/11/2026, 14:18»), `timeZone` (default: the `IGRPI18nProvider` zone, else `Atlantic/Cape_Verde`, so the server and the browser print the same hour). It renders a focusable `<time datetime>`; the full date shows in a tooltip that also opens on focus, and a relative time puts it in the accessible name («há 12 min, sexta-feira, 20 de novembro de 2026 às 14:18»). The server render and the first client render show the absolute text; the relative text follows once the clock is read, and it updates every 15 s. An invalid value renders nothing.
- **`IGRPInfoTip`**: an «i» button next to a label, ported from Astryx's InfoTip. `label` (the label it explains; the button is named «Mais informação sobre {label}»), `content` (short, non-interactive help), `side`, `className`. Hover and focus preview the help; a click, Enter or Space pin it until Escape, a second press, a press outside or focus leaving. Never put something the user needs only in the InfoTip: the format, limits and errors stay in the helper text under the field.
- **`IGRPIcon`**: `iconName` + lucide props (`size` defaults to 16). Icons lazy-load, and an unknown name renders a red alert icon.

`IGRPLink`, `IGRPButtonLink`, `IGRPImage`, `IGRPStatsCard` (image), `IGRPPageHeader` and `IGRPChat` import `next/*`, so they only work in Next.js apps.

## Default copy

Built-in labels come from the `IGRPI18nProvider` catalog (pt by default). Components that show *content* have no default: `IGRPNotification` (`content`) and `IGRPStatusBanner` (`text`, plus `badgeText`, which renders the badge only when set).
