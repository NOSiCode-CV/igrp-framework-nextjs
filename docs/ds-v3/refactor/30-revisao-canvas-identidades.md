# Revisão: canvas «Horizon · Identidades v3» contra o código

**Data:** 23/11/2026 · **Branch:** `refactor/ds-v3` (`c5596481`) · **Fonte:** os 6 quadros do canvas (Identidade, Paleta, Anel de foco, IGRPListPage, IGRPDashboardPage, Superfícies elevadas)

## Porque cada verificação encontrava algo novo

As verificações anteriores compararam os tokens (cores, foco, sombras), e esses batem certo. O canvas define também as medidas dos componentes: alturas, paddings, raios, pesos e estados. Os primitivos mantêm os valores por omissão do shadcn (raio 8, `px-2.5`, `font-medium`, `h-8`/`h-10`), por isso diferem do canvas em quase todos os componentes.

Esta revisão parte de uma lista de 38 pontos tirada dos 6 quadros, com todas as medidas, e verifica cada ponto no código. Lista: secção «Lista de verificação» no fim.

## Resultado

- **Coincidem:** todas as cores dos dois temas, o anel de foco (2 px + 2 px), a seleção da linha e do item ativo (fundo e barra de 2 px), as cores do gráfico (série única e pico), o fundo e a sombra das superfícies elevadas, o sublinhado das ligações, a checkbox (tamanho, raio, estados, parcial).
- **Diferem:** 59 linhas de medida ou estado, em 4 áreas (tabelas abaixo).
- **Faltam:** 11 peças que o canvas desenha e o design system não tem.

Valores com Tailwind v4: `--radius` = 10 px, `rounded-md` = 8 px, `rounded-xl` = 14 px.

### 1. Botões, campos, checkbox e foco

**Corrigida** em [31-controlos-canvas.md](31-controlos-canvas.md), exceto o foco na linha da tabela (área 3). O anel de foco num campo com erro fica vermelho, por decisão de 23/11/2026.

| Ponto | Canvas | Código |
|---|---|---|
| Raio do botão | 6 | 8 (`rounded-md`, `primitives/button.tsx:9`) |
| Padding do botão | 0 14 | 10; 8 do lado do ícone (`button.tsx:26`) |
| Espaço ícone–texto | 8 | 6 (`gap-1.5`) |
| Botão secundário: fundo | card, nos dois temas | `outline`: `bg-background` no claro, `bg-input/30` no escuro |
| Botão secundário: borda no claro | `--input` | `--border` |
| Secundário num diálogo | fundo transparente, borda `--input` | `outline` sem mudança (`dialog.tsx:98`, `alert-dialog.tsx:141`) |
| Raio do campo e do `InputGroup` | 6 | 8 |
| Fundo do campo | card | `IGRPInputText`: `bg-background`; escuro `bg-input/30` |
| Ícone à esquerda no campo | muted-fg | herda fg (`horizon/input/text.tsx:113`) |
| `InputGroup`: posição do ícone | 12 da margem, 8 até ao texto | 8 e 6 |
| `Input` em ecrã estreito | 14 px | 16 px abaixo de 768 px (`text-base md:text-sm`) |
| Campo e select com erro | só a borda destrutiva | mais um halo de 3 px `ring-destructive/20` |
| Select: padding | 0 12 | 10 / 8 |
| Select: raio e fundo | 6, card | 8, transparente (escuro `input/30`) |
| Checkbox por marcar: fundo | card | transparente (escuro `input/30`) |
| Traço do visto | 3 | 2 (`CheckIcon` sem `strokeWidth`) |
| Foco num campo ou checkbox com erro | cor do foco | o anel passa a destrutivo (`aria-invalid:outline-destructive`) |
| Foco na ligação | raio 3 | `IGRPLink` raio 0; `Button` `link` raio 8 |
| Foco na linha da tabela | anel | a linha não recebe foco |
| Erro de escrita | — | `"bg-backsground"` em `horizon/input/checkbox.tsx:101` e `horizon/input/switch.tsx:173` |

