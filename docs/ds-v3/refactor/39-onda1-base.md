# Onda 1 do levantamento: peças base

**Data:** 24/11/2026 · **Branch:** `refactor/ds-v3-39-onda1-base`, a partir da `refactor/ds-v3` (`52e583d8`) · **Origem:** onda 1 de [38-levantamento-componentes.md](38-levantamento-componentes.md), com o desenho dos quadros «Estado vazio», «A carregar», «Erros», «Confirmações», «Estado da entidade», «Ações por linha» (Fundações) e «IGRPListToolbar» (Templates)

## O que se fez

| Peça | Como ficou |
|---|---|
| `IGRPEmptyState` | 4 casos (primeira vez, sem resultados, tudo tratado, ainda sem dados), cada um com ícone, título (h3 por omissão), explicação e ação; a ação ocupa a largura toda no telemóvel, com 44 px |
| `IGRPLoadingState` | spinner (14/20/32 px) ou esqueletos com a forma de lista, tabela, detalhe, árvore ou cartões; «A carregar {objeto}…» em `role=status`; nada antes de 300 ms; ao fim de 10 s, mensagem e «Cancelar»; `motion-reduce:animate-none` |
| `IGRPInlineError` | `role=alert`, mensagem pública, «Tentar novamente» → «A tentar…», referência «ref. …», detalhe técnico recolhido |
| Estados do `IGRPDataTable` | `loading` (esqueleto com as colunas reais), `error` (por cima da tabela, as linhas ficam), `emptyState` (no lugar do texto «não encontrado») |
| Confirmação por escrita | `IGRPAlertDialog confirmText`: ação `aria-disabled` e focável até o texto coincidir (maiúsculas incluídas, sem espaços à volta), `autocomplete="off"`, botão Copiar, mensagem só depois de sair do campo ou ao confirmar; o texto fica depois de uma falha |
| Motivo | `IGRPAlertDialog reason="optional" \| "required"`; obrigatório bloqueia a ação com «Indique o motivo.»; o `onAction` recebe `{ reason }` |
| `IGRPStatusBadge` | mapa da plataforma (ativo → sucesso, inativo → neutro, pendente → info, expirado → aviso, eliminado e com erro → destrutivo, concluído → sucesso, atenção → aviso), rótulo do catálogo com feminino, ponto e texto; `statusMap` para estados da app; desconhecido → «—» |
| `IGRPRowActions` | menu ⋯ «Ações para {nome}», destrutivas no fim depois de um separador, desativadas com o motivo (visível e em `aria-describedby`), botão direto com uma só ação, folha inferior em ecrã tátil |
| `IGRPListToolbar` | slots `search`, `filters` (num Drawer abaixo de `sm`, aberto por «Filtros (n)»), «Limpar filtros» só com filtros ativos, `viewToggle`, «3 de 18 clientes» em `role=status` |

## Decisões fora do desenho

- O catálogo só tem textos simples: o feminino do estado fica em chaves `…F` (`activeF: "Ativa"`).
- A página de erro por estado HTTP (`IGRPSegmentError`) e o `IGRPSessionTimeout`, desenhados no quadro «Erros», ficam para a onda 2, porque são do chrome (`next-ui`).
- O `IGRPDataTableDropdownMenu` da tabela ainda não usa o `IGRPRowActions` por dentro, como o canvas pede; continua com a sua lógica.
- O `onAction` do `IGRPAlertDialog` passa a receber um argumento; as funções sem parâmetros continuam a funcionar.

## Verificação

| Comando | Resultado |
|---|---|
| `test` do design system | 1676 testes passam; os 21 novos (estados, confirmação, estado e ações, estados da tabela, barra da lista) falharam antes da mudança |
| `lint`, `typecheck` | 0 erros |
| `lint:i18n:framework` | sem textos fixos |

Não corri o Storybook nesta onda.
