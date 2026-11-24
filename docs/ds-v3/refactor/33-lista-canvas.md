# Lista como no canvas (área 3 da revisão)

**Data:** 23/11/2026 · **Branch:** `refactor/ds-v3-33-lista-canvas`, a partir da `refactor/ds-v3` (`3c226559`) · **Origem:** área 3 de [30-revisao-canvas-identidades.md](30-revisao-canvas-identidades.md)

## O que mudou

| Parte | Antes | Agora (canvas) |
|---|---|---|
| Caixa da tabela | raio 8, sem fundo | raio 10 (`rounded-inner`), `bg-card` |
| Cabeçalho da tabela | 40, 14 px, fg | 38, 13/600, muted-fg |
| Célula | `p-3` (44 de altura) | 52 de altura, padding 0 12; estimativa da linha virtual 53 |
| `IGRPDataTableCellLink` | cor de ligação, 400, sublinhado a 45 %, seta | fg a 500, sublinhado `--input`, sem seta (`showIcon` passa a `false`) |
| Ícone de ações da linha | fg | muted-fg |
| Ícone do filtro de texto | `ListFilter` 12 px, muted a 80 % | `Search` 16 px, muted |
| `IGRPBadge` | `px-3`, 500 | `px-2`, 600 |
| Badge `soft` | fundo a 5 %, borda a 10 % (`secondary`: `bg-muted`, `border-border`) | sem borda, fundo `color-mix` da cor a 14 % com o card; `secondary` em muted-fg |
| Paginação numérica | «Página X de Y», botões só com ícone 36×36, página atual `outline` | «1–6 de 42» a 13 px, «Anterior» e «Seguinte» em texto com 30 de altura, páginas 30×30 raio 6, atual com borda `--input`, 700, sem fundo |
| Paginação por omissão | «1-6 de 42», 14 px, números em fg | «1–6 de 42», 13 px, muted-fg |

## Decisões fora da revisão

- O índigo não aparece no canvas. Com o fundo a 14 %, o texto ficava a 4,36:1 no claro; usa 10 % (4,60:1 no claro, 4,86:1 no escuro). Contrastes das outras cores a 14 %: entre 4,66:1 (sucesso no claro) e 12,87:1.
- Os botões «Anterior» e «Seguinte» da paginação numérica perdem o `aria-label`: o nome acessível é o texto visível. Chaves novas `dataTable.previous` e `dataTable.next` nos três catálogos.
- A paginação por omissão continua a ser a de anterior/seguinte com ícones; o canvas desenha a numérica.
- A célula usa `decoration-input!`: sem o `!`, a cor do sublinhado dependia da ordem entre o utilitário `link-underline` e o `decoration-input` no CSS gerado.

## Verificação

| Comando | Resultado |
|---|---|
| `test` do design system | 1638 testes passam; os 7 novos (`canvas-identidades-lista.test.tsx`) falharam antes da mudança; 2 testes antigos atualizados (texto do intervalo e nomes dos botões) |
| `lint`, `typecheck` | 0 erros |
| `lint:i18n:framework` | sem textos fixos |

Não corri o Storybook.

## Para depois (peças em falta)

- Barra de ferramentas da lista, célula com duas linhas, coluna numérica e foco na linha da tabela.
