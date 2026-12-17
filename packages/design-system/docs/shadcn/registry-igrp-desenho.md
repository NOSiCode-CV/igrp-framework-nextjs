# Registry `@igrp` — desenho da migração do design system

Estado: **aprovado em 2026-11-24**, revisto no mesmo dia numa sessão de perguntas (Q1–Q33, secção 13). **Revisto em 2026-12-16:** Q6 e Q27 passam a duas bases, Radix UI e Base UI (Q34). Este documento só tem desenho, sem implementação.
Âmbito: `packages/design-system` (`@igrp/igrp-framework-react-design-system`).
Base técnica: [referencia.md](referencia.md) (leitura completa da doc shadcn/ui). Plano: [registry-igrp-plano.md](registry-igrp-plano.md).

---

## 1. Intenção

Hoje o design system é um pacote npm, publicado em beta no Sonatype. A migração tem 3 objetivos, definidos pela equipa:

1. **Cada app pode alterar os componentes.** Um componente instalado passa a ser código da app.
2. **Acabam as versões beta do design system.** Os componentes deixam de sair por `pnpm publish`.
3. **Seguir o modelo shadcn.** Um componente instalado pertence à app. A equipa IGRP controla o que entra no registry `@igrp`.

## 2. Objetivos, não-objetivos e anti-objetivos

**Objetivos**

- Um registry `@igrp` público, compatível com o CLI `shadcn` (`shadcn add @igrp/<item>`).
- O `@igrp` tem **só componentes IGRP** (Horizon e Custom). Os **primitives vêm do shadcn**, dos estilos `radix-nova` (Radix UI) e `base-nova` (Base UI) (secção 5.3).
- Cada componente IGRP existe nas duas bases, com a mesma API pública (Q6, Q34).
- Um pacote pequeno, `@igrp/design-system-core`, com o que tem de existir uma só vez por app.
- `framework-next-ui` e `framework-next` sem contextos duplicados e sem dependência do pacote do design system.
- Um caminho de migração para o `demo-v1` e para as apps existentes.

**Não-objetivos**

- Mover o chrome (`framework-next-ui`) para o registry. É a fase futura da secção 12.
- Mover `framework-next`, `-auth`, `-types` ou `-i18n` para o registry.
- Abandonar o Radix. As duas bases coexistem (Q6).
- Suportar outros estilos além de `radix-nova` e `base-nova` (Q27).
- Entrar no Registry Directory do shadcn (Q14).
- Reportar agora ao upstream a injeção de CSS do chart (Q25).

**Anti-objetivos (a migração falha se acontecer isto, mesmo que tudo funcione)**

- **Contextos duplicados**: um provider da app não chega a um componente do chrome, ou o inverso.
- **Perder uma correção de segurança ou de acessibilidade** ao trocar um primitive IGRP pelo do upstream.
- Textos em inglês visíveis ou lidos por leitores de ecrã numa app pt-PT.
- Uma app fica sem saber que versão de cada componente tem, nem como atualizar.
- As regras de qualidade de hoje desaparecem em silêncio: i18n, política de tokens, React Compiler, testes.

## 3. Estado atual (factos medidos)

Medido de novo em 2026-11-24 sobre `refactor/ds-v3` atualizado (`d14901e3`, depois das ondas 1 a 3 do levantamento e do canvas «Identidades v3»).

| Item                           | Valor                                                                                                                                                                                                                                                |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Componentes                    | 56 primitives (53 vindos do shadcn + `form`, `cropper` e `stepper`, que não existem no `radix-nova`), 68 entradas Horizon, 4 Custom                                                                                                                  |
| Exports em `src/index.ts`      | 213 linhas `export`, explícitos                                                                                                                                                                                                                      |
| Ficheiros com `createContext`  | 12: `i18n/context.tsx`, `horizon/form/form-context.tsx`, `horizon/form-dialog.tsx`, `horizon/menu-navigation.tsx`, `horizon/multi-step-form/context.tsx`, `horizon/tooltip.tsx`, `primitives/{carousel,chart,form,sidebar,stepper,toggle-group}.tsx` |
| `framework-next-ui` usa o DS   | 36 ficheiros, 74 símbolos (`Sidebar*`, `Command*`, `Dialog*`, `DropdownMenu*`, `IGRPButton`, `IGRPIcon`, `IGRPToaster`, `useIGRPToast`, `useIGRPLocale`, ...)                                                                                        |
| `framework-next` usa o DS      | 6 ficheiros, 17 símbolos: o sistema i18n e o locale switcher                                                                                                                                                                                         |
| `demo-v1` usa o DS             | 5 ficheiros, 4 símbolos (`cn`, `IGRPButton`, `IGRPIcon`, `IGRP_META_THEME_COLORS`)                                                                                                                                                                   |
| Catálogo i18n                  | `src/i18n/strings.ts` (1366 linhas), 140 grupos                                                                                                                                                                                                      |
| Variantes em `tokens.css`      | `data-checked`, `data-unchecked`, `data-vertical`, `data-horizontal`, `data-active`, `data-open`, `data-closed`. As 7 duplicam variantes do `shadcn/tailwind.css`. Não há `data-selected`                                                            |
| Catálogo de tokens de branding | `framework-next-ui/src/branding/catalog.ts` (`IGRP_BRANDING_CORE_TOKENS`), aplicado em runtime por `<style data-igrp-branding>`                                                                                                                      |
| React Compiler                 | Corre no build do DS. O `demo-v1` não ativa `reactCompiler`                                                                                                                                                                                          |
| `demo-v1/next.config.ts`       | O alias `lucide-react/dynamicIconImports` resolve o caminho do pacote DS em `node_modules`                                                                                                                                                           |
| Sonatype `igrp`                | Instalação pelo `.npmrc` configurado (`@igrp:registry`), como hoje                                                                                                                                                                                   |
| Bug conhecido                  | `primitives/accordion.tsx:80`: `"pb-4[&_a]:underline"` sem espaço; nem `pb-4` nem `underline` se aplicam                                                                                                                                             |

