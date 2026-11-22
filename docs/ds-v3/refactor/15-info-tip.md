# 15: IGRPInfoTip

**Data:** 22/11/2026 · **Ticket:** [15-info-tip.md](../tickets/15-info-tip.md) · **Estado:** feito na branch `refactor/ds-v3-15-info-tip`

## O que se fez

Há um componente novo, o `IGRPInfoTip`: um botão «i» junto a um rótulo, com mais informação. O hover e o foco mostram a ajuda; um clique, Enter ou Espaço fixam-na. O comportamento vem do InfoTip do Astryx (v0.7.16).

## O que mudou

### Ficheiros

| Ficheiro | Alteração |
|---|---|
| `components/horizon/info-tip.tsx` (novo) | `IGRPInfoTip` e `IGRPInfoTipProps`, com o aviso de licença MIT da Meta no topo |
| `src/index.ts` | Exporta o componente e o tipo |
| `i18n/strings.ts`, `strings.en.ts`, `strings.fr.ts` | Chave `infoTip.moreInfoAbout`: «Mais informação sobre {label}» |
| `COMPONENTS.md` | Linha «More information next to a label» |
| `components/horizon/__tests__/info-tip.test.tsx` (novo) | 10 testes |
| `design-system-storybook/src/stories/info-tip.stories.tsx` (novo) | `JuntoAoRotulo` (com `play`) e `Fechado` |
| `plugins/igrp/skills/design-system/references/horizon.md` | Entrada do `IGRPInfoTip` |
| `.changeset/ds-v3-info-tip.md` | `patch` |

### API e comportamento

- **Props:**
  - `label`: o rótulo que a ajuda explica. O botão chama-se «Mais informação sobre {label}».
  - `content`: a ajuda, em texto curto e sem controlos.
  - `side` e `className`.
- **Abrir e fechar:**
  - o hover e o foco mostram a ajuda; sai quando o rato sai ou o foco sai;
  - um clique, Enter ou Espaço fixam a ajuda (`aria-expanded="true"`);
  - fecham-na: Escape, um segundo clique ou tecla, um clique fora, ou o foco a sair do botão.
- **Acessibilidade:**
  - enquanto a ajuda aparece, é a descrição do botão (o `aria-describedby` do Radix aponta para o `role="tooltip"`);
  - o Escape vai à camada de cima (o `DismissableLayer` do Radix), por isso, dentro de um diálogo, fecha só a ajuda;
  - o botão tem 20 px e, num ecrã tátil, uma área de toque de 44 px, sem mexer no rótulo.
- **Nada essencial só no InfoTip:** a story `JuntoAoRotulo` mostra o formato do campo no texto de ajuda por baixo, sempre visível e ligado ao campo. O InfoTip só acrescenta contexto. O JSDoc de `content` diz o mesmo.

## Decisões tomadas fora do ticket

- **É o Tooltip do Radix, controlado, e não o `IGRPTooltip`.** O `IGRPTooltip` não deixa fixar a ajuda. O InfoTip partilha o `IGRPTooltipProvider` quando existe um.
- **O conteúdo continua «hoverable»**, como o Radix faz por omissão: o rato pode passar do botão para a ajuda sem que ela feche (WCAG 1.4.13).
- **O clique não chega aos elementos à volta** (`stopPropagation`), como no Astryx: um clique no «i» dentro de uma linha clicável não abre a linha.
- **O press no botão é cancelado** para o Radix não fechar a ajuda enquanto o botão está premido. Por isso, o botão dá foco a si próprio com `focusVisible: false`: sem isso, o Chrome não lhe dava foco, ou mostrava o anel de teclado num clique.

## Verificação

- **TDD:** os 8 testes de comportamento foram escritos antes do componente e falharam porque o módulo não existia. Os testes do segundo clique, do clique fora e do foco depois do clique foram escritos antes das correções e falharam com o código anterior.
- **Comandos:**

| Comando | Resultado |
|---|---|
| `test` do DS | 1483 testes passam |
| `lint` do DS | 0 erros; os 2 avisos já existiam |
| `typecheck` do DS | passa |
| `pnpm lint:i18n:framework` | sem textos escritos no código |

- **Browser** (Storybook construído, story `Fechado`, Chrome):
  - o clique fixa a ajuda, o botão fica com o foco e sem anel;
  - um clique fora fecha-a;
  - o hover mostra-a e sair com o rato fecha-a;
  - depois do segundo clique, a ajuda sai com a animação de saída.
- **Axe do Storybook:** foi corrido com o Storybook construído, servido na porta 6106, e o mesmo runner dos tickets anteriores. Na primeira corrida, a story `JuntoAoRotulo` falhou nas quatro passagens: o `play` testava a saída do rato com o `userEvent.hover`, que é sintético, e o Radix não fecha a ajuda com movimentos sintéticos (como no jsdom). Esse passo saiu do `play`; a saída do rato foi verificada no browser, com o rato real. Na corrida final:

| Passagem | Resultado | Stories do InfoTip |
|---|---|---|
| Tema claro, 1280 px | 559 de 561 passam; as falhas são do servidor estático | passam |
| Tema claro, 375 px | 559 de 562 passam; as falhas são do servidor estático, uma delas na `JuntoAoRotulo` («The story was missing») | passam (a `JuntoAoRotulo` passou ao repetir só as stories do InfoTip) |
| Tema escuro, 1280 px | 529 de 562 passam; 24 stories falham por `color-contrast`, o resto são timeouts e `__test` | passam |
| Tema escuro, 375 px | 531 de 562 passam; 30 stories falham por `color-contrast` | passam |

As falhas de contraste no escuro são as mesmas da `refactor/ds-v3` antes da onda 4 e dos tickets 19, 18, 17 e 16. Nenhuma é nova.

## Revisão

Revisão (`code-review`, nível high) e verificação no browser, com 5 pontos:
- **o segundo clique voltava a fixar a ajuda:** para o Radix, um press no botão é um press fora da ajuda, que a fechava, e o clique a seguir voltava a fixá-la. Agora um press dentro do botão não conta como press fora (testado);
- **o clique não dava foco ao botão** (só visto no browser), por isso a ajuda fixada por um clique não fechava quando o foco saía. Agora o botão dá foco a si próprio (testado);
- **o clique mostrava o anel de foco:** agora o foco é dado com `focusVisible: false`;
- **a saída do rato não é testável no jsdom**, que não tem layout: nem o `IGRPTooltip` fecha lá. Também não é testável no `play`, porque os movimentos do `userEvent` são sintéticos. Foi verificada no browser com o rato real e fica sem teste automático;
- **o `IGRPLookupField` tem o seu próprio botão «i»**, chamado só «Mais informação», que não fixa a ajuda. Já existia; ver «O que fica para depois».

## O que fica para depois

- **Usar o `IGRPInfoTip` no `labelTooltip` do `IGRPLookupField`**, para o botão dizer que rótulo explica.
- **Ajuda com links ou botões:** o InfoTip só leva texto. Se for preciso, usar um hover card ou um popover.
