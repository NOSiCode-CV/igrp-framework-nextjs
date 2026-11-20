# 19: Tabela virtualizada

**Data:** 20/11/2026 · **Ticket:** [19-tabela-virtualizada.md](../tickets/19-tabela-virtualizada.md) · **Estado:** feito na branch `refactor/ds-v3-19-tabela-virtualizada`

## O que se fez

O `IGRPDataTable` ganhou a prop `virtualize`. Com ela, a tabela desenha só as linhas que estão à vista, numa caixa com scroll, e o cabeçalho fica fixo no topo. A tabela anuncia o total de linhas e a posição de cada uma. A seleção, a ordenação e os filtros continuam a abranger todas as linhas.

## O que mudou

### Ficheiros

| Ficheiro | Alteração |
|---|---|
| `components/horizon/data-table/index.tsx` | Prop `virtualize`; `useVirtualizer`; caixa com scroll e `aria-rowcount` |
| `components/horizon/data-table/table-rows.tsx` | `IGRPDataTableBodyRows` aceita `virtual`: desenha as linhas visíveis, com espaçadores `aria-hidden` antes e depois, e põe `aria-rowindex` em cada linha. `IGRPDataTableHeaderRows` aceita `indexRows` |
| `components/horizon/data-table/types.ts` | `IGRPDataTableVirtualizeConfig` |
| `src/index.ts` | Exporta o tipo `IGRPDataTableVirtualizeConfig` |
| `components/horizon/data-table/__tests__/virtualization.test.tsx` (novo) | 6 testes |
| `design-system-storybook/src/stories/data-table.stories.tsx` | Story `Virtualized` (2000 linhas, com `play`) |
| `plugins/igrp/skills/design-system/references/data-table.md` | Linha `virtualize` na tabela de props |
| `package.json` do DS, `pnpm-lock.yaml` | Dependência nova: `@tanstack/react-virtual` 3.14.26 (versão exata) |
| `.changeset/ds-v3-tabela-virtualizada.md` | `patch` |

### API e comportamento

- **`virtualize`:** `true` ou `{ maxHeight, estimateRowHeight }`, em px. Os valores por omissão são 600 e 45.
- **Caixa com scroll:** a altura máxima é `maxHeight`. O `thead` é `sticky top-0`, com `bg-background`, ou `bg-card` quando a tabela está dentro de um card (`in-data-[slot=card]`). A tabela virtualizada não usa o primitivo `Table`, porque o contentor `overflow-x-auto` desse primitivo ficaria entre o cabeçalho e a caixa que faz scroll, e o cabeçalho deixava de ficar fixo.
- **Leitura de ecrã:**
  - a tabela tem `aria-rowcount`: as linhas de cabeçalho, mais todas as linhas depois de filtrar (com paginação, as de todas as páginas; em modo servidor, o `rowCount`), mais os detalhes abertos. Quando não há linhas, conta 1, a do estado vazio;
  - cada linha desenhada tem `aria-rowindex`, contado pela posição no modelo de linhas depois de ordenar e filtrar, e não pelo `row.index` dos `data`. Conta as páginas anteriores e os detalhes abertos acima dela. Um detalhe aberto é uma linha com o índice seguinte ao da sua.
- **Altura das linhas:** cada linha é medida (`measureElement`). Uma linha com o detalhe aberto é medida junto com o detalhe, que é o `<tr>` seguinte e está marcado com `data-expanded-detail`.
- **Sem `virtualize`:** não muda nada. Não há `aria-rowcount` nem `aria-rowindex`.
- **Aviso de desenvolvimento:** o aviso «mais de 500 linhas sem paginação» não aparece quando a tabela está virtualizada.

## Decisões tomadas fora do ticket

- **Espaçadores em vez de posicionamento absoluto:** as linhas visíveis ficam no fluxo normal da tabela, entre dois `<tr aria-hidden>` com a altura das linhas que não estão desenhadas. Assim, as larguras das colunas e o `layout` `auto`/`fixed` não mudam.
- **`initialRect` com a altura da caixa:** a tabela desenha linhas logo no primeiro render (e no servidor), antes de a caixa ser medida.
- **Só no `IGRPDataTable`:** o `IGRPServerDataTable` pagina no servidor, por isso fica sem a prop.

## Verificação

- **TDD:** o primeiro teste foi escrito antes do código e falhou pela razão esperada (não havia `aria-rowcount`). O jsdom não mede alturas, por isso o teste dá à caixa 600 px (`clientHeight`) e a cada linha 45 px (`offsetHeight`), como um browser faria.
- **Comandos:**

