# Pendentes da onda 5: assistente do canvas, avatar e verificações

**Data:** 24/11/2026 · **Branch:** `refactor/ds-v3-45-onda5-pendentes`, a partir da `refactor/ds-v3` (`7bd9147e`) · **Origem:** «Ficou de fora» e «Não verificado» de [44-onda5-processos.md](44-onda5-processos.md)

Um agente fez o `IGRPWizard`. O coordenador corrigiu o avatar, verificou o resto e viu tudo no Storybook.

## O que se fez

| Peça | Como ficou |
|---|---|
| `IGRPWizard` (novo) | O assistente com a API do quadro «IGRPWizard»: `steps` com `id`, `current` por id, `onStepChange` só para passos concluídos, `orientation` (`auto`, `vertical`, `horizontal`), `stepErrors` por id e `footer` com `back`, `cancel` e `next` (`pending` e `pendingLabel`, ou uma promessa). É controlado e não precisa de `IGRPForm`: a app valida no `next.onClick`. Com `auto`, a lista fica ao lado do conteúdo a partir de `lg`, por cima entre `md` e `lg`, e abaixo de `md` vira «Etapa 2 de 3 · 1 campo por corrigir · a seguir: …», só com CSS. Ao mudar de passo, o foco vai para o h2 do passo. Os passos opcionais dizem «(opcional)». O `IGRPMultiStepForm` fica igual, para formulários ligados ao `IGRPForm`. |
| `IGRPAvatar` | As iniciais seguem a regra do resto do design system, o primeiro e o último nome: «Ana Maria Lopes» → «AL» (antes «AM»). Uma palavra de 1 ou 2 letras fica como está: «AL» → «AL» (antes «A»). A correção está no `igrpGetInitials`, que o avatar passou a usar. `status`, `badgeColor` e `iconColor` passaram a opcionais no tipo; já tinham valores por omissão. |
| `IGRPTaskCard` | Passou a usar o `IGRPAvatar`, em vez do avatar primitivo. |

## Verificações

- **Foco no campo inválido:** um teste novo passa por 10 tipos de campo dentro do assistente (texto, número, área de texto, `IGRPSelect`, `IGRPCombobox`, `IGRPMultiSelect`, checkbox, switch, rádio, data). Em todos, «Próximo» com erro põe o foco no campo. Passou à primeira: os campos já registam a `ref` no react-hook-form.
- **Tema escuro:** o axe (WCAG 2 A/AA) não encontrou nenhuma violação nas histórias da onda 5 nem no assistente, nos 2 temas. Nos cartões, no escuro, passaram 40 verificações de contraste. O axe não mede o contorno dos marcadores, por isso medi-o à parte: a etapa atual dos marcos tem `oklch(0.62 0.107 260)` no escuro, o #5F86C6 do canvas.
- **Ecrã tátil:** emulado no browser (`pointer: coarse`, 5 pontos de toque, 375 px). Os marcos passam a vertical, o assistente mostra a vista compacta, e o `IGRPWizard` também. Os botões do cartão de tarefa têm 32 px. Isto cumpre o mínimo de 24 px da WCAG 2.5.8, mas não os 44 px que o quadro «Alvos de toque» pede abaixo de 768 px para a densidade confortável. **Isto vale para todos os botões do design system:** nenhum cresce abaixo de 768 px. Fica como decisão em aberto, porque muda a altura de todos os botões no telemóvel.
- **Leitor de ecrã:** não houve leitor real. Verifiquei a árvore de acessibilidade, que é o que o leitor lê:
  - as etapas («Etapas do processo», «Pedido feito, concluída», «Aprovação pelos Recursos Humanos, etapa atual»);
  - os marcos («1.ª semana (etapa atual, atrasada) … 1 de 3 tarefas»);
  - os calendários e o assistente («Etapa n de m», «concluída»).
- **Assistente no browser:** «Continuar» leva o foco ao h2 do passo seguinte; no último passo, o botão mostra «A criar a conta…» enquanto espera.

## Acertos

- O teste da onda 5 `wizard-v3.test.tsx` tinha um erro de tipos (`Element` em vez de `HTMLElement`) que o `typecheck` do pacote não apanha, porque esse `typecheck` não cobre os testes. Corrigi-o.

## Decisões e o que ficou de fora

- O `IGRPWizard` copia as classes do marcador de erro do `multi-step-form/header.tsx`, que não as exporta.
- Com `orientation="vertical"` fixo, abaixo de `md` a lista fica por cima do conteúdo, sem vista compacta.
- **Alvos de 44 px no telemóvel:** decisão em aberto, que vale para todo o design system.

## Verificação

| Comando | Resultado |
|---|---|
| `test` do design system | 1957 testes passam (30 novos) |
| `typecheck` do pacote, `lint` | 0 erros |
| `tsc` com os testes | 5 erros antigos, em `toaster.test.tsx` e nos 2 testes `canvas-identidades-*`; não são desta mudança |
| `lint:i18n:framework` | sem textos fixos |
