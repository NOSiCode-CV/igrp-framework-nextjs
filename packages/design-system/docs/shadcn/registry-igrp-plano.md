# Registry `@igrp` — plano de implementação

> **Estado:** documento de brainstorming. Nada disto está autorizado para execução. Quando a equipa decidir avançar, cada fase é executada num branch próprio a partir de `refactor/ds-v3`, com `superpowers:subagent-driven-development` ou `superpowers:executing-plans`. Os passos usam checkboxes (`- [ ]`).

**Objetivo:** distribuir os componentes IGRP como registry shadcn público `@igrp`, sobre primitives `radix-nova` (Radix UI) e `base-nova` (Base UI) do upstream, com um pacote núcleo `@igrp/design-system-core`, sem duplicar contextos no chrome.

**Arquitetura:** o core (npm) guarda o mecanismo i18n, o locale e o catálogo de tokens. O chrome desacopla-se do pacote do DS com uma cópia interna gerada. Os primitives passam a vir do `radix-nova` (fase 3) e do `base-nova` (fase 3B); cada componente IGRP existe nas duas bases, com a mesma API; as correções IGRP passam para os componentes IGRP. Os componentes IGRP são publicados como itens de registry num site público de documentação. O template e as apps adotam o registry com uma migração declarativa e `igrp-migrate registry adopt`.

**Tecnologias:** pnpm workspaces, Babel 7 + React Compiler, TypeScript, Vitest, CLI `shadcn` (versão fixa), Storybook, GitLab CI, Biome (template), ESLint + Prettier (pacotes).

**Desenho:** [registry-igrp-desenho.md](registry-igrp-desenho.md). O plano refere secções como `§N` e decisões como `QN`.

## Restrições globais

- Leia `.claude/shared/hard-rules.md` antes de cada fase.
- Changesets só `patch`; versões `0.2.0-beta.*`.
- **Nenhuma tarefa publica.** `release` e o job de publicação do site/registry precisam de autorização explícita, por tarefa.
- Não edite `dist/`. Não importe internals de pacotes.
- Pacotes: ESLint + Prettier. `templates/demo-v1`: Biome.
- Ordem de dependências (§7.2): `framework-next-auth → framework-next-types → design-system-core → framework-next-ui → framework-next`.
- Strings visíveis: nunca fixas; catálogo com defaults pt-PT (§7.1).
- Regras do `packages/design-system/CLAUDE.md` aplicam-se ao core.
- Itens `@igrp`: kebab-case; dependências entre itens `@igrp/<nome>`; primitives **só** pelo URL do mesmo estilo, `https://ui.shadcn.com/r/styles/<radix-nova|base-nova>/<nome>.json`, nunca `@shadcn/<nome>` nem nome simples.
- Duas bases (Q6, Q27, Q34 revistas em 2026-12-16): cada componente IGRP tem versão `radix-nova` e `base-nova`, com a mesma API pública e um teste de paridade.
- Componentes de terceiros (ReUI, ui-sdk) seguem [reui-importacao.md](reui-importacao.md).
- Ficheiros do upstream instalam-se **sempre pelo CLI `shadcn`** (copiar à mão não compila).
- Versão do registry: CalVer `AAAA.MM.N`. Carimbo `// @igrp/registry: <item>@<versão>`.
- Cada mudança no `demo-v1` sai como migração do `template-migrator`.
- Tudo funciona com preview mode ligado e desligado.
- **Pacote do DS:** publica até ao fim da fase 2; **congela no início da fase 3** (Q32). O `next-ui` e o `next` não podem depender dele a partir daí.

## Foco de revisão

