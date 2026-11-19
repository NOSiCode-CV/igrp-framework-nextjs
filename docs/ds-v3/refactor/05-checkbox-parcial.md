# Ticket 05: checkbox com estado parcial

**Branch:** `refactor/ds-v3-05-checkbox-parcial`, a partir da `refactor/ds-v3` (`874042d3`).

## O que se fez

- A checkbox parcial mostra um traço e fica preenchida como a marcada. Antes, o Radix já anunciava `aria-checked="mixed"`, mas a caixa ficava vazia com um visto lá dentro, porque as classes de marcado só respondem a `data-state="checked"`.
- O `IGRPCheckbox` ligado a um formulário aceita e mantém o valor `"indeterminate"`. Antes, o binding fazia `checked={field.value === true}` e o parcial passava a desmarcado.
- Função nova `igrpCheckboxParentState(children)` para o pai de um grupo.
- A checkbox passou a ter o raio fixo de 4 px e, marcada ou parcial, a borda `--control-checked-border`.

## O que mudou

### Ficheiros

| Ficheiro | Mudança |
|---|---|
| `packages/design-system/src/components/primitives/checkbox.tsx` | `MinusIcon` no parcial; estilos de preenchimento também em `data-[state=indeterminate]`; `rounded-checkbox`; borda `control-checked-border` |
| `packages/design-system/src/components/horizon/input/checkbox.tsx` | o binding do formulário passa `"indeterminate"` ao primitivo |
| `packages/design-system/src/lib/checkbox-group.ts` | novo: `igrpCheckboxParentState` |
| `packages/design-system/src/index.ts` | exporta `igrpCheckboxParentState` |
| `packages/design-system/src/components/horizon/__tests__/checkbox-partial.test.tsx` | novo |
| `packages/design-system/src/components/horizon/data-table/__tests__/row-selection.test.tsx` | teste do cabeçalho parcial |
| `packages/design-system-storybook/src/stories/input/checkbox.stories.tsx` | stories `Partial`, `PartialDisabled`, `GroupParent` e `PartialInForm` |
| `.changeset/ds-v4-checkbox-parcial.md` | `patch` no design system |

### API

- `igrpCheckboxParentState(children: readonly boolean[]): boolean | "indeterminate"`: `true` com todos marcados, `false` com nenhum (ou sem filhos), senão `"indeterminate"`.
- Uso: passa-se o resultado ao `checked` do pai e, no `onCheckedChange` do pai, põe-se cada filho a `value === true`. O Radix transforma um clique no parcial em `true`, por isso a sequência parcial → todos marcados → todos desmarcados não precisa de mais lógica.
- O `IGRPCheckbox` não muda de props.

### Tokens

Nenhum token novo. A checkbox passa a usar `--radius-checkbox` e `--control-checked-border`, criados no ticket 01.

## Decisões tomadas fora do ticket

- **Função em vez de componente de grupo.** O ticket pede que o pai calcule o estado a partir dos filhos. Uma função pura chega e serve ao ticket 10 (`IGRPAssignmentList`) e a qualquer lista com «selecionar todos», sem impor marcação. Está num módulo sem `"use client"`, para se poder chamar também num componente de servidor.
- **Preenchimento da checkbox marcada: `bg-primary`, não `bg-control-checked`.** O DESIGN.md diz que «a checkbox marcada do escuro mantém Atlântico com contorno #5F86C6». O `--control-checked` é Névoa no escuro e serve a marca do rádio, o cartão escolhido e o marco atual. Fica `bg-primary` com texto branco, como antes, e só a borda passa a `--control-checked-border`.
- **Raio de 4 px aplicado aqui.** O token veio do ticket 01, mas nenhum ticket o ligava à checkbox. O primitivo tinha `rounded-lg`.
- **O primitivo mudou.** O traço e o estado parcial têm de estar no primitivo, porque o cabeçalho da tabela usa o `Checkbox` diretamente. O carimbo `shadcn:` fica igual: não houve sincronização com o upstream. O `drift:shadcn` compara só o upstream com a linha de base, por isso não muda.

