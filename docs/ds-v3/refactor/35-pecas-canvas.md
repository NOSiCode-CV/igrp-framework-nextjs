# Peças em falta do canvas

**Data:** 23/11/2026 · **Branch:** `refactor/ds-v3-34-superficies-canvas` (com a área 4, ainda sem commit) · **Origem:** «O que falta no design system» em [30-revisao-canvas-identidades.md](30-revisao-canvas-identidades.md)

## O que se fez

| Peça | Como ficou |
|---|---|
| Barra de ferramentas da lista | `IGRPListToolbar` (linha com 10 px entre elementos, quebra em ecrãs estreitos), `IGRPListToolbarSearch` (lupa, ocupa o espaço livre, texto por omissão do catálogo) e `IGRPListToolbarSelect` («Departamento: Todos»). O botão «Filtros» é um `IGRPButton variant="outline"`. |
| Célula com duas linhas | `IGRPDataTableCellLink` aceita `description`: segunda linha a 12 px em muted-fg, fora da ligação. |
| Coluna numérica | `meta.numeric` na coluna: cabeçalho e células à direita, com `tabular-nums`. |
| Contador nos menus | `menuBadges` nos dados da barra lateral (`IGRPSidebarDataArgs`), indexado pelo `code` do menu; o `next-ui` mostra-o como pílula nos itens de topo. O `framework-next` já passa os dados de `getSidebarData()` tal como vêm. |
| Card de métrica | `IGRPMetricGrid` (2fr + 3×1fr, 12 px; empilha abaixo de `lg`) e `IGRPMetricCard` (rótulo-ligação em fg, valor 700 `tabular-nums`, 40 px com `emphasis`, legenda, sparkline em SVG na cor `--active-bar`). |
| Card «Precisa de atenção» | `IGRPAttentionCard`: linhas com ícone muted, texto e ação; separadas por borda; nada quando a lista vem vazia. |
| Card de atalhos | `IGRPShortcutsCard`: botões `outline` na largura toda, alinhados à esquerda; ligação com `href`, botão com `onClick`. |

## O que não se fez

- **Foco na linha da tabela.** O `IGRPDataTable` não tem clique na linha: a linha não faz nada por si. Dar-lhe foco criava uma paragem do Tab sem ação, o que piora o uso com teclado. Fica para quando a tabela tiver linhas que se abrem (por exemplo, uma prop `onRowClick`), com o comportamento de Enter e setas decidido.

## Decisões

- O contador não entra no `IGRPMenuItemArgs`: esse tipo descreve o menu do Access Management e serve também para o submeter (`IGRPMenuCRUDArgs`). O número é da app, por isso fica nos dados da barra lateral.
- O sparkline é um SVG próprio, decorativo (`aria-hidden`): o valor ao lado já diz o número. Não usa o recharts, que pesa mais e não desenha sem tamanho.
- Os títulos dos cards vêm sempre do consumidor; os componentes não têm texto fixo.

## Verificação

| Comando | Resultado |
|---|---|
| `test` do design system | 1651 testes passam; os 7 novos (`canvas-identidades-pecas.test.tsx` na tabela e no horizon) falharam antes da mudança |
| `test` do next-ui | 329 testes passam; o novo (`menus-badges.test.tsx`) falhou antes da mudança |
| `lint`, `typecheck` do design system e do next-ui; `build:next-types` | 0 erros |
| `lint:i18n:framework` | sem textos fixos |

Não corri o Storybook.