1. **Override i18n da app chega ao chrome** (cópias diferentes). → teste `chrome reads app i18n override`, Tarefa 2.2.
2. **Correção de segurança perdida na troca de primitive** (chart). → teste `chart sanitises id, keys and colours`, Tarefa 3.3.
3. **Ficheiro editado pela app, depois `adopt`/Studio outra vez**: não muda. → teste `adopt never overwrites an existing item`, Tarefa 6.2.
4. **App com `components.json` próprio e estilo diferente** (`radix-luma`): a adoção funde e avisa do estilo. → testes `adopt merges existing components.json` e `status reports primitives outside the app style`, Tarefa 6.2.
5. **As duas bases afastam-se** (props, chaves i18n ou correções diferentes). → teste `radix and base versions have the same public API`, Tarefa 3B.2.
6. **Texto em inglês do upstream visível numa app pt-PT.** → teste `no upstream English accessible names in IGRP components`, Tarefa 3.4.

## Mapa de ficheiros

| Caminho                                                                        | Responsabilidade                                                  | Fase |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- | ---- |
| `packages/design-system-core/`                                                 | i18n (mecanismo), locale, intl, meta colors, catálogo de tokens   | 1    |
| `packages/framework/next-ui/src/internal/ui/` + `scripts/sync-internal-ui.mjs` | Cópia interna gerada (CLI)                                        | 2    |
| `packages/design-system/src/components/ui/radix/`                              | Cópia de desenvolvimento dos primitives `radix-nova`              | 3    |
| `packages/design-system/src/components/ui/base/`                               | Cópia de desenvolvimento dos primitives `base-nova`               | 3B   |
| `packages/design-system/src/components/{horizon,custom}/`                      | Componentes IGRP com as correções                                 | 3    |
| `packages/design-system/registry.json`, `scripts/registry/`                    | Manifesto, carimbos, `symbols.json`, `meta.studio`, smoke install | 4    |
| `packages/design-system-storybook/` + `.gitlab-ci.yml`                         | Site público com `/r`                                             | 5    |
| `packages/framework/template-migrator/src/commands/registry/`                  | `adopt`, `status`                                                 | 6    |

---

## Fase 0 — Decisões e verificações

### Tarefa 0.1: Verificações externas

- [ ] **Passo 1:** Escolha o domínio público do site de documentação e confirme com a infraestrutura. Registe na §6.5.
- [ ] **Passo 2:** Para a D8, verifique se o Biome do template suporta uma regra de classes proibidas (GritQL). Registe.
- [ ] **Passo 3:** Confirme a chave do React Compiler no `next@15.5.x` do template (`experimental.reactCompiler`). Registe na §9.1.
- [ ] **Passo 4:** Commit: `docs(ds): verificações da fase 0 do registry`.

### Tarefa 0.2: Comparação visual dos estilos (descartável)

- [ ] **Passo 1:** Numa pasta de scratch fora do repo, crie uma app Next com os tokens IGRP (`tokens.css`). Para cada um dos 8 estilos `radix-*`, instale com o CLI os primitives usados pelos componentes IGRP e mostre-os lado a lado (botões, inputs, dialog, sidebar, tabela, tabs). Acrescente o `base-nova` ao lado do `radix-nova`.
- [ ] **Passo 2:** Mostre a página à equipa. Registe na Q27 a família escolhida (proposta: `nova`, isto é `radix-nova` + `base-nova`) e confirme que as duas bases ficam visualmente iguais com os tokens IGRP. Apague a app.

---

## Fase 1 — `@igrp/design-system-core`

Critério de saída: `pnpm build:framework` verde; apps sem mudanças; o DS ainda publica com a mesma API.

### Tarefa 1.1: Criar o pacote

**Ficheiros:** criar `packages/design-system-core/{package.json,tsconfig*.json,eslint.config.js,vitest.config.ts,CLAUDE.md,src/index.ts,src/__tests__/client-boundaries.test.ts}`; modificar `package.json` (raiz: `build:ds-core` e `build:framework`), `.claude/shared/{dependency-order.md,commands.md}`.
**Produz:** `@igrp/design-system-core@0.2.0-beta.0`, `"type": "module"`, exports `.` e `./package.json`, scripts iguais aos do DS.

