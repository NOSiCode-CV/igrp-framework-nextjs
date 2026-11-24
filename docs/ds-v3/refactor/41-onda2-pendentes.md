# Pendentes da onda 2

**Data:** 24/11/2026 · **Branch:** `refactor/ds-v3-41-onda2-pendentes`, a partir da `refactor/ds-v3` (`2c914a1d`) · **Origem:** «O que ficou de fora» de [40-onda2-paginas.md](40-onda2-paginas.md)

Feito por 4 agentes em paralelo, cada um nos seus ficheiros, com revisão e acertos do coordenador.

## O que se fez

| Pendente | Como ficou |
|---|---|
| Separadores: «A carregar {secção}…» | Com `as="nav"`, o clique numa ligação seleciona-a logo (`data-selected`) e o painel mostra o esqueleto e o texto «A carregar {secção}…» até a rota chegar (o `value` muda). O `aria-current` fica na página real até lá. Um segundo clique substitui o primeiro; cliques com Ctrl ou do meio não contam. O texto visível veio de uma opção nova do `IGRPLoadingState`, `showLabel` (acerto do coordenador: o agente deixou o texto só para leitor de ecrã). |
| Separadores: medir a largura | Com `overflow="menu"`, uma fila invisível mede cada item e o botão «Mais secções»; um `ResizeObserver` mede a barra; ficam visíveis os que cabem. O `maxVisible` passa a teto. O item selecionado nunca vai para o menu (troca para o último lugar visível). No primeiro render, e sem `ResizeObserver` ou larguras, usa a divisão antiga. |
| Aviso ao sair: botão Voltar | Enquanto há alterações, o hook acrescenta uma entrada ao histórico com o estado do App Router copiado. O Voltar abre «Sair sem guardar?»: «Continuar a editar» repõe a entrada; «Sair sem guardar» recua mais uma vez. Ao gravar, a entrada sai em silêncio. O `beforeunload` não pergunta segunda vez depois de «Sair sem guardar». |
| Página de erro: estado HTTP dos erros de servidor | O `AppError` do `framework-next` aceita `status` (ou lê-o do erro que embrulha, como o `ApiClientError`) e põe-no no digest: `<id>-<status>\|<mensagem>`. Quem lê só a parte antes do `\|` continua igual, e os digests sem estado não mudam. O `statusFromDigest` do `next-ui` lê-o, e o `IGRPSegmentError` mostra a página do estado (por exemplo 503). |
| Fim de sessão: rascunho | `draftKey` + `getDraft`, ou `useIGRPSessionDraft` para formulários com o componente montado pelo framework: no fim, o rascunho fica em `localStorage` (`igrp:draft:<chave>`); `igrpReadDraft` e `igrpClearDraft` para o repor. O `getDraft` não deve incluir palavras-passe, segredos nem ficheiros. |
| Fim de sessão: avisos aos 2 min, 1 min e 30 s | Região `aria-live="polite"` dentro do diálogo, com «A sessão termina dentro de {time}.» |
| Fim de sessão: montado pelo framework | `sessionTimeout: { idleMinutes?, warnSeconds? }` na configuração (`igrpBuildConfig`, validado: `warnSeconds` ≥ 20 e menor que o tempo de inatividade). O `IGRPRootLayout` monta o `IGRPManagedSessionTimeout`: «Continuar sessão» renova a sessão (`update()` do `framework-next-auth/client`); o fim é um logout completo (`logoutUrl`, por omissão `/logout`, só caminhos da app). Desligado por omissão e nunca em modo de pré-visualização. |

## Riscos e o que continua de fora

- **Fim de sessão e SSO (decidido a 24/11/2026: logout completo):** o fim vai para `/logout`, que termina também a sessão no fornecedor de identidade, para uma sessão SSO ainda ativa não deixar a pessoa entrar logo sem palavra-passe. Perde-se o caminho de regresso; o rascunho fica guardado. O aviso de token expirado (`IGRPSessionWatcher`) continua a ir para `/login`, porque não é inatividade.
- **Erros de servidor:** só os erros lançados como `AppError` levam o estado. O código das páginas que lança o erro da API diretamente deve embrulhá-lo: `throw new AppError({ error })`. Os erros dos dados do layout vão para a fronteira de erro do próprio layout e não usam a página de estado.
- **Aviso ao sair:** o Avançar e um Voltar de várias páginas (menu do histórico) não são intercetados.
- **Configuração do template:** o `igrp.template.config.ts` do demo-v1 e o migrador não ligam o fim de sessão; nenhuma app o usa ainda.
- Nada foi visto num browser: larguras reais, o histórico com o App Router e o diálogo de fim de sessão estão por confirmar.

## Verificação

| Pacote | Testes | `typecheck` | `lint` |
|---|---|---|---|
| design system | 1763 passam | 0 erros | 0 erros |
| next-ui | 377 passam | 0 erros | 0 erros |
| framework-next | 423 passam | 0 erros | 0 erros |

`lint:i18n:framework`: sem textos fixos. Os testes novos falharam antes da mudança.
