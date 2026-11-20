# 14: IGRPAddressField

**Data:** 19/11/2026 · **Ticket:** [14-address-field.md](../tickets/14-address-field.md) · **Estado:** feito na árvore de trabalho da `refactor/ds-v3`, sem commit

## O que se fez

Há um campo novo, o `IGRPAddressField`. A morada em Cabo Verde escolhe-se por ilha, concelho e freguesia, por esta ordem. Cada nível fica desativado, com o motivo à vista, até haver o anterior. Há uma alternativa para moradas fora de Cabo Verde.

## O que mudou

### Ficheiros

| Ficheiro | Alteração |
|---|---|
| `components/horizon/input/address-field.tsx` (novo) | `IGRPAddressField` e os tipos `IGRPAddress`, `IGRPTerritoryIsland`, `IGRPTerritoryMunicipality`, `IGRPTerritoryOption` |
| `i18n/strings*.ts` | Grupo `addressField` (12 chaves) |
| `components/horizon/__tests__/address-field.test.tsx` | 6 testes |
| `design-system-storybook/src/stories/input/address-field.stories.tsx` | `Vazia`, `OpcaoUnica`, `ForaDeCaboVerde`, `SoLeitura` |
| `.changeset/ds-v3-address-field.md` | `patch` |

### API e comportamento

- **`territory`:** uma árvore, em que cada ilha tem os seus concelhos e cada concelho as suas freguesias, cada um com `value` e `label`. Vem do serviço de divisão territorial da app.
- **Valor:** `{ abroad: false, island, municipality, parish }` com os códigos, ou `{ abroad: true, country, city, address }`. Liga-se ao `IGRPForm` pelo `name` (o objeto inteiro), ou usa `value`/`defaultValue`/`onValueChange`.
- **Cada nível é um `NativeSelect`.** Enquanto falta o nível anterior, o seletor fica `aria-disabled`, sem opções além de «Escolha…», e mostra o motivo («Escolha primeiro a ilha.») ligado por `aria-describedby`.
- **Opção única:** quando um nível só tem uma opção, ela fica escolhida e a linha diz isso («É o único concelho de Boa Vista, já escolhido.»). Isto também vale em cadeia.
- **Mudar um nível** limpa os de baixo.
- **«A morada é fora de Cabo Verde»** (checkbox) troca a cascata por país, cidade e morada, com `autocomplete`.
- **`readOnly`:** mostra a morada como texto, do nível mais próximo para o mais geral.

## Decisões tomadas fora do ticket

- **Seletor nativo e não o `IGRPSelect`.** As listas são curtas (9 ilhas, 22 concelhos, 32 freguesias), o seletor nativo funciona bem no telemóvel e aceita `aria-disabled` sem abrir uma lista. O `IGRPSelect` (Radix) não tem «desativado com motivo».
- **As listas chegam numa árvore e não por funções assíncronas.** Para o território de Cabo Verde, uma árvore chega e é mais simples. Com `codebase-design`: a interface é pequena (uma árvore e um valor) e esconde a cascata, a escolha automática e a limpeza dos níveis.
- **País livre:** o país de uma morada estrangeira é texto e não uma lista.

## Verificação

Ver [onda-3-verificacao.md](onda-3-verificacao.md). O teste foi escrito antes do componente.

## O que fica para depois

- **Rua e número** numa morada de Cabo Verde: a R44 só fala dos três níveis.
- **Erros por nível** (por exemplo, «Escolha a freguesia.»): o componente mostra um só erro para a morada toda.