- [ ] **Passo 1:** Teste `"root barrel has no use client"`.
- [ ] **Passo 2:** Corra `pnpm --filter @igrp/design-system-core test`. Esperado: FAIL.
- [ ] **Passo 3:** Crie o pacote copiando o padrão do DS.
- [ ] **Passo 4:** Build e testes. Esperado: PASS.
- [ ] **Passo 5:** `build:framework` = auth → next-types → ds-core → ds → next-ui → next → i18n-tools.
- [ ] **Passo 6:** Changeset `patch`. Commit: `feat(ds-core): criar pacote`.

### Tarefa 1.2: Mecanismo i18n e locale

**Produz:** `interface IGRPI18nStrings {}` (aumentável); `IGRPI18nStringsOverride`; `IGRPI18nLocaleDefaults<T> = { pt: T; en: T; fr: T }`; `igrpDefineI18nDefaults<K extends keyof IGRPI18nStrings>(ns: K, defaults: IGRPI18nLocaleDefaults<IGRPI18nStrings[K]>): void`; `igrpGetI18nDefaults(locale): IGRPI18nStrings` (fallback `pt` por chave); `IGRPI18nProvider`, `useIGRPi18n`, `useIGRPLocale`, `useIGRPTimeZone`, `igrpFormatMessage`, `igrpMergeI18nStrings`, `igrpDateFnsLocale`, `igrpNumberFormat`, `igrpDateTimeFormat`, `IGRP_META_THEME_COLORS`, `IGRP_DEFAULT_LOCALE` — mesmas assinaturas que hoje.

- [ ] **Passo 0:** Testes de pipeline do DS adaptados: `build-pipeline` (`inspected > 0`), `server-safe-entries` (`dist/lib/intl.js`, `dist/lib/meta-theme-colors.js`), `client-boundaries` (folhas com hooks têm `"use client"`).
- [ ] **Passo 1:** Testes `"defaults registered before render are visible"`, `"override wins over defaults per key"`, `"missing locale key falls back to pt"`, `"augmentation types the namespace"`.
- [ ] **Passo 2:** FAIL.
- [ ] **Passo 3:** Mova `context.tsx`, `merge.ts`, `date-fns-locale.ts`, `lib/intl.ts`, `lib/meta-theme-colors.ts` do DS para o core. Escreva `define.ts`.
- [ ] **Passo 4:** No DS, `strings.ts` aumenta a interface do core com os 116 grupos e regista os defaults (`register.ts`). `src/i18n/index.ts` reexporta do core os mesmos nomes.
- [ ] **Passo 5:** `pnpm build:framework` e testes do core e do DS (incluindo paridade). Esperado: PASS.
- [ ] **Passo 6:** Changesets `patch`. Commit: `feat(ds-core): mecanismo i18n e locale`.

### Tarefa 1.3: Catálogo único de tokens (Q5)

**Ficheiros:** mover `packages/framework/next-ui/src/branding/catalog.ts` (o catálogo `IGRP_BRANDING_CORE_TOKENS` e os seus tipos) para `packages/design-system-core/src/tokens/catalog.ts`; o `next-ui` reexporta-o com os mesmos nomes.

- [ ] **Passo 1:** Teste no core `"catalog matches tokens.css"`: cada nome do catálogo existe em `packages/design-system/src/tokens.css`, em light e dark; asserta `names.length > 0`.
- [ ] **Passo 2:** Mova o catálogo; mantenha os testes de branding do `next-ui` verdes.
- [ ] **Passo 3:** Build, testes do core e do `next-ui`. Esperado: PASS.
- [ ] **Passo 4:** Changesets `patch`. Commit: `refactor(ds-core): catálogo único de tokens`.

### Tarefa 1.4: `framework-next` e `next-ui` leem o core

- [ ] **Passo 1:** Teste `"framework provider and DS components share one context"` (override `dataTable.notFound` chega a um `IGRPDataTable`). Esperado: PASS antes da troca.
- [ ] **Passo 2:** Troque os imports i18n/locale/meta colors para o core nos 2 pacotes.
- [ ] **Passo 3:** `pnpm build:framework`, testes dos pacotes, `pnpm test:e2e`. Esperado: PASS.
- [ ] **Passo 4:** Changesets `patch`. Commit: `refactor(framework): ler i18n e locale do core`.

---

