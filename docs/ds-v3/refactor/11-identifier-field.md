# 11: IGRPIdentifierField

**Data:** 19/11/2026 · **Ticket:** [11-identifier-field.md](../tickets/11-identifier-field.md) · **Estado:** feito na árvore de trabalho da `refactor/ds-v3`, sem commit

## O que se fez

Há um campo novo, o `IGRPIdentifierField`, para o NIF, o CNI, o passaporte e o título de residência. O número escreve-se à mão, em Mono. O botão «Pesquisar» só fica ativo quando o número chega ao mínimo do documento. O resultado aparece por baixo do campo. A pesquisa é uma função que a app passa ao componente.

## O que mudou

### Ficheiros

| Ficheiro | Alteração |
|---|---|
| `components/horizon/input/identifier-field.tsx` (novo) | `IGRPIdentifierField` e os tipos `IGRPIdentifierDocument`, `IGRPIdentifierLookup`, `IGRPIdentifierResult` |
| `i18n/strings*.ts` | Grupo `identifierField` (11 chaves) |
| `components/horizon/__tests__/identifier-field.test.tsx` | 12 testes |
| `design-system-storybook/src/stories/input/identifier-field.stories.tsx` | `Estados`, `DadosConfirmados`, `PesquisaFalhou` |
| `.changeset/ds-v3-identifier-field.md` | `patch` |

### API e comportamento

- **`documentType`** (`nif` | `cni` | `passport` | `residence`): define o mínimo (9, 13, 9 e 9) e se aceita letras. O NIF e o CNI só aceitam algarismos (`inputMode="numeric"`). O passaporte e o título de residência aceitam letras e algarismos, em maiúsculas.
- **Antes do mínimo,** o botão fica `aria-disabled` mas focável, e a ajuda diz quantos faltam («Faltam 4 algarismos.» ou «Faltam 4 caracteres.»).
- **`lookup(numero)`** devolve `{ status: "found", fields }`, `{ status: "notFound" }` ou `{ status: "unverified" }`. Só corre com o botão ou com Enter. Dentro de um formulário, o Enter pesquisa e não submete.
- **A pesquisar,** o botão fica `aria-busy` e uma região `role="status"` diz «A pesquisar…». A mesma região mostra depois os dados confirmados, «Por verificar» com o que fazer, ou o erro. Um `lookup` rejeitado mostra «Não foi possível pesquisar. Tente novamente.», nunca a mensagem do serviço.
- **Mudar o número limpa o resultado** e chama `onResult(null)`. Uma resposta antiga que chegue depois de uma pesquisa nova é ignorada.
- **Sem `lookup`,** não há botão. É o caso de quem não tem permissão para pesquisar.
- **A 375 px,** o botão passa para baixo do campo, a toda a largura.

## Decisões tomadas fora do ticket

- **`onResult`:** a R39 diz que os dados devolvidos preenchem os campos ligados do formulário. O componente não conhece esses campos, por isso entrega cada resposta à app.
- **Não se fizeram o `IGRPNifField`, o `IGRPCniField` nem o `IGRPDocumentNumberField`** da R39. O ticket só pede a base. Cada um seria uma linha (`documentType` fixo).
- **A auditoria e a permissão** ficam na app, porque é a app que faz a pesquisa.

## Verificação

Ver [onda-3-verificacao.md](onda-3-verificacao.md). O teste foi escrito antes do componente.

## O que fica para depois

- **`IGRPNifField`, `IGRPCniField` e `IGRPDocumentNumberField`,** se as apps os pedirem.
- **O dígito de controlo e o máximo de cada documento:** a R39 diz que estão por confirmar.
