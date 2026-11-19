# 02: Foco único

**Data:** 19/11/2026 · **Branch:** `refactor/ds-v3-02-foco-unico` · **Ticket:** [02-foco-unico.md](../tickets/02-foco-unico.md) · **Estado:** integrado na `refactor/ds-v3` por merge local (`d137fd66`), depois de rebase sobre o 03 e o 06

## O que se fez

Todos os componentes focáveis do design system mostram o mesmo anel: 2 px em `--focus-ring`, com 2 px de folga. O anel vem de um só utilitário, `focus-ring`, definido no `tokens.css`. Nos campos compostos, o anel envolve o grupo e o controlo interior não mostra o seu.

## O que mudou

### Utilitário

```css
@utility focus-ring {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}
```

Usa-se sempre com uma variante de estado:
- `focus-visible:focus-ring` num controlo;
- `has-[…:focus-visible]:focus-ring` no invólucro de um controlo composto, com `focus-visible:outline-none` no controlo interior.

### Ficheiros

| Ficheiro | Alteração |
|---|---|
| `packages/design-system/src/tokens.css` | Utilitário `focus-ring` |
| 24 primitivos em `src/components/primitives/` | `focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50` (e variantes) passa a `focus-visible:focus-ring` |
| 15 componentes em `src/components/horizon/` | O mesmo, nos anéis próprios de `IGRPBadge`, `IGRPBanner`, `IGRPMenubarTrigger`, `IGRPPdfViewer`, `IGRPStatsCard`, `IGRPTabs`, `IGRPLink`, `IGRPTextList`, filtro numérico da tabela, `IGRPInputColor` e seletor de datas múltiplas |
| `src/lib/tokens-contrast.test.ts` | O utilitário tem 2 px, sólido, `--focus-ring` e 2 px de folga; o `--focus-ring` é literal nos dois temas |
| `src/lib/focus-ring.test.ts` (novo) | Falha se um componente voltar a usar `ring-ring`, `ring-sidebar-ring`, `border-ring`, `outline-ring`, `ring-primary` ou uma largura de anel própria sob um estado de foco |
| `src/components/horizon/__tests__/a11y-*.test.tsx` | Saem dois testes que verificavam as classes do anel antigo; o comportamento passa para as stories |
| `packages/design-system-storybook/src/stories/focus-ring.stories.tsx` (novo) | Três stories com `play`, descritas em «Verificação» |
| `packages/design-system/COMPONENTS.md` | O foco entra nos desvios IGRP em relação ao shadcn |
| `.changeset/ds-v4-foco-unico.md` | `patch` no design system |

### Controlos compostos

| Composto | Onde fica o anel | Interior |
|---|---|---|
| `InputGroup` | grupo, quando o `input-group-control` tem foco | `InputGroupInput` e `InputGroupTextarea` com `focus-visible:outline-none` |
| `FieldLabel` em cartão (com `Field` dentro) | cartão | `Checkbox`, `RadioGroupItem` e `Switch` sem contorno dentro do cartão |
| `IGRPInputAddOn` | invólucro | select e input sem contorno |
| `IGRPInputNumber` | invólucro, enquanto o input tem foco | input sem contorno |
| `IGRPInputPhone` | raiz do campo (país e número) | input sem contorno; o seletor de país deixou de ter anel próprio |
| `IGRPRichTextEditor` | caixa do editor, quando o texto tem foco | os botões da barra mantêm o seu anel |
| `InputOTP` | casa ativa | — |
| `Calendar` | dia focado | — |

### Comportamento

- O anel deixou de ser um halo a 50 % de 3 px e passou a opaco, de 2 px, com 2 px de folga.
- Ao focar, a borda dos campos já não muda de cor. Fica um só sinal de foco.
- O acento da entidade (`--primary`) não muda o anel. O `--focus-ring` é um valor literal desde o ticket 01.
- Os itens dos menus continuam a marcar o foco com o fundo `accent`, como no padrão de menu do WAI-ARIA. O mesmo vale para os links do `NavigationMenu`, que agora também mostram o anel.
- Numa `FieldLabel` que não é cartão, a checkbox, o rádio e o switch mostram agora o seu anel. Antes ficavam sem nenhum.

## Decisões tomadas fora do ticket

- **`outline` em vez de `box-shadow`:** o ticket pede «o contorno transparente que aparece em cores forçadas». Esse truque serve para anéis feitos com `box-shadow`, que o modo de cores forçadas apaga. Aqui o próprio anel é o `outline`, que o browser mantém nesse modo e pinta com a cor do sistema. A folga de 2 px é transparente de verdade, sobre qualquer superfície. Com `box-shadow` e `ring-offset`, a folga teria de ter a cor do fundo, e num card do tema escuro aparecia uma faixa de `--background`.
- **`!` nos cartões de escolha:** no CSS do Tailwind 4, `in-[…]:outline-none` vem antes de `focus-visible:focus-ring` e perde. Confirmei a ordem com o compilador. Por isso o controlo dentro do cartão usa `in-[[data-slot=field-label]:has(>[data-slot=field])]:outline-none!`.
- **`ring-ring-invalid` e `aria-invalid:ring-*` ficam:** o estado de erro continua a ser um halo `box-shadow`, separado do foco. É do ticket 07.
- **Hover do `Slider`:** o halo do hover passa a `ring-focus-ring/50`, o mesmo valor que tinha com `ring-ring/50`.
- **`Cropper`:** a moldura da área de corte mostra o anel quando o cropper tem foco, em vez do halo branco a 50 %.

## Verificação

