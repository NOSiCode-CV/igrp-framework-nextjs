# Componentes que faltam no design system (levantamento dos canvas)

**Data:** 23/11/2026 · **Fonte:** os canvas «Horizon DS v3 — Fundações e componentes» (55 quadros), «Horizon — Templates v3» (21) e «Application Center v3» (33), comparados com `design-system/src`, `framework/next-ui/src` e `framework/next/src`.

O levantamento não conta diferenças de estilo: essas estão em [30-revisao-canvas-identidades.md](30-revisao-canvas-identidades.md). Só conta peças reutilizáveis que não existem, ou existem em parte. Os 3 levantamentos foram feitos por leitura do código e por pesquisa; confirmei à mão as faltas de `IGRPEmptyState`, confirmação por escrita, aviso ao sair da página e cabeçalho de entidade.

Tamanho: **P** (uma prop ou um componente pequeno), **M** (componente novo com estados), **G** (vários componentes ou uma dependência nova).

## Onda 1: base, usada em quase todos os ecrãs

**Feita** em [39-onda1-base.md](39-onda1-base.md).

| Peça | O que falta | Canvas | Mais próximo hoje | Tamanho |
|---|---|---|---|---|
| `IGRPEmptyState` | Estado vazio com 4 casos (primeira vez, sem resultados, tudo feito, ainda sem dados), cada um com a ação seguinte | os 3 | primitivo `Empty` | P |
| `IGRPLoadingState` | Esqueletos com a forma de lista, tabela, detalhe ou árvore; «A carregar {objeto}…» em `role=status`; ao fim de 10 s, mensagem e «Cancelar» | Fundações, Application Center | `Skeleton`, `IGRPLoadingSpinner` | M |
| `IGRPInlineError` | Erro numa secção ou diálogo: mensagem, «Tentar novamente» com estado pendente, referência, detalhe técnico opcional | os 3 | `IGRPAlert` (sem ação); a app tem um `inline-error.tsx` próprio | P |
| Estados do `IGRPDataTable` | `loading`, erro com nova tentativa e vazio, com as 3 peças acima | os 3 | só `isLoading` no `IGRPServerDataTable` | P |
| Confirmação por escrita | `IGRPAlertDialog` com «Escreva CODE para confirmar»: a ação só fica ativa quando o texto coincide | os 3 | `IGRPAlertDialog` (já tem pendente e erro) | P |
| Motivo na confirmação | Campo «motivo» obrigatório ou opcional, que vai para a auditoria | Templates, Application Center | `IGRPAlertDialog` + `children` | P |
| `IGRPStatusBadge` | Estado → tom → texto do catálogo (com masculino e feminino), com ponto | Fundações, Application Center | `IGRPBadge dot` | P |
| `IGRPRowActions` fora da tabela | O menu ⋯ da linha para árvores e cartões (nome «Ações para {nome}», grupo destrutivo, motivo de um item desativado) | Fundações | `IGRPDataTableRowActionsCell` (só dentro da tabela) | P |
| Barra de ferramentas da lista (resto) | Número de filtros ativos, «Limpar filtros», «3 de 18» em `role=status`, troca de vista, filtros num Drawer abaixo de `sm` | Templates | `IGRPListToolbar` | M |

## Onda 2: páginas e painéis

**Feita** em [40-onda2-paginas.md](40-onda2-paginas.md).

| Peça | O que falta | Canvas | Mais próximo hoje | Tamanho |
|---|---|---|---|---|
| `IGRPEntityHeader` | Avatar ou iniciais, h1, badge de estado, identificador copiável, linha de metadados, ações (primária, secundária, ⋯; a 375 px só a primária), título editável | os 3 | `IGRPPageHeader` | M |
| `IGRPInlineEdit` | Editar um nome no lugar (lápis → campo + Guardar/Cancelar) | Application Center | `IGRPInputText` | P |
| Separadores como navegação | `IGRPTabs` com ligações (`aria-current`), contador e menu «Mais secções» | os 3 | `IGRPTabs` (sem modo de ligações) | M |
| `IGRPDetailPage`, `IGRPListPage` | Modelos de página: cabeçalho, barra, resultado por estado (a carregar, erro, vazio, sem resultados, pronto); 404 dentro do layout | Templates | peças soltas | M |
| `IGRPFormDialog` | Aviso «Sair sem guardar?», motivo de o Guardar estar bloqueado, ecrã inteiro a 375 px, corpo com scroll, «Criar e adicionar outro» | os 3 | `IGRPModalDialog` + `IGRPForm` | M |
| `useIGRPLeaveGuard` + `IGRPUnsavedChangesBar` | Aviso ao sair com alterações (ligações internas e fecho do separador); barra fixa «N alterações por guardar» | Templates, Application Center | `IGRPForm` (só sabe se mudou); a app tem `unsaved-changes-bar.tsx` | M |
| `IGRPFormPage`, `IGRPFormSection`, `IGRPSettingsPage` | Secções com contagem de erros; definições com navegação por ligações e cartões que gravam sozinhos | Templates | `IGRPForm`, `IGRPCard`, `IGRPMenuNavigation` | M |
| `IGRPResponsivePanel` | Painel: coluna fixa a partir de `lg`, Sheet em `md`, Drawer de baixo no telemóvel; foco volta ao botão | os 3 | primitivos `Sheet`, `Drawer` | M |
| `IGRPErrorPage` | Uma página por estado HTTP (401, 403, 404, 500, 503), estado lido do digest, referência copiável; 401 e 503 sem layout | Fundações, Templates | `IGRPSegmentError`, `IGRPForbidden`, `IGRPTemplateNotFound` (next-ui) | P |
| `IGRPSessionTimeout` | Aviso 2 min antes do fim da sessão, contagem anunciada, «Continuar sessão», sincronizado entre separadores (WCAG 2.2.1) | Fundações, Templates | `IGRPSessionWatcher` (só renova em silêncio) | M |
| `IGRPActivityFeed` | Atividade recente (5 linhas, tempo relativo, ligação para a auditoria) no painel | Templates | `IGRPTimestamp` | P |