## Fase 2 — Chrome desacoplado (Q33)

Critério de saída: `next-ui` e `next` sem o pacote do DS; e2e verde; o chrome volta a poder fazer release.

### Tarefa 2.1: Cópia interna gerada

**Ficheiros:** `packages/framework/next-ui/scripts/sync-internal-ui.mjs`, `internal-ui.lock.json`, `src/internal/ui/**` (gerado), `src/__tests__/internal-ui-sync.test.ts`.
**Produz:** `INTERNAL_UI_ITEMS` = os componentes que o chrome usa (sidebar, command, dialog, dropdown-menu, breadcrumb, collapsible, alert, badge, button, input, separator, tooltip, icon, image, toaster, user-avatar) + dependências. Nesta fase, a fonte é o DS atual. O script reescreve os imports para relativos `.js`. O lock guarda `{ item, sourceHash, outputHash }`.

- [ ] **Passo 1:** Teste `"internal copy matches its source"` (`--check`, `checked > 0`). FAIL.
- [ ] **Passo 2:** Implemente e gere. `src/index.ts` não exporta `internal/`.
- [ ] **Passo 3:** PASS. Commit: `feat(next-ui): cópia interna gerada`.

### Tarefa 2.2: `next-ui` sem o pacote do DS

**Produz:** `useIGRPSidebar()` no `next-ui` (novo, ligado à cópia interna).

- [ ] **Passo 1:** Testes `"chrome reads app i18n override"` (Foco 1), `"chrome only uses catalog tokens"`, `"no import from the design-system package"`.
- [ ] **Passo 2:** FAIL no terceiro.
- [ ] **Passo 3:** Troque os imports para `./internal/ui/...`; `src/tokens.css` sem o `@import` do DS; remova a dependência.
- [ ] **Passo 4:** Build, testes, e2e com preview ligado e desligado. PASS.
- [ ] **Passo 5:** Changeset `patch`. Commit: `refactor(next-ui): chrome sem o pacote do DS`.

### Tarefa 2.3: `IGRPLocaleMenu` e `framework-next` sem o DS

**Produz:** `IGRPLocaleMenu({ locales: { value: string; label: string }[]; value: string; onSelect(value: string): void; className?: string })` no `next-ui`. `IGRPLocaleSwitcher` mantém caminho e assinatura.

- [ ] **Passo 1:** Teste `"IGRPLocaleSwitcher keeps its import path and switches locale"`. PASS antes.
- [ ] **Passo 2:** Mova a parte visual; remova o DS do `framework-next`.
- [ ] **Passo 3:** Build, testes, e2e. PASS. `build:ds` sai de `build:framework` (o DS continua a compilar à parte).
- [ ] **Passo 4:** Changesets `patch`. Commit: `refactor(next): locale switcher via IGRPLocaleMenu`.

---

## Fase 3 — IGRP sobre o upstream (Q8, Q21–Q24, Q28, Q30, Q31)

Início: o pacote do DS congela (`"private": true`, sem `release`; README aponta para o registry e para o branch de suporte). Critério de saída: nenhuma correção da tabela §3.3 perdida; Storybook e testes verdes; o chrome atualizado por MR.

### Tarefa 3.1: Cópia de desenvolvimento `radix-nova`

**Ficheiros:** `packages/design-system/components.json` (só para o CLI, `style: "radix-nova"`, alias `ui` → `src/components/ui/radix`), `src/components/ui/radix/**` (instalado), `scripts/check-shadcn-drift.mjs` (URL `radix-nova`), `shadcn-upstream.lock.json`.

- [ ] **Passo 1:** Instale com o CLI os 54 primitives `radix-nova` em `src/components/ui/radix/`. **Não** apague ainda `src/components/primitives/`.
- [ ] **Passo 2:** Aponte o drift checker para `radix-nova`; re-baseline.
- [ ] **Passo 3:** `pnpm drift:shadcn`. Esperado: tudo `in-sync`.
- [ ] **Passo 4:** Commit: `chore(ds): cópia de desenvolvimento radix-nova`.

### Tarefa 3.2: Trocar primitive a primitive