### 2. Barra lateral, barra de topo e cabeçalho de página

**Corrigida** em [32-estrutura-canvas.md](32-estrutura-canvas.md), exceto o contador nos menus do next-ui (peças em falta).

| Ponto | Canvas | Código |
|---|---|---|
| Barra lateral: padding e espaço | 14 10, 12 | 8 (`p-2` no Header e no Group), 8 |
| Cabeçalho da barra lateral | 32 de altura, padding 0 6, nome a negrito em fg | botão `size="lg"` de 48, nome 500 em sidebar-fg e uma linha de descrição (`next-ui/templates/app-switcher.tsx:98`) |
| Item da navegação | 36 de altura, padding 0 10, espaço 10, ícone 18 | 32, 8, 8, 16 (`primitives/sidebar.tsx:443`) |
| Espaço entre itens | 2 | 4 |
| Item ativo: peso | 600 | 500 (`next-ui/templates/menus/utils.ts:133`) |
| Item ativo: barra | altura toda do item | 20 px (`inset-y-1.5`) |
| Contador no item | pílula, fundo muted, fg 12/600 | os menus do next-ui não o mostram; o `SidebarMenuBadge` tem raio 8, sem fundo, 500 |
| Barra de topo | 52 de altura, padding 0 20, fundo card, texto muted-fg | 65, 16/8, `bg-background`, texto fg (`header-parts.tsx:158`) |
| Breadcrumb | «Início» em texto; atual a 500 | ícone de casa (texto só para leitor de ecrã); atual a 400 |
| Botões de ícone no topo | muted-fg | fg |
| Avatar | 30, iniciais fg 12/600, sem sombra | 32, iniciais muted-fg 12/400, `shadow-md` |
| Área de conteúdo | padding 20 24 24, espaço 16 | `p-4`, sem espaço (`next-ui/providers/root-full.tsx:57`) |
| Título da página | 22/700, -0,01em, fg | 24 (30 em `lg`), -0,025em, `text-link` (`horizon/typography/headline.tsx:87`) |
| Descrição da página | muted-fg, 2 abaixo do título | `text-link`, 4 abaixo |
| Ação da página | alinhada com a linha do título | centrada no bloco título + descrição |

### 3. Lista: barra de ferramentas, tabela, badge e paginação

**Corrigida** em [33-lista-canvas.md](33-lista-canvas.md), exceto a barra de ferramentas, a célula com duas linhas e a coluna numérica (peças em falta).

| Ponto | Canvas | Código |
|---|---|---|
| Barra de ferramentas da lista | pesquisa flex-1 com ícone de lupa, select «Departamento: Todos», botão secundário «Filtros», espaço 10 | não há componente; a fila de filtros do `IGRPDataTable` tem pesquisa `min-w-60`, ícone `ListFilter` 12 px, select sem prefixo, espaço 12/8 |
| Caixa da tabela | raio 10, fundo card | raio 8, sem fundo (`data-table/index.tsx:661, 672`) |
| Cabeçalho da tabela | 38 de altura, 13 px, muted-fg | 40, 14 px, fg (`primitives/table.tsx:50`) |
| Linha | 52 de altura, padding 0 12 | 44 (`p-3` em volta) |
| Célula principal | nome em fg a 500, sublinhado `--input`, sem ícone, e-mail 12 px muted-fg por baixo | `IGRPLink` em `text-link` a 400, sublinhado a 45 %, com seta; sem segunda linha |
| Coluna numérica | à direita, `tabular-nums` | não há opção |
| Ícone de ações da linha | muted-fg | fg (`action-dropdown-menu.tsx:320`) |
| Badge de estado (`soft`) | padding 0 8, 600, fundo `color-mix` a 14 % com o card, sem borda | `px-3`, 500, fundo a 5 %, borda a 10 %; «Inativo» com `bg-muted` e borda |
| Paginação: intervalo | «1–6 de 42», 13 px muted-fg, à esquerda | «1-6 de 42», 14 px, números em fg, ao meio |
| Paginação: anterior e seguinte | botões com texto, 30 de altura | só ícone, 36×36 com borda, mais primeira e última |
| Paginação: números | 30×30, raio 6 | 36×36, raio 8 |
| Paginação: página atual | borda `--input`, 700, sem fundo | `outline`: borda `--border` no claro, fundo e sombra, 500 |