## Onda 3: tabela

**Feita** em [42-onda3-tabela.md](42-onda3-tabela.md).

| Peça | O que falta | Canvas | Mais próximo hoje | Tamanho |
|---|---|---|---|---|
| Barra de seleção em lote | «3 selecionados de 57», ações em lote, «Selecionar todos os 57», «Limpar seleção», resultado por linha (as que falharam ficam selecionadas) | os 3 | `rowSelection` do `IGRPDataTable` | M |
| Tabela em cartões | Abaixo de 768 px, cada linha vira cartão (nome, linha de metadados, estado, checkbox e ⋯ nos cantos); modos `cards` e `priority` | os 3 | `IGRPDataTable` | G |
| `IGRPFacetFilter` fora da tabela | Filtro por facetas com contagens, «Limpar», Drawer no telemóvel com «Mostrar N resultados» | Fundações, Application Center | `IGRPDataTableFilterFaceted` (preso a uma coluna) | M |

## Onda 4: campos e controlos

**Feita** em [43-onda4-campos.md](43-onda4-campos.md).

| Peça | O que falta | Canvas | Mais próximo hoje | Tamanho |
|---|---|---|---|---|
| `IGRPSecretField` | Segredo mostrado uma vez: escondido, «Mostrar» e «Copiar» separados, Copiar copia sempre o valor inteiro | Application Center | `IGRPCopyTo`, `IGRPInputPassword` | P |
| `IGRPCodeField` | Código de 6 dígitos num só campo (`one-time-code`), aceita espaços e hífenes ao colar, reenviar com contagem | Fundações, Application Center | primitivo `InputOTP` (6 caixas) | P |
| `IGRPSegmentedControl` | 2 a 4 opções exclusivas com aspeto de botões | Fundações, Application Center | primitivo `ToggleGroup` | P |
| `IGRPTagInput` | Etiquetas livres («Adicionar âmbito…»), removíveis | Application Center | `IGRPMultiSelect` (sem modo livre) | M |
| `IGRPCount`, `IGRPTag` | Contador («99+», escondido a 0) e etiqueta removível com alvo de 24 px (44 px no telemóvel) | Fundações | `IGRPBadge`; os chips só existem dentro do MultiSelect | P |
| `IGRPBreadcrumb` | Wrapper Horizon do breadcrumb para páginas fora do chrome | Application Center | primitivo `Breadcrumb` | P |
| Estados do `IGRPCombobox` | `loading`, erro com «Tentar novamente», «Sem resultados para …» | Fundações | `IGRPCombobox` | P |
| Intervalo de datas | Predefinições e rodapé Aplicar/Cancelar; feriados e dias úteis no calendário | Fundações, Application Center | `IGRPDatePickerRange`, `IGRPCalendarRange` | M |
| `IGRPIconPicker` | Pesquisar e escolher um ícone | Application Center | `IGRPCombobox`, `IGRPIconList` | P |
| Contraste no `IGRPInputColor` | Contraste ao vivo com nível passa/aviso/bloqueia | Application Center | `IGRPInputColor` | P |
| Faixa de ambiente | `IGRPBanner variant="environment"` («TESTES», não fecha, fica no topo) e de manutenção | Fundações, Templates | `IGRPBanner` (só `cookie` e `announcement`) | P |
| Toast repetido | Contador «2×»: o toast repetido atualiza o número e não é lido de novo | Fundações | `IGRPToaster` | P |

