# 16: IGRPTimestamp

**Data:** 22/11/2026 · **Ticket:** [16-timestamp.md](../tickets/16-timestamp.md) · **Estado:** feito na branch `refactor/ds-v3-16-timestamp`

## O que se fez

Há um componente novo, o `IGRPTimestamp`, que mostra uma data como texto. Até 24 horas de distância a data é relativa («há 12 min»); depois disso, mostra a data e a hora («20/11/2026, 14:18»). O fuso é sempre explícito, por omissão o de Cabo Verde, por isso o servidor e o browser escrevem a mesma hora. A data completa aparece num tooltip que também abre com o foco e faz parte do nome acessível. A lógica do tempo relativo vem do Timestamp do Astryx (v0.7.16).

## O que mudou

### Ficheiros

| Ficheiro | Alteração |
|---|---|
| `components/horizon/timestamp.tsx` (novo) | `IGRPTimestamp` e `IGRPTimestampProps`, com o aviso de licença MIT da Meta no topo |
| `src/index.ts` | Exporta o componente e o tipo |
| `COMPONENTS.md` | Linha «Date and time as text» |
| `components/horizon/__tests__/timestamp.test.tsx` (novo) | 10 testes |
| `design-system-storybook/src/stories/timestamp.stories.tsx` (novo) | `Estados` (com `play`) |
| `plugins/igrp/skills/design-system/references/horizon.md` | Entrada do `IGRPTimestamp` |
| `.changeset/ds-v3-timestamp.md` | `patch` |

### API e comportamento

- **`value`:** um `Date`, uma string ISO 8601 ou milissegundos. Um valor que não seja uma data não mostra nada.
- **`format`:**
  - `"auto"` (por omissão): relativo até 24 horas de distância, no passado ou no futuro («agora», «há 12 min», «há 3 h», «daqui a 5 min»); depois disso, dd/mm/aaaa, hh:mm;
  - `"absolute"`: sempre a data e a hora.
- **`timeZone`:** por omissão, o fuso do `IGRPI18nProvider`; sem ele, `Atlantic/Cape_Verde`. O idioma vem do `useIGRPLocale()`.
- **Servidor e cliente:** no servidor e na hidratação, o componente mostra sempre o texto absoluto, no fuso explícito, e por isso os dois coincidem. Só depois de ler o relógio no cliente passa ao texto relativo.
- **Relógio:** há um só intervalo de 15 s para todos os timestamps relativos da página, e só existe enquanto houver algum montado. A hora é lida ao segundo, arredondada para cima, para nunca ficar atrás da hora real. Um timestamp com `format="absolute"` não se atualiza.
- **Acessibilidade:**
  - o componente é um `<time datetime>` focável (`tabIndex={0}`), envolvido no `IGRPTooltip`, que abre com hover ou foco e mostra a data completa («domingo, 22 de novembro de 2026 às 15:37»);
  - num texto relativo, o `aria-label` começa pelo texto visível e acrescenta a data completa («há 12 min, sexta-feira, 20 de novembro de 2026 às 14:18»);
  - um texto absoluto não tem `aria-label`: o nome é o texto visível, e a data completa fica no tooltip.

## Decisões tomadas fora do ticket

- **O tooltip é o `IGRPTooltip` do DS, e não o hover card do Astryx.** O hover card tem várias linhas e permite copiar a data; o ticket só pede a data completa.
- **O texto relativo usa o estilo curto do `Intl.RelativeTimeFormat`** («há 12 min», «há 3 h»), que é a forma que o spec mostra. Abaixo de um minuto, mostra «agora».
- **A data absoluta usa dd/mm/aaaa**, com o ano completo, como o `IGRPDateField`. O `dateStyle: "short"` do pt-PT daria o ano com 2 algarismos.
- **O `tabIndex` no `<time>` desativa a regra `jsx-a11y/no-noninteractive-tabindex` só nessa linha**, como o `tooltip.tsx` já faz: sem paragem de Tab, o tooltip não abria com o teclado.

## Verificação

- **TDD:** os 7 testes de comportamento foram escritos antes do componente e falharam porque o módulo não existia. O teste do relógio partilhado foi escrito com essa alteração. Os dois testes do arredondamento do relógio falham com o arredondamento anterior (confirmado em cada um) e passam com o atual.
- O relógio dos testes é fixo (`vi.useFakeTimers({ toFake: ["Date"] })`), e as horas esperadas estão em Cabo Verde, seja qual for o fuso da máquina.
- **Comandos:**

| Comando | Resultado |
|---|---|
| `test` do DS | 1473 testes passam |
| `lint` do DS | 0 erros; os 2 avisos já existiam |
| `typecheck` do DS | passa |
| `pnpm lint:i18n:framework` | sem textos escritos no código (os textos vêm do `Intl`) |

- **Browser** (Storybook construído, story `Estados`, num browser com o fuso de Cabo Verde): «agora», «há 2 h», «21/11/2026, 13:49» e o `aria-label` com a data completa apareceram como esperado. Uma data de há 12 minutos apareceu como «há 11 min»: era o arredondamento do relógio (ver «Revisão»).

- **Axe do Storybook:** foi corrido com o Storybook construído, servido na porta 6106, e o mesmo runner dos tickets anteriores. Nas primeiras corridas, a story `Estados` falhou por duas razões. Primeiro, as datas eram calculadas quando o módulo carregava, e o runner chegava à story minutos depois; agora são calculadas no render. Depois, o relógio arredondado para baixo ao segundo mostrava «há 11 min»; ver «Revisão». Na corrida final:

| Passagem | Resultado | Story do Timestamp |
|---|---|---|
| Tema claro, 1280 px | 560 de 560 passam | passa |
| Tema claro, 375 px | 557 de 560 passam; as falhas são do servidor estático | passa |
| Tema escuro, 1280 px | 524 de 560 passam; 30 stories falham por `color-contrast` | passa |
| Tema escuro, 375 px | 529 de 560 passam; 30 stories falham por `color-contrast` | passa |

As falhas de contraste no escuro são as mesmas da `refactor/ds-v3` antes da onda 4 e dos tickets 19, 18 e 17. Nenhuma é nova.

## Revisão

Na revisão e na verificação no browser apareceram três pontos, todos corrigidos:
- **Hook condicional:** em `timeZoneProp ?? useIGRPTimeZone()`, o hook só era chamado quando não havia prop. Agora é sempre chamado.
- **Um intervalo por timestamp:** cada timestamp tinha o seu próprio intervalo de 15 s, mesmo quando mostrava a data absoluta. Agora há um só intervalo partilhado, e um timestamp absoluto não se atualiza (testado).
- **Relógio arredondado para baixo:** primeiro estava arredondado a 15 s, e o tempo decorrido podia parecer até 15 s mais curto; uma data de há 12 minutos aparecia como «há 11 min». Passou a ser arredondado ao segundo, mas ainda para baixo, e o axe voltou a apanhar «há 11 min» perto do fim de um segundo. Agora é arredondado para cima, ao segundo: nunca fica atrás da hora real e, no máximo, adianta-se menos de um segundo. Cada um dos dois casos tem um teste que falha com o arredondamento anterior.

## O que fica para depois

- **Uma paragem de Tab por timestamp:** uma lista longa de registos de auditoria terá muitas paragens de Tab. O ticket pede que o tooltip abra com o foco. Se for incómodo, o tooltip pode passar para a linha da lista.
- **Hover card com várias linhas e cópia da data**, como no Astryx, se a auditoria o pedir.
