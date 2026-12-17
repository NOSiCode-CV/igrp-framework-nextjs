# @igrp/framework-next-ui

## 0.3.0-next.9

### Patch Changes

- Updated dependencies [759e5ed]
  - @igrp/igrp-framework-react-design-system@0.3.0-next.5

## 0.3.0-next.8

### Patch Changes

- Updated dependencies [51be192]
  - @igrp/igrp-framework-react-design-system@0.3.0-next.4

## 0.3.0-next.7

### Patch Changes

- c67ddcb: - A drawer moves keyboard focus inside when it opens (vaul defaulted `autoFocus` to false, so Tab walked the page behind it).
  - Below 768 px, `as="nav"` tabs, the copy button, `Toggle size="lg"`, the page back link and the breadcrumb home link keep the 44 px touch target.
- Updated dependencies [c67ddcb]
  - @igrp/igrp-framework-react-design-system@0.3.0-next.3

## 0.3.0-next.6

### Patch Changes

- 3063ba5: - Header controls (theme switcher, notifications, language, settings) and breadcrumb links keep the design system's 44 px touch target below 768 px; they were forced to 24 px (settings 16 px).

## 0.3.0-next.5

### Patch Changes

- Updated dependencies [87fe36b]
  - @igrp/igrp-framework-react-design-system@0.3.0-next.2

## 0.3.0-next.4

### Patch Changes

- Updated dependencies [1c2acb2]
  - @igrp/igrp-framework-react-design-system@0.3.0-next.1

## 0.3.0-next.3

### Patch Changes

