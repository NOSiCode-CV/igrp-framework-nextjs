# @igrp/igrp-framework-react-design-system

## 0.3.0-next.5

### Patch Changes

- 759e5ed: - The data-table pager groups numbers and names the items (`itemNoun`), adds first/last page buttons (`showFirstLast`) and disables itself while a page loads (`pending`, `paginationPending` on `IGRPServerDataTable`).
  - `IGRPOtpField` forwards `autoFocusTitle`, `eyebrow`, `steps` and `current` to its card.
  - `useIGRPLeaveGuard` returns `disarmThen(navigate)`, which navigates only after the trap is gone.
  - `IGRPRowActions` takes `triggerVariant`; the entity header's ⋯ is outlined like the actions beside it.

## 0.3.0-next.4

### Patch Changes

- 51be192: - `IGRPDataTable` pagination takes a `pageIndex`; `getRowLabel` names each selection checkbox.
  - `IGRPCombobox`, `IGRPMultiSelect` and `IGRPFormField` take `disabledReason`; combobox options take `depth`.
  - `IGRPTagInput` adds `commitOnBlur` and `splitOnPaste`; `IGRPAuthCardLayout` adds `autoFocusTitle`.
  - Row actions and the entity header menu keep disabled items focusable and show `disabledReason`.
  - `IGRPInputColor` honours a controlled `value` in a form; a dropzone with `onFilesChange` and no `name` is not bound to the form.
  - `igrpContrastRatio` and `igrpContrastLevel` come from a server-safe module; `useIGRPLeaveGuard` handles a guard armed while another tears down.

## 0.3.0-next.3

### Patch Changes

- c67ddcb: - A drawer moves keyboard focus inside when it opens (vaul defaulted `autoFocus` to false, so Tab walked the page behind it).
  - Below 768 px, `as="nav"` tabs, the copy button, `Toggle size="lg"`, the page back link and the breadcrumb home link keep the 44 px touch target.

## 0.3.0-next.2

### Patch Changes

