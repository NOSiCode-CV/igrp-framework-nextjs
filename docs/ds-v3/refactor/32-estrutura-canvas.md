# Estrutura da app como no canvas (área 2 da revisão)

**Data:** 23/11/2026 · **Branch:** `refactor/ds-v3-32-estrutura-canvas`, a partir da `refactor/ds-v3` (`987ab52e`) · **Origem:** área 2 de [30-revisao-canvas-identidades.md](30-revisao-canvas-identidades.md)

## O que mudou

| Parte | Antes | Agora (canvas) |
|---|---|---|
| Barra lateral | padding 8, 8 entre blocos | padding 14 10, 12 entre o cabeçalho e cada grupo; 8 dos lados quando recolhida em ícones |
| Item da navegação (`SidebarMenuButton`) | 32 de altura, padding 8, espaço 8, ícone 16 | 36, padding 0 10, espaço 10, ícone 18 |
| Espaço entre itens | 4 | 2 |
| Item ativo | 500, barra com 6 px de margem em cima e em baixo | 600, barra na altura toda |
| Contador (`SidebarMenuBadge`) | raio 8, sem fundo, 500 | pílula, fundo muted, fg 12/600 |
| Cabeçalho da barra lateral (app) | 48 de altura, imagem 32, nome 500 e descrição | 32, imagem 20, nome a negrito em fg, sem descrição |
| Barra de topo | 65 de altura, padding 16/8, `bg-background`, texto fg | linha de 52, padding 0 20, `bg-card`, texto e botões de ícone em muted-fg |
| Breadcrumb | 12 px, casa como ícone, página atual a 400 | 14 px, «Início» em texto, página atual a 500 |
| Avatar no topo | 32, iniciais muted 12/400, sombra | 30, iniciais fg 12/600, sem sombra |
| Área de conteúdo (`<main>`) | `p-4` | padding 20 24 24, coluna com 16 entre blocos |
| `IGRPPageHeader` | título `text-link` a 24/30 px, -0,025em; descrição `text-link`, 4 abaixo; ação centrada | título fg a 22 px, -0,01em; descrição muted, 2 abaixo; ação alinhada em baixo |

## Decisões fora da revisão

- O rótulo da primeira migalha passou a ser visível. O texto pt-PT muda de «Página inicial» para «Início», como no canvas; o fr muda para «Accueil». O en fica «Home».
- O cabeçalho da barra lateral perde a linha da descrição da aplicação. O nome e o menu de troca de aplicação ficam.
- O título do `IGRPPageHeader` muda só no cabeçalho de página. O `IGRPHeadline` usado noutros sítios continua em `text-link`.
- Com a barra recolhida em ícones, o item tem 32 px e o ícone 18 px; o padding passa a 7 px para o ícone caber.
- O `<main>` passa a coluna com 16 px entre blocos. Uma página com um só bloco não muda; uma com vários fica com 16 px entre eles.

## Verificação

| Comando | Resultado |
|---|---|
| `test` do design system | 1631 testes passam; os 5 novos (`canvas-identidades-estrutura.test.tsx`) falharam antes da mudança |
| `test` do next-ui | 328 testes passam; os 4 novos falharam antes da mudança |
| `lint`, `typecheck` do design system e do next-ui | 0 erros |
| `lint:i18n:framework` | sem textos fixos |

Não corri o Storybook nem o e2e.

## Para depois

- Os menus do next-ui não mostram contador: os dados do menu não têm esse campo (fica nas peças em falta).