### 3.1 Inventário do `igrp-application-center` (`refactor/app-center-v3`)

| Item                        | Valor                                                                         |
| --------------------------- | ----------------------------------------------------------------------------- |
| Ficheiros que importam o DS | 170 de 534; 150 símbolos + `cn` de `/cn`; pacote `0.2.0-beta.15`              |
| Mais usados                 | `IGRPIcon` ×103, `Button` ×68, `cn` ×51, `useIGRPToast` ×44, `IGRPButton` ×39 |
| Sidebar do DS               | Nenhum uso                                                                    |
| `Form*` antigo              | 12 a 14 ficheiros                                                             |
| Tipos de terceiros via DS   | `Column`, `ColumnDef`, `Row` (TanStack Table)                                 |
| `components.json`           | Já existe, `style: "radix-luma"`, `shadcn@4.23.0`                             |

### 3.2 Inventário do sidebar no `igrp-template-demo` (`main`)

- 5 de 70 ficheiros importam o DS (6 símbolos). Nenhum import de `Sidebar*`.
- O sidebar é configurado **só por dados** (`layoutData.getSidebarData()`, `getHeaderData().showIGRPSidebarTrigger`).
- Conclusão: o contrato a proteger é o `layoutData`, não o primitive.

### 3.3 Primitives IGRP vs. upstream `radix-nova` (medido de novo em 2026-11-24, sobre `d14901e3`)

- **Comparação com o `radix-nova`** (normalizado: sem imports, comentários e `"use client"`; `IconPlaceholder` convertido; prettier; classes e exports ordenados):

| Resultado                                               | N.º | Primitives                                                                                                                                                                                                                                                             |
| ------------------------------------------------------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Iguais                                                  | 9   | aspect-ratio, avatar, collapsible, kbd, label, separator, skeleton, sonner, table                                                                                                                                                                                      |
| Só strings diferentes (sobretudo classes e tokens IGRP) | 25  | alert-dialog, alert, button-group, button, card, context-menu, drawer, dropdown-menu, empty, hover-card, input-otp, item, menubar, native-select, navigation-menu, popover, radio-group, resizable, scroll-area, select, slider, switch, toggle-group, toggle, tooltip |
| Lógica diferente                                        | 19  | accordion, badge, breadcrumb, calendar, carousel, chart, checkbox, command, dialog, field, input-group, input, pagination, progress, sheet, sidebar, spinner, tabs, textarea                                                                                           |
| Sem upstream                                            | 3   | form, cropper, stepper                                                                                                                                                                                                                                                 |

A medição anterior (contra o `new-york-v4`) dava 4 iguais. A diferença vem do estilo de referência e das alterações dos últimos commits.

- **Primitives com i18n dentro:** `useIGRPi18n` em breadcrumb, carousel, command, dialog, pagination, sheet, sidebar, spinner e stepper; `useIGRPLocale` em calendar e chart.
- **8 estilos Radix** existem (`radix-nova`, `-vega`, `-luma`, `-sera`, `-rhea`, `-mira`, `-lyra`, `-maia`). **A API é igual nos 8**: exports, props, variantes `cva` e `data-slot`. Só mudam classes e ícones.
- **O que parte a compilação** ao trocar pelo upstream:

| Primitive            | Porquê                                                                                                                                           | Usado por                                                                                                                                                                                                                                                                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `form`               | Não existe nos estilos Radix (o upstream trocou-o por `Field`). APIs IGRP: `FormMessage message`, `useFormField().formDescribedBy`/`formInvalid` | 13 ficheiros Horizon importam-no (`form/form-field.tsx`, `form/index.tsx` e 11 inputs: `address-field`, `currency`, `date-field`, `date-picker/{input-single,multiple,range,single}`, `identifier-field`, `search`, `select`, `text`). Mais 5 inputs indiretos via `IGRPFormField` (`checkbox`, `color`, `combobox`, `multi-select`, `switch`): **16 inputs** no total. 3 testes |
| `accordion`          | Props IGRP no trigger: `iconName`, `showIcon`, `iconPlacement`, `headerAction`                                                                   | `horizon/accordion.tsx:104-109`, `horizon/form/form-list.tsx:358-361`                                                                                                                                                                                                                                                                                                            |
| `chart`              | `chartColorVar` e `valueFormatter`                                                                                                               | 6 charts Horizon (`area`, `bars/horizontal`, `bars/vertical`, `line`, `pie`, `radar`)                                                                                                                                                                                                                                                                                            |
| `cropper`, `stepper` | Não existem no shadcn                                                                                                                            | `image-cropper`, `multi-step-form`, `process/stepper`                                                                                                                                                                                                                                                                                                                            |