Para **cada** primitive, nesta ordem: os 4 iguais ao upstream primeiro, depois os que só mudam visual, por fim os da tabela §3.3.

- [ ] **Passo 1:** Escreva o teste que fixa cada correção da §3.3 desse primitive, no componente IGRP que o usa (por exemplo `tabs: vertical arrow keys`, `progress: exposes aria-valuenow`, `sidebar skeleton: same width on server and client`, `carousel: removes reInit listener`, `command: only the active row is highlighted` (passa só com `shadcn/tailwind.css` importado no CSS do Storybook e dos testes; ver nota da §3.3), `calendar: pt-PT month names on server and client`).
- [ ] **Passo 2:** Corra contra o primitive IGRP. Esperado: PASS.
- [ ] **Passo 3:** Troque os imports do componente IGRP para `components/ui/radix/<nome>` e leve a correção para o componente IGRP.
- [ ] **Passo 4:** Esperado: PASS. Storybook build verde.
- [ ] **Passo 5:** Apague `src/components/primitives/<nome>.tsx`. Commit: `refactor(ds): <nome> sobre radix-nova`.

### Tarefa 3.3: Chart (segurança)

**Produz:** `@igrp/chart` com `igrpChartColorVar(key: string): string` e limpeza de `id`, chaves e cores antes de chegar ao `ChartContainer` do upstream; `valueFormatter` com o locale do core.

- [ ] **Passo 1:** Teste `"chart sanitises id, keys and colours"` (Foco 2): `id="x]{}</style><script>"`, chave `"a;b"`, cor `"red;}</style>"` → o `<style>` gerado não contém `<`, `>`, `;` fora da declaração, `{` ou `}` injetados.
- [ ] **Passo 2:** FAIL com o upstream direto.
- [ ] **Passo 3:** Implemente a limpeza no componente IGRP. Os 6 charts Horizon usam-no.
- [ ] **Passo 4:** PASS. Commit: `fix(ds): limpeza do chart no componente IGRP`.

### Tarefa 3.4: Textos e sidebar IGRP (Q23, Q31)

**Produz:** componente IGRP de sidebar que neutraliza os textos do primitive; o mesmo para dialog, sheet, command, breadcrumb, pagination, spinner, carousel. Lista documentada em `docs/shadcn/upstream-strings.md` dos textos que não dá para neutralizar.

- [ ] **Passo 1:** Teste `"no upstream English accessible names in IGRP components"` (Foco 5): render de cada componente IGRP; nenhum `aria-label` ou texto sr-only igual aos textos fixos do upstream ("Close", "More", "Previous", "Next", "Toggle Sidebar", "Loading", "Command Palette"), exceto os da lista.
- [ ] **Passo 2:** FAIL.
- [ ] **Passo 3:** Neutralize nos componentes IGRP (por exemplo `showCloseButton={false}` + botão próprio).
- [ ] **Passo 4:** PASS. Commit: `fix(ds): textos do upstream neutralizados`.

### Tarefa 3.5: Inputs sobre `Field` (Q24)

- [ ] **Passo 1:** Para cada um dos 16 inputs (11 diretos + 5 via `IGRPFormField`, §3.3), teste de não-regressão: erro visível com ícone, `aria-invalid`, `aria-describedby` só com partes presentes.
- [ ] **Passo 2:** Reescreva sobre `Field` (`FieldError`, `data-invalid`), mantendo as props públicas `IGRP*`.
- [ ] **Passo 3:** Mova o primitive `form` atual para `src/components/legacy/form-legacy.tsx` (para o item `@igrp/form-legacy`, Q26). Apague `primitives/form.tsx`.
- [ ] **Passo 4:** Testes e Storybook. Commit por input: `refactor(ds): <input> sobre Field`.

### Tarefa 3.6: Cropper próprio e stepper IGRP (Q24, Q30)

