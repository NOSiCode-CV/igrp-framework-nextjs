# Plano de execução: DS v3 no design system

Executa o [spec](spec.md) por ondas. Cada ticket é feito numa sessão própria do Claude Code, com uma branch própria. Este plano diz a ordem, o que cada sessão faz e que skills usa.

## Regras para todas as sessões

- **Pasta de arranque:** a raiz do workspace (`igrp-horizon-workspace`). As skills do fluxo estão em `.agents/skills/` da raiz; as skills técnicas do design system estão em `shared/frontend/nextjs/.agents/skills/`. O código muda só dentro de `shared/frontend/nextjs`.
- **Antes de mexer em código, ler:**
  - o `CLAUDE.md` e as regras em `.claude/shared/hard-rules.md` do submódulo;
  - o `packages/design-system/CLAUDE.md`;
  - o `KNOWN-ISSUES.md` do pacote, se existir;
  - o spec e o ticket.
- **Branches:**
  - uma branch de integração, `refactor/ds-v3`, criada a partir do `development` na onda 0;
  - cada ticket numa branch `refactor/ds-v3-NN-<slug>` (o slug é o do nome do ficheiro do ticket), criada a partir da `refactor/ds-v3` atualizada;
  - o ticket entra na `refactor/ds-v3` por merge request. Não se abre merge request da `refactor/ds-v3` para o `development`.
- **Integração dos tickets de uma onda:** os tickets de uma onda não dependem uns dos outros, mas partilham ficheiros. Os mais comuns são o `tokens.css`, o `tokens-contrast.test.ts`, os primitivos e o `COMPONENTS.md`. Na onda 2, o 03 deu conflito com o 02 (linha `destructive` do `button.tsx` e do `badge.tsx`) e com o 04 (o mesmo ponto do teste de contraste). Para os conflitos serem pequenos e aparecerem uma só vez:
  - integra-se um ticket de cada vez: antes do merge, rebase sobre a `refactor/ds-v3` atual e de novo os testes;
  - entra primeiro o ticket que toca em mais ficheiros partilhados (na onda 2, o 02, que muda o foco de todos os primitivos);
  - no teste de contraste, cada ticket põe os seus casos num `describe` próprio no fim do ficheiro, e não no meio dos blocos que já existem;
  - antes de lançar as sessões de uma onda, o coordenador lista os ficheiros partilhados de cada ticket, para prever os conflitos e a ordem de integração.
- **Versões:** um changeset `patch` por ticket, nunca `major` nem `minor`. Não se publica no registo durante o plano.
- **Commits:** commit e push só quando a pessoa pedir.
- **Textos de interface:** todos através das traduções do framework. O `lint:i18n:framework` tem de passar.
- **Ambiguidade:** se o canvas e o spec divergirem, pergunta-se à pessoa antes de decidir.
- **Ticket fechado:**
  - o ticket é marcado `done` no seu ficheiro, com os critérios assinalados;
  - os comandos de verificação passam (secção «Verificação»);
  - a revisão foi feita;
  - existe o registo da fase em `docs/ds-v3/refactor/` (ver a secção seguinte).
- **Registo de cada fase:** cada onda sem tickets e cada ticket deixa um ficheiro em `docs/ds-v3/refactor/`:
  - `onda-N-<slug>.md` para uma onda sem tickets e `NN-<slug>.md` para um ticket, com o mesmo slug do ticket;
  - diz o que se fez, o que mudou (ficheiros, tokens, API e comportamento), as decisões tomadas fora do ticket, a verificação feita e o que fica para depois;
  - serve de fonte à nota de migração do ticket 21.

## Skills por fase de cada ticket

Cada sessão de ticket segue estas fases.

| Fase | Skill | Para quê |
|---|---|---|
| Começar | `implement` (`.agents/skills/implement`) | Ler o ticket, dizer o título e seguir o fluxo |
| Construir | `tdd` (`.agents/skills/tdd`) | Teste a falhar primeiro, nos três pontos de teste do spec; depois o código mínimo; depois refactor |
| Código mínimo | `ponytail` | A menor alteração completa; reaproveitar primitivos e utilitários que já existem |
| Componentes | `shadcn` (skill do submódulo) | Mexer em primitivos vindos do shadcn sem perder o registo de drift (`drift:shadcn`) |
| React | `vercel-react-best-practices` e `vercel-composition-patterns` (skills do submódulo) | Composição e desempenho dos componentes novos |
| Erro difícil | `diagnosing-bugs` | Só quando um teste falha sem causa óbvia |
| Rever | `code-review` e `ponytail-review` | Contra os padrões do repositório e contra o spec, antes do merge request |
| Textos | `unslop` | Changeset, mensagem de commit e notas do merge request |
| Merge request | `pr` | Corpo do merge request para a `refactor/ds-v3` |
| Fim de sessão | `handoff` | Só se a sessão parar a meio: deixa o estado para a sessão seguinte |