- 87fe36b: Fecha os 8 achados Crítico/Alto que a auditoria v3 do App Center encontrou em aberto no código:
  
  - `IGRPLabel`: liga-se ao controlo com `htmlFor`; `id` passa a ser o id do `<label>`. `id`/`name` sem `htmlFor` continuam a funcionar como alvo, com aviso de depreciação. Sem alvo, o rótulo já não aponta para um id que nenhum controlo tem. Mostra `children` quando não há `label` (D35#2, D35#3, DS11). Os campos do DS passam `htmlFor`.
  - `IGRPModalDialog`: só o corpo faz scroll; cabeçalho, X e rodapé ficam visíveis. O X fica por cima do cabeçalho fixo, que lhe deixa espaço (D38#1, D38#2).
  - `IGRPInputAddOn`: o input recebe `name` e liga-se ao `IGRPForm` (D34#2).
  - `IGRPStepperProcess`: ocupa a largura do contentor em vez de `90vw` (D10#3).
  - `IGRPStatsCard` (`titleColored`, `valueColored`) e `IGRPAlert` sólido com `bgColored={false}` usam o texto do papel, não `*-foreground` (DS1).

## 0.3.0-next.1

### Patch Changes

- 1c2acb2: `IGRPTabs as="nav"`: the clicked item is forgotten as soon as the route changes. Before, going Back to the page where the click started showed that item as loading again, which pushed apps to remount the tabs with a `key` and lose keyboard focus.
  
  `IGRPUnsavedChangesBar`: «Cancelar» and the primary button sit in one group, and the empty status text takes no width. At 375 px the primary no longer falls alone onto a second line.

## 0.3.0-next.0

### Patch Changes

- - The DS v3 packages are published as `0.3.0-next.*` under the `next` tag. `latest` stays on `0.2.0-beta.*`.
- 29d5624: `IGRPDataTable` and `IGRPServerDataTable` now run on TanStack Table v9. The `@tanstack/react-table` peer range goes from `^8.0.0` to `^9.0.0`, so apps must install `@tanstack/react-table@^9`.
  
  The TanStack types the design system exports (`ColumnDef`, `Row`, `Column`, `FilterFn`, `SortingState`, …) keep their v8 generics: they carry the table's feature set, now exported as `IGRPDataTableFeatures`. Code that imports them from the design system, such as `ColumnDef<Row>[]` or `createIGRPColumnHelper<Row>()`, does not change.
  
  What can break in an app:
  
  - Types imported straight from `@tanstack/react-table`. v9 adds the feature set as a first generic (`ColumnDef<TFeatures, Row>`). Import them from the design system instead.
  - Row types that are not objects or arrays. v9 requires `TData extends Record<string, any> | Array<any>`.
  - A table the app builds itself with `useReactTable`. That is the app's own v8 code; follow the TanStack v9 migration guide (`useTable` with `features`).
  - `RowSelectionState` is now `Record<string, true>`. A controlled selection that stores `false` for unselected rows must drop those keys.
  - `VisibilityState` is renamed `ColumnVisibilityState` in v9. The design system exports both names.
  
  Behaviour is unchanged: sorting, filtering (including `filterFn: "auto"` and the built-in names), faceting, expansion, pagination, selection, virtualization and the mobile cards work as before.
- 9ad1667: New `IGRPSignInForm` and `IGRPOtpField`, the two steps of the canvas board «Iniciar sessão e código de verificação».
  
  - `IGRPSignInForm`: username (`autocomplete="username"`) and password (`autocomplete="current-password"`), with «Mostrar» as a separate button beside the password (`aria-pressed`, `aria-controls`). `onSubmit` resolves to `{ ok: true }`, `{ error: "invalid", attemptsLeft? }` or `{ error: "locked", retryAt }`. The error shows in the card, receives focus and never names a field. On a wrong attempt the username stays and the password is cleared. While locked, «Entrar» stays `aria-disabled` until `retryAt`. `defaultUsername` prefills the username when the person comes back from the code step.
  - `IGRPOtpField`: one numeric input on top of `IGRPCodeField`, never one box per digit. It submits only on «Verificar» or Enter. `onSubmit` resolves to `{ ok: true }`, `{ error: "invalid" }` or `{ error: "expired" }`. A wrong code shows its error under the field and selects the code. An expired code shows its error in the card, and «Enviar novo código» becomes the main button. After a resend, «Enviámos um novo código para …» is announced and the countdown starts again. «Entrar com outra conta» takes `switchAccountHref` or `onSwitchAccount`.
  - `IGRPCodeField`: «Reenviar código» now takes the full width below 768 px (it was below 640 px).
  - New catalog groups `signIn` and `otp` (pt-PT, en, fr).
- 16cc76e: Add screen density. Set `data-density="compact"` or `"comfortable"` on a screen container to resize its controls (32 / 36 / 44 px), menu and navigation items, icon buttons, table headers and rows, combobox options and the gap between form fields. Without the attribute the density is normal, which keeps today's sizes. Below 768 px the density is always comfortable. `tokens.css` exposes the values as `--control-h`, `--control-px`, `--icon-btn`, `--item-h`, `--th-h`, `--row-h`, `--option-h` and `--field-gap`.
- 38085f4: Below 480 px of height, sticky parts become static, as the Reflow Rule asks: the environment banner, the page header and footer (`isSticky`), `IGRPUnsavedChangesBar`, the sticky dialog header and footer (`stickyHeader`, `stickyFooter`), the `IGRPTable` header (`isHeaderSticky`) and `IGRPMenuNavigation` (`isStickyTop`).
- 335f11c: Low-severity fixes from the canvas review:
  
  - Tooltips open after 300 ms (`IGRPTooltip`, `IGRPTooltipProvider`, `IGRPCopyTo`, data-table row actions and truncated cells). They are at most 240 px wide, with 13 px text, line height 1.4, 6 × 10 px padding and a 6 px radius. New tokens `--tooltip` and `--tooltip-foreground`: #0F2236 / #EEF3F8 in light, #E8EDF7 / #0C2240 in dark.
  - Field labels are 13 px, weight 500. A disabled label uses `--muted-foreground` instead of 50 % opacity (also `FieldLabel` and `FieldTitle`). Switch and checkbox labels stay at 14 px.
  - `IGRPMoney`: the `showEuros` prop is now `showEuro`.
  - `IGRPSwitch`: the save error says «Não foi possível guardar. Tente de novo.».
- 7c426ca: Fields, focus and forms follow the canvas boards «Campo», «Foco» and «Formulário».
  
  - New token `--focus-ring-destructive` (`outline-focus-ring-destructive`), the focus ring of an invalid control. `Input`, `Textarea`, `Checkbox`, `Switch`, `SelectTrigger`, `NativeSelect`, `RadioGroupItem`, the rich-text editor and `IGRPInputAddOn` use it. `InputGroup` turns its border and ring destructive when a child is invalid.
  - `IGRPInputAddOn`: the wrapper has the `--input` edge and the 6 px control radius, and turns red on error.
  - Hover: `Input`, `Textarea`, `SelectTrigger`, `NativeSelect` and `InputGroup` take the `--foreground` border, except when disabled or invalid.
  - Disabled: `SelectTrigger` and `RadioGroupItem` use the muted fill and the `--border` edge instead of 50 % opacity. `Input` and `Textarea` take the `--border` edge. The `Label` turns muted inside any element with `data-disabled="true"`, and the Horizon fields set it on their `Field` or `FormItem`.
  - The label stays in the foreground colour on error. `Field` and `FormLabel` no longer paint it red.
  - Help and error text are 13 px with line height 1.4. The Horizon fields no longer shrink the error to `text-xs`.
  - 6 px between label, control and help in `Field`, `FormItem` and `IGRPFormField`.
  - Help ids are `{id}-description` (they were `{id}-helper`). Update any test or selector that reads the old id.
  - A disabled field without `disabledReason` shows neither help nor error. `IGRPFieldDescription` takes `disabled`.
  - Below 768 px, `SelectTrigger`, `NativeSelect`, `CommandInput` and `IGRPInputText` use 16 px text, so iOS does not zoom.
  - `Menubar` has no shadow.
  - `IGRPPageFooter` (sticky) and `IGRPUnsavedChangesBar` write their height to `--action-bar-h` and add it to `scroll-padding-bottom` while mounted. Their bottom padding includes the safe area.
  - `IGRPForm`: the global error is an `IGRPAlert` (destructive, id `{formId}-error`) that describes the `<form>` while it shows. A «* obrigatório» legend shows before the fields when any field is required. Each link of the error summary reads «{label}: {message}» and points at the control's id.
  - `IGRPFormList`: after a removal, focus goes to the previous row's remove button, else to «Adicionar». The confirmation reads «Remover {label}?» with «Pode voltar a adicioná-lo antes de guardar.», and the announcement is «{label} removido.».
  - Submit buttons of `IGRPUnsavedChangesBar`, `IGRPDialogFormFooter` and `IGRPMultiStepFormSubmit` say «A guardar…» while pending, unless a label is given.
  - Catalog (pt-PT, en, fr): new `form.errorSummaryItem`, `form.saving` and `formList.removeDialogDescription`; new values for `formList.removeDialogTitle` and `formList.removed`.
- 409ac58: Highlighted items, motion, layers and grid from the canvas boards «Item atual e realçado», «Durações, elevação e camadas», «Tooltip» and «Forma, ícones e grelha»:
  
  - Menu, select and command items: the highlighted item (keyboard or mouse) has a 2 px `--active-bar` bar, the `--accent` tint and weight 500. A destructive item uses `--destructive` for the bar and a 10 % tint in both themes. A checked item shows only its ✓ and weight 500, without bar or fill.
  - `IGRPMenuNavigation`: the active section has a 3 px bar, weight 600 and `--foreground` text, like the app navigation.
  - New tokens: `--duration-fast` (150 ms), `--duration-normal` (200 ms), `--duration-slow` (300 ms), `--ease-standard`, `--ease-move`, and the layers `--z-sticky` (10), `--z-banner` (20), `--z-overlay` (40), `--z-popover` (50) and `--z-toast` (60). Popovers, menus and tooltips animate in 200 ms; dialogs and sheets in 300 ms. Banners now sit below dialogs; toasts above everything.
  - With `prefers-reduced-motion`, overlays only fade: the enter and exit transforms of `tw-animate-css` are neutralised.
  - Shadows use only `--shadow-raised` and `--shadow-overlay`. Cards no longer get a shadow on hover; controls and calendars have none.
  - Tooltip: `--shadow-raised`, 16 px collision padding, and `IGRPTooltip` sits 8 px from its trigger.
  - Toasts sit 16 px above the fixed action bar (`--action-bar-h`).
  - Sidebar: 240 px wide, 64 px collapsed, 20 px icons, and a drawer below 1024 px. `useIsMobile` takes an optional breakpoint (768 by default). The item action button is 24 px, with a 32 px hit area (44 px below 768 px).
  - Dialogs: `DialogContent` and `AlertDialogContent` are 440 px wide; `IGRPModalDialogContent` sizes `sm`, `md` and `lg` are 440, 560 and 720 px.
  - next-ui: the header sits on `--z-sticky`, writes its height to `--header-h` and adds it to `scroll-padding-top`. The inset content area follows the 1024 px sidebar breakpoint.
- c50b9bd: Basic components follow the canvas boards «Botão», «Badge e tag», «Alerta e banner», «Tooltip», «Densidade», «Marca e lockup» and «Horizonte».
  
  - `IGRPButton`: `disabled` always means `aria-disabled`. The button keeps focus and ignores clicks and implicit form submits; a popup trigger with no `disabledReason` keeps native `disabled`. `disabledReason` opens in a tooltip after 300 ms or on focus, and below 768 px shows as text under the button. Its native `title` is gone. Loading keeps the button width. An icon-only button shows its `aria-label` in a tooltip, unless an `IGRPTooltip` already wraps it. The spinner is 14 px beside a label.
  - `Button`: the text sizes use `min-height`, so the label is never cut (WCAG 1.4.12). `outline` rests on a transparent fill. `ghost` has no dark hover override. `link` is weight 500 with 4 px padding.
  - `--destructive-foreground` is #FFFFFF in both themes.
  - New tokens: `--radius-pill` (`rounded-pill`), and `--banner-env` / `--banner-env-foreground` (#0F2236 / #EEF3F8 in both themes).
  - `IGRPBadge` wraps instead of cutting, at weight 500. `IGRPStatusBadge` adds `suspended` («Suspenso» / «Suspensa», warning) and `review` («Em análise», info). `IGRPTag` is 13 px, radius 6, with no border.
  - `IGRPAlert` has a new default `variant="tint"`: an 8 % tone tint, a 35 % border, and only the icon in the tone. It also adds the `title` and `action` props. The action stacks below 768 px. `solid`, `soft` and `outline` work as before.
  - `IGRPBanner`: the environment banner is Basalto in both themes, with `role="note"`. The maintenance banner has a 20 px warning icon and a new `title` prop. The close button reads «Fechar» and is 44 px below 768 px.
  - Tables: cell text wraps at every width, numbers stay on one line, the truncated-cell tooltip shows two lines, and a date with the time reads «10/11/2026, 10h42».
  - Brand lockup: a 3 px horizon line and a 15 px bold app name. The entity monogram without an emblem is dashed, not filled with the accent. The empty states `first-time` and `no-data` show the horizon motif in a dashed card frame (`role="status"`).
  - `IGRPPageHeader` sits on a `--border` line with a 2 × 64 px `--active-bar` stroke, and the title is 24 px. `IGRPTabs` default to `underline`: 40 px tabs, weight 500, 600 when selected, and the indicator inset 8 px.
  - Pagination: the current page is weight 600. MultiSelect and Combobox chips: 14 px ghost X, 8 px gaps, the label wraps.
  - `formatToHex` is exported.
  - next-ui: the page content is 16 px from the edge below 768 px and 24 px above, up to 1280 px wide. New `igrpCheckEntityAccent(theme, name, value)` checks an entity accent against the rule of the «Acento por entidade» board.
- ff78aaf: Decisions of 01/12/2026 on the conflicts between the canvas boards and DESIGN.md.
  
  - `IGRPStatusBadge`: `pending` is warning and `expired` is destructive.
  - Soft badges use a 10 % tint on the card (was 14 %).
  - The tooltip is Basalto #0F2236 with #EEF3F8 text in both themes.
  - An invalid `Button` rings with `--focus-ring-destructive`.
  - The page header, page footer, unsaved-changes bar and data-table header use `--z-sticky`; the page footer uses `--shadow-raised`, the cookie banner `--shadow-overlay`, and banner motion the duration tokens.
  - The collapsed sidebar centres its 32 px menu button in the 64 px rail.
- 4bad854: Fields: the rest of the "Campo" board, and fixes to the fixed action bars.
  
  - A disabled field without `disabledReason` now shows neither its help nor its error in every Horizon field, inside a form too: combobox, multi-select, tag input, colour, file (both variants), the date pickers (single, multiple, range, input-single), date field, date and time, number, escudos, identifier, phone, select, checkbox, switch, radio group, input with add-on, lookup and rich-text editor. `aria-describedby` no longer points at the hidden text.
  - `IGRPFormField` accepts `disabled` (also sets `data-disabled` on the form item) and `labelClassName`.
  - The help text of `IGRPInputColor` and of the multiple and range date pickers is 13 px with 1.4 line height, like every other field.
  - `IGRPSwitch`: a failed `onSave` is said in the row's `role="status"` (polite) instead of an alert, and is still the switch's description. The row label has weight 400, with and without a form.
  - `IGRPCurrencyField` gets `showEuro`: under a valid amount it shows "≈ 113,37 € ao câmbio fixo de 110,265." in place of the helper text (new key `currencyField.euros`, in pt, en and fr). It uses the same conversion as `IGRPMoney`.
  - `--action-bar-h`: with two fixed bars mounted it holds the taller one and is cleared only when the last one unmounts. Below 480 px of height, where the bars are static, it is 0, so scrolling and toasts no longer reserve the bar's height.
- 15a2a1b: Leftovers of the canvas boards «Botão», «Tooltip», «Horizonte» and «Acento por entidade».
  
  - `IGRPButton`: with the `disabledReason` tooltip open, the reason is now read once. The reason text under the button leaves `aria-describedby` while the tooltip, which carries the same text, is open.
  - `IGRPButton`: a popup trigger (menu, select) with `disabledReason` no longer opens. Pointer down and the Enter, Space and arrow keys are cancelled, as the click already was.
  - `IGRPPageHeader`: the 2 × 64 px horizon stroke now starts under the title, also with a back button.
  - Tooltips wait 300 ms everywhere: the collapsed sidebar's tooltips (`SidebarMenuButton`), and the hover preview of `IGRPInfoTip`. A click on the InfoTip still pins it at once, and focus still opens it at once.
  - next-ui: `IGRPNestedProviders` no longer sets the app-wide tooltip delay to 0, so every `IGRPTooltip` in an app opens after 300 ms.
  - next-ui: the sidebar wrapper in `IGRPRootProvidersFull` sits on `--z-sticky` instead of `z-45`, so a dialog's overlay now covers the sidebar.
  - next-ui, **behaviour change for Application Center brands**: `igrpBrandingToCss` (and so `IGRPBrandingStyle`) emits only the entity accent: `--primary` in light, `--primary` and `--link` in dark. Each value must pass `igrpCheckEntityAccent` (4.5:1 contrast). Every other Token in a Brand, and any accent that fails the check, has no effect any more. The stored Brand is not changed: `igrpParseBranding` still returns every Token, so the data stays as it was. `IGRP_BRANDING_CORE_TOKENS`, the editor catalog, now lists only `--primary` and `--link` (dark only).
- a9cc1b3: - `IGRPIdentifierField` with `documentType="cni"` keeps the sex letter M/F of the CNI number (DL 19/2014, art. 15.º) instead of dropping it, so a real CNI can be searched.
  - The maintenance `IGRPBanner` is no longer a live region (`role="status"` removed): it is on the page from the start.
  - A disabled `IGRPForm` hides the help and error of every field in it, like a disabled field does.
- 9f2009b: Small fixes to match the DS v3 canvas.
  
  - `IGRPInputFile` (dropzone): file rows use the `--border` border; a rejected image shows an image icon; «Carregado» is a success badge with a dot; an upload failure says where it stopped, «Falhou a {percent} %. O ficheiro continua aqui.» (new key `fileUpload.failedAt`).
  - `IGRPInputPhone`: the country list is 300 px wide, never wider than the screen.
  - `Button` `link` variant: the underline is 2 px on hover and when pressed.
- b07080c: New `IGRPAddressField`: an address in Cabo Verde, chosen by island, municipality and parish, in that order. The app passes the lists as `territory` (islands, each with its municipalities, each with its parishes).
  
  - Each level stays focusable but `aria-disabled` until the one before is chosen, and says why under it ("Escolha primeiro a ilha.").
  - A level with a single option chooses it on its own and says so ("É o único concelho de Boa Vista, já escolhido.").
  - Changing a level clears the levels below it.
  - "A morada é fora de Cabo Verde" switches to country, city and a free address.
  - With `readOnly`, the address shows as text, from the closest level to the most general ("Nossa Senhora da Graça, Praia, Santiago").
  
  The value is an `IGRPAddress`: `{ abroad: false, island, municipality, parish }` with the codes, or `{ abroad: true, country, city, address }`. The field binds to `IGRPForm` by `name`, or takes `value`/`defaultValue`/`onValueChange` outside a form. The `IGRPAddress` and `IGRPTerritory*` types are exported.
- 8e32137: Touch targets: below 768 px every button, field and trigger is 44 px (the comfortable density of the canvas), whatever the screen uses on desktop.
  
  - `Button` (all sizes; icon sizes become 44 × 44), `Input`, `InputGroup`, `NativeSelect`, `SelectTrigger` and `Toggle` are 44 px below `md`. A `variant="link"` button stays inline text.
  - Buttons inside an `InputGroupAddon` (also `IGRPButton`s placed there, as in `IGRPInputSearch` and `IGRPLookupField`) drop to 32 px inside the 44 px field.
  - The `IGRPInputColor` swatch and the `IGRPTagInput` box are 44 px below `md`; the `IGRPDataTable` pagination row wraps on narrow screens.
  - Desktop sizes do not change.
- 4e5e8e2: New `IGRPAssignmentList`, a list to assign profiles, applications or permissions. It has two modes.
  
  `mode="batch"` is for access: each row has a checkbox, and nothing is saved until Save.
  - A `role="status"` line counts the changes waiting ("2 alterações por guardar"). Unchecking a box back to its saved state is no change.
  - An optional reason field says that it goes into the audit log.
  - With no changes, Save stays focusable with `aria-disabled` and says why ("Não há alterações para guardar.").
  - `onSave(changes, reason)` gets `{ id, assigned }[]`. When it resolves, a toast sums up the changes ("1 ativada, 1 desativada"). When it rejects, the changes stay and the list shows "Não foi possível guardar. Tente novamente."
  
  `mode="immediate"` is for preferences with no effect on access: each row is an `IGRPSwitch` that saves on change through `onToggle(id, assigned)`. A row is `aria-busy` with "A guardar…" while it saves, and reverts with the error on the row when saving fails.
  
  Both modes have a search, accent-insensitive by name, and a count of what is on ("2 de 4 ativas"). The count stays hidden while `loading`, which shows "A carregar…". The list has distinct empty states for nothing to assign and for a search with no results. Long names wrap, and each row is at least 44px tall. The `IGRPAssignmentItem` and `IGRPAssignmentChange` types are exported.
- fc58da8: Buttons, fields and choice controls follow the canvas «Identidades v3».
  
  - `Button`: radius 6px (`rounded-control`) at every size. The default size has 14px side padding and an 8px gap between icon and text, with or without an icon.
  - `Button` `outline` variant: card background and `--input` edge in both themes, no shadow.
  - `Input`, `InputGroup`, `Textarea`, `SelectTrigger`, `NativeSelect` and `InputOTP`: radius 6px, card background in both themes, no shadow. `SelectTrigger` and `NativeSelect` have 12px side padding. An `InputGroup` leading addon sits 12px in, 8px from the text.
  - An invalid `InputGroup`, `SelectTrigger`, `NativeSelect`, `InputOTP` or `RadioGroupItem` shows only the destructive edge, with no 3px halo, like `Input` already did.
  - `Checkbox` and `RadioGroupItem`: card background when unchecked. The check and minus marks are drawn with a 3px stroke.
  - `IGRPLink` and the `Button` `link` variant draw the focus ring with a 3px radius.
  - `IGRPInputText`, `IGRPInputTextarea` and `IGRPInputTime` no longer paint the page colour over the field. The `IGRPInputText` icon is muted.
- 2395c89: Fixes from the DS v3 final review.
  
  - `IGRPCurrencyField`: Enter in the field submits the amount just typed. Before, the amount reached the form only when the field was left, so Enter submitted the previous one. When the text is not an amount, Enter shows the error and does not submit.
  - `IGRPAssignmentList` in `batch` mode: a box changed while Save is running stays waiting for the next Save. Before, a successful save discarded it.
  - `IGRPAssignmentList` in `immediate` mode: a switch hidden by the search and shown again keeps its saved state. Before, it went back to the value it was loaded with, while the count showed the saved one.
- b75fc6b: More fixes from the DS v3 final review.
  
  - `IGRPDateField`: Enter after an unfinished edit no longer submits the previous date; it shows why the text is not a date. A year before 1000 is refused ("Indique o ano com 4 algarismos, p. ex. 2026.", new i18n key `dateField.year`); `01/01/0026` was read as 1926.
  - `IGRPDateField`, `IGRPPhoneField` and `IGRPIdentifierField` drop the text typed, their own error and the last search result when the value is set from outside: `reset()`, `setValue()`, a new `resetKey` or a new controlled `value`.
  - `IGRPAddressField` in a form: the error describes every control and marks it `aria-invalid`, and the error summary's link moves focus to the island (or the country, abroad).
  - `IGRPInputPhone`: pasting into a field disabled with a reason no longer changes its value.
  - Sidebar group labels (`SidebarGroupLabel`, and the next-ui menu sections and search results) use the full `--sidebar-foreground` instead of 70 % of it, which was 3.34:1 on the light sidebar.
  - next-ui: the skip link, the breadcrumbs and the command-search button use the design system's focus ring (`focus-ring`) instead of a ring of their own from `--ring`.
  - Branding: the editor offers `--active-bar` (the active item's bar) instead of `--sidebar-ring`, which no longer changes anything. There are still 50 tokens. A brand that already sets `--sidebar-ring` keeps the value, without effect.
  - Template migration `114-outline-focus-ring`: the base layer of `src/styles/globals.css` uses `outline-focus-ring/50` instead of `outline-ring/50`. Same colour; it prepares the removal of the `--ring` alias.
- f18d5b3: Fixes from the code review of DS v3 against its tickets and the canvas.
  
  - `IGRPCurrencyField` inside `IGRPForm`: leaving the field with a text that is not an amount (or above the new `max`) no longer submits the previous amount. New props `readOnly` and `max` (in centavos); the field shows the unit «CVE».
  - The error step of `IGRPWizard` and `IGRPMultiStepFormHeader` uses `bg-destructive-solid`: white text on the dark `--destructive` was near 2:1.
  - `SidebarMenuButton` and `SidebarMenuSubButton` no longer set `aria-current="page"` from `isActive`: the link inside carries it, so a folder with an active child is no longer announced as the current page. `SidebarRail` uses the standard focus ring.
  - Tokens: the dark `--destructive` is `#FF9787` (was `#FF9585`) and `--indigo` changes in both themes, so status text on its tint reaches 4.5:1 over a selected row. New `--primary-active` for the pressed primary button.
  - Counts in messages are grouped by thousands («1.250») in the bulk bar, `IGRPAssignmentList`, `IGRPFacetFilter`, `IGRPListToolbar` and the scoped picker. `igrpFormatMessage` takes an optional `locale` for that.
  - `IGRPAssignmentList`: a failed save is announced (`role="alert"`), and in batch mode the whole row toggles the checkbox.
  - `NativeSelect`: disabled and `aria-disabled` look muted, without opacity (a blocked `IGRPAddressField` level now looks blocked).
  - `IGRPTreeView` with actions renders the `treegrid` on a `<div>`; `IGRPEntitySwitcher`'s name starts with the visible entity name; the `IGRPInputColor` sample no longer counts as page text.
  - `Switch`: 36×20 with a 14 px thumb, a muted track with an `--input` border when off, muted when disabled (no opacity), border-only error.
  - `Button`: `sm` padding 12 px; `lg` 44 px tall, 20 px padding, 16 px text; the outline variant loses its border when disabled. `IGRPButton` `loading` keeps its colour and sets `aria-busy`; new `disabledReason` (with `disabled`) keeps the button focusable and explains the block.
  - Date, number and phone fields sit on `--card`; `readOnly` has its own look (`IGRPDateField` gains `readOnly`). `IGRPPhoneField` country selector: radius 6, no shadow, border-only error, new `priorityCountries` (CV, PT, US, FR, NL, SN first).
  - `IGRPInputFile`: rejected files get catalog messages («Tem 12 MB; o máximo é 5 MB.»), drag uses `--control-checked-border`, disabled is muted, errors draw a solid destructive border, «Carregado» is announced, phones show only the «Escolher ficheiro» button, and a form is not submitted while files are uploading. The progress bar is named «Progresso do envio de {nome}» again.
  - Data table: the row actions ⋯ is a 32 px target (44 px below 768 px) with the focus ring; the virtualised table's sticky header pads the scroll box so a focused row is never hidden, and is static below 480 px of height; an unselected row no longer gets `data-state="false"`.
  - `IGRPInfoTip` button is 24 px (44 px target below 768 px). `IGRPTimestamp` writes the time as «10h42» in Portuguese.
- c060cba: Fixes from the DS v3 review.
  
  - `disabledReason` is now accepted only by the text fields that show it: `IGRPInputText`, `IGRPTextarea`, `IGRPInputPassword`, `IGRPInputUrl`, `IGRPInputNumber`, `IGRPInputTime`, `IGRPInputPhone` and `IGRPInputSearch`. It is no longer on `IGRPInputProps`. Before, `IGRPSelect`, `IGRPCheckbox`, `IGRPSwitch` and the other fields accepted it and ignored it. The new `IGRPDisabledReasonProps` type holds the prop.
  - A field disabled with a reason is left out of the form data, like a disabled field, and Enter in it no longer submits the form.
  - In dark, the border of an invalid field is solid `--destructive`. At 50 % it fell under 3:1 against the card. This covers button, checkbox, native select, radio group, select, switch, textarea, the phone country selector and the radio option cards.
  - `IGRPInputUrl`: with the protocol selector focused, the focus ring is drawn on the whole field. Before, a second ring was drawn on the selector, inside the field.
  - `IGRPCopyTo`'s "copied" icon and the next-ui loading spinner use `--link`. `--primary` is 1.9:1 on the dark page.
  - Branding: the editor's core tokens no longer offer `--ring`, which is now an alias of `--focus-ring` and the focus ring does not follow the brand. They offer `--destructive-solid` instead, the fill of the destructive button, since `--destructive` no longer colours it. There are still 50 tokens. A brand that already sets `--ring` keeps the value, but it has no effect on the design system.
- dbc363b: New `IGRPDateField`: a date typed by hand as dd/mm/aaaa, with the slashes added as you type. The calendar is a help behind a button named "Escolher data, {date in full}", with weeks starting on Monday; picking a day writes it and returns focus to the field. Under the field, the date in full ("terça-feira, 10 de novembro de 2026") confirms what was typed.
  
  When the field is left, an impossible date says why ("Novembro tem 30 dias.", "O mês vai de 1 a 12.", "Escreva a data como dd/mm/aaaa."), and so does a date outside `min` and `max` ("Indique uma data a partir de 01/01/2026."). After that first error the field re-checks on every change.
  
  The value is ISO 8601 (`2026-11-10`), or `null` when empty or not a valid date. It binds to `IGRPForm` by `name`, and takes `value`/`defaultValue`/`onValueChange` outside a form, plus `helperText`, `error`, `required`, and `disabled` with `disabledReason`. `IGRPDatePicker` and `IGRPDatePickerInputSingle` are unchanged.
- e867264: `IGRPDatePickerRange`: `defaultMonth` works again when no range is selected. The picker passed `value?.from` in its place, so the calendar opened on today's month and ignored the prop.
- 17bd9c8: Open DS v3 design decisions, settled on 30/11/2026, and the pending canvas items.
  
  - `Button` default size: horizontal padding 16 px (`px-4`, was 14 px).
  - `IGRPDataTable` header cell: 40 px high with 14 px padding (was 38/12); still 13 px/600 in `--muted-foreground`.
  - Active navigation item: the left bar is 3 px (was 2 px), on top-level items and on the submenu rail; weight stays 600. The selected table row keeps its 2 px bar.
  - `Button` pressed state: outline and ghost use the new token `--muted-active` (`--muted` 70 % + `--input`); destructive keeps the hover fill; link keeps the hover underline.
  - `IGRPInputFile`: rejected files are rows of the list, with the catalog message and a remove button; the X of a row that is uploading is «Cancelar envio de {nome}» (new key `inputFile.cancelUpload`) and aborts it; an upload failure is announced with `role="alert"`; the drop zone hover uses the `--foreground` border. `rejectedAlertTitle` is deprecated and no longer shown.
- 2383535: DS v3 decisions of 22/11/2026.
  
  - Font weights go from 400 to 800 (800 only in the main heading). Template migration `113-fonts-atkinson-hyperlegible` now also loads 800. `IGRPText` `weight="light"` is deprecated and renders at 400; the add-on select's group label is no longer 300.
  - Checkbox (checked and partial), radio and switch are selected in the new `--control-checked` colour instead of `--primary`: Atlântico in light and Névoa in dark, whatever the entity accent. The check mark, the radio dot and the switch thumb use the new `--control-checked-foreground` (white in light, `#040F20` in dark). In dark, a checked control is now light instead of Atlântico, and the checked radio's edge goes from about 1.9:1 to 3:1 or more.
  - Links are underlined in dark: `IGRPLink` (default `underline="hover"`) and the `link` button variant. New token `--link-underline` (`none` in light, `underline` in dark) and utility `link-underline`.
- 7d3be92: Dependency updates: the `@tiptap/*` packages to 3.35.1, `@tanstack/react-virtual` to 3.14.28 and `react-resizable-panels` to 4.27.0. The peer ranges stay the same.
- 5893bff: Canvas deviations fixed.
  
  - `IGRPAuditLog variant="page"` is now a data table (Data, Ação, Utilizador, Entidade, Resultado), cards below 640 px, «Ver alterações» in a dialog, `filterSummary` with a «Período e filtros» toggle (closed by default) and `onClearFilters`. New event field `result: "success" | "denied"`.
  - `IGRPCaseFile`: history as a 360 px column from 1280 px, a «Histórico» sheet from 1024 to 1280 px, and the last tab below 1024 px; `historyHref` shows «Ver na auditoria».
  - `IGRPDataTable`: `meta.mobileTitle` picks the card title column (default: the first column).
- bb9f2cd: `IGRPInputFile` with `variant="dropzone"`:
  - While a file is dragged over it, the zone gives three signals: a continuous border, the selection tint (`--accent`) and "Largue para enviar". The default `inputFile.dragActive` text changes from "Solte os ficheiros aqui" to "Largue para enviar".
  - Each file shows a thumbnail (images; other files show a document icon), its type and its size ("PDF · 1 MB").
  - New `upload` prop: a function that sends one file, `(file, { onProgress, signal, offset }) => Promise<void>`. With it, each file starts sending as soon as it is picked and shows its progress with the time left ("64 % · faltam 12 s"), also as the bar's `aria-valuetext`. A failed file says "O envio falhou. Tente novamente." and offers "Tentar novamente" without picking it again; one failure never stops the others. Removing a file aborts its `signal`. The function type is exported as `IGRPFileUpload`.
  - New `resumable` prop, for services that take chunked uploads: a failed file offers "Retomar" instead, and `upload` is called again with `offset` set to the bytes already sent.
  
  The `Progress` primitive now passes `value` to Radix, so it has `aria-valuenow` and takes `getValueLabel` for `aria-valuetext`; it used to read as indeterminate.
  
  The dropzone's hidden `<input type="file">` now sits next to the zone instead of inside it, so no control is nested in its `role="button"`. Clicking the zone still opens the file dialog. The zone's accessible name also includes the visible hint with the accepted types and the maximum size.
- 106b9c9: Numbers in Portuguese are written with a dot between thousands, also with four digits (1.284; 1.234.567,5). This covers every number the package formats: `IGRPInputNumber` with `formatOptions`, the amount cells of `IGRPDataTable`, chart values and tooltips, and file sizes. Other languages keep their own format. While a formatted `IGRPInputNumber` has focus, it shows the number with the locale's decimal mark (`12,55` instead of `12.55`); a lone dot that is not followed by three digits is still read as the decimal mark.
  
  New `IGRPMoney` shows an amount in escudos as it is written in Cabo Verde: `cents={1250050}` shows 12.500$50, on one line, with tabular figures and negatives after a minus sign. A screen reader hears "12.500,50 escudos", not the cifrão. `size="lg"` is a large figure, 32px and 24px below 768px. `showEuro` adds the value in euros at the fixed rate, for information.
  
  New `IGRPCurrencyField` is a field for an amount in escudos. It is typed as a number (12500,50), shows 12.500$50 once left, and its value is a whole number of centavos (`null` when empty). Its accessible name ends in "em escudos". It binds to `IGRPForm` by `name`, and takes `helperText`, `error`, `required`, and `disabled` with `disabledReason`.
  
  `IGRPDataTable` amount cells with `currency="CVE"` render through `IGRPMoney`.
- f0e33db: The app shell and page header follow the canvas «Identidades v3».
  
  - Sidebar (`@igrp/igrp-framework-react-design-system`):
    - padding 14px 10px, with 12px between the header and each group (8px sides when collapsed to icons);
    - `SidebarMenuButton` default size is 36px tall, padding 0 10px, 10px gap, 18px icons, weight 600 when active; items are 2px apart;
    - `SidebarMenuBadge` is a round pill on muted, 12px/600 in the foreground colour.
  - `IGRPPageHeader`: the title is 22px in the foreground colour (was `text-link`), letter-spacing -0.01em; the description is muted, 2px below; actions align to the bottom of the title block.
  - `@igrp/framework-next-ui`:
    - the header bar is a 52px row with 20px side padding, on the card colour, with muted text and icon buttons;
    - the breadcrumb is 14px; the first crumb shows its label as text instead of a house icon, and the current page is weight 500. The pt-PT label is now «Início» and the fr label «Accueil»;
    - the active menu item is weight 600 with a full-height bar;
    - `<main>` has 20px 24px 24px padding and lays its children out as a column with a 16px gap;
    - the header avatar is 30px with 12px/600 initials in the foreground colour and no shadow;
    - the sidebar's app header is 32px tall with a 20px picture and the app name in bold. The app description line is gone.
- cc6eb6f: `IGRPForm` now validates a field when it loses focus, and on every change once that field has an error, so nothing turns red while someone types for the first time and the error goes away as soon as the value is right. The default `validationMode` changes from `onSubmit` to `onTouched`; pass `validationMode="onSubmit"` to keep the old behaviour. `reValidationMode` now really defaults to `onChange`: before, leaving it out switched re-validation off.
  
  When a submit fails validation, a summary at the top of the form takes focus. It says how many fields to fix ("Corrija 2 campos para continuar") and links each error message to its field; a link moves focus to the field and scrolls it to the middle of the screen. The count follows the corrections and the summary closes when every field is right. The form no longer moves focus to the first invalid field itself. The titles come from `form.errorSummaryOne` and `form.errorSummaryOther`.
  
  `IGRPFormField` keeps a line under the field for the error when it has a label, like the text fields.
  
  A sticky `IGRPPageFooter` adds `env(safe-area-inset-bottom)` to its bottom padding, so its buttons stay clear of the phone's home gesture.
- d2dc5af: Identidade Atlântico como no canvas «Identidades v3».
  
  - **Hover do primário:** o botão e o badge `default` passam a `--primary-hover`, mais escuro no claro (#01306C) e mais claro no escuro (#0B4FB0). Antes eram `bg-primary/80` e `/90`, que no claro clareavam e no escuro quase desapareciam. Token novo: `--primary-hover` (`bg-primary-hover`).
  - **Controlos marcados no escuro:** checkbox, rádio e switch voltam ao fundo Atlântico (#023E8A) com contorno #5F86C6 e marca branca, em vez da Névoa com marca escura (decisão de 22/11/2026, revertida). O switch ganha esse contorno, porque o fundo sozinho tem 1,56:1 sobre o card.
  - **Gráficos de uma série:** uma série sem cor própria usa `--chart-single` (#5F86C6) em vez de `--chart-1`. No `IGRPVerticalBarChart`, a barra mais alta leva `--chart-peak`: Atlântico no claro, Céu #BCD3F5 no escuro. Desliga-se com `highlightPeak={false}`.
  
  Migração:
  
  - Uma app que contava com `--chart-1` num gráfico de uma série passa `color: "var(--chart-1)"` na série.
  - Uma app que mudou `--control-checked` no escuro para outra cor deve rever o contraste do contorno (`--control-checked-border`, 3:1 sobre o card).
- 8e05b81: New `IGRPIdentifierField`, for a NIF, CNI, passport or residence permit number (`documentType`). The number is typed by hand in a monospaced font: NIF and CNI take digits only (`inputmode="numeric"`), passport and residence permit take letters and digits.
  
  The "Pesquisar" button becomes active at the document's minimum (NIF 9, CNI 13, passport 9, residence permit 9). Before that it stays focusable with `aria-disabled`, and the help says how many are missing ("Faltam 4 algarismos."). The search never runs on its own, only with the button or Enter; inside a form, Enter searches instead of submitting.
  
  The component knows no registry: the app passes `lookup(number)`, which resolves to `{ status: "found", fields }`, `{ status: "notFound" }` or `{ status: "unverified" }`. While it runs, "A pesquisar…" shows in a `role="status"` region under the field. That region then shows the confirmed data, "Por verificar" with what to do, or the error; a rejected `lookup` shows "Não foi possível pesquisar. Tente novamente.", never the service's message. Changing the number clears the result. `onResult` hands each answer to the app, so it can fill the linked fields. Without `lookup`, which the app leaves out when the person has no permission to search, there is no button.
  
  At 375px the button moves under the field, full width. The field binds to `IGRPForm` by `name`, and takes `helperText`, `error`, `required`, and `disabled` with `disabledReason`. The `IGRPIdentifierLookup`, `IGRPIdentifierResult` and `IGRPIdentifierDocument` types are exported.
- 67246a6: New `IGRPInfoTip`: an «i» button next to a label with more information.
  
  - The button is named «Mais informação sobre {label}» (new i18n key `infoTip.moreInfoAbout`, in pt, en and fr).
  - Hover and focus preview the help. A click, Enter or Space pin it; Escape, a second press, a press outside or focus leaving close it. While it shows, the help is the button's description.
  - Only for extra context: anything the user needs to fill the field stays in the helper text under it.
  - The preview-then-pin behaviour is adapted from Astryx's InfoTip (MIT, Copyright (c) Meta Platforms, Inc. and affiliates); the notice is kept in `info-tip.tsx`.
- d0c8f39: Links follow the canvas «Identidades v3» in both themes.
  
  - The `link-underline` utility now always underlines: 1px thick, 3px from the text, at 45% of the link colour. The line takes the full colour on hover.
  - The `--link-underline` token is removed. It was `none` in light and `underline` in dark.
  - `IGRPLink` with `underline="hover"` (the default) and the `Button` `link` variant use the utility. In light, links are now underlined without hover.
  - The `Button` `link` variant draws at weight 400 (`font-normal`) instead of 500.
- 2786f3f: The data table, status badges and pagination follow the canvas «Identidades v3».
  
  - `IGRPDataTable`: the table box has a 10px radius on the card colour. Header cells are 38px tall, 13px/600 in the muted colour. Body cells are 52px tall with 0 12px padding (the virtual row estimate is now 53px).
  - `IGRPDataTableCellLink`: the name reads as text, in the foreground colour at weight 500, underlined in `--input`, with no arrow icon by default (`showIcon` now defaults to `false`).
  - The row actions trigger (⋯) is muted.
  - `IGRPDataTableFilterInput`: the default icon is `Search` at 16px, in the muted colour.
  - `IGRPBadge`: 8px side padding and weight 600. The `soft` variant has no edge and a background of `color-mix(in oklch, <colour> 14%, var(--card))`; `secondary` uses the muted text colour the same way. `indigo` uses 10%, so its text keeps 4.5:1 in light.
  - Numeric pagination (`pagination={{ type: "numeric" }}`): the range «1–6 de 42» at 13px on the left, «Anterior» and «Seguinte» as 30px text buttons, 30px page buttons with a 6px radius, and the current page edged in `--input` at weight 700 with no fill. New catalog keys `dataTable.previous` and `dataTable.next`.
  - Default pagination: the range uses an en dash and reads «1–6 de 42» at 13px in the muted colour.
- bdabed1: The ⋯ row-actions menu of `IGRPDataTable` adapts to the pointer.
  
  - On a touch screen (`(pointer: coarse)`) it opens as a bottom sheet (vaul), with the same actions in the same order. With a mouse it stays a dropdown. The choice follows the pointer, not the width; the server render assumes a mouse.
  - In the sheet, an alert or modal action closes the sheet and then opens its own dialog.
  - With 1 or 2 actions, the inline action buttons grow to 44px on a touch screen (`pointer-coarse`), from 28 or 32px.
  - New `getRowLabel` prop: the ⋯ trigger is called «Ações para {name}» (new i18n key `dataTable.actionsFor`) in both presentations. Without it the trigger keeps «Abrir ações».
  - `IGRPDataTableDropdownMenu` takes an optional `label` for its trigger.
  - The row-actions column header, which was empty, is named «Ações» for screen readers (new i18n key `dataTable.actionsColumn`). axe flagged the empty header (`empty-table-header`).
- c1340d8: Number fields use Atkinson Hyperlegible Mono (`font-mono`), as on the DS v3 canvas: `IGRPInputNumber`, `IGRPCurrencyField`, `IGRPDateField`, and in `IGRPInputPhone` / `IGRPPhoneField` the number, the calling code on the picker and the codes in the list. Values shown outside a field (`IGRPMoney`, `IGRPTimestamp`, table cells) keep the sans with tabular figures.
- 2395c89: Migration note for DS v3 (Atlântico). Read this before updating an app. The entries above and below describe each change; this one lists what an app has to check.
  
  **Colours and type**
  
  - Every colour token has a new value, and `--primary` is Atlântico `#023E8A` in both themes. Review any app styling built on the old slate palette, in light and dark.
  - `text-primary` used for text, links or icons is unreadable in dark (1.88:1). Use `text-link`.
  - `text-destructive-foreground` on `bg-destructive` is unreadable in dark. A solid destructive fill is `bg-destructive-solid`; `--destructive` is only for error text, icons and borders.
  - The active sidebar item no longer tints `--sidebar-primary`; it uses `--sidebar-accent` with a 2px `--active-bar`. An app that overrides `--sidebar-active` keeps its value.
  - The type is Atkinson Hyperlegible Next and Mono, which is wider than Geist. Apply template migration `113-fonts-atkinson-hyperlegible` (or copy `src/lib/fonts.ts`), then check labels, buttons and table columns that were close to their width.
  
  **Default behaviour**
  
  - Focus: every component shows one ring, a 2px opaque outline with a 2px gap, and no coloured border. An app's own focus classes with `ring-ring` or `ring-primary` become `focus-visible:focus-ring`.
  - Destructive: the destructive button and badge are solid red with white text.
  - Fields: text fields with a label reserve a line for the error, so a form is taller even without helper text. Check fixed-height layouts and dialogs.
  - `disabledReason`: where a field is disabled to explain a block, pass `disabledReason` with `disabled`.
  - Identifiers and codes (NIF, CNI) with `type="number"` lose leading zeros. Use `IGRPInputText` with `inputMode="numeric"`, or `IGRPIdentifierField`.
  - `IGRPForm` validates a field when it loses focus (`validationMode` defaults to `onTouched`). Pass `validationMode="onSubmit"` to keep the old behaviour. Re-validation on change now works without `reValidationMode`.
  - On a failed submit, focus goes to the error summary at the top of the form, not to the first invalid field. Tests that find an error message with `getByText` now find it twice (field and summary); use `getAllByText` or scope the query to the field.
  - Checkbox: `checked="indeterminate"` now shows a dash and a filled box. Inside a form, `IGRPCheckbox` keeps `"indeterminate"` until clicked.
  - Switch: `IGRPSwitch` only saves on change when given `onSave`. Without it, nothing changes.
  - Tables: a selected row uses `bg-accent` and the active bar instead of `bg-muted`.
  - Numbers in Portuguese group thousands from four digits (1.284), in `IGRPInputNumber`, table amount cells, charts and file sizes. Snapshot and text tests that expect `1284` need updating.
  
  **Changes after the first note**
  
  - Checkbox, radio and switch are selected in `--control-checked`, not `--primary`: they no longer follow the entity accent. A brand that relied on its accent there will not see it.
  - `IGRPDataTable` and `IGRPServerDataTable` run on TanStack Table v9. Install `@tanstack/react-table@^9`. `RowSelectionState` is now `Record<string, true>`: a controlled selection must drop the `false` keys.
  - `disabledReason` is accepted only by the text fields that show it (see `ds-v3-correcoes-revisao`).
  - Links are underlined in light too, not only on hover.
  - The first breadcrumb shows «Início» as text instead of a house icon.
  - Below 768 px buttons, fields and triggers are 44 px tall. Check toolbars and dialogs at phone width.
  - `IGRPText` `weight="light"` and `IGRPChat` are deprecated.
  - `IGRPDataTableFilterFaceted` changes its ARIA and `className`: tests that query it by role need checking.
  - The dark `--destructive` is `#FF9787` (was `#FF9585`) and `--indigo` changed in both themes, so status text reaches 4.5:1 on a selected row. Update screenshots.
  - Counts in messages (selection bar, assignment list, facet filter, list toolbar, scoped picker) group thousands («1.250»). Text tests that expect `1250` need updating.
  
  **Aliases to be removed**
  
  These names still work and will be removed in a later version, once the apps have migrated:
  
  - `--ring` → `--focus-ring` (and the `ring-ring` utility → `focus-visible:focus-ring`).
  - `--sidebar-ring` → `--focus-ring`.
  
  A brand that sets `--ring` keeps the value, but it no longer changes the focus ring: the ring does not follow the brand accent. The branding editor no longer offers `--ring` or `--sidebar-ring`. Template migration `114-outline-focus-ring` moves the template's `globals.css` off `outline-ring/50`; check your own styles for `ring-ring`, `outline-ring` and `var(--ring)`.
- b693c80: Wave 1 of the canvas survey: the base pieces used on almost every screen.
  
  - `IGRPEmptyState`: why there is nothing to show and the next step, in four kinds (`first-time`, `no-results`, `done`, `no-data`). The action is full width on phones.
  - `IGRPLoadingState`: the one way to show loading. A spinner (14, 20 or 32px) or skeletons shaped like a list, table, detail, tree or cards, with «A carregar {objeto}…» in a status region. Nothing shows for the first 300ms; after 10s, a message and «Cancelar».
  - `IGRPInlineError`: a request that failed in a section or dialog, as an alert, with «Tentar novamente» («A tentar…» while it runs), a reference and folded technical detail.
  - `IGRPDataTable`: `loading` (+ `loadingLabel`), `error` (above the table; loaded rows stay) and `emptyState` (replaces the bare «not found» row).
  - `IGRPAlertDialog`: `confirmText` for typed confirmation (the action stays `aria-disabled` until the code matches exactly; Copy button; mismatch shown after leaving the field) and `reason` (`"optional"` or `"required"`) for the audit log. `onAction` now receives `{ reason }`.
  - `IGRPStatusBadge`: platform entity states (`active`, `inactive`, `pending`, `expired`, `deleted`, `error`, `success`, `warning`) with tone, catalog label (masculine or feminine), dot and text; `statusMap` for the app's own states; an unknown state reads «—».
  - `IGRPRowActions`: a row's ⋯ menu outside the data table, named «Ações para {name}», destructive actions last, disabled actions with their reason, a direct button when only one action is visible, and a bottom sheet on touch screens.
  - `IGRPListToolbar` slots: `search`, `filters` (in a drawer below `sm`), `activeFilterCount` + `onClearFilters`, `viewToggle`, and `resultCount` / `totalCount` / `countNoun` («3 de 18 clientes» in a status region).
  - New catalog groups `loadingState`, `inlineError`, `confirmDialog`, `status` and `listToolbar` in pt, en and fr.
- f47162f: Wave 2 of the canvas survey: pages and panels.
  
  Design system:
  - Page templates `IGRPListPage`, `IGRPDetailPage`, `IGRPFormPage`, `IGRPSettingsPage` and `IGRPDashboardPage`, which own the page states (loading, empty, no results, error, not found).
  - `IGRPEntityHeader` (avatar or initials, h1, status, copyable identifier, metadata, actions that collapse into «Mais ações» on phones, editable title) and `IGRPInlineEdit`.
  - `IGRPPageHeader` takes `meta`, a line under the title.
  - `IGRPTabs as="nav"`: links with `aria-current="page"`, and `overflow="menu"` with `maxVisible` for a «Mais secções» menu. A number `badge` now renders as a badge.
  - `IGRPFormDialog` and `IGRPDialogFormFooter`: «Sair sem guardar?» with `dirtyGuard`, every close blocked while pending, the reason a submit is blocked, «Criar e adicionar outro», full screen on phones.
  - `useIGRPLeaveGuard`, `IGRPUnsavedChangesBar`, `IGRPFormSection`, `IGRPSettingsCard` and `IGRPSettingsNav` for long forms and settings.
  - `IGRPResponsivePanel`: an inline column on large screens, a Sheet from 640px, a bottom Drawer below, from one open state.
  - `IGRPActivityFeed`: recent activity with relative times and a link to the audit log.
  - New catalog groups `entityHeader`, `inlineEdit`, `tabsNav`, `formDialog`, `formSection`, `settings`, `responsivePanel` and `activityFeed`.
  
  Framework UI (`@igrp/framework-next-ui`):
  - `IGRPErrorPage`: one page per HTTP status (401, 403, 404, 500, 503, unknown) with its own action, a copyable reference and focus on the title; `statusFromDigest` reads Next's HTTP fallback digests, and `IGRPSegmentError` uses it (overridable with its new `statusFromDigest` prop).
  - `IGRPSessionTimeout`: a warning before the session expires after inactivity, with the countdown, «Continuar sessão» and «Terminar sessão», shared across tabs.
- 571c57b: Close the gaps left by wave 2.
  
  - `IGRPTabs as="nav"`: a clicked link is selected at once and the panel shows «A carregar {secção}…» until the route arrives; `aria-current` stays on the real page meanwhile. With `overflow="menu"`, the bar is measured and only what fits stays visible (`maxVisible` is now an upper bound); the selected item never goes into the menu.
  - `IGRPLoadingState` takes `showLabel`, to show the label as text as well.
  - `useIGRPLeaveGuard` also guards the browser Back button: while dirty it adds a history entry (with the App Router's state copied), and Back opens «Sair sem guardar?». Forward is not guarded.
  - `AppError` (`@igrp/framework-next`) takes an optional HTTP `status`, or reads it from the wrapped error (the Access Management client's errors carry one). It goes into the digest as `<id>-<status>|<message>`; readers that split on `|` are unaffected and digests without a status are unchanged. `parsePublicDigest` returns `status`.
  - `statusFromDigest` (`@igrp/framework-next-ui`) reads that status, so `IGRPSegmentError` shows the status page (for example 503 «Serviço em manutenção») for server errors raised as `AppError`.
- 2adbeee: Wave 3 of the canvas survey: the data table.
  
  - `IGRPDataTable` bulk actions: `bulkActions` shows a bar while rows are selected («{n} selecionados de {total}», the actions with destructive ones last, «Limpar seleção»). `onAction(rows)` may resolve to `{ failed }`: failed rows stay selected and the bar says how many were not changed; a rejection keeps the selection and shows the catalog error. «Selecionar todos os {total}» selects every row (client data) or calls `selectAllMatching.onSelectAll()` (server data).
  - `IGRPDataTable` shows a shadow on each side of the scroll box that hides columns.
  - `IGRPDataTable mobile`: `"scroll"` (default; the box is now a named region you can scroll with the keyboard), `"cards"` (each row as a card below 640px, with `rowTitle`, `meta.mobileLabel` and `meta.mobileStatus`) or `"priority"` (`meta.priority` 3 hides below `lg`, 2 below `md`). With `"cards"`, the server renders both and CSS picks; after hydration only the visible one renders. With `virtualize`, the cards are virtualized too (`estimateCardHeight`).
  - New types `IGRPBulkResult`, `IGRPDataTableBulkAction`, `IGRPDataTableSelectAllMatching`, `IGRPDataTableMobile`.
  - `IGRPFacetFilter`: a faceted filter that works without a table, with counts, «Limpar filtro», «N selecionados» from 3 values, a bottom drawer on touch screens, and `searchable` (a search that ignores case and accents).
  - `IGRPDataTableFilterFaceted` is now an adapter over `IGRPFacetFilter`: the list is `aria-multiselectable` with `aria-selected` options (was `aria-checked`), `showFilter` is its search, and `className` styles the trigger instead of the options.
  - New catalog groups `dataTableBulk`, `dataTableMobile` and `facetFilter`.
- ff41a2d: Wave 4 of the canvas survey: fields and controls.
  
  - New `IGRPSecretField` (a secret shown once: masked, «Mostrar» and «Copiar» apart, Copy copies the full value), `IGRPCodeField` (a verification code in one field, `one-time-code`, strips separators on paste, resend countdown), `IGRPIconPicker`, `IGRPSegmentedControl` (2 to 4 exclusive options), `IGRPCount` («99+», hidden at 0), `IGRPTag` (removable value) and `IGRPTagInput` (free tags), and `IGRPBreadcrumb` (path outside the app chrome, «…» on narrow screens).
  - `IGRPCombobox`: `loading`, `loadError` («Tentar novamente») and `emptyMessage` (default «Sem resultados para «…».»).
  - `IGRPDatePickerRange`: `presets`, `confirm` («Cancelar» / «Aplicar período»), `holidays` and `countBusinessDays`. It now shows two months from `md` up and starts the week on Monday; pass `numberOfMonths` or `weekStartsOn` to change that.
  - Date pickers: the default `dateFormat` is now `dd/MM/yyyy` (was `dd-MM-yyyy`) in single, typed, multiple and range pickers; the typed field's placeholder reads «dd/mm/aaaa» from the catalog. Pass `dateFormat` to keep another pattern.
  - Calendar: day, month and week labels read the catalog (new group `calendar`), so screen readers no longer hear «Today» and «selected» in English.
  - `IGRPInputColor`: `contrastWith` shows the live contrast ratio and level, with `onContrastChange`; `igrpContrastRatio` and `igrpContrastLevel` are exported.
  - `IGRPBanner`: `variant="environment"` (`test`, `staging`, `training`; sticky, cannot be dismissed) and `variant="maintenance"`; `message` is now optional and `children` overrides the text.
  - Toasts: the same `id` shown again while visible updates a «2×» counter instead of stacking, and is not read again.
  - `IGRPDataTable` bulk bar: no `try/catch` around optional chaining, so the React Compiler compiles it.
  - Catalog: new groups `secretField`, `codeField`, `tag`, `tagInput`, `iconPicker`; new keys in `combobox`, `datePicker`, `inputColor`, `banner` and `toast`; `breadcrumb.label` is now «Caminho».
- dc26210: Wave 5 follow-ups.
  
  - New `IGRPWizard`: the controlled wizard shell from the canvas, with no form: `steps` by `id`, `current`, `onStepChange` (completed steps), `orientation` (`auto` / `vertical` / `horizontal`, compact «Etapa n de m» below `md`), `stepErrors`, and `footer` with `back`, `cancel` and `next` (`pending` / `pendingLabel`, or a Promise). Focus moves to the step title when the step changes.
  - `IGRPAvatar` initials: first and last name («Ana Maria Lopes» → «AL», was «AM»), and a 1–2 letter word stays whole («AL» → «AL», was «A»). `igrpGetInitials` keeps a 1–2 letter word whole too. `status`, `badgeColor` and `iconColor` are now optional in the type.
  - `IGRPTaskCard` uses `IGRPAvatar`.
- d277a53: Wave 5 of the canvas survey: processes.
  
  - New `IGRPDueIndicator` (due date as text: «Faltam 3 dias», «Vence hoje», «Atrasada 2 dias», «Prazo parado», «Concluída a 08/11»), `IGRPTaskCard` (a process task: unassigned with «Atribuir a mim», mine, someone else's, suspended, done), `IGRPTaskDecision` (BPMN outcomes as radio cards, required reason for some, «Guardar rascunho» / «Concluir tarefa»), `IGRPProcessTimeline` (who decided and when, the current step with `aria-current="step"`) and `IGRPMilestoneStepper` (phases with dates and task counts, late phase as a warning, vertical below 768 px).
  - `IGRPMultiStepForm`: focus moves to the step title when the step changes; steps with errors show «!» and «n campos por corrigir» (from the step's `fields` or `stepErrors`); «Continuar» focuses the first invalid field; a compact «Etapa n de m» view below `md`; completed steps are buttons back, also when the header is not navigable; «Anterior» sits on the left; `showTitle` on the steps.
  - `IGRPStepperProcess`: each step reads «Etapa n de m:», and completed steps «concluída».
  - Catalog: new groups `dueIndicator`, `taskCard`, `processTimeline`, `milestoneStepper`, `taskDecision`; new keys in `stepper`.
- 6e3829e: Wave 6 of the canvas survey, round 1.
  
  - New `IGRPChartCard`: wraps a chart with title, description, a «Gráfico | Tabela» toggle, a table alternative (also read by screen readers in chart view), and loading, empty and error states.
  - New `IGRPScopedPickerDialog` (choose a scope, then items inside it; no scope shows an explanation; the confirm button says why it cannot save) and `IGRPAssignmentDialog` (already assigned rows, name filter, «Válido até», «Motivo», «1 novo · 1 já atribuído»).
  - New `IGRPBrandLockup` (Horizon symbol, app name, entity emblem and name) and `IGRPEntitySwitcher` (entity menu at the top of the sidebar; just the name with one entity).
  - New `IGRPAuthCardLayout`: the public 440 px card for invites, recovery and codes, with a brand and preferences bar, «Etapa n de m», and an error that takes focus.
  - New token `--brand-sun` (the sun of the Horizon symbol: #5F86C6 light, Névoa dark).
  - `IGRPMetricCard` and `IGRPChartCard` group thousands as the canvas does («1.283»; pt-PT `Intl` leaves 4-digit numbers ungrouped).
  - `IGRPChartCard`: the recharts SVG keeps its keyboard focus but becomes an image named after the table («Gráfico «…». Os mesmos dados estão na tabela.»), so screen readers hear one line and then the table.
  - `IGRPFormDialog` (and the dialogs built on it) is full screen below 768 px (was 640 px); its sizes apply from 768 px.
- ccc9c36: Wave 6 of the canvas survey, round 2.
  
  - New `IGRPAuditLog` (events grouped by day, «Ver alterações», export, load more; `variant` entity or page) and `IGRPChangeDiff` (before/after per field).
  - New `IGRPSplitView` (list and detail side by side from 1024 px) and `IGRPWorkQueue` (keyboard listbox, Enter opens, opening an unassigned item claims it, held items are locked).
  - New `IGRPCaseFile`, `IGRPCaseFileNotes` (read-only notes, append-only) and `IGRPCaseFileDocuments`.
  - New `IGRPReceipt` (printable A4 proof with QR, grouped verification code and the number on every printed page; `variant="verification"` for the public check) and `IGRPQRCode` (inline SVG). New dependency `qrcode` 1.5.4.
  - New `IGRPSortableList` and `igrpMoveItem`: reorder with native drag, the keyboard (Space, arrows, Esc, announced) or the row menu, no drag library.
  - `IGRPTreeView`: per-row actions (treegrid with Shift+F10), counts, reorder among siblings (menu and Alt+↑/↓), loading and empty states.
  - New tokens `--paper` and `--ink` (white and Basalto in both themes) for what is printed or scanned.
  - `Tabs`: inactive triggers use `text-muted-foreground` (was `text-foreground/60`, 4.27:1 on the page background).
- 1970364: Correções em campos de texto, de documento, de morada, de datas e no breadcrumb.
  
  - **`IGRPTextarea`:** o contador já não é uma região viva. O leitor de ecrã só ouve dois avisos: quando o texto passa os 80 % do limite e quando chega ao limite. O número à vista continua a mudar a cada tecla. O campo fica a 16 px abaixo de 768 px, porque o wrapper deixou de forçar `text-sm`.
  - **`IGRPIdentifierField`:** o resultado da pesquisa (dados confirmados, «Por verificar» ou erro) tem o id `<id>-result` e entra no `aria-describedby` do campo, junto com a ajuda e o erro.
  - **`IGRPAddressField`:** passar a «Fora de Cabo Verde» e voltar já não apaga a ilha, o concelho e a freguesia. Os dados de fora também se mantêm. O valor emitido continua a ser só o do modo ativo.
  - **`IGRPDateTimeInput`:** o placeholder por omissão vem da nova chave `dateTime.placeholder` do catálogo («dd/mm/aaaa, hh:mm» em pt-PT), igual à máscara. Acabou o «dd-MM-yyyy, --:--». O formato do valor e a máscara não mudam.
  - **`IGRPCalendarMultiple` e `IGRPCalendarRange`:** os dias passados em `disabled` juntam-se aos de `disableBefore`, `disableAfter` e `disableDayOfWeek`. Antes eram ignorados.
  - **Breadcrumb do next-ui:** um segmento que parece código (só maiúsculas, algarismos e `_`, como `DEPT_FINANCAS`, ou um UUID) aparece como está, sem ser transformado em «Dept Financas». Os outros segmentos continuam como antes.
  
  **Migração (`IGRPDatePickerMultiple` e `IGRPDatePickerRange`):**
  
  - `disabled={true}` passa a desativar o campo, como no `IGRPDatePickerSingle`.
  - Os dias bloqueados passam para a nova prop `disabledDays`. Um matcher em `disabled` (por exemplo `disabled={{ dayOfWeek: [0] }}`) continua a bloquear esses dias, mas está deprecado e dá um aviso na consola em desenvolvimento. Troque `disabled={matcher}` por `disabledDays={matcher}`.
  - `disabledPicker` continua a funcionar, mas está deprecado. Use `disabled`.
  - Quem usava o `placeholder` por omissão do `IGRPDateTimeInput` passa a ver «dd/mm/aaaa, hh:mm». Para outro texto, passe `placeholder` ou mude `dateTime.placeholder` no `IGRPI18nProvider`.
- 1970364: DS v3 P1: formulários, listas, toasts e diálogos de alerta.
  
  - `IGRPFormList`: `removeBehavior="confirm"` abre um `IGRPAlertDialog` antes de remover a linha. O `onItemRemove` só corre depois de confirmar, e Cancelar (ou Esc) não remove nada e devolve o foco ao botão de remover. Os textos vêm de `removeDialogTitle`, `removeDialogDescription`, `removeDialogCancelLabel` e `removeDialogConfirmLabel`, que passam a estar nas props públicas. Depois de remover, o foco vai para a linha seguinte (ou a anterior, ou o botão de acrescentar) e a remoção é anunciada numa região `role="status"` com o texto do `computeLabel`.
  - `IGRPForm`: quando o `onSubmit` falha, o erro global mostra a mensagem do catálogo (`form.submissionErrorFallback`), nunca o `err.message`. Tem `role="alert"` e recebe o foco, também quando a mesma mensagem se repete na falha seguinte. Um segundo envio é ignorado enquanto o primeiro corre, e o formulário volta a aceitar envios mesmo que o `onError` lance. O toast do `showToastOnError` fica aberto, como os outros erros.
  - `useIGRPToast`: o erro por omissão do `promise` mostra `toast.error` do catálogo, nunca o `err.message`. Os toasts de erro e os que têm ação não fecham sozinhos, incluindo o `error` que a app dá ao `promise`. O sucesso por omissão passa a «Concluído.». Um toast sem `title` mostra a descrição, sem o título «Notificação»; sem nenhum dos dois, mostra o texto do catálogo do seu tipo.
  - `IGRPToaster` passa a ter os valores por omissão: canto inferior direito, 5 s, botão de fechar, cores fortes. O `IGRPTemplateToaster` do next-ui deixa de os repetir. O botão de fechar chama-se «Fechar notificação» e a região «Notificações» (`toast.close`, `toast.region`), em vez dos nomes em inglês do sonner.
  - `IGRPAlertDialog`: o botão de ação diz «Confirmar» quando a app não dá `actionLabel`. Quando a Promise do `onAction` falha, o diálogo fica aberto e mostra a mensagem do catálogo (`alertDialog.error`) num alerta, que desaparece quando o diálogo fecha, também por `open={false}` do pai. O erro já não é relançado como rejeição por tratar: vai para `reportError`, que chega aos mesmos handlers globais (`window.onerror`, Sentry, OpenTelemetry).
  
  Migração:
  
  - Uma app que monta o `IGRPToaster` sozinha passa a ter o botão de fechar e 5 s. Passe `closeButton={false}` ou outra `duration` para manter o que tinha. No `IGRPTemplateToaster`, o botão de fechar passa a aparecer por omissão.
  - A chave `toast.title` está deprecada e já não é usada. Pode continuar a sobrepô-la, mas não tem efeito.
  - «Continuar» deixa de ser o rótulo por omissão do `IGRPAlertDialog` (e das ações com confirmação da tabela). Dê o `actionLabel` que descreve a ação, por exemplo «Apagar cliente».
  - Testes das apps que procuravam o `err.message` no formulário, no toast ou no diálogo passam a procurar a mensagem do catálogo. Para mostrar uma mensagem própria no formulário, chame `formRef.current.setGlobalError(mensagem)` no `onError`; no toast, passe `error` ao `promise`.
  - Textos do catálogo que mudaram: `alertDialog.action`, `toast.success`, `toast.error` e `form.submissionErrorFallback`. Chaves novas: `toast.warning`, `toast.info`, `alertDialog.error`, `formList.item`, `formList.removed`, `formList.removeDialogTitle`, `formList.removeDialogConfirm`, `toast.close` e `toast.region`.
- 1970364: O `id` explícito passa a ganhar ao `name` no `id` do elemento. Nos campos, rótulos e restantes componentes que faziam `name ?? id`, o elemento recebe agora o `id` quando a app passa os dois; o `name` continua a ser o nome do campo no formulário e o recurso quando não há `id`. O `htmlFor` do rótulo e os ids de ajuda e de erro do `aria-describedby` seguem o mesmo `id`. O `IGRPAddressField` (ids de cada nível, `-abroad`, erro) e a variante `dropzone` do `IGRPInputFile` (rótulo, texto da zona, ajuda, erro) seguem a mesma regra.
  
  A paginação numérica da tabela deixa de usar `id="results-per-page"` fixo: cada tabela tem o seu id, por isso duas tabelas na mesma página já não repetem ids.
  
  **Migração:** quem passa `id` e `name` diferentes passa a ver o `id` no elemento. Testes ou CSS que procuram `#<name>` nesses casos têm de procurar `#<id>`. Quem procurava `#results-per-page` tem de usar o rótulo («Resultados por página») ou outro seletor.
- 1970364: Correções de acessibilidade em primitivos e componentes que já existem (DS v3 P1, ticket 01).
  
  - **Desativado sem opacidade.** `Button`, `Input`, `Textarea`, `Checkbox`, `TabsTrigger` e o `IGRPInputNumber` desativados deixam o `opacity-50`: passam a fundo `--muted` e texto `--muted-foreground`. No `Button` `ghost` e `link`, que não têm fundo, só o texto muda. O passo desativado do `Stepper` fica com texto `--muted-foreground`. Os botões de deslocamento do `IGRPTabs` (`aria-disabled`) também. O cursor não mudou. Um campo desativado com `disabledReason` (que fica `aria-disabled`) mantém o fundo `--muted` também no escuro.
  - **Campo inválido.** Sai o halo translúcido (`ring-destructive/20`, `ring-ring-invalid`). A borda é `--destructive` e o anel de foco de um campo inválido passa a vermelho de erro.
  - **`IGRPTabs`.** O traço do separador ativo (`variant="underline"`) usa `--active-bar` em vez de `--primary`. No escuro, o Atlântico sobre o card tinha 1,56:1.
  - **`IGRPBanner`.** O X tem uma caixa de 32 px (44 px em ecrãs de toque) e já não usa opacidade.
  - **`IGRPInputNumber`.** As setas saem da ordem de Tab. Continuam a funcionar com o rato, e as setas do teclado fazem o mesmo dentro do campo.
  - **`IGRPStepperProcess`.** O texto passa de 10 px a `text-xs` e o visto deixa o `opacity-70`. O título de um passo concluído aparece também com o foco.
  - **`IGRPRadarChart`** declara o `accessibilityLayer`, como os outros gráficos.
  - **`IGRPHeadline`** ganha a prop `as` (`h1` a `h6`): o nível do título. O `variant` passa a ser só o tamanho; sem `as`, a tag continua a ser a do `variant`.
  
  Migração:
  
  - **O título do `IGRPPageHeader` passa a ser um `h1`**, com o tamanho de antes. Uma página que já tenha o seu próprio `h1` fica com dois: passe `level="h2"` (ou outro nível) ao `IGRPPageHeader`.
  - **Os controlos desativados já não ficam translúcidos.** Ficam com fundo cinzento-azulado e texto `--muted-foreground`. Se uma app imitava o desativado com `opacity-50` à volta de um destes componentes, retire-o; se tinha classes próprias para o desativado, confirme que continuam a ganhar (a `Checkbox` usa `!`).
- 1970364: Seleção e pesquisa mais acessíveis.
  
  - `IGRPSelect`: o `aria-label` e o `aria-labelledby` passam a ir para o trigger. Antes ficavam no Root, que não desenha nenhum elemento, e o leitor de ecrã não lia nome nenhum. Sem rótulo visível, sem `aria-label` e sem `aria-labelledby`, aparece um aviso na consola em desenvolvimento.
  - `IGRPMultiSelect` e `IGRPDataTableFilterFaceted`: cada opção diz se está escolhida (`aria-checked`). A checkbox dentro da opção sai e dá lugar a um ✓. O `aria-selected` continua a marcar a opção ativa, porque o cmdk o impõe; por isso a lista não declara `aria-multiselectable`, onde o `aria-selected` quereria dizer «escolhida». A contagem do filtro por facetas não muda.
  - `IGRPCombobox` desativado: fundo e texto `muted`, em vez de `opacity-50`.
  - O X dos chips do `IGRPMultiSelect` e do `IGRPCombobox` tem agora 24 px de alvo, com o mesmo ícone.
  - `IGRPInputSearch`: o botão de submeter tem sempre nome. Sem `submitButtonLabel`, o nome vem do catálogo (`inputSearch.submit`, «Pesquisar»).
  
  **Migração:** testes das apps que procuravam a checkbox dentro de uma opção do `IGRPMultiSelect` ou do filtro por facetas (`getByRole("checkbox")`) têm de procurar a opção e ler o `aria-checked`, por exemplo `expect(getByRole("option", { name: "Praia" })).toHaveAttribute("aria-checked", "true")`. Testes que procuravam o botão de submeter da pesquisa sem nome passam a encontrá-lo por «Pesquisar».
- 2ba5a60: New pieces from the canvas «Identidades v3» that had no component.
  
  - `IGRPListToolbar`, `IGRPListToolbarSearch` and `IGRPListToolbarSelect`: the row above a list, with a search field that takes the free space and filter selects that read «Departamento: Todos».
  - `IGRPMetricGrid` and `IGRPMetricCard`: the dashboard metric row (first metric 2fr, the others 1fr) and its card, with a label link, a 700 tabular value (40px with `emphasis`), a muted caption and an optional sparkline (`trend`).
  - `IGRPAttentionCard`: rows of what needs the user now, each with a muted icon, the text and an action link.
  - `IGRPShortcutsCard`: frequent tasks as full-width outline buttons, left aligned.
  - `IGRPDataTableCellLink` takes `description`: a 12px muted second line under the link.
  - Column `meta.numeric`: the header and cells are right aligned with `tabular-nums`.
  - Sidebar counters: `IGRPSidebarDataArgs.menuBadges` (`@igrp/framework-next-types`) maps a menu `code` to a number or text, and `@igrp/framework-next-ui` shows it as a pill beside that top-level item (`IGRPTemplateMenus` also takes it as `badges`). The app computes the values; Access Management does not send them.
- 17bd9c8: `IGRPInputPhone` and `IGRPPhoneField`: the country picker is now a searchable list instead of a native `<select>`. Search by country name (accents ignored) or by calling code ("238" or "+238"). The picker shows the calling code without a flag and sits in its own box next to the number, each with its own focus ring. Its accessible name is "Indicativo: {país} +{código}" (new catalog keys `inputPhone.countrySelectorValue` and `inputPhone.searchCountry`). Props are unchanged; the value is still E.164.
- a1ac107: New `IGRPPhoneField`, built on `IGRPInputPhone`: the calling code sits apart in the country selector, which starts on Cabo Verde (+238), and the number is written in national groups ("991 23 45"). The value is E.164 (`+2389912345`). When the field is left, a number that is not valid for its country says so ("Indique os 7 algarismos do número." for Cabo Verde), and after that the field re-checks on every change. It takes the props of `IGRPInputPhone` except `international`.
  
  `IGRPInputPhone` also changes, for both components:
  - the country list starts with Cabo Verde, then every country by name;
  - the selector shows the calling code (+238) next to the flag;
  - the number cannot be typed past the country's maximum length;
  - pasting a number with its calling code ("+351 912 345 678" or "00351…") moves the code to the selector instead of reading it as digits.
  
  `IGRPInputPhone` keeps `international` on by default; use `IGRPPhoneField` for the Cabo Verde layout.
- 9abe304: Cards, charts, menus, dialogs and toasts follow the canvas «Identidades v3».
  
  - `Card`: 1px `--border` edge instead of a 10% ring, radius 12px (`rounded-surface`), 16px top and bottom padding, 18px sides, 10px gap, no shadow. `size="sm"`: 12px, 14px and 8px. `CardTitle` is 15px bold.
  - `IGRPStatsCard`: `cardBorder="rounded-xl"` now draws a 12px radius; the card has no shadow.
  - `Dialog` and `AlertDialog`: radius 12px, 18px padding, 10px gap. The title is 17px/600 and the description has a 1.5 line height.
  - `DropdownMenu`, `ContextMenu`, `Menubar`, `Select` and `Popover` content: radius 10px. Their items are 36px tall with 10px side padding and a 10px gap; a disabled item is muted instead of half transparent. A checked radio item and the selected `SelectItem` sit on `--accent` at weight 600 with a 2px `--active-bar` on the left.
  - Vertical bar chart: bars rounded 4px at the top only, 14px apart, on a `--border` baseline. Horizontal bars round only the value end. `barRadius` (and a series' `radius`) also accept a four-corner tuple.
  - `ChartLegendContent`: 10px swatches with a 2px radius, muted text.
  - `IGRPToaster`: `richColors` now defaults to `false`. Toasts use the card surface with the overlay shadow, 12px 14px padding, a 600 title, a 13px muted description, and for success, error, warning and info an edge and icon in the status colour (edge at 35%).
- 1078d1d: Superfícies elevadas: o resto do canvas «Identidades v3».
  
  - **Contorno:** `Popover`, `HoverCard`, `Select`, `DropdownMenu`, `ContextMenu` e `Menubar` passam a ter a borda `--border` e a sombra `--shadow-overlay`. No escuro, isso dá um anel de 1 px branco a 12 %, em vez de 10 %. `Dialog` e `AlertDialog` usam a mesma sombra, sem borda.
  - **Hover em muted:** as setas do `IGRPInputNumber`, o seletor de país do `IGRPInputPhone`, os separadores do `IGRPTabs` (variante `underline`) e o `Badge` `outline` com ligação passam a `--muted` no hover, já não à cor de seleção.
  
  Migração: nada a fazer.
- 08fc0cb: Superfícies elevadas como no canvas «Identidades v3».
  
  - **Fundo dos diálogos:** `Dialog`, `AlertDialog`, `Sheet` e `Drawer` escurecem a página com o token novo `--scrim` (`bg-scrim`): `rgb(15 34 54 / 45%)` no claro e `rgb(0 0 0 / 60%)` no escuro, em vez de preto a 10 %. O desfoque mantém-se.
  - **Hover nos menus:** em `DropdownMenu`, `ContextMenu`, `Menubar` e `Select`, o item com o rato ou o foco do teclado passa a `--muted` (#EEF3F8 / #13315C), e já não à cor de seleção (`--accent`), que o fazia parecer escolhido.
  
  Migração: nada a fazer. Uma app que pintava o seu próprio fundo de diálogo por cima do `bg-black/10` pode tirá-lo.
- f1ed5f3: `IGRPDataTable` takes `virtualize` for long lists: `true` or `{ maxHeight, estimateRowHeight }`.
  
  - Only the rows in view are rendered, inside a box that scrolls (600px by default) with the header fixed at the top.
  - The table announces the total with `aria-rowcount`, and each row its position with `aria-rowindex`. Both count the rows on other pages and each open detail.
  - Selection, sorting and filtering still cover every row, so select-all and `onSelectionChange` count the rows that are not rendered.
  - New dependency: `@tanstack/react-virtual`.
- 3544907: New `IGRPTimestamp`: a date as text, relative while recent («há 12 min») and then date and time («20/11/2026, 14:18»).
  
  - Always in one explicit time zone: `timeZone`, else the `IGRPI18nProvider` zone, else `Atlantic/Cape_Verde`. The server and the browser print the same hour; the server render shows the absolute text and the relative text follows on the client.
  - Renders a focusable `<time datetime>`. The full date shows in a tooltip that also opens on focus, and a relative time carries it in its accessible name.
  - `format="absolute"` always shows date and time.
  - The relative-time logic is adapted from Astryx's Timestamp (MIT, Copyright (c) Meta Platforms, Inc. and affiliates); the notice is kept in `timestamp.tsx`.
- ee758b6: New `IGRPTreeView`: a navigable tree for departments, folders and other hierarchies.
  
  - One Tab stop. Up and Down move over the visible items, Right opens an item or enters it, Left closes it or goes to its parent, Home and End jump to the ends, and Enter or Space selects.
  - `tree`, `treeitem` and `group` roles; each item announces its level and its position among its siblings (`aria-level`, `aria-posinset`, `aria-setsize`).
  - Open items and the selection can be controlled (`expandedIds` / `onExpandedChange`, `selectedId` / `onSelect`) or left to the tree (`defaultExpandedIds`, `defaultSelectedId`).
  - The keyboard model is adapted from Astryx's TreeList (MIT, Copyright (c) Meta Platforms, Inc. and affiliates); the notice is kept in `tree-view.tsx`.
- 84f2d28: Text fields keep a line under them for the error, so nothing below moves when an error appears. This covers `IGRPInputText`, `IGRPTextarea`, `IGRPInputPassword`, `IGRPInputUrl`, `IGRPInputNumber`, `IGRPInputTime`, `IGRPInputPhone`, `IGRPInputSearch`, and every field that renders `IGRPFieldDescription` (`IGRPCombobox`, `IGRPMultiSelect`). Fields with a label are 20px plus one gap taller than before, even with no helper text. A field without a label, such as a search box next to a button, reserves nothing and shows its message only when there is one.
  
  `FieldError` and `FormMessage` show an error icon before the message. The icon is hidden from screen readers, and the message is still linked to the control by `aria-describedby`.
  
  These fields accept `disabledReason`, used together with `disabled`. With a reason, the control is `aria-disabled` and read-only instead of `disabled`: it stays in the tab order, and the reason replaces the helper text and is linked by `aria-describedby`. Without a reason, `disabled` behaves as before.
  
  `Input` and `Textarea` keep the theme's colours when the browser autofills them (`--card` background, `--foreground` text), instead of the browser's light blue.
  
  For identifiers and codes such as a NIF, use `IGRPInputText` with `inputMode="numeric"`, not `type="number"`, which drops leading zeros and changes the value on scroll.
- e97bc37: A checkbox in the partial state (`checked="indeterminate"`) now shows a dash and fills like a checked box, instead of an empty box. Screen readers already announced it as "mixed"; that does not change.
  
  `IGRPCheckbox` inside a form keeps the value `"indeterminate"` until the user clicks it. Before, the form binding turned it into an unchecked box.
  
  New `igrpCheckboxParentState(children)` gives a group parent's state from its children's booleans: `true` when all are checked, `false` when none are, `"indeterminate"` otherwise. Pass it as the parent's `checked` and set every child to `value === true` in the parent's `onCheckedChange`; a click on the partial parent then checks all children, and the next click clears them.
  
  Inside an `IGRPForm`, the form owns `IGRPCheckbox`'s value and ignores `checked`. There, build the parent with the `Checkbox` primitive, because the parent's state comes from its children and is not a form value.
  
  The checkbox now has the fixed 4px corner (`--radius-checkbox`), and a checked box uses `--control-checked-border` for its border: `#5F86C6` in dark, so the Atlântico box stays visible against the dark card.
- 2d0c50a: The destructive button is solid red `#B42318` with white text in both themes. It was a light red tint with red text. Its hover is `#961D14`, from the new `--destructive-solid-hover` token. The destructive `Badge`, and the solid destructive colours of `IGRPBadge`, `IGRPAlert`, `IGRPAlertDialog` and `IGRPInfoCard`, use the same fill. In dark, the destructive `Badge` was `#FF9585` at 60 % with white text, which was hard to read.
  
  In dark, `--destructive-foreground` is now white, the text colour on `--destructive-solid`. If an app puts `text-destructive-foreground` on `bg-destructive`, switch the background to `bg-destructive-solid`: in dark, `--destructive` (`#FF9585`) is only for error text, icons and borders.
- 0255696: Um só anel de foco em todos os componentes (DS v3, ticket 02).
  
  - O `tokens.css` traz o utilitário `focus-ring`: contorno de 2 px em `--focus-ring` com 2 px de folga. Usa-se com uma variante, por exemplo `focus-visible:focus-ring`.
  - Os primitivos e os componentes `IGRP*` deixam o halo do shadcn (`ring-3` com `--ring` a 50 %) e a borda colorida ao focar. Passam todos a este anel.
  - O acento da entidade (`--primary`) já não muda o anel. Em cores forçadas o anel continua visível, porque é um `outline` e o browser mantém-no.
  - Nos campos com prefixo (`InputGroup`, `IGRPInputAddOn`, `IGRPInputNumber`, `IGRPInputPhone`), no editor de texto rico e nos cartões de escolha (`FieldLabel` com `Field`), o anel envolve o grupo e o controlo interior não mostra o seu.
  
  Nas apps: uma classe própria com `ring-ring` ou `ring-primary` para foco passa a `focus-visible:focus-ring`.
- 92f9848: The active navigation item and a selected table row now share one mark: the selection tint plus a 2px `--active-bar` on the leading edge.
  
  - `--sidebar-active` is now `var(--sidebar-accent)` (Névoa in light, Marian in dark) instead of a 10% or 18% wash of `--sidebar-primary`. Apps that override `--sidebar-active` keep their value.
  - `IGRPMenuNavigation`: the active section uses `bg-accent` with the bar, and keeps `aria-current="page"`.
  - `IGRPDataTable`: a selected row uses `bg-accent` (was `bg-muted`) with the bar on its first cell, besides the checked box.
  - next-ui sidebar menus: the bar on the active item and on the submenu rail uses `--active-bar`. `--sidebar-primary` was 1.88:1 against the dark sidebar.
- 9937b6e: `IGRPSwitch` accepts `onSave`, an async save that runs the moment the switch changes. While it is pending, the row is `aria-busy` and a `role="status"` line says «A guardar…». When it resolves, the line says «Preferência guardada.» and `onCheckedChange` fires. When it rejects, the switch goes back to its previous value and the row shows the reason: the rejection itself when it is a string, «Não foi possível guardar. Tente novamente.» otherwise. A controlled `checked` that the caller does not update keeps the saved value. The helper text stays visible and described next to an error. Clicks during a save are ignored. With `onSave`, the switch never binds to an enclosing form: a switch that saves on change does not belong in a form with a Save button. New i18n keys: `switch.saving`, `switch.saved`, `switch.saveFailed`.
- 0205405: `/tokens` ships the DS v3 palette (Atlântico) in both themes. `--primary` is Atlântico `#023E8A` with white text in light and dark. The text tokens are Basalto and Névoa, and the selection (`--accent`) is Névoa in light and Marian in dark. In dark, `--destructive` is `#FF9585` and is only for error text, icons and borders.
  
  New tokens: `--focus-ring`, `--active-bar`, `--control-checked`, `--control-checked-border`, `--destructive-solid`, `--link`, `--shadow-raised` and `--shadow-overlay` (a 1px ring in dark), plus the radii `--radius-checkbox` (4px), `--radius-control` (6px), `--radius-inner` (10px) and `--radius-surface` (12px). `--ring` and `--sidebar-ring` are now aliases of `--focus-ring`, and no token was removed. `--font-sans` and `--font-mono` fall back to Atkinson Hyperlegible Next and Mono.
  
  Components that used `text-primary` for text, links or icons now use `text-link`: Atlântico in light (no change) and Névoa in dark, where Atlântico on the dark background was 1.88:1. A `Select` inside an `InputGroupAddon` no longer adds its own dark tint on top of the group's.
  
  A completed `IGRPTextList` item keeps its strike-through but no longer fades to 60 % opacity, which put Atlântico text below 4.5:1.
  
  Every colour changes value, so check custom styling that sat on the old slate palette. Template migration `113-fonts-atkinson-hyperlegible` switches `src/lib/fonts.ts` from Geist to Atkinson Hyperlegible (weights 400 to 800).
- 4dd4e88: Next.js 16 support. The `next` peer range is now `^15.5.0 || ^16.0.0`, and the packages build and test against 16.4.6. Apps on 15.5 keep working.
  
  Template migration `115-next-16` moves the app to `next` 16.4.6 (with `@types/node` 26.6.11 and `@types/react` 19.3.3). It also renames `experimental.browserDebugInfoInTerminal` to `logging.browserToTerminal` in `next.config.ts`, adds `.next/dev/types` and `jsx: "react-jsx"` to `tsconfig.json`, and makes the middleware answer `/api/auth/session` with the preview session under auth bypass. Without that last change, on Next.js 16 in `next dev`, preview mode sent every page back to the home page right after it loaded.
  
  `src/middleware.ts` keeps its name: Next.js 16's `proxy.ts` only runs on the Node.js runtime, and the template's middleware runs on Edge.

## 0.2.0-beta.18

### Patch Changes

- 7f1ad42: Package and build fixes from a review of each package's build:
  
  - `@igrp/framework-next`: `next-intl` is now a peer dependency (`^4.16.1`), not a pinned dependency. The root layout mounts next-intl's provider and the app calls its hooks, so both must use one copy; a version mismatch used to install two and lose the context. Apps already depend on `next-intl`.
  - `@igrp/framework-next-ui`: `lucide-react` is now a peer dependency, as in the design system. The unused `clsx` and `class-variance-authority` dependencies are removed.
  - `@igrp/framework-next-auth`: every `exports` entry has a `default` condition, so resolvers without the `import` condition (`require()` of ESM, CommonJS test runners) find it.
  - `@igrp/igrp-framework-react-design-system`, `@igrp/framework-next-ui`, `@igrp/framework-next`: no `.d.ts.map` files in the package. They pointed at `src/`, which is not published.
  - `@igrp/template-migrator`: the build clears `dist/` first, so files from older builds are no longer published. `yaml` moves to `devDependencies`: only the build scripts use it.
- f8b345c: Accessibility fixes from the WCAG 2.1 AA audit of 2026-11-26:
  
  - `IGRPCombobox` (`showSearch={false}`) and `IGRPMultiSelect` (no search box) can now be operated by keyboard. A visually hidden, read-only search input takes focus, so the arrow keys and Enter reach the list. Selected options carry `aria-checked`.
  - `IGRPInputSearch`: the submit button is named "Pesquisar" (`inputSearch.submit`) when `submitButtonLabel` is not set.
  - `IGRPForm`: the form-level error has `role="alert"`.
  - `IGRPInputAddOn` renders `error` and `helperText`, with `aria-invalid` and `aria-describedby` on the input.
  - The standalone date pickers (single, range, multiple, input) set `aria-invalid` when `error` is set.
  - `IGRPFormList`: an item without `computeLabel` is named "Item {n}" for screen readers (`formList.item`).
  - Data-table modal row actions: the dialog is named by the action label when there is no `modalTitle`. The title is visually hidden, so the layout does not change.
  - `IGRPChat`: each message includes the sender name for screen readers. The composer is labelled (`chat.messageLabel`) and becomes read-only rather than disabled while a reply loads, so it keeps focus.
  - `MenubarTrigger` shows a focus ring.
  - `StepperTrigger` sets `aria-current="step"` on the active step. `IGRPProcessStepper` no longer sets it on the item.
  
  New i18n keys: `inputSearch.submit`, `formList.item`, `chat.assistant`, `chat.messageLabel`.
- f8b345c: Accessibility fixes for the Minor items of the WCAG 2.1 AA audit of 2026-11-26:
  
  - **Screen-reader text:**
    - Every chart renders its values in a visually hidden data table.
    - `IGRPAlert` and `IGRPNotification` start with the severity ("Erro:", "Aviso:", "Sucesso:", "Informação:").
    - The default link text of `IGRPAlert` is "Saber mais" (`alert.link`), no longer "link".
  - **New optional props:**
    - `statusLabel` on options (`IGRPOptionsProps`) gives the select, combobox and multi-select status dot a text alternative.
    - `statusLabel` and `iconLabel` on `IGRPAvatar` override the default status and icon names.
    - `caption` on `IGRPTable`, `IGRPDataTable` and the server data table names the table.
  - **Accessible names:**
    - An icon-only `IGRPBadge` has `role="img"`, so its `aria-label` is announced.
    - The rich-text editor is named "Editor de texto" when no `label` is passed.
    - The file upload progress bar is named after its file.
    - The carousel region has a name.
    - The cookie banner is a named region.
    - Column-visibility items show the column header text when it is a string.
  - **Structure:**
    - `IGRPCardDetails` lists its fields as `<dl>`, not `<h3>`.
    - `IGRPCardDetails` and `IGRPInfoCard` titles are level-2 headings.
    - `StepperTitle` renders a `<span>` (it sits inside the step button).
    - The stepper indicator announces "concluído" and the loading state.
    - The `steps` list is an `<ol>`.
    - Lists carry `role="list"`.
    - The active sidebar item has `aria-current="page"`.
    - `IGRPMenuNavigation` uses `aria-current="true"`.
    - `BreadcrumbPage` is no longer a disabled link.
    - The pagination and breadcrumb ellipsis text is read.
    - `Skeleton` is `aria-hidden`.
    - The time calendars no longer give two elements the same id.
    - Their time fields are labelled "Hora de início" / "Hora de fim".
  - **Keyboard and focus:**
    - `IGRPCopyTo` keeps focus after copying.
    - The "Selecionar tudo" and "Limpar" buttons in `IGRPMultiSelect` work with Enter.
    - A truncated table cell with a tooltip is a focusable button.
    - A disabled step in `IGRPProcessStepper` is disabled.
    - After a failed submit, `IGRPFormList` opens the items that have errors.
  - **Announcements:**
    - The textarea counter is silent until it nears the limit.
    - The data-table empty state is a status message.
    - The file input exposes `aria-required`.
  - **Contrast:** the data-table sort icons now meet 3:1 in light mode.
  
  New i18n keys: `carousel.label`, `inputFile.uploadProgress`, `richText.editorLabel`, `banner.cookieLabel`, `charts.category`, `severity.*`, `alert.link`. The values of `datePicker.startDate` / `endDate` changed to time labels.
- ea46503: Accessibility: the remaining items of the WCAG audit of 2026-11-26.
  
  - **Type change:** `IGRPButton` with an icon size (`icon`, `icon-xs`, `icon-sm`, `icon-lg`) now requires `aria-label` or `aria-labelledby`. TypeScript rejects an icon-only button without a name. The runtime fallback to the icon name stays for JavaScript callers.
  - **Type change:** `labelTrigger` is required on the data-table action buttons and dropdown items, because it is their only accessible name.
  - `SidebarRail` is reachable by keyboard and shows its line on focus.
  - The `Command` search box shows a focus ring.
  - `StepperTrigger asChild` gives a non-button child the button role, a tab stop, and Enter/Space, when the stepper can change step.
  - Invisible 32px hit areas, with no visual change: the sidebar group and menu actions at every width, and the resizable handle.
  - `KbdGroup` renders a `<span>` around its `<kbd>` keys.
- 78722bc: Accessibility fixes found by the Storybook a11y checks:
  
  - `IGRPInputColor`: the format menu button's name includes the visible format ("Formato da cor: HEX"), so speech users can say what they see.
  - `IGRPRadioGroup` with `variant="card"`: each radio is named by its option title and described by its description. The wrapping label did not name the `role="radio"` button. On the selected card the description is darker: muted text on the selected tint was 4.48:1, under the 4.5:1 minimum.
  - `IGRPRichTextView`: the read-only body has `role="document"` instead of TipTap's default `role="textbox"`, which announced it as an unnamed text field.
- 1f7ab30: Charts and `IGRPStatusBanner` fixes:
  
  - `IGRPStatusBanner` shows the badge beside the text. Before, the badge sat on its own line below the text.
  - `IGRPPieChart` colours slices per row in every ring, and the legend lists the rows with the same colours. Before, a pie with `color` painted every slice the same colour, and a pie with several rings had a legend per series that matched no slice. `PieConfig.color` is now ignored and marked `@deprecated`.
  - `IGRPRadialBarChart`: the legend uses `bars[0].color` when it is set, like the bars do. The centre total adds up every row and every bar. Before, it read only the first row. The tooltip lists every bar, not only the first.
  - `IGRPLineChart` formats point labels with `valueFormatter` and the IGRP locale.
  - `IGRPAreaChart` uses the same default `fillOpacity` (0.4) with and without `render`.
  - `IGRPRadarChart` sets `accessibilityLayer`, like the other charts.
  - Props that no chart reads are marked `@deprecated`: `PieConfig.activeIndex`, `RadialBarConfig.minAngle`, `RadialBarConfig.clockWise` and `IGRPRadarChartProps.showGridLines`. The docs for `render` say that pie, radar and radial ignore it.
- f5605ac: `IGRPDataTable` filters, pagination, selection and tooltips:
  
  - New `selection` prop on `IGRPDataTable`: `"checkbox"` or `"switch"` adds a row-selection column with a select-all checkbox in the header.
  - The `dropdown` filter has a "Limpar filtro" item once a value is set.
  - `IGRPDataTableFilterSelect` shows its placeholder when no filter is set. The trigger was empty.
  - Filter descriptors pass `placeholder` to the `select`, `faceted`, `dropdown` and `date` filters, not only to `input`.
  - A column with a `faceted` or `date` descriptor and no `filterFn` now gets `IGRPDataTableFacetedFilterFn` or `IGRPDataTableDateRangeFilterFn`. Before, these filters matched nothing or everything. A column's own `filterFn` still wins.
  - The `dropdown` and `faceted` filters search the option label as well as the value.
  - One click on a `faceted` option toggles it once. The checkbox is visual only, and the option carries `aria-checked`. The trigger uses `size="sm"`, like the other filters.
  - `IGRPDataTablePagination` wraps on narrow screens and hides the first/last buttons below `sm`. An empty table shows `0-0`, not `1-0`.
  - `IGRPDataTablePaginationNumeric` uses smaller page buttons below `sm`, and the page-size select gets a unique `id` instead of the fixed `results-per-page`.
  - `IGRPDataTableCellTooltip` uses `IGRPTooltip`, so it shares the nearest provider instead of mounting one per cell. `IGRPCopyTo` also reuses an `IGRPTooltipProvider` in scope, and the rich-text toolbar's provider is now an `IGRPTooltipProvider`.
  - `IGRPTooltip`'s `delayDuration` now applies inside an `IGRPTooltipProvider` too. Before, a provider in scope ignored it.
- 2a01f0d: - Upgrade `react-day-picker` to 10.0.2. v10 removes the props v9 had deprecated, so an app that passes `fromDate`, `toDate`, `fromMonth`, `toMonth` or `initialFocus` to `IGRPCalendar` must move to `hidden={{ before, after }}`, `startMonth`/`endMonth` and `autoFocus`.
  - Upgrade `@hookform/resolvers` to 7.0.9. `zodResolver` has the same import and signature.
  - `IGRP_ICON_NAMES` follows lucide-react 1.79: 476 icons added, and 57 renamed ones listed under their new names (`Trash2` → `Trash`, `CircleAlert` → `CircleExclamationPoint`, `TriangleAlert` → `TriangleExclamationPoint`, …). `IGRPIcon` still renders the old names, so menus stored with them keep working; icon pickers now offer only the new ones.
- 4ad6a06: - `IGRPRichTextEditor` is focused when an invalid submit lands on it, and is read-only inside a disabled `IGRPForm` or a `useForm({ disabled })` form. It used to stay editable there.
  - `IGRPInputHidden` keeps a caller's `ref`, `onChange` and `onBlur` next to the form binding instead of replacing them.
  - The date pickers render the `error` prop (in a form and standalone) and hide `helperText` while it shows. They accepted it before but never displayed it.
  - `IGRPFormList` binds to any react-hook-form `FormProvider`, like the other fields, instead of only `IGRPForm`.
- a6af114: Light `--destructive` darkens to `oklch(0.52 0.245 27.325)`, so the destructive button and soft destructive text on a selected table row reach 4.5:1 contrast.
  Light `--warning` darkens to `oklch(0.53 0.188 70.08)`, so soft warning text on a selected table row reaches 4.5:1 contrast.
  Dark `--success` lightens to `oklch(0.66 0.194 150.069)`, so soft success text on a selected table row reaches 4.5:1 contrast in dark mode.
  `IGRPDataTableFilterSelect` gives its trigger an accessible name (`dataTable.filterLabel`, overridable with the new `ariaLabel` prop, also read from a `select` filter descriptor).
  Light `--indigo` darkens to `oklch(0.55 0.25 292.717)`, so soft indigo text on a selected table row reaches 4.5:1 contrast.
- f77fd3b: `IGRPAvatar` gives its status dot and icon indicator `role="img"`, so their `aria-label` is valid and read out.
  `CommandSeparator` (and so `IGRPCommandSeparator`, combobox, multi-select and data-table filter lists) renders with `role="none"` instead of cmdk's `role="separator"`, which a listbox may not contain.
  The light `--success` token is darker (`oklch(0.5 0.154 150.069)`, was `0.527`), so soft success text keeps 4.5:1 contrast on a selected or hovered table row.
  `IGRPDataTable`'s generated actions column now has a screen-reader header ("Ações", from the `table.actions` i18n key) instead of an empty `<th>`.
- f77fd3b: `IGRPMultiStepForm` now moves to the first step with a validation error when a submit fails, so an error on an earlier step is no longer hidden.
  `IGRPPdfViewer` inline no longer lazy-loads its iframe, so a viewer below the fold does not show a false load error after the timeout.
  `IGRPImageCropper` now calls `onError` when the image fails to load or the canvas cannot export it, instead of doing nothing.
- f77fd3b: `IGRPInputFile` dropzone with a single file keeps the file already picked when a later drop is fully rejected.
  `IGRPInputFile` default variant clears the file name it shows when the form value is emptied, for example by `form.reset()`.
  `IGRPInputNumber` with `formatOptions` saves the value rounded the way it shows it (fraction or significant digits, `roundingMode`, `roundingIncrement`), so "10,01 €" no longer saves 10.005. Compact, scientific and engineering notation keep the typed value.
  `IGRPInputNumber` writes `null` when the typed text is not a number, so the form no longer submits the previous value.
  `IGRPLookupField` clears the `valueName` field when the user types in the input, so a typed text is no longer saved with the id of an earlier pick.
  `IGRPInputSearch` outside a form runs the caller's `onChange` and `onKeyDown` after its own instead of replacing them.
  `IGRPInputUrl` submits the full URL to a native form through a hidden input; the visible input no longer has `name` or `type="url"`.
- c5939b7: Fixes from the 2026-11-25 audit:
  
  - `IGRPInputSearch`: Enter and the submit button cancel a pending debounced search, so `onSearch` runs once. A pending search is dropped when the field no longer holds its value (a form `reset()`), so stale results do not come back.
  - `IGRPDateTimeInput`: formats what is typed when the form value is `null`.
  - Area chart: with `expanded`, the value axis shows percentages instead of 0–1.
- 82a22d3: `IGRPDataTable` without `getRowId` now clears an uncontrolled row selection when the rows at those positions change (a refetch, the next server page, a delete). The selection was keyed by row index, so it moved to other records and bulk actions ran on rows the user never ticked. Rows that stay the same objects keep their selection. The development warning about `getRowId` now also fires when selection is used. Pass `getRowId` to keep a selection across data changes.
- f31585e: `IGRPInputHidden` always renders `type="hidden"`. Outside a form, caller props were spread after `type`, so an untyped `type="text"` made the field visible. Inside a form it was already safe.
- fda3c7e: `IGRPInputNumber` no longer renders the increment/decrement buttons. The field is a plain input with the same border, focus and error styles as `IGRPInputText`. ArrowUp/ArrowDown still step by `step`, so `step` is no longer deprecated.
  
  `inputClassName` now reaches the `<input>`. Before, the prop was accepted and silently dropped.
  
  The `inputNumber.incrementLabel` and `inputNumber.decrementLabel` i18n keys are unused and marked deprecated. Overrides still compile.
- 7f1ad42: Performance fixes from a review against the Vercel React rules:
  
  - `IGRPDataTable` resolves TanStack state updaters in its reducer, not against the last render's state. Two updates in the same event (for example, toggling two rows in one handler, or a filter change racing a reset) no longer drop the first one.
  - `IGRPInputNumber` and the expanded `IGRPAreaChart` axis reuse the shared `Intl.NumberFormat` cache. Before, an inline `formatOptions` object rebuilt the formatter on every parent render.
  - `IGRPInputPhone` builds the country names once per locale, not once per mounted input.
  - `IGRPSelect` groups options in one pass, not one filter per group on every search keystroke.
  - `IGRPRichTextEditor` skips a second whole-document `getHTML()` when the value it just emitted comes back as the `value` prop.
  - `IGRPFormList` in form mode watches each item's own path, not the whole array. A keystroke re-renders only the item being edited. `renderItem` and `computeLabel` still receive the live item.
- 7b43f45: Data table menus follow the shadcn composition rules:
  
  - The column sort menu and the row action menu put their items in a `DropdownMenuGroup`.
  - The column sort menu no longer ends with an empty separator line.
  - `IGRPList` sizes its unordered bullet with `size-1.5`.
- 8342c98: Spacing now uses `flex` + `gap-*` instead of `space-x-*` / `space-y-*`, following the shadcn rule. Tailwind v4 builds `space-y-*` as a margin on every child but the last, so a hidden or empty last child left a visible blank band.
  
  - `IGRPTextList` (and `igrpTextlistVariants`): the list is `flex flex-col`; `spacing` maps to `gap-1` / `gap-2` / `gap-4`.
  - `IGRPInputFile`: the error list uses `flex flex-col gap-1`. List markers stay.
  - `IGRPModalDialog` header: dropped a no-op `space-y-0`.
  - next-ui: the auth form, the segment error view and the nav-user menu header use `gap-*`.
  
  The `AvatarGroup` primitive keeps `-space-x-2`: the avatars overlap with a negative margin, which `gap` cannot do.
- c412dea: `IGRPSelect` with `showGroup` no longer hides options that have no `group`. They now appear under the "Outros" heading (`i18n.combobox.otherGroup`), as in `IGRPCombobox`. `IGRPTextarea` and `IGRPInputFile` drop a redundant flat `formState.errors[name]` read; nested names already resolved through `fieldState`, so behaviour is unchanged.

## 0.2.0-beta.17

### Patch Changes

- cdec6f6: Accessibility fixes for charts, the process stepper, badges and the add-on input, plus token contrast (WCAG 2.1 AA).

  - Dark `--input` is now opaque `oklch(0.52 0.02 257)` (was `oklch(1 0 0 / 20%)`, 1.73:1). Field borders reach 3.67:1 on `--background` and 3.24:1 on `--card`; the `bg-input/30` field fill stays subtle.
  - Chart series now reach 3:1 against the page background, hue unchanged. Light: `--chart-4` `oklch(0.66 0.17 84.429)`, `--chart-5` `oklch(0.58 0.17 70.08)`, `--chart-8` `oklch(0.63 0.2 130.85)`. Dark: `--chart-1` `oklch(0.53 0.243 264.376)`.
  - Area, line, bar, pie, radar and radial charts with a `title` or `description` render as `role="figure"`, named by the title and described by the description.
  - `IGRPStepperProcess`: a completed step keeps its title as the button's accessible name (visually hidden until hover) and announces "concluído" (new i18n key `stepper.completed`).
  - `IGRPBadge`: the `dot` indicator is hidden from assistive tech, and an icon-only badge without `aria-label` logs a development warning.
  - `IGRPInputAddOn`: the wrapper shows the focus ring when the embedded select or input has focus.

- cdec6f6: Accessibility follow-up:

  - Required labels render the asterisk as `aria-hidden` plus visually hidden "obrigatório" (new `form.required` key), so every labelled control announces it. Date picker triggers and the colour swatch no longer carry `aria-required`, which their roles do not support.
  - `IGRPInputFile` dropzone: the hidden file input is out of the accessibility tree and has no English `aria-label` or `id`; its label no longer opens the file dialog on click.
  - `IGRPCombobox`: removing a chip moves focus to the next chip, the previous one, or the trigger.
  - `IGRPAvatar`: `alt` defaults to `""` (decorative). Pass the person's name when no visible name sits beside it.
  - `IGRPTextList`: completed items announce "concluído".
  - `IGRPLink`, `IGRPBanner` and `IGRPChat` links that open a new tab say so.
  - `IGRPTooltip`: an enabled control is the trigger itself, so its `aria-describedby` points at the tooltip.
  - `IGRPDataTableCellCheckbox` / `IGRPDataTableCellSwitch` take an optional `label`; `IGRPDataTableCellExpander` is named by its visible label.
  - `IGRPDataTablePaginationNumeric` page buttons are named "Página N" (new `dataTable.goToPage` key).

- cdec6f6: Form controls are now announced correctly by screen readers.

  - `IGRPCombobox` is named by its label, standalone and inside a form. Its error, helper text and required state reach the trigger button. With `variant="multiple"` the chips sit below the trigger, and each remove button is labelled "Remover {label}".
  - Date pickers (single, range, multiple) read the label and the selected date together. Standalone pickers link the label when only `id` is given. In a form, range and multiple pickers get the field's id, error and description on the trigger, and the calendar no longer reuses the trigger's id.
  - The `IGRPInputFile` dropzone is a named button, the label points at the file input, and the error is announced.
  - Caller errors (`errorText` on `IGRPFormField`, `error` on `IGRPInputText`, `IGRPSelect` and `IGRPInputSearch`) now set `aria-invalid` and are referenced by `aria-describedby`. `FormControl` only references a description or message that is actually rendered. `FormMessage` takes an optional `message` that overrides the form's own error.
  - `required` sets `aria-required` on select, combobox, multi-select, color, phone, number, every date picker, and standalone checkbox and switch.
  - Helper and error text in number, select and search inputs have ids that the control references.

- 30a1530: Accessibility fixes (WCAG 2.1 AA):

  - `IGRPMenubarTrigger` now shows a focus-visible ring.
  - Rich-text toolbar: one-shot actions (undo, redo, clear formatting, indent, outdent, horizontal rule) and the text colour, font size and special character popover triggers are plain buttons, so they no longer announce a pressed state. Bold, italic, link, table and the other formatting controls stay toggles.
  - `IGRPServerDataTable` keeps its loading status region mounted, so the loading text is announced, and puts `aria-busy` on the table.
  - `IGRPPdfViewer`: load errors are alerts, loading uses an always-mounted status region, the modal description no longer nests `div`s in a `p`, and a new `headingLevel` prop (default `h3`) sets the inline title's heading element. The title looks the same as before.

- 515f41a: `convertValuesToFormData` now sends a cleared field (`null`) and an empty array as `""`, so a multipart edit form can clear a value. Before, the key was left out and the server kept the old value. `undefined` is still skipped. `igrpNormalizeUrl` matches `http://` and `https://` case-insensitively, so `HTTPS://host` is no longer turned into the in-app path `/HTTPS://host`.
- 7085b88: `IGRPButton` keeps keyboard focus while `loading`. It uses `aria-disabled` instead of native `disabled` and cancels clicks, so `onClick` does not run and a `type="submit"` button does not submit its form, by click or by Enter in a field. `disabled` still sets native `disabled`. Tests that asserted `toBeDisabled()` on a loading button should check `aria-disabled="true"` instead. `IGRPAlertDialog` uses `IGRPButton loading` for its pending action again.
- a85c4b3: Composition fixes. Old props keep working and are marked `@deprecated`.

  - `IGRPFormList` takes `mode="form" | "standalone"` and warns in development when `value`/`onChange` are passed inside a form, where they are ignored. `IGRPStandaloneList` is no longer scheduled for removal.
  - `IGRPAlertDialog`: new `trigger` slot; an `onAction` that returns a Promise keeps the dialog open, with the button loading, until it settles. `iconPlacement="end"` now shows the icon at the start instead of hiding it. Data-table alert actions are built on it.
  - `IGRPDataTable` and `IGRPServerDataTable` take a `toolbar` slot. `isServerSide`, `serverFilterComponent`, `isNumericPagination` and `pageSizePagination` are deprecated.
  - `IGRPPageHeader` takes `backButton` (an element) in place of the 11 `backButton*` props.
  - `IGRPStepperProcess`: per-step `status` and `disabled`; `aria-current` follows `currentStep`; `children` can be a node.
  - `IGRPInputSearch`: `debounce`, `startAdornment` and `submit`.
  - `IGRPTabs` and `IGRPMenuNavigation` take `ReactNode` labels and a per-item `badge`. The menu-navigation provider exposes the active section and actions, with controlled `activeSection`/`onSectionChange`.
  - `IGRPStatsCard`: `iconAppearance` and `iconShape` always colour the icon by `iconVariant`. `IGRPStatsCardMini` now rejects the props it overrides at the type level.
  - `IGRPChat`: `onSend` adapter, `initialMessages`, `renderMessage` and `onAction`. Replies without a `type` render as text instead of an empty bubble.
  - `IGRPMultiStepForm`: controlled `step`/`onStepChange`.
  - Horizon contexts use React 19 `use()` and `<Context>`.

  Behaviour changes to check:

  - An `IGRPAlertDialog` whose `onAction` returns a Promise stays open, with the action loading, until the promise settles. On reject it stays open and the error is rethrown. While pending, both buttons are `aria-disabled` and keep focus.
  - `IGRPDataTable` without `showPagination` renders every row in client mode, where it used to stop at 50. It warns in development above 500 rows.
  - `badge={null}` (tabs, menu navigation) and `backButton={null}` (page header) hide the element instead of falling back to the deprecated props.
  - `IGRPTooltip` always wraps its child in a `Slot`, and a disabled child keeps its focusable fallback even under a trigger that passes `disabled={false}`.
  - Lazy chart skeletons take the chart's `size`, `height` and `width` instead of a 16:9 box.
  - `IGRPStatsCard` without `iconAppearance` renders as before, except that a background without a shape, or a shape without a background, now colours the icon by `iconVariant`.

- 1b55409: `IGRPDataTable` row selection can be read and controlled.

  - `rowSelection` + `onRowSelectionChange` control it in TanStack's shape (`{ [rowId]: true }` and an updater callback, so `useState`'s setter fits). `onRowSelectionChange` alone observes an uncontrolled table.
  - `onSelectionChange(rows)` receives the selected rows' data on every change, not on mount.
  - Behaviour change: `IGRPDataTableHeaderRowsSelect` now selects and clears the current page only, matching the checked state it already showed. It used to select every row across all pages.

- 96be066: lucide-react 1.x is supported: the peer range is `^0.577.0 || ^1.0.0`.

  - `IGRPIcon` reads both icon-module shapes (0.x `__iconNode`, 1.x `__iconData`). Before, every lazily loaded icon rendered empty on 1.x.
  - `IGRPIconObject` leaves out the 18 brand icons lucide 1.x removed (`Github`, `Facebook`, `Slack`, …), so a picker never offers a name that renders the unknown-icon glyph. They still render by name on 0.x.
  - `IGRPDataTableCellDate` with the deprecated `dateFormat` now formats timestamps in the `IGRPI18nProvider` time zone (or `dateOptions.timeZone`), as the `Intl` path already did, instead of the runtime zone. Adds `@date-fns/tz`.

- 8c833b6: Performance fixes from a React/Next.js review, plus two data-table bugs:

  - **Data table:** the text filter, sort arrows, expand chevron, row checkbox and switch, and the clear-filters button no longer freeze when `columns` is memoized. The React Compiler was caching TanStack getters on objects whose identity never changes; those files now opt out with `"use no memo"`.
  - **Data table:** without `showPagination`, client mode now renders every row. Before, rows after the 50th were cut off and no controls were shown to reach them. Server mode is unchanged.
  - **Data table:** typing in the text filter runs the filtering in a transition. `onQueryChange` no longer fires again when the parent passes a new inline callback. Date-range and faceted filters parse their value once per change instead of once per row.
  - **React Compiler:** files that create a context are compiled now (sidebar, tooltip, form, chart, carousel, stepper, toggle group, i18n context). `Calendar`, `IGRPChat` and `IGRPImageCropper` no longer bail out. Dragging the cropper no longer re-renders the component.
  - **Bundle:** `IGRPInputPhone` loads its flag set lazily (about 58 KB gzipped). `IGRPAreaChart` loads recharts lazily, like the other charts.
  - `Intl` number and date formatters are cached and reused. `IGRPMultiSelect` groups options in linear time, and `IGRPSelect` normalizes labels once per `options`. `IGRPForm` keeps a stable context value.
  - `SidebarMenuSkeleton` no longer uses `Math.random()`, which caused a hydration mismatch.

## 0.2.0-beta.16

### Patch Changes

- 6271fe4: Data table, input and chart fixes.

  - `IGRPDataTable` shows the pagination when the row count exceeds the current page size or the smallest option, so a `defaultPageSize` below every option (or empty `pageSizeOptions`) no longer hides rows past the first page.
  - In server mode (`onQueryChange`), `IGRPDataTable` no longer jumps back to page 1 while `rowCount` is `0` during a refetch.
  - `IGRPServerDataTable` shows the pagination while `totalElements > 0`, so an empty page past the end (after a delete) keeps the way back.
  - Row actions in the dropdown (3 or more) keep `disabled` and show `icon`. A disabled link item does not navigate, and a disabled alert or modal item does not open its dialog.
  - Sort, expand and pagination buttons in the data table, and the filter's clear button, are `type="button"`, so they no longer submit an enclosing form.
  - `IGRPInputPhone` writes `""` when cleared (it wrote `undefined`, so `useWatch` brought the default back).
  - `IGRPInputUrl` writes `""` for an empty address instead of a bare `"https://"`, and a protocol typed or pasted into the address, in any case (`HTTPS://`), replaces the selected one instead of doubling it.
  - `IGRPInputTime` and `IGRPInputPassword` render an empty `value` for an unset field instead of switching between uncontrolled and controlled.
  - `IGRPSelect` search ignores accents ("sao" finds "São Vicente"), clears when the dropdown closes, and shows "Nenhuma opção encontrada." when nothing matches.
  - `IGRPPieChart` keeps an explicit `0` for `startAngle` / `endAngle` (`endAngle: 0` was replaced by 360).
  - The pie and radial chart legend fallback for a row without a name is the new catalog key `charts.itemFallback` ("Item {index}"); it was hardcoded English.
  - `IGRPMenuNavigation` escapes the section id in its scroll lookup, so an id with quotes or other CSS-special characters no longer throws.
  - `IGRPInputNumber`: no behaviour change, but note that a cleared field is `null`, and `z.coerce.number()` turns it into `0`. A required number needs `z.number({ error })` (not coerce), or a `z.preprocess` that maps `null` to `undefined`.
  - `igrpColorText` returns the coloured text class (`text-success`), not the near-white on-fill foreground, so status dots in `IGRPSelect`, `IGRPCombobox` and `IGRPMultiSelect`, and `IGRPLink` without a variant, are visible on a light background again.
  - `IGRPLineChart`, `IGRPAreaChart`, `IGRPRadarChart`, `IGRPPieChart` and `IGRPRadialChart` keep their `size` height instead of growing 40 px per data point (a year of daily points made a 14,630 px chart). Only the horizontal bar chart still grows with its rows.
  - `IGRPAreaChart` gradient ids are unique per chart and safe for any `dataKey`, so two area charts with the same `dataKey` no longer share one gradient, and a `dataKey` with spaces no longer breaks the fill.
  - An explicit `0` is kept for `fillOpacity` (area, radar), `strokeWidth` (line, radar), `labelOffset` (line) and `cx` / `cy` (pie).
  - `IGRPFormList` inside a disabled `IGRPForm` disables its add button. In standalone mode `renderItem` always gets its `onChange`, also without `defaultItem`, and rows that arrived through `value` keep their identity when one is removed.
  - `IGRPRichTextEditor`: a link typed without a scheme (`www.gov.cv`) gets `https://` instead of becoming a relative link, and an address the editor refuses keeps the popover open with "Endereço inválido." (new catalog key `richText.linkInvalid`).
  - `IGRPInputColor` in a form shows an empty swatch and value for an unset or `null` field, instead of `#000000` or the previous colour.
  - Area and bar charts work with any `dataKey`: the colour variable name is sanitized the same way in the chart style and in the series (`"Receita Total"` becomes `--color-Receita_Total`), so a key with spaces or dots is no longer drawn black with an invisible legend swatch. `ChartStyle` also strips `<`, `>`, `;`, `{` and `}` from colours, so a key or colour cannot close the `<style>` tag.
  - `IGRPFormList` in standalone mode no longer repeats a React key when the parent appends a row after one was removed from a list that arrived through `value`.
  - `IGRPInputColor`: after the field is cleared, picking the colour it held before is written again (the native picker kept that colour, so the browser reported no change).

- 53feae2: Data table and form input fixes.

  - **Clearing now writes `null`.** `IGRPInputNumber` writes `null` to the form when cleared (it wrote `undefined`, so `useWatch` brought the default back), and `IGRPDatePickerSingle` / `IGRPDatePickerRange` write `null` when the selected day is clicked again. Schemas for these fields need `.nullable()`, or `.nullish()` for a number whose untouched default is `undefined` (`z.number().optional()` now fails on a cleared field). Don't validate a required number with `z.coerce.number()`: it turns the cleared `null` into `0`, which passes `.min(0)`. Use `z.number({ error })`, or map `null` to `undefined` with `z.preprocess` before coercing. A form-bound `IGRPInputNumber` also calls `onChange(undefined)` on clear, as documented.
  - `IGRPInputNumber` without `formatOptions` reads the locale decimal comma: pt-PT "1,5" is 1.5, not 15.
  - `IGRPDatePickerRange` and `IGRPDatePickerMultiple` can be cleared by a controlling parent passing `date={undefined}`.
  - `IGRPDataTableDateRangeFilterFn` reads date-only cells at local midnight and includes the whole last day, so rows no longer drop out of range west of UTC or when they carry a time.
  - `IGRPDataTable` moves back to the last real page when `data` shrinks under the current one, and keeps the pagination (with its page-size selector) while the row count exceeds the smallest page-size option.
  - Numeric pagination no longer shows ellipses when every page fits.
  - `IGRPInputFile` applies `maxFiles` across drops: files past the limit go to the rejected list.
  - `IGRPDataTableCellAmount` renders nothing for a non-numeric value instead of "NaN", and `formatStyle` no longer accepts `"unit"` (it always threw).
  - Removed unused exports: `formatDateRange`, `parseStringToRange`, `IGRPCellType` and `IGRPCellConfig`, plus the unimplemented `cellType`, `variants`, `format`, `currency` and `href` fields on `IGRPAccessorColumnDef`. Render cells with `cell`.

- 6271fe4: The rich-text link box treats `host:8443/path` as a host with a port and adds `https://`, instead of reading `host:` as a scheme and rejecting the link.

  `ChartContainer` cleans its `id` the same way as series keys before using it in the chart's CSS selector, so an id with spaces or quotes no longer drops every colour in the chart, and an id containing `</style>` cannot close the style tag.

## 0.2.0-beta.15

### Patch Changes

- 2c6b197: `IGRPStepperProcess` mounts its own tooltip provider. It threw "Tooltip must be used within TooltipProvider" when the app-level provider came from a different copy of the design system or radix-ui.

## 0.2.0-beta.14

### Patch Changes

- b8416ce: Rich text: stored or pasted links can no longer set their own `class`, `rel` or `target`. `IGRPRichTextView` and `IGRPRichTextEditor` now always render links with `target="_blank"` and `rel="noopener noreferrer nofollow"` and drop any `class`, so stored HTML can't lay an invisible full-page link over the app. Links made with the editor are unchanged. `IGRPRichTextView`'s empty check also no longer freezes on a body made of many unclosed `<` characters.

## 0.2.0-beta.13

### Patch Changes

- fbfe3bb: `IGRPDatePickerMultiple`: clearing a field that has a default value now clears it. The clear button used to write `undefined`, which react-hook-form treats as unset, so the default dates came back. It now writes `null`; validate with `z.array(z.date()).nullable()`.

## 0.2.0-beta.12

### Patch Changes

- 012c0bc: Data table filters: `IGRPDataTableFilterFaceted` now scrolls when it has many options (it had no `CommandList`, so the popover grew past the screen), and `IGRPDataTableFilterSelect` caps its list at the same height as `IGRPDataTableFilterDropdown` instead of filling the viewport. `IGRPDataTableClientFilter` accepts a `className` for its wrapper.

## 0.2.0-beta.11

### Patch Changes

- 612c6a4: `IGRPAccordion` items take `action`, rendered beside the trigger; clicking it does not toggle the item. The `AccordionTrigger` primitive takes `headerAction` for the same slot.
- 7e19a20: `IGRPAccordion` items take `count` (a pill; `0` renders), `badgeIcon` and `badgeColor` (a soft-colour chip before the title), and `empty`, `emptyIcon`, `emptyLabel` (an empty state that replaces `content`; on by default when `count` is `0`).
- 6e83c1f: `IGRPAccordion`: new `type="multiple"` (with `defaultValue="all"`) to keep several items open, and an optional `value` per item so items whose titles collide stay independent. `type="single"` stays the default and behaves as before.
- cc094df: `IGRPDataTableButtonLink`: with `href` and `disabled`, it now renders a disabled button instead of a link that still navigated.
- f3a0836: `IGRPDataTable`: cells now truncate below `lg` and wrap from `lg`. Mark a column with `meta.isActionsColumn` to keep it on one line and shrink it to fit; the generated `actions` column already is. `meta.cellClassName` replaces a column's default cell classes. New `layout` prop: `"fixed"` honours `ColumnDef.size`. Column `meta` is typed as `IGRPDataTableColumnMeta` and still accepts the app's own keys. Existing consumers with no `meta` see three changes: body cells wrap from `lg` instead of truncating, headers can wrap from `lg`, and the generated actions column drops its inline width and shrinks to fit.
- 9ad547a: `IGRPDataTable`: new `getRowId` prop; without it, expanded rows followed the row index and opened a different record when `data` was reordered or replaced (server-side sorting or paging, a refetch). Warns in development when `renderSubComponent` is used without it.
- 085f2e4: New `isIconOnlySize(size)` helper.
- 67a1af8: New `IGRPButtonLink`: a button-shaped `next/link` that shows a spinner while the target route loads, renders a real disabled `<button>` when `disabled`, and takes `tooltip`, `tooltipSide` and `tooltipAlign`. With an icon size, `label` becomes the tooltip and accessible name instead of visible text. New `IGRPLinkPendingIcon` exposes the spinner for custom link controls. The `next` peer dependency is now `^15.3.0`, the first version with `useLinkStatus`.
- cdda07f: New `IGRPTooltip` and `IGRPTooltipProvider`. The tooltip opens over a disabled control, on hover and keyboard focus. Data-table row actions use it, so their tooltips now also open when the action is disabled. A labelled trigger, including every existing data-table row action, is wrapped in an `inline-flex` span, and Radix's `aria-describedby` and `data-state` now sit on that span instead of the button.
- 431d491: New `IGRPLookupField`: an input whose value is picked through an adjacent button (`onLookup`) rather than typed. With `valueName` it renders the hidden value input and shows that field's validation error under the visible one. `onClear` adds a clear button that writes `null` to both fields. `inputDisabled` and `lookupDisabled` are independent, `lookupDisabledReason` shows a tooltip over the disabled button, and `loading` swaps its icon for a spinner.
- 60aace1: New `IGRPMultiStepForm` wizard with `IGRPMultiStepFormHeader`, `IGRPMultiStepFormSteps`, `IGRPMultiStepFormFooter`, `IGRPMultiStepFormPrevious`, `IGRPMultiStepFormNext`, `IGRPMultiStepFormSubmit` and `useIGRPMultiStepForm`. A step cannot be left until it validates: `onStepValidation`, or inside `IGRPForm` the default `form.trigger(step.fields)` followed by clearing errors on fields outside the step (outside a form it resolves true). A step's optional `description` renders under its title in the header. `blockingMessage` disables Next and shows why; it requires an `IGRPForm` ancestor. Transitions are CSS under `motion-safe`; there is no `motion` dependency.

  `StepperIndicator` takes an opt-in `variant` (`ring` or `number`); without it the indicator is unchanged in size. `IGRPStepperProcess` does not use these primitives and is unchanged. Apps that render the exported `StepperIndicator` and `StepperSeparator` directly see three changes: completed steps move from the primary to the success colour (`step-complete` token), the separator after the active step turns `bg-step-active` instead of muted, and the active indicator's text uses `step-active-foreground` instead of `muted-foreground`.

- 5e57d6b: `IGRPDataTablePaginationNumeric`: the page-size select now has an accessible name. Its `aria-label` was on the Select root, which renders no element, so it never reached the trigger.
- 6c46541: New `IGRPServerDataTable`, a controlled, server-paginated table. The parent owns `pagination` (`IGRPServerPaginationState`) and gets `onPaginationChange(pageIndex, pageSize)`. Sorting is manual only when `sorting` and `onSortingChange` are both given. The pagination bar shows whenever there are rows and stays interactive while `isLoading`. Also takes `paginationType`, `layout` and `getRowId`; expanded rows follow the record only with `getRowId`, otherwise the row's index in `data`.
- a92baf1: New semantic step tokens: `step-active`, `step-complete` and their foregrounds.
- 01b6fc8: `StepperIndicator`: new opt-in `variant` (`number`, `size-8`; `ring`); without it the indicator is unchanged. `StepperSeparator` positions itself from the indicator variant, and active/completed states use the step tokens. The active indicator no longer renders muted text on the primary background.
- 2ee2b3b: `IGRPTextarea`: new `showCounter`, `showProgress`, `warnAt` and `enforceMaxLength` props. With `maxLength`, the form value is now truncated to the limit even when it arrives through `setValue` or `reset`, and the field becomes dirty; pass `enforceMaxLength={false}` to keep the old behaviour. Without `showCounter`, nothing changes visually. A caller's `aria-describedby` is now joined with the helper, error and counter ids instead of replacing them.
- f6d746e: `IGRPForm`: `children` can be a function of the form instance (`(form) => …`), which re-renders on `form.watch(...)`. New props `reValidationMode` (passed to react-hook-form as `reValidateMode`) and `showInlineError` (default `true`; `false` drops the submission error banner). A thrown `onSubmit` is no longer logged to the console when `onError` is set. `formRef` is documented as imperative-only.

  `IGRPInputText`: `type` also accepts `"url"`, `"tel"` and `"search"`.

  `IGRPFormField`: `control` is optional and falls back to the surrounding form context. It now accepts a typed `Control<MyValues>` without a cast.

## 0.2.0-beta.10

### Patch Changes

- 3a658e4: Fix accordion and `IGRPFormList` rows clipping content that appears after the row opens (upload results, validation messages, conditional fields). The content body no longer keeps the height measured on open. Consumers can drop the `[&_[data-slot=accordion-content]>div]:h-auto` workaround.

  Restore open/close animations on Radix-based primitives. `tokens.css` now maps the `data-open:` / `data-closed:` variants to Radix's `data-state="open" | "closed"` (ADR 0006), so dialog, sheet, drawer, popover, hover-card, select, menu and accordion animations and the open-trigger highlights apply again. Requires the app to import `/tokens`.

- 27bad4f: Prevent deprecated Headline `roleColor` and `color` props from reaching the DOM in older generated pages. Continue supporting styling through `className` and `headlineContentClassName`.

## 0.2.0-beta.9

### Patch Changes

- 648978e: Inactive sidebar items no longer render with the active background. The `data-active` variant in `tokens.css` matched `data-active="false"`, so every `SidebarMenuButton` and `SidebarMenuSubButton` looked selected.

## 0.2.0-beta.8

### Patch Changes

- 654da38: Build: copy `src/*.css` into `dist/` with `--flat`. On Linux, `cpy` kept the `src/` folder (`dist/src/tokens.css`), so the `./tokens` export resolved to nothing and Tailwind failed to load it; Windows builds were unaffected.

## 0.2.0-beta.7

### Patch Changes

- 4f76619: Fix mouse-wheel scrolling in IGRPCombobox option lists inside modal dialogs without disabling the dialog's background scroll lock.
- 6cfc2ec: Read the remaining hardcoded labels from the i18n catalog (pt-PT, en, fr): data-table pagination, range-filter labels and not-available text, user-avatar and status labels, chat image alt, image-cropper alt and placeholder, PDF viewer frame title, dialog footer close and spinner label. Props that already override a label still win.
- 729823c: The combobox's heading for ungrouped options (`combobox.otherGroup`) and `CommandDialog`'s default screen-reader title and description (`commandDialog.title` / `commandDialog.description`) come from the i18n catalog instead of English literals. `command.tsx` is now a `"use client"` leaf.
- 9b77c9c: Dates, file sizes, chart values and phone country names now follow the `IGRPI18nProvider` locale: date pickers and the data-table date cell pass the matching date-fns locale, `IGRPInputFile` formats sizes with `Intl` units, chart axis and tooltip values use compact `Intl` notation (`formatChartValue` takes an optional `locale` third argument), and `IGRPInputPhone` lists country names in the locale. `formatDateToString`, `formatDateRange`, `parseStringToDate`, `parseStringToRange` and `parseDateInput` take an optional date-fns `locale`. The calendar only trusts a consumer locale's code for `Intl` when it carries a region. `formatChartValue`'s default output is now localised (pt-PT by default, e.g. "2,5 mil" instead of "2.5K"), and values under 1000 keep up to two decimals. `IGRPDataTableCellAmount` no longer defaults to USD: without `currency`, a `currency` cell renders as a plain number.
- 5f4709e: Phone country names localize only after hydration; pagination and breadcrumb ellipsis sr-only text comes from the i18n catalog (`pagination.morePages`, `breadcrumb.more`).

  The breadcrumb `<nav>` takes its accessible name from the new `breadcrumb.label` catalog key instead of the English "breadcrumb".

- 2e48ad1: Add `timeZone` to `IGRPI18nProvider` with a `useIGRPTimeZone` hook and an `igrpIsDateOnly` helper. Data-table date cells and the PDF viewer format timestamps in the provider zone, and date-only strings keep their calendar day.
- 18dfab2: Primitive and Horizon default strings (dialog/sheet close, sidebar, carousel, pagination, stepper, copy-to, calendar time labels, data-table filter placeholder, input add-on, pagination nav label) now come from the i18n catalog in pt, en and fr. Props still override.

## 0.2.0-beta.6

### Patch Changes

- 9da2fa9: Fixes from a source audit of the consumer skill.

  - **Data table:** `createIGRPColumnHelper().accessor()` now returns a real `ColumnDef`, so helper-built columns go straight into `columns` without a cast. `modal` and `custom` row actions now work when actions collapse into the dropdown (more than 2): a modal opens with a working `close`, and a custom element becomes the menu item and runs its `onClick`. Before, both were silently discarded. Row-action dialogs take their Cancel/Confirm text from the i18n catalog (`alertDialog.cancel` / `alertDialog.action`). The modal row action no longer shows a Confirm button with no handler. `pagination.defaultPageSize` is now honoured.
  - **Forms:** changing `resetKey` on `IGRPForm` now resets values, dirty state and the global error to the current `defaultValues`, as its JSDoc always said. `convertValuesToFormData` appends each file of a `FileList` or `File[]` as binary and serialises nested objects as JSON (it used to write `"[object …]"`). `IGRPSelect` no longer defaults its `label` to "Select an option". Its placeholder, the combobox placeholder and the range/multiple date-picker placeholders now come from the i18n catalog. `IGRPCheckbox`, `IGRPSwitch` and `IGRPInputColor` now show the `error` prop as the message in form mode.
  - **Charts:** `valueFormatter` now reaches the tooltip, through a new optional `valueFormatter` on `ChartTooltipContent`. Bar and area charts honour each series' `stackId`, and bar charts each series' `radius`. Radar `gridFilled` now fills. `categoryKey` is optional on pie, radar and radial-bar charts.
  - **Horizon:** `IGRPAlertDialog` defaults to the variant's icon. `IGRPNotification`'s close button dismisses it and calls a new `onClose`. `IGRPStatsCard` renders `value={0}`. `IGRPPageHeader` without `name` no longer renders `id="h-undefined"`. The deprecated `IGRPText` `variant` no longer leaks to the DOM. Several hard-coded English strings now come from the catalog, through new keys `chat.description`, `chat.you`, `pdfViewer.close`, `pdfViewer.openInNewTab`, `loadingSpinner.label`, `menuNavigation.title`, `toast.*`, `videoEmbed.invalidUrl`, `table.actions`, `dataTable.expandRow`/`collapseRow`, `inputSelect.placeholder` and `combobox.placeholder`. They cover the chat, PDF viewer, spinner, section nav, promise toasts, video embed, `IGRPTable` and the row expander. `IGRPNotification` and `IGRPStatusBanner` no longer render placeholder copy.

## 0.2.0-beta.5

### Patch Changes

- c9accaa: i18n: English and French string catalogs (`IGRP_I18N_DEFAULTS_EN`, `IGRP_I18N_DEFAULTS_FR`) with a parity test against `IGRP_I18N_DEFAULTS_PT` (the renamed `_PT_PT`, kept as a deprecated alias). `IGRPI18nProvider` accepts a full catalog or a partial override (`strings`) over a `base`, merged generically. The calendar's date-fns locale and the chart tooltip's number formatting follow `useIGRPLocale()`.
- 98a54c8: Horizon inputs inside a react-hook-form no longer let caller props break the form binding.

  - A caller `onChange` or `onBlur` now runs after the field's own handler instead of replacing it. Before, `<IGRPInputText onChange={…} />` or `<IGRPTextarea onChange={…} />` disconnected the input from the form: it showed the keystroke, the form never received it, and the value snapped back. A caller `onBlur` did the same to touched state and `mode: "onBlur"` validation in text, textarea, password, time, url, search, phone, file, checkbox and switch. `IGRPInputNumber` ignored a caller `onFocus` / `onBlur` altogether and never marked the field touched. It now does both.
  - A caller `value` / `defaultValue` (text, textarea) or `checked` / `defaultChecked` (checkbox, switch) no longer overrides the form's value. Inside a form, the form is the source of truth.
  - Every form-bound input now hands `field.ref` to a focusable element, merged with any caller `ref`, so `shouldFocusError` focuses the first invalid field on submit. Before, only `IGRPInputHidden` did. Radio groups focus the checked radio, or the first enabled one.
  - `IGRPSelect` and the date pickers mark the field touched when their dropdown closes, as `IGRPCombobox` and `IGRPMultiSelect` already did. A caller `onOpenChange` on `IGRPSelect` no longer replaces its internal open state.
  - `IGRPDatePickerMultiple` opens again. Its trigger dropped the props `PopoverTrigger` passes it, so clicking it did nothing.

## 0.2.0-beta.4

### Patch Changes

- da195d9: Combobox, multi-select and date-picker (single/range) triggers now use the `border-input` token, matching `IGRPInputText` and `IGRPSelect`. They previously inherited the outline button's lighter decorative `border-border`.

## 0.2.0-beta.3

### Patch Changes

- 6e5a30d: - next-auth: fix the post-login redirect dropping the app's `basePath` under basePath deployments (relative callback URLs are no longer double-prefixed; same-origin absolute URLs outside the basePath now go to the app home).
  - design-system: fix `IGRPTabs` / `Tabs` — the selected tab is now styled in every variant, the `underline` indicator is visible, `pills` uses the correct foreground colour, and vertical tabs report the right orientation.
  - design-system: tabs scroll arrows no longer mount/unmount while scrolling, reduced motion is respected, and `IGRPTabItem` gains `ariaLabel` and `keepMounted` while its `className` is now applied.

## 0.2.0-beta.2

### Patch Changes

- 9e66088: Restore props removed since 0.1.x as `@deprecated` shims, so apps written against 0.1.0-beta.126 compile and render again. They will be removed in the next release.

  - `IGRPRadioGroup`: `size` and `gridSize` are accepted again but have no effect. `variant="outline" | "soft"` renders as `"default"`.
  - `IGRPAvatar`: `size` is used as `scale` when `scale` is unset (`"default"` → `"md"`), and it no longer reaches the primitive.
  - `IGRPButton`: `iconSize` is accepted but has no effect (the icon is sized by `size`).
  - `IGRPInputColor`: `showHexValue` is an alias for `showFormatValue`.
  - `IGRPInputNumber`: `onChange` is declared with method syntax, so `(value: number) => void` handlers compile again.
  - `IGRPDataTableCellDate`: `dateFormat` (a date-fns pattern) takes precedence when set.
  - `IGRPModalDialogContent`: `showCloseButtonClassName` is applied to the close button.
  - `IGRPModalDialogDescription`: `name` is rendered when there are no children.
  - `IGRPStandaloneList` / `IGRPStandaloneListProps` are exported again as a wrapper over `IGRPFormList`'s standalone mode.

  `IGRPDataTableCellDate` and `IGRPDataTableCellAmount` now default `language` to the `IGRPI18nProvider` locale (`pt-PT`) instead of `en-US`, which restores the dd/MM/yyyy dates of 0.1.x.

  Removed: the `IGRPGridSize` type and `igrpGridSizeClasses` export (deprecated grid-size layout). `IGRPInputPassword`'s deprecated `IGRPGridSize` prop is now typed as `string`.

## 0.2.0-beta.1

### Patch Changes

- 45d1285: Close out the remaining design-system review findings.

  - **`IGRPInputSearch` composed with `InputGroup`.** The leading icon and submit button were absolutely positioned over a `relative` wrapper, with `ps-6.5` / `pe-9` padding reserved on the control by hand. They are now `InputGroupAddon`s, and the border, focus ring and `aria-invalid` styling come from `InputGroup` instead of being re-implemented on the input.
  - **New `--ring-invalid` token.** `IGRPInputNumber` and `IGRPInputPhone` were the last two Horizon components carrying `dark:` overrides (`dark:ring-destructive/40`), which the package's own policy restricts to the Primitives layer. The light/dark alpha step now lives in `tokens.css` as `--ring-invalid` (destructive at 20% / 40%), so the components use a single `ring-ring-invalid` and the Horizon layer is free of `dark:` entirely.
  - **`space-y-*` → `gap-*`** in the three calendar time pickers, `IGRPChat` and `IGRPAlert` (16 occurrences). The remaining five are legitimate: `flex` would break list markers on `list-disc` lists, and one is an inert `space-y-0` under `display: contents`.
  - **Valid table markup.** The data table's trailing spacer was a `<tbody>` forced to `display: table-row`; it is now a `<tbody>` containing one spacer `<tr>`.
  - **`"use client"` added** to the ten Horizon/Custom components that were missing it (`dropdown-menu`, `menubar`, `sidebar`, `card`, `container`, `stats-card`, `field-description`, and the three `custom/` components). All are reached through the `"use client"` barrel today, so this changes nothing at runtime — it removes a latent break if a subpath export is ever added.

  Snapshot baselines updated for the affected components. The visual suite is 483/483 across 78 suites, verified stable over two consecutive runs.

- e84e8d6: Fix checked styling on radios, checkboxes, switches and radio-card labels.

  The primitives style checked state with `data-checked:` / `data-unchecked:`, but
  they wrap Radix, which only emits `data-state="checked" | "unchecked"` — so the
  radio fill, the checkbox fill, the switch thumb position and the `FieldLabel`
  selected surface never applied. `tokens.css` now widens both variants to also
  match `data-state` (ADR 0002). Apps that import `/tokens` pick this up on their
  next Tailwind build; no code changes needed.

- 6fc5bad: Fix `CommandItem` rendering every row as highlighted, and drop the grey fill
  from `CommandInput` in light mode.

  - cmdk 1.1 renders `data-selected="false"` on unselected items. Tailwind v4's
    bare `data-selected:` variant matches whenever the attribute is present, so
    `data-selected:bg-muted` painted every item, and highlighted and
    non-highlighted rows looked the same. The item, its icons and
    `CommandShortcut` now key on `data-[selected=true]:`. This affects every
    `Command` surface: the command palette, `IGRPInputCombobox` and the data-table
    filter.
  - `CommandInput` filled its box with `bg-input/30`. Upstream sizes that for a
    near-white `--input`, but ours is 0.64 for WCAG 1.4.11, so it read as a grey
    slab. Light mode is now transparent with a `border-border` edge. Dark mode
    keeps `InputGroup`'s `dark:bg-input/30`.

- 6fc5bad: Restore the light `--border` and `--sidebar-border` tokens to `oklch(0.929 …)`.

  The WCAG pass on 2026-09-14 darkened `--border`, `--input` and `--ring` to 0.64
  together. WCAG 1.4.11 (3:1 non-text contrast) applies to the boundaries that
  identify a control, and the form controls draw theirs with `--input` / `--ring`,
  which stay at 0.64. `--border` is decorative: separators, card edges, table rules,
  and the base `* { border-color }`. At 0.64 every divider in the app became a
  heavy dark line. Dark mode is unchanged.

- 1eadf0f: Fix the public type surface for `node16`/`nodenext` consumers, and gate it.

  Every relative specifier in the emitted declarations was extensionless — all 169
  of them in `dist/index.d.ts`, 333 across the package. The package is
  `"type": "module"`, so under `moduleResolution: "node16" | "nodenext"` those
  declarations are unresolvable, and `skipLibCheck: true` (near-universal) hides
  the resulting TS2835 while **every exported type silently degrades to `any`**.
  Measured on the real build, with `skipLibCheck: true`:

  ```ts
  import { IGRPButton } from "@igrp/igrp-framework-react-design-system"
  IGRPButton({ totallyMadeUpProp: 12345 }) // tsc exited 0
  ```

  The same probe under `moduleResolution: "bundler"` correctly raised TS2353,
  which is why this survived review: `templates/demo-v1` uses `bundler`, so the
  defect was invisible in-repo and only reached external consumers.

  The 786 source specifiers now carry `.js` (the spelling `next-ui`, `next` and
  `next-types` already used), so `tsc` emits resolvable declarations and the
  existing Babel extension plugin — idempotent for already-extensioned
  specifiers — keeps producing the same `.js` output as before.

  Three gates close behind it:

  - `check:dist` (new, mirroring the sibling packages) runs in `build` and fails
    on any extensionless relative specifier in `dist/*.d.ts`.
  - `build-pipeline.test.ts`'s "emits fully specified relative specifiers"
    assertion **was matching nothing**: the pattern had lost its backslashes
    (`/froms+"(.[^"]*)"/`), so it searched for the literal text `froms`, collected
    zero specifiers and passed unconditionally. Repaired, and it now also asserts
    it inspected something, so it can no longer pass vacuously.
  - `release` now runs `lint`, `typecheck` and `test` before publishing. This was
    the only package in the repo with a test suite _and_ an ESLint config that
    gated on neither, and it had no `typecheck` script at all — so root
    `pnpm -r run typecheck` silently skipped it.

  No runtime or API change: `dist/*.js` is byte-equivalent in behaviour.

- e84e8d6: Fix field defects in `IGRPCombobox` and the required marker on form-bound
  fields.

  - **`IGRPCombobox` now becomes touched.** The field is marked touched when its
    popover closes. Before, it never was, so under `validationMode="onTouched"`
    an error set on it never cleared by itself. **Behaviour change:** in
    `onTouched` forms, opening and closing a required combobox without picking
    now shows its required error straight away, as `onTouched` intends.
  - **`IGRPCombobox` popover is no longer modal.** Radix's modal mode
    scroll-locked the page and hid the rest of the form from assistive
    technology. In scroll containers it could also close the popover shortly
    after it opened.
  - **`IGRPCombobox` `disabled` is real.** It used to be `pointer-events-none`
    styling only, so the trigger could still be opened from the keyboard. It now
    sets `disabled` on the trigger.
  - **`errorText` is honoured when form-bound.** `IGRPFormField` accepts
    `errorText`, which replaces the form's own message and is always shown when
    set. `IGRPCombobox` and `IGRPMultiSelect` pass it through.
  - **Required asterisk restored** on `IGRPFormField` (every form-bound field),
    `IGRPInputText`, `IGRPInputSearch`, `IGRPSelect` and the date pickers. Their
    labels used `after:content-["*"]`. Babel re-emits that as
    `after:content-[\"*\"]`, and Tailwind scanning `dist/` generated a class with
    the backslashes in its name, so it never matched. They now use
    `after:content-['*']`, and a unit test rejects the double-quoted form.

- 55d4edf: Stop shipping the whole design system — and every lucide icon — on every page.

  **The root barrel no longer carries `"use client"`.** With it, `dist/index.js` was a single client module: any server component that imported anything from the package registered the entire barrel as its client reference, so every page of every app shipped every component. Measured on the demo template, `/login` and a 13-line dashboard page each referenced ~2.7 MB of minified JS (phone input, country flags, charts, data table, date pickers). The directive now lives on each leaf that needs it; seven leaves that relied on the barrel's directive gained their own (`data-table` pagination hook, column-visibility toggle and tooltip context, `form-field`, and the `input-group`, `sonner` and `cropper` primitives). `src/__tests__/client-boundaries.test.ts` fails if the barrel regains the directive or a directive-free module picks up hooks, context, handlers, or a client-only dependency.

  **`IGRPIcon` loads icons one at a time.** It indexed lucide's full `icons` object, which put all ~1,700 icons (~146 KB gzipped) in every bundle. It now resolves the name against lucide's per-icon lazy loaders, caches each loaded icon for the session, and renders it through lucide's `Icon` with the same SVG and class names as before. The first use of an icon renders a same-sized empty `<svg>` (also on the server, so hydration matches) until its chunk arrives; later renders are synchronous. Names may now be kebab-case as well as PascalCase; an unknown name still renders the destructive `AlertCircle` immediately. `IGRPIconObject` is now committed data (`src/components/horizon/icon/names.ts`, regenerated with `pnpm generate:icon-names`; a test fails when it drifts from lucide), so listing icon names loads no icon code — a Storybook story that only used it for a control fetched ~1,700 chunks before this. `IGRPIconList` (the full component map) moved to its own module. Trade-off: because each icon is now also a lazy-load target, bundlers emit one chunk per icon, so a screen that renders _every_ icon (a gallery or icon picker via `IGRPIconList`) fetches ~1,700 small chunks instead of one bundle. Ordinary pages, which show a handful of icons, save the ~146 KB.

  **`IGRP_META_THEME_COLORS` is readable from server code.** It lived in a `"use client"` module, so a server import received a client-reference stub and `IGRP_META_THEME_COLORS.light` was `undefined` — a root layout's `viewport.themeColor` silently rendered no `<meta name="theme-color">`. It now lives in a directive-free module.

- e84e8d6: Add `IGRPMultiSelect`, a multi-value choice field whose value is always a
  `string[]` (consumer request §11, `docs/11-igrp-multi-select.md`).

  - **The selection survives the round trip.** An initial `["A","B"]` renders as
    two picks, and `getValues(name)` right after a click returns the new array.
    Each write starts from the form's current value, not the value at render
    time, so two edits in the same tick (removing two chips quickly) both land.
  - **Option order, not click order.** The value is always sorted in option
    order, so a reopened record shows picks in the order they were saved.
    Codes that no current option carries (options still loading, or a retired
    code) are kept after the options and shown as raw-code chips. They are never
    dropped. A bare string is read as a one-item selection.
  - **Validates like a field.** Picking marks the field dirty and touched and
    revalidates, so a required error clears as soon as something is picked.
    Closing the popover also marks the field touched.
  - **Non-modal popover** with a checkbox per option. Search appears from 8
    options up (`showSearch` overrides it). The footer shows an `x de y` tally
    and "Selecionar tudo" / "Limpar"; "select all" is not offered when
    `maxSelected` is set. Option `icon`, `description`, `status`, `color`,
    `group` and the new `IGRPOptionsProps.disabled` render when present.
  - **Chips below the trigger**, each with its own remove button, so no
    interactive control is nested inside the trigger `<button>`. Use `hideChips`
    for dense layouts.
  - Form-bound inside `IGRPForm` by `name`, or controlled with `value` /
    `onChange`. Strings come from a new `multiSelect` i18n group with pt-PT
    defaults, and each can be overridden by a prop.

  `IGRPCombobox variant="multiple"` is deprecated in favour of `IGRPMultiSelect`.
  It logs a one-time warning in development and will be removed at 0.1.0 stable.
  See `packages/design-system/docs/adr/0001-multi-select-separate-from-combobox.md`.

- e84e8d6: Fix orientation styling on separators, sliders, tabs, toggle groups, scroll
  bars, fields and button groups.

  The primitives style orientation with `data-vertical:` / `data-horizontal:`,
  but they wrap Radix, which only emits `data-orientation`, so none of those
  styles applied. Visible effects that are now fixed:

  - a vertical `Separator` was 0px wide;
  - the `Slider` track was 0px tall, so the image cropper's zoom slider was
    invisible;
  - horizontal `IGRPTabs` laid their content out beside the tab list instead of
    below it.

  `tokens.css` now widens both variants to also match `data-orientation`
  (ADR 0004). Apps that import `/tokens` pick this up on their next Tailwind
  build. `IGRPTabs` keeps its tab-list and trigger heights unchanged.

  One consequence: a plain height passed through `tabListClassName` on
  horizontal tabs (e.g. `h-12`) now loses to the primitive's orientation-scoped
  height. Use `group-data-horizontal/tabs:h-12` instead.

- e84e8d6: Add `IGRPRadioGroup variant="card"` — single choice as option cards (consumer
  request §12, `docs/12-igrp-card-radio-group.md`) — and fix the field around it.

  - **Option cards.** Each option is a clickable card with its `icon`, `label`,
    `badge` and `description`; the selected look comes from the radio's own
    state, never from a prop. `orientation` picks a responsive 1/2/3-column grid
    (default) or a single column; cards in a row are equal height.
  - **Options take `IGRPOptionsProps`.** `IGRPRadioOption` is now a deprecated
    alias of it. `IGRPOptionsProps` gains `badge`, rendered only by option cards.
  - **Form writes validate, dirty and touch** (both variants), so a required
    error clears as soon as an option is picked — same as `IGRPMultiSelect`.
  - **Grouped as a field set.** The label is a `<legend>` that names the radio
    group; the message is a `FieldError` (`role="alert"`); `data-invalid` is on
    the set and `aria-invalid` on the group.
  - **`emptyLabel`** is shown when `options` is empty (pt-PT default "Sem opções
    disponíveis.", overridable via `IGRPI18nProvider` `radioGroup.empty`).
  - **`errorText`** now works in controlled mode too; `error` is deprecated.
  - Fixed: `className` landed on both the wrapper and the group; option ids
    collided between two groups with the same `name`; a disabled option dimmed
    its whole row including the radio instead of just its text.

- e84e8d6: Add `IGRPRichTextEditor` and `IGRPRichTextView`, exported from a new
  `@igrp/igrp-framework-react-design-system/rich-text` entry (consumer requests
  §9 and §10). They are not in the root entry, so an app that never imports
  `/rich-text` never bundles TipTap. See
  `packages/design-system/docs/adr/0003-rich-text-subpath-single-schema.md`.

  - **One schema for both.** The editor writes, and the view renders, only what
    a single DS-owned TipTap schema declares, so the two cannot disagree. The
    view re-parses stored HTML through that schema instead of using
    `dangerouslySetInnerHTML`: `<script>`, `<iframe>`, `<img onerror>`, inline
    handlers and `javascript:` links never reach the DOM. It protects the DOM
    only. It is not a sanitiser, and the stored HTML is unchanged.
  - **Editor.** Form-bound inside `IGRPForm` by `name` (dirty on edit, touched
    on blur, Zod error under the field), or controlled with `value` /
    `onChange`. An empty body is `""`, so `required` rules fail. The
    contenteditable itself carries `role="textbox"`, the label,
    `aria-describedby`, `aria-invalid` and `aria-required`. `readOnly` and
    `disabled` hide the toolbar and template variables without dirtying the
    form. Pick the toolbar with `preset` (`"full"` default, or `"email"`, which
    drops every control a strict e-mail allow-list strips: strike, highlight,
    rule, alignment, colour, font size) or an explicit `controls` list, never
    both. Template `variables` insert `{{…}}` tokens at the caret. `colors` and
    `fontSizes` override the pickers. Deliberately no images and no raw-HTML
    view.
  - **View.** Blank HTML renders `emptyLabel` (default `"—"`) without mounting
    an editor. `maxHeight` clips a long body with a "Ver mais" / "Ver menos"
    toggle, which also expands when keyboard focus moves into the clipped part.
  - All strings come from a new `richText` i18n group with pt-PT defaults.
  - Typography (headings, lists, blockquote, links, tables, highlight) is
    built from the DS's own token classes. It needs no Tailwind plugin and no
    app setup beyond the existing `@source` over the package's `dist`, and dark
    mode follows `.dark`.
  - TipTap 3.31.3 is pinned as a regular dependency.

- 23343a3: Add `@igrp/igrp-framework-react-design-system/cn` — a server-safe entry point for
  `cn`.

  `src/index.ts` opens with `"use client"`, so the entire root barrel is a client
  boundary. That is right for components, but it also captured `cn`, a pure string
  function with no React in it. Server code importing `cn` from the root failed at
  build time:

  ```
  Error: Attempted to call cn() from the server but cn is on the client.
  > Build error occurred
  [Error: Failed to collect page data for /admin/users]
  ```

  Until now the package had **no way at all** to hand `cn` to a server module, so
  the consuming rule ("always take `cn` from the design system") was unsatisfiable
  in exactly the place it mattered. Consumers worked around it by depending on the
  `cn` package directly, which then floated out of sync with the version pinned
  here — `templates/demo-v1` carried `^0.3.0` against this package's exact `0.3.0`.

  `./cn` is the same function, re-exported from the same `cn` package, emitted as
  its own module with no directive. Client components can keep importing from the
  root; nothing about the existing surface changes.

  **Why this needed a build-level guard.** The failure is invisible to every check
  short of a real `next build`: `tsc --noEmit` passes, lint passes, and the error
  only appears during Next's page-data collection — _after_ "Compiled successfully"
  and _after_ types validate. It is then attributed to whichever route pulled the
  root layout in first, never to the file at fault. A CI gate built from typecheck
  plus lint reports green.

  So `src/server-safe-entries.test.ts` asserts on the **built output**: that
  `dist/cn.js` carries no `"use client"` directive, that it does not reach the
  client barrel, and — because a guard that can pass while reading nothing is not a
  guard — that it actually found the files it claims to check, plus that the root
  barrel really is still a client boundary (otherwise the whole test distinguishes
  nothing). Same shape as `build-pipeline.test.ts`, which was itself a silent
  no-op until 2026-09-22.

  Add any future server-safe entry to `SERVER_SAFE_ENTRIES` in that test.

- 6fc5bad: Ship `@keyframes igrp-text-fade-in` in `/tokens` so `IGRPText`'s `animate` prop
  works in consuming apps.

  The keyframes lived in `index.css`, which is only the Storybook root stylesheet.
  Consumers import `/tokens` alone, so Tailwind generated the
  `animate-[igrp-text-fade-in_…]` utility from the scanned `dist/` but emitted no
  keyframes for it. The animation silently did nothing outside Storybook. The
  keyframes now live in `tokens.css`. Consumers don't need to change anything.

- 4b5338f: Second review pass: fix packaging, input plumbing and three broken component behaviours.

  **Packaging — the published `dist` was not loadable by Node (all three packages)**

  Each package declares `"type": "module"`, so Node applies ESM resolution to `dist`,
  which requires fully specified paths. Babel copied relative specifiers through
  untouched, so `./components/horizon/button` stayed extensionless and a native
  `import()` failed with `ERR_MODULE_NOT_FOUND` — 165 such specifiers in the design
  system's `index.js`, and 167 in the published `0.1.0-beta.147` tarball. Bundlers
  probe extensions themselves, which is why it went unnoticed. A new Babel plugin
  (`scripts/babel-plugin-add-import-extension.cjs`) resolves each specifier against
  the source tree and appends `.js` (or `/index.js` for a directory), and
  `build-pipeline.test.ts` now fails if any slip through.

  **`IGRPInputSearch` — the debounce never debounced**

  `isDebouncedCallback` was called during render, so every render produced a new
  closure with a new `timeout` binding and `clearTimeout` never had anything to
  cancel. Typing five characters fired `onSearch` five times, each delayed by
  `debounceMs` (default 2000), so a handler wired to a request issued one request
  per keystroke, all landing later and out of order. It is now a `useDebouncedCallback`
  hook holding the timer in a ref, with cleanup on unmount.

  **`IGRPSelect` — three defects**

  - The `value` prop only seeded a reducer, so it was write-once: changing it after
    mount did nothing despite being documented as controlled.
  - In form mode the trigger label came from `formContext.getValues()` inside a
    `useMemo` that did not depend on the form value. `getValues` is not reactive, so
    `form.setValue()` moved the field on while the trigger kept the previous label.
    (`form.reset()` happened to work.) It now derives from `field.value`.
  - `showSearch` rendered a text input inside Radix's `SelectContent`, whose typeahead
    intercepts printable keys and pulls focus back to the matching item — only the
    first character ever landed. Typing "min" left "m" in the box. The input now stops
    propagation for typing keys while letting Escape/Tab/Enter/arrows reach Radix.
  - Group headings were derived from the unfiltered options, so a group whose options
    were all filtered out still rendered an empty heading.
  - Dropped a hand-rolled `aria-expanded` on the trigger that duplicated (and could
    contradict) the one Radix manages.

  **Inputs — IGRP-only props leaked to the DOM, and `inputClassName` did nothing**

  `IGRPInputProps` unions `IGRPBaseAttributes` with `React.ComponentProps<"input">`, so
  components forwarding rest props rendered `iconname`, `iconsize`, `inputclassname`
  and friends as invalid DOM attributes. Affected `IGRPTextarea`, `IGRPInputTime`,
  `IGRPInputHidden`, `IGRPInputPassword`, `IGRPInputUrl` and `IGRPInputPhone`.
  A new `igrpOmitNonDomProps` helper strips them. Along the way `inputClassName` —
  advertised by every input's public type but implemented only in `IGRPInputText` and
  `IGRPInputColor` — now works in textarea, time, password, url and phone, and
  `className` no longer doubles as the label's class in textarea, time and phone.
  `IGRPTextarea` gains `labelClassName` / `inputClassName`, which its `Pick` omitted.

  **`IGRPPdfViewer`**

  - **Default viewer changed from `"google"` to `"native"`.** The previous default sent
    every document URL to `https://docs.google.com/viewer?url=…`, so Google received —
    and had to be able to fetch — the URL. That is the wrong default for a government
    framework, and it was also the least robust: `"google"` has no fallback, while the
    nested components already defaulted to `"auto"`. Pass `viewerPreference="google"`
    explicitly to restore the old behaviour.
  - Removed a hardcoded 1-second `setTimeout` that hid the document list behind a
    spinner on mount regardless of whether anything was loading.
  - The `document` prop shadowed the global in four components; it is now aliased on
    destructuring. The public prop name is unchanged.

  **Removed `src/components/theme-provider.tsx`**

  Dead code: exported from nothing, imported by nothing. It was a second theme system
  that wrote `html.light/dark` and `localStorage["theme"]` directly — the keys
  `next-themes` owns — read `localStorage` in a `useState` initialiser (a `ReferenceError`
  on any server render), bound a global unmodified `d` keypress to toggle the theme with
  no opt-out, and removed its transition-suppressing `<style>` inside nested
  `requestAnimationFrame`, so switching theme in a background tab left every CSS
  transition on the page disabled. Theming goes through `next-themes` via
  `IGRPThemeProvider`, which is unaffected.

  **Lint**

  `igrp/token-policy` now also runs on `src/lib/**`. It was scoped to components only,
  so a raw palette colour added to `IGRPColors` — the map every badge, alert, card and
  stats-card pulls classes from — passed `pnpm lint` and shipped to every consumer of
  that slot.

  **`IGRPInputHidden` emitted visible layout**

  In form mode it rendered through `IGRPFormField`, which is a _layout_ wrapper: an
  outer div, a `FormItem` (`flex flex-col gap-2`) and an inner flex row around the
  control. The input is `display:none`, but those three divs are not — inside a form
  laid out with `gap-*`, every hidden field consumed a gap and left a visible blank
  band. It now uses `Controller` directly and emits the input alone, with no wrapper
  markup. It also renders a bare `<input>` instead of the `Input` primitive (whose
  forty-odd sizing and border utilities are inert on a hidden element; `data-slot="input"`
  is preserved), and no longer forwards `required`, which is not a valid attribute on
  `type="hidden"`.

  Note: a validation error on a hidden field no longer renders a `FormMessage`. It had
  nowhere sensible to appear and the user cannot act on it; surface such errors through
  the form's global error instead.

  **Prop leaks: completing the round-two fix (14 more components)**

  The earlier pass fixed the components that had been found leaking and added a
  regression test covering exactly those — which made a partial fix look complete.
  Sweeping the whole surface found fourteen more forwarding IGRP-only props to the
  DOM: `IGRPDateTimeInput`, `IGRPInputSearch`, `IGRPInputFile`, `IGRPInputNumber`,
  `IGRPCheckbox`, `IGRPSwitch`, `IGRPRadioGroup`, `IGRPInputAddOn`, `IGRPButton`,
  `IGRPBadge`, `IGRPAvatar`, `IGRPStatsCard`, `IGRPHeadline` and `IGRPLink` — landing
  attributes such as `iconname` and `inputclassname` on `button`, `div`, `span` and
  `a` elements.

  The regression test is now exhaustive by construction: alongside the per-component
  assertions it walks `src/components`, collects every file whose props type mentions
  `IGRPBaseAttributes` or `IGRPInputProps`, and fails if any of them is missing from
  the sweep. A new component that forgets the guard cannot pass CI.

  Also fixed while there: `className` was reaching the label instead of the wrapper in
  `IGRPDateTimeInput` and `IGRPInputFile` (both now take `labelClassName`), and in
  `IGRPDateTimeInput` `className` was not applied to the field at all, so the
  documented prop did nothing.

  **Date inputs only accept a value written in `dateFormat`**

  `parseDateInput` (public API, and what `IGRPDatePickerInputSingle` parses typed text with)
  was strict about separators and year width but lenient about day and month width: with
  `dateFormat="dd-MM-yyyy"` it accepted `1-8-2026` and `26-8-2026`, which are not what that
  format renders. The rule is now a round trip — parse the text, re-render it with the same
  `dateFormat`, and require a match — so a value is accepted only when it is written the way
  the format writes it. This also replaces a string-length heuristic that stood in for
  validation on formats with named months, so `dd MMM yyyy` now takes `26 Aug 2026` and
  rejects `26 aug 2026` and `26 August 2026`.

  A format whose tokens are single letters (`d-M-yyyy`) additionally accepts the zero-padded
  spelling, because `maskDateInput` has to commit to a width while the user is still typing and
  pads to two; without that the mask would fight the parser and such a field would accept
  nothing at all. For `dd-MM-yyyy` the padded form _is_ the format, so nothing is loosened.

  `maskDateInput` no longer zero-pads a four-digit year when a separator closes it early.
  Padding `26` to `0026` turned a half-typed year into a well-formed date in the year 26 — with
  `yyyy-MM-dd`, entering `26-08-2026` was silently accepted as `0026-08-20`.

  Typing is unchanged: the mask still rewrites keystrokes into `dateFormat`, so `1-8-2026` in a
  `dd-MM-yyyy` field still becomes `01-08-2026` and commits. What now gets rejected is text the
  mask cannot bring into shape — a pasted `2026-08-26` in a day-first field, a short year, a
  named month in the wrong case.

  **Dependency updates**

  `cn` 0.2.6 → 0.3.0 and `react-dropzone` 20.1.1 → 20.1.2 (runtime), plus `vitest`,
  `zod`, `react-hook-form` and `eslint-plugin-react-refresh` on the dev side, aligned
  across the workspace.

  `cn` is the class merger behind all 85 of its call sites, so it was diffed against
  0.2.6 rather than assumed: 1 624 cases built from the design system's own 712 class
  strings (single, base-plus-override and conditional forms) plus 31 Tailwind conflict
  pairs produced zero differences, and the export surface is unchanged. Its one real
  break is dropping `./package.json` from the exports map, which nothing here imports.

  **`@babel/*` is deliberately NOT updated to 8.x.** Re-tested against the current
  releases — `@babel/core` 8.0.5 with `babel-plugin-react-compiler` 1.0.0 — and it still
  fails exactly as before: the compiler cannot lower a destructured parameter with a
  default value, and `@babel/preset-react` 8 emits `react/jsx-dev-runtime` under the env
  the build scripts run in. See the header of `scripts/react-compiler-babel-config.cjs`.

- 7b437c3: Fix `IGRPButton` icon wiring and chart `className` merging.

  **`IGRPButton`**

  - Emit `data-icon="inline-start"` / `data-icon="inline-end"` on leading and trailing icons so the button primitive's `has-data-[icon=...]` padding compensation applies. Icon buttons previously rendered with uncompensated horizontal padding.
  - Remove the hand-maintained icon size map and let the primitive size icons via its own `[&_svg:not([class*='size-'])]` rules. The map had drifted from the primitive for `lg`, `icon-sm` and `icon-lg`, rendering those icons at the wrong size.
  - Use the `Spinner` primitive for the loading state instead of a hand-rolled spinning `IGRPIcon`.
  - `asChild` now honours `loading`: the button is disabled, marked `aria-disabled` and made inert while loading. Previously `<IGRPButton asChild loading>` stayed fully interactive.

  **Charts**

  - `IGRPBarChartHorizontal`, `IGRPBarChartVertical`, `IGRPLineChart`, `IGRPPieChart`, `IGRPRadarChart` and `IGRPRadialChart` now merge the consumer `className` through `cn()` instead of string interpolation, so passed utilities can override the component's own defaults.

- 7b437c3: Compose `IGRPInputPassword` and `IGRPInputUrl` with `InputGroup`, and clean up assorted markup.

  - `IGRPInputPassword` now uses `InputGroup` / `InputGroupInput` / `InputGroupAddon` / `InputGroupButton` instead of a `relative` wrapper with an absolutely-positioned toggle and a `pr-10` reservation on the input. The focus ring, invalid border and disabled state now come from `InputGroup` rather than being re-implemented.
  - `IGRPInputUrl` composes the protocol `Select` as an `inline-start` addon. This removes the hand-joined border hacks (`rounded-l-2xl rounded-none` on the trigger against `rounded-s-none` on the input — the `2xl` radius was almost certainly unintended).
  - Both now apply `className` to the field root rather than to the label _and_ the input.
  - Chart lazy-loading fallbacks use `Skeleton` and forward `className`, so a chart with a custom height no longer flashes a fixed 200px placeholder and shifts layout.
  - `SelectItem`s are wrapped in `SelectGroup` in the data-table filter, data-table pagination and url inputs.
  - `w-N h-N` → `size-N` in the data-table filter, combobox and typography list.
  - Removed duplicated `buttonVariants({ variant: "outline" })` classes (and their `dark:` adjustments) from the date-picker triggers, and the meaningless `aria-invalid` styling from `IGRPBadge`.
  - Fixed the package's lint errors: a complex `useMemo` dependency in the data-table faceted filter, two write-then-overwrite locals in the pie chart, and four `react-refresh/only-export-components` violations (documented file-scoped disables, matching the convention already used in `primitives/button.tsx` and `i18n/context.tsx`). `eslint src` is now clean.

- 913ff18: Fix typing, clearing and format handling in the single date pickers.

  **`IGRPDatePickerInputSingle`**

  - **Editing an existing date wiped the field.** Every keystroke was pushed into the form and read back, so the first backspace on `26-08-2026` parsed as invalid, wrote `undefined`, and the sync effect blanked the input. Typing is now held in a local draft and only committed when it parses; a half-typed date no longer touches the form value, and blurring an unfinished edit restores the committed date.
  - **The calendar became unreachable once a date was picked.** The popover trigger was rendered only while the field was empty, leaving `PopoverTrigger asChild` with no child, the popover with no anchor, and no way back into the calendar but an undiscoverable ArrowDown. The calendar button is now always rendered, alongside the clear button.
  - **Typing only worked for one exact spelling.** Input is masked to `dateFormat` as it is typed: `26082026` and `1-8-2026` both become `26-08-2026` / `01-08-2026`. Parsing tolerates the widths people actually type while still rejecting half-typed input and impossible days.
  - `onDateChange` fired **twice per keystroke** — both the handler and the callback it was given invoked it. It now fires once per committed change.
  - The input gained `autoComplete="off"`, `inputMode="numeric"` and `maxLength`, so browser form-history suggestions no longer shadow the calendar with text that cannot match the format.
  - `aria-invalid` / `aria-describedby` now land on the `input` itself rather than the wrapper, the calendar no longer duplicates the input's DOM id, and the calendar button's accessible name comes from the i18n catalog instead of a hardcoded string.

  **`IGRPDatePickerSingle`**

  - **Clearing emptied the value but kept displaying the old date.** Clearing wrote `undefined`, which react-hook-form reads as "no value set" — `useWatch` then hands back the field's _default_, so the picker immediately re-rendered the date it had just dropped. Cleared fields now write `null`.
  - The popover stays open after picking a date — fixed; it now closes on select, matching `IGRPDatePickerInputSingle`.
  - The default placeholder is the pt-PT `datePicker.placeholder` string instead of the hardcoded English `"Pick a date"`, the clear button honours `disabled` as well as `disabledPicker`, and `z-100` (not a generated Tailwind utility) is now `z-[100]`.

  **`IGRPCalendarSingle`**

  - `date ?? ownDate` could not express a cleared selection: once an internal selection existed, a parent passing `date={undefined}` could never deselect the day. Controlled mode is now decided by whether `date` was passed, not by whether it is defined. The same conflation is fixed in both single date pickers.

  **Utilities**

  - `formatDateToString` uses `format` instead of `lightFormat`, which understood only numeric tokens and silently rendered the rest as digits — `dd MMM yyyy` came out as `26 08 2026` while the matching `parse` read it as a month name, so the two single pickers disagreed on the same `dateFormat`.
  - `formatDateRange` formatted `range.from` twice, so every range rendered its start date on both sides.
  - `parseStringToDate` / `parseStringToRange` no longer reject on an exact-length check; they delegate to the new tolerant `parseDateInput`.
  - New exports: `parseDateInput`, `maskDateInput`, `getDateFormatParts`, `getDateFormatMaxLength`.

  Note for consumers: a cleared date picker now writes `null` into react-hook-form rather than `undefined`. Schemas that accept only `Date | undefined` (e.g. `z.date().optional()`) should accept `null` as well — `z.date().nullish()`.

- 7b437c3: Unblock the Storybook snapshot runner and refresh the baselines.

  `@storybook/test-runner` (0.24.5, the latest release, whose peer range claims `^10.6.0-0`) could not run against `storybook@10.6.0`: `getTestRunnerConfig()` loads `.storybook/test-runner.ts` through Storybook's `serverRequire` → `importModule`, which unconditionally calls `module.register()` to install a TypeScript loader hook. Jest 30 rejects that, so all 78 suites failed during setup and **zero** tests executed — the visual suite had been silently dead.

  `patches/storybook@10.6.0.patch` wraps that single `register()` call in a try/catch. The dynamic import immediately below is then transformed by the host runtime (Jest's own pipeline) instead, which handles the TypeScript config fine. Pinned via `patchedDependencies` in `pnpm-workspace.yaml`. Remove the patch once the incompatibility is fixed upstream.

  With the runner working, 483 tests now execute (481 pass) and the 402 snapshots have been regenerated against the current design system. Also removed the orphaned `NumberInput.stories.tsx.snap` (its story was renamed to `number-input.stories.tsx`, so the baseline had been stranded and its replacement never captured).

  Two failures remain, both pre-existing and unrelated to the design system — verified by rebuilding the affected component from `HEAD` and reproducing them:

  - `Components/Icons › IconGallery › smoke-test` — exceeds the runner's 15s per-test timeout while rendering the full lucide gallery (~23s).
  - `Components/Input/DatePicker/Single › DatePickerErrorA11y › play-test` — queries the trigger by `name: /pick a date/i`, but `FormLabel htmlFor` + `FormControl id` make the accessible name the field label ("Date of Birth"). A `<button>` is a labelable element, so the label wins over the contents in the accname algorithm. Either the query or the labelling needs to change.

- 7b437c3: Migrate the Horizon input layer onto the `Field` primitives and fix helper-text accessibility.

  Every `IGRPInput*` (and `IGRPFieldDescription`) previously rendered its own field scaffolding — a `div` with `*:not-first:mt-2` or `space-y-*`, plus raw `<p>` elements for helper text and errors. The exported `Field`, `FieldDescription` and `FieldError` primitives are now used instead, so IGRP inputs and hand-composed `Field` forms produce the same markup and spacing.

  **Accessibility fix (behavioural):** static helper text was rendered as `<p role="region" aria-live="polite">` in 22 places (and `role="note" aria-live="polite"` in two more). `region` declared a landmark with no accessible name, and `aria-live` caused screen readers to re-announce unchanged helper text on re-render. Helper text is now a plain `FieldDescription`; error text keeps `role="alert"` via `FieldError`.

  Affected: `IGRPInputText`, `IGRPInputPassword`, `IGRPInputNumber`, `IGRPInputTextarea`, `IGRPInputFile`, `IGRPInputTime`, `IGRPInputDateTime`, `IGRPInputUrl`, `IGRPInputPhone`, `IGRPInputColor`, `IGRPInputCheckbox`, `IGRPInputSwitch`, `IGRPInputSelect`, `IGRPInputRadioGroup`, `IGRPInputSearch`, `IGRPCombobox`, `IGRPInputWithAddons`, the date-picker inputs, `IGRPFieldDescription` and `IGRPFormField`.

  Component props are unchanged. Consumers who targeted the old internal markup — `p[role="region"]`, the `*:not-first:mt-2` wrapper, or the `text-xs` helper/error sizing — need to retarget `[data-slot="field-description"]` / `[data-slot="field-error"]`; helper and error text now inherit the `Field` type scale (`text-sm`).

- 2c09827: fix(info-card): wire up `orientation` and the color variants; drop the no-op `variantItem`

  `IGRPInfoCard` declared several props that were never read — the destructures
  sat commented out in the component, so passing them did nothing.

  - `orientation` now works. `vertical` (the default, unchanged) stacks the label
    above the value; `horizontal` places them side by side.
  - New `columns` prop (`1` | `2` | `3`, default `1`) flows a section's items into
    a responsive grid instead of a single column.
  - Both responsive behaviours key off the **card's own width** via a container
    query, not the viewport. An info card is routinely placed in a narrow grid
    cell or sidebar, where a viewport breakpoint reports far more room than the
    card actually has.
  - `variantSection` / `colorSection` applied only the background class, so the
    card kept the `text-card-foreground` it inherits from the `Card` primitive.
    `solid` therefore painted dark text on a filled background — a contrast
    failure — while `outline` rendered as a plain card because its border and
    accent were dropped. All three variants now apply their full slot.
  - Sections render as a description list (`dl` / `dt` / `dd`), so assistive
    technology reads each value as the value _of_ its label instead of as loose
    adjacent text. **This changes the rendered markup**: each section is now a
    `dl`, and each field a `div` wrapping a `dt` and `dd` rather than nested
    `div`/`span`. Selectors or snapshots targeting the old structure need updating.
  - Labels use `text-muted-foreground` for hierarchy, dimming to `opacity-80` on
    solid fills where a second color token would not read.
  - The header is no longer rendered when no `title` is given, instead of leaving
    an empty heading block.

  **Removed:** `variantItem` on `IGRPInfoItem`. Every role in `IGRPColors` maps to
  the same `textCard` class, so the prop could not affect rendering no matter what
  it was set to. Per-item accenting is now `colorItem` alone; drop `variantItem`
  from any call site. It is ignored under `variantSection="solid"`, where a
  per-item color cannot contrast against the filled background.

  **Added:** a `bgStatic` slot on every `IGRPColors` entry — the background with
  interactive state variants removed, for non-interactive surfaces. The `solid`
  backgrounds carry a `hover:` class intended for buttons, which an info card
  should never apply. `colors.test.ts` asserts `bgStatic` stays in sync with `bg`.

  `orientation` and `columns` default to the previous behaviour, so existing usage
  is unaffected apart from the markup change noted above.

- 913ff18: Rework the `Carousel` primitive's can-scroll state as an external store subscription instead of an effect.

  The previous shape (inherited from upstream shadcn) kept `canScrollPrev` / `canScrollNext` in `useState` and seeded them by calling the `select` handler synchronously inside the subscribing effect. That trips React's `set-state-in-effect` rule — a synchronous `setState` in an effect body forces a second render pass on every mount and on every embla re-init. Its cleanup also only detached `select`, leaving a stale `reInit` handler attached each time the effect re-ran.

  Both values now come from `useSyncExternalStore`, subscribed to embla's `reInit` and `select` events, reading `api.canScrollPrev()` / `api.canScrollNext()` as the snapshot and `false` as the server snapshot. The initial value is read during render rather than patched in afterwards, there is no cascading render, and both events are detached on unsubscribe.

  This deviates from upstream shadcn, which still has the effect-based version — `pnpm drift:shadcn` will report `carousel` as changed on the next sync. Keep the local version.

- 913ff18: Fix the Babel build and a batch of design-system component defects found in review.

  **Build pipeline (affects all three React packages)**

  - Pin the Babel toolchain back to 7.x. `babel-plugin-react-compiler` is built against
    the Babel 7 AST; under `@babel/core` 8 its HIR lowering fails on every destructured
    parameter carrying a default value, and the compiler swallows those errors per
    function and emits the original code. The build stayed green while memoization
    silently disappeared — 443 bailouts across 71 design-system files, with only 67 of
    184 emitted modules keeping a memo cache. Now 8 bailouts across 6 files (genuine
    per-component limitations) and 110 memoized modules.
  - Bump `babel-plugin-react-compiler` to the 1.0.0 stable release.
  - Pin `development: false` on `@babel/preset-react`. On 8 the flag follows
    `api.env()`, and the build scripts set no `NODE_ENV`, so every package emitted
    `react/jsx-dev-runtime` imports in place of `react/jsx-runtime`.
  - Drop the unused `@babel/preset-env` / `@types/babel__preset-env` dev dependencies;
    the shared config deliberately never used them.
  - Add `src/build-pipeline.test.ts`, which asserts on emitted output so neither
    failure can recur unnoticed.

  **Packaging**

  - Move `shadcn` from `dependencies` to `devDependencies`. It is an authoring-time
    CLI that nothing under `src/` imports, and every consuming app was installing it.
  - Pin `cn` and `radix-ui` to exact versions, matching their neighbours.

  **i18n**

  - Add `formList`, `inputFile` and `copyTo` string groups, plus `chat.errorMessage`
    and four `dataTable` filter placeholders. `IGRPFormList`, `IGRPInputFile`,
    `IGRPCopyTo` and the data-table filters hardcoded Portuguese with no override path.
  - Add a `locale` prop to `IGRPI18nProvider` (default `pt-PT`) with a `useIGRPLocale`
    hook and the `IGRP_DEFAULT_LOCALE` constant. `IGRPInputNumber`, the data-table date
    filter and `IGRPPdfViewer` formatted with `Intl`'s runtime-default locale, which
    resolves differently on the server and in the browser and hydrated mismatched.
  - Export `igrpFormatMessage` for catalog strings with `{token}` placeholders.

  **Components**

  - `IGRPFormList`: the first item could not be collapsed — collapsing was
    indistinguishable from "not yet chosen", so it sprang back open. The remove button
    rendered on the last item of a list that refuses to go empty, where clicking it did
    nothing. Standalone mode keyed rows by index, so removing a row re-keyed every row
    after it and lost focus and local state inside `renderItem`. Also drops `forwardRef`
    for React 19 ref-as-prop, removing a cast and a `@ts-expect-error`.
  - `IGRPInputNumber`: `className` was applied to the label as well as the root; it now
    reads the existing `labelClassName` prop. `onChange` now fires with `undefined` when
    the field is cleared — clearing was previously unobservable, and the `onChange` type
    widened to `(value: number | undefined) => void` to match. The `Intl.NumberFormat`
    instance is memoized instead of rebuilt every render, and locale separators are
    cached rather than recomputed per keystroke.
  - `IGRPInputFile`: remove buttons in the dropzone all shared the accessible name
    "Remover"; they now name their file. File rows are keyed by file identity rather
    than index. `maxSize={0}` / `maxFiles={0}` rendered a literal `0`. The dropzone's
    file list now clears on `form.reset()`.
  - `IGRPChat`: a rejected `fetch` escaped as an unhandled rejection and left the
    composer disabled permanently; every exit path now clears the loading state. The
    user avatar icon uses `text-primary-foreground` against its `bg-primary` backdrop.
  - `IGRPTextList`: the staggered reveal leaked one `setTimeout` per item, firing after
    unmount and landing stale indices on a changed list.
  - `IGRPIcon`: an unknown icon name no longer warns during render, and the fallback
    glyph keeps the caller's `size`, `className` and `id` instead of collapsing layout.
  - `IGRPStatsCard`: `{...props}` was spread before the interactive handlers, so a
    caller's `onClick` was silently discarded.
  - Data-table date filter: controlled open state instead of remounting the whole
    popover via `key` to close it.
  - Add `"use client"` to `primitives/carousel`, `primitives/form`, `primitives/sidebar`
    and `theme-provider`, which upstream shadcn ships with it.

  **Lint**

  `pnpm lint` was failing on two upstream shadcn files. The rules they don't satisfy are
  now scoped off in `eslint.config.js` rather than the files being edited, which would
  create permanent drift on every shadcn release.

- e0015f2: Close out a WCAG 2.1 AA audit of the design system.

  **Tokens (`tokens.css`)** — every pair below was measured in OKLCH and now meets
  4.5:1 for text / 3:1 for UI boundaries in both themes:

  - Light `--warning` was 2.15:1 as text on the page background; darkened to match the
    lightness of `--success` / `--info`, and `--warning-foreground` flipped to near-white
    so solid warning fills still pass.
  - Dark `--destructive-foreground`, `--info-foreground` and `--indigo-foreground` were
    near-white on light fills (2.7-3.6:1); they are now dark, as `--warning-foreground`
    already was. `--info` lightened so its soft tint clears 4.5:1.
  - Light `--border` / `--input` / `--ring` (and their sidebar twins) were 1.2-2.6:1
    against the page — below the 3:1 needed to identify a control. Dark `--border`
    went 10% -> 20%.
  - `--muted-foreground` and light `--destructive` nudged to clear 4.5:1 on every surface.
  - `IGRPColors.soft.*` tints drop from `/10` to `/5`: a same-hue tint at 10% pulled the
    surface toward the text and held several variants just under 4.5:1.

  **Components**

  - `IGRPInputPassword`: the show/hide toggle was `tabIndex={-1}`, so keyboard-only users
    could never reveal what they typed.
  - `IGRPDataTable`: `aria-sort` moved from a wrapper `<div>` to the `<th>`. It is only
    honoured on a `columnheader`, so sort state was never announced.
  - `IGRPTextList`: adds `aria-expanded` for collapsible items and `aria-disabled` for
    disabled ones (which are no longer focusable); items render as `<li>` so the `<ul>`
    has valid children; the colour variant now uses the `outline` slot, since the `solid`
    slot's foreground is meant for a filled surface, not the page background.
  - `IGRPMenuNavigation`: `role="listitem"` moved off the `<button>` onto a wrapping row.
    On the button it replaced the button role and the item stopped announcing as clickable.
  - `IGRPPdfViewerCard`: focusable when clickable but had no focus indicator.
  - `IGRPAlert`: solid variants no longer override their paired `*-foreground` with the
    page background colour.
  - `IGRPIcon`: falls back to `useId()` rather than the icon name, which emitted duplicate
    DOM ids for every repeat of an icon.
  - `IGRPInputSelect`: the option thumbnail is marked decorative instead of repeating the
    option label to screen readers.

  **Gates** — `eslint-plugin-jsx-a11y` in the package lint config (relaxed in
  `primitives/` only for rules that fire on unmodified upstream shadcn markup), and a
  `tokens-contrast.test.ts` that recomputes every token pair and fails on a regression.

- 7b437c3: Build with a single Babel pass over `src/`, and fix the React Compiler gate.

  **The bug.** The React Compiler step gated on a literal `'use client'`
  (single-quoted) substring. `design-system` formats with Prettier
  `singleQuote: false`, so its output emits `"use client"` and the gate matched
  nothing — the compiler was a silent no-op across the entire package while the
  build still exited 0. The check is now quote-agnostic.

  **The cause.** The compiler ran as a second Babel pass over `dist/`, so it was
  analysing generated output rather than the code as written — which is both why
  the bug was invisible and why coverage was poor even where the gate did match.
  SWC, `.swcrc`, `dist_optimized` and `swap-dist.mjs` are gone; `build:js` now
  runs Babel once over `src/` (TypeScript strip, JSX, React Compiler) and
  `build:types` emits declarations. Output is unchanged in shape — file-per-module
  ESM at esnext, no bundling, no minification, no `@babel/preset-env` — because
  `templates/demo-v1` consumes `dist/` directly.

  Verified identical across all three packages: same emitted file list, same
  `use client` / `use server` boundaries (zero lost). Memoized modules rose from
  22 to 69 in `design-system` and 11 to 24 in `framework-next-ui`.

  **Also.** The compiler's skip rule tested substrings (`context`, `provider`,
  `index`, ...) against the whole file _path_, excluding every barrel and
  everything under a `providers/` directory regardless of content; it now tests
  the contents for `createContext`. `"use no memo"` remains the per-file opt-out.
  Compiled tests and their `.d.ts` no longer ship in the published tarballs.

- 913ff18: Fix `InputGroupAddon` click-to-focus.

  - **A consumer `onClick` silently disabled click-to-focus.** The internal handler was declared before `{...props}`, so `<InputGroupAddon onClick={…}>` overwrote it wholesale. `onClick` is now destructured and composed — the consumer handler runs first, and `e.defaultPrevented` gives it an opt-out.
  - **Textarea groups never focused.** The handler looked for `querySelector("input")`, so clicking an addon in an `InputGroupTextarea` group focused nothing. It now targets `[data-slot="input-group-control"]`, which both controls render, and which cannot match an unrelated `<input>` nested in a different addon.
  - **The interactive-element guard escaped the addon.** `closest("button")` walks past `currentTarget`, so every addon click bailed out when the whole group sat inside a button (a combobox trigger, a toolbar toggle). The match must now be contained by the addon.
  - **Only `<button>` counted as interactive.** Clicking a link, checkbox, select or `[role="button"]` inside an addon stole focus to the control. The guard now covers the standard interactive set plus focusable `[tabindex]`.

  The first and third items are deliberate divergence from upstream shadcn; `scripts/check-shadcn-drift.mjs` will report them on its next run.

- 7b437c3: Route the remaining hardcoded UI strings through the i18n catalog.

  The design system shipped a mixed-language UI: ~34 `aria-label`/`placeholder` literals and a dozen default prop values were English, while neighbouring strings in the same files were already pt-PT (`data-table/filter.tsx` had an English `notFoundText` default and a pt-PT `aria-label` in one file). `i18n/strings.ts` states the rule — never hardcode a user-visible string in a component — so this brings the components in line with it.

  `IGRPI18nStrings` gains groups for `button`, `datePicker`, `inputSelect`, `inputUrl`, `combobox`, `alertDialog`, `banner`, `notification`, `avatar`, `chat`, `imageCropper`, `stepper`, `tabs`, `pageHeader`, `pdfViewer`, and `dataTable` is extended with sorting, selection, pagination and column-visibility strings. All are overridable through `IGRPI18nProvider`.

  **Behavioural:** components that previously rendered English now render pt-PT by default — the data-table pagination and sorting controls, the column-visibility menu, the password/date-picker/select/url/stepper/tabs aria-labels, `IGRPButton`'s loading text, and the `IGRPAlertDialog` / `IGRPBanner` / `IGRPImageCropper` / `IGRPPdfViewer` / `IGRPCombobox` default labels. Props that previously carried an English default (`actionLabel`, `cancelLabel`, `loadingText`, `notFoundText`, `selectLabel`, `searchText`, `optionsLabel`, `ariaLabel`, `loadErrorLabel`, `notFoundLabel`, `cropLabel`, …) still exist and still win when passed; their defaults now resolve from the catalog. Wrap the app in `IGRPI18nProvider` to restore English.

- 2c09827: fix(input-color): bind to the form value, and fix disabled / a11y / parsing

  `IGRPInputColor` kept the selected color in component state and never read the
  field value, so `defaultValues`, `setValue()` and `reset()` never reached the
  swatch or the value field — an untouched field could submit a value that did not
  match what was on screen.

  - The committed color now comes from the field value (or `value` when
    controlled); only the in-progress text edit is local state.
  - The displayed format follows the format the stored value declares, so a saved
    `#3b82f6` is no longer rewritten as `oklch(…)` before the user touches it.
    `defaultFormat` applies when the value declares none.
  - `disabled` now disables the value field and the format selector too — both
    stayed keyboard-reachable and editable behind a `pointer-events-none` wrapper.
  - The visible label is associated with the picker, and `aria-describedby` /
    `aria-invalid` reach the controls instead of the wrapper element.
  - User-facing strings moved to the i18n catalog (new `inputColor` group,
    pt-PT defaults) — they were hardcoded in English.
  - The value field accepts the full CSS syntax (`rgb(255 0 0 / 50%)`,
    `hsl(210 40% 50%)`, `oklch(62.8% 0.25 29)`, `#rgba` / `#rrggbbaa`, `deg` and
    `%` units; alpha is discarded) and an unparseable entry now shows a message
    instead of silently reverting. Override it with `invalidValueMessage`.
  - Unparseable text is published as typed instead of being held back, so the
    field value and the value on screen never disagree and the consumer schema
    decides whether to reject it; the swatch keeps the last color that parsed. The
    built-in message is suppressed when the field already carries an error, so a
    schema message is not doubled up.
  - Props declared by the type (`placeholder`, `readOnly`, `inputClassName`, …)
    are forwarded to the value field instead of being dropped.

- 02bc0a8: fix(input-number): make decimal input actually typable

  `IGRPInputNumber` re-parsed the field on every keystroke and wrote the parsed
  number straight back to the input, which dropped the decimal separator ("3." ->
  3, so "3.14" became 31) and, for formatted fields, stripped the locale group /
  decimal separators ("12,55" + "5" -> 12555).

  - The text being typed is now kept as-is until the field is left; the parsed
    value is still published on every keystroke.
  - Focusing a formatted field swaps the formatted text for an editable,
    unformatted one (percent fields are edited in percent units) and re-formats
    on blur, so a displayed value can be edited in place.
  - Formatted input is parsed with the same locale separators used to display it.
  - `min` / `max` are applied on blur instead of per keystroke, so values such as
    15 stay reachable in a field whose `min` is 10.
  - Stepper results are rounded to the precision of the step, removing floating
    point drift (12.50 + five 0.01 steps is 12.55, not 12.549999999999999).

## 0.2.0-beta.0

### Minor Changes

- Start the `0.2.0-beta` pre-release line (from `0.1.0-beta.*`). No code changes relative to the last `0.1.0-beta` build on this branch.

## 0.1.0-beta.146

### Patch Changes

- fd98d4c: - `cn()` is now backed by the official `cn` package instead of `clsx` + `tailwind-merge`; the exported API is unchanged for consumers.
  - Resizable primitives updated to the react-resizable-panels v4 API (`Group`/`Separator`, `aria-orientation` variants); the drag handle grip icon is replaced by a slimmer bar.
  - Build configuration fixes for `next-auth` (TypeScript deprecation flag) and `template-migrator` (explicit `node` types).
- - Default `IGRPCalendarSingle` month navigation to 5 years before and after today via DayPicker `startMonth` / `endMonth`, while still allowing consumers to override those props.
- - The design system now requires `zod` `^4.5.0` instead of `^4.4.0`, matching the range `@igrp/framework-next` already declares. Apps on zod `4.4.x` must upgrade to `4.5.x`.
  - `@igrp/framework-next-ui` pins `react`, `react-dom` and `next-auth` as devDependencies so it builds and typechecks against the same versions every other framework package uses, instead of whatever the workspace happened to hoist.
  - `@igrp/template-migrator` gains a typecheck config for its `scripts/` folder; no change to the published CLI or migration set.
- fix(date-picker): render date-only ISO form values on the correct day west of Greenwich

  The date pickers declare their value as `Date | undefined`, but react-hook-form hands over
  whatever the API put in the form — typically a date-only ISO string such as `"2026-08-26"`.
  ECMAScript reads a date-only string as UTC midnight, so date-fns formatted it as the
  previous day in any UTC-N zone: `Atlantic/Cape_Verde` showed `26-08-2026` as `25-08-2026`.
  The calendar received the same value and highlighted the wrong day, so clicking the
  highlighted day wrote that wrong date back to the form.

  All four components were affected — `IGRPDatePickerSingle`, `IGRPDatePickerInputSingle`,
  `IGRPDatePickerRange` and `IGRPDatePickerMultiple`. Each now coerces the form value at the
  `field.value` boundary via the new `toLocalDate` / `toLocalDateRange` / `toLocalDates`
  helpers in `calendar-utils`. Strings that carry a time denote an instant and are passed
  through unshifted; `Date` values are untouched.

  Regression tests are pinned to a UTC-N zone, since these assertions pass in UTC and east of
  Greenwich with or without the fix.

- fix(form-list): stop `IGRPFormList` from seeding two rows instead of one

  `IGRPFormList` in form mode seeds one row when the array is empty and `allowEmpty` is
  off. The guard read the `fields` snapshot closed over by its own render, and `fields` is
  React state that lags the underlying array — so any second invocation of the effect
  against that same snapshot (React StrictMode's dev double-invoke, or a re-run before the
  field-array state flushed) still saw an empty list and appended a duplicate. Consumers
  saw two rows where exactly one was expected. The guard now reads the live form value,
  which reflects the append immediately.

  `IGRPForm` also no longer re-applies `defaultValues` that `useForm` already consumed on
  the first render. That mount-time `reset()` ran after child effects and wiped the row
  `IGRPFormList` had just seeded, leaving a list that rendered zero rows and never
  re-seeded. `isDirty` is now read during render so its subscription is registered on every
  run, not only on the runs that reach the guard.

- Library packaging hygiene across all published packages:

  - `@igrp/framework-next`: `next`, `react`, `react-dom` moved from `dependencies` to `peerDependencies` (range-based) — prevents duplicate React copies in consumer apps.
  - All packages: exact-pinned `peerDependencies` relaxed to caret ranges (`react ^19.2.0`, `next ^15.5.0`, `next-auth ^4.24.0`, `zod ^4.4.0`, etc.) so consumers on newer patch/minor versions no longer get unmet-peer errors.
  - `@igrp/igrp-framework-react-design-system`, `@igrp/framework-next-ui`: `tailwindcss` moved to `devDependencies` (Tailwind compiles in the consuming app); unused `zod` dependency removed from `next-ui`; duplicated `publishConfig.exports` removed.
  - `@igrp/framework-next-types`: added an `exports` map (blocks deep imports into `dist/`, consistent with the other packages).
  - `@igrp/framework-next`, `@igrp/template-migrator`: `types` condition now listed first in `exports`.
  - `@igrp/template-migrator`: added `license`, `author`, top-level `types`, `publishConfig.tag`/`access`; `clean` now uses cross-platform `rimraf`.
  - All packages: added `repository`/`homepage`/`bugs` metadata, normalized `engines.node` to `>=22`, added `./package.json` export.

- fix(stepper): render `IGRPStepperProcess` separators as a single-apex chevron

  The arrow between steps was drawn with two skewed pseudo-elements, each `h-4.25` (17px) and
  skewed about its own centre (y=8.5 and y=15.5) rather than the row's middle. On the `h-6`
  (24px) row this put the widest points at y=7 and y=17 with a dip at y=12, and pulled the top
  and bottom corners ~4.5px inward — a blunt, jogged, asymmetric separator (the mismatched
  `28deg`/`30deg` angles added to it). Any row taller than 34px also left a bald band across
  the middle, since two 17px halves cannot cover it.

  The shape is now a single `clip-path` polygon with its apex at `50%`, painted on a dedicated
  background layer inside each step, so it is symmetric, correct at any row height, and
  identical in light and dark. Rounded end caps moved to that layer; keeping the shape off the
  step itself means a focus ring on the step trigger is no longer clipped by the chevron.

  Step title behaviour is unchanged.

## 0.1.0-beta.145

### Patch Changes

- 7ffc339: fix(date-picker): render date-only ISO form values on the correct day west of Greenwich

  The date pickers declare their value as `Date | undefined`, but react-hook-form hands over
  whatever the API put in the form — typically a date-only ISO string such as `"2026-08-26"`.
  ECMAScript reads a date-only string as UTC midnight, so date-fns formatted it as the
  previous day in any UTC-N zone: `Atlantic/Cape_Verde` showed `26-08-2026` as `25-08-2026`.
  The calendar received the same value and highlighted the wrong day, so clicking the
  highlighted day wrote that wrong date back to the form.

  All four components were affected — `IGRPDatePickerSingle`, `IGRPDatePickerInputSingle`,
  `IGRPDatePickerRange` and `IGRPDatePickerMultiple`. Each now coerces the form value at the
  `field.value` boundary via the new `toLocalDate` / `toLocalDateRange` / `toLocalDates`
  helpers in `calendar-utils`. Strings that carry a time denote an instant and are passed
  through unshifted; `Date` values are untouched.

  Regression tests are pinned to a UTC-N zone, since these assertions pass in UTC and east of
  Greenwich with or without the fix.

- 928c46b: fix(form-list): stop `IGRPFormList` from seeding two rows instead of one

  `IGRPFormList` in form mode seeds one row when the array is empty and `allowEmpty` is
  off. The guard read the `fields` snapshot closed over by its own render, and `fields` is
  React state that lags the underlying array — so any second invocation of the effect
  against that same snapshot (React StrictMode's dev double-invoke, or a re-run before the
  field-array state flushed) still saw an empty list and appended a duplicate. Consumers
  saw two rows where exactly one was expected. The guard now reads the live form value,
  which reflects the append immediately.

  `IGRPForm` also no longer re-applies `defaultValues` that `useForm` already consumed on
  the first render. That mount-time `reset()` ran after child effects and wiped the row
  `IGRPFormList` had just seeded, leaving a list that rendered zero rows and never
  re-seeded. `isDirty` is now read during render so its subscription is registered on every
  run, not only on the runs that reach the guard.

## 0.1.0-beta.144

### Patch Changes

- 93cb0dd: fix(stepper): render `IGRPStepperProcess` separators as a single-apex chevron

  The arrow between steps was drawn with two skewed pseudo-elements, each `h-4.25` (17px) and
  skewed about its own centre (y=8.5 and y=15.5) rather than the row's middle. On the `h-6`
  (24px) row this put the widest points at y=7 and y=17 with a dip at y=12, and pulled the top
  and bottom corners ~4.5px inward — a blunt, jogged, asymmetric separator (the mismatched
  `28deg`/`30deg` angles added to it). Any row taller than 34px also left a bald band across
  the middle, since two 17px halves cannot cover it.

  The shape is now a single `clip-path` polygon with its apex at `50%`, painted on a dedicated
  background layer inside each step, so it is symmetric, correct at any row height, and
  identical in light and dark. Rounded end caps moved to that layer; keeping the shape off the
  step itself means a focus ring on the step trigger is no longer clipped by the chevron.

  Step title behaviour is unchanged.

## 0.1.0-beta.143

### Patch Changes

- 5a4ec99: - The design system now requires `zod` `^4.5.0` instead of `^4.4.0`, matching the range `@igrp/framework-next` already declares. Apps on zod `4.4.x` must upgrade to `4.5.x`.
  - `@igrp/framework-next-ui` pins `react`, `react-dom` and `next-auth` as devDependencies so it builds and typechecks against the same versions every other framework package uses, instead of whatever the workspace happened to hoist.
  - `@igrp/template-migrator` gains a typecheck config for its `scripts/` folder; no change to the published CLI or migration set.

## 0.1.0-beta.142

### Patch Changes

- b501876: - Default `IGRPCalendarSingle` month navigation to 5 years before and after today via DayPicker `startMonth` / `endMonth`, while still allowing consumers to override those props.
- f3e0c00: Library packaging hygiene across all published packages:

  - `@igrp/framework-next`: `next`, `react`, `react-dom` moved from `dependencies` to `peerDependencies` (range-based) — prevents duplicate React copies in consumer apps.
  - All packages: exact-pinned `peerDependencies` relaxed to caret ranges (`react ^19.2.0`, `next ^15.5.0`, `next-auth ^4.24.0`, `zod ^4.4.0`, etc.) so consumers on newer patch/minor versions no longer get unmet-peer errors.
  - `@igrp/igrp-framework-react-design-system`, `@igrp/framework-next-ui`: `tailwindcss` moved to `devDependencies` (Tailwind compiles in the consuming app); unused `zod` dependency removed from `next-ui`; duplicated `publishConfig.exports` removed.
  - `@igrp/framework-next-types`: added an `exports` map (blocks deep imports into `dist/`, consistent with the other packages).
  - `@igrp/framework-next`, `@igrp/template-migrator`: `types` condition now listed first in `exports`.
  - `@igrp/template-migrator`: added `license`, `author`, top-level `types`, `publishConfig.tag`/`access`; `clean` now uses cross-platform `rimraf`.
  - All packages: added `repository`/`homepage`/`bugs` metadata, normalized `engines.node` to `>=22`, added `./package.json` export.

## 0.1.0-beta.141

### Patch Changes

- 2d9bdef: - Add `IGRPRepetitiveComponent` — generic render-prop component for mapping a list of items with a key extractor, exported from the design system root
  - Fix `IGRPModalDialog` sticky header/footer layout: use `-mx-6 px-6` for true edge-to-edge spanning, correct z-index to `z-10`, and add `max-h-[95vh]` on the full-size variant; simplify `IGRPModalDialogDescription` to accept standard `children` instead of a `name` shorthand prop
  - Add template-migrator migration 24: resync `demo-v1` `(igrp)/layout.tsx` (hoists `IGRPQueryProvider`) and `.env.example` to beta.159, bumping all `@igrp/*` framework deps

## 0.1.0-beta.140

### Patch Changes

- 9e8e240: `IGRPCombobox`: default `value` to `undefined` instead of `""` so standalone
  uncontrolled usage persists the selection (previously the `localValue` path was
  dead and the selection never displayed).
- 781f753: `IGRPDataTable` client filter: derive `isFiltered` from the live column-filter
  state each render instead of memoizing on the stable `table` reference, so the
  Clear-filters button appears after a filter is applied.
- aca828e: DataTable date-range filter guards invalid/unparseable dates instead of
  silently dropping every row; `formatChartValue` abbreviates negative
  magnitudes (`-2.5M`); `getChartHeight`/`getChartWidth` honor an explicit `0`
  and drop their no-op ternaries.
- 1da77de: Memoize `IGRPDataTable`'s column helper, derived `allColumns`, and
  `filterDescriptors` (keyed on `columns`/`actions`). The component opts out of
  the React Compiler (`"use no memo"`, required by `useReactTable`), so these
  were rebuilt on every render and forced TanStack to reset its column model on
  any unrelated parent re-render. Documents in `IGRPDataTableProps` that callers
  must keep `data` and `columns` referentially stable.
- 6467e14: `IGRPDataTableButtonModal` no longer hosts its body inside
  `<DialogDescription asChild>`. That cloned arbitrary content (typically a whole
  form) onto Radix's `Slot`, which announced the entire subtree as the dialog's
  `aria-describedby` description and threw `React.Children.only` for any
  multi-root `render()`. The body now renders in a plain `<div>`, with a separate
  short visually-hidden `DialogDescription` satisfying the `aria-describedby`
  contract. `DialogTitle` is unchanged.
- d8daf50: `IGRPDataTableButtonAlert` no longer renders an empty `AlertDialogDescription`
  when the action has no description. The description is now guarded on `children`,
  so Radix gets no dangling `aria-describedby` and screen readers aren't handed an
  empty description node. (`IGRPAlertDialog` already guards on `description`.)
- 8cb2fc5: Default chart grid/axis/reference colors to semantic tokens instead of hardcoded
  hex (`#e5e7eb`/`#d1d5db`). `gridColor`/`referenceLineColor` now default to
  `var(--border)` and `axisColor` to `var(--muted-foreground)` across area, line,
  radar, radial, and bar charts, so gridlines and axes adapt to dark mode without
  per-chart overrides. The color props remain overridable.
- 6cb1cec: `src/index.css` (the Storybook root stylesheet) now `@import`s `./tokens.css`
  instead of carrying a hand-maintained duplicate of the `@theme inline` / `:root`
  / `.dark` token blocks. The duplicate had drifted — it lacked
  `--destructive-foreground`, `--indigo*`, and `--sidebar-active*` (which
  `lib/colors.ts` emits), so Storybook rendered those variants with undefined
  custom properties. `tokens.css` is now the single source of truth.

## 0.1.0-beta.139

### Patch Changes

- 0850757: charts: migrate to recharts 3. The chart primitives (`ChartContainer`/`ChartTooltipContent`/`ChartLegendContent`) are re-synced with upstream shadcn for the recharts 3 type surface (`DefaultTooltipContentProps`/`DefaultLegendContentProps`, `ResponsiveContainer` `initialDimension`). Horizon chart fixes for recharts 3 breaking changes: pie drops the removed `Pie.activeIndex` prop (interactive active segment is now driven by hover/tooltip state); pie and radial manual legends move from the removed `<Legend payload>` prop to the `content` render prop via a shared `ChartCustomLegend`; radial `LabelList.formatter` is rewritten for the new `(value) => …` signature (previously received `{ payload }`). `recharts` peer dependency is now `3.8.1`.

## 0.1.0-beta.138

### Patch Changes

- fc2fe20: - `next-auth`: add `console.error` diagnostics when introspection marks the refresh token inactive or when `refreshOidcAccessToken` returns an error flag or throws — makes login-loop root causes visible in server logs
  - `next`: replace `unstable_cache` with `React.cache()` in `use-user` — prevents stale 401s caused by rotating access tokens being embedded in the `unstable_cache` key

## 0.1.0-beta.137

### Patch Changes

- af28e9a: feat(ds): add asChild prop to IGRPButton for Slot-based rendering

## 0.1.0-beta.136

### Patch Changes

- 033e1d7: `IGRPDataTable`: disable TanStack's `autoResetPageIndex`/`autoResetExpanded` — their microtask-based reset dispatches state updates before the component mounts under React 19 concurrent rendering ("Can't perform a React state update on a component that hasn't mounted yet"). The page-index reset on filter/sort changes is now handled synchronously in `tableReducer` instead, preserving the previous UX.

## 0.1.0-beta.135

### Patch Changes

- 0eb0323: - `IGRPText`: deprecate the `variant` color prop and stop applying a hard-coded solid color class, so text color now inherits from `className` / semantic tokens instead of being forced to `primary`.
  - `IGRPStatusBanner`: drop redundant `cn()` wrappers around static className strings.

## 0.1.0-beta.134

### Patch Changes

- 6b42572: - Coordinated maintenance release: bump all framework packages to the next beta to keep versions aligned across the framework.

## 0.1.0-beta.133

### Patch Changes

- 1829701: refactor(ds): streamline imports and formatting in Horizon inputs, form, and i18n

  Non-functional readability pass — no API or runtime behavior change:
  - Consolidate multi-line imports/exports onto single lines in `input/search.tsx`, `input/text.tsx`, `i18n/context.tsx`, and `i18n/index.ts`.
  - Reformat the `IGRPForm` `useEffect` dependency array (same dependencies) and collapse a wrapper `div` className in `IGRPInputText`.

## 0.1.0-beta.132

### Patch Changes

- 62faea7: Design-system audit follow-ups (no public API breaks):
  - **`src/lib/colors.ts`**: replace raw Tailwind palette references (`text-emerald-700 dark:text-emerald-400`, `bg-red-500`, etc.) with semantic tokens (`text-success`, `bg-destructive`, …). Dark mode is now driven entirely by token theming. The `IGRPColors` shape and all exported types are unchanged.
  - **`tokens.css`**: add `--destructive-foreground`, `--indigo`, `--indigo-foreground` light and dark values plus their `@theme inline` entries, so `colors.ts` (and downstream consumers) can express the full destructive/indigo roles via semantic tokens.
  - **`IGRPForm`**: the `defaultValues` sync effect now skips reset when the form is dirty, so a parent re-rendering with a new `defaultValues` object reference no longer clobbers user input. Consumers that _want_ to overwrite dirty state should bump `resetKey` or call `formRef.current?.reset()` explicitly.
  - **`IGRPDataTable`**: extract `IGRPDataTableRowActions` to a separate file (`data-table/row-actions-cell.tsx`) without the `"use no memo"` directive, so the React Compiler can memoize per-row renders. The parent table file still opts out (required for `useReactTable`).
  - **Docs**: document the shadcn drift-checker script and the primitives-layer `dark:` policy in the package CLAUDE.md + README.
  - **Tests**: add a Vitest + React Testing Library setup (jsdom) with focused unit tests for `IGRPForm` (submit/validation/global error/dirty guard/pristine sync), `IGRPInputText` (label, helper, error, required), and `IGRPDataTable` (smoke + empty-state).

- 773b8b0: Design-system robustness pass — M1 (a11y), M2 (i18n + type safety), M3 (test breadth + side-effect hygiene). No breaking public API changes.

  **M1 — Accessibility / Slot forwarding**
  - `IGRPInputText` (form-context branch) and `IGRPInputSearch` (both branches) — fix shadcn `FormControl` Slot wiring: the `id` from `useFormField()` now lands on the `<input>` element instead of the positioning wrapper div, so the `<FormLabel htmlFor>` association is correct, screen readers announce labels, and clicking the label focuses the input. The positioning wrapper still exists as a sibling for icon overlays.
  - New a11y assertions in the IGRPForm test suite: clicking `<FormLabel>` focuses the underlying input, and after validation failure the input carries `aria-invalid="true"` plus `aria-describedby` pointing at the form message id.

  **M2 — i18n provider + IGRPForm type tightening**
  - New `IGRPI18nProvider` + `useIGRPi18n()` hook + `IGRPI18nStrings` / `IGRPI18nStringsOverride` types under the new `i18n/` module. pt-PT defaults are exported as `IGRP_I18N_DEFAULTS_PT_PT`. Provider performs per-group shallow merge; missing keys fall back to defaults.
  - Wired into `IGRPDataTable` (`clientClearLabel`, `notFoundLabel`), `IGRPInputPhone` (placeholder, country selector label, default option), `IGRPInputPassword` (toggle aria-label), `IGRPInputNumber` (increment/decrement labels, invalid-value message), `IGRPForm` (submission error toast title + fallback message). Component-level props still override the provider value when supplied.
  - Removed file-level `eslint-disable @typescript-eslint/no-explicit-any` from `IGRPForm`. The remaining `any` is bounded to a single-line type alias (`type AnyZod = z.ZodType<Record<string, any>, any, any>`) that mirrors react-hook-form's `FieldValues` constraint — the `any`s exist to thread through to a third-party generic, not to weaken the public surface. Internal `useForm` / `Resolver` / `UseFormReturn` middle generics tightened from `any` → `unknown`.

  **M3 — Test breadth + side-effect hygiene**
  - New tests: `input-password.test.tsx`, `input-number.test.tsx`, `input-search.test.tsx`, `i18n/__tests__/context.test.tsx`, `scripts/side-effects.test.mjs`. Coverage now includes stepper math, visibility toggle, search submit/Enter, i18n provider merge semantics, and tree-shake hygiene. Suite: 85 tests across 10 files, all green.
  - `scripts/side-effects.test.mjs` is a regression guard: every `.ts`/`.tsx` source file must be free of top-level CSS imports and bare top-level function calls. Catches patterns that would silently defeat consumer tree-shaking with `sideEffects: ["*.css"]`.
  - `form-list.tsx`: replaced `Object.assign(IGRPFormList, { displayName: … })` with direct `IGRPFormList.displayName = …` assignment — equivalent behavior, doesn't trip the side-effect guard, more idiomatic.

- b88c4b1: Add dedicated `--sidebar-active` / `--sidebar-active-foreground` tokens (light + dark, registered in `@theme inline`) for the selected sidebar menu item. Defaults to a `color-mix` tint of `--sidebar-primary` so the highlight tracks the active theme, while remaining independently overridable by consumers.

## 0.1.0-beta.131

### Patch Changes

- 48d2818: Web Interface Guidelines a11y pass: fix dead expander button and inverted theme-color constants; default `aria-hidden` on `IGRPIcon` and enforce an accessible name on icon-only `IGRPButton`; standardize input `aria-describedby`/label wiring and password hardening; add live regions to alert/notification/chat/form; scope `transition-all` and add reduced-motion guards; correct invalid ARIA on stepper/menu-navigation; locale-aware date formatting via `Intl.DateTimeFormat`. Note: `IGRPDataTableCellDate` props change from `dateFormat` to `language`/`dateOptions`.
- 48dd45c: - Use `move-cli` instead of the cmd.exe `move` builtin in the `build:babel` step so the build runs on non-Windows platforms.
- 3377f52: chore(design-system): close-out Bundle A — finish /styles removal, catalogue deltas, add IGRPMenubar, harden drift script
  - Remove the deprecated `/styles` export entirely: dropped from `publishConfig.exports`, the `tailwind:build` script and its build-chain invocation are gone, the generated `src/styles.css` is deleted, `@tailwindcss/cli` dropped from devDependencies. Templates import `/tokens` only and compile Tailwind in the app. README and CLAUDE.md updated to reflect the removal.
  - Catalogue the four remaining IGRP-custom primitive deltas in `COMPONENTS.md` (Accordion, Form, Popover, RadioGroup) alongside the existing Button entry. Combined with Button, this is the complete intentional-divergence baseline the drift detector compares against.
  - Drift detector hardening: spawn options now use `shell: process.platform === "win32"` so `npx`/`npm` shims resolve on Windows; removed the `#!/usr/bin/env node` shebang from the `.mjs` so vitest 4.1.x can import it without a parser error.
  - `drift-baseline-2026-05.md`: first end-to-end run captured. The run revealed two further structural defects in the script (non-interactive `init` blocks on a prompt → no `components.json`; `hasDrift` swallows non-zero CLI exits as `ok`). No actionable baseline this cycle; the next baseline will be the first real one after those fixes land in a follow-up.
  - Add `IGRPMenubar` Horizon wrapper — pure re-export of all 16 primitive `Menubar*` sub-components under `IGRP*` aliases, mirroring the `IGRPDropdownMenu` pattern. Closes the Horizon-layer Menubar gap.

- db24347: Replace raw color utilities with semantic tokens: add a `--highlight` / `--highlight-foreground` token (used by `IGRPText` highlighting) and drop manual `dark:bg-zinc-900/60` overrides on `IGRPModalDialog` sticky header/footer. Reconcile the legacy `index.css` theme with `tokens.css` by adding the previously missing `success`/`warning`/`info` tokens so the `/styles` build matches the `/tokens` export.
- c412311: refactor(design-system): peer-dep heavy libs, deprecate /styles export, add COMPONENTS.md + shadcn-drift detector
  - Move `react-hook-form`, `zod`, `recharts`, `@tanstack/react-table`, `date-fns`, and `lucide-react` from `dependencies` to `peerDependencies` so consumers can upgrade them independently and avoid duplicate copies. Loosened semver ranges; mirrored as `devDependencies` so the DS still builds standalone.
  - Deprecate the `/styles` export. Removed from the dev `exports` map; kept in `publishConfig.exports` for one more beta as a soft-deprecation window. Scheduled for removal in the next beta. Templates must import `/tokens` only and compile Tailwind in the app.
  - Add `packages/design-system/COMPONENTS.md` — three-layer (Horizon / Primitive / Custom) reference map with IGRP deltas from upstream shadcn and the experimental-layer promotion criteria.
  - Add `pnpm drift:shadcn` — periodic-maintenance script that compares each primitive against upstream shadcn via the CLI `--diff` flow. Not wired into CI.

- 55b7077: design-system: define the missing `--chart-6/7/8` tokens (violet/red/lime, light + dark) that `IGRP_CHART_COLORS` already referenced, so charts with 6–8 series render correct fills instead of blanks. Replace the hardcoded `dark:border-slate-800/60` on the data-table header row with the semantic `border-border` token. Make the data-table input-filter accessible label configurable via a new `ariaLabel` prop (and matching `ariaLabel` on the filter descriptor); pt-PT default labels are unchanged.

  template: extend the theme variants (blue/green/amber/default/mono) beyond `--primary` to also re-theme `--ring`, `--sidebar-primary`, and (for the colored themes) the primary `--chart-1` series, so a selected theme expresses brand identity across focus rings, the active sidebar item, and charts.

## 0.1.0-beta.130

### Patch Changes

- 2a06c02: fix(design-system): add Spinner primitive; announce IGRPLoadingSpinner via role=status; next/image for cropper preview; autocomplete/inputmode on phone & url inputs; replace raw tailwind colors with semantic tokens; narrow transition-all in horizon layer; honor prefers-reduced-motion on animations
- a1fbb7c: - Raise the minimum supported Node.js engine from `>=20.x.x` to `>=22.x.x` to match the rest of the monorepo.

## 0.1.0-beta.129

### Patch Changes

- ac94a9c: Promote experimental components to Horizon: IGRPBreadcrumb (with size/color variants and dropdown collapsing), IGRPBanner (cookie and announcement variants), IGRPImageCropper (basic/circular/zoom/preview variants); add dropzone variant to IGRPInputFile with all UI strings configurable as props
- a4ef1fe: Add success, warning, info as first-class semantic tokens; replace all raw Tailwind colors in IGRPStatsCard with semantic tokens; fix proportional icon sizing in IGRPStatsCard; standardize IGRPButton icon sizes to Tailwind scale and gap to gap-1.5
- 9a0dd9b: fix(data-table): fix filter state desync, date range picker, clear-all button, select rendering, and a11y issues
- 9f9ee3d: Add createIGRPColumnHelper with cellType shortcuts, unified actions prop, declarative filter descriptors, onQueryChange server-side callback, and pagination config prop to IGRPDataTable
- 72268fd: a11y/polish pass: focus rings, motion-safe animations, tabular-nums, text-balance, onError callback, remove stale iconSize prop
- ba86302: Remove dead experimental components (timeline, sheet, progress, appointment-picker); remove IGRPStandaloneList and IGRPRepetitiveComponent; fix sidebar cookie restore on mount; add shadcn audit date tracking to all primitives

## 0.1.0-beta.128

### Patch Changes

- fe2ed3d: - Update `@types/node` to v25.7.0 across all framework packages
  - Bump `typescript-eslint` and `vitest` to latest versions

## 0.1.0-beta.116

### Patch Changes

- beta.116 — template migrator CLI, lock file relocation, and release tooling fixes.

  @igrp/template-migrator
  - New CLI package that automates IGRP template upgrades via `pnpm dlx @igrp/template-migrator@latest`.
  - Bundles all 6 demo-v1 migration guides (01–06) as a cumulative manifest with embedded payloads.
  - Commands: status, plan, apply (--yes / --to), list, rollback, check (CI gate).
  - Lock file moved from root `.igrpmigrations.lock.json` → `.igrpmigrations/lock.json`; backward-compat read of old path on first run.
  - Prebuild pack script cleans payload output on every run to prevent stale files.
  - tsup config: shims disabled (no \_\_dirname polyfill injection before shebang), banner removed (shebang lives in src/cli.ts line 1).

  @igrp/framework-next-template (templates/demo-v1)
  - `.igrpmigrations/lock.json` pre-seeded to mark all 6 migrations as applied.
  - `create-zip-template.ps1` updated to strip migration guides and payloads from the published zip — only `lock.json` is included so consumers start fully up-to-date.
  - `MIGRATING.md` added: end-user upgrade guide (status → plan → apply workflow).

## 0.1.0-beta.115

### Patch Changes

- Edge-safe auth refactor + App Router error-handling overhaul.

  @igrp/framework-next-auth
  - Split withIGRPAuth() into Edge-safe shell + lazy Node helpers; next-auth (main) and next/headers are no longer static imports. Fixes TypeError reading 'custom' from openid-client leaking into the Edge middleware bundle under Next.js 15.5.15.
  - interopDefault() helper normalizes CJS/ESM default-import mismatch against next-auth v4 (KeycloakProvider, NextAuth).
  - tsup is now the single producer of dist/; added ./oidc and ./providers subpath exports; trimmed root barrel to Edge-safe modules only.
  - Tolerates AUTH_PROVIDER=none by returning a stub instance (404 on auth routes) instead of crashing NextAuth with an empty providers array.

  @igrp/framework-next
  - New ./errors subpath with typed IgrpError hierarchy (IgrpConfigError, IgrpAuthConfigError, IgrpLayoutDataError) and isIgrpError structural guard — designed to survive production error.message redaction via stable error.name.
  - Access-management config validation moved from IGRPLayout into igrpBuildConfig so throws fire at root-segment render where global-error.tsx can catch them.
  - IGRPLayout and fetchLayoutData now throw typed errors instead of raw Error.

  @igrp/framework-next-ui
  - New IGRPSegmentError component for segment-level error.tsx boundaries — renders inside layout chrome, offers reset + go-home actions, accepts resolveCopy(error) for i18n.

  @igrp/framework-next-template (templates/demo-v1)
  - New isAuthBypass() helper unifies IGRP_PREVIEW_MODE=true and AUTH_PROVIDER=none; /login, /logout, /api/auth/\* are all 302'd to / when bypassed.
  - Full App Router error boundary coverage: global-error.tsx, root error.tsx, (auth)/error.tsx, rewritten (igrp)/error.tsx to use IGRPSegmentError.
  - New reportError() hook and error-messages.ts Portuguese copy keyed by IgrpError.code.
  - serverSession() no longer swallows typed errors; logout page hardened with .catch + fallback redirect + 3 s safety timeout.

  See templates/demo-v1/.igrpmigrations/05.MIGRATIONS-23042026.md and 06.MIGRATIONS-23042026.md for the full migration guides.

## 0.1.0-beta.114

### Patch Changes

- Edge-safe auth refactor + App Router error-handling overhaul.

  @igrp/framework-next-auth
  - Split withIGRPAuth() into Edge-safe shell + lazy Node helpers; next-auth (main) and next/headers are no longer static imports. Fixes TypeError reading 'custom' from openid-client leaking into the Edge middleware bundle under Next.js 15.5.15.
  - interopDefault() helper normalizes CJS/ESM default-import mismatch against next-auth v4 (KeycloakProvider, NextAuth).
  - tsup is now the single producer of dist/; added ./oidc and ./providers subpath exports; trimmed root barrel to Edge-safe modules only.
  - Tolerates AUTH_PROVIDER=none by returning a stub instance (404 on auth routes) instead of crashing NextAuth with an empty providers array.

  @igrp/framework-next
  - New ./errors subpath with typed IgrpError hierarchy (IgrpConfigError, IgrpAuthConfigError, IgrpLayoutDataError) and isIgrpError structural guard — designed to survive production error.message redaction via stable error.name.
  - Access-management config validation moved from IGRPLayout into igrpBuildConfig so throws fire at root-segment render where global-error.tsx can catch them.
  - IGRPLayout and fetchLayoutData now throw typed errors instead of raw Error.

  @igrp/framework-next-ui
  - New IGRPSegmentError component for segment-level error.tsx boundaries — renders inside layout chrome, offers reset + go-home actions, accepts resolveCopy(error) for i18n.

  @igrp/framework-next-template (templates/demo-v1)
  - New isAuthBypass() helper unifies IGRP_PREVIEW_MODE=true and AUTH_PROVIDER=none; /login, /logout, /api/auth/\* are all 302'd to / when bypassed.
  - Full App Router error boundary coverage: global-error.tsx, root error.tsx, (auth)/error.tsx, rewritten (igrp)/error.tsx to use IGRPSegmentError.
  - New reportError() hook and error-messages.ts Portuguese copy keyed by IgrpError.code.
  - serverSession() no longer swallows typed errors; logout page hardened with .catch + fallback redirect + 3 s safety timeout.

  See templates/demo-v1/.igrpmigrations/05.MIGRATIONS-23042026.md and 06.MIGRATIONS-23042026.md for the full migration guides.

## 0.1.0-beta.102

- Initial changelog. Future releases will be documented via [Changesets](https://github.com/changesets/changesets).