- [ ] **Passo 1:** Testes do `IGRPImageCropper` com as props públicas de hoje, mais teclado (setas movem, `+`/`-` fazem zoom) e toque (pointer events).
- [ ] **Passo 2:** Implemente o cropper sem `@origin-space/image-cropper`; remova a dependência e o seu caso em `client-boundaries`.
- [ ] **Passo 3:** Mova `stepper` para `components/custom/stepper.tsx`.
- [ ] **Passo 4:** Testes e Storybook. Commit: `feat(ds): cropper próprio e stepper IGRP`.

### Tarefa 3.7: Corrigir `accordion` e atualizar o chrome

- [ ] **Passo 1:** O componente IGRP de accordion passa a ter `iconName`, `showIcon`, `iconPlacement`, `headerAction` (antes no primitive). Corrija a classe `"pb-4 [&_a]:underline"`.
- [ ] **Passo 2:** O `sync:internal-ui` do chrome passa a ler a fonte nova e a instalar os primitives pelo CLI.
- [ ] **Passo 3:** Corra o sync; reveja o diff do chrome; e2e com preview ligado e desligado.
- [ ] **Passo 4:** Changeset `patch` no `next-ui`. Commit: `refactor(next-ui): chrome sobre componentes IGRP e radix-nova`. A cópia interna do chrome fica só em `radix-nova`.

---

## Fase 3B — Base UI (Q6, Q34)

Critério de saída: cada componente IGRP tem versão `base-nova`; teste de paridade verde em todos; Storybook das duas bases verde; nenhuma correção da tabela §3.3 perdida na versão Base UI.

### Tarefa 3B.1: Cópia de desenvolvimento `base-nova`

**Ficheiros:** `packages/design-system/components.base.json` (só para o CLI, `style: "base-nova"`, alias `ui` → `src/components/ui/base`), `src/components/ui/base/**` (instalado), `scripts/check-shadcn-drift.mjs` (URLs `radix-nova` e `base-nova`), `shadcn-upstream.lock.json` (uma entrada por estilo).

- [ ] **Passo 1:** Instale com o CLI os primitives `base-nova` em `src/components/ui/base/`.
- [ ] **Passo 2:** Aponte o drift checker também para `base-nova`; re-baseline.
- [ ] **Passo 3:** `pnpm drift:shadcn`. Esperado: tudo `in-sync` nos dois estilos.
- [ ] **Passo 4:** Commit: `chore(ds): cópia de desenvolvimento base-nova`.

### Tarefa 3B.2: Versão Base UI de cada componente IGRP

Para **cada** componente IGRP, pela mesma ordem da Tarefa 3.2:

- [ ] **Passo 1:** Teste de paridade `"radix and base versions have the same public API"` (Foco 6): mesmos exports, mesmas props públicas (pela API `typescript`), mesmas chaves i18n. Asserta que comparou mais de 0 props.
- [ ] **Passo 2:** Corra os testes de correção da Tarefa 3.2 contra a versão Base UI. Esperado: FAIL (ainda não existe).
- [ ] **Passo 3:** Crie a versão em `components/{horizon,custom}/base/<nome>` sobre `components/ui/base/*`. A API IGRP nunca expõe `render` nem `asChild`.
- [ ] **Passo 4:** Esperado: PASS. Storybook com seletor de base (Radix / Base UI) verde.
- [ ] **Passo 5:** Commit: `feat(ds): <nome> sobre base-nova`.

### Tarefa 3B.3: Componentes de terceiros

- [ ] Para cada componente ReUI (ou ui-sdk) aprovado, siga [reui-importacao.md](reui-importacao.md): versão `radix-nova` e `base-nova`, textos no catálogo, tokens, carimbo `reui:`, `NOTICE` MIT. Commit por componente: `feat(ds): <nome> a partir do ReUI`.

---

## Fase 4 — Fonte do registry

Critério de saída: `shadcn build` gera todos os itens; app de teste com `@igrp/all` compila.

### Tarefa 4.1: Imports por alias e itens

**Produz:** `discoverItems(root): Promise<IGRPRegistryItemSource[]>` (`{ name, layer: "horizon" | "custom" | "hooks" | "lib" | "legacy", files, entry }`); imports entre itens `@/registry/igrp/<camada>/<nome>`; primitives `@/components/ui/<nome>` (o build resolve `ui/radix` ou `ui/base` conforme o estilo do item).