### 4. Painel, cards, gráfico e superfícies elevadas

**Corrigida** em [34-superficies-canvas.md](34-superficies-canvas.md), exceto o card de métrica, o card «Precisa de atenção» e o card de atalhos (peças em falta).

| Ponto | Canvas | Código |
|---|---|---|
| Card | borda 1 px `--border`, raio 12, padding 16 18, espaço 10, sem sombra, título 15 a negrito | `ring-foreground/10`, raio 14, 24/24, espaço 24, `shadow-xs`, título 16/500 (`primitives/card.tsx:12, 37`) |
| `IGRPStatsCard` | raio 12, sem sombra | raio 14, `shadow-sm` |
| Gráfico de barras | raio 4 4 0 0, linha de base `--border`, espaço 14 | raio 5 nos 4 cantos, sem linha de base, espaço 30 % |
| Legenda do gráfico | quadrado 10×10 raio 2, texto muted-fg | 8×8, texto fg |
| Menu | raio 10 | 8 (dropdown, select e popover) |
| Item do menu | 36 de altura, padding 0 10, espaço 10 | 32, 8, 8 |
| Item do menu selecionado | fundo accent, 600, barra de 2 px | só um visto |
| Item do menu desativado | muted-fg | `opacity-50` |
| Diálogo | raio 12, padding 18, espaço 10 | raio 14, 24, 24 (modal: mais 16 no corpo) |
| Título do diálogo | 17/600 | `Dialog` 14/500; `AlertDialog` 18/500 |
| Descrição do diálogo | altura de linha 1,5 | ≈ 1,43 |
| Toast | fundo popover, borda da cor do estado a 35 %, `--shadow-overlay`, padding 12 14, ícone na cor do estado, título 600, descrição muted-fg | `richColors` ligado: cores pastel do sonner, sombra e padding do sonner (16), título 500 |

## O que falta no design system

**Feito** em [35-pecas-canvas.md](35-pecas-canvas.md), exceto o foco na linha da tabela (a tabela não tem clique na linha). Os pontos 9 e 11 ficaram nas áreas 4 e 3.

1. Barra de ferramentas da lista (pesquisa, select com prefixo, botão «Filtros»).
2. Célula principal com duas linhas (nome e e-mail).
3. Opção de coluna numérica (à direita, `tabular-nums`).
4. Variante de ligação em fg com sublinhado `--input` (nomes da tabela e rótulos das métricas).
5. Card «Precisa de atenção».
6. Card de métrica: grelha 2fr + 3×1fr, valor de 40 px, legenda, sparkline.
7. Card de atalhos (botões secundários largos, alinhados à esquerda).
8. Contador nos itens da barra lateral.
9. Estado selecionado nos itens de menu e de select.
10. Foco na linha da tabela.
11. Paginação com «Anterior» e «Seguinte» em texto.

## Verificação

Leitura do código, sem renderizar. Confirmei à mão 10 dos pontos (raio do botão, card, barra de topo, cor do `IGRPLink`, tint do badge, `richColors`, a gralha `bg-backsground`, altura do cabeçalho da tabela, padding do `<main>`, cor do título da página).

Por confirmar no browser: a ordem entre `hover:bg-muted/50` e a seleção na linha da tabela; a cor da borda depende da regra `* { border-border }` de cada app.

## Lista de verificação

Os 38 pontos, com os valores do canvas, estão na secção anterior de cada área. Itens 1–8: botões, campos, checkbox, foco. 9–18: barra lateral, topo, cabeçalho. 19–28: lista. 29–38: painel e superfícies.