- 666e6e3: Layout without a sidebar (`IGRPLayoutFull sidebar={null}`): the page area now paints `bg-background`, as it does with a sidebar. Before, the page showed through to whatever was behind it; in apps whose `body` is transparent (demo-v1's `globals.css`) that was the browser canvas, so the page was black and its text unreadable.

## 0.3.0-next.2

### Patch Changes

- 02e715a: Header search trigger (`IGRPTemplateCommandSearch`): same height and text size as the other header controls (`size="default"` instead of `lg`), and no fixed width, so the shortcut is no longer cut off between 640 and 1023 px. The shortcut uses the design system `KbdGroup` and `Kbd`, one key each. Below 640 px the trigger is a borderless icon; from 640 px it shows the icon and the keys, with a «Pesquisar» tooltip; from 1024 px it also shows «Pesquisar…». The accessible name is now «Pesquisar (Ctrl+K)» (or «⌘+K» on Apple), with `aria-haspopup="dialog"` and `aria-keyshortcuts`.
  
  New catalog key `commandSearch.triggerName` (pt «Pesquisar», en «Search», fr «Rechercher»). The `commandSearch` texts use «…» instead of «...», and the pt placeholder is now «Escreva um comando ou pesquise…».

## 0.3.0-next.1

### Patch Changes

- Updated dependencies [8feb46d]
  - @igrp/framework-next-auth@0.3.0-next.1
  - @igrp/framework-next-types@0.3.0-next.1

## 0.3.0-next.0

### Patch Changes

- - The DS v3 packages are published as `0.3.0-next.*` under the `next` tag. `latest` stays on `0.2.0-beta.*`.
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
- 15a2a1b: Leftovers of the canvas boards «Botão», «Tooltip», «Horizonte» and «Acento por entidade».
  
  - `IGRPButton`: with the `disabledReason` tooltip open, the reason is now read once. The reason text under the button leaves `aria-describedby` while the tooltip, which carries the same text, is open.
  - `IGRPButton`: a popup trigger (menu, select) with `disabledReason` no longer opens. Pointer down and the Enter, Space and arrow keys are cancelled, as the click already was.
  - `IGRPPageHeader`: the 2 × 64 px horizon stroke now starts under the title, also with a back button.
  - Tooltips wait 300 ms everywhere: the collapsed sidebar's tooltips (`SidebarMenuButton`), and the hover preview of `IGRPInfoTip`. A click on the InfoTip still pins it at once, and focus still opens it at once.
  - next-ui: `IGRPNestedProviders` no longer sets the app-wide tooltip delay to 0, so every `IGRPTooltip` in an app opens after 300 ms.
  - next-ui: the sidebar wrapper in `IGRPRootProvidersFull` sits on `--z-sticky` instead of `z-45`, so a dialog's overlay now covers the sidebar.
  - next-ui, **behaviour change for Application Center brands**: `igrpBrandingToCss` (and so `IGRPBrandingStyle`) emits only the entity accent: `--primary` in light, `--primary` and `--link` in dark. Each value must pass `igrpCheckEntityAccent` (4.5:1 contrast). Every other Token in a Brand, and any accent that fails the check, has no effect any more. The stored Brand is not changed: `igrpParseBranding` still returns every Token, so the data stays as it was. `IGRP_BRANDING_CORE_TOKENS`, the editor catalog, now lists only `--primary` and `--link` (dark only).
- b75fc6b: More fixes from the DS v3 final review.
  
  - `IGRPDateField`: Enter after an unfinished edit no longer submits the previous date; it shows why the text is not a date. A year before 1000 is refused ("Indique o ano com 4 algarismos, p. ex. 2026.", new i18n key `dateField.year`); `01/01/0026` was read as 1926.
  - `IGRPDateField`, `IGRPPhoneField` and `IGRPIdentifierField` drop the text typed, their own error and the last search result when the value is set from outside: `reset()`, `setValue()`, a new `resetKey` or a new controlled `value`.
  - `IGRPAddressField` in a form: the error describes every control and marks it `aria-invalid`, and the error summary's link moves focus to the island (or the country, abroad).
  - `IGRPInputPhone`: pasting into a field disabled with a reason no longer changes its value.
  - Sidebar group labels (`SidebarGroupLabel`, and the next-ui menu sections and search results) use the full `--sidebar-foreground` instead of 70 % of it, which was 3.34:1 on the light sidebar.
  - next-ui: the skip link, the breadcrumbs and the command-search button use the design system's focus ring (`focus-ring`) instead of a ring of their own from `--ring`.
  - Branding: the editor offers `--active-bar` (the active item's bar) instead of `--sidebar-ring`, which no longer changes anything. There are still 50 tokens. A brand that already sets `--sidebar-ring` keeps the value, without effect.
  - Template migration `114-outline-focus-ring`: the base layer of `src/styles/globals.css` uses `outline-focus-ring/50` instead of `outline-ring/50`. Same colour; it prepares the removal of the `--ring` alias.
- c060cba: Fixes from the DS v3 review.
  
  - `disabledReason` is now accepted only by the text fields that show it: `IGRPInputText`, `IGRPTextarea`, `IGRPInputPassword`, `IGRPInputUrl`, `IGRPInputNumber`, `IGRPInputTime`, `IGRPInputPhone` and `IGRPInputSearch`. It is no longer on `IGRPInputProps`. Before, `IGRPSelect`, `IGRPCheckbox`, `IGRPSwitch` and the other fields accepted it and ignored it. The new `IGRPDisabledReasonProps` type holds the prop.
  - A field disabled with a reason is left out of the form data, like a disabled field, and Enter in it no longer submits the form.
  - In dark, the border of an invalid field is solid `--destructive`. At 50 % it fell under 3:1 against the card. This covers button, checkbox, native select, radio group, select, switch, textarea, the phone country selector and the radio option cards.
  - `IGRPInputUrl`: with the protocol selector focused, the focus ring is drawn on the whole field. Before, a second ring was drawn on the selector, inside the field.
  - `IGRPCopyTo`'s "copied" icon and the next-ui loading spinner use `--link`. `--primary` is 1.9:1 on the dark page.
  - Branding: the editor's core tokens no longer offer `--ring`, which is now an alias of `--focus-ring` and the focus ring does not follow the brand. They offer `--destructive-solid` instead, the fill of the destructive button, since `--destructive` no longer colours it. There are still 50 tokens. A brand that already sets `--ring` keeps the value, but it has no effect on the design system.
- 17bd9c8: Open DS v3 design decisions, settled on 30/11/2026, and the pending canvas items.
  
  - `Button` default size: horizontal padding 16 px (`px-4`, was 14 px).
  - `IGRPDataTable` header cell: 40 px high with 14 px padding (was 38/12); still 13 px/600 in `--muted-foreground`.
  - Active navigation item: the left bar is 3 px (was 2 px), on top-level items and on the submenu rail; weight stays 600. The selected table row keeps its 2 px bar.
  - `Button` pressed state: outline and ghost use the new token `--muted-active` (`--muted` 70 % + `--input`); destructive keeps the hover fill; link keeps the hover underline.
  - `IGRPInputFile`: rejected files are rows of the list, with the catalog message and a remove button; the X of a row that is uploading is «Cancelar envio de {nome}» (new key `inputFile.cancelUpload`) and aborts it; an upload failure is announced with `role="alert"`; the drop zone hover uses the `--foreground` border. `rejectedAlertTitle` is deprecated and no longer shown.
- 6e3829e: Sidebar: entity switcher at the top (DS `IGRPEntitySwitcher`). `IGRPTemplateSidebar` and `IGRPSidebarDataProvider` take `entities`, `currentEntityId`, `onEntityChange`, `entityHref(entityId, pathname)` and `entityHrefTemplate` (`{entity}` and `{path}` placeholders, built by the new `igrpBuildEntityHref`). A switch calls `onEntityChange`, then navigates with `router.push` to the built URL. The new part `IGRPSidebarEntitySwitcher` follows the collapsed state. Without entities the sidebar is unchanged. `IGRPLayoutSidebar` takes the serialisable ones: `entities`, `currentEntityId`, `entityHrefTemplate`. Opening «Início» when the page does not exist in the other entity stays with the app.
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
- 2ba5a60: New pieces from the canvas «Identidades v3» that had no component.
  
  - `IGRPListToolbar`, `IGRPListToolbarSearch` and `IGRPListToolbarSelect`: the row above a list, with a search field that takes the free space and filter selects that read «Departamento: Todos».
  - `IGRPMetricGrid` and `IGRPMetricCard`: the dashboard metric row (first metric 2fr, the others 1fr) and its card, with a label link, a 700 tabular value (40px with `emphasis`), a muted caption and an optional sparkline (`trend`).
  - `IGRPAttentionCard`: rows of what needs the user now, each with a muted icon, the text and an action link.
  - `IGRPShortcutsCard`: frequent tasks as full-width outline buttons, left aligned.
  - `IGRPDataTableCellLink` takes `description`: a 12px muted second line under the link.
  - Column `meta.numeric`: the header and cells are right aligned with `tabular-nums`.
  - Sidebar counters: `IGRPSidebarDataArgs.menuBadges` (`@igrp/framework-next-types`) maps a menu `code` to a number or text, and `@igrp/framework-next-ui` shows it as a pill beside that top-level item (`IGRPTemplateMenus` also takes it as `badges`). The app computes the values; Access Management does not send them.
- 92f9848: The active navigation item and a selected table row now share one mark: the selection tint plus a 2px `--active-bar` on the leading edge.
  
  - `--sidebar-active` is now `var(--sidebar-accent)` (Névoa in light, Marian in dark) instead of a 10% or 18% wash of `--sidebar-primary`. Apps that override `--sidebar-active` keep their value.
  - `IGRPMenuNavigation`: the active section uses `bg-accent` with the bar, and keeps `aria-current="page"`.
  - `IGRPDataTable`: a selected row uses `bg-accent` (was `bg-muted`) with the bar on its first cell, besides the checked box.
  - next-ui sidebar menus: the bar on the active item and on the submenu rail uses `--active-bar`. `--sidebar-primary` was 1.88:1 against the dark sidebar.
- 4dd4e88: Next.js 16 support. The `next` peer range is now `^15.5.0 || ^16.0.0`, and the packages build and test against 16.4.6. Apps on 15.5 keep working.
  
  Template migration `115-next-16` moves the app to `next` 16.4.6 (with `@types/node` 26.6.11 and `@types/react` 19.3.3). It also renames `experimental.browserDebugInfoInTerminal` to `logging.browserToTerminal` in `next.config.ts`, adds `.next/dev/types` and `jsx: "react-jsx"` to `tsconfig.json`, and makes the middleware answer `/api/auth/session` with the preview session under auth bypass. Without that last change, on Next.js 16 in `next dev`, preview mode sent every page back to the home page right after it loaded.
  
  `src/middleware.ts` keeps its name: Next.js 16's `proxy.ts` only runs on the Node.js runtime, and the template's middleware runs on Edge.
- 571c57b: Idle session timeout, mounted by the framework. Set `sessionTimeout: { idleMinutes?, warnSeconds?, logoutUrl? }` in the config passed to `igrpBuildConfig` and `IGRPRootLayout` mounts `IGRPManagedSessionTimeout`: «Continuar sessão» refreshes the session with `update()`; expiry is a full logout (`logoutUrl`, default `/logout`, which also ends the identity provider's session, so a live SSO session cannot sign the person straight back in). `logoutUrl` must be a path in the app. Off by default and never mounted in preview mode. `IGRPSessionTimeout` now saves a form draft on expiry (`draftKey` + `getDraft`, or `useIGRPSessionDraft` for the framework-mounted one; read it back with `igrpReadDraft`, remove it with `igrpClearDraft`) and announces the time left at 2 min, 1 min and 30 s in a polite live region (new catalog key `sessionTimeout.announce`).
- Updated dependencies
- Updated dependencies [29d5624]
- Updated dependencies [9ad1667]
- Updated dependencies [16cc76e]
- Updated dependencies [38085f4]
- Updated dependencies [335f11c]
- Updated dependencies [7c426ca]
- Updated dependencies [409ac58]
- Updated dependencies [c50b9bd]
- Updated dependencies [ff78aaf]
- Updated dependencies [4bad854]
- Updated dependencies [15a2a1b]
- Updated dependencies [a9cc1b3]
- Updated dependencies [9f2009b]
- Updated dependencies [b07080c]
- Updated dependencies [8e32137]
- Updated dependencies [4e5e8e2]
- Updated dependencies [fc58da8]
- Updated dependencies [2395c89]
- Updated dependencies [b75fc6b]
- Updated dependencies [f18d5b3]
- Updated dependencies [c060cba]
- Updated dependencies [dbc363b]
- Updated dependencies [e867264]
- Updated dependencies [17bd9c8]
- Updated dependencies [2383535]
- Updated dependencies [7d3be92]
- Updated dependencies [5893bff]
- Updated dependencies [bb9f2cd]
- Updated dependencies [106b9c9]
- Updated dependencies [f0e33db]
- Updated dependencies [cc6eb6f]
- Updated dependencies [d2dc5af]
- Updated dependencies [8e05b81]
- Updated dependencies [67246a6]
- Updated dependencies [d0c8f39]
- Updated dependencies [2786f3f]
- Updated dependencies [bdabed1]
- Updated dependencies [c1340d8]
- Updated dependencies [2395c89]
- Updated dependencies [b693c80]
- Updated dependencies [f47162f]
- Updated dependencies [571c57b]
- Updated dependencies [2adbeee]
- Updated dependencies [ff41a2d]
- Updated dependencies [dc26210]
- Updated dependencies [d277a53]
- Updated dependencies [6e3829e]
- Updated dependencies [ccc9c36]
- Updated dependencies [1970364]
- Updated dependencies [1970364]
- Updated dependencies [1970364]
- Updated dependencies [1970364]
- Updated dependencies [1970364]
- Updated dependencies [2ba5a60]
- Updated dependencies [17bd9c8]
- Updated dependencies [a1ac107]
- Updated dependencies [9abe304]
- Updated dependencies [1078d1d]
- Updated dependencies [08fc0cb]
- Updated dependencies [f1ed5f3]
- Updated dependencies [3544907]
- Updated dependencies [ee758b6]
- Updated dependencies [84f2d28]
- Updated dependencies [e97bc37]
- Updated dependencies [2d0c50a]
- Updated dependencies [0255696]
- Updated dependencies [92f9848]
- Updated dependencies [9937b6e]
- Updated dependencies [0205405]
- Updated dependencies [4dd4e88]
  - @igrp/framework-next-auth@0.3.0-next.0
  - @igrp/framework-next-types@0.3.0-next.0
  - @igrp/igrp-framework-react-design-system@0.3.0-next.0

## 0.2.0-beta.23

### Patch Changes

- 7f1ad42: Package and build fixes from a review of each package's build:
  
  - `@igrp/framework-next`: `next-intl` is now a peer dependency (`^4.16.1`), not a pinned dependency. The root layout mounts next-intl's provider and the app calls its hooks, so both must use one copy; a version mismatch used to install two and lose the context. Apps already depend on `next-intl`.
  - `@igrp/framework-next-ui`: `lucide-react` is now a peer dependency, as in the design system. The unused `clsx` and `class-variance-authority` dependencies are removed.
  - `@igrp/framework-next-auth`: every `exports` entry has a `default` condition, so resolvers without the `import` condition (`require()` of ESM, CommonJS test runners) find it.
  - `@igrp/igrp-framework-react-design-system`, `@igrp/framework-next-ui`, `@igrp/framework-next`: no `.d.ts.map` files in the package. They pointed at `src/`, which is not published.
  - `@igrp/template-migrator`: the build clears `dist/` first, so files from older builds are no longer published. `yaml` moves to `devDependencies`: only the build scripts use it.
- 8342c98: Spacing now uses `flex` + `gap-*` instead of `space-x-*` / `space-y-*`, following the shadcn rule. Tailwind v4 builds `space-y-*` as a margin on every child but the last, so a hidden or empty last child left a visible blank band.
  
  - `IGRPTextList` (and `igrpTextlistVariants`): the list is `flex flex-col`; `spacing` maps to `gap-1` / `gap-2` / `gap-4`.
  - `IGRPInputFile`: the error list uses `flex flex-col gap-1`. List markers stay.
  - `IGRPModalDialog` header: dropped a no-op `space-y-0`.
  - next-ui: the auth form, the segment error view and the nav-user menu header use `gap-*`.
  
  The `AvatarGroup` primitive keeps `-space-x-2`: the avatars overlap with a negative margin, which `gap` cannot do.
- d83c90f: Centra verticalmente os separadores do cabeçalho; estavam alinhados ao topo.
- c5939b7: Fixes from the 2026-11-25 audit:
  
  - A menu `url` that starts with `/\` or `\` is now an external link. Browsers read it as `//host`, so it left the app while it rendered as an internal link.
  - Menu items on the same route that differ only by query string (`/list?status=open`, `/list?status=closed`) now each highlight on their own. `IGRPTemplateMenus` reads `useSearchParams()`, so a static route that renders it outside `IGRPLayoutSidebar` needs a `<Suspense>` boundary.
  - Ctrl+K / Cmd+K opens the command palette with Caps Lock on.
- a6af114: `igrpResolveErrorCopy` reads the platform code from `error.digest` (`<id>|<code>`) when the error has no `code` of its own. A server-thrown `IgrpError` now gets its catalog copy in production instead of the generic copy. Only a key of the `byCode` catalog is used, so an `AppError` message in the digest still falls through.
- 82a22d3: `igrpChromeStringsFor` no longer returns `Object.prototype` members for a locale tag such as `constructor` or `__proto__`. Such a value in the `IGRP_LOCALE` cookie made every chrome component throw, including `IGRPGlobalError`; it now falls back to Portuguese like any other unsupported tag.
- f77fd3b: Menu items that open in a new tab (`target: "_blank"`) now keep the app's `basePath` on internal links. Before, with `NEXT_PUBLIC_BASE_PATH=/apps/template`, a `pageSlug: "users"` item opened `/users` instead of `/apps/template/users`. Absolute URLs are unchanged.
- 7f1ad42: Performance fixes from a review against the Vercel React rules:
  
  - The header logo and the app switcher images no longer use `priority`. The header preloaded both the light and the dark logo at high priority on every page, and one of them is always hidden.
  - The command palette folds (accents and case) each item's keywords once when it renders, not again on every keystroke for every item.
  - A sidebar folder in expanded mode no longer mounts a tooltip that can never show.
- 7b43f45: The template chrome follows the shadcn rules:
  
  - Header, sidebar and header-slot loading placeholders use the design-system `Skeleton`. They are now `rounded-md`.
  - The app switcher, user menu, breadcrumb overflow menu and collapsed-sidebar folder menu put their items in a `DropdownMenuGroup`.
  - Icons in buttons, alerts and breadcrumbs no longer set their own size. The component sizes them. The retry and home icons on the error pages lose the extra `mr-2`, so the gap to the label is now 6 px.
  - The retry spinner stops when the user prefers reduced motion.
- f5605ac: `IGRPNestedProviders` wraps the app in `IGRPTooltipProvider` (delay 0, as before) instead of the primitive `TooltipProvider`. Every `IGRPTooltip` in the app now shares it instead of mounting its own provider.
- 9976eba: The sidebar user menu can hide its Profile and Settings entries. `IGRPSidebarDataArgs` gets `showProfile` and `showSettings` (default `true`); `IGRPSidebarUser` and `IGRPTemplateNavUser` take the same props, and a prop wins over the data.
- Updated dependencies [c412dea]
- Updated dependencies [0dce2cc]
- Updated dependencies [7f1ad42]
- Updated dependencies [82a22d3]
- Updated dependencies [f8b345c]
- Updated dependencies [f8b345c]
- Updated dependencies [ea46503]
- Updated dependencies [78722bc]
- Updated dependencies [1f7ab30]
- Updated dependencies [f5605ac]
- Updated dependencies [2a01f0d]
- Updated dependencies [4ad6a06]
- Updated dependencies [a6af114]
- Updated dependencies [f77fd3b]
- Updated dependencies [f77fd3b]
- Updated dependencies [f77fd3b]
- Updated dependencies [c5939b7]
- Updated dependencies [82a22d3]
- Updated dependencies [f31585e]
- Updated dependencies [fda3c7e]
- Updated dependencies [7f1ad42]
- Updated dependencies [7b43f45]
- Updated dependencies [8342c98]
- Updated dependencies [f77fd3b]
- Updated dependencies [c73287e]
- Updated dependencies [f77fd3b]
- Updated dependencies [8a8cc80]
- Updated dependencies [a6af114]
- Updated dependencies [8a8cc80]
- Updated dependencies [5a2166c]
- Updated dependencies [602f415]
- Updated dependencies [7f1ad42]
- Updated dependencies [c5939b7]
- Updated dependencies [c5939b7]
- Updated dependencies [c412dea]
- Updated dependencies [9976eba]
  - @igrp/framework-next-auth@0.2.0-beta.12
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.18
  - @igrp/framework-next-types@0.2.0-beta.12

## 0.2.0-beta.22

### Patch Changes

- 1590c79: Accessibility fixes in the app chrome (WCAG 2.1 AA):

  - `IGRPRootProvidersFull` opens with a "skip to content" link and wraps the page in a single `<main id="igrp-main-content">`; the header is no longer inside the main landmark, and the no-sidebar layout now has a `<main>` at all. New optional `skipToContentLabel` prop.
  - `IGRPHeaderRoot` renders a `<header>` and wraps at narrow widths; the search trigger is icon-only below `sm`, so the header fits at 320px.
  - The header user-menu trigger is named after the user (`navUser.menuTrigger`), not the initials.
  - The login carousel has a pause/play button and stops while hovered or focused (`authCarousel.pause`, `authCarousel.play`; `pauseLabel`/`playLabel` props).
  - Header, sidebar and segment error panels use `role="alert"`; the menu filter's result count and "no results" text use `role="status"`.
  - The collapsed-breadcrumb trigger shows a focus ring.
  - The theme switcher no longer sets `aria-pressed` alongside its label swap; app-switcher logos have empty `alt` next to the visible app name.

  New catalog keys: `shell.skipToContent`, `navUser.menuTrigger`, `authCarousel.pause`, `authCarousel.play`.

- 1590c79: - The sign-in form's heading is an `<h1>` (it was an `<h3>` and the page's only heading). It looks the same.
  - The skip link's target `<main>` scrolls clear of the sticky header instead of under it.
  - Decorative motion (the sign-in error slide-in, the global error panel transition, the menu folder chevron) is turned off under `prefers-reduced-motion`. Loading spinners keep spinning: they show that work is in progress.
- 515f41a: Sidebar menu fixes:

  - An inactive folder or group now hides its whole subtree. Before, its active children showed up as top-level links.
  - Only the longest matching menu entry is marked current. With `/admin` and `/admin/users`, both used to get `aria-current="page"`.
  - A group nested in a group renders as a folder. Before, it was a dead `#` link and its pages were missing from the sidebar and from search.
  - A `pageSlug` starting with `//` or `/\` no longer becomes a link to another site.
  - A collapsed labelled section stays visible in icon mode, where its toggle is hidden.

  The app switcher matches `appCode` case-insensitively and stays usable when the current app is missing from the user's app list: it lists every app and the Applications Center link instead of rendering a disabled "Unknown" button.

- a85c4b3: The template chrome can be composed. Old props keep working and are marked `@deprecated`.

  - Header parts (`IGRPHeaderRoot`, `IGRPHeaderLogo`, `IGRPHeaderTitle`, `IGRPHeaderSearch`, `IGRPHeaderUser`, …) and sidebar parts (`IGRPSidebarRoot`, `IGRPSidebarAppSwitcher`, `IGRPSidebarMenus`, `IGRPSidebarUser`) read their data from `IGRPHeaderDataProvider` / `IGRPSidebarDataProvider`. `IGRPTemplateHeader` and `IGRPTemplateSidebar` are the default composition.
  - A header slot renders whenever it is supplied, whatever its `show*` flag.
  - The command palette fills with the app's menus by default. `IGRPCommandPaletteProvider` and `useIGRPCommandPalette()` open and close it from anywhere and own the single ⌘K listener.
  - Pages set their own trail with `<IGRPPageBreadcrumbs items>`.
  - `IGRPChromeI18nProvider` takes `overrides`, merged over the parent catalog, so header and sidebar label props reach their children.
  - Nav-user: `variant`, `items` / `IGRPNavUserItem`, and URLs that the header and sidebar forward.
  - Auth form parts (`IGRPAuthFormRoot`, `IGRPAuthFormSignInButton`, …) allow more than one identity provider.
  - Notifications: `onSelect`, `href` and controlled `open`. Menu search: controlled `query`.
  - `IGRPNestedProviders` takes `themeProps`. `IGRPTemplateToaster` holds the toaster defaults.
  - Contexts use React 19 `use()` and `<Context>`; `MenuItemLink` takes `ref` as a prop.

  Behaviour changes to check:

  - Ctrl/⌘+K is handled by the mounted `IGRPTemplateCommandSearch`, not by the provider. Apps without a palette keep the browser shortcut.
  - `IGRPTemplateCommandSearch` and `IGRPCommandPalette` accept `commands` as an array or a Promise of one.
  - Only `IGRPHeaderBreadcrumbs` follows a page-set trail; `IGRPTemplateBreadcrumbs` with explicit `items` shows those items.

- 1590c79: `IGRPGlobalError` renders a `<title>` with its error heading. The replacement document `global-error` renders had no title at all.
- 96be066: - The `lucide-react` dependency range is `^0.577.0 || ^1.0.0`, so an app on lucide 1.x shares one copy with next-ui.
  - `IGRPCommandItem` takes `href` (and `external`) as an alternative to `onSelect`: the palette navigates there itself, client-side with basePath applied, or in a new tab when `external`. `onSelect` is now optional; give one of the two. The header palette passes the server-built menu commands straight through instead of mapping them to `onSelect` handlers on the client.
- af459de: The sidebar now highlights a menu item whose `url` carries a query string (`/users?tab=1` on `/users`) or whose `pageSlug` ends in a slash (`users/`). Both used to stay unhighlighted. When several items match, the deepest route wins; a long query string no longer counts towards it.

  `isSafeCssValue` and `isSafeLogoUrl` return `false` for a value that is not a string, instead of throwing a `TypeError`. Their parameter type is now `unknown`.

- 5bb0ab8: Closing the command palette returns focus to whatever had it when the palette opened (the search button, or the element focused before ⌘K). It used to drop focus on the page body, because Radix only restores focus to a `DialogTrigger`.
- 8c833b6: Performance fixes for the template chrome:

  - Fixed icons in the header, breadcrumbs, nav-user, theme toggle, menus, notifications and auth form render on the server. Before, they loaded one chunk per icon after hydration. Adds `lucide-react` as a dependency, at the design system's version.
  - The command palette (cmdk) loads on first open, and on hover or focus of the trigger, instead of on every page.
  - A navigation re-renders only the menu branches that held or now hold the active item, not the whole sidebar. Menu search is deferred while typing.
  - Sidebar links prefetch on hover or focus, not when they scroll into view.
  - The auth carousel only loads images for slides already shown plus the next one. It stops cycling in a hidden tab or when it isn't displayed.
  - Permission-gated content no longer flips back to the login-time claims while the session refreshes.
  - `IGRPSessionWatcher` refreshes with `update()`, so the tab that ran the refresh picks up the new expiry and re-arms its timer. It also refreshes when the tab becomes visible and the session is more than 60 seconds old, so apps can turn off next-auth's `refetchOnWindowFocus`.
  - The theme toggle renders its icon on the server and is clickable before hydration.
  - Breadcrumb overflow no longer flickers or stays clipped while the window is resized.

- Updated dependencies [cdec6f6]
- Updated dependencies [cdec6f6]
- Updated dependencies [cdec6f6]
- Updated dependencies [30a1530]
- Updated dependencies [515f41a]
- Updated dependencies [7085b88]
- Updated dependencies [a85c4b3]
- Updated dependencies [1b55409]
- Updated dependencies [96be066]
- Updated dependencies [8c833b6]
- Updated dependencies [515f41a]
- Updated dependencies [8c833b6]
- Updated dependencies [a85c4b3]
- Updated dependencies [a85c4b3]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.17
  - @igrp/framework-next-auth@0.2.0-beta.11
  - @igrp/framework-next-types@0.2.0-beta.11

## 0.2.0-beta.21

### Patch Changes

- 6271fe4: The error boundaries show only the id part of an `AppError` digest as the error reference, so the message is no longer repeated. Command search matches the label and group only: typing a digit no longer matches every item through its id or position. Each word typed matches on its own, accent- and case-insensitively, so "rel con" finds "Relatórios Contabilísticos".
- 53feae2: - Command search: items get a unique cmdk `value` (`id`, else group + label + position) with the label as a keyword, so two items with the same label no longer highlight together and Enter runs the one selected.
  - Header: an empty `userProfileUrl` / `notificationsUrl` now falls back to `/profile` / `/notifications` instead of rendering `href=""`.
  - `IGRPSessionProvider` is now a direct re-export of `SessionProvider`; same name and props.
  - Removed the unused internal `stripBasePath` helper.
- Updated dependencies [6271fe4]
- Updated dependencies [53feae2]
- Updated dependencies [6271fe4]
- Updated dependencies [6271fe4]
- Updated dependencies [53feae2]
- Updated dependencies [6271fe4]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.16
  - @igrp/framework-next-auth@0.2.0-beta.10
  - @igrp/framework-next-types@0.2.0-beta.10

## 0.2.0-beta.20

### Patch Changes

- 40741f7: An app can now enforce a nonce-based Content-Security-Policy: the theme boot script next-themes inlines in the HTML carries the request's nonce.

  - `@igrp/framework-next`: `IGRPRootLayout` takes an optional `nonce` prop and passes it to the providers. The app reads it from the request (the `x-nonce` header its middleware sets) in its own root layout.
  - `@igrp/framework-next-ui`: `IGRPNestedProviders` takes an optional `nonce` prop and passes it to `IGRPThemeProvider`. Without it nothing changes.

## 0.2.0-beta.19

### Patch Changes

- Updated dependencies [2c6b197]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.15

## 0.2.0-beta.18

### Patch Changes

- Updated dependencies [b8416ce]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.14

## 0.2.0-beta.17

### Patch Changes

- Updated dependencies [fbfe3bb]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.13

## 0.2.0-beta.16

### Patch Changes

- Updated dependencies [012c0bc]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.12

## 0.2.0-beta.15

### Patch Changes

- Updated dependencies [612c6a4]
- Updated dependencies [7e19a20]
- Updated dependencies [6e83c1f]
- Updated dependencies [cc094df]
- Updated dependencies [f3a0836]
- Updated dependencies [9ad547a]
- Updated dependencies [085f2e4]
- Updated dependencies [67a1af8]
- Updated dependencies [cdda07f]
- Updated dependencies [431d491]
- Updated dependencies [60aace1]
- Updated dependencies [5e57d6b]
- Updated dependencies [6c46541]
- Updated dependencies [a92baf1]
- Updated dependencies [01b6fc8]
- Updated dependencies [2ee2b3b]
- Updated dependencies [f6d746e]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.11

## 0.2.0-beta.14

### Patch Changes

- Updated dependencies [3a658e4]
- Updated dependencies [27bad4f]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.10

## 0.2.0-beta.13

### Patch Changes

- b69b1f9: A tab that regains focus now asks Access Management whether its session is still alive, so an idle tab notices a session that ended elsewhere (a logout cascade, an admin kill) before the user acts on stale data.

  - `@igrp/framework-next`: new server action `igrpCheckAccessSession()` in `./actions`, returning `{ valid, reason }`. It answers `valid: true` under auth bypass, with no session, and on any failure, so an AM outage never signs users out. `IGRPRootLayout` passes it to the providers (not in preview mode).
  - `@igrp/framework-next-ui`: `IGRPSessionWatcher` and `IGRPNestedProviders` take an optional `checkSession` prop. On `visibilitychange` to visible, at most once per 60 s, a `valid: false` goes to `/login?reason=session_ended`: a session AM only evicted (`SESSION_LIMIT_EXCEEDED`) comes back through silent sign-in, a real logout (`USER_LOGOUT`) shows the form. Without the prop the watcher behaves as before.

- 436ff0e: Sidebar menu design updates:

  - The active item has a bar in the brand colour. For sub-items the bar sits on the sub-menu line.
  - An open folder that contains the current page shows its name in bold with no fill. A closed folder in that state takes the highlight itself.
  - Section headers show their chevron only on hover, on focus, or while the section is collapsed.
  - Links that open in a new tab show a small arrow.
  - In the collapsed sidebar, the folder pop-out shows the folder name at the top.

- Updated dependencies [b69b1f9]
- Updated dependencies [238a10f]
- Updated dependencies [9c0c540]
- Updated dependencies [e17dadb]
- Updated dependencies [648978e]
  - @igrp/framework-next-types@0.2.0-beta.9
  - @igrp/framework-next-auth@0.2.0-beta.9
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.9

## 0.2.0-beta.12

### Patch Changes

- 654da38: Build: copy `src/*.css` into `dist/` with `--flat`. On Linux, `cpy` kept the `src/` folder (`dist/src/tokens.css`), so the `./tokens` export resolved to nothing and Tailwind failed to load it; Windows builds were unaffected.
- Updated dependencies [654da38]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.8

## 0.2.0-beta.11

### Patch Changes

- 2f1d497: Chrome copy for IGRP_I18N_CONFIG_INVALID; a compile-time check keeps the chrome codes equal to IgrpErrorCode.

## 0.2.0-beta.10

### Patch Changes

- 6cfc2ec: Mark the brand names and the keyboard shortcut in the header, loading screen and command search as non-translatable for the literal-string checker.
- 0eba839: Sign-in failures always show the localised catalog message instead of the thrown error text. The error-page image is decorative (`alt=""`). The missing-header-data toast only shows outside production. Removed the unused `themeSelector` group from `IGRPChromeStrings` and `IGRPChromeStringsOverride`: apps that set `chrome.themeSelector` overrides now get a TypeScript excess-property error and should drop the key.
- Updated dependencies [4f76619]
- Updated dependencies [6cfc2ec]
- Updated dependencies [729823c]
- Updated dependencies [9b77c9c]
- Updated dependencies [5f4709e]
- Updated dependencies [2e48ad1]
- Updated dependencies [18dfab2]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.7

## 0.2.0-beta.9

### Patch Changes

- ea9709b: - Framework packages now have ESLint (`pnpm lint`), and `release` runs it. Internal cleanups from the first run, no behaviour change.
  - next-ui: the mode switcher, command search, menus and layout retry no longer call `setState` inside effects (`useSyncExternalStore` for hydration-only values, render-time state adjustment for prop changes), saving a render on mount and on navigation.
- Updated dependencies [9da2fa9]
- Updated dependencies [ea9709b]
- Updated dependencies [ea9709b]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.6
  - @igrp/framework-next-auth@0.2.0-beta.8
  - @igrp/framework-next-types@0.2.0-beta.8

## 0.2.0-beta.8

### Patch Changes

- 8727ccf: Add organization branding: pure parsing and validation, the hoisted `IGRPBrandingStyle`, `IGRPBrandingProvider` and `useIGRPBranding`, and logo precedence in the header and login form. Remove the preset theme selector and the active-theme provider.
- 8a7a3f6: i18n: one typed chrome catalog (`IGRPChromeStrings`) in Portuguese, English and French, covering the header, user menu, notifications, mode and theme switchers, command palette, breadcrumbs, app switcher, sidebar menus, auth screens (including the login button and footer join), loading, forbidden, not-found, the error screens, the header and sidebar error-boundary fallbacks, and the platform error codes. `IGRPChromeI18nProvider` supplies it; `useIGRPChromeI18n()` reads it, or, with no provider, the `IGRP_LOCALE` cookie on the client and Portuguese on the server. Every existing label prop still wins; `IGRPLoginTexts.loginButton` is now optional. The cookie fallback never throws on a malformed cookie value. `IGRPGlobalError` / `IGRPSegmentError` resolve copy by platform code by default and accept a partial `resolveCopy`. The `IGRP_*_LABELS_PT_PT` constants are deprecated aliases into `IGRP_CHROME_STRINGS_PT`.
- Updated dependencies [8727ccf]
- Updated dependencies [c9accaa]
- Updated dependencies [98a54c8]
- Updated dependencies [7ea73f6]
- Updated dependencies [8368794]
- Updated dependencies [40bcb17]
  - @igrp/framework-next-types@0.2.0-beta.7
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.5
  - @igrp/framework-next-auth@0.2.0-beta.7

## 0.2.0-beta.7

### Patch Changes

- Updated dependencies [da195d9]
- Updated dependencies [dc06bd0]
- Updated dependencies [a34131c]
- Updated dependencies [3ad47e0]
- Updated dependencies [dc06bd0]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.4
  - @igrp/framework-next-auth@0.2.0-beta.6
  - @igrp/framework-next-types@0.2.0-beta.6

## 0.2.0-beta.6

### Patch Changes

- 323ed9e: `IGRPAuthCarousel`: stop preloading the first slide on viewports where the carousel is hidden, and size slide images for the half-width auth layout. The first slide now uses `fetchPriority="high"` instead of `priority`, and a new optional `sizes` prop (default `(min-width: 768px) 50vw, 100vw`) replaces the hard-coded `33vw` value that served undersized images on wide screens.
- Updated dependencies [323ed9e]
  - @igrp/framework-next-auth@0.2.0-beta.5
  - @igrp/framework-next-types@0.2.0-beta.5

## 0.2.0-beta.5

### Patch Changes

- Updated dependencies [eb909b4]
  - @igrp/framework-next-auth@0.2.0-beta.4
  - @igrp/framework-next-types@0.2.0-beta.4

## 0.2.0-beta.4

### Patch Changes

- Updated dependencies [8221c21]
  - @igrp/framework-next-auth@0.2.0-beta.3
  - @igrp/framework-next-types@0.2.0-beta.3

## 0.2.0-beta.3

### Patch Changes

- Updated dependencies [6e5a30d]
  - @igrp/framework-next-auth@0.2.0-beta.2
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.3
  - @igrp/framework-next-types@0.2.0-beta.2

## 0.2.0-beta.2

### Patch Changes

- Updated dependencies [9e66088]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.2

## 0.2.0-beta.1

### Patch Changes

- a0e6d3d: Deep review of `@igrp/framework-next`: fix the login-redirect swallow, the
  basePath permission denial, the Server Action credential gap, and a batch of
  correctness and hygiene issues.

  **`@igrp/framework-next-ui`**

  - `IGRPLayoutErrorBoundary` no longer swallows Next.js control-flow signals.
    The framework's header/sidebar data providers call `redirect('/login')` on a
    401/403 from Access Management, and `redirect` signals by throwing. Because
    the providers render behind a `<Suspense>` nested in this boundary, the throw
    reached the client, where the boundary latched before Next's own
    `RedirectBoundary` — so a user with an expired session saw a permanently
    broken header and sidebar instead of the login page. Both
    `getDerivedStateFromError` and `componentDidCatch` now call `unstable_rethrow`.

  **`@igrp/framework-next`**

  - **basePath permission checks no longer deny everyone.** `igrpGetClaims()`
    recovered the access token with `getToken` but no `cookieName`, so it looked
    for the stock NextAuth cookie while `withIGRPAuth` had written a
    basePath-scoped one. Every permission check from a Server Action or Route
    Handler denied a user who held the permission, in any app setting
    `NEXT_PUBLIC_BASE_PATH`. Naming is now delegated to `sessionCookieName`.
  - **Server Actions work, and fail closed.** The four fetch actions in
    `@igrp/framework-next/actions` resolved credentials from an
    `AsyncLocalStorage` store that no Server Action ever has, so they built a
    client with no base URL and an empty bearer. They now recover the session
    (new `igrpEnsureAccessClientConfig`) and refuse before contacting Access
    Management when none can be recovered — these are POST endpoints taking a
    caller-supplied `appCode`, so the two had to be fixed together.
  - `layoutData` replaces `layoutMockData`, which was production configuration
    wearing a preview-mode name. `layoutMockData` is still read for one release;
    setting both is rejected. New `igrpResolveLayoutDataSource` export.
  - `igrpBuildConfig` now validates `layout` and (when sync is on)
    `appInformation.name`. Both are required by `IGRPConfigArgs` and neither was
    checked; a missing `appInformation` surfaced inside `after()`, where nothing
    but a server log ever sees it.
  - The data hooks use `igrpGetAccessClient()` instead of four hand-rolled
    `AccessManagementClient.create` calls, so an unconfigured client now reports
    that clearly.
  - `apiManagementConfig.timeout` is honoured on read paths. It was dead config:
    nothing ever wrote it into the per-request store, which only defaults
    `timeout` when it _creates_ the store, so every read-path client sat on the
    10s default. `IGRPLayoutFull` now threads it through to both providers.
  - `igrpGetClaims` decides the session-cookie name by probing the cookie jar
    rather than from `NEXT_PUBLIC_BASE_PATH` alone. `withIGRPAuth` only suffixes
    cookie names when `cookieIsolation` is `'basePath'` (its default), and this
    package cannot see that option — gating on the env var alone would have fixed
    the default configuration and broken `cookieIsolation: 'none'`.
  - `igrpSyncRoutes`: resource names replace every path separator
    (`/admin/users` produced `svc--admin/users`), and the param-map parser is
    brace-counted instead of a non-greedy regex that truncated on nested objects.
  - `igrpStartupSync` waits 60s before retrying a failed sync. It is scheduled
    via `after()` on every request, so a down Access Management server got a full
    sync attempt per request.
  - `useLayoutData` no longer awaits two documented no-op Server Actions before
    `router.refresh()`.
  - `IGRPRootLayout` accepts `lang` (defaults to `'pt'`); `IGRPLayoutFull` accepts
    `defaultSidebarOpen` (defaults to `true`).
  - `IGRPGlobalLoading` no longer throws or redirects out of a loading placeholder.
  - `igrpBuildQueryString` encodes parameter names as well as values.
  - `igrpEnsureAccessClientConfig` is exported from the package root.
  - Server-only modules carry a real `import 'server-only'` guard —
    `server-only` is now a declared dependency, so the existing guards resolve.
  - Adds a `typecheck` script (the last framework package without one) and runs
    `typecheck` + `test` in `release`. Removes the unused ESLint devDependencies
    and the dead `safe-await` / `toUpperCaseIdentifier` / `mapperMenu` /
    `mapperUser` exports.
  - The header and sidebar providers wrap a layout-data transport failure as
    `IgrpLayoutDataError` with code `IGRP_LAYOUT_DATA_FAILED` and the original
    error as `cause`, so a boundary's `onError` reporter gets a stable code
    instead of a bare `ApiClientError`. The code existed in `IgrpErrorCode` and
    was never thrown. `unstable_rethrow` runs first so a 401's `redirect('/login')`
    still reaches the router. `IGRP_APP_HOME_SLUG_INVALID`,
    `IGRP_AUTH_CONFIG_INVALID` and `IgrpAuthConfigError` are marked
    `@deprecated` rather than deleted — narrowing a public union is a breaking
    change even when nothing throws the members.
  - `parseRouteParamMap` skips string literals while brace-counting. An opening
    brace inside a string inflated the depth, so the scan never rebalanced and
    dropped that route **and every route after it** from the resource sync.
  - `vitest.config.ts` includes `.tsx`, which it did not — the layout providers
    could not be tested at all. They now have coverage (13 cases), as does
    `IGRPLayoutFull`'s wiring (5).
  - `showPreviewMode` is no longer written by `SidebarDataProvider` — no consumer
    reads it and the field is `@deprecated`.

  **`@igrp/framework-next-types`**

  - Adds `IGRPLayoutDataSource` and `IGRPConfigArgs.layoutData`; deprecates
    `IGRPMockDataAsync` (now an alias) and `layoutMockData`.

  **`@igrp/framework-next-auth`**

  - `resolveSecureCookiesFlag` moves to the shared `/cookies` entry point so
    `@igrp/framework-next` can reuse it instead of copying cookie logic.

  **`@igrp/template-migrator`**

  - Migration `39-layout-data-source-rename` switches `templates/demo-v1` to
    `layoutData`.

- 23343a3: Stop pointing developers at `IGRP_SESSION_REFETCH_INTERVAL`, which nothing
  reads.

  `@igrp/framework-next` — the claims-expired error returned by
  `src/lib/permissions.ts` told the reader their poll interval was "too high" and
  named the env var as the thing to lower. Following that advice does nothing.
  The message now names what actually recovers the session (`IGRPSessionWatcher`
  scheduling a refresh from `session.expiresAt`) and what to check when it does
  not: that the watcher is mounted, and that the IdP is still issuing refresh
  tokens.

  `@igrp/framework-next-ui` — the comment in `IGRPSessionWatcher` describing the
  fallback poll cited the env var and a "default 150s" that has not been true
  since the adaptive scheduler landed. It now points at `sessionArgs.refetchInterval`
  and states there is no env var for it.

  Comment and message text only; no behavioural change.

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

- 147f51a: Fix the published type declarations being unusable under `node16`/`nodenext`,
  close the contract gate's blind spot to Access Management DTO drift, and mirror
  the four `IGRPUserDTO` fields that drift had hidden.

  ### ⚠️ The current user's full Access Management DTO was being sent to the browser

  `fetchCurrentUser` returned `result.data` — the raw `IGRPUserDTO` — and both the
  header and sidebar data providers hand it straight to a `'use client'`
  component. Props to a client component are serialized into the RSC payload, so
  every authenticated page render shipped the whole DTO to the browser, including
  `nic` (national identity number), `phoneNumber` and `metadata`, the free-form
  `Record<string, unknown>` the authorization server owns and enriches into issued
  JWTs.

  It type-checked because `IGRPUserDTO` is assignable to the declared
  `IGRPUserArgs`, and a variable (unlike a fresh object literal) gets no
  excess-property check. `mapperUser` existed precisely to narrow this and had
  **no callers**.

  `fetchCurrentUser` now narrows at the fetch boundary via `mapUserDTO`, which
  lists every forwarded field explicitly and withholds `metadata`, `nic`,
  `phoneNumber` and `emailVerified` — none of which any framework component
  renders. Consumers reading `IGRPHeaderDataArgs.user` /
  `IGRPSidebarDataArgs.user` now receive exactly the declared `IGRPUserArgs`;
  code relying on an undeclared DTO field being present at runtime will stop
  seeing it. An app that needs one should read the DTO server-side and pass down
  that field rather than widening the shape every browser receives. Ten tests pin
  the boundary, since the type system structurally cannot.

  ### ⚠️ The published types were silently `any` for `nodenext` consumers

  `@igrp/framework-next-types` is `"type": "module"`, but `tsc` copied its
  extensionless relative specifiers straight into `dist/*.d.ts`
  (`from './types/header'`). Under `moduleResolution: "node16" | "nodenext"` that
  is TS2834 — and because the error is raised _inside a `.d.ts`_, the
  near-universal `skipLibCheck: true` swallows it. Every type in the package then
  resolved to `any`, with no diagnostic anywhere: a consumer could write
  `const x: IGRPMenuItemArgs = { totallyWrong: 123 }` and compile clean.

  Relative imports now carry an explicit `.js` extension, which `moduleResolution:
"bundler"` (what every in-repo consumer uses, and why nothing caught this)
  accepts unchanged. No API change — but a `nodenext` consumer that was compiling
  green may now see real type errors for the first time.

  ### The AM contract gate could not see a missing field

  `contract/am-contract.ts` asserted DTO → framework _assignability_, which proves
  the framework type is never wider than the wire. It is structurally blind to the
  opposite drift: a DTO that **grows** a field is still assignable to the older,
  smaller framework type. `IGRPUserDTO` had gained `nic`, `phoneNumber`,
  `emailVerified` and `metadata` with the gate green throughout, and
  `mapperUser` was silently dropping all four.

  The gate now also asserts **field coverage** via `MirrorsAllKeys`, for all twelve
  mirrored DTOs. A DTO field the framework does not carry fails the build and names
  itself (`missing: "nic"`). Deliberate omissions must be named in the assertion,
  so an intentional gap is distinguishable from an oversight.

  ### Type changes
  - **`IGRPUserArgs` is now documented as a deliberate subset of `IGRPUserDTO`,
    not a mirror of it** — it is the one framework shape serialized to the browser.
    The four DTO fields it does not carry (`metadata`, `nic`, `phoneNumber`,
    `emailVerified`) are named individually in the contract gate's exclusion list,
    so the key-coverage check still fails on any _other_ new DTO field: widening
    the browser payload has to be a decision someone writes down.
  - **`IGRPConfigClient` had a signature no template could use** — it read
    `() => Promise<IGRPConfigArgs>` and its docs pointed at a _default_ export,
    while the real factory is a named `createConfig` taking the per-request layout
    config. Now `(config: IGRPLayoutConfigArgs) => Promise<IGRPConfigArgs>`, and
    `templates/demo-v1` applies it (see migration 38 below).
  - **`IGRPRoleArgs.permissions`** stays optional but documents the wire truth: AM
    always sends it.
  - **Four fields deprecated — nothing reads them**, so setting them has never had
    an effect: `IGRPConfigArgs.showLanguageSelector`, `.loginUrl`, `.logoutUrl` and
    `.showSettings` (the settings link is gated by
    `IGRPHeaderDataArgs.showSettings`, a different object with the same field
    name), plus `IGRPSidebarDataArgs.showPreviewMode`, which `@igrp/framework-next`
    writes and no UI consumes. Kept for one release.

  ### Tooling and docs
  - **New `check:dist` gate, run after `tsc -b`.** The `.js`-extension fix above
    had nothing enforcing it: dropping one extension left `check:barrel`,
    `check:contract` and `tsc -b` all green while broken declarations shipped.
    `check:dist` asserts every relative specifier in `dist/**/*.d.ts` carries the
    extension, and names the file and specifier when one does not.
  - `MirrorsAllKeys`' `Ignored` parameter is constrained to `keyof From`, so a
    deliberate omission cannot outlive the field it exempts — if the AM client
    drops the property, the ignore stops compiling instead of persisting as a
    claim nobody re-checked.
  - `@igrp/framework-next-ui` pins `IGRPToasterPosition` against the position type
    `IGRPToaster` actually accepts, in both directions. Passing the value only
    proved one way: a member sonner _gained_ would have left the framework union
    quietly incomplete. Type-only, so Babel emits nothing.
  - `check:barrel` now recurses into subdirectories, recognises `export declare` /
    `export enum`, resolves `X as Y` to the exported name, and **gates the README
    export table** — matched against the table rows rather than the whole file (a
    name mentioned in prose used to count as documented), and checked both ways so
    a row naming a removed type fails too — the only export list a consumer reads, and the one that had
    quietly lost `IGRPMenuTypeSyncable` and `IGRPApplicationTypeSyncable`.
  - Dropped the `next` peer and dev dependency: nothing in the package references a
    Next.js type. `next-auth` (peer) and `react` (optional peer) stay — they are
    reached transitively through `SessionProviderProps`.
  - README no longer presents the framework **build order** as this package's
    dependency chain; `design-system` sits in that order but does not depend on it.

  ### Template migration 38

  `@igrp/template-migrator` ships `38-config-client-annotation`, which annotates
  the template's `createConfig` with the corrected `IGRPConfigClient` and drops the
  `as IGRPLayoutConfigArgs` cast from both layouts — the cast was never
  load-bearing (`getLayoutConfig()` was already assignable), and an `as` on a
  cross-package type is what hides the next drift.

  **It requires the `@igrp/framework-next-types` from this wave**: against an older
  pin, `igrp.template.config.ts` fails with "Expected 0 arguments, but got 1".
  Apply it together with the dependency-resync migration.

  ### Documentation and build hardening
  - **`verbatimModuleSyntax: true`** — the direct compiler guard on this
    package's central invariant. Imports and exports are now erased exactly as
    written, so a value import cannot slip into a package that ships no JavaScript
    entry point; it would have to be written as one and fails with TS1484.
  - **`isolatedDeclarations: true`** on the build config, with `allowJs` dropped
    (there is no JS under `src/`, and the two are mutually exclusive). For a
    declaration-only package this is the strongest available guarantee that every
    export stays emittable from its own declaration, and it passes today with no
    source changes — it only gets expensive to adopt later.
  - **`IGRPMockDataAsync` and `IGRPConfigArgs.layoutMockData` now document what
    they actually are.** Despite the name, the framework calls both functions on
    every render in _both_ modes and keeps most of what they return in production;
    only `user` / `showIGRPSidebarTrigger` (header) and `user` / `menuItems` /
    `apps` / `appCode` / `showPreviewMode` (sidebar) are overridden. Returning a
    stub "because it is only mock data" silently drops the entire header and
    sidebar configuration, with no error and no type complaint. The JSDoc carries
    the full override table; the rename itself is tracked in `KNOWN-ISSUES.md`.
  - **`IGRPSidebarDataArgs.menuItems`** documents that it is discarded whenever
    auth is real — every production app authors an array that is thrown away.
    Making it optional needs a default in `@igrp/framework-next-ui`; that default
    landed in the same wave, so the field **is** optional now — see the
    `next-ui-review-fixes` changeset.
  - Four cross-package handover notes added to the repo-root `KNOWN-ISSUES.md`
    (the `layoutMockData` rename, `menuItems` optionality, the dead
    `showPreviewMode` wire, and the 9-pin migration dependency drift), each with
    the diagnosis and the ordered steps to land it in the owning package.
  - **A `typecheck` script and `noUnusedLocals` / `noUnusedParameters`**, closing
    this package's share of repo `KNOWN-ISSUES` #1. The root `pnpm typecheck` is
    `pnpm -r run typecheck`, which silently skips packages that do not define the
    script — it covered only `next-auth` before, and now covers `next-types` too.
    Not added to `release`: unlike `next-auth`, this package's `build` already
    type-checks.

- 6fc5bad: App switcher: items now show a pointer cursor and a trailing arrow when
  highlighted.

  Each application entry and the Applications Center entry get `cursor-pointer`
  and an `ArrowRight` icon that fades and slides in on hover or keyboard focus.
  Reduced-motion users see it appear without the transition. Long application
  names now truncate instead of pushing the arrow out of the menu.

- 1237546: Fix the header command palette crashing the whole header when opened (Ctrl+K / ⌘K).

  `IGRPTemplateCommandSearch` rendered `CommandInput` / `CommandList` directly inside the design system's `CommandDialog`. The current (shadcn-shaped) `CommandDialog` renders its children straight into `DialogContent` and no longer supplies the cmdk root, so `CommandInput` threw `Cannot read properties of undefined (reading 'subscribe')` on mount and `IGRPLayoutErrorBoundary` replaced the header with "Falha ao carregar o cabeçalho". The palette content is now wrapped in the design system's `Command`, matching the upstream shadcn composition. Filtering, grouping and the pt-PT labels are unchanged.

  Apps that compose `CommandDialog` / `IGRPCommandDialog` themselves need the same wrapper: `<CommandDialog><Command>…</Command></CommandDialog>`.

- 6fc5bad: Command palette: roomier layout. The box, input, group headings and separators
  get more padding, the input is taller, and items are larger with a gap between
  them and a pointer cursor. These styles apply only to `IGRPTemplateCommandSearch`
  and don't affect other `Command` surfaces.
- 55d4edf: The root barrel no longer carries `'use client'`. With it, any server component importing from `@igrp/framework-next-ui` (framework-next's layouts, a template page) registered the entire package as its client reference, so every page shipped every template component. Every leaf module already declared its own directive; `src/__tests__/client-boundaries.test.ts` now guards the barrel and the directive-free modules.
- 6fc5bad: Fix unreadable text on the highlighted user-menu item.

  `IGRPNavUser` painted the hovered item `bg-primary`, but the design-system
  dropdown item recolours every descendant on focus
  (`focus:**:text-accent-foreground`), and Radix focuses items on pointer-over. So
  the label and icon rendered dark on the dark primary fill. The override now keys
  on `focus:` and reaches the descendants. This also covers keyboard navigation,
  which the old `hover:` rule never styled.

- 147f51a: Fix a silent React Compiler bailout, three stale-state bugs in the app shell, a
  gate that failed open, and an SSR/client split on every external menu link.

  ### ⚠️ `IGRPAuthForm` had lost React Compiler memoization, silently

  `babel-plugin-react-compiler` (through 1.0.0) cannot lower a `TryStatement` with
  a finalizer — `Todo: (BuildHIR::lowerStatement) Handle TryStatement with a
finalizer ('finally') clause`. It swallows that per function and emits the
  module **uncompiled**, so the build stays green while memoization disappears.
  `onSubmit`'s `try/catch/finally` put the whole login form in that state, and
  nothing in source review, `tsc` or the test suite could see it.

  The `finally` was wrong on its own terms too: on the happy path `signIn()` never
  resolves — it navigates away — so clearing the loading flag there un-spun the
  button mid-redirect. It is now cleared only on the failure path.

  `src/__tests__/build-pipeline.test.ts` asserts on the emitted `dist/` that every
  eligible client module carries compiler output — `.ts` as well as `.tsx`, since
  a hook is exactly as memoizable as a component and a bailout in one is exactly
  as silent. A second assertion pins that the first is not passing vacuously by
  naming the three client hooks it must be covering. It skips when `dist/` is
  absent, and `release` now runs `build && typecheck && test` before publishing.

  ### ⚠️ The published types were silently `any` for `nodenext` consumers

  `@igrp/framework-next-ui` and `@igrp/framework-next` are both `"type": "module"`,
  and `tsc --emitDeclarationOnly` copies module specifiers into `dist/*.d.ts`
  verbatim. Every relative specifier they emitted was extensionless — 62 and 17
  respectively — which is TS2835 under `moduleResolution: "node16" | "nodenext"`.
  Because the error is raised _inside a `.d.ts`_, the near-universal
  `skipLibCheck: true` swallows it and every exported type resolves to `any`.

  Reproduced against the published layout: a consumer could write

  ```ts
  export const bad: IGRPMenuLabels = { totallyMadeUpField: 12345 };
  export const alsoBad: IGRPForbiddenProps = { homeHref: { not: 'a string' } };
  ```

  and `tsc` exited **0**. The same file now reports TS2353 and TS2322.

  This is the identical defect already diagnosed and fixed in
  `@igrp/framework-next-types`; the fix was never carried to the two sibling
  packages with the same build shape. Note it affected only the **declarations** —
  `scripts/babel-plugin-add-import-extension.cjs` has always fixed the `.js` half,
  so the packages loaded correctly at runtime and only their types were broken,
  which is exactly how it survived three source-level reviews. Nothing in-repo
  could catch it either: `templates/demo-v1` uses `moduleResolution: "bundler"`,
  which accepts both spellings.

  Relative imports in `src/` now carry an explicit `.js` extension (174 specifiers
  across both packages, including dynamic `import()`), and both packages gained
  the `check:dist` gate `next-types` already had, wired into `build` and into the
  `build:without_reactcompiler` escape hatch. The Babel plugin is idempotent for
  specifiers that already carry an extension, so one spelling in `src/` satisfies
  both emitters. **No API change** — but an external `nodenext` consumer that was
  compiling green may now see real type errors for the first time.

  ### ⚠️ Every external menu link rendered differently on the server and the client

  `resolveAnchorTag` was built on the design system's `igrpIsExternalUrl`, which
  compares against `window.location.origin` **inside a `try`**. Under SSR the
  `ReferenceError` is swallowed and it answers `false` for every URL. So the
  server rendered external menu items as `next/link` and the client re-rendered
  them as `<a target="_blank" rel="noopener noreferrer">` — a hydration mismatch
  on the element type itself, plus a window in which the link carried no
  `rel="noopener"`.

  Externality is now decided from the URL's own shape (scheme or
  protocol-relative), which gives the same answer on both sides of hydration.
  `@igrp/igrp-framework-react-design-system` is unchanged; its helper is still
  correct in the browser, just not usable in code that server-renders.

  ### ⚠️ `IGRPAuthorization` and `IGRPGuardPage` failed open on an empty list

  `[].every(...)` is `true`, so `permission={[]}` rendered gated children to
  **everyone** under the default `mode="all"`, while the same input under
  `mode="any"` denied. An empty list now denies in both modes, through a shared
  `igrpIsAllowedBy` that both components — and consumers — can call. These remain
  client-side rendering control; the authoritative gate is still the server-side
  `igrpAssertAuthorize`.

  ### Stale state in the persistent chrome
  - **Folders no longer open on navigation.** The sidebar mounts once per session,
    so `<Collapsible defaultOpen>` was read on that one mount and never again:
    navigating from a leaf in folder A to a leaf in folder B left B collapsed
    while its trigger showed the active highlight. The open state is now
    controlled and opens on the `hasActiveChild` edge, so it reveals the route the
    user landed on without fighting a manual collapse elsewhere.
  - **Breadcrumbs re-measure their overflow.** `useBreadcrumbOverflow` observed an
    element whose box never changes when its children do, with deps of
    `[containerRef]` — so it measured once at mount and every later answer was
    stale: a long trail measured at mount kept its ellipsis on a two-segment
    route, and vice versa. It now takes a required `contentKey`, derived from the
    items (never from the collapsed output, which would oscillate).
  - **The session watcher reacts to navigation.** It read
    `window.location.pathname` inside an effect that depended only on
    `[status, session, router]`, so an unauthenticated user who client-navigated
    into a protected route was never redirected — `status` had not changed.
  - **Menu search survives a re-render.** The query reset keyed off the `menus`
    array identity, clearing what the user was typing on every render in which the
    caller rebuilt the array — which is every render for anyone passing an inline
    literal.

  ### Menu tree: nested folders are no longer dropped

  A `FOLDER` inside a `FOLDER` was typed as a leaf, so its entire subtree vanished
  from both the sidebar and menu search — routes the backend advertised became
  unreachable, with no error. The sidebar still renders two levels (that is what
  `SidebarMenuSub` and the icon-mode dropdown express), but deeper descendants are
  now hoisted into the nearest folder rather than discarded, with a cycle guard on
  `parentCode`.

  ### Accessibility
  - **Carousel.** `opacity-0` + `pointer-events-none` blocks the mouse and nothing
    else, so off-screen slides stayed in the tab order and the accessibility tree —
    with four slides, a keyboard user tabbed through sixteen invisible dots and a
    screen reader announced all four headings. Inactive slides are now `inert` +
    `aria-hidden`, and the dot strip is rendered once for the carousel instead of
    once per slide.
  - **Icon-mode menu dropdown now closes on selection.** An `onSelect` that called
    `preventDefault()` suppressed Radix's close, leaving the menu open over the
    page just navigated to.
  - **Folders emit one list item.** The icon-mode and expanded surfaces were two
    `SidebarMenuItem`s and only the button of the hidden one was hidden, leaving an
    empty `<li>` per folder in expanded mode.
  - **The header's settings link had no accessible name.** It renders an icon and
    nothing else, so a screen reader announced only the href. It now carries an
    `aria-label` plus `sr-only` text, overridable via `settingsLabel`.
  - `<p>` inside `<h3>` in the login form (the parser closes the heading early, so
    the DOM React hydrates is not the one it built), and an unbounded unread badge
    that could overflow its 14px circle.
  - The theme selector keyed its options by display `name`, which the standard and
    scaled groups share by design — now keyed by `value`, the CSS class suffix,
    which is unique by construction.
  - **The command palette's accessible name was English.** The design system's
    `CommandDialog` renders its `title` into an `sr-only` `DialogTitle` and
    defaults it to "Command Palette"; nothing passed one, so the one string only
    screen-reader users hear was the one string not in pt-PT. Now
    `labels.dialogTitle` / `labels.dialogDescription`.
  - **`IGRPLayoutErrorBoundary` reports what it catches.** It had no
    `componentDidCatch` at all — it rendered its fallback and dropped the error
    with no log, no stack and nothing for an observability tool to hook. It now
    logs by default and takes an `onError(error, info)` for a real reporter.
  - **The active theme no longer flashes.** The `theme-*` class was applied to
    `<body>` in a passive `useEffect`, i.e. after the browser had already painted
    — so every load showed the default theme first. It now uses a layout effect
    (isomorphic, so SSR does not warn), and `igrpActiveThemeClassName()` is
    exported so a root layout can render the class server-side and remove the
    flash before hydration too. `IGRP_ACTIVE_THEME_COOKIE` is exported alongside it.
  - `IGRPTemplateLoading` dropped an `aria-label` that duplicated — and would
    silently override — its own visible status text.

  ### pt-PT defaults, exposed as overridable props

  The chrome mixed hardcoded English (`Profile`, `Notifications`, `Settings`,
  `Log out`, `Mark all as read`, `Home`, `Toggle menu`, `(opens in new tab)`,
  `Applications Center`) into otherwise pt-PT surfaces, with no way for a consumer
  to change it. Every such string is now pt-PT by default and overridable.

  `IGRPTemplateModeSwitcher` and `IGRPTemplateThemeSelector` were English
  end-to-end with no props at all — including the theme names themselves
  (`Default` / `Blue` / `Green` / `Amber`), which is why the selector also gained
  `themes` / `scaledThemes`. Pass `scaledThemes={[]}` to hide the scaled group.

  New catalogs and props — all additive: `IGRP_MENU_LABELS_PT_PT`,
  `IGRP_NAV_USER_LABELS_PT_PT`, `IGRP_NOTIFICATIONS_LABELS_PT_PT`,
  `IGRP_COMMAND_SEARCH_LABELS_PT_PT`, `IGRP_MODE_SWITCHER_LABELS_PT_PT`,
  `IGRP_THEME_SELECTOR_LABELS_PT_PT`, `IGRP_DEFAULT_THEMES`, `IGRP_SCALED_THEMES`,
  plus `menuLabels` / `navUserLabels` on `IGRPTemplateSidebar`, `labels` on every
  component that owns copy, `settingsLabel` on `IGRPTemplateHeader`, and
  `subtitle` / `homeHref` / `homeLabel` on `IGRPTemplateNotFound`.
  `IGRPTemplateMenus`' `navAriaLabel` prop is deprecated in favour of
  `labels.navAriaLabel` and still wins for one release.

  Substitution goes through the design system's `igrpFormatMessage`, not
  `String.prototype.replace(string, string)` — which interprets `$&`, `` $` ``,
  `$'` and `$n` **in the replacement**. Menu names come from the backend and the
  search query is typed by the user, so a `$` sequence corrupted the output and
  leaked the surrounding template: searching ``a$`b`` rendered
  `Sem resultados para "aSem resultados para "b".`

  The design system's `useIGRPi18n()` catalog is closed to this package —
  `IGRPI18nStrings` enumerates DS component groups and the provider merges a fixed
  list — so props are the seam. `useIGRPLocale()` **is** usable, and
  `IGRPTemplateNotifications` now takes its timestamp locale from there instead of
  defaulting to a hardcoded `pt-PT`.

  ### API corrections
  - **`IGRPTemplateHeader` can feed its own command palette.** `commands` is now a
    prop; without it the built-in palette opened empty on every shortcut, and the
    only way to give it contents was replacing it wholesale via `slots.search`.
  - **`IGRPTemplateSidebar` renders `IGRPSidebarError` instead of throwing** when
    `data` is missing. A render throw from a client component escapes to the
    nearest boundary and takes the whole segment down for a pane-level problem.
  - **`IGRPTemplateNavUser`'s settings link defaulted to `/setting`** while the
    header's defaulted to `/settings`; whichever an app had not routed 404'd. Both
    are `/settings` now, and `logoutUrl` is a prop rather than a hardcoded
    `/logout`.
  - **The Applications Center entry was hidden from every two-app tenant**
    (`listApps.length > 1`). It now shows whenever `appCenterUrl` is set.
  - **Dead props removed**: `baseUrl` on `IGRPTemplateSidebar` and
    `IGRPTemplateAppSwitcher` — both declared in exported types, neither ever
    read. Nothing in the repo passed either.
  - **Newly exported**, all previously unreachable: `useIGRPThemeConfig` (the
    provider shipped without its hook, so the active theme could only be changed
    through the built-in selector), `IGRPThemeProvider`, `IGRPTemplateImage` and
    `igrpIsAllowedBy`.
  - `IGRPTemplateHeader.data` is typed optional, matching the `if (!data) return
null` it already had, and takes a `fallbackLogo` prop — the logo path is a
    contract with the consuming app's `public/`, since this package publishes
    `dist` only.
  - **The header now threads every child's label overrides**, not just
    `navUserLabels`: `commandSearchLabels`, `notificationsLabels`,
    `modeSwitcherLabels`, `breadcrumbHomeLabel` and `breadcrumbEllipsisLabel`.
    Each child owned a catalog that was unreachable through the header, which is
    how apps actually mount them.
  - **`IGRPGuardPage` forwards its 403 copy** — `forbiddenProps`, plus a
    `fallback` that replaces the screen outright. `IGRPForbidden`'s props existed
    and the guard passed none of them.
  - **`IGRPNestedProviders` dropped a `className` prop** it declared and never
    read — the same dead-prop defect removed from the sidebar and app switcher.
  - `useIGRPThemeConfig` threw naming two symbols that do not exist
    (`useThemeConfig`, `ActiveThemeProvider`); harmless while the hook was
    private, and now it is exported.
  - The `toasterConfig` spread on `IGRPToaster` is replaced by explicit props: it
    passed `showToaster` (a framework flag sonner has no use for) through, and
    re-applied raw values _after_ the defaults resolved, so an explicit
    `position: undefined` beat the `'bottom-right'` default.

  ### `@igrp/framework-next-auth`: `useOptionalSession`

  `./client` gains `useOptionalSession` (and the raw `SessionContext` it reads).
  `useSession()` throws without a provider and `useSafeSession` delegates straight
  to it, so neither can serve a component that must also render standalone —
  `IGRPSectionPermissions` does, and was reaching into `next-auth/react` directly
  for the context. It returns `null` for "no provider mounted", which means
  _cannot tell_, not "unauthenticated"; a permission gate must keep its
  server-seeded answer in that case rather than denying. Additive; no existing
  export changes.

  ### `@igrp/framework-next-types`: `menuItems` is optional

  `IGRPSidebarDataArgs.menuItems` is now optional, closing repo `KNOWN-ISSUES` #3.
  It is discarded whenever auth is real — `SidebarDataProvider` replaces it with
  `fetchMenus(appCode)` — so requiring it only forced every production app to
  author an array that is thrown away. `IGRPTemplateSidebar` supplies the `[]`
  default that made the type change safe.

  ### Housekeeping
  - **`src/index.css` removed.** It declared `@import 'tailwindcss'` plus a
    `@theme inline` block and a base layer, was in neither the `exports` map nor
    any import, and was still copied into `dist` — so the only way it could ever
    have been used was to start a second Tailwind build inside a consuming app,
    which `.claude/shared/tailwind-v4.md` forbids. `tokens.css` is unaffected and
    still the `./tokens` entry.
  - **`typecheck` script added**, closing this package's share of repo
    `KNOWN-ISSUES` #1 — the root `pnpm typecheck` now covers three of the four
    framework packages (`@igrp/framework-next` is the last one missing).
  - **`vitest` include widened to `.tsx`**, so a component test no longer requires
    editing the config first. New tests cover the menu tree builder, the
    SSR-safety of external-URL detection, the permission decision, and the build
    pipeline.
  - `withBasePath` / `stripBasePath` were copy-pasted across four files; they now
    live in `lib/utils.ts`.
  - `TODO.md` was empty and is gone. `public/` is not published (`files: ["dist"]`)
    and now carries a README saying so — those assets are a contract with the
    consuming app's own `public/`, resolved by URL from the app's origin, so
    publishing them would ship bytes no consumer can reach.
  - README rewritten: every export name in its tables was wrong (`IGRPHeader`,
    `IGRPSidebar`, `IGRPMenus`, `NestedProviders`, `IGRPModeToggle`, … — none of
    them exist), and it documented a `Node >= 20` / `Next ^15.5.15` requirement
    that does not match `package.json`.
  - Stale comments corrected: `babel.config.cjs` described a React Compiler pass
    over SWC output in `dist/` (there is no SWC step and no dist input), and four
    components carried `src/components/templates/…` paths that have not existed
    for some time.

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

- e900763: Fix the `next-types` package boundary and gate its Access Management types against the real DTO contract.

  **`@igrp/framework-next-types`**

  - The manifest advertised `main` / `module` / an `import` condition pointing at `dist/index.js`, which the declaration-only build never emits. `exports` now carries a `types` condition only — no phantom runtime entry.
  - Declared the peers the public surface actually embeds: `IGRPConfigArgs.sessionArgs` is `Partial<SessionProviderProps>`, which is React-typed, so `react` and `next` are now (optional) peers alongside `next-auth`.
  - `declarationMap` was on while `files` shipped `dist` only, so every published `.d.ts.map` pointed at sources that were not in the tarball. `src` now ships too.
  - Realigned the AM types with `@igrp/platform-access-management-client-ts`, which they mirror by hand and had drifted from: `IGRPPermissionArgs.description`, `IGRPRoleArgs.description` / `parentCode` and `IGRPDepartmentArgs.description` accept `null`; `IGRPRoleArgs.name` and `IGRPDepartmentArgs.status` are optional; `IGRPRoleArgs`, `IGRPResourceArgs` and `IGRPResourceItem` carry permission **names** (`string[]`) rather than permission objects; `IGRPResourceArgs.id` / `status` and `IGRPResourceItem.id` are optional; `IGRPFileUrlArgs.expiration` accepts a `Date`.
  - Added `contract/am-contract.ts` plus `pnpm check:contract` (wired into `build`): a build-time assertion that every AM DTO is assignable to its framework counterpart, so this drift cannot recur silently. The AM client is a devDependency and never reaches the published output.
  - `IGRPRoleDepartmentArgs` is now exported from the barrel — it is the element type of the required `IGRPMenuItemArgs.roles` but could not be named by consumers.
  - `IGRPHeaderDataArgs`: the eight `show*` flags are optional (default `false`, matching the renderer's existing truthiness checks) instead of all required.
  - `IGRPNotificationArgs.timestamp` accepts `string | Date`; ISO 8601 strings are now the documented form.
  - Marked the unused pure AM mirrors `@deprecated` in favour of the client's own DTOs: `IGRPResourceArgs`, `IGRPResourceItem`, `IGRPResourceType`, `IGRPGlobalConfigurationArgs`, `IGRPConfigurationType`, `IGRPFileUrlArgs`, `IGRPRoleUserArgs`.
  - `IGRPConfigArgs.layoutMockData` references `IGRPMockDataAsync` instead of re-declaring it inline; `Session` is imported from the `@igrp/framework-next-auth/session` subpath rather than the root barrel.
  - Added the missing `LICENSE`, and corrected a README that documented type names which do not exist (`IGRPConfig`, `IGRPSidebarConfig`, `IGRPHeaderConfig`), a `Session`/`JWT` re-export that does not happen, and the wrong Node/next-auth ranges.

  **`@igrp/framework-next`**

  - Dropped the unchecked `as IGRPStatus` / `as IGRPMenuType` / `as IGRPTargetType` casts from the application and menu mappers. TypeScript accepts a string enum where its literal union is expected, so the casts were never load-bearing — they only hid drift, and the contract gate now proves the assignment is sound.
  - `mapApplication` no longer silently drops `lastAccess`.

  **`@igrp/framework-next-auth`**

  - Split the type-check and emit configs. `tsconfig.json` carried `composite: true`, `noEmit: false` and `outDir: ./dist` on a package whose `dist/` is produced entirely by tsup, so any stray `tsc` or `tsc -b` in the package wrote a second, competing build over the tsup output. It is now type-check-only (`noEmit`, non-composite) with a `typecheck` script; `tsconfig.build.json` remains the composite, declaration-only emitting config. tsup's `dts` pass pins `noEmit: false` so the new config cannot silence declaration output — the `dist-contract` suite is what catches that if it regresses. No change to the published build.

  **`@igrp/framework-next-ui`**

  - `IGRPTemplateNotifications` called `.toLocaleString()` straight on `timestamp`, which throws when notifications come from a JSON API (a string, not a `Date`), and formatted with the ambient locale and time zone, producing a hydration mismatch on every row. It now accepts both forms, renders inside a `<time dateTime>` element, takes a `locale` prop (default `pt-PT`), and renders empty rather than `Invalid Date` for unparseable input.

- Updated dependencies [45d1285]
- Updated dependencies [e84e8d6]
- Updated dependencies [6fc5bad]
- Updated dependencies [6fc5bad]
- Updated dependencies [1eadf0f]
- Updated dependencies [e84e8d6]
- Updated dependencies [55d4edf]
- Updated dependencies [e84e8d6]
- Updated dependencies [e84e8d6]
- Updated dependencies [e84e8d6]
- Updated dependencies [e84e8d6]
- Updated dependencies [23343a3]
- Updated dependencies [6fc5bad]
- Updated dependencies [a0e6d3d]
- Updated dependencies [4b5338f]
- Updated dependencies [7b437c3]
- Updated dependencies [7b437c3]
- Updated dependencies [147f51a]
- Updated dependencies [913ff18]
- Updated dependencies [1eadf0f]
- Updated dependencies [ccfaeec]
- Updated dependencies [39eb67c]
- Updated dependencies [23343a3]
- Updated dependencies [90d5a73]
- Updated dependencies [8a6ecbe]
- Updated dependencies [1237546]
- Updated dependencies [342a9ba]
- Updated dependencies [147f51a]
- Updated dependencies [7b437c3]
- Updated dependencies [7b437c3]
- Updated dependencies [2c09827]
- Updated dependencies [913ff18]
- Updated dependencies [913ff18]
- Updated dependencies [e0015f2]
- Updated dependencies [7b437c3]
- Updated dependencies [913ff18]
- Updated dependencies [7b437c3]
- Updated dependencies [75fd1bc]
- Updated dependencies [e900763]
- Updated dependencies [2c09827]
- Updated dependencies [02bc0a8]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.1
  - @igrp/framework-next-types@0.2.0-beta.1
  - @igrp/framework-next-auth@0.2.0-beta.1

## 0.2.0-beta.0

### Minor Changes

- Start the `0.2.0-beta` pre-release line (from `0.1.0-beta.*`). No code changes relative to the last `0.1.0-beta` build on this branch.

## 0.1.0-beta.168

### Patch Changes

- - Framework packages no longer declare their internal `@igrp/*` siblings as exact-version peer dependencies. They are regular dependencies again, so installing or upgrading a single framework package no longer emits unmet-peer warnings across the whole set.
  - `@igrp/framework-next` widens its `zod` peer range from the exact `4.5.0` to `^4.5.0`, so an app on any `4.5.x` (the template ships `4.5.4`) satisfies it.
  - `@igrp/template-migrator` ships migration `30-resync-beta166-deps`, which carries a CLI-upgraded app's dependency set forward to the beta.166 framework release — including `zod`, `react-hook-form`, `@tanstack/react-query` and `@types/react-dom`, which no earlier migration had ever pinned.
- - The design system now requires `zod` `^4.5.0` instead of `^4.4.0`, matching the range `@igrp/framework-next` already declares. Apps on zod `4.4.x` must upgrade to `4.5.x`.
  - `@igrp/framework-next-ui` pins `react`, `react-dom` and `next-auth` as devDependencies so it builds and typechecks against the same versions every other framework package uses, instead of whatever the workspace happened to hoist.
  - `@igrp/template-migrator` gains a typecheck config for its `scripts/` folder; no change to the published CLI or migration set.
- feat(header): inject consumer components into the template header via `headerSlots`

  `IGRPLayoutFull` accepts a new `headerSlots` prop, letting an app render its own
  components in positions the framework owns: `start` (left region, after the
  logo/title), and `search`, `notifications`, `settings` and `actions` in the right
  cluster. `IGRPTemplateHeader` gains the matching `slots` prop and exports the
  `IGRPHeaderSlots` type.

  The framework still fetches and owns all header data — user, logo, breadcrumbs,
  sidebar trigger. A slot only replaces what renders in its position. `showSearch`,
  `showNotifications` and `showSettings` continue to gate their positions; `start`
  and `actions` are gated by the presence of the node. Each slot renders inside its
  own `<Suspense>`, so an async Server Component slot cannot delay the rest of the
  bar. Supplying a `notifications` slot also suppresses nav-user's link-only
  Notifications entry, which the injected component doesn't own.

  Also fixes the built-in command palette, which `IGRPTemplateHeader` mounted with
  no `commands` prop — `⌘K` opened a palette that could never contain anything. The
  template now supplies a menu-derived palette through the `search` slot, shipped as
  template migration `34-header-slots-and-app-search`.

- fix(next-ui): make "Tentar novamente" actually retry in the header/sidebar error fallbacks

  `IGRPLayoutErrorBoundary` latched `hasError` permanently, so the `router.refresh()`
  behind the retry button re-fetched the server tree but the boundary kept rendering
  `IGRPSidebarError` / `IGRPHeaderError` — the button appeared to do nothing.

  The boundary now exposes a reset through context (`useIGRPLayoutErrorReset`), and
  both fallbacks use the new `useIGRPLayoutRetry` hook: it refreshes inside a
  transition and clears the boundary only once that transition settles, so the
  boundary re-renders the freshly fetched tree instead of the failing one. The retry
  button also shows a loading state while the refresh is in flight.

  `useIGRPLayoutRetry` and `useIGRPLayoutErrorReset` are exported for consumers
  writing their own layout error fallbacks.

- Fix `@igrp/framework-next-ui/tokens`: its CSS imported the design system's removed `/styles` entry, so any consumer importing the tokens entry (as documented in the README) failed to compile with `"./styles" is not exported`. It now re-exports `@igrp/igrp-framework-react-design-system/tokens`, and the README CSS section was updated to match.
- Library packaging hygiene across all published packages:

  - `@igrp/framework-next`: `next`, `react`, `react-dom` moved from `dependencies` to `peerDependencies` (range-based) — prevents duplicate React copies in consumer apps.
  - All packages: exact-pinned `peerDependencies` relaxed to caret ranges (`react ^19.2.0`, `next ^15.5.0`, `next-auth ^4.24.0`, `zod ^4.4.0`, etc.) so consumers on newer patch/minor versions no longer get unmet-peer errors.
  - `@igrp/igrp-framework-react-design-system`, `@igrp/framework-next-ui`: `tailwindcss` moved to `devDependencies` (Tailwind compiles in the consuming app); unused `zod` dependency removed from `next-ui`; duplicated `publishConfig.exports` removed.
  - `@igrp/framework-next-types`: added an `exports` map (blocks deep imports into `dist/`, consistent with the other packages).
  - `@igrp/framework-next`, `@igrp/template-migrator`: `types` condition now listed first in `exports`.
  - `@igrp/template-migrator`: added `license`, `author`, top-level `types`, `publishConfig.tag`/`access`; `clean` now uses cross-platform `rimraf`.
  - All packages: added `repository`/`homepage`/`bugs` metadata, normalized `engines.node` to `>=22`, added `./package.json` export.

- Permissions hardening: server-action claims recovery + live client claims

  **`@igrp/framework-next`**

  - `igrpGetClaims()` now recovers the access token from the session cookie when no
    `AsyncLocalStorage` store was established, and seeds the store so the Access
    Management client works in the same call. Previously, calling `igrpAuthorize()`
    from a Server Action or Route Handler denied **every** user — super admins
    included — because the token was only reachable through a store that a fresh
    async context never enters. The recovery uses `getToken` + cookies (not
    `getServerSession`, which needs the app's `NextAuthOptions` and would return a
    session with no `accessToken`), behind dynamic imports so the module graph is
    unchanged for existing importers.
  - `igrpGetClaims()` no longer swallows Next.js control-flow signals. The
    cookie-recovery path can raise the static-render bailout (`cookies()` read
    during prerender), `redirect()`, or `forbidden()`; these are now re-thrown
    instead of being converted into a claims error state, so Next still marks the
    route dynamic rather than failing the build with a confusing 5xx. A genuine
    cookie/JWT failure (no `digest`) still fail-closes as before.
  - Dev-only diagnostic: `igrpGetClaims()` warns once per request when a
    non-super-admin token carries no `org` claim, which silently denies every
    bare-name permission check and is otherwise indistinguishable from a real
    denial.
  - `igrpAssertAuthorize` is documented as **pages only** — an action has no
    `forbidden.tsx` boundary, so use `igrpAuthorize` there.

  **`@igrp/framework-next-ui`**

  - `IGRPSectionPermissions` now re-decodes claims from the live session instead of
    freezing the server-seeded value for the whole page load. The seeded prop only
    ever arrived once per full page load (token rotation does not call
    `router.refresh()`, and shared layouts do not re-render on client navigation),
    so client gating answered from login-time claims until a reload. Guarded three
    ways: no `SessionProvider` mounted → keep the seeded state (read via
    `SessionContext`, because `useSession()` throws without a provider); session
    `loading` → keep the seeded state; non-JWT token (preview mode) → keep the
    seeded state. `setState` now sets an explicit override, the seam for a future
    active-role switch.
  - `IGRPForbidden` gains a "Voltar à Página Inicial" action, matching
    `IGRPTemplateNotFound`'s pattern (`IGRPButton asChild` + `next/link`, so
    `basePath` is applied automatically). Label and destination are overridable
    via the new `homeLabel` / `homeHref` props; pass `homeHref={null}` to render
    no action when the surrounding shell already offers navigation.

  **`@igrp/framework-next-types`**

  - New `IGRPPermissionCatalogEntry` (`{ name, description?, enabled }`) — a
    permission an app **declares** for registration in the Access Management
    catalog. Deliberately distinct from `IGRPPermissionArgs`, which is the record
    AM _returns_ (it carries AM's `id`, `status` and `departmentCode`), and from a
    permission **claim** on the access token. Registering an entry does not make
    it checkable.
  - New `apiManagementConfig.syncPermissions` (default `false`) and
    `apiManagementConfig.onCodePermissions`.

  **`@igrp/framework-next` — permission catalog sync**

  - New `igrpSyncPermissions`, wired as a fourth arm of the existing startup-sync
    pipeline alongside routes and menus. Gated by `syncPermissions` on top of the
    existing `syncAccess` / `previewMode` gates, so enabling the capability cannot
    make an existing deployment start writing to the shared AM without opting in.
  - Idempotent upsert keyed on `name`; entries removed from the catalog are not
    deleted in AM. An empty catalog is skipped rather than sent as an empty upsert.
  - `planAccessManagementSync` validates catalog names against
    `^[A-Za-z0-9._-]{1,255}$` and **skips** malformed entries with a warning
    instead of throwing — one bad name should not stop an app from booting. It
    also warns off-production when a catalog name contains a dot, because
    `claimsAllow` treats such a name as already department-qualified and a
    bare-name check would silently deny.
  - `id` is omitted from the wire payload rather than sent as `0`, which a backend
    matching on id could misread as an update.

  Both permission-gating changes above are additive: each affects only states that
  previously failed outright.

- - Fixed the sidebar menu search: results now show the item's icon, highlight the matched text, and display a result count, matching the visual style of the rest of the menu.
  - Added a clear ("×") button to the search field and disabled spellcheck/autocomplete, removing the browser's red squiggly underline on typed queries.
  - Replaced the plain "no results" text with a dashed empty-state card (icon + quoted query), consistent with the existing "no menus" empty state.
- fix(next-ui): don't crash the layout on runtime-supplied image hosts

  `IGRPTemplateAppSwitcher` and `IGRPTemplateHeader` rendered app pictures and the
  header logo with `next/image` using the default loader, which throws
  "hostname is not configured under images" for any host missing from the
  consuming app's `images.remotePatterns`. The throw escaped to
  `IGRPLayoutErrorBoundary` and took the whole sidebar/header down. Since these
  URLs come from the access-management backend at runtime, consumers cannot
  whitelist every host up front.

  Both now render through a new internal `IGRPTemplateImage`, which marks remote
  sources `unoptimized` (bypassing the hostname check) and falls back to the icon
  — or, for the header, to the bundled logo — when an image fails to load.

- Updated dependencies
- Updated dependencies [fd98d4c]
- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
  - @igrp/framework-next-types@0.1.0-beta.149
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.146
  - @igrp/framework-next-auth@0.1.0-beta.146

## 0.1.0-beta.167

### Patch Changes

- Updated dependencies [7ffc339]
- Updated dependencies [928c46b]
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.145

## 0.1.0-beta.166

### Patch Changes

- bc0ddb6: feat(header): inject consumer components into the template header via `headerSlots`

  `IGRPLayoutFull` accepts a new `headerSlots` prop, letting an app render its own
  components in positions the framework owns: `start` (left region, after the
  logo/title), and `search`, `notifications`, `settings` and `actions` in the right
  cluster. `IGRPTemplateHeader` gains the matching `slots` prop and exports the
  `IGRPHeaderSlots` type.

  The framework still fetches and owns all header data — user, logo, breadcrumbs,
  sidebar trigger. A slot only replaces what renders in its position. `showSearch`,
  `showNotifications` and `showSettings` continue to gate their positions; `start`
  and `actions` are gated by the presence of the node. Each slot renders inside its
  own `<Suspense>`, so an async Server Component slot cannot delay the rest of the
  bar. Supplying a `notifications` slot also suppresses nav-user's link-only
  Notifications entry, which the injected component doesn't own.

  Also fixes the built-in command palette, which `IGRPTemplateHeader` mounted with
  no `commands` prop — `⌘K` opened a palette that could never contain anything. The
  template now supplies a menu-derived palette through the `search` slot, shipped as
  template migration `34-header-slots-and-app-search`.

- Updated dependencies [93cb0dd]
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.144

## 0.1.0-beta.165

### Patch Changes

- 5c3ceba: fix(next-ui): make "Tentar novamente" actually retry in the header/sidebar error fallbacks

  `IGRPLayoutErrorBoundary` latched `hasError` permanently, so the `router.refresh()`
  behind the retry button re-fetched the server tree but the boundary kept rendering
  `IGRPSidebarError` / `IGRPHeaderError` — the button appeared to do nothing.

  The boundary now exposes a reset through context (`useIGRPLayoutErrorReset`), and
  both fallbacks use the new `useIGRPLayoutRetry` hook: it refreshes inside a
  transition and clears the boundary only once that transition settles, so the
  boundary re-renders the freshly fetched tree instead of the failing one. The retry
  button also shows a loading state while the refresh is in flight.

  `useIGRPLayoutRetry` and `useIGRPLayoutErrorReset` are exported for consumers
  writing their own layout error fallbacks.

- a57d25e: fix(next-ui): don't crash the layout on runtime-supplied image hosts

  `IGRPTemplateAppSwitcher` and `IGRPTemplateHeader` rendered app pictures and the
  header logo with `next/image` using the default loader, which throws
  "hostname is not configured under images" for any host missing from the
  consuming app's `images.remotePatterns`. The throw escaped to
  `IGRPLayoutErrorBoundary` and took the whole sidebar/header down. Since these
  URLs come from the access-management backend at runtime, consumers cannot
  whitelist every host up front.

  Both now render through a new internal `IGRPTemplateImage`, which marks remote
  sources `unoptimized` (bypassing the hostname check) and falls back to the icon
  — or, for the header, to the bundled logo — when an image fails to load.

## 0.1.0-beta.164

### Patch Changes

- 5a4ec99: - The design system now requires `zod` `^4.5.0` instead of `^4.4.0`, matching the range `@igrp/framework-next` already declares. Apps on zod `4.4.x` must upgrade to `4.5.x`.
  - `@igrp/framework-next-ui` pins `react`, `react-dom` and `next-auth` as devDependencies so it builds and typechecks against the same versions every other framework package uses, instead of whatever the workspace happened to hoist.
  - `@igrp/template-migrator` gains a typecheck config for its `scripts/` folder; no change to the published CLI or migration set.
- Updated dependencies [5a4ec99]
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.143

## 0.1.0-beta.163

### Patch Changes

- 658e6b8: - Framework packages no longer declare their internal `@igrp/*` siblings as exact-version peer dependencies. They are regular dependencies again, so installing or upgrading a single framework package no longer emits unmet-peer warnings across the whole set.
  - `@igrp/framework-next` widens its `zod` peer range from the exact `4.5.0` to `^4.5.0`, so an app on any `4.5.x` (the template ships `4.5.4`) satisfies it.
  - `@igrp/template-migrator` ships migration `30-resync-beta166-deps`, which carries a CLI-upgraded app's dependency set forward to the beta.166 framework release — including `zod`, `react-hook-form`, `@tanstack/react-query` and `@types/react-dom`, which no earlier migration had ever pinned.
- Updated dependencies [658e6b8]
  - @igrp/framework-next-types@0.1.0-beta.148

## 0.1.0-beta.162

### Patch Changes

- f3e0c00: Fix `@igrp/framework-next-ui/tokens`: its CSS imported the design system's removed `/styles` entry, so any consumer importing the tokens entry (as documented in the README) failed to compile with `"./styles" is not exported`. It now re-exports `@igrp/igrp-framework-react-design-system/tokens`, and the README CSS section was updated to match.
- f3e0c00: Library packaging hygiene across all published packages:

  - `@igrp/framework-next`: `next`, `react`, `react-dom` moved from `dependencies` to `peerDependencies` (range-based) — prevents duplicate React copies in consumer apps.
  - All packages: exact-pinned `peerDependencies` relaxed to caret ranges (`react ^19.2.0`, `next ^15.5.0`, `next-auth ^4.24.0`, `zod ^4.4.0`, etc.) so consumers on newer patch/minor versions no longer get unmet-peer errors.
  - `@igrp/igrp-framework-react-design-system`, `@igrp/framework-next-ui`: `tailwindcss` moved to `devDependencies` (Tailwind compiles in the consuming app); unused `zod` dependency removed from `next-ui`; duplicated `publishConfig.exports` removed.
  - `@igrp/framework-next-types`: added an `exports` map (blocks deep imports into `dist/`, consistent with the other packages).
  - `@igrp/framework-next`, `@igrp/template-migrator`: `types` condition now listed first in `exports`.
  - `@igrp/template-migrator`: added `license`, `author`, top-level `types`, `publishConfig.tag`/`access`; `clean` now uses cross-platform `rimraf`.
  - All packages: added `repository`/`homepage`/`bugs` metadata, normalized `engines.node` to `>=22`, added `./package.json` export.

- 9e15f16: Permissions hardening: server-action claims recovery + live client claims

  **`@igrp/framework-next`**

  - `igrpGetClaims()` now recovers the access token from the session cookie when no
    `AsyncLocalStorage` store was established, and seeds the store so the Access
    Management client works in the same call. Previously, calling `igrpAuthorize()`
    from a Server Action or Route Handler denied **every** user — super admins
    included — because the token was only reachable through a store that a fresh
    async context never enters. The recovery uses `getToken` + cookies (not
    `getServerSession`, which needs the app's `NextAuthOptions` and would return a
    session with no `accessToken`), behind dynamic imports so the module graph is
    unchanged for existing importers.
  - `igrpGetClaims()` no longer swallows Next.js control-flow signals. The
    cookie-recovery path can raise the static-render bailout (`cookies()` read
    during prerender), `redirect()`, or `forbidden()`; these are now re-thrown
    instead of being converted into a claims error state, so Next still marks the
    route dynamic rather than failing the build with a confusing 5xx. A genuine
    cookie/JWT failure (no `digest`) still fail-closes as before.
  - Dev-only diagnostic: `igrpGetClaims()` warns once per request when a
    non-super-admin token carries no `org` claim, which silently denies every
    bare-name permission check and is otherwise indistinguishable from a real
    denial.
  - `igrpAssertAuthorize` is documented as **pages only** — an action has no
    `forbidden.tsx` boundary, so use `igrpAuthorize` there.

  **`@igrp/framework-next-ui`**

  - `IGRPSectionPermissions` now re-decodes claims from the live session instead of
    freezing the server-seeded value for the whole page load. The seeded prop only
    ever arrived once per full page load (token rotation does not call
    `router.refresh()`, and shared layouts do not re-render on client navigation),
    so client gating answered from login-time claims until a reload. Guarded three
    ways: no `SessionProvider` mounted → keep the seeded state (read via
    `SessionContext`, because `useSession()` throws without a provider); session
    `loading` → keep the seeded state; non-JWT token (preview mode) → keep the
    seeded state. `setState` now sets an explicit override, the seam for a future
    active-role switch.
  - `IGRPForbidden` gains a "Voltar à Página Inicial" action, matching
    `IGRPTemplateNotFound`'s pattern (`IGRPButton asChild` + `next/link`, so
    `basePath` is applied automatically). Label and destination are overridable
    via the new `homeLabel` / `homeHref` props; pass `homeHref={null}` to render
    no action when the surrounding shell already offers navigation.

  **`@igrp/framework-next-types`**

  - New `IGRPPermissionCatalogEntry` (`{ name, description?, enabled }`) — a
    permission an app **declares** for registration in the Access Management
    catalog. Deliberately distinct from `IGRPPermissionArgs`, which is the record
    AM _returns_ (it carries AM's `id`, `status` and `departmentCode`), and from a
    permission **claim** on the access token. Registering an entry does not make
    it checkable.
  - New `apiManagementConfig.syncPermissions` (default `false`) and
    `apiManagementConfig.onCodePermissions`.

  **`@igrp/framework-next` — permission catalog sync**

  - New `igrpSyncPermissions`, wired as a fourth arm of the existing startup-sync
    pipeline alongside routes and menus. Gated by `syncPermissions` on top of the
    existing `syncAccess` / `previewMode` gates, so enabling the capability cannot
    make an existing deployment start writing to the shared AM without opting in.
  - Idempotent upsert keyed on `name`; entries removed from the catalog are not
    deleted in AM. An empty catalog is skipped rather than sent as an empty upsert.
  - `planAccessManagementSync` validates catalog names against
    `^[A-Za-z0-9._-]{1,255}$` and **skips** malformed entries with a warning
    instead of throwing — one bad name should not stop an app from booting. It
    also warns off-production when a catalog name contains a dot, because
    `claimsAllow` treats such a name as already department-qualified and a
    bare-name check would silently deny.
  - `id` is omitted from the wire payload rather than sent as `0`, which a backend
    matching on id could misread as an update.

  Both permission-gating changes above are additive: each affects only states that
  previously failed outright.

- Updated dependencies [b501876]
- Updated dependencies [f3e0c00]
- Updated dependencies [9e15f16]
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.142
  - @igrp/framework-next-auth@0.1.0-beta.145
  - @igrp/framework-next-types@0.1.0-beta.147

## 0.1.0-beta.161

### Patch Changes

- 22b57b3: - Fixed the sidebar menu search: results now show the item's icon, highlight the matched text, and display a result count, matching the visual style of the rest of the menu.
  - Added a clear ("×") button to the search field and disabled spellcheck/autocomplete, removing the browser's red squiggly underline on typed queries.
  - Replaced the plain "no results" text with a dashed empty-state card (icon + quoted query), consistent with the existing "no menus" empty state.

## 0.1.0-beta.160

### Patch Changes

- 19a6edc: `usePermissions()` now exposes `isAllowed(name)` instead of `can(name)` — a clearer name for the permission-check function. `<IGRPAuthorization>` and `<IGRPGuardPage>` are updated accordingly. This is a breaking rename to the permission-gating client API; consumers calling `usePermissions().can(...)` must switch to `.isAllowed(...)`.

## 0.1.0-beta.159

### Patch Changes

- 2d9bdef: - Add `IGRPRepetitiveComponent` — generic render-prop component for mapping a list of items with a key extractor, exported from the design system root
  - Fix `IGRPModalDialog` sticky header/footer layout: use `-mx-6 px-6` for true edge-to-edge spanning, correct z-index to `z-10`, and add `max-h-[95vh]` on the full-size variant; simplify `IGRPModalDialogDescription` to accept standard `children` instead of a `name` shorthand prop
  - Add template-migrator migration 24: resync `demo-v1` `(igrp)/layout.tsx` (hoists `IGRPQueryProvider`) and `.env.example` to beta.159, bumping all `@igrp/*` framework deps
- Updated dependencies [2d9bdef]
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.141

## 0.1.0-beta.158

### Patch Changes

- ffa6994: fix(next-ui): stabilize IGRPTemplateBreadcrumbs routeLabels default so the memo is not busted every render

  The `routeLabels` prop defaulted to a fresh `{}` literal, which changed identity on every render and broke the `useMemo` that derives breadcrumb items (the common case where the prop is omitted recomputed every render). It now defaults to a shared frozen module-level reference, so the memo is stable. No API change.

- 3847b8b: Add token-claims permission gating: `decodeIgrpClaims`/`claimsAllow` (`@igrp/framework-next-auth/claims`), server helpers `igrpGetClaims`/`igrpAuthorize`/`igrpAssertAuthorize` (`@igrp/framework-next`), and client `IGRPSectionPermissions`/`usePermissions`/`IGRPAuthorization`/`IGRPGuardPage`/`IGRPForbidden` (`@igrp/framework-next-ui`).
- 770c1bc: Client-boundary and render-safety hardening:

  - Add the missing top-of-file `'use client'` directive to `IGRPTemplateSidebar`, `IGRPTemplateNavUser`, `IGRPTemplateNotFound`, `IGRPTemplateLoading`, and `IGRPThemeProvider`. They use client-only hooks / DS components and previously relied on the package barrel's boundary, which would break the moment any of them was imported via a deeper path.
  - `IGRPTemplateHeader` no longer calls `igrpToast()` during render (a side effect that updated the toaster provider mid-render — a React anti-pattern and impure under the React Compiler). The no-data warning now runs in a `useEffect`, and the component returns `null` instead of `undefined`.

- efdf17d: refactor(next-ui): extract a shared MenuItemLink for the sidebar menu surfaces

  The identical `isAnchor ? <a> : <Link>` branch in `leaf-menu-item`, `sub-leaf-link`, and `search-results` is now a single internal `MenuItemLink` (forwardRef, single root element) so it still composes with the Radix `asChild` Slots (SidebarMenuButton / SidebarMenuSubButton / DropdownMenuItem). Pure dedup with no behavior change: external links still open in a new tab with `rel="noopener noreferrer"`, `aria-current="page"` and each call site's `aria-label`/`className` are preserved exactly, and active highlighting is unchanged. Internal component only — not added to the public export surface.

- 770c1bc: Fix a Rules-of-Hooks violation in `IGRPSegmentError`: the `children` short-circuit `return` ran before `useState`/`useEffect`, so toggling the `children` prop between renders changed the hook count and could crash the error boundary itself (the worst place to crash). Hooks now run on every render; the `children` passthrough is guarded inside the effect and returned after the hooks, mirroring `IGRPGlobalError`.
- 41d8a51: Menu tree React keys fall back to `code` when a menu entry has no `id`,
  avoiding `folder-undefined`/`leaf-undefined` key collisions.
- 3b91dc2: `IGRPTemplateNavUser` and `IGRPTemplateNotifications`: emit basePath-relative
  `next/link` hrefs (`/profile`, `/notifications`, `/setting`) instead of
  `window.location.origin`-based absolute URLs. Fixes the SSR/CSR hydration
  mismatch, the full-page reload, and the 404 under a `NEXT_PUBLIC_BASE_PATH`
  deployment.
- 689b5ac: Memoize `IGRPActiveThemeProvider`'s context value (the React Compiler skips
  provider files, so it must be manual). Auth carousel: root backdrop uses the
  `bg-muted` token and the dot row uses `flex gap-2`; on-photo caption colors are
  kept as a documented fixed-contrast exception.
- eac3eca: Sidebar menus now expose exactly one labeled navigation landmark. Removed the
  invalid `role="navigation"` from `SidebarMenu` (a `<ul>`, where it stripped list
  semantics and emitted an unlabeled landmark per section) and wrapped
  `IGRPTemplateMenus` once in `<nav aria-label>` — overridable via the new
  `navAriaLabel` prop (default "Menu principal").
- Updated dependencies [3847b8b]
- Updated dependencies [a274c6e]
- Updated dependencies [c9cd44b]
- Updated dependencies [9e8e240]
- Updated dependencies [781f753]
- Updated dependencies [41d8a51]
- Updated dependencies [aca828e]
- Updated dependencies [3b808b8]
- Updated dependencies [1da77de]
- Updated dependencies [6467e14]
- Updated dependencies [d8daf50]
- Updated dependencies [8cb2fc5]
- Updated dependencies [6cb1cec]
- Updated dependencies [7d48f03]
  - @igrp/framework-next-auth@0.1.0-beta.144
  - @igrp/framework-next-types@0.1.0-beta.146
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.140

## 0.1.0-beta.157

### Patch Changes

- 7d72168: - Move the sidebar collapse/expand `SidebarTrigger` out of the sidebar header and into the app header (`IGRPTemplateHeader`), gated by `showIGRPSidebarTrigger`, following the shadcn dashboard layout. The header trigger is aligned with `-ml-1`. The sidebar keeps `collapsible="icon"`, so the trigger toggles between the expanded panel and the icon rail; `SidebarRail` still re-expands from the collapsed state.

## 0.1.0-beta.156

### Patch Changes

- Updated dependencies [0850757]
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.139

## 0.1.0-beta.155

### Patch Changes

- faf18ec: `IGRPTemplateNavUser` now passes `user.picture` to `IGRPUserAvatar`, so profile photos render in the nav-user dropdown trigger (header and sidebar). Previously `image` was never supplied, so the avatar always fell back to initials. Users without a `picture` are unaffected — the avatar still falls back to initials.

## 0.1.0-beta.154

### Patch Changes

- 5b335b8: feat: honor showNotifications flag in nav-user — hide the Notifications dropdown item (header and sidebar) when notifications are disabled, and add showNotifications to IGRPSidebarDataArgs
- Updated dependencies [5b335b8]
- Updated dependencies [5b335b8]
  - @igrp/framework-next-types@0.1.0-beta.145
  - @igrp/framework-next-auth@0.1.0-beta.143

## 0.1.0-beta.153

### Patch Changes

- cb57954: - Reorder sidebar header: `SidebarTrigger` is now first in DOM; in collapsed mode it leads before the app switcher, in expanded mode it stays right-aligned via CSS flex order
  - Remove prebuilt Tailwind CSS bundle (`styles.css`, `./styles` export, `tailwind:build` script, `@tailwindcss/cli` dep) — Tailwind is compiled once in the consuming app
  - Build pipeline: replace `move` with `move-cli`, drop `tailwind:build` step, bump required Node to ≥22

## 0.1.0-beta.152

### Patch Changes

- fc2fe20: - `next-auth`: add `console.error` diagnostics when introspection marks the refresh token inactive or when `refreshOidcAccessToken` returns an error flag or throws — makes login-loop root causes visible in server logs
  - `next`: replace `unstable_cache` with `React.cache()` in `use-user` — prevents stale 401s caused by rotating access tokens being embedded in the `unstable_cache` key
- Updated dependencies [fc2fe20]
  - @igrp/framework-next-auth@0.1.0-beta.142
  - @igrp/framework-next-types@0.1.0-beta.144
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.138

## 0.1.0-beta.151

### Patch Changes

- af28e9a: feat(ds): add asChild prop to IGRPButton for Slot-based rendering
- Updated dependencies [af28e9a]
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.137

## 0.1.0-beta.150

### Patch Changes

- a9b2297: `IGRPSessionWatcher` now schedules an adaptive silent refresh 45s before access-token expiry, derived from `session.expiresAt`, so token-refresh timing no longer depends on hand-tuning `IGRP_SESSION_REFETCH_INTERVAL` to the IdP access-token TTL. The fixed `SessionProvider` poll remains as a fallback.
- 331debd: feat: collapsible GROUP sections and inline menu search in sidebar
- e51050a: feat: add showMenuSearch flag to IGRPSidebarDataArgs to control sidebar menu search visibility
- Updated dependencies [a9b2297]
- Updated dependencies [e51050a]
  - @igrp/framework-next-auth@0.1.0-beta.141
  - @igrp/framework-next-types@0.1.0-beta.143

## 0.1.0-beta.149

### Patch Changes

- Updated dependencies [033e1d7]
- Updated dependencies [5ebe890]
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.136
  - @igrp/framework-next-auth@0.1.0-beta.140
  - @igrp/framework-next-types@0.1.0-beta.142

## 0.1.0-beta.148

### Patch Changes

- 5c14726: - Restore sidebar collapse/expand trigger: add `SidebarTrigger` (PanelLeft icon) to the sidebar header alongside the app switcher, following the shadcn recommended sidebar block pattern

## 0.1.0-beta.147

### Patch Changes

- Updated dependencies [4e0137a]
  - @igrp/framework-next-auth@0.1.0-beta.139
  - @igrp/framework-next-types@0.1.0-beta.141

## 0.1.0-beta.146

### Patch Changes

- Updated dependencies
  - @igrp/framework-next-auth@0.1.0-beta.138
  - @igrp/framework-next-types@0.1.0-beta.140

## 0.1.0-beta.145

### Patch Changes

- Updated dependencies
  - @igrp/framework-next-auth@0.1.0-beta.137
  - @igrp/framework-next-types@0.1.0-beta.139

## 0.1.0-beta.144

### Patch Changes

- Updated dependencies [0eb0323]
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.135

## 0.1.0-beta.143

### Patch Changes

- Updated dependencies [7a89144]
  - @igrp/framework-next-auth@0.1.0-beta.136
  - @igrp/framework-next-types@0.1.0-beta.138

## 0.1.0-beta.142

### Patch Changes

- 6b42572: - Coordinated maintenance release: bump all framework packages to the next beta to keep versions aligned across the framework.
- Updated dependencies [6b42572]
  - @igrp/framework-next-auth@0.1.0-beta.135
  - @igrp/framework-next-types@0.1.0-beta.137
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.134

## 0.1.0-beta.141

### Patch Changes

- Updated dependencies [1829701]
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.133

## 0.1.0-beta.140

### Patch Changes

- 7fb20b6: Fix sidebar menu active highlighting: submenu items inside FOLDER menus (collapsible and dropdown variants) now reflect the current route via `isActive`. Extract a shared `isItemActive` helper, thread `pathname` through `FolderMenuItem`/`SubLeafLink`, auto-open the collapsible and mark the folder trigger active when a child matches the current path.

  Also strengthen the selected-item treatment: the active menu item now renders with a soft brand tint, clearly distinct from the faint `sidebar-accent` hover wash. The treatment is driven by the dedicated `--sidebar-active` / `--sidebar-active-foreground` design-system tokens (so integrators can recolor the highlight from their app CSS) and centralized in a shared `ACTIVE_MENU_ITEM_CLASS` constant using semantic tokens only. Also fixes the active FOLDER trigger losing its highlight on hover — the DS primitive's `data-[state=open]:hover:bg-sidebar-accent` was overriding the active styling; a higher-specificity `data-[active=true]:data-[state=open]:hover:` rule now holds it.

- Updated dependencies [62faea7]
- Updated dependencies [773b8b0]
- Updated dependencies [b88c4b1]
- Updated dependencies [b88c4b1]
- Updated dependencies [ba91edb]
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.132
  - @igrp/framework-next-auth@0.1.0-beta.134
  - @igrp/framework-next-types@0.1.0-beta.136

## 0.1.0-beta.139

### Patch Changes

- ec48e46: `IGRPSessionWatcher` no longer returns `null` on every `useSession` refetch. NextAuth briefly flips status to `'loading'` after `signOut`, on focus refetch, and on every polling interval; returning `null` there unmounted the whole subtree and forced child components to re-run their mount effects from scratch. The visible symptom was `/logout` running `signOut` twice and stalling on its loading template because the in-flight effect closure was racing the remount. The watcher now only renders `null` during the genuine initial probe (status `'loading'` AND no session data yet), which is the only state SSR can't already populate.
- Updated dependencies [48d2818]
- Updated dependencies [48dd45c]
- Updated dependencies [3377f52]
- Updated dependencies [db24347]
- Updated dependencies [c412311]
- Updated dependencies [55b7077]
- Updated dependencies [f89e1ab]
- Updated dependencies [ec48e46]
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.131
  - @igrp/framework-next-auth@0.1.0-beta.133
  - @igrp/framework-next-types@0.1.0-beta.135

## 0.1.0-beta.138

### Patch Changes

- 12cc11b: fix(session-watcher): route to `/logout` when the session carries a failed-refresh error

  After a failed token refresh the session cookie still decodes, so `useSession().status` stays `authenticated` even though the access token is dead. `IGRPSessionWatcher` previously only reacted to `status === 'unauthenticated'`, so it ignored this state — the broken session stayed mounted and the next access-token-bearing request 401'd into the global error boundary.

  The watcher now also inspects `session.error`: when it equals `'RefreshAccessTokenError'` it navigates to `/logout` for a clean IdP single-logout (consistent with the server-side `onSessionExpired` contract). The existing auth-chrome skip (`/login*`, `/logout*`) still applies, so this can't loop.

- Updated dependencies [2a06c02]
- Updated dependencies [12cc11b]
- Updated dependencies [12cc11b]
- Updated dependencies [0cdef39]
- Updated dependencies [12cc11b]
- Updated dependencies [cc40fef]
- Updated dependencies [a1fbb7c]
- Updated dependencies [cc40fef]
- Updated dependencies [123e361]
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.130
  - @igrp/framework-next-auth@0.1.0-beta.132
  - @igrp/framework-next-types@0.1.0-beta.134

## 0.1.0-beta.137

### Patch Changes

- 1d4a0b7: - Prepend `NEXT_PUBLIC_BASE_PATH` to the error image in `IGRPGlobalError` so the asset resolves correctly when the app is hosted under a base path.

## 0.1.0-beta.136

### Patch Changes

- b9c286f: fix: prepend NEXT_PUBLIC_BASE_PATH to auth carousel and login form images

  When basePath is configured, IGRPAuthCarousel and IGRPAuthForm passed
  consumer-provided image paths to next/image as-is. The optimizer fetched
  them without the basePath prefix, causing 404s on `/login` for images
  referenced by absolute root paths (e.g. `/logo-no-text.png`). The src
  values are now resolved through an idempotent basePath prefixer so
  consumers can keep passing raw `/foo.png` paths and existing already-
  prefixed paths are not double-prefixed.

- 2a0ef32: fix(session-watcher): don't push to /login when already on the auth UI

  `IGRPSessionWatcher` is mounted globally via `IGRPNestedProviders`, so it runs on every route — including `/login` and `/logout`. Previously, an unauthenticated state on `/login` triggered `router.push('/login?callbackUrl=<window.location.href>')`, which:
  - created a self-referential URL (`/login?callbackUrl=/apps/template/login`),
  - overwrote any legitimate `callbackUrl` set by middleware (e.g. `/dashboard`) with `/login`, so post-sign-in always landed on `/` regardless of intended target.

  The watcher now strips the configured `NEXT_PUBLIC_BASE_PATH` from `window.location.pathname` and skips the push when the path matches the auth chrome routes (`/login*`, `/logout*`). Genuine session-expiry on protected routes still triggers the push as before.

- Updated dependencies [2a0ef32]
- Updated dependencies [2196ef8]
  - @igrp/framework-next-auth@0.1.0-beta.131
  - @igrp/framework-next-types@0.1.0-beta.133

## 0.1.0-beta.135

### Patch Changes

- 73b0e36: fix: prepend NEXT_PUBLIC_BASE_PATH to fallback logo src in header

  When basePath is configured, the Next.js image optimizer fetches the source
  image internally without the basePath prefix, causing a 500 error for local
  public-folder images. The fallback src now reads NEXT_PUBLIC_BASE_PATH so the
  optimizer resolves the correct path.

## 0.1.0-beta.134

### Patch Changes

- 3cbddca: fix: replace fill with explicit dimensions on header logo image

  The `fill` prop on the logo `<Image>` caused it to be invisible when
  combined with a flex parent. Replaced with explicit `width={40} height={40}`
  and added `overflow-hidden` to the container for correct rounded-corner clipping.

## 0.1.0-beta.133

### Patch Changes

- 819f3b4: fix: header fails to load when showSidebar is false in IGRPLayoutFull

  `IGRPTemplateNavUser` calls `useIGRPSidebar()` unconditionally, which throws when
  no `SidebarProvider` is present. `IGRPRootProvidersFull` now always wraps with
  `SidebarProvider` regardless of whether the sidebar slot is provided, so the header
  renders correctly when `showSidebar={false}`.

- Updated dependencies
  - @igrp/framework-next-auth@0.1.0-beta.130
  - @igrp/framework-next-types@0.1.0-beta.132

## 0.1.0-beta.132

### Patch Changes

- 56b14c3: Add `showSidebar` prop to `IGRPLayoutFull` to render header-only chrome without a sidebar.

  `IGRPRootProvidersFull` now accepts `sidebar` as optional — when absent, skips `SidebarProvider`/`SidebarInset` and renders a plain flex-column layout instead, avoiding sidebar CSS offsets.

## 0.1.0-beta.131

### Patch Changes

- f8dc318: feat: add IGRPRootProvidersFull/Blank, split menus, fix global error colors, extract breadcrumb hook, remove themeArgs
- Updated dependencies [f8dc318]
  - @igrp/framework-next-types@0.1.0-beta.131

## 0.1.0-beta.130

### Patch Changes

- 776aac2: Fix derived-state anti-pattern in app-switcher; bind notification unread count to prop; add unstable_rethrow to error boundaries; add i18n label props to error components; expose commands prop on command search
- Updated dependencies [ac94a9c]
- Updated dependencies [a4ef1fe]
- Updated dependencies [9a0dd9b]
- Updated dependencies [9f9ee3d]
- Updated dependencies [72268fd]
- Updated dependencies [ba86302]
- Updated dependencies [f283926]
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.129
  - @igrp/framework-next-auth@0.1.0-beta.129
  - @igrp/framework-next-types@0.1.0-beta.130

## 0.1.0-beta.129

### Patch Changes

- fe2ed3d: - Update `@types/node` to v25.7.0 across all framework packages
  - Bump `typescript-eslint` and `vitest` to latest versions
- Updated dependencies [fe2ed3d]
  - @igrp/framework-next-auth@0.1.0-beta.128
  - @igrp/framework-next-types@0.1.0-beta.129
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.128

## 0.1.0-beta.128

### Patch Changes

- 420c647: fix(breadcrumbs): fix key collision and missing isMobile effect dep; add formatLabel prop for dynamic segments
- 66a4bc3: feat(breadcrumbs): controlled-first architecture with useSelectedLayoutSegments fallback

  IGRPTemplateBreadcrumbs now accepts `items?: BreadcrumbItem[]` for server-resolved labels (dynamic routes, user names, etc.) and `routeLabels?: Record<string, string>` as a shared config for static routes. When `items` is not provided, auto-derive mode uses `useSelectedLayoutSegments()` instead of `usePathname()` — route-context aware and handles parallel routes and route groups correctly.

  IGRPTemplateHeader gains `breadcrumbs` and `breadcrumbRouteLabels` props that forward to the breadcrumb component. IGRPLayout (framework-next) accepts and threads the same props through HeaderDataProvider to the header, enabling server layouts to inject pre-resolved items at any nesting level.

  `BreadcrumbItem` is now exported from `@igrp/framework-next-ui` for server component type annotations.

  Breaking: `customLabels` prop removed — migrate to `routeLabels` (full-href keys) and `formatLabel` (segment escape hatch).

- Updated dependencies [4e9ecd5]
  - @igrp/framework-next-auth@0.1.0-beta.127
  - @igrp/framework-next-types@0.1.0-beta.128

## 0.1.0-beta.123

### Patch Changes

- Updated dependencies [939446a]
  - @igrp/framework-next-auth@0.1.0-beta.120
  - @igrp/framework-next-types@0.1.0-beta.120

## 0.1.0-beta.122

### Patch Changes

- ef2342d: Add IGRPLayoutErrorBoundary, IGRPHeaderSkeleton, IGRPSidebarSkeleton, IGRPHeaderError, IGRPSidebarError components for streaming layout; export IGRPTemplateSidebar; IGRPRootProviders now accepts sidebar/header ReactNode slot props.

## 0.1.0-beta.121

### Patch Changes

- Fix header logo visibility and add dark-mode logo support in auth form.

  **Header logo (`IGRPTemplateHeader`):** `showIGRPHeaderLogo` and `showIGRPHeaderTitle` were inside a `!showIGRPSidebarTrigger` branch, making them silently ineffective whenever the sidebar trigger was enabled. They are now independent controls — the logo and title render based on their own flags regardless of whether the sidebar trigger is shown.

  **Dark-mode logo (`IGRPAuthForm`):** `IGRPSiteLogo` now accepts an optional `srcDark` field. When provided, the light logo is hidden in dark mode (`dark:hidden`) and the dark logo is shown (`hidden dark:block`), using CSS only — no JavaScript theme detection required, no hydration mismatch.

## 0.1.0-beta.120

### Patch Changes

- Updated dependencies [20a0850]
- Updated dependencies [2137c48]
  - @igrp/framework-next-auth@0.1.0-beta.119
  - @igrp/framework-next-types@0.1.0-beta.119

## 0.1.0-beta.119

### Patch Changes

- Rename provider ID from `oauth2` to `igrp-auth`.

  **Breaking changes:**
  - `AUTH_PROVIDER` now accepts `igrp-auth` or `none` only (`oauth2` is removed)
  - `AUTH_PROVIDER` defaults to `igrp-auth`
  - `OAUTH2_CLIENT_ID`, `OAUTH2_CLIENT_SECRET`, `OAUTH2_ISSUER`, `OAUTH2_SCOPES` env vars renamed to `IGRP_AUTH_CLIENT_ID`, `IGRP_AUTH_CLIENT_SECRET`, `IGRP_AUTH_ISSUER`, `IGRP_AUTH_SCOPES`
  - `OAUTH2_PROVIDER_ID` named export renamed to `IGRP_AUTH_PROVIDER_ID`
  - `AUTH_PROVIDER_IDS.OAUTH2` key renamed to `AUTH_PROVIDER_IDS.IGRP_AUTH`
  - NextAuth callback URL changes from `/api/auth/callback/oauth2` → `/api/auth/callback/igrp-auth`

  **Migration:** Update your `.env` file — replace `AUTH_PROVIDER=oauth2` with `AUTH_PROVIDER=igrp-auth`, and rename all `OAUTH2_*` vars to `IGRP_AUTH_*`. Re-register the redirect URI on your authorization server as `{NEXTAUTH_URL}/api/auth/callback/igrp-auth`.

- Updated dependencies
- Updated dependencies
  - @igrp/framework-next-auth@0.1.0-beta.118
  - @igrp/framework-next-types@0.1.0-beta.118

## 0.1.0-beta.118

### Patch Changes

- 5ec3586: Fix: update auth form to use OAUTH2_PROVIDER_ID after Keycloak provider removal in next-auth.
- Updated dependencies [724398a]
  - @igrp/framework-next-auth@1.0.0-beta.117
  - @igrp/framework-next-types@0.1.0-beta.117

## 0.1.0-beta.117

### Patch Changes

- f594936: refactor(menus): rewrite IGRPTemplateMenus with tree-builder + type-dispatch renderer; fix isActive false-positive, filter INACTIVE items, handle SYSTEM_PAGE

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

- Updated dependencies
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.116
  - @igrp/framework-next-auth@0.1.0-beta.116
  - @igrp/framework-next-types@0.1.0-beta.116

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

- Updated dependencies
  - @igrp/framework-next-types@0.1.0-beta.115
  - @igrp/framework-next-auth@0.1.0-beta.115
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.115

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

- Updated dependencies
  - @igrp/framework-next-types@0.1.0-beta.114
  - @igrp/framework-next-auth@0.1.0-beta.114
  - @igrp/igrp-framework-react-design-system@0.1.0-beta.114
