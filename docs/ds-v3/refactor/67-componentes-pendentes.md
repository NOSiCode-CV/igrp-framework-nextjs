# Componentes pendentes dos registos 61, 63, 64 e 65

**Data:** 02/12/2026 · **Branch:** `refactor/ds-v3-67-componentes-pendentes`, a partir da `refactor/ds-v3` (`e947a926`) · **Origem:** o «Fica para depois» dos registos 61, 63, 64 e 65, na parte dos componentes básicos, dos tooltips e da marca. A referência são os boards «Botão», «Tooltip», «Horizonte» e «Acento por entidade» do canvas «Horizon DS v3».

Os agentes 66 (campos, formulário, altura da barra de ações) e 68 (documentação, skill do plugin, stories e `DESIGN.md`) trabalharam ao mesmo tempo, noutras cópias. Esta branch não mexe nos ficheiros deles.

## Mudança

### Botão com motivo

- **Motivo lido uma vez:** com o tooltip do motivo aberto, o Radix junta o id do tooltip ao `aria-describedby`. O texto do motivo por baixo do botão sai do `aria-describedby` enquanto o tooltip está aberto. O tooltip tem o mesmo texto, por isso a descrição fica com o motivo uma vez, aberto ou fechado.
  - O `IGRPButton` controla o `open` do tooltip para saber quando está aberto.
- **Trigger de popup com motivo:** um menu ou um select já não abre. O `pointerdown` e as teclas Enter, Espaço, ↓ e ↑ são cancelados, como o clique já era. Os triggers do Radix verificam o `defaultPrevented` e não abrem.
  - O Tab e as outras teclas passam.
  - Um trigger de popup sem motivo mantém o `disabled` nativo, como no registo 64.

### Traço do horizonte

- O traço de 2 × 64 px do `IGRPPageHeader` passa para dentro da coluna do título, como primeiro filho, em `absolute` sem `left`.
- Sem `left`, um elemento absoluto fica na sua posição estática na horizontal: o início da coluna do título, depois do botão de voltar.
- O `bottom` vem do cabeçalho, que é a caixa posicionada mais próxima. O traço fica sobre a linha `--border`.
- A coluna do título existe sempre, com ou sem `meta`.

### Atraso de 300 ms

- **Barra lateral recolhida:** o `SidebarMenuButton` passa o `IGRP_TOOLTIP_DELAY` ao seu `Tooltip`. Fica com 300 ms com qualquer provider.
- **next-ui:** o `IGRPNestedProviders` tinha o `IGRPTooltipProvider` com `delayDuration={0}`. Por isso todos os tooltips das apps abriam sem atraso, não só os da barra lateral. Passa a usar o padrão do provider, 300 ms.
- **`IGRPInfoTip`:** o registo 15 define-o como «pré-visualizar e fixar». O hover mostra a ajuda, e um clique, Enter ou Espaço fixam-na. O hover passa a esperar 300 ms. O foco abre logo (Radix) e o clique fixa logo (`onClick`).
- A barra de ferramentas do texto rico deixa de fixar `delayDuration={300}` e herda o padrão.

### Barra lateral nas apps

- O contentor da barra lateral no `IGRPRootProvidersFull` (next-ui) passa de `z-45` a `z-(--z-sticky)`.
- Com 45, a barra lateral ficava por cima do fundo dos diálogos (`--z-overlay`, 40). O `z-45` vinha de 2025, quando o cabeçalho tinha `z-40`. O cabeçalho já está em `--z-sticky`.

### Acento por entidade

- **`igrpBrandingToCss`** (e o `IGRPBrandingStyle`) só emite o `--primary` no claro e o `--primary` e o `--link` no escuro. Cada valor tem de passar o `igrpCheckEntityAccent` (contraste de 4,5:1).
- Os outros tokens de uma marca, e um acento que falha a verificação, deixam de ter efeito.
- **A marca guardada não muda.** O filtro corre só ao gerar o CSS. O `igrpParseBranding` continua a devolver todos os tokens, por isso o editor do Centro de Aplicações não os perde ao gravar.
- **`IGRP_BRANDING_CORE_TOKENS`:** o catálogo do editor passa de 50 tokens a dois, `--primary` e `--link`. O `--link` só vale no escuro; o catálogo não tem tema, por isso o JSDoc diz isso e remete para o `igrpCheckEntityAccent`.
- É uma mudança de comportamento para as marcas do Centro de Aplicações. Está no changeset.

## Verificação

- **TDD:** os testes novos falharam antes da mudança pela razão esperada:
  - `componentes-pendentes-67.test.tsx` (novo, 7 testes): descrição com o motivo uma vez, menu que não abre, traço sob o título (3 casos), atraso da barra lateral e do InfoTip. Os 3 do traço falharam porque o traço estava fora da coluna do título.
  - `branding-css-accent.test.ts` (next-ui, novo, 4 testes): 3 falharam; o que confirma que a marca guardada não muda passou antes e depois.
  - `nested-tooltip.test.tsx` (next-ui, novo): o provider tinha 0.
  - `layout-composition.test.tsx` (next-ui): um teste novo para o `--z-sticky` da barra lateral.
- **Testes atualizados:**
  - `button-basicos.test.tsx`: fixava o id do motivo no `aria-describedby` com o tooltip aberto. Passa a verificar a descrição acessível.
  - `branding-catalog.test.ts` e `branding-css.test.ts`: usavam os 50 tokens e tokens arbitrários (`--a`, `--b`, `red`).
- **Design system:**
  - `test`: 219 ficheiros e 2 400 testes. Na corrida completa, 1 teste de guarda do `itens-movimento.test.tsx` passou os 5 s por carga da máquina; corrido sozinho, o ficheiro passa (24 testes).
  - `typecheck` e `format:check` passam; `build:ds` passa, com o `check:dist`.
  - `lint`: 0 erros e os 4 avisos que já existiam.
- **next-ui** (depois de `pnpm build:auth`, `build:next-types` e `build:ds`): `test` com 42 ficheiros e 419 testes a passar, 3 ignorados; `typecheck`, `lint` e `format:check` passam.
- **`@igrp/framework-next`:** não mudou. Os testes do `get-branding` passam pelo `igrpParseBranding`, que não mudou.
- **Não verificado no browser:** o traço com o botão de voltar, os 300 ms com um rato real, o menu bloqueado com um leitor de ecrã e a barra lateral por baixo de um diálogo.

## Fica para depois

- **Células com 2 linhas** (registo 64): o board pede reticências só quando há um elemento focável. Fica como está.
- **Renomear props** (registo 64): `variant="primary"` e `color` → `status`.
- **Migração das marcas guardadas:** os tokens fora do acento ficam guardados sem efeito. Falta decidir se o Centro de Aplicações os mostra ou os limpa.
- **Trigger de popup sem motivo:** mantém o `disabled` nativo. Agora que o bloqueio existe, pode passar a `aria-disabled` como os outros botões.