Skills específicas de cada ticket estão na coluna «Skills extra» das ondas.

## Ondas

Uma onda só começa quando os tickets de que depende já entraram na `refactor/ds-v3`. Dentro de cada onda, os tickets correm em paralelo, uma sessão por ticket.

### Onda 0: preparar (1 sessão)

- Criar a `refactor/ds-v3` a partir do `development` e enviá-la.
- Correr `pnpm install:deps` e `pnpm build:framework` uma vez, para confirmar que o ponto de partida passa (`test`, `lint`, `typecheck` do design system).
- Se algo falhar já no ponto de partida, registar no `KNOWN-ISSUES.md` e avisar a pessoa antes da onda 1.

### Onda 1: fundação (1 sessão)

| Ticket | Bloqueado por | Skills extra | Notas |
|---|---|---|---|
| [01 Tokens Atlântico](tickets/01-tokens-atlantico.md) | — | `ui-ux-pro-max` (verificação de contraste) | Mudar o `fonts.ts` do template obriga a uma migração no `template-migrator` e a correr `sync:template-lock`; sem isso o `check:drift` falha |

### Onda 2: primitivos (até 6 sessões em paralelo)

| Ticket | Bloqueado por | Skills extra |
|---|---|---|
| [02 Foco único](tickets/02-foco-unico.md) | 01 | `shadcn` |
| [03 Destrutivo sólido](tickets/03-destrutivo-solido.md) | 01 | `shadcn` |
| [04 Item ativo e linha selecionada](tickets/04-item-ativo-linha-selecionada.md) | 01 | `tanstack-table` |
| [05 Checkbox parcial](tickets/05-checkbox-parcial.md) | 01 | `shadcn` |
| [06 Switch que grava](tickets/06-switch-gravacao.md) | 01 | `shadcn` |
| [07 Campo v3](tickets/07-campo-v3.md) | 01 | `shadcn` |

O 02 e o 07 tocam nos mesmos primitivos de campo. Fazê-los em sessões diferentes, com merge do 02 primeiro; o 07 faz rebase a seguir.

### Onda 3: compostos e componentes novos (até 8 sessões em paralelo)

| Ticket | Bloqueado por | Skills extra |
|---|---|---|
| [08 Formulário v3](tickets/08-formulario-v3.md) | 07 | — |
| [09 Escudos e números](tickets/09-escudos-numeros.md) | 07 | — |
| [10 IGRPAssignmentList](tickets/10-assignment-list.md) | 05, 06 | `codebase-design` (forma da API) |
| [11 IGRPIdentifierField](tickets/11-identifier-field.md) | 07 | — |
| [12 IGRPDateField](tickets/12-date-field.md) | 07 | — |
| [13 IGRPPhoneField](tickets/13-phone-field.md) | 07 | — |
| [14 IGRPAddressField](tickets/14-address-field.md) | 07 | `codebase-design` |
| [20 Envio de ficheiros v3](tickets/20-envio-ficheiros-v3.md) | 07 | — |

### Onda 4: ADR 0002 (até 5 sessões em paralelo; pode sobrepor-se à onda 3)

| Ticket | Bloqueado por | Skills extra |
|---|---|---|
| [15 IGRPInfoTip](tickets/15-info-tip.md) | 02 | `shadcn` |
| [16 IGRPTimestamp](tickets/16-timestamp.md) | 02 | `research` (Timestamp do Astryx) |
| [17 IGRPTreeView](tickets/17-tree-view.md) | 02 | `research` (TreeList do Astryx), `codebase-design` |
| [18 Menu de ações adaptativo](tickets/18-menu-acoes-adaptativo.md) | 02 | `shadcn` |
| [19 Tabela virtualizada](tickets/19-tabela-virtualizada.md) | 04 | `tanstack-table` |

Nos tickets que portam código do Astryx (16 e 17), o aviso de licença MIT da Meta fica nos ficheiros que aproveitam lógica dele.

### Onda 5: fechar (1 sessão)

| Ticket | Bloqueado por | Skills |
|---|---|---|
| [21 Nota de migração](tickets/21-nota-migracao.md) | 01 a 08 | `unslop` (nota) |

A seguir ao 21:

