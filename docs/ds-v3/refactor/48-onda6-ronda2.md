# Onda 6 do levantamento, 2.ª ronda: peças grandes

**Data:** 25/11/2026 · **Branch:** `refactor/ds-v3-48-onda6-ronda2`, a partir da `refactor/ds-v3` (`315c9025`) · **Origem:** onda 6 de [38-levantamento-componentes.md](38-levantamento-componentes.md), com os quadros «Histórico», «Caixa de trabalho», «Assignment», «Dossiê», «Comprovativo» e «TreeView» (Templates) e T18, T06, M06 e O1 (Application Center)

**Decisões do pedido (24/11/2026):** a `IGRPSortableList` usa o arrastar nativo do browser e o teclado, sem biblioteca. O QR usa a biblioteca `qrcode` 1.5.4, com a versão fixa (e `@types/qrcode` 1.5.6 só em desenvolvimento).

Feito por 6 agentes em paralelo, um por peça. Antes, o coordenador instalou a `qrcode` e pôs as exportações. Desta vez, cada agente acrescentou o seu próprio grupo ao catálogo, com um cadeado de diretório (`mkdir`) para nunca haver 2 a editar os catálogos ao mesmo tempo. No fim, o coordenador confirmou que os 6 grupos estão nos 3 catálogos, reviu o trabalho e viu tudo no Storybook.

## O que se fez

| Peça | Como ficou |
|---|---|
| `IGRPChangeDiff` | O antes e depois de cada campo: o valor antigo riscado (`<del>`), o novo (`<ins>`), e «antes:»/«depois:» para o leitor de ecrã. Um valor vazio lê «(vazio)». |
| `IGRPAuditLog` | Eventos agrupados por dia, com avatar, quem, o quê, sobre quê, «Motivo: …» e «Ver alterações», que abre o `IGRPChangeDiff`. `variant="entity"` mostra o histórico de uma entidade, e `"page"` a página de auditoria. Tem «Exportar» e «Ver mais», e os estados a carregar, erro e vazio. Os filtros entram por `toolbar`, e a ligação ao URL é da app. |
| `IGRPSplitView` | Lista e detalhe lado a lado a partir de 1024 px. Abaixo disso aparece um painel de cada vez, com «Voltar à lista». Só com CSS, por isso o servidor e o browser desenham o mesmo. |
| `IGRPWorkQueue` | A caixa de trabalho sobre o `IGRPSplitView`. A lista é uma `listbox` com ↑/↓/Home/End, e Enter abre o pedido. Abrir um pedido sem técnico atribui-o a quem o abre, como diz o quadro: mostra «A atribuir a si…», e se falhar mostra o erro e «Atribuir a mim». Um pedido de outra pessoa mostra «{nome} está a tratar», com um cadeado, e o detalhe recebe `locked`. |
| `IGRPCaseFile` | O dossiê: o cabeçalho da entidade e os separadores (navegação quando todos têm `href`). O histórico fica numa coluna lateral de 360 px a partir de `xl`, e por baixo em ecrãs menores. |
| `IGRPCaseFileNotes` | As notas só se leem; não há editar nem apagar. «Nota nova» acrescenta uma nota: se vier vazia diz «Escreva a nota.», e se falhar a gravação mantém o texto e diz «A nota não foi guardada. Tente de novo.». |
| `IGRPCaseFileDocuments` | A lista de documentos, com abrir e «Descarregar {nome}», e tamanhos como «184 kB» ou «1,2 MB». |
| `IGRPQRCode` | O QR em SVG, gerado pela `qrcode` de forma síncrona, por isso também sai no servidor e imprime nítido. Tem a margem de 4 módulos e `role="img"` com nome. |
| `IGRPReceipt` | O comprovativo A4: emissor, título, número, os dados numa `dl`, o QR com o URL de verificação, o código agrupado («7KQ4-2MZP-9TXA»), a data em hora de Cabo Verde, e «Imprimir». A impressão usa `@page` A4, e «número · Página n de m» repete-se em todas as páginas, na margem. `status="void"` mostra «Anulado». `variant="verification"` é a página pública: válido, anulado ou não encontrado, sem os dados do titular. |
| `IGRPSortableList` | Reordenar sem biblioteca. Com o rato, arrasta-se pela pega, com uma linha que mostra onde a linha vai ficar. Com o teclado: espaço levanta, as setas movem, espaço larga e Esc cancela, e cada passo é anunciado. No toque e como alternativa, o menu ⋯ tem «Mover para cima» e «Mover para baixo». A função `igrpMoveItem` é exportada. |
| `IGRPTreeView` | Com `actions` ou `onReorder`, a árvore passa a `treegrid`, com o nome e as ações ⋯ em células. Shift+F10 abre o menu, e Alt+↑/↓ reordena entre irmãos, com a posição anunciada. Tem contagens por nó (`IGRPCount`), `loading` e `emptyState`. Sem ações, fica `tree`, como antes. |

## Acertos do coordenador

