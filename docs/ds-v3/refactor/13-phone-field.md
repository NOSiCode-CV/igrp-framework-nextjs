# 13: IGRPPhoneField

**Data:** 19/11/2026 · **Ticket:** [13-phone-field.md](../tickets/13-phone-field.md) · **Estado:** feito na árvore de trabalho da `refactor/ds-v3`, sem commit

## O que se fez

Há um campo novo, o `IGRPPhoneField`, construído sobre o `IGRPInputPhone`. O indicativo fica à parte, num seletor que começa em Cabo Verde (+238). O número escreve-se em grupos nacionais («991 23 45») e guarda-se em E.164. Quando se cola um número com indicativo, o indicativo passa para o seletor.

## O que mudou

### Ficheiros

| Ficheiro | Alteração |
|---|---|
| `components/horizon/input/phone-field.tsx` (novo) | `IGRPPhoneField`: `international={false}`, `defaultCountry="CV"` e validação ao sair do campo |
| `components/horizon/input/phone.tsx` | Cabo Verde em primeiro lugar (`countryOptionsOrder`); indicativo visível no seletor; `limitMaxLength`; colar com indicativo (`pasteInto`) |
| `i18n/strings*.ts` | `phoneField.invalidCv`, `phoneField.invalid` |
| `components/horizon/__tests__/phone-field.test.tsx` | 6 testes |
| `design-system-storybook/src/stories/input/phone-field.stories.tsx` | `Estados`, `NumeroCurto` |
| `.changeset/ds-v3-phone-field.md` | `patch` |

### Comportamento

- **Seletor:** a lista começa em Cabo Verde, e a seguir vêm os países por ordem do nome. Ao lado da bandeira aparece o indicativo (+238). O nome acessível continua no `select`.
- **Comprimento:** não se escreve para lá do máximo do país (7 algarismos em Cabo Verde).
- **Colar:** um texto que começa por «+» ou «00» é lido como número internacional. O país passa para o seletor e o número fica no campo. Sem isto, o modo nacional deitava fora o «+» e lia o indicativo como algarismos.
- **Validação (`IGRPPhoneField`):** ao sair do campo, um número que não vale para o país diz «Indique os 7 algarismos do número.» (Cabo Verde) ou «Indique um número de telefone válido para o país escolhido.». Depois disso, o campo valida a cada alteração.

## Decisões tomadas fora do ticket

- **O `IGRPInputPhone` mantém `international` ligado por omissão.** Mudar isso alterava o aspeto de todos os campos de telefone das apps. O comportamento v3 fica no `IGRPPhoneField` (expand–contract). A ordem dos países, o indicativo visível, o limite de comprimento e o colar mudaram nos dois, porque não partem nada.
- **A validação usa a biblioteca que já existia** (`react-phone-number-input`, `isValidPhoneNumber`), que tem as regras de cada país.

## Verificação

Ver [onda-3-verificacao.md](onda-3-verificacao.md). O teste foi escrito antes do componente. O caso de colar falhou depois da primeira versão, o que levou ao `pasteInto`.

## Revisão

O axe do Storybook encontrou um problema:
- **Corrigido:** num campo desativado com motivo, o indicativo ficava a 50 % de opacidade (3,19:1), porque o `select` do país estava `disabled`. Agora fica `aria-disabled`, fora da ordem de Tab, e não muda de país. O número continua a ser a única paragem de Tab e diz o motivo.

## O que fica para depois

- **Ticket 21:** as apps com telefones de Cabo Verde podem passar do `IGRPInputPhone` para o `IGRPPhoneField`. O valor continua a ser E.164.