- [ ] **Passo 1:** Teste `"no relative import crosses an item boundary"` (`checked > 0`). FAIL.
- [ ] **Passo 2:** Codemod de uma vez (`rewrite-imports.mjs`, API `typescript`); alias em `tsconfig`, Vitest e Storybook.
- [ ] **Passo 3:** Testes, typecheck, Storybook build. PASS. Commit.

### Tarefa 4.2: Strings por item

- [ ] Testes `"every i18n group has exactly one owning item"` e `"pt en fr have the same keys"`; gere os `<nome>.strings.ts`; apague os catálogos globais; `lint:i18n:framework` verde. Commit.

### Tarefa 4.3: Manifesto, carimbos, `symbols.json`, `meta.studio`

**Produz:** itens com `type`/`target` da §6.2, um por estilo (`r/radix-nova/<nome>.json`, `r/base-nova/<nome>.json`); primitives em `registryDependencies` pelo URL do mesmo estilo; `stampItem(item, version)`; `dist/registry/symbols.json` (`Record<string, { item; path } | { primitive; path } | { package }>`; `ColumnDef`/`Row`/`Column` → `@tanstack/react-table`; `cn` → `cn`); `meta.studio = { schemaVersion: 1, category, symbols, props }` (API `typescript`); `docs` de sidebar, toaster e form-legacy.

- [ ] Testes: `"every source item has a manifest entry"`, `"primitives only via the URL of the item style"`, `"every item exists in radix-nova and base-nova"`, `"every npm import is declared"`, `"stamp is idempotent"`, `"every export of src/index.ts is mapped"`, `"IGRPInputText exposes its props schema"`. FAIL → implementar → PASS. Commit.

### Tarefa 4.4: `@igrp/base`, agregados e `form-legacy`

**Produz:** `@igrp/base`, uma versão por estilo (`config.style: "radix-nova"` ou `"base-nova"`, CSS base do estilo com `@import "shadcn/tailwind.css"`, tokens IGRP sem as variantes `data-open`/`data-closed` duplicadas, `cn`, `shadcn` (dev), core, `docs`); agregados `@igrp/all`, `horizon`, `forms`, `data-table`, `charts`, `screen-list`, `screen-form`; `@igrp/form-legacy` (deprecated).

- [ ] Testes `"base defines every catalog token in light and dark"` e `"base imports shadcn/tailwind.css and data-selected compiles to [data-selected=true]"` (compila `data-selected:bg-muted` com o CSS do `@igrp/base` e confirma o seletor `:where([data-selected="true"])`). FAIL → implementar → PASS. Commit.

### Tarefa 4.5: Smoke install

- [ ] Script `smoke-install.mjs`: app Next temporária, serve `dist/registry` localmente, `shadcn add @igrp/base @igrp/all`, `next build`. Job `registry_smoke` em `.gitlab-ci.yml` e `scripts/ci-local.mjs`. Esperado: build com código 0; ficheiros IGRP carimbados. Commit.

---

## Fase 5 — Site público e versões

Critério de saída: `shadcn view @igrp/<item>` funciona sem credenciais.

### Tarefa 5.1: Site com registry

- [ ] **Passo 1:** O build do Storybook inclui `dist/registry` em `/r/`, mais `LICENSE` (MIT).
- [ ] **Passo 2:** `nextRegistryVersion(existingTags, today)` (CalVer; testes `"first release of the month is .0"`, `"increments N within the month"`, `"resets N in a new month"`, `"ignores non-registry tags"`).
- [ ] **Passo 3:** Publicação em `v/<versão>/` (imutável) e `latest/`; changelog por item com `BREAKING`.
- [ ] **Passo 4:** Job manual `publish_ds_site`. **Não corra sem autorização.** Commit.

### Tarefa 5.2: Drift semanal

- [ ] Job agendado semanal: `pnpm drift:shadcn`; se o `radix-nova` ou o `base-nova` mudou, abre um MR que atualiza `src/components/ui/radix/` ou `src/components/ui/base/`, com testes de paridade e Storybook das duas bases. Commit.

