# Superfícies como no canvas (área 4 da revisão)

**Data:** 23/11/2026 · **Branch:** `refactor/ds-v3-34-superficies-canvas`, a partir da `refactor/ds-v3` (`f980e063`) · **Origem:** área 4 de [30-revisao-canvas-identidades.md](30-revisao-canvas-identidades.md)

## O que mudou

| Parte | Antes | Agora (canvas) |
|---|---|---|
| `Card` | `ring-foreground/10`, raio 14, padding e espaço 24, `shadow-xs`, título 16/500 | borda `--border`, raio 12, padding 16 18, espaço 10, sem sombra, título 15 a negrito |
| `IGRPStatsCard` | raio 14, `shadow-sm` | raio 12, sem sombra |
| `Dialog`, `AlertDialog` | raio 14, padding 24, espaço 24; título 14/500 ou 18/500; descrição ≈ 1,43 | raio 12, padding 18, espaço 10; título 17/600; descrição 1,5 |
| Conteúdo de menu, select, popover | raio 8 | raio 10 |
| Item de menu e de select | 32 de altura, padding 8, espaço 8; desativado a 50 % | 36, padding 10, espaço 10; desativado em muted-fg |
| Item selecionado (rádio do menu, item do select) | só o visto | fundo accent, 600, barra de 2 px |
| Gráfico de barras vertical | raio 5 nos 4 cantos, espaço 30 %, sem linha de base | raio 4 só em cima, 14 px entre barras, linha de base `--border` |
| Gráfico de barras horizontal | raio 5 | raio 4 só na ponta do valor |
| Legenda do gráfico | quadrado 8, texto fg | quadrado 10 raio 2, texto muted-fg |
| `IGRPToaster` | `richColors` (pastéis do sonner), sombra e padding do sonner, título 500 | superfície do card, `--shadow-overlay`, padding 12 14, título 600, descrição 13 px muted; borda e ícone na cor do estado (borda a 35 %) |

## Decisões fora da revisão

- O valor `cardBorder="rounded-xl"` do `IGRPStatsCard` mantém o nome, porque é API pública; só o raio desenhado muda (12 px).
- O toast usa classes com `!`: o CSS do sonner tem mais especificidade do que um utilitário do Tailwind.
- Os itens com caixa de seleção (checkbox) num menu continuam só com o visto; o estado de fundo accent é só para a escolha única (rádio e select), como no canvas.
- A largura máxima do diálogo não muda: os 360 px do canvas são o tamanho do exemplo.
- O espaço de 16 px dentro do corpo do `IGRPModalDialog` fica, para os formulários.

## Verificação

| Comando | Resultado |
|---|---|
| `test` do design system | 1644 testes passam; os 6 novos (`canvas-identidades-superficies.test.tsx`) falharam antes da mudança |
| `lint`, `typecheck` | 0 erros |
| `lint:i18n:framework` | sem textos fixos |
| `drift:shadcn` | 54 sem mudanças no upstream |

O gráfico não tem teste novo: o `ResponsiveContainer` não desenha nada no jsdom, sem tamanho. Não corri o Storybook.

## Para depois (peças em falta)

- Card de métrica com sparkline, card «Precisa de atenção» e card de atalhos.
