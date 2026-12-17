# Importar componentes ReUI para o design system IGRP (verificado em 2026-12-16)

> **Estado:** documento de trabalho. Nenhum componente ReUI foi importado ainda. Aplica-se ao pacote atual (`src/components/primitives`) e ao futuro registry `@igrp` ([desenho](registry-igrp-desenho.md), [plano](registry-igrp-plano.md)).

**Regra:** o código ReUI entra no DS como componente IGRP próprio, adaptado às regras deste pacote. Depois é publicado como `@igrp/<nome>`. O registry `@igrp` **nunca** depende de `@reui/*`.

**Duas bases:** a nova versão do DS aceita **Radix UI e Base UI**. Cada componente importado vem nas duas versões, como no ReUI. No futuro entra também o [ui-sdk](https://ui-sdk.dev/) como fonte; este documento ainda não o cobre.

**Outras fontes:** o [coss ui](https://coss.com/ui) (§8) é a fonte da versão Base UI de alguns componentes. O processo da §4 aplica-se igual. O [React Bits](https://reactbits.dev) e o [transitions.dev](https://transitions.dev) são **proibidos** como fonte de código (§9).

> **Decisões:** Q6, Q27 e Q34 do [desenho](registry-igrp-desenho.md), revistas em 2026-12-16. O trabalho está na fase 3B do [plano](registry-igrp-plano.md) (Tarefa 3B.3).

## 1. O que é o ReUI

- Registry shadcn da Keenthemes, namespace `@reui`, presente no índice oficial `ui.shadcn.com/r/registries.json`. Repositório: https://github.com/keenthemes/reui.
- Sem pacote npm. O CLI `shadcn` copia o código para o projeto.
- Licença: primitivas e exemplos `c-*` são **MIT**. Blocos, ícones e templates são pagos (Pro e Ultimate) e usam o **mesmo** namespace `@reui` com uma `REUI_LICENSE_KEY`.
- Pede React 19 e Tailwind CSS v4. Cada componente existe em versão Radix UI e versão Base UI.

## 2. Factos verificados no registry

| Facto                                                                                 | Consequência para o IGRP                                   |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `reui.io/r/radix-nova/<nome>.json` redireciona para `/r/styles/radix-nova/` (Radix).  | Fonte da versão Radix.                                     |
| `reui.io/r/base-nova/<nome>.json` redireciona para `/r/styles/base-nova/` (Base UI).  | Fonte da versão Base UI.                                   |
| `reui.io/r/new-york/<nome>.json` também redireciona para `base-nova`.                 | Peça sempre o estilo explícito. Nunca `new-york`.          |
| O `data-grid` em `radix-nova` importa `@base-ui/react` (`data-grid-scroll-area.tsx`). | Aceite. Declare `@base-ui/react` nas `dependencies`.       |
| `data-grid` e `filters` têm textos por defeito em inglês (`*-i18n.tsx`).              | Mova os textos para o catálogo i18n IGRP.                  |
| Há cores do palette (`bg-amber-500`, `bg-green-500`, `bg-blue-50`) e `dark:`.         | Troque por tokens semânticos. `igrp/token-policy` falha.   |
| Os ficheiros importam `cn` de `"cn"` e Radix de `"radix-ui"`.                         | Hoje: `../../lib/utils`. No registry: `cn` npm, como o DS. |
| `registryDependencies` usam nomes simples (`button`) e `@reui/<nome>`.                | Troque pelo URL do estilo e por `@igrp/<nome>` (§6.2).     |
| O ReUI não traz `cssVars` nem `css` nos itens vistos.                                 | Os tokens IGRP continuam a única fonte de cor.             |

Itens lidos: `stepper`, `data-grid`, `filters`, `tree`. Os outros componentes não foram lidos.

## 3. Sobreposição com o DS

Decida, por componente, se o ReUI substitui o componente IGRP ou fica de fora. Não tenha dois componentes para o mesmo papel.

| ReUI                                                         | Equivalente no DS hoje                        |
| ------------------------------------------------------------ | --------------------------------------------- |
| `stepper`                                                    | `primitives/stepper` (Q30: passa a IGRP)      |
| `tree`                                                       | `horizon/tree-view`                           |
| `sortable`                                                   | `horizon/sortable-list`                       |
| `data-grid`                                                  | `horizon/data-table`                          |
| `filters`                                                    | `horizon/facet-filter`                        |
| `phone-input`, `number-field`, `color-picker`, `time-picker` | `horizon/input/{phone,number,color,time}.tsx` |
| `alert`, `badge`                                             | `horizon/alert.tsx`, `horizon/badge.tsx`      |

Sem equivalente: `gantt`, `kanban`, `event-calendar`, `rating`, `signature-pad`, `scrollspy`, `timeline`, `cascader`, `emoji-picker`, `autocomplete`, `code-block`.

## 4. Processo por componente

### 4.1 Obter o código

1. Crie duas pastas descartáveis **fora** do repositório, `radix/` e `base/`, cada uma com um `package.json`.
2. Em cada pasta, crie o `components.json` com o estilo da base (`"radix-nova"` ou `"base-nova"`) e este bloco:
   ```json
   "registries": { "@reui": "https://reui.io/r/{style}/{name}.json" }
   ```
3. Corra `npx shadcn@latest add @reui/<nome>` nas duas pastas.
4. Anote cada ficheiro que importa a outra base (por exemplo `@base-ui/react` na versão Radix). É permitido; só tem de ficar nas `dependencies`.

**Não corra `shadcn add` dentro de `packages/design-system`.** O pacote não tem `components.json` de propósito (ver `CLAUDE.md`).

### 4.2 Adaptar ao DS

1. Copie cada versão para a sua pasta: `src/components/custom/radix/<nome>/` e `src/components/custom/base/<nome>/`. Use a mesma divisão por base que o ReUI (`bases/radix`, `bases/base`).
2. Reescreva os imports: relativos com `.js`; `cn` de `../../lib/utils.js`; primitives da mesma base.
3. Mantenha os imports `@base-ui/react` que o ReUI traz. Fixe a versão exata em `dependencies`. A base Radix usa `asChild`; a base Base UI usa o prop `render`.
4. Aplique as mesmas adaptações (passos 5 a 11) às duas versões. Um teste compara as duas: mesmas props públicas, mesmas chaves i18n.
5. Mova cada texto visível para `src/i18n/strings.ts`, com o valor por defeito em pt-PT. Leia-o com `useIGRPi18n()`. Ligue o objeto `i18n` do ReUI a esse catálogo.
6. Troque as cores do palette por tokens semânticos. Se faltar um papel de cor, acrescente o token em `tokens.css` (light, dark e `@theme inline`).
7. Remova todo o `dark:` (camada Custom).
8. Formate datas e números com `useIGRPLocale()`, nunca com o locale do runtime.
9. Não espalhe rest props num elemento DOM. Use `igrpOmitNonDomProps`.
10. Mantenha `"use client"` só nas folhas que precisam. Nunca no barrel.
11. Fixe as dependências npm novas em versão exata em `dependencies`.

### 4.3 Expor como componente IGRP

1. Crie `IGRP<Nome>` em `src/components/horizon/` com uma API IGRP estável, igual nas duas bases. Não exponha a API ReUI crua nem `asChild`/`render`.
2. Exporte de `src/index.ts`, sem wildcard.
3. Ponha no topo de cada ficheiro copiado o carimbo `// reui: <nome>@AAAA-MM-DD (MIT, Keenthemes)`.
4. Acrescente o aviso de copyright MIT da Keenthemes a um ficheiro `NOTICE` do pacote.
5. Changeset `patch`.

### 4.4 Verificar

```powershell
pnpm --filter @igrp/igrp-framework-react-design-system lint
```

```powershell
pnpm --filter @igrp/igrp-framework-react-design-system typecheck
```

```powershell
pnpm --filter @igrp/igrp-framework-react-design-system test
```

```powershell
pnpm lint:i18n:framework
```

Acrescente uma story e os testes de a11y em `packages/design-system-storybook`.

## 5. No registry `@igrp` (fase 4 do plano)

O componente passa a ser um item normal (§6.2 do desenho). O registry serve uma versão por base, como o ReUI: `https://<site-ds>/r/{style}/{name}.json`, com `{style}` igual a `radix-nova` ou `base-nova`. A app recebe a versão do estilo do seu `components.json`.

Versão `radix-nova`:

```json
{
  "name": "gantt",
  "type": "registry:component",
  "registryDependencies": ["https://ui.shadcn.com/r/styles/radix-nova/popover.json", "@igrp/tooltip"],
  "dependencies": ["<pacote>@<versão exata>"],
  "files": [{ "path": "...", "type": "registry:component", "target": "@components/igrp/gantt.tsx" }]
}
```

A versão `base-nova` é igual, com os primitives em `https://ui.shadcn.com/r/styles/base-nova/<nome>.json`.

- Nunca `@reui/<nome>` nem nomes simples em `registryDependencies`.
- Um item de uma base aponta só para primitives do mesmo estilo.
- O `registry adopt` e o `registry status` (Tarefa 6.2 do plano) passam a aceitar os dois estilos.
- O carimbo `// @igrp/registry: <item>@<versão>` junta-se ao carimbo `reui:`.

## 6. Acompanhar o ReUI

- Estenda `scripts/check-shadcn-drift.mjs` com as origens `https://reui.io/r/radix-nova/<nome>.json` e `https://reui.io/r/base-nova/<nome>.json` e a data do carimbo `reui:`.
- Uma mudança no ReUI chega por MR revisto. Nunca automaticamente.

## 7. Riscos

- **Blocos pagos:** o mesmo namespace `@reui` serve itens pagos. Traga só primitivas e exemplos gratuitos. Nunca configure `REUI_LICENSE_KEY` no repositório nem no CI.
- **Duas bases, o dobro da manutenção:** cada componente tem duas versões para testar e manter iguais. Sem o teste de paridade (§4.2, passo 4), as versões afastam-se.
- **Bases misturadas:** um item `radix-nova` pode importar `@base-ui/react`. É permitido, mas a app instala as duas bibliotecas. Declare-o nas `dependencies`.
- **Estilo implícito:** um pedido sem estilo explícito (`new-york`) recebe a versão Base UI. Peça sempre `radix-nova` ou `base-nova`.
- **ui-sdk:** ainda não avaliado. Ao entrar, precisa da mesma verificação (licença, bases, textos, tokens).
- **Fonte única:** quase toda a informação sobre o ReUI vem da Keenthemes. A compatibilidade com shadcn não tem teste independente.
- **Licença por utilizador:** não se aplica ao código MIT. Só aos planos pagos.

## 8. coss ui (verificado em 2026-12-16)

### 8.1 O que é

- Design system oficial da Cal.com, sucessor do Origin UI. Repositório: https://github.com/cosscom/ui (a fonte está em `apps/ui/`; `apps/origin/` é o Origin UI legado).
- Licença **MIT** ("Copyright (c) 2025 coss.com and Origin UI"). Sem partes pagas. Mantenha o aviso no `NOTICE`.
- Só **Base UI** (`@base-ui/react`), escrito de raiz. Sem variante Radix.
- Registry shadcn `@coss`, no índice oficial: `https://coss.com/ui/r/{name}.json`, **sem** `{style}`. 59 componentes (`registry:ui`) e 532 particles (`registry:block`, prefixo `p-`).
- Em produção na Cal.com desde a v6.6 (junho de 2026).
- GitHub: 11.348 estrelas, último push 2026-12-04, 62 commits em 3 meses, 0 issues abertas. **Sem releases nem tags.**

### 8.2 Factos verificados

| Facto                                                                                         | Consequência para o IGRP                                               |
| --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 45 dos 59 componentes existem no shadcn `base-nova`.                                          | Esses vêm do upstream (§5.3 do desenho). Não os traga do coss.         |
| `dialog`, `otp-field` e `combobox`: 0 classes do palette, 2 a 6 `dark:`.                      | Pouco trabalho de tokens. Remova o `dark:` na camada Custom.           |
| `dialog` tem `aria-label="Close"` fixo.                                                       | Mova para o catálogo i18n.                                             |
| Os imports usam `@/registry/default/ui/<nome>` e `@/registry/default/lib/utils`.              | Reescreva para os primitives `base` do DS e `../../lib/utils.js`.      |
| `registryDependencies` usam `@coss/<nome>`.                                                   | Troque por `@igrp/<nome>` ou pelo URL `base-nova` do shadcn.           |
| O coss acrescenta `--info`, `--success`, `--warning`, `--destructive-foreground` com palette. | Ligue-os aos tokens IGRP. Nunca copie os valores do coss.              |
| ~9 mudanças incompatíveis entre março e outubro de 2026 (ex.: `input-otp` → `otp-field`).     | Siga o [changelog](https://coss.com/ui/docs/changelog) por MR revisto. |

### 8.3 Componentes a trazer

**Novos** (nem o IGRP nem o shadcn `base-nova` os têm):

| coss             | Uso no IGRP                                                             | Prioridade |
| ---------------- | ----------------------------------------------------------------------- | ---------- |
| `autocomplete`   | Texto livre com sugestões (async). Diferente de `combobox` e `lookup`.  | Alta       |
| `checkbox-group` | Checkbox pai, estado indeterminado, grupos aninhados. Permissões.       | Alta       |
| `toolbar`        | Foco itinerante ARIA. Base do `list-toolbar` e da barra do `rich-text`. | Média      |
| `meter`          | Nível dentro de um intervalo (quotas, dashboards).                      | Média      |
| `composer`       | Menções `@`, comandos `/`, emojis. Para o `horizon/chat`.               | Média      |
| `fieldset`       | Grupo de campos com legenda acessível. Alternativa ao `form-section`.   | Baixa      |

**Fonte Base UI** de componentes IGRP que o shadcn `base-nova` não tem:

| coss                | Componente IGRP                 |
| ------------------- | ------------------------------- |
| `number-field`      | `horizon/input/number.tsx`      |
| `segmented-control` | `horizon/segmented-control.tsx` |
| `otp-field`         | `horizon/otp-field.tsx`         |
| `chat`              | `horizon/chat.tsx`              |

A versão `radix-nova` destes componentes continua a ser a atual do DS.

**Particles úteis:**

| Particle                          | Uso no IGRP                                                  |
| --------------------------------- | ------------------------------------------------------------ |
| `p-select-13`, `p-combobox-16/17` | Seletor de fuso horário (o IGRP tem `useIGRPTimeZone`, só).  |
| `p-switch-7/8/9`                  | Editor de disponibilidade semanal (horários de atendimento). |
| `p-date-picker-4`, `-7`           | Datas pré-definidas e várias datas. Comparar com o IGRP.     |
| `p-calendar-25`                   | Calendário com hora de 24 h. Comparar com `single-time`.     |
| `p-slider-22`                     | Slider com histograma, para filtros por intervalo.           |
| `p-form-2`                        | Formulário com zod. Referência para os inputs sobre `Field`. |

### 8.4 Não trazer

- `menu`, `preview-card`, `group`: são `dropdown-menu`, `hover-card` e `button-group` com outro nome.
- `frame`: contentor visual parecido com `card`.
- `p-table-*` (TanStack): o `horizon/data-table` é mais completo.
- `p-autocomplete-16`: depende da API Google Places (paga, externa).

### 8.5 Diferenças no processo (§4)

- **Obter:** uma só pasta descartável com `"style": "base-nova"` e `"registries": { "@coss": "https://coss.com/ui/r/{name}.json" }`. Não há versão `radix-nova`.
- **Versão Radix:** para um componente novo (§8.3), escreva a versão `radix-nova` à mão. Use o [guia Radix → coss](https://coss.com/ui/docs/radix-migration) ao contrário: `render` → `asChild`, `*Popup`/`*Panel` → `*Content`, `onClick` → `onSelect`.
- **Carimbo:** `// coss: <nome>@<commit curto> (MIT, coss.com)`. Sem releases, a data não identifica a versão; use o commit de `cosscom/ui`.
- **Drift:** acrescente a origem `https://coss.com/ui/r/<nome>.json` ao `check-shadcn-drift.mjs`.

### 8.6 Riscos

- **Um só autor:** pasqualevitiello fez cerca de 90% dos commits.
- **Sem releases:** as mudanças só se seguem pelo changelog e pelos commits.
- **Mudanças frequentes:** cada mudança incompatível tem de ser portada à mão.
- **Não auditado:** só `dialog`, `otp-field` e `combobox` foram lidos. Audite cada componente antes de o trazer (textos, tokens, `dark:`, acessibilidade).

## 9. Fontes proibidas

Uma fonte é proibida quando a licença não permite redistribuir o código num registry, mesmo modificado. Não copie código destas fontes para o DS nem para o registry `@igrp`. Pode usá-las como inspiração visual: escreva o componente de raiz.

### 9.1 React Bits (verificado em 2026-12-17)

- **O que é:** 221 componentes animados (texto, animações, backgrounds WebGL) de David Haz. Repositório: https://github.com/DavidHDev/react-bits. Registry shadcn `@react-bits`.
- **Licença:** [MIT + Commons Clause](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md). Permite copiar e modificar "as part of an application, website, or product". Proíbe redistribuir os componentes "alone, in a bundle, or as a ported version".
- **Porque é proibido:** o registry `@igrp` redistribui componentes convertidos. É uma "ported version". O texto não distingue registry público e interno.
- **React Bits Pro** (pago): a licença v2.2 proíbe de forma explícita bibliotecas de componentes, UI kits e repositórios públicos, mesmo com código modificado.
- **Permitido:** uma app (por exemplo SIMPLE) pode copiar um componente React Bits para o seu próprio código. Mantenha o aviso de copyright. Esse componente nunca sobe para o DS.
- **Para levantar a proibição:** autorização escrita de David Haz para o registry `@igrp`, validada pelo jurídico. Guarde a autorização junto do `NOTICE`.
- **Alternativa:** as peças úteis numa app de governo (contador numérico, transição de texto subtil, loader) escrevem-se no IGRP com CSS ou `motion`, com `prefers-reduced-motion` e textos do catálogo i18n.

### 9.2 transitions.dev (verificado em 2026-12-17)

- **O que é:** biblioteca de transições CSS, Builder (agente de IA que gera HTML/CSS ou React), CLI (`npx transitions-dev add <nome>`), skill e MCP de Jakub Antalik. Repositório: https://github.com/Jakubantalik/transitions.dev. Criado em 2026-04-21, um só contribuidor, **sem releases nem tags**.
- **Licença:** [Transitions.dev License](https://github.com/Jakubantalik/transitions.dev/blob/main/LICENSE), não MIT. Cobre `transitions/`, `skills/` e os snippets do site. Permite usar e modificar as transições num produto. Proíbe redistribuir a biblioteca, ou uma parte substancial, como "transitions library, motion pack, or animation kit". Os [termos](https://transitions.dev/terms) dizem: "Use them in your products, not as a product of their own".
- **Só a tooling é MIT:** `agent/`, `cli/`, `refine/`, `build/`, `scripts/`. As transições que a CLI instala continuam sob a licença própria.
- **Porque é proibido:** o registry `@igrp` redistribui transições convertidas. É um "animation kit". Um UI kit com transições exige plano pago; uma empresa precisa do plano Business, um lugar por pessoa.
- **Partes pagas:** transições "Pro only" e créditos do Builder. A adaptação a um design system (tokens, screenshot) só existe nos planos Pro e Business.
- **Formato:** snippets CSS com custom properties em `:root` e classes `t-*`. Sem Tailwind, sem `motion`, sem registry shadcn nas páginas lidas.
- **Não verificado:** registo em `ui.shadcn.com/r/registries.json`; guard `prefers-reduced-motion` nos snippets (fontes contraditórias); cores do palette e `dark:`; dependências do React gerado pelo Builder; ficheiros que a CLI escreve.
- **Permitido:** uma app pode usar uma transição dentro do seu próprio código, com o comentário `transitions.dev` mantido. Essa transição nunca sobe para o DS.
- **Para levantar a proibição:** autorização escrita de Jakub Antalik (email do suporte) para o registry `@igrp`, validada pelo jurídico. Guarde-a junto do `NOTICE`.
- **Alternativa:** escreva as transições no IGRP com CSS nativo, `tw-animate`/Tailwind v4 ou `motion`, com `prefers-reduced-motion` e tokens semânticos.

### 9.3 Antes de adotar uma fonte nova

1. Leia o ficheiro `LICENSE` do repositório, não só o README ou o site.
2. Se a licença for MIT, Apache-2.0 ou BSD sem cláusulas extra, siga a §4.
3. Se tiver Commons Clause, "no redistribution", "no component libraries" ou equivalente, registe a fonte nesta secção.
4. Se a licença não for clara, não copie código. Peça parecer jurídico.
