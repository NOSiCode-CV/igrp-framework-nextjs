# Onda 3 do levantamento: tabela

**Data:** 24/11/2026 · **Branch:** `refactor/ds-v3-42-onda3-tabela`, a partir da `refactor/ds-v3` (`20fa8bf8`) · **Origem:** onda 3 de [38-levantamento-componentes.md](38-levantamento-componentes.md), com os quadros «Tabela de dados» e «Filtro por facetas» (Fundações) e «IGRPBulkActions» e «IGRPDataTable mobile» (Templates)

Feito por 2 agentes em paralelo (tabela; filtro por facetas), com revisão e acertos do coordenador.

## O que se fez

| Peça | Como ficou |
|---|---|
| Barra de seleção em lote | `bulkActions` no `IGRPDataTable`. Com linhas selecionadas, a barra fica no lugar da barra de ferramentas (que fica escondida, sem perder o estado): «{n} selecionados de {total}» em `role=status`, as ações (destrutivas no fim) e «Limpar seleção». O `onAction` recebe as linhas; se devolver `{ failed }`, essas ficam selecionadas e a barra diz «{n} não foram alterados» (com 1, «1 não foi alterado»). |
| Selecionar todos | Com a página inteira selecionada e mais linhas no total: «Selecionar todos os {total}». Dados no cliente: seleciona todas as linhas. Dados no servidor: chama `selectAllMatching.onSelectAll()`. |
| Tabela no telemóvel | `mobile="scroll"` (por omissão; a caixa passa a região com nome e foco, para deslizar com o teclado), `"cards"` (abaixo de 640 px, cada linha é um cartão: título `rowTitle`, pares `rótulo: valor` com `meta.mobileLabel`, estado `meta.mobileStatus` por baixo do título, checkbox e ⋯ nos cantos). O servidor desenha a tabela e os cartões e o CSS escolhe, por isso nada salta na hidratação; depois da hidratação fica só o que se vê, por isso nenhuma célula se desenha duas vezes. Com `virtualize`, os cartões também são virtualizados (`estimateCardHeight`, 120 px por omissão) e `"priority"` (`meta.priority` 3 some abaixo de `lg`, 2 abaixo de `md`). |
| Sombra de scroll | Nos lados da tabela com colunas escondidas aparece uma sombra (`data-scroll-start` / `data-scroll-end`), também na tabela virtualizada. É decoração: `aria-hidden`. |
| `IGRPFacetFilter` | Filtro por facetas sem tabela: lista com ✓ e `aria-selected` (sem checkbox), contagens `tabular-nums`, opção com 0 escolhível, «Limpar filtro», «N selecionados» a partir de 3, «Sem opções»; folha inferior em ecrã tátil com «Limpar» e «Mostrar {n} resultados». Com `searchable`, uma pesquisa por cima da lista (ignora maiúsculas e acentos; ↓ passa para a primeira opção; «Sem resultados»). A lista rola a partir de 288 px. |
| `IGRPDataTableFilterFaceted` | Passa a ser um adaptador sobre o `IGRPFacetFilter`, como o canvas pede: `showFilter` é a pesquisa, as contagens vêm das facetas da coluna, os valores numéricos mantêm o tipo. A lista passa a `aria-multiselectable` com `aria-selected` (antes `aria-checked`, por causa do cmdk). O `className` passa das opções para o botão. |

## Acertos do coordenador

- Depois de ver no Storybook: com 1 linha falhada, a barra dizia «1 não foram alterados». Chave nova `failedOne` nos três catálogos.
- `bulk-bar.tsx` e `use-leave-guard.tsx` usavam `try/finally`, que o React Compiler não sabe compilar; o teste «no widespread compiler bailouts» chegou ao limite (15). Retirei o `finally` nos dois.
- A história «Components/DataTable · With Client Filters» não tinha `filterFn: IGRPDataTableFacetedFilterFn` na coluna do estado, por isso «Active» também mostrava «Inactive». A referência já o exige; corrigi a história.
- Uma ação em lote que falhava com erro ficava por tratar (promessa rejeitada sem `catch`). Agora a seleção fica, aparece o texto do catálogo («Não foi possível concluir. Tente novamente.») e o erro vai para `reportError`. Teste novo.

## Decisões e o que ficou de fora

- `meta.mobileStatus` não estava no desenho: marca a coluna do estado que fica por baixo do título do cartão.
- Os cartões não mostram linhas expandidas.
- A região de scroll da tabela é uma paragem do Tab mesmo quando não há colunas escondidas.
- Numa caixa estreita num ecrã `lg` ou maior, as células quebram a meio das palavras (`wrap-anywhere`) em vez de deslizar. Já era assim antes.
- Com dados no servidor e «Selecionar todos», o `onAction` só recebe as linhas carregadas; a app usa o `onSelectAll` para saber que deve agir sobre todas.

## Verificação

| Comando | Resultado |
|---|---|
| `test` do design system | 1791 testes passam; os novos (ações em lote, telemóvel, filtro por facetas, pesquisa, cartões só uma vez, cartões virtualizados, sombra) falharam antes da mudança |
| `lint`, `typecheck` | 0 erros |
| `lint:i18n:framework` | sem textos fixos |

Visto no Storybook (histórias novas em `Horizon/DataTable v3`):

- Sombra: à direita no início, à esquerda depois de deslizar até ao fim.
- Cartões a 375 px: só os cartões no DOM, sem a tabela.
- Cartões virtualizados: 7 de 500 no DOM; no fim do scroll, o último (499) chega ao fundo.
- `IGRPFacetFilter` com pesquisa: «SUS» deixa só «Suspenso»; ↓ e espaço selecionam.
- Ações em lote: 2 selecionados, «Revogar» com 1 falhada deixa 1 selecionado.
- O filtro da tabela (adaptador) filtra e mostra a contagem no botão.

Não foi visto em ecrã tátil real nem com leitor de ecrã.
