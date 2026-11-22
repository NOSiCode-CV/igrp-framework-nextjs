# Ticket 21: nota de migração e revisão final

**Data:** 22/11/2026 · **Branch:** `refactor/ds-v3-21-nota-migracao`, a partir da `refactor/ds-v3` (`2cbf012b`) · **Ticket:** [21-nota-migracao.md](../tickets/21-nota-migracao.md)

## O que se fez

A nota de migração é o changeset `.changeset/ds-v3-nota-migracao.md` (`patch`). Entra no `CHANGELOG.md` do pacote quando se correr o `version:changesets`, ao lado das entradas de cada ticket, como as notas anteriores. Diz o que cada app tem de verificar, em três partes: cores e letra, comportamento por omissão e aliases a retirar. A fonte foram as secções «Ticket 21» dos registos 01 a 08 e os changesets dos tickets.

Depois da nota, a revisão de toda a `refactor/ds-v3` contra o `development`: `code-review` (standards e spec, em subagentes separados) e `ponytail-review`.

## O que mudou

- `.changeset/ds-v3-nota-migracao.md` (novo).
- **Correção do ticket 01, encontrada pelo `ci:local`:** o `next/font` só aceita literais nas opções, e o `fonts.ts` passava `weight` numa variável («Unexpected key»). O template não desenhava nenhuma página e o `e2e` falhava. O array passou a estar escrito em cada chamada, no `templates/demo-v1/src/lib/fonts.ts` e no payload da migração `99-fonts-atkinson-hyperlegible`; o `.igrp-migrations-lock.json` foi regenerado com `sync:template-lock`. A migração 99 ainda não foi publicada, por isso mudar o payload não afeta nenhuma app.
- Nenhum token nem API.

## Decisões tomadas fora do ticket

- **Nota no changeset, não no `CHANGELOG.md`:** o plano não corre o `version:changesets`, e escrever no `CHANGELOG.md` à mão seria desfeito pela próxima versão. Em inglês, como o resto do `CHANGELOG.md`.
- **Sem teste:** o ticket é só texto. As afirmações da nota foram conferidas com o código pela revisão de spec.

## Aliases a retirar e quem ainda os usa

- `--ring` → `--focus-ring`, `--sidebar-ring` → `--focus-ring`.
- Consumidores que ainda há (têm de mudar antes de se retirarem os aliases):
  - `packages/framework/next-ui/src/templates/breadcrumbs.tsx:199` (`focus-visible:ring-ring`);
  - `packages/framework/next-ui/src/providers/root-full.tsx:93`, a ligação para saltar ao conteúdo (`focus:ring-ring`);
  - `outline-ring/50` na camada base de `design-system/src/index.css`, `design-system-storybook/src/index.css` e `templates/demo-v1/src/styles/globals.css`;
  - o catálogo de branding do next-ui ainda oferece `--sidebar-ring` (o `--ring` já saiu).
- O teste `focus-ring.test.ts` só lê `.ts`/`.tsx` do design system, por isso não apanhou estes.

## Revisão

Os defeitos 1 a 3 foram corrigidos nesta sessão, com teste primeiro (os quatro testes novos falharam antes da correção), e têm o changeset `ds-v3-correcoes-onda-5.md`:
- `input/currency.tsx`: o Enter passa o texto ao formulário antes de submeter e trava o envio quando o texto não é um montante;
- `assignment-list.tsx`, lote: depois de guardar, só saem as alterações que foram gravadas;
- `assignment-list.tsx`, imediato: o switch é controlado (`checked={isOn(item)}`) em vez de `defaultChecked`.

Os restantes ficam para decisão.

### Defeitos (`ponytail-review`; os três primeiros confirmados no código e corrigidos)

