# 06: Switch que grava ao mudar

**Data:** 19/11/2026 · **Branch:** `refactor/ds-v3-06-switch-gravacao` · **Ticket:** [06-switch-gravacao.md](../tickets/06-switch-gravacao.md) · **Estado:** integrado na `refactor/ds-v3` por merge local (`b9b927ff`)

## O que se fez

O `IGRPSwitch` aceita `onSave`, uma gravação assíncrona que corre no momento em que o switch muda:
- enquanto grava, a linha fica `aria-busy` e um `role="status"` diz «A guardar…»;
- se grava, o mesmo `role="status"` diz «Preferência guardada.»;
- se falha, o switch volta ao valor anterior e a linha mostra o motivo, ligado ao switch por `aria-describedby`.

Sem `onSave`, o switch comporta-se como antes.

## O que mudou

### Ficheiros

| Ficheiro | Alteração |
|---|---|
| `packages/design-system/src/components/horizon/input/switch.tsx` | Prop `onSave`, estado de gravação, linha de estado e erro de gravação |
| `packages/design-system/src/components/horizon/input/__tests__/switch-save.test.tsx` | 10 testes novos, pela API pública |
| `packages/design-system/src/i18n/strings.ts`, `strings.en.ts`, `strings.fr.ts` | Grupo `switch`: `saving`, `saved`, `saveFailed` |
| `packages/design-system-storybook/src/stories/input/switch.stories.tsx` | Stories «saved», «saving» e «failed and reverted», com `play` que chega a cada estado |
| `plugins/igrp/skills/design-system/references/forms.md` | Regra: switch grava logo, checkbox espera pelo Guardar; nunca um switch num formulário com Guardar |
| `.changeset/ds-v4-switch-gravacao.md` | `patch` no design system |

### API e comportamento

- `onSave?: (checked: boolean) => Promise<unknown>`.
- O `onCheckedChange` só é chamado depois de a gravação correr bem, e nunca depois de o componente desmontar.
- O switch guarda o último valor gravado. Um `checked` novo vindo do chamador substitui-o; um `checked` controlado que o chamador não atualiza não faz o switch voltar atrás depois de gravar. Se a gravação falha, o switch volta ao último valor gravado.
- O motivo do erro é a própria rejeição quando é um texto (a app rejeita com uma frase para o utilizador). Qualquer outra rejeição, incluindo um `Error`, mostra «Não foi possível guardar. Tente novamente.», porque o texto de um `Error` é técnico (`Failed to fetch`, por exemplo).
- O erro aparece no `FieldError` que já existia (`role="alert"`), e o switch fica `aria-invalid`. O texto de ajuda continua visível e o `aria-describedby` liga o erro e a ajuda. Isto vale também para o `error` sem `onSave`, que antes escondia a ajuda. Mudar outra vez o switch limpa o erro.
- Os cliques durante uma gravação são ignorados. O switch não fica `disabled`, para não perder o foco.
- A linha de estado só existe com `onSave`, e está sempre no DOM para o leitor de ecrã anunciar a mudança.

### Traduções novas

| Chave | pt-PT | en | fr |
|---|---|---|---|
| `switch.saving` | A guardar… | Saving… | Enregistrement… |
| `switch.saved` | Preferência guardada. | Preference saved. | Préférence enregistrée. |
| `switch.saveFailed` | Não foi possível guardar. Tente novamente. | Could not save. Please try again. | Impossible d’enregistrer. Veuillez réessayer. |

## Decisões tomadas fora do ticket

- **Com `onSave`, o switch não se liga ao formulário.** Mesmo dentro de um `FormProvider`, um switch com `onSave` usa o caminho sem formulário. Um switch que grava logo não pertence a um formulário com Guardar, e ligá-lo ao `react-hook-form` deixava o valor em dois sítios.
- **A documentação da regra «nunca com um botão Guardar»** está no JSDoc do `onSave` e do `IGRPSwitch`, na descrição das stories novas e no `forms.md` do skill do design system.
- **Sem alteração ao primitivo `Switch`.** O ticket é de comportamento. O primitivo continua com `data-checked:bg-primary`, e o `drift:shadcn` não muda. Passar o switch para `--control-checked` fica para quem tratar da cor dos controlos (ver abaixo).
- **Sem ícone nem spinner no «A guardar…».** Não tive acesso às pranchetas; o texto segue o spec. Se as pranchetas tiverem um indicador visual, é um acrescento pequeno.