| Comando | Resultado |
|---|---|
| `pnpm --filter @igrp/igrp-framework-react-design-system test` | 1257 testes passam. Na passagem completa, `build-pipeline.test.ts` falhou uma vez por tempo (5 s) com o build a correr em paralelo; sozinho, os 6 passam |
| `… lint` | 0 erros e os mesmos 2 avisos antigos (`react-hooks/incompatible-library`) |
| `… typecheck` | passa |
| `pnpm lint:i18n:framework` | sem textos escritos no código |
| test-runner do Storybook, tema claro, largura por omissão | 514 de 514 passam |
| tema claro, 375 px | 514 de 514 |
| tema escuro, largura por omissão | 514 de 514 |
| tema escuro, 375 px | 514 de 514 |

Os testes vieram antes do código. O teste do utilitário falhou primeiro por não existir `@utility focus-ring`. O teste-guarda falhou primeiro com 37 ficheiros.

**Stories novas (`Foundations/Focus Ring`):** as `play` leem o `outline` calculado no browser.
- *Same ring under an entity accent:* os mesmos controlos (botão, campo, checkbox, switch), com e sem um `--primary` de entidade. A story confirma que o acento muda mesmo o botão primário e que o anel é igual nos dois casos.
- *One ring around a composite control:* `InputGroup` com prefixo, checkbox num cartão `FieldLabel` e `IGRPInputPhone`. Confirma o anel no grupo e nenhum no controlo interior. Também verifica o anel no `IGRPMenubarTrigger`.
- *One ring around an input with add-on:* `IGRPInputAddOn`, com o anel no invólucro. Tem `a11y: 'todo'`, a mesma dívida `button-name` das stories do `IGRPInputAddOn`.

As 4 passagens do axe usaram a configuração temporária do handoff (`.storybook-axe`), apagada no fim.

**Como corri o test-runner nesta worktree:** dentro de `.claude/worktrees/…`, no Windows, o test-runner não encontra nenhuma story. O caminho fica `nextjs\.claude/…`, e a barra antes do ponto escapa-o no padrão. O modo `--index-json` escreve os testes gerados no `%TEMP%`, fora do `rootDir` do Jest. Contornei com `TEMP`, `TMP` e `TMPDIR` apontados para uma pasta dentro do pacote (também apagada):

```
TEMP=<pacote>/tmp-axe npx test-storybook --url http://localhost:6006 --ci --index-json --config-dir .storybook-axe
```

O `pnpm ci:local -- --only=storybook` tem o mesmo problema nas worktrees.

**Visto no browser:** compostos no tema escuro (anel em Névoa à volta do grupo), botões com e sem acento, item ativo da barra lateral (o anel cabe dentro do `p-2` do grupo).

**Não verificado:**
- as stories novas pelo Vitest do Storybook (`test:vitest`): nesta worktree a sessão do Chromium não chegou a ligar. As `play` usam o Testing Library do `storybook/test` e passaram no test-runner, nas 4 passagens;
- o modo de cores forçadas num browser real. O Chromium do Playwright não o emula nas stories. O template no browser.

## Revisão

`code-review` sobre o diff. Corrigido:
- duas classes mortas (`focus-within:border-inherit` no `InputGroup`, `outline-offset-0` no seletor de datas múltiplas);
- o teste-guarda passa a apanhar também variantes `group-has-focus-visible/…` e `peer-focus-visible`;
- os `focus-visible:ring-destructive/*` e o `focus-visible:border-destructive/40` mortos saíram do `Button`, do `Badge`, do editor de texto rico e dos campos `IGRP*` com erro. Os tickets 03 e 07 podem ter um conflito pequeno nessas linhas;
- o utilitário `focus-ring` define o `transition-property` sem o `outline`. Com `transition-all`, o anel aparecia em ~150 ms; agora aparece de imediato. As stories verificam-no sem `waitFor`;
- os dois testes antigos que verificavam classes (`IGRPInputAddOn`, `IGRPMenubarTrigger`) saíram dos `a11y-*.test.tsx`. Passaram para as stories, que leem o `outline` calculado: nova story *One ring around an input with add-on* e o menubar na story dos compostos.

Ficou por resolver: o Vitest do Storybook (`test:vitest`) não corre nenhuma story nesta worktree, nem as antigas. O Vite não resolve `react/compiler-runtime` a partir do `dist` do DS, e a sessão do Chromium não liga. As três stories passaram no test-runner, nas quatro passagens (claro e escuro, largura por omissão e 375 px).

Depois destas correções corri só as stories do foco nas 4 passagens, os testes de `src/lib` e `__tests__` (746), o lint, o typecheck e o i18n. A passagem completa das 514 stories é de antes; as mudanças seguintes só tiram classes mortas e mudam a transição.

**Depois do rebase sobre o 03 e o 06:** conflitos no `button.tsx`, no `badge.tsx`, no `IGRPSwitch` e na tabela de estado do plano. Ficaram as linhas do 03 e do 06, sem as classes de foco destrutivas. Na base nova: 1279 testes do DS passam, lint (0 erros), typecheck e i18n passam, e o axe dá 519 de 519 nas quatro passagens.

## O que fica para depois

- **Ticket 07:** rebase sobre este. Os primitivos de campo (`input`, `textarea`, `select`, `input-group`, `field`, `checkbox`, `radio-group`, `switch`) mudaram as classes de foco.
- **Fora do DS:** as apps e o template que tenham classes de foco próprias com `ring-ring` ou `ring-primary` passam a `focus-visible:focus-ring`. O `index.css` do Storybook e o `globals.css` do template têm `outline-ring/50` no `* {}` da camada base; não afeta o anel, que define a sua cor.
- **Ticket 21 (nota de migração):**
  - o anel de foco é outro (2 px opaco com folga, sem borda colorida);
  - o utilitário `focus-ring` existe para as apps usarem;
  - `--ring` continua como alias, mas nenhum componente do DS o usa.