| Comando | Resultado |
|---|---|
| `test` do DS | passa (num corrida completa, o `build-pipeline.test.ts` passou do limite de 5 s com a máquina carregada; corrido à parte, passa, como nas ondas anteriores) |
| `lint` do DS | 0 erros; os 2 avisos já existiam (`useReactTable` em testes) |
| `typecheck` do DS | passa |
| `pnpm lint:i18n:framework` | sem textos escritos no código (o ticket não acrescenta textos) |

- **Browser:** com scroll de 30 000 px na story `Virtualized`, o cabeçalho ficou no topo da caixa, havia 31 linhas desenhadas, a primeira era a `aria-rowindex` 656 e a tabela tinha `aria-rowcount` 2001. O «Selecionar tudo» contou 2000 de 2000.
- **Axe do Storybook:** foi corrido em modo `--index-json` a partir de uma pasta fora do repositório, com um `test-runner.ts` temporário que fixa o tema e a largura e confirma os dois em cada story. Fez-se assim porque, dentro de `.claude/worktrees/…`, o `test-storybook` não encontra as stories. Ver o quadro em baixo.

O Storybook foi construído (`build-storybook`) e servido na porta 6106. O servidor de desenvolvimento recarregava as páginas a meio da corrida e dava falsos `__test is not defined`. O tema é mudado uma vez no `prepare`, pelo canal do Storybook (`updateGlobals`). O `postVisit` falha a story se o tema ou a largura não forem os pedidos.

A corrida final foi feita depois das correções da revisão:

| Passagem | Resultado | Stories da tabela de dados (incluindo `Virtualized`) |
|---|---|---|
| Tema claro, 1280 px | 554 de 555 passam; a falha é «The story was missing» (o servidor estático não entregou o ficheiro da story `MultiSelect › Controlled`) | passam todas |
| Tema claro, 375 px | 547 de 552 passam; as falhas são do mesmo tipo, ou timeouts | passam todas |
| Tema escuro, 1280 px | 522 de 555 passam; 29 stories falham por `color-contrast` | passam todas |
| Tema escuro, 375 px | 518 de 555 passam; as falhas são `color-contrast` | passam todas |

- **O contraste no escuro já falhava antes deste ticket.** O mesmo runner foi corrido na `refactor/ds-v3` (`a94c1d02`, sem o 19), com o Storybook construído e servido na porta 6206. No escuro a 1280 px, 30 stories falham por `color-contrast`. As 29 do ticket 19 estão todas nessa lista; a 30.ª (`DatePicker/Single › Default`) não chegou a correr no 19, por timeout. As falhas estão nos campos (URL, Color, Select, DatePicker), no Badge e no PageFooter. Exemplo: `#a3b1c2` sobre `#454e5b` dá 3,85:1.
- **Cabeçalho fixo dentro de um card,** visto no browser no tema escuro: fora do card, o fundo do cabeçalho é o `--background` (`oklch(0.1682 0.04 256.577)`); com um antepassado `data-slot="card"`, passa a ser o `--card` (`oklch(0.2525 0.0634 256.899)`). Com scroll de 20 000 px, o cabeçalho fica no topo da caixa.

## Revisão

Revisão (`code-review`, nível high), com 8 pontos, todos corrigidos:
- a linha de estado vazio tem `aria-rowindex` e conta no `aria-rowcount`;
- cada linha já não é medida em todos os renders: só enquanto o detalhe está aberto e no render em que fecha;
- a medição usa o `borderBoxSize` do `ResizeObserver` quando o tem;
- a tabela virtualizada tem o espaçador de 4 px no fundo, como a outra;
- um detalhe aberto tem `aria-rowindex` e conta no `aria-rowcount`, e as linhas abaixo dele avançam um índice;
- com paginação, o `aria-rowcount` dá o total e o `aria-rowindex` conta as páginas anteriores;
- o cabeçalho fixo usa `bg-card` dentro de um card;
- o markup do cabeçalho e do corpo é um só, dentro dos dois contentores (`tableRows`).

## O que fica para depois

- **Contraste no tema escuro fora da tabela:** já existia na `refactor/ds-v3` (ver «Verificação»). Pertence a outro ticket, não a este. As ondas anteriores registaram 554 de 554 no escuro, com uma configuração que já não existe.
- **Detalhes abertos noutras páginas:** com paginação, os detalhes abertos em páginas anteriores não entram no `aria-rowindex` da página atual, porque a tabela só percorre a página que mostra.