## Verificação

| Comando | Resultado |
|---|---|
| `vitest run` do `switch-save.test.tsx` e dos testes que já usavam o `IGRPSwitch` e as traduções | 104 testes passam em 8 ficheiros |
| `pnpm --filter @igrp/igrp-framework-react-design-system test` | 1258 testes; passam todos menos um com tempo esgotado (ver abaixo) |
| `… lint` | 0 erros e os mesmos 2 avisos antigos (`react-hooks/incompatible-library`) |
| `… typecheck` | passa |
| `pnpm lint:i18n:framework` | sem textos escritos no código |

**Testes que falham por tempo:** com outras 5 sessões a correr na mesma máquina, a suíte completa teve falhas por timeout, e o conjunto mudava de uma corrida para a outra (21 testes na primeira, 4 na segunda, todos de outros componentes). Corridos à parte, só um continua a falhar: `build-pipeline.test.ts` › «emits the production JSX runtime even with NODE_ENV unset». Compila o `button.tsx` com o Babel a frio e excede os 5 s por omissão (os outros testes do ficheiro têm 120 s). Não toca em nada deste ticket. Fica por confirmar numa máquina sem carga, ou por dar a esse teste o mesmo `timeout` dos vizinhos.

O primeiro teste foi escrito antes do código e falhou pela razão esperada (`aria-busy` ausente).

**Axe do Storybook**, com a configuração temporária do handoff (`.storybook-axe`), que confirma em cada story o tema e a largura:

| Passagem | Resultado |
|---|---|
| Tema claro, largura por omissão | 515 de 515 passam |
| Tema claro, 375 px | 515 de 515 passam |
| Tema escuro, largura por omissão | 515 de 515 passam |
| Tema escuro, 375 px | 515 de 515 passam |

São as 512 stories de antes mais as 3 novas. As stories novas fazem o clique no `play`, por isso o axe corre já no estado «a guardar», «guardado» e «falhou».

**Como corri o axe numa worktree:** dentro de `.claude/worktrees/…`, o `test-storybook` não encontra stories («No tests found»), porque o caminho tem `.claude`. Servi o Storybook construído na porta 6106 (para não colidir com outras sessões na 6006) e corri o `test-storybook` em modo `--index-json` a partir de uma pasta fora do repositório, com o `test-runner.ts` do handoff e um `main.ts` mínimo. O modo index-json lê as stories do Storybook servido.

**Não verificado:** o switch numa app real, com um leitor de ecrã.

## Revisão

Revisão (`code-review`, nível high) com 7 pontos:
- **Corrigidos:**
  - a guarda contra cliques durante a gravação lia o estado do render; passou a uma `ref`;
  - um `checked` controlado que o chamador não atualiza já não faz o switch voltar atrás depois de gravar;
  - uma gravação que termina depois de desmontar já não chama o `onCheckedChange`;
  - o texto técnico de um `Error` já não chega ao utilizador (só uma rejeição em texto);
  - o texto de ajuda fica visível e descrito ao lado do erro;
  - as props de `checked` passadas ao Radix são calculadas antes do JSX.
- **Não aplicado:** trocar o estado à mão por `useOptimistic` com `useTransition`. Experimentei; nos testes, a transição assíncrona não terminava e a linha ficava `aria-busy`. O estado explícito é curto e testado.

## O que fica para depois

- **Ticket 10 (`IGRPAssignmentList`, modo `immediate`):** usa `onSave` por linha. Para a lista, o `onSave` de cada linha chama a função da app com o id da linha.
- **Cor do switch:** o primitivo usa `bg-primary` quando está ligado. No escuro, o `--primary` é Atlântico; o `--control-checked` (Névoa) foi criado no ticket 01 para os controlos de seleção. Se o switch também o deve usar, é preciso rever a cor do polegar (`dark:data-checked:bg-primary-foreground`) para manter o contraste. Não fiz essa mudança aqui porque o ticket 06 não a pede.