- **Revisão:** `code-review` de toda a `refactor/ds-v3` contra o `development`, e `ponytail-review`.
- **Verificação completa:** `pnpm ci:local`.
- **Sem merge request para o `development`:** a `refactor/ds-v3` fica como branch de integração.
- **Workspace:** no root, um commit só com a atualização do ponteiro do submódulo, quando a pessoa pedir.

## Verificação (em cada ticket)

Dentro de `shared/frontend/nextjs`:

- `pnpm --filter @igrp/igrp-framework-react-design-system test`
- `pnpm --filter @igrp/igrp-framework-react-design-system lint`
- `pnpm --filter @igrp/igrp-framework-react-design-system typecheck`
- `pnpm lint:i18n:framework` (precisa de `pnpm build:i18n-tools` uma vez)
- Storybook: `pnpm storybook` e `pnpm test:storybook`, sem violações do axe nos estados novos, nos dois temas e a 375 px.
- Só no ticket 01: `pnpm --filter @igrp/template-migrator test` e `check:drift`.

## Como arrancar uma sessão de ticket

Mensagem para abrir a sessão, trocando o número:

> Implementa o ticket `shared/frontend/nextjs/docs/ds-v3/tickets/NN-<slug>.md` seguindo o plano `shared/frontend/nextjs/docs/ds-v3/plano.md`. Usa as skills `implement` e `tdd`, e as skills extra que o plano indica para este ticket. Trabalha na branch `refactor/ds-v3-NN-<slug>`, criada a partir da `refactor/ds-v3`. No fim, corre a verificação e a revisão, e pergunta antes de fazer commit, push ou merge request.

## Estado

