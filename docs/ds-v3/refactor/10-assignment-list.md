# 10: IGRPAssignmentList

**Data:** 19/11/2026 · **Ticket:** [10-assignment-list.md](../tickets/10-assignment-list.md) · **Estado:** feito na árvore de trabalho da `refactor/ds-v3`, sem commit

## O que se fez

Há um componente novo, o `IGRPAssignmentList`, para atribuir perfis, aplicações ou permissões. Tem dois modos:
- **`batch`:** checkboxes que esperam por Guardar;
- **`immediate`:** switches que gravam linha a linha.

Os dois modos têm pesquisa e contagem.

## O que mudou

### Ficheiros

| Ficheiro | Alteração |
|---|---|
| `components/horizon/assignment-list.tsx` (novo) | `IGRPAssignmentList` e os tipos `IGRPAssignmentItem`, `IGRPAssignmentChange` |
| `i18n/strings*.ts` | Grupo `assignmentList` (18 chaves) |
| `components/horizon/__tests__/assignment-list.test.tsx` | 9 testes |
| `design-system-storybook/src/stories/assignment-list.stories.tsx` | `Lote`, `LoteComAlteracoes`, `Imediato`, `ACarregar`, `SemResultados` |
| `.changeset/ds-v3-assignment-list.md` | `patch` |

### API e comportamento

- **Props comuns:** `label`, `items` (`{ id, name, description?, assigned }`), `loading`, `className`.
- **`mode="batch"` com `onSave(changes, reason)`:**
  - uma linha `role="status"` conta as alterações; desmarcar de volta ao estado gravado não conta como alteração;
  - o motivo é opcional e o campo diz que fica na auditoria;
  - sem alterações, o Guardar fica `aria-disabled` e diz porquê;
  - quando o `onSave` resolve, um toast resume o que mudou («1 ativada, 1 desativada»), nunca com «não pode ser desfeita»;
  - quando o `onSave` rejeita, as alterações ficam e aparece o erro.
- **`mode="immediate"` com `onToggle(id, assigned)`:** cada linha é um `IGRPSwitch` com `onSave` (ticket 06). O switch fica `aria-busy` com «A guardar…» e reverte com o erro na linha. A contagem acompanha as gravações que correram bem.
- **Pesquisa:** pelo nome, sem distinguir maiúsculas nem acentos. A contagem («2 de 4 ativas») conta a lista toda e não aparece enquanto `loading`, que mostra «A carregar…». Há dois estados vazios: «Ainda não há nada para atribuir.» e «Sem resultados para «xyz».».
- **A 375 px,** os nomes partem de linha e cada linha tem pelo menos 44 px de altura.

## Decisões tomadas fora do ticket

- **A API separa os dois modos num tipo discriminado** (`mode` + `onSave` ou `onToggle`), para não se poder passar um `onSave` num modo imediato. Foi a forma escolhida com `codebase-design`: uma interface pequena que esconde a contagem, as alterações pendentes, a pesquisa e o toast.
- **O texto da contagem** é «{n} de {total} ativas», no feminino, como no spec. Uma app com «perfis» no masculino muda o texto pelo `IGRPI18nProvider`.
- **A checkbox é o primitivo e não o `IGRPCheckbox`.** Dentro de um `IGRPForm`, o `IGRPCheckbox` ligava-se ao formulário pelo `name`, e a lista tem o seu próprio estado.

## Verificação

Ver [onda-3-verificacao.md](onda-3-verificacao.md). O teste foi escrito antes do componente.

## O que fica para depois

- **Confirmação com motivo obrigatório para ações de acesso** (R38): o motivo é opcional, como o ticket pede.
- **Se a app recarregar `items` com alterações por guardar,** as alterações ficam. As que já coincidem com o novo estado gravado continuam a contar até ao próximo Guardar.