1. **`IGRPCurrencyField`: Enter submete o valor antigo** (`input/currency.tsx`). O texto só passa ao formulário no blur. Escrever `9000` e carregar em Enter submete o montante anterior; um texto inválido também deixa passar o valor antigo.
2. **`IGRPAssignmentList` imediato: o switch e a contagem divergem depois de uma pesquisa** (`assignment-list.tsx`). O switch usa `defaultChecked={item.assigned}`; ao voltar a aparecer depois da pesquisa, mostra o valor inicial e não o gravado.
3. **`IGRPAssignmentList` em lote: alterações feitas durante a gravação perdem-se.** Quando a gravação corre bem, `setChanges(new Map())` apaga também o que se marcou entretanto.
4. Texto e erro antigos depois de `form.reset()` ou de um `value` novo vindo de fora, no `IGRPDateField`, no `IGRPPhoneField` e no resultado do `IGRPIdentifierField`.
5. `IGRPDateField`: Enter depois de uma edição parcial submete a data antiga.
6. `IGRPAddressField`: a ligação do resumo de erros não move o foco (o `field.ref` não está ligado) e o erro não está no `aria-describedby` dos selects.
7. `IGRPDateField`: anos de 0000 a 0099 viram 1900 a 1999.
8. Plausível, não confirmado: colar no `IGRPInputPhone` desativado com motivo muda o valor.

### Spec

- Pesos fora dos quatro do spec: `IGRPHeadline` usa 800 no h1, `IGRPText` e `with-addons.tsx` usam 300; o `fonts.ts` só carrega 400 a 700.
- `--control-checked` não é usado por nenhum componente. O rádio ligado usa `--primary`, com a borda a ~1,9:1 no escuro.
- No escuro, as ligações não ficam sublinhadas (o spec pede «Névoa sublinhada no escuro»).
- Borda do envio ao arrastar em `border-primary`, Atlântico sobre o cartão escuro.

### Standards

- Alterações a primitivos que faltam em «IGRP-specific deltas from upstream shadcn» do `COMPONENTS.md`: ícone parcial do `checkbox`, ícone de erro do `field` e do `form`, estilos de autofill e `aria-disabled` do `input` e do `textarea`, `text-link` em `button`, `empty`, `field` e `item`, e o `dark:` do `input-group`.
- O `dark:` do `input-group.tsx` troca o fundo por `transparent`, fora da única exceção da política de `dark:` nos primitivos.
- Chaves de plural `One`/`Other` (`form.errorSummary*`, `assignmentList`), quando o `COMPONENTS.md` diz que não há plurais.
- Observações: formatadores `Intl` repetidos no `timestamp.tsx` (já há `igrpDateTimeFormat`), o `action-sheet.tsx` repete o `switch` do `row-actions-cell.tsx`, e o `data-table/index.tsx` junta a virtualização ao resto.

## Verificação

| Comando | Resultado |
|---|---|
| `pnpm ci:local` (antes da correção do `fonts.ts`) | `drift`, `skills`, `i18n`, `verify` e `storybook` passam; `e2e` falha pelo `fonts.ts` |
| `pnpm ci:local -- --only=drift,e2e` (depois) | `e2e` passa (8 testes); `drift` falha até se regenerar o lock |
| `sync:template-lock`, depois `check:drift` | sem drift |
| `pnpm --filter @igrp/template-migrator test` | 217 testes passam |
| `biome check src/lib/fonts.ts` | sem problemas |
| Depois das correções 1 a 3: `test`, `lint`, `typecheck` do DS e `lint:i18n:framework` | 1487 testes passam; 0 erros e os 2 avisos de sempre; typecheck passa; sem textos no código |

O job `storybook` passa, mas o axe deixa avisos (não erros) em algumas stories, entre elas `Components/FieldDescription > Error` e `Error Overrides Helper` (1 violação cada) e `Components/Sidebar > Default` (4). Não foram analisados nesta sessão.

## O que fica para depois

Resolvido depois em [22-correcoes-revisao.md](22-correcoes-revisao.md): os defeitos 4 a 8, os consumidores dos aliases, os avisos do axe e o `COMPONENTS.md`. Fica a decisão sobre as diferenças face ao spec.


- Ver os avisos do axe no Storybook (`FieldDescription` com erro, `Sidebar`).
- Decidir os defeitos 4 a 8 (o 5, Enter na data, tem a mesma causa que o 1).
- Mudar os consumidores dos aliases e alargar o `focus-ring.test.ts` ao CSS e ao next-ui; só depois retirar `--ring` e `--sidebar-ring`.
- Decidir os pontos de spec (pesos, `--control-checked`, sublinhado no escuro) e acertar os deltas do `COMPONENTS.md`.