- **Correções IGRP que o upstream não tem** (nos 8 estilos):

| Ficheiro                                                                   | Correção IGRP                                                          | Upstream                                                                                                                                                 |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `chart.tsx:59, 82–83, 104–105`                                             | Limpa `id`, chaves e cores antes do `<style>`                          | **Injeção de CSS/HTML**: `id` só perde `:` (linha 59), chave e cor entram sem limpeza (linha 104). Confirmado no `radix-nova` de hoje (`recharts@3.8.0`) |
| `form.tsx:69–72, 88, 139–148, 161–179`, `field.tsx:163, 205`               | `aria-describedby` só com partes presentes; ícone no erro (WCAG 1.4.1) | Referência pendente; erro só por cor                                                                                                                     |
| `sidebar.tsx:556–560`                                                      | Largura do skeleton por `useId`                                        | `Math.random()` → hydration mismatch                                                                                                                     |
| `carousel.tsx:62–81`                                                       | Remove os listeners `reInit` e `select`                                | Fuga do listener `reInit`                                                                                                                                |
| `tabs.tsx:9, 13–14`                                                        | Passa `orientation` ao Radix                                           | Setas do teclado erradas em tabs verticais                                                                                                               |
| `progress.tsx:8, 13`                                                       | Passa `value`                                                          | Barra anunciada como indeterminada                                                                                                                       |
| `command.tsx:125–130, 146`                                                 | `data-[selected=true]:`                                                | **Não é bug do upstream** (verificado, ver nota abaixo). Só falha sem `shadcn/tailwind.css`                                                              |
| `calendar.tsx:40–46`                                                       | Locale BCP-47 fixo                                                     | Meses em inglês; render diferente servidor/cliente                                                                                                       |
| `input.tsx:16–17`, `textarea.tsx:12–13`                                    | Contraste em `aria-disabled` e autofill                                | —                                                                                                                                                        |
| `input-group.tsx:47–73`                                                    | O addon respeita o `onClick` e não rouba o foco                        | Foca sempre o input                                                                                                                                      |
| spinner, pagination, breadcrumb, dialog, sheet, sidebar, command, carousel | Textos acessíveis traduzidos                                           | Inglês fixo ("Loading", "Close", "More", "Toggle Sidebar", ...)                                                                                          |

- **Nota sobre o `data-selected` do `command` (verificado em 2026-11-24, Tailwind 4.3.4, cmdk 1.1.1, shadcn 4.23.0):**
  - O cmdk escreve `data-selected="false"` nas linhas não selecionadas (`"data-selected": !!selected`).
  - Sem `shadcn/tailwind.css`, a variante `data-selected:` compila para `[data-selected]` (só presença): **todas as linhas ficam realçadas**. É o caso do DS atual, porque o `tokens.css` não define essa variante. Por isso o comentário IGRP estava certo no seu contexto.
  - Com `shadcn/tailwind.css`, a variante é redefinida como `:where([data-selected="true"])`: **só a linha ativa fica realçada**. O upstream está correto.
  - O CSS base do `radix-nova` importa `shadcn/tailwind.css`. Por isso o `@igrp/base` tem de o importar (e o pacote `shadcn` tem de estar nas dependências da app). As 7 variantes do `tokens.css` IGRP (`data-checked`, `data-unchecked`, `data-vertical`, `data-horizontal`, `data-active`, `data-open`, `data-closed`) ficam duplicadas e saem. Atenção: as do IGRP aceitam o atributo vazio (`&[data-checked]`), e as do shadcn exigem que não seja `"false"`. Confirmar que nenhum componente IGRP depende da forma IGRP.
- **Instalação:** os ficheiros do upstream só compilam se forem instalados pelo CLI `shadcn` (19 de 54 importam `IconPlaceholder` de um caminho interno do site; o CLI reescreve-o).

## 4. Abordagens consideradas

|       | Abordagem                                                                  | Resultado                                   |
| ----- | -------------------------------------------------------------------------- | ------------------------------------------- |
| **A** | Núcleo em pacote + componentes IGRP no registry + chrome com cópia interna | **Escolhida**                               |
| B     | Chrome também em registry, como blocos                                     | Fase futura (secção 12)                     |
| C     | Pacote e registry em paralelo                                              | Rejeitada: mantém os betas e as duas cópias |

## 5. Arquitetura alvo