## Verificação

| Comando | Resultado |
|---|---|
| `pnpm --filter @igrp/igrp-framework-react-design-system typecheck` | passa |
| `… lint` | 0 erros e os mesmos 2 avisos antigos (`react-hooks/incompatible-library`) |
| `… test` | 1261 testes (eram 1251): 1251 passam e 10 falham por timeout com a máquina a 100 % de CPU (as outras sessões da onda 2 em paralelo). Os 8 ficheiros com falhas passam todos quando corridos de novo, cada um sozinho. Numa execução anterior falharam outros 19, também por timeout, e passaram à segunda |
| `pnpm build:framework` | passa |
| `pnpm lint:i18n:framework` | sem textos escritos no código |
| Storybook, build | passa |
| axe, tema claro, largura por omissão | 516 de 516 (eram 512, mais as 4 stories novas) |
| axe, tema claro, 375 px | 516 de 516 |
| axe, tema escuro, largura por omissão | 516 de 516 |
| axe, tema escuro, 375 px | 516 de 516 |

Em cada passagem do axe, a `IconGallery` excedeu os 60 s do runner. Corrida sozinha com 180 s, passa nas quatro. É a galeria de todos os ícones, não toca na checkbox.

Os testes novos foram escritos antes do código. O do formulário falhou com `aria-checked="false"` e os do pai de grupo falharam porque a função não existia. O teste do cabeçalho da tabela passou à primeira: já funcionava, e fica como guarda de regressão.

**Vista no browser:** a story `GroupParent` nos dois temas. Foi assim que apareceu o fundo errado da caixa parcial no escuro (faltava `dark:data-[state=indeterminate]:bg-primary`), corrigido antes das passagens do axe. O axe não mede o contraste de componentes não textuais, por isso não o apanharia.

### Como correr o axe numa worktree

O caminho das worktrees tem `.claude`, e o glob `testMatch` do Jest não aceita pastas que começam por ponto: o `test-storybook` diz «No tests found». Nem `--index-json` nem uma letra de unidade (`subst`) resolvem, porque o Jest volta ao caminho real. Resolve-se com um `test-runner-jest.config.js` temporário no pacote do Storybook, com `testRegex` no lugar do `testMatch`:

```js
import { getJestConfig } from '@storybook/test-runner';
export default { ...getJestConfig(), testMatch: undefined, testRegex: 'src[\\\\/].*\\.stories\\.(js|jsx|mjs|ts|tsx)$' };
```

Apaga-se no fim, como o `.storybook-axe`. Para não colidir com as outras sessões na 6006, o `storybook-static` foi servido na 6105.

## Integração

Rebase sobre a `refactor/ds-v3` depois dos tickets 02, 03, 04 e 06. Houve um conflito, previsto, com o 02, na linha de classes do `primitives/checkbox.tsx`: o 02 trocou o foco pelo utilitário `focus-ring` e tirou as classes `group-has-focus-visible/field-label:*`. Ficou a linha do 02, com as quatro mudanças deste ticket por cima: `rounded-checkbox`, a borda `control-checked-border` (no marcado e no marcado inválido) e as classes `data-[state=indeterminate]`.

Depois do rebase:

| Verificação | Resultado |
|---|---|
| `typecheck`, `lint:i18n:framework`, `build:framework` | passam |
| `lint` do DS | 0 erros e os 2 avisos antigos |
| `test` do DS | 1297 de 1297, sem timeouts |
| axe nas stories da checkbox e das tabelas de dados, nos dois temas, à largura por omissão e a 375 px | 27 de 27 em cada uma das quatro passagens |
| Browser, story `GroupParent` | o parcial tem o traço, o fundo Atlântico, o raio de 4 px e, no escuro, a borda #5F86C6 |

## O que fica para depois

- O `IGRPCheckbox` ligado ao formulário tem a classe `bg-backsground` (gralha antiga, sem efeito). Não foi mexida.
