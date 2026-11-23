# 02: Identidade Atlântico como no canvas

**Data:** 23/11/2026 · **Branch:** `refactor/ds-v3-26-identidade-canvas`, a partir da `refactor/ds-v3` (`3fe8c8fb`), por commitar · **Canvas:** «Horizon · Identidades v3» (Atlântico · Paleta, Anel de foco, IGRPDashboardPage)

## O que se fez
A comparação do canvas com o `tokens.css` encontrou quatro diferenças. Três foram aplicadas como o canvas as aprova; o símbolo fica como está, por decisão do utilizador (é um ficheiro da app, não do design system).

- **Hover do primário:** token novo `--primary-hover`, #01306C no claro (mais escuro) e #0B4FB0 no escuro (mais claro). O botão e o badge `default` usam-no em vez de `bg-primary/80` e `/90`.
- **Controlos marcados no escuro:** `--control-checked` volta ao Atlântico, com marca branca e o contorno #5F86C6. Isto reverte a decisão de 22/11/2026 (Névoa com marca #040F20). O switch ganha `data-checked:border-control-checked-border`: sem ele, a calha marcada tinha 1,56:1 sobre o card.
- **Gráficos de uma série:** tokens novos `--chart-single` (#5F86C6) e `--chart-peak` (Atlântico no claro, Céu #BCD3F5 no escuro). `createChartConfig` dá `--chart-single` a uma série sem cor; o `IGRPVerticalBarChart` pinta a barra mais alta com `--chart-peak` (`highlightPeak`, por omissão `true`), pela função `chartPeakIndex`.

## Verificação
| Comando | Resultado |
|---|---|
| `test` do design system | 135 ficheiros, 1603 testes passam |
| `typecheck` e `lint` do design system | passam; 0 erros, os 2 avisos de sempre |
| `pnpm lint:i18n:framework` | sem textos no código |
| `drift:shadcn` | sem mudanças a montante |

O `tokens-contrast.test.ts` passa a exigir os valores do canvas: 3:1 para o contorno do controlo marcado, `--chart-single` e `--chart-peak` sobre o card, e 4,5:1 para o texto sobre `--primary-hover`.

## O que fica para depois
- Nada foi visto num browser. A cor da barra do pico só está testada pela função `chartPeakIndex`: o jsdom não desenha as barras do Recharts (a animação começa com altura 0).
- O pico só existe no gráfico de barras vertical; o horizontal não o tem, porque o canvas não o mostra.
- `DESIGN.md` e `.interface-design/system.md`, na raiz do workspace, foram alinhados mas não commitados.