## Onda 5: processos (Process Management)

**Feita** em [44-onda5-processos.md](44-onda5-processos.md).

| Peça | O que falta | Canvas | Mais próximo hoje | Tamanho |
|---|---|---|---|---|
| `IGRPTaskCard` | Cartão de tarefa: atribuição (sem dono, minha, de outro), prazo, «Atribuir a mim» / «Abrir tarefa», suspensa e concluída | Fundações | `IGRPCard` | M |
| `IGRPDueDate` | «Faltam 3 dias», «Vence hoje», «Atrasada 2 dias», «Prazo parado», «Concluída a 08/11» | Fundações, Templates | `IGRPBadge` + `IGRPTimestamp` | P |
| `IGRPProcessTimeline` | Linha vertical: quem decidiu e quando, quem tem o passo atual e desde quando, `aria-current=step` | Fundações | `IGRPStepperProcess` (horizontal) | M |
| `IGRPTaskDecision` | Resultados do BPMN como cartões de rádio, motivo obrigatório em alguns, «Guardar rascunho» / «Concluir tarefa» | Fundações | `IGRPRadioGroup variant="card"` | P |
| `IGRPMilestoneStepper` | Fases com datas, «n/m tarefas», atraso; horizontal → vertical abaixo de 768 px | Fundações | `IGRPStepperProcess` | M |
| Melhorias no assistente | Foco no título do passo ao mudar, erros marcados por passo, vista compacta «Etapa n de m» a 375 px, sem depender de Tooltip | Fundações, Templates | `IGRPMultiStepForm` | M |

## Onda 6: padrões de domínio (depois)

**1.ª ronda feita** em [47-onda6-ronda1.md](47-onda6-ronda1.md): `IGRPChartCard`, `IGRPScopedPickerDialog`, `IGRPAssignmentDialog`, `IGRPEntitySwitcher`, `IGRPBrandLockup` e `IGRPAuthCardLayout`. **2.ª ronda feita** em [48-onda6-ronda2.md](48-onda6-ronda2.md): `IGRPAuditLog`, `IGRPChangeDiff`, `IGRPWorkQueue`, `IGRPSplitView`, `IGRPCaseFile`, `IGRPReceipt`, `IGRPQRCode`, `IGRPSortableList` e as extensões do `IGRPTreeView`. Com isto, as 6 ondas do levantamento estão feitas.

| Peça | O que falta | Canvas | Tamanho |
|---|---|---|---|
| `IGRPAuditLog` + `IGRPChangeDiff` | Histórico por entidade e página de auditoria; antes/depois; filtros no URL; exportar | Templates | G |
| `IGRPWorkQueue` + `IGRPSplitView` | Caixa de trabalho: lista e detalhe lado a lado a partir de 1024 px, setas e Enter, reclamar e bloquear | Templates | G |
| `IGRPCaseFile` | Dossiê: separadores, notas que não se editam, lista de documentos, histórico lateral | Templates | G |
| `IGRPReceipt` + `IGRPQRCode` | Comprovativo A4 imprimível com número em todas as páginas, QR e código; página pública de verificação | Templates | G |
| `IGRPSortableList` | Reordenar com arrastar e teclado, posição anunciada | Application Center | G (precisa de decidir a biblioteca de arrastar) |
| Extensões do `IGRPTreeView` | Ações por linha (treegrid), reordenar, contagens, estados vazio e a carregar | Templates | G |
| `IGRPChartCard` | Gráfico com versão em tabela, estados, legendas diretas | Fundações | M |
| `IGRPScopedPickerDialog`, `IGRPAssignmentDialog` | Escolher um âmbito (departamento) e depois itens dentro dele; validade, motivo, contador | Templates, Application Center | M |
| `IGRPEntitySwitcher`, `IGRPBrandLockup` | Trocar de entidade (organismo/departamento) no topo da barra lateral; logótipo com o emblema da entidade | Fundações, Templates | M |
| `IGRPAuthCardLayout` | Cartão público para convites, recuperação e código: marca, «Passo n de m», erro com foco, estados | Templates, Application Center | M |

## Fora do design system

- **Do Application Center:** formulário do cliente OAuth, conteúdo do assistente de contas de serviço, ecrãs do fluxo de convite, texto de bloqueio no login, diálogos de departamento, menu e aplicação, catálogo de aplicações, lista de eventos da auditoria, personalização (exceto o teste de contraste) e textos dos toasts.
- **Formulário de login com palavra-passe:** é do tema do Keycloak, não do design system.
- **Decidir o pacote antes de fazer:** `IGRPAuthCardLayout`, `IGRPSessionTimeout`, `IGRPErrorPage`, `IGRPEntitySwitcher` são do chrome (`next-ui` ou `next-auth`), não do design system.