- **Comprovativo no tema escuro:** impresso a partir do tema escuro, saía com texto claro em papel branco; e no ecrã o QR ficava claro em fundo escuro, que alguns leitores não leem. Criei os tokens `--paper` (branco) e `--ink` (Basalto #0F2236), iguais nos 2 temas, para o que se imprime ou se lê com a câmara. O QR é sempre `bg-paper text-ink`, e na impressão o comprovativo e tudo o que tem dentro passam a tinta em papel. Teste novo.
- **Exportações:**
  - As do dossiê, que foi dividido em 3 componentes.
  - O `igrpMoveItem`, para outras listas o poderem usar.
- **Separadores, visto com o axe:** no dossiê, o separador inativo lia #6c7885 sobre o fundo da página, 4,27:1, abaixo de 4,5:1. O primitivo `Tabs` usava `text-foreground/60`, cujo contraste depende do que está por trás. Passou ao token do texto secundário (`text-muted-foreground`, 6,41:1), que o tema escuro já usava. Vale para todos os separadores. Teste novo.
- **Catálogos:** um agente correu o Prettier nos catálogos fora do cadeado. Confirmei que os 6 grupos (`auditLog`, `workQueue`, `caseFile`, `receipt`, `sortableList`, `treeView`) estão nos 3 catálogos, e o teste de paridade passa.

## Decisões e o que ficou de fora

- **Auditoria:**
  - É sempre uma lista, mesmo na página de auditoria, onde o quadro mostra uma tabela; se a página precisar da tabela, a app usa o `IGRPDataTable`.
  - O título do dia mostra sempre a data, e não «Hoje», para o servidor e o browser não desenharem textos diferentes perto da meia-noite.
  - A hora não mostra os segundos.
  - Quantos registos entram na exportação é da app.
- **Caixa de trabalho:**
  - As linhas não reutilizam o `IGRPTaskCard`, porque têm botões e ligações que não podem estar dentro de uma `option`.
  - Ficaram de fora as vistas, as ações em lote, as teclas de uma letra e a atribuição ao abrir a partir do URL.
- **Dossiê:** ficaram de fora a gaveta do histórico entre 1024 e 1280 px, o «Juntar documento» e o «Ver todos».
- **Comprovativo:**
  - «Página n de m» só sai no Chrome e no Edge (caixas de margem de `@page`); o Firefox e o Safari não as imprimem.
  - Esconder a navegação da app ao imprimir é da app.
  - A hora sai «10:43», como o `Intl` a escreve, e não «10h42».
  - O formulário para escrever o código de verificação é da app.
- **Lista reordenável:**
  - Sair com Tab enquanto o item está levantado não cancela.
  - Se o mesmo anúncio se repetir, um leitor de ecrã pode não o ler outra vez.
- **Árvore:**
  - Mudar de nível com o teclado e arrastar com o rato ficaram de fora, porque precisam de uma API para mudar o pai.
  - O ⋯ não cresce para 44 px.

## Verificação

| Comando | Resultado |
|---|---|
| `test` do design system | 2084 testes passam (71 novos) |
| `typecheck`, `lint` | 0 erros |
| `lint:i18n:framework` | sem textos fixos |

Visto no Storybook (histórias novas em `Horizon/Domain v3 Round 2`):

- **Comprovativo:** sai como no canvas, com o QR, o código agrupado e o rodapé com o número.
- **Lista reordenável:** com o teclado, num browser real, espaço levanta «Início» («Início levantado. Posição 1 de 4.»), 2 setas para baixo anunciam as posições, e espaço larga («Início largado na posição 3 de 4»). A ordem muda e o foco fica na pega.
- **Árvore:** é `treegrid`. Shift+F10 abre o menu («Editar», «Mover para cima», «Mover para baixo»), e Alt+↓ move «Recursos Humanos» e anuncia «Posição 2 de 3 em NOSi.». As contagens dizem «12 itens» e «99+».
- **Caixa de trabalho:** ↓ passa ao pedido seguinte. Enter num pedido sem técnico mostra «A atribuir a si…» e abre o detalhe.
- **Acessibilidade:** o axe (WCAG 2 A/AA) não encontrou violações nas 7 histórias, nos 2 temas, depois da correção dos separadores.
- **375 px:** nenhuma das 7 transborda.

**Verificado à mão pelo utilizador (25/11/2026), no Storybook:**
- **Arrastar com o rato:** «Início» arrastado pela pega para «Relatórios»: aparece a linha que mostra onde a linha vai ficar, e a ordem muda.
- **Leitura do QR:** o telemóvel leu o QR no ecrã e abriu `https://entidade.cv/verificar/7KQ42MZP9TXA`, também com o tema escuro.
- **Impressão:** guardado em PDF A4 no Chrome. O botão «Imprimir» não sai na folha, o rodapé diz «CMP-2026-000142 · Página 1 de 1», e o texto e o QR saem escuros sobre branco, também a partir do tema escuro.

**Não verificado:** um leitor de ecrã real e um ecrã tátil.