```
 ui.shadcn.com/r/styles/{radix,base}-nova/*.json   site público IGRP (docs + /r/{style}/*.json)
          │ primitives (upstream)                     │ @igrp/* (componentes IGRP)
          └───────────────────┬───────────────────────┘
                              ▼  shadcn add @igrp/<item>
   ┌──────────────────────────────────────────────────────┐
   │ App (style: radix-nova ou base-nova)                 │
   │ components/ui/*     ← primitives do estilo da app      │
   │ components/igrp/*   ← componentes IGRP                 │
   │ hooks/*, lib/*      ← hooks e libs IGRP                │
   │ globals.css         ← @igrp/base (estilo + tokens)     │
   └──────────────▲───────────────────────────▲────────────┘
                  │ npm                       │ npm
   @igrp/design-system-core          framework-next-ui / framework-next
   (i18n, locale, intl, tokens)      (chrome + cópia interna gerada)
```

### 5.1 O que vai para cada sítio

| Peça                                                                                                                                                           | Destino                                                                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Mecanismo i18n (provider, `merge`, `igrpDefineI18nDefaults`, `igrpFormatMessage`), `useIGRPLocale`, `lib/intl.ts`, `IGRP_META_THEME_COLORS`, `date-fns-locale` | **core**                                                                                                       |
| **Catálogo único de tokens** (o de branding, `IGRP_BRANDING_CORE_TOKENS`, sai do `next-ui`)                                                                    | **core** (Q5)                                                                                                  |
| Catálogo de strings                                                                                                                                            | **registry**, partido por item (`<nome>.strings.ts`, secção 7.1)                                               |
| 54 primitives vindos do shadcn                                                                                                                                 | **Upstream `radix-nova` e `base-nova`**, não publicados pelo `@igrp` (Q8, Q34)                                 |
| 68 Horizon, 4 Custom                                                                                                                                           | **registry `@igrp`**, `registry:component`                                                                     |
| `cropper` (implementação própria, sem `@origin-space/image-cropper`) e `stepper`                                                                               | **registry `@igrp`**, como componentes IGRP (Q24, Q30)                                                         |
| `form` antigo                                                                                                                                                  | Sai. Os inputs Horizon passam a `Field`. Item temporário `@igrp/form-legacy` só para a migração das apps (Q26) |
| Contextos locais (form, multi-step-form, carousel, chart, stepper, toggle-group, menu-navigation, tooltip)                                                     | No item do seu provider                                                                                        |
| Hooks e libs                                                                                                                                                   | **registry**, `registry:hook` / `registry:lib`                                                                 |
| `cn`                                                                                                                                                           | npm `cn`                                                                                                       |
| `tokens.css`                                                                                                                                                   | **registry**, item `@igrp/base` (valores por defeito); a aparência por app vem do branding em runtime (Q5)     |

### 5.2 Sidebar (D4)

O sidebar pertence ao chrome e é configurado por dados (`layoutData.getSidebarData`). O `next-ui` passa a exportar `useIGRPSidebar` (export **novo**, ligado à sua cópia interna) para o caso raro de uma app o controlar. Confirmado em 2 apps.

### 5.3 Primitives do upstream (Q6, Q8, Q15–Q17, Q19, Q21, Q27, Q28, Q34)

