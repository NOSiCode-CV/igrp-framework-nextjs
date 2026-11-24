# Onda 2 do levantamento: páginas e painéis

**Data:** 24/11/2026 · **Branch:** `refactor/ds-v3-40-onda2-paginas`, a partir da `refactor/ds-v3` (`1465c6c4`) · **Origem:** onda 2 de [38-levantamento-componentes.md](38-levantamento-componentes.md), com os quadros «Cabeçalho de página», «Separadores», «Diálogo de formulário», «Painel responsivo», «Erros» (Fundações) e «IGRPEntityHeader», «IGRPDetailPage», «IGRPListPage», «IGRPFormPage», «IGRPSettingsPage», «IGRPDashboardPage», «IGRPErrorPage», «IGRPSessionTimeout» (Templates)

As peças foram feitas por 6 agentes em paralelo, cada um nos seus ficheiros; os textos do catálogo e as exportações ficaram com o coordenador. Os modelos de página foram feitos no fim, sobre as peças.

## O que se fez

| Peça | Pacote | Como ficou |
|---|---|---|
| `IGRPListPage`, `IGRPDetailPage`, `IGRPFormPage`, `IGRPSettingsPage`, `IGRPDashboardPage` | DS | modelos que compõem as peças e tratam os estados da página (a carregar, vazio, sem resultados, erro, não encontrado) |
| `IGRPEntityHeader` | DS | avatar ou iniciais, h1, estado, identificador copiável («Copiado» em `role=status`), metadados em `<dl>`, ação primária sempre visível, secundárias em botão a partir de `sm` e no menu «Mais ações» no telemóvel, destrutivas sempre no menu, título editável |
| `IGRPInlineEdit` | DS | lápis «Editar {label}» → campo com Guardar/Cancelar; Enter grava, Esc cancela e devolve o foco; pendente; uma falha mostra o texto do catálogo |
| `IGRPPageHeader meta` | DS | linha por baixo do título |
| `IGRPTabs as="nav"` | DS | ligações com `aria-current`, barra de 2 px e peso 600; `overflow="menu"` + `maxVisible` para «Mais secções»; `badge` numérico como badge |
| `IGRPFormDialog`, `IGRPDialogFormFooter` | DS | tamanhos 440/560/720/960; «Sair sem guardar?» com `dirtyGuard`; fecho bloqueado enquanto grava; motivo do Guardar bloqueado; «Criar e adicionar outro»; ecrã inteiro no telemóvel; só o corpo faz scroll |
| `useIGRPLeaveGuard` | DS | aviso ao sair: ligações internas (clique intercetado antes do `next/link`) e fecho do separador (`beforeunload`); `confirmLeave()` para saídas por código |
| `IGRPUnsavedChangesBar`, `IGRPFormSection` | DS | barra fixa «Alterações por guardar»; secção com contagem de erros, nunca recolhida |
| `IGRPSettingsCard`, `IGRPSettingsNav` | DS | cartão com Guardar próprio, «Guardado {hora}» ou «Sem alterações», linha de só leitura; navegação de secções por ligações |
| `IGRPResponsivePanel` | DS | coluna fixa acima do ponto de quebra, Sheet a partir de 640 px, Drawer de baixo abaixo; um só estado; foco volta ao botão |
| `IGRPActivityFeed` | DS | 5 linhas com tempo relativo e «Ver auditoria completa» |
| `IGRPErrorPage`, `statusFromDigest` | next-ui | página por estado HTTP com a ação certa, referência copiável e foco no título; o `IGRPSegmentError` usa o estado quando o digest o traz |
| `IGRPSessionTimeout` | next-ui | aviso antes do fim da sessão por inatividade, contagem em `role=timer`, «Continuar sessão» / «Terminar sessão», partilhado entre separadores |

## Acertos do coordenador

- `IGRPInlineEdit` mostrava `error.message` quando a gravação falhava; passou ao texto do catálogo, e o erro vai para `reportError`.
- `IGRPActivityFeed` usava um `<a>` simples; passou a `IGRPLink`.

## O que ficou de fora

Resolvido em [41-onda2-pendentes.md](41-onda2-pendentes.md), exceto o que ali se diz.

- **Separadores:** «A carregar {secção}…» enquanto o painel novo carrega (falta um sinal de pendente) e `syncWithUrl`; o «Mais secções» usa um número fixo (`maxVisible`), não mede a largura.
- **Cabeçalho de entidade:** sem folha inferior no telemóvel para o menu «Mais ações»; sem estado a carregar próprio.
- **Diálogo de formulário:** o foco não vai para «o elemento lógico seguinte» quando o botão que abriu já não existe.
- **Aviso ao sair:** o botão Voltar do navegador não é intercetado.
- **Página de erro:** o `statusFromDigest` só lê os digests HTTP do Next. Os erros de servidor (`AppError` do `framework-next`) não levam estado, por isso um 500 ou 503 do servidor ainda não chega a esta página. Fica para uma mudança no `framework-next`.
- **Fim de sessão:** sem rascunho guardado (`draftKey`), sem anúncios aos 2 min, 1 min e 30 s, e sem ecrã «A sessão terminou» (é o `onExpire` da app). Fica separado do `IGRPSessionWatcher`; a app monta-o.
- **Painel inicial:** os modelos recebem as peças como slots; a app compõe os cartões.

## Verificação

| Comando | Resultado |
|---|---|
| `test` do design system | 1748 testes passam (72 novos nesta onda) |
| `test` do next-ui | 357 testes passam |
| `lint`, `typecheck` do design system e do next-ui | 0 erros |
| `lint:i18n:framework` | sem textos fixos |

Nada foi visto num browser nem no Storybook: os testes correm em jsdom, sem CSS. Os tamanhos, o telemóvel e os ecrãs baixos estão por confirmar.
