# Onda 5 do levantamento: processos

**Data:** 24/11/2026 · **Branch:** `refactor/ds-v3-44-onda5-processos`, a partir da `refactor/ds-v3` (`fc6807aa`) · **Origem:** onda 5 de [38-levantamento-componentes.md](38-levantamento-componentes.md), com os quadros «Tarefas de processo», «Stepper de marcos» e «Stepper» (Fundações) e «IGRPWizard» (Templates)

Feito por 3 agentes em paralelo: prazo, cartão de tarefa e decisão; etapas e marcos; assistente. Antes, o coordenador pôs as chaves do catálogo nas 3 línguas e as exportações. A onda foi pausada a pedido antes de os agentes escreverem ficheiros e retomada depois. No fim, o coordenador reviu o trabalho e viu tudo no Storybook.

## O que se fez

| Peça | Como ficou |
|---|---|
| `IGRPDueIndicator` | O prazo sempre em texto, num chip com ícone: «Faltam 3 dias» / «Falta 1 dia», «Vence hoje» (aviso), «Atrasada 2 dias» (erro), «Sem prazo», «Prazo parado» (`paused`), «Concluída a 08/11» (`completedAt`). Conta dias de calendário na hora local, e `now` torna os testes determinísticos. O canvas chama-lhe `IGRPDueIndicator`; o levantamento chamava-lhe `IGRPDueDate`. |
| `IGRPTaskCard` | Cartão de tarefa (`state`: `unassigned`, `mine`, `other`, `suspended`, `done`). Tem o chip de estado, o prazo, o nome da tarefa (h3) e «Pedido de acesso PA-2026-0142». Por baixo, quem tem a tarefa e a ação: «Grupo Recursos Humanos» + «Atribuir a mim» (fica «A atribuir…» enquanto espera), «Atribuída a si» + «Abrir tarefa», «Rui Tavares está a tratar» + «Ver tarefa», o motivo da suspensão + «Ver processo», ou o resultado + «Ver processo». Atribuída a mim e fora do prazo, o chip diz «Em atraso». Com `href`, as ações são ligações. |
| `IGRPTaskDecision` | As saídas do gateway BPMN como cartões de rádio («Decisão»), com o texto tal como vem do modelo. O «Motivo» aparece, obrigatório, nas decisões de `reasonRequiredFor`. «Concluir tarefa» valida ao carregar: «Escolha uma decisão.» ou «Escreva o motivo: o requerente recebe-o.», com o foco no primeiro campo inválido. «Guardar rascunho» não valida. Um erro do servidor mantém os valores. |
| `IGRPProcessTimeline` | As etapas de um processo, numa lista. Nas concluídas mostra o visto, quem decidiu e quando («Ana Lopes · 05/11, 09h12»). Na atual mostra «Com Marta Silva há 2 dias · vence hoje», com `aria-current="step"`. As seguintes têm só o nome e o detalhe. O estado também está no nome acessível. |
| `IGRPMilestoneStepper` | Fases de um plano com datas. Cada fase tem um chip «20 Out – 02 Nov · 3/3» (lido como «3 de 3 tarefas»). A fase atual é a primeira com tarefas por fazer. Depois do fim do intervalo passa a aviso, com «Atrasada 2 dias» no lugar das datas. Fica na horizontal a partir de 768 px e com até 5 fases, e na vertical abaixo disso (só com CSS), com «Fase 3 de 5 · 7 de 14 tarefas feitas». |
| Assistente (`IGRPMultiStepForm`) | Ao mudar de passo, o foco vai para o título do passo (h2; `showTitle` mostra-o). Um passo com erros mostra «!» e «1 campo por corrigir», calculado a partir dos `fields` do passo ou de `stepErrors`. «Continuar» com erros põe o foco no primeiro campo inválido. Abaixo de `md` aparece «Etapa 2 de 4», o título e «… · a seguir: Mensagem». Cada passo lê «Etapa n de m», os concluídos dizem «, concluída» e são botões que voltam atrás. Os futuros têm `aria-disabled`, sem opacidade. «Anterior» fica à esquerda. «Submeter» mostra o estado pendente enquanto o formulário submete. |
| `IGRPStepperProcess` | Cada etapa lê «Etapa n de m:» e as concluídas dizem «concluída» (antes «concluído»). |

## Acertos do coordenador

- Depois de ver no Storybook: com «1 campo por corrigir» por baixo do primeiro passo, os outros passos desciam, porque os passos se centravam na vertical. Agora ficam alinhados pelo topo. Teste novo.

## Decisões e o que ficou de fora

- **Mudanças para quem já usa o assistente:**
  - Os passos concluídos passam a ser botões, mesmo num cabeçalho não navegável.
  - «Anterior» passa para a esquerda.
  - Os nomes acessíveis do `IGRPStepperProcess` começam por «Etapa n de m:».
- Já não era preciso um `TooltipProvider` externo: o `IGRPTooltip` e o `IGRPStepperProcess` já trazem o seu. Um teste novo confirma-o.
- Ficou de fora a API nova do canvas `IGRPWizard`: `current` por id, objeto `footer`, orientação vertical e «Cancelar» no rodapé. É uma API nova, não um acerto. A vista compacta «Etapa n de m» também não chegou ao `IGRPStepperProcess`.
- No `IGRPProcessTimeline`, o estado vem em cada etapa, e não por `current={activityId}` como no exemplo do canvas.
- «há 2 dias» usa `Intl.RelativeTimeFormat` com `numeric: "always"`. Com `"auto"`, o pt-PT diz «anteontem».
- O agente do cartão não conseguiu ler o texto do canvas (o comando foi recusado), por isso escolheu as cores dos chips. Vi-as no Storybook e coincidem com o canvas: «Por atribuir» e «Atribuída a mim» em azul, «Em atraso» em vermelho, «Processo suspenso» em âmbar e «Concluída» em verde.
- O cartão usa o `Avatar` primitivo, porque o `IGRPAvatar` corta as iniciais dadas («AL» → «A»). Esse defeito do `IGRPAvatar` não foi corrigido.
- O `IGRPTaskDecision` dentro de um `IGRPForm` liga o seu campo de motivo a esse formulário. Este caso não foi tratado.
- «Continuar» só põe o foco no campo inválido quando o campo regista a sua `ref` no react-hook-form. Só foi confirmado com o `IGRPInputText`.

## Verificação

| Comando | Resultado |
|---|---|
| `test` do design system | 1927 testes passam (49 novos); os novos falharam antes da mudança |
| `lint`, `typecheck` | 0 erros |
| `lint:i18n:framework` | sem textos fixos |

Visto no Storybook (histórias novas em `Horizon/Process v3`, e `Horizon/MultiStepForm`):

- Os 6 prazos e os 6 cartões de tarefa.
- As etapas do processo, com 2 concluídas, a atual e 2 por fazer.
- Os marcos a tempo e atrasados; a 375 px passam a vertical, com o cabeçalho.
- A decisão: sem decisão, «Escolha uma decisão.»; com «Indeferir» e sem motivo, o erro no motivo e o foco no campo.
- O assistente a 375 px: «Etapa 1 de 3», «Identidade», «a seguir: Contacto». Com o nome vazio, «!» e «1 campo por corrigir» no passo, e o foco no campo.

Não foi visto em ecrã tátil real nem com leitor de ecrã, nem no tema escuro.