- **Dois estilos, um por base:** `radix-nova` (Radix UI, composição com `asChild`) e `base-nova` (Base UI, composição com `render`). Cada app escolhe um no seu `components.json`. Os dois usam a família visual `nova`, comparada antes com os tokens IGRP.
- **Cada componente IGRP existe nas duas bases**, com a mesma API pública. A API IGRP nunca expõe `asChild` nem `render`. Um teste de paridade por componente compara props e chaves i18n das duas versões.
- Um item `@igrp` declara o primitive que usa por **URL fixo do seu estilo**: `https://ui.shadcn.com/r/styles/<estilo>/<nome>.json`. A versão `radix-nova` do item só aponta para primitives `radix-nova`; a versão `base-nova` só para `base-nova`. A app recebe o primitive junto com o componente IGRP (Q17). Nunca `@shadcn/<nome>`.
- **Mistura de bases permitida quando vem de uma fonte externa** (por exemplo um componente ReUI `radix-nova` que importa `@base-ui/react`). A dependência fica declarada em `dependencies`.
- **O visual dos primitives é o do estilo `nova`.** A identidade IGRP vem dos valores dos tokens e do branding em runtime (Q21).
- **Mudanças do upstream chegam sem revisão prévia**: é aceite (Q16). Mitigação: o drift checker passa a semanal no CI, aponta para `radix-nova` e `base-nova`, e abre um MR que atualiza as cópias de desenvolvimento (secção 6.1). Os testes e o Storybook dos componentes IGRP correm contra as duas cópias.
- **No repo do DS**, uma cópia de cada estilo vive em `packages/design-system/src/components/ui/radix/` e `src/components/ui/base/`, instalada pelo CLI e versionada. Não é publicada (Q28).
- **Ordem:** a fase 3 migra primeiro sobre `radix-nova` (as correções da tabela 3.3 foram medidas aí). A fase 3B acrescenta a versão `base-nova` de cada componente IGRP, com as mesmas correções.
- **Fontes externas:** componentes de registries de terceiros (ReUI hoje, [ui-sdk](https://ui-sdk.dev/) no futuro) entram como componentes IGRP próprios, nas duas bases. Processo: [reui-importacao.md](reui-importacao.md).

### 5.4 Correções e textos (Q22, Q23, Q25, Q31)

- Cada correção da tabela 3.3 passa para o **componente IGRP** que usa o primitive (wrapper). As genéricas são propostas também ao upstream.
- **Um primitive só é trocado depois de as suas correções estarem no componente IGRP.** A limpeza do chart fica no `@igrp/chart` (o upstream de hoje continua vulnerável).
- Os componentes IGRP **neutralizam os textos em inglês** dos primitives (por exemplo `showCloseButton={false}` + botão próprio com texto do catálogo). Os que não dá para neutralizar ficam numa lista documentada, com proposta de props de texto ao upstream.
- As apps usam os componentes `IGRP*` onde há texto ou correção. O **chrome** também: usa componentes IGRP na sua cópia interna, incluindo um componente IGRP de sidebar que neutraliza os textos do primitive (hoje o `horizon/sidebar.tsx` só reexporta).

## 6. Desenho do registry

### 6.1 Fonte

- A fonte fica em `packages/design-system/src/`: componentes IGRP em `components/{horizon,custom}`, hooks e libs, strings por item. Os primitives de desenvolvimento ficam em `components/ui/` (secção 5.3).
- `registry.json` na raiz, com `include` por camada (`horizon`, `custom`, `hooks`, `lib`, `theme`).
- Entre itens IGRP, os imports usam `@/registry/igrp/<camada>/<nome>`. Para primitives, `@/components/ui/<nome>` (o alias `ui` da app). Dentro do mesmo item, relativos.

### 6.2 Itens

| Camada                   | `type`               | `target`                  |
| ------------------------ | -------------------- | ------------------------- |
| Horizon                  | `registry:component` | `@components/igrp/<nome>` |
| Custom, cropper, stepper | `registry:component` | `@components/igrp/<nome>` |
| Hooks                    | `registry:hook`      | `@hooks/<nome>.ts`        |
| Libs                     | `registry:lib`       | `@lib/igrp/<nome>.ts`     |
| Base                     | `registry:base`      | —                         |

- **Um item por estilo:** o registry serve `/r/radix-nova/<nome>.json` e `/r/base-nova/<nome>.json`. A app recebe a versão do estilo do seu `components.json`.
- `registryDependencies`: outros itens como `@igrp/<nome>`; primitives pelo URL fixo do mesmo estilo.
- `dependencies`: só as npm do item, com versão exata.
- Agregados (`registry:item`): `@igrp/all`, `@igrp/horizon`, `@igrp/forms`, `@igrp/data-table`, `@igrp/charts`, `@igrp/screen-list`, `@igrp/screen-form`.
- **`@igrp/base`** (uma versão por estilo): `config` (`style: "radix-nova"` ou `"base-nova"`, `iconLibrary: "lucide"`, `rsc: true`, `tsx: true`), CSS base do estilo (inclui `@import "tw-animate-css"` e `@import "shadcn/tailwind.css"`, que define as variantes `data-selected`, `data-open`, `data-checked`, ...) + tokens IGRP sem variantes duplicadas, `cn`, `shadcn` (dev), `@igrp/design-system-core`. `docs` com o aviso: primitives só do estilo da app.
- **`@igrp/form-legacy`**: temporário e deprecated (Q26). Sai depois da app piloto.
- `docs` por item com regra especial (sidebar, toaster, form-legacy). `meta`: `igrpVersion`, `meta.studio` (secção 16).

### 6.3 Carimbo nos ficheiros instalados

```ts
// @igrp/registry: input-text@2026.12.0
```

Só nos ficheiros de itens `@igrp`. O `status` também conhece a lista de primitives esperados para o estilo da app (`radix-nova` ou `base-nova`) e mostra primitives de outro estilo como informação (caso `radix-luma` do app-center).

### 6.4 Versões (Q7)

- CalVer `AAAA.MM.N`, snapshots imutáveis `v/<versão>/` + `latest/`.
- **Changelog por item**, com mudanças incompatíveis marcadas `BREAKING`. O `status` destaca os `BREAKING` entre a versão instalada e `latest`.

### 6.5 Hosting e acesso (Q2, Q9, Q12', Q13)

- **Público.** Um site público de documentação do design system (o Storybook, que já tem Dockerfile) serve também `/r/*.json`, `registry.json`, `symbols.json` e os snapshots. Documentação e registry ficam na mesma versão.
- Sem autenticação. Licença MIT, com `LICENSE` acessível no site.
- Os pacotes npm `@igrp` instalam-se pelo `.npmrc` configurado para o Sonatype (`@igrp:registry=https://sonatype.nosi.cv/repository/igrp/`), como hoje. Uma app IGRP completa pode ser feita com essa configuração.
- `components.json` da app:
  ```json
  "registries": { "@igrp": "https://<site-ds>/r/{style}/{name}.json" }
  ```

## 7. O pacote `@igrp/design-system-core`

- Conteúdo da secção 5.1 com destino **core**. Segue as regras atuais dos pacotes: Babel + React Compiler, `"use client"` só nas folhas, sem wildcard exports, `.js` nos imports relativos, `check:dist`, testes de _client boundaries_ e de _server-safe entries_.
- Publicação como os outros pacotes (`release`, `--tag latest`, changeset `patch`), só quando o contrato muda.
- **Catálogo de tokens**: o de branding sai do `next-ui` e passa a ser o único. Serve o branding em runtime e o teste de contrato (`@igrp/base` define todos os nomes; o chrome só usa nomes do catálogo).

### 7.1 Strings por item

- O core tem só o mecanismo e o tipo `IGRPI18nStrings` **vazio e aumentável**.
- Cada item traz `<nome>.strings.ts` (pt, en, fr), que aumenta a interface por _module augmentation_ e regista os defaults com `igrpDefineI18nDefaults`.
- Uma string nova num componente sai só no registry. O core não muda.

### 7.2 Ordem de dependências

```
framework-next-auth → framework-next-types → design-system-core → framework-next-ui → framework-next
```

## 8. Impacto nos pacotes do framework

### 8.1 `framework-next`

- Imports i18n passam para o core.
- `IGRPLocaleSwitcher` mantém o caminho de import. A parte visual passa para `IGRPLocaleMenu` no `next-ui`.

### 8.2 `framework-next-ui`

- **Desacopla-se do pacote do DS logo depois do core** (Q33), com uma cópia interna gerada da fonte atual.
- A cópia vive em `src/internal/ui/`, não é exportada, e é gerada por `sync:internal-ui` **através do CLI `shadcn`** (os ficheiros do upstream só compilam assim). Um teste falha se a cópia divergir da fonte. Cada `sync` é revisto num MR.
- Usa componentes IGRP onde há texto ou correção (Q31). Exporta `useIGRPSidebar` (novo) e `IGRPLocaleMenu`.
- Os tokens vêm do CSS da app; o catálogo de tokens passa para o core.

### 8.3 Storybook

Lê a fonte diretamente (componentes IGRP + cópia `components/ui/` do upstream). Passa a ser também o **site público** com o registry (secção 6.5).

### 8.4 Plugin `igrp` (skill `design-system`)

Documenta `shadcn add @igrp/<item>`, imports locais, a regra do sidebar, o `status` e o servidor MCP do shadcn.

## 9. Mudanças na app

### 9.1 Configuração

- `components.json` com `style: "radix-nova"` (por defeito) ou `"base-nova"`, e a namespace `@igrp`. Numa app com `components.json`, o `adopt` **funde** (mantém o resto).
- React Compiler ativo no `next.config.ts` (+ `babel-plugin-react-compiler`).
- Sem `@source` para o `dist` do DS; sem o DS em `optimizePackageImports`.
- Alias `lucide-react/dynamicIconImports` resolve o `lucide-react` da app.
- Dependência `@igrp/design-system-core`.

### 9.2 Regras de qualidade

| Hoje                         | Na app                                                                              |
| ---------------------------- | ----------------------------------------------------------------------------------- |
| `lint:i18n:framework`        | O `lint:i18n` do template já existe; inclui `components/igrp/**` e os `.strings.ts` |
| `igrp/token-policy` (ESLint) | Regra Biome equivalente (D8); se não for possível, verificação no `status`          |
| Testes dos componentes       | Ficam no repo do registry                                                           |

### 9.3 Atualizações e edição (Q3, Q4)

- **Edição permitida; recomendação: compor primeiro.** O `status` mostra os ficheiros editados (hash diferente do carimbo).
- `shadcn add @igrp/<item> --diff`, depois `--overwrite`.
- `igrp-migrate registry status` e `registry adopt` (Q10).
- **Contribuir de volta**: MR para este repo; o template de MR tem a secção "veio de que app".

## 10. Migração

### 10.0 Limite do `template-migrator`

Os passos são declarativos (`file.*`, `env.*`, `deps.*`). Por isso:

1. **Migração declarativa** (no `template-migrator`, coberta por `check:drift`): `components.json`, `next.config.ts`, `globals.css`, dependências.
2. **Comando de adoção** `igrp-migrate registry adopt`: corre `shadcn add` (itens `@igrp` + primitives) e o codemod dos imports. Nunca sobrescreve ficheiros existentes.

### 10.1 Template `demo-v1`

Migração declarativa + adoção uma vez no repo. **Depois da fase do template, as apps novas só têm modo registry** (Q11).

### 10.2 Apps existentes

- Migração declarativa + `adopt`. O codemod usa o `symbols.json` (símbolos IGRP → item; primitives → caminho `ui`; `ColumnDef`/`Row`/`Column` → `@tanstack/react-table`; `cn` de `/cn` e do barrel).
- Ficheiros com `Form*` antigo usam `@igrp/form-legacy` até serem reescritos para `Field`.
- Uma app pode ficar no pacote (branch de suporte).

### 10.3 Pacote npm (D10, Q32)

- O pacote **congela no branch principal no início da fase "IGRP sobre o upstream"**. O visual novo só chega às apps pelo registry; o `demo-v1` vê-o pelo workspace.
- O branch de suporte `0.2.0-beta` fica dono único da linha `0.2.0-beta.*` e das correções para as apps que ficam no pacote.
- Template de MR: "aplicar também ao registry / ao branch de suporte?".

## 11. Fases e critérios de saída (Q29, Q33)

| Fase                     | Trabalho                                                                                                                                                                                                                 | Critério de saída                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| 0. Decisões              | D3 e D8 em aberto; comparação visual dos 8 estilos                                                                                                                                                                       | Decisões registadas                                                                           |
| 1. Core                  | `@igrp/design-system-core`: i18n (mecanismo), locale, catálogo de tokens                                                                                                                                                 | Build do framework verde; apps sem mudanças                                                   |
| 2. Chrome desacoplado    | Cópia interna no `next-ui` (da fonte atual), `IGRPLocaleMenu`, `useIGRPSidebar`                                                                                                                                          | `next-ui` e `next` sem o pacote DS; e2e verde; chrome volta a poder fazer release             |
| 3. IGRP sobre o upstream | Pacote DS congela. Cópia `radix-nova` em `components/ui/`. Correções e textos para os componentes IGRP. 16 inputs sobre `Field`. Cropper próprio, stepper IGRP. Componente IGRP de sidebar. `sync:internal-ui` do chrome | Nenhuma correção da tabela 3.3 perdida; Storybook e testes verdes; o chrome atualizado por MR |
| 3B. Base UI              | Cópia `base-nova` em `components/ui/base/`. Versão Base UI de cada componente IGRP, com as correções da tabela 3.3. Teste de paridade por componente                                                                     | Paridade verde em todos os componentes; Storybook das duas bases verde                        |
| 4. Fonte do registry     | Imports por alias, strings por item, manifesto, carimbos, `symbols.json`, `@igrp/base`, agregados, `form-legacy`, `meta.studio`, smoke install                                                                           | `shadcn build` gera todos os itens; app de teste com `@igrp/all` compila                      |
| 5. Hosting               | Site público (Storybook + `/r`), CalVer, snapshots, drift semanal no CI                                                                                                                                                  | `shadcn view @igrp/<item>` funciona sem credenciais                                           |
| 6. Template              | Migração declarativa, `adopt`/`status`, `demo-v1` adotado, regras de qualidade, docs e skill                                                                                                                             | `check:drift` e e2e verdes; zip sem o pacote DS                                               |
| 7. Piloto e Studio       | `igrp-application-center` migrado; Studio em modo registry (secção 16)                                                                                                                                                   | App piloto em produção; Studio gera um ecrã que compila                                       |

## 12. Fase futura: chrome em blocos

Header, sidebar, nav-user, auth e erros passam a `registry:block`. O `next-ui` fica só com lógica. O `layoutData` continua a ser a interface. Condição de entrada: core estável durante 1 ciclo de apps migradas.

## 13. Decisões

| #             | Decisão                                                                                                  | Estado                        |
| ------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------- |
| Q1            | Público: só apps Next.js IGRP                                                                            | Decidido                      |
| Q2, Q12'      | Registry público; pacotes instalados pelo `.npmrc` do Sonatype → app IGRP completa possível fora da NOSi | Decidido                      |
| Q3            | Edição permitida, compor primeiro; `status` mostra editados                                              | Decidido                      |
| Q4            | Contribuição por MR neste repo                                                                           | Decidido                      |
| Q5            | Aparência por branding em runtime; catálogo único de tokens no core                                      | Decidido                      |
| Q6            | Radix UI e Base UI, as duas suportadas; Radix primeiro (fase 3), Base UI na fase 3B                      | Decidido (revisto 2026-12-16) |
| Q7            | CalVer + changelog por item com `BREAKING`                                                               | Decidido                      |
| Q8, Q17       | `@igrp` só com componentes IGRP; primitives do shadcn, instalados com o componente                       | Decidido (substitui D9 e D12) |
| Q9            | Site público de docs + registry                                                                          | Decidido (substitui D1)       |
| Q10           | `adopt`/`status` no `igrp-migrate`                                                                       | Decidido (D6)                 |
| Q11           | Apps novas só em registry                                                                                | Decidido                      |
| Q13           | MIT                                                                                                      | Decidido                      |
| Q14           | Fora do Registry Directory                                                                               | Decidido                      |
| Q15, Q19, Q27 | Estilos `radix-nova` e `base-nova`, por URL fixo do mesmo estilo; comparação visual antes                | Decidido (revisto 2026-12-16) |
| Q16           | Mudanças do upstream aceites; drift semanal                                                              | Decidido                      |
| Q21           | Visual do estilo `nova`; identidade nos tokens                                                           | Decidido                      |
| Q22           | Correções nos componentes IGRP; troca bloqueada até estarem lá                                           | Decidido                      |
| Q23, Q31      | Textos em inglês neutralizados pelos componentes IGRP, também no chrome                                  | Decidido                      |
| Q24, Q30      | Inputs sobre `Field`; cropper próprio (mesmas props + teclado e toque); stepper IGRP                     | Decidido                      |
| Q25           | Não reportar agora; limpeza no `@igrp/chart`                                                             | Decidido                      |
| Q26           | `@igrp/form-legacy` temporário                                                                           | Decidido                      |
| Q28           | Cópias `radix-nova` e `base-nova` versionadas no repo do DS                                              | Decidido (revisto 2026-12-16) |
| Q29, Q32, Q33 | Fases reordenadas; pacote congela no início da fase 3                                                    | Decidido                      |
| Q34           | Componentes de terceiros (ReUI, ui-sdk) entram como componentes IGRP, nas duas bases                     | Decidido (2026-12-16)         |
| D4            | Sidebar pertence ao chrome                                                                               | Decidido                      |
| D7            | Studio adapta o gerador (secção 16)                                                                      | Decidido                      |
| D10           | Branch de suporte `0.2.0-beta`                                                                           | Decidido                      |
| D11           | Inventários: app-center e template-demo                                                                  | Decidido                      |
| D3            | Formato exato das pastas de snapshot                                                                     | Fase 0                        |
| D8            | Regra Biome para a política de tokens                                                                    | Fase 0                        |

## 14. Riscos

| Risco                                                                  | Mitigação                                                                                            |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Correção de segurança ou acessibilidade perdida na troca de primitives | Tabela 3.3 como checklist; troca de cada primitive bloqueada até a correção estar no componente IGRP |
| Mudança do upstream parte um componente IGRP                           | Drift semanal + MR com testes e Storybook antes de as apps receberem                                 |
| Textos em inglês do upstream                                           | Neutralização nos componentes IGRP; lista documentada; props propostas ao upstream                   |
| Contextos duplicados (core vs cópia do chrome)                         | Contextos únicos no core; teste de override i18n no chrome                                           |
| Visual muda para as apps                                               | Só pelo registry (pacote congelado); comparação visual antes de escolher o estilo                    |
| Duas bases afastam-se (props, textos ou correções diferentes)          | Teste de paridade por componente; drift semanal nos dois estilos                                     |
| Uma app instala Radix e Base UI ao mesmo tempo                         | `dependencies` declaradas por item; `status` mostra as duas bibliotecas como informação              |
| Chrome sem releases                                                    | Desacoplamento logo depois do core (fase 2)                                                          |
| Apps editam e deixam de conseguir atualizar                            | Carimbos, `status`, `--diff`, recomendação de compor                                                 |
| React Compiler esquecido na app                                        | Migração ativa-o; `status` verifica                                                                  |

## 15. O que fica para quem implementar

- O formato do `sync:internal-ui` e do teste de divergência.
- O formato do `symbols.json` e do codemod.
- Um item por pasta ou por ficheiro na Horizon, conforme os componentes públicos de cada pasta.
- O pipeline de CI (GitLab) do site e do registry.
- O texto do guia de migração.

## 16. Recomendações para o iGRP Studio (D7)

O Studio escreve em `(igrp)/(generated)/<rota>` e em `(myapp)/_features/<módulo>`. No modelo novo, os componentes são código da app.

**Princípios**

1. O Studio é um consumidor do registry, como um developer.
2. Nunca reescreve ficheiros em `components/ui/` ou `components/igrp/`.
3. Gera composição, não variantes de componentes.

| #   | Recomendação                                                                        |
| --- | ----------------------------------------------------------------------------------- |
| S1  | Detetar o modo da app (`@igrp` no `components.json` → registry; senão, pacote)      |
| S2  | Imports locais a partir dos aliases do `components.json`                            |
| S3  | Usar o `symbols.json` (componentes IGRP, primitives do estilo, tipos de terceiros)  |
| S4  | Instalar só os itens que faltam; nunca sobrescrever                                 |
| S5  | Verificar a versão mínima pelo carimbo; avisar, não sobrescrever                    |
| S6  | Ler o catálogo do registry (`registry.json`, `meta.studio`, servidor MCP do shadcn) |
| S7  | Registar a versão do registry usada em `.igrpstudio/registry.json`                  |
| S8  | Sem credenciais: o registry é público                                               |

O registry dá ao Studio `meta.studio` (gerado dos tipos: `category`, `symbols`, `props`, `since`, `schemaVersion`), o `symbols.json` e agregados por tipo de ecrã (`@igrp/screen-list`, `@igrp/screen-form`). Transição: o Studio continua no pacote até à fase 7; valida o formato do `meta.studio` a partir da fase 4; mantém os 2 modos; tem um teste de regressão que gera 1 ecrã de cada tipo e corre `next build`.