### Tarefa 5.3: Primeira publicação (com autorização)

- [ ] Peça autorização; corra o job; `shadcn view @igrp/input-text` numa pasta de scratch. Esperado: `meta.igrpVersion` igual à versão. Registe na §6.4.

---

## Fase 6 — Template `demo-v1`

Critério de saída: `check:drift` e e2e verdes; zip sem o pacote do DS.

### Tarefa 6.1: Migração declarativa

- [ ] Migração `ds-registry-config`: `components.json` (`radix-nova` por defeito, `base-nova` aceite; `@igrp` com `{style}` no URL), `next.config.ts` (React Compiler, sem o DS em `optimizePackageImports`, alias lucide da app), `globals.css` (sem `@source` do DS), `deps.bump` (core, `cn`, `babel-plugin-react-compiler`, `shadcn`). Testes `"applies cleanly"` e `"is idempotent"`; `sync:template-lock`; `check:drift`. Changeset `patch`. Commit.

### Tarefa 6.2: `registry adopt` e `registry status`

**Produz:** `igrp-migrate registry adopt [--items] [--dry-run] [--registry-dir]` (funde o `components.json`; calcula itens pelo `symbols.json`; `shadcn add` sem `--overwrite`; codemod `rewriteDsImports`; remove o pacote do DS quando já não há imports); `igrp-migrate registry status [--json]` (`readStamps`; desatualizados; `BREAKING`; editados; primitives de outro estilo; React Compiler; uso de `form-legacy`).

- [ ] Testes: `"adopt merges existing components.json"` (Foco 4), `"adopt never overwrites an existing item"` (Foco 3), `"codemod maps third-party re-exports"`, `"adopt fails fast when the registry is unreachable"`, `"status reports primitives outside the app style"` (Foco 4), `"adopt keeps the app style radix-nova or base-nova"`, `"status flags missing react compiler"`, `"status lists form-legacy usages"`. FAIL → implementar → PASS. Changeset `patch`. Commit.

### Tarefa 6.3: Adotar no `demo-v1`

- [ ] `adopt`; `lint:i18n` com `components/igrp`; regra Biome (D8); `.agents/rules/ui.md` atualizado; `build:demo`, `lint:i18n`, e2e (preview ligado e desligado), `check:drift`, `release:demo` (só zip). Commit.

### Tarefa 6.4: Documentação e skill

- [ ] Atualize `CLAUDE.md` (raiz), `.claude/shared/*`, `packages/design-system/CLAUDE.md`, a skill `plugins/igrp/skills/design-system/`, `scripts/README.md`, e o template de MR ("aplicar também ao registry / ao branch de suporte?", "veio de que app"). Passe por `/unslop`. `pnpm skills:sync:check`. Commit.

---

## Fase 7 — App piloto e Studio

### Tarefa 7.1: `igrp-application-center`

- [ ] `igrp-migrate apply`, `registry adopt --dry-run` (cerca de 150 símbolos mapeados, nenhum sem destino), `registry adopt`; `components.json` mantém o resto e ganha `@igrp`; build, testes e teste manual dos fluxos com `Form*` (via `form-legacy`) e `IGRPDataTable`; `registry status`. Commit no repo da app.

### Tarefa 7.2: Studio (§16)

- [ ] Entregue à equipa do Studio a §16, o URL do `symbols.json` e um item com `meta.studio`. Critério acordado: o Studio gera `screen-list` e `screen-form` numa app em registry e `next build` passa.

---

## Fora deste plano

- Chrome em blocos (§12).
- Releases e publicação do site (cada um com autorização explícita).
- Passar o `igrp-application-center` de `Form*` para `Field` e remover `@igrp/form-legacy`.
- Cópia interna do chrome em `base-nova` (fica em `radix-nova`).
- Avaliação do ui-sdk (https://ui-sdk.dev/) como fonte de componentes.
- Reportar ao upstream a injeção de CSS do chart (Q25).