| Onda | Tickets | Estado |
|---|---|---|
| 0 | preparar | feito (2026-11-19: `refactor/ds-v3` criada; build, test, lint e typecheck do DS passam) |
| 1 | 01 | feito (2026-11-19: `refactor/ds-v3-01-tokens-atlantico` integrada na `refactor/ds-v3` por merge local, `de8ab3a2`) |
| 2 | 02 a 07 | feito (2026-11-19: 03 integrado na `refactor/ds-v3` por merge local, `6be16d29`; 06 integrado por merge local, `b9b927ff`; 02 integrado por merge local, `d137fd66`; 04 integrado por merge local, `8e7fc149`; 05 integrado por merge local, `19cb80be`; 07 integrado por merge local, `51d3cbed`) |
| 3 | 08 a 14, 20 | feito (2026-11-19: os oito tickets numa só sessão, na árvore de trabalho da `refactor/ds-v3`, sem commit; verificação em [onda-3-verificacao.md](refactor/onda-3-verificacao.md)) |
| 4 | 15 a 19 | feito (2026-11-22: um ticket de cada vez, numa só sessão, cada um na sua worktree; integrados na `refactor/ds-v3` por merge local, por esta ordem: 19 `4ab26ebc`, 18 `f011486b`, 17 `74f56cea`, 16 `12f17f97`, 15 `31ef8170`) |
| 5 | 21 e revisão | feito (2026-11-22: nota no changeset `ds-v3-nota-migracao.md`, na branch `refactor/ds-v3-21-nota-migracao`, integrada na `refactor/ds-v3` por merge local, `56674a9f`; revisão e `ci:local` em [21-nota-migracao.md](refactor/21-nota-migracao.md), com a correção do `fonts.ts` do template e de 3 defeitos encontrados na revisão; depois, os pontos em aberto da revisão em [22-correcoes-revisao.md](refactor/22-correcoes-revisao.md), integrados por merge local, `6d061131`; `refactor/ds-v3` enviada para o remoto; por fim, as decisões de pesos, cor de seleção e ligações em [23-decisoes-spec.md](refactor/23-decisoes-spec.md), integradas por merge local, `b94bcba5`; checkbox parcial no escuro em [24-checkbox-parcial-escuro.md](refactor/24-checkbox-parcial-escuro.md); a 23/11/2026, correções do ticket 01 da P1 em [25-correcoes.md](refactor/25-correcoes.md); identidade Atlântico como no canvas em [26-identidade-canvas.md](refactor/26-identidade-canvas.md); superfícies elevadas em [27-superficies.md](refactor/27-superficies.md); borda, anel e hovers das superfícies em [28-superficies-detalhes.md](refactor/28-superficies-detalhes.md) (registos 24 a 28 reconstruídos do git a 30/11/2026); as ligações como no canvas, em [29-ligacoes-canvas.md](refactor/29-ligacoes-canvas.md); revisão completa do canvas em [30-revisao-canvas-identidades.md](refactor/30-revisao-canvas-identidades.md); área 1 (controlos) em [31-controlos-canvas.md](refactor/31-controlos-canvas.md); área 2 (estrutura) em [32-estrutura-canvas.md](refactor/32-estrutura-canvas.md); área 3 (lista) em [33-lista-canvas.md](refactor/33-lista-canvas.md); área 4 (superfícies) em [34-superficies-canvas.md](refactor/34-superficies-canvas.md); peças em falta em [35-pecas-canvas.md](refactor/35-pecas-canvas.md); clique na linha, editor e chat em [36-acertos-canvas.md](refactor/36-acertos-canvas.md); `ci:local` em [37-ci-local.md](refactor/37-ci-local.md); componentes em falta nos outros canvas em [38-levantamento-componentes.md](refactor/38-levantamento-componentes.md); onda 1 do levantamento em [39-onda1-base.md](refactor/39-onda1-base.md); onda 2 em [40-onda2-paginas.md](refactor/40-onda2-paginas.md); pendentes da onda 2 em [41-onda2-pendentes.md](refactor/41-onda2-pendentes.md); onda 3 em [42-onda3-tabela.md](refactor/42-onda3-tabela.md); onda 4 em [43-onda4-campos.md](refactor/43-onda4-campos.md); onda 5 em [44-onda5-processos.md](refactor/44-onda5-processos.md); pendentes da onda 5 em [45-onda5-pendentes.md](refactor/45-onda5-pendentes.md); alvos de toque de 44 px abaixo de 768 px em [46-alvos-toque.md](refactor/46-alvos-toque.md); onda 6, 1.ª ronda, em [47-onda6-ronda1.md](refactor/47-onda6-ronda1.md); 2.ª ronda em [48-onda6-ronda2.md](refactor/48-onda6-ronda2.md); desvios ao canvas em [49-desvios-canvas.md](refactor/49-desvios-canvas.md); a 30/11/2026, as correções da revisão do código contra os tickets e o canvas, depois do merge do `development`, em [50-correcoes-revisao-codigo.md](refactor/50-correcoes-revisao-codigo.md); as decisões pendentes (botão, cabeçalho da tabela, item ativo), o canvas com #FF9787 e as peças em falta em [51-decisoes-pendentes.md](refactor/51-decisoes-pendentes.md); os acertos ao canvas e a verificação no browser em [52-acertos-canvas.md](refactor/52-acertos-canvas.md); os campos de números em Mono em [53-mono-numeros.md](refactor/53-mono-numeros.md); a repetição do download do pnpm no CI em [54-ci-corepack.md](refactor/54-ci-corepack.md); o `defaultMonth` do `IGRPDatePickerRange` em [56-date-picker-mes.md](refactor/56-date-picker-mes.md); a 01/12/2026, os pseudo-estados no Storybook e a verificação a 320 px em [57-pseudo-estados.md](refactor/57-pseudo-estados.md); o `IGRPSignInForm` e o `IGRPOtpField` em [58-iniciar-sessao.md](refactor/58-iniciar-sessao.md); a densidade por ecrã em [59-densidade.md](refactor/59-densidade.md); as partes fixas estáticas abaixo de 480 px de altura em [60-fixos-480.md](refactor/60-fixos-480.md); o tooltip, os rótulos, o `showEuro` e o texto do switch em [61-divergencias-baixas.md](refactor/61-divergencias-baixas.md); a auditoria dos boards da página «Especificação»: campos, foco e formulários em [62-campos-foco.md](refactor/62-campos-foco.md), itens realçados, movimento e camadas em [63-itens-movimento.md](refactor/63-itens-movimento.md), componentes básicos em [64-componentes-basicos.md](refactor/64-componentes-basicos.md) e as decisões sobre os conflitos em [65-decisoes-especificacao.md](refactor/65-decisoes-especificacao.md); a 02/12/2026, o fecho de todos os pontos em aberto: campos em [66-campos-pendentes.md](refactor/66-campos-pendentes.md), componentes em [67-componentes-pendentes.md](refactor/67-componentes-pendentes.md), documentação e stories em [68-documentacao-stories.md](refactor/68-documentacao-stories.md) e o CNI, o banner de manutenção e o formulário desativado em [69-fecho-pendentes.md](refactor/69-fecho-pendentes.md); o `middleware.ts` do template passa a `proxy.ts` (Next.js 16) em [71-proxy.md](refactor/71-proxy.md); a versão do template em `0.3.0-next.0` em [73-template-versao.md](refactor/73-template-versao.md); a 03/12/2026, a CSP aplicada no template em [75-csp.md](refactor/75-csp.md)) |

Cada sessão atualiza esta tabela e o estado do seu ticket quando termina.
