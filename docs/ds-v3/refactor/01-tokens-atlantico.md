# 01: Tokens Atlântico

**Data:** 19/11/2026 · **Branch:** `refactor/ds-v3-01-tokens-atlantico` · **Ticket:** [01-tokens-atlantico.md](../tickets/01-tokens-atlantico.md) · **Estado:** feito, por fazer commit

## O que se fez

As apps passam a receber a paleta do DS v3 só por atualizarem o pacote. O `/tokens` traz:
- os valores Atlântico nos dois temas;
- os tokens com nome para o foco, a barra ativa, a marca de selecionado, o destrutivo sólido, a ligação e as sombras;
- os raios com nome e a letra Atkinson Hyperlegible.

Os nomes antigos continuam a funcionar.

## O que mudou

### Ficheiros

| Ficheiro | Alteração |
|---|---|
| `packages/design-system/src/tokens.css` | Valores novos nos blocos `:root` e `.dark`, tokens novos, aliases, raios e letra no `@theme` |
| `packages/design-system/src/lib/tokens-contrast.test.ts` | Resolve os aliases `var(--x)`, compara cada token com o hex do DESIGN.md e mede os pares novos |
| `packages/design-system/src/components/horizon/typography/list.tsx` | Um item concluído deixou de ter `opacity-60` |
| `templates/demo-v1/src/lib/fonts.ts` | Atkinson Hyperlegible Next e Mono no lugar da Geist e da Geist Mono |
| `packages/framework/template-migrator/migrations/demo-v1/99.MIGRATIONS-19112026.md` e `payload/99/src/lib/fonts.ts` | Migração `99-fonts-atkinson-hyperlegible` |
| `templates/demo-v1/.igrp-migrations-lock.json` | Regista a migração 99 (`sync:template-lock`) |
| `packages/design-system-storybook/.storybook/preview-head.html` | Carrega a mesma letra a partir do Google Fonts |
| `.changeset/ds-v4-tokens-atlantico.md` | `patch` no design system e no template-migrator |

### Valores que mudam

O hex do DESIGN.md é a referência. No `tokens.css`, cada valor está escrito em OKLCH equivalente.

| Token | Claro | Escuro |
|---|---|---|
| `--background` | #F7F9FC (Papel) | #040F20 |
| `--foreground`, `--card-foreground`, `--popover-foreground` | #0F2236 (Basalto) | #E8EDF7 (Névoa) |
| `--card`, `--popover` | #FFFFFF | #0C2240 |
| `--primary` | #023E8A (Atlântico) | #023E8A (antes era quase branco) |
| `--primary-foreground` | #FFFFFF | #FFFFFF (antes era escuro) |
| `--secondary`, `--muted` | #EEF3F8 | #13315C |
| `--muted-foreground` | #4B5D72 | #A3B1C2 |
| `--accent` (seleção) | #E8EDF7 (Névoa) | #1D3E85 (Marian) |
| `--accent-foreground`, `--secondary-foreground` | Basalto | Névoa |
| `--destructive` | #B42318 | #FF9585, só para texto, ícones e bordas |
| `--success` | #067647 | #4ACB8A |
| `--warning` | #9A4A06 | #FDB022 |
| `--info` | #0063A0 | #7CC4F0 |
| `--border` | #DCE4EE | #2A4A78 (antes branco a 20 %) |
| `--input` | #7E8FA4 | #6F8DB8 |
| `--chart-1` a `--chart-5` | #145EC1, #DC631E, #04896A, #871082, #A18308 | #438AF1, #CF5604, #11AE89, #AE3EA8, #AF8F15 |
| `--sidebar` | #FFFFFF | #081A33 |
| `--sidebar-foreground` | #4B5D72 | #A3B1C2 |
| `--sidebar-primary` | Atlântico | Atlântico |
| `--sidebar-accent` | Névoa | Marian |
| `--sidebar-border` | igual ao `--border` | igual ao `--border` |
| `--process-completed` | alias de `--success` | alias de `--success` |
| `--indigo` | L de 0.576 para 0.56, com o mesmo matiz | sem mudança |

### Tokens novos

| Token | Claro | Escuro | Utility |
|---|---|---|---|
| `--focus-ring` | Atlântico | Névoa | `ring-focus-ring` |
| `--active-bar` | `var(--primary)` | Névoa | `bg-active-bar` |
| `--control-checked` | Atlântico | Névoa | `bg-control-checked` |
| `--control-checked-border` | Atlântico | #5F86C6 | `border-control-checked-border` |
| `--destructive-solid` | #B42318 | #B42318 | `bg-destructive-solid` |
| `--link` | `var(--primary)` | Névoa | `text-link` |
| `--shadow-raised` | sombra neutra do DESIGN.md | anel de 1 px, branco a 8 % | só com `var()` |
| `--shadow-overlay` | sombra neutra do DESIGN.md | anel de 1 px, branco a 12 % | só com `var()` |
| `--radius-checkbox`, `--radius-control`, `--radius-inner`, `--radius-surface` | 4, 6, 10 e 12 px | iguais | `rounded-checkbox`, `rounded-control`, … |
| `--font-sans`, `--font-mono` | Atkinson Hyperlegible Next e Mono, com system-ui e ui-monospace como recurso | iguais | `font-sans`, `font-mono` |

### Aliases (expand–contract)

- `--ring` passou a `var(--focus-ring)`.
- `--sidebar-ring` passou a `var(--focus-ring)`.

Ficam até nenhum consumidor os usar. Nenhum token foi retirado.

## Decisões tomadas fora do ticket

- **`--focus-ring` com valor próprio:** é um valor literal e não `var(--primary)`, para o acento de uma entidade nunca o mudar (R02). Pela mesma razão, o `--control-checked` também é literal. O `--active-bar` e o `--link` do claro seguem o `--primary`, porque o DESIGN.md diz que o acento da entidade os muda.
- **Letra no `@theme` normal:** o `--font-sans` e o `--font-mono` estão num `@theme` sem `inline`. O `next/font` de cada app define estas variáveis no `<html>` com a face que serve a partir do próprio domínio, e as utilities têm de ler essa variável. O valor do `tokens.css` só se usa quando a app não define a variável, como no Storybook.
- **`--secondary`:** o DESIGN.md não lhe dá valor, por isso usa o valor do `--muted`, com o texto principal.
- **`*-foreground` dos estados:** o DESIGN.md não lhes dá valor, por isso ficam os de antes: claros no claro e escuros no escuro. No escuro, `--destructive-foreground` continua escuro, porque o botão destrutivo sólido passa a usar `--destructive-solid` com texto branco (ticket 03).
- **`--chart-6` a `--chart-8`:** ficam com os valores antigos. O DESIGN.md só define 5 séries, mas os tokens não podem desaparecer.
- **Rampa `--seq-*`:** não foi criada. O DESIGN.md só dá os extremos. O Céu não aparece em nenhum token, e o teste confirma-o.
- **`--indigo` do claro:** escureci-o um pouco. Sobre o Papel, o texto no tint ficava a 4,47:1, abaixo de 4,5:1.
- **`IGRPTextList`:** um item concluído perdeu o `opacity-60` e manteve o risco. Com o Atlântico, o texto ficava a 3,42:1 e o axe do Storybook falhava. A regra R01 já proíbe texto com opacidade reduzida.
- **Storybook:** a letra vem de uma ligação ao Google Fonts no `preview-head.html`. Sem rede, as stories usam a letra de recurso, e os testes não falham por isso.
- **`targetFrameworkVersion: null` na migração 99:** a troca de letra não depende de nenhuma versão do framework.

## Verificação

| Comando | Resultado |
|---|---|
| `pnpm --filter @igrp/igrp-framework-react-design-system test` | 1249 testes passam (eram 1164); o teste de contraste tem agora 217 casos, mais 85 |
| `… lint` | 0 erros e os mesmos 2 avisos da onda 0 |
| `… typecheck` | passa |
| `pnpm lint:i18n:framework` | sem textos escritos no código |
| `pnpm --filter @igrp/template-migrator test` | 217 testes passam |
| `pnpm --filter @igrp/template-migrator check:drift` | sem drift; o lock regista as 100 migrações |
| `pnpm ci:local -- --only=storybook` | 512 stories passam, com o axe; antes da correção do `IGRPTextList` falhavam 2 |
| Biome no `fonts.ts` do template | sem alterações |

O teste foi escrito antes dos tokens. Na primeira execução, 80 casos falharam pelas razões esperadas.

**Tema escuro e 375 px:** corridos à parte, com uma configuração temporária do test-runner. Essa configuração mantém o `.dark` no `<html>` e pinta a tela com o `--background`, porque o addon de fundos usa #333. Em cada story, confirma também o tema e a largura em que correu.

A primeira passagem no escuro deu 40 falhas, todas por `color-contrast`, e foram corrigidas neste ticket (ver «Correções do tema escuro»). Depois da correção:

| Passagem | Resultado |
|---|---|
| Tema claro, largura por omissão (`ci:local --only=storybook`) | 512 de 512 passam |
| Tema claro, 375 px | 512 de 512 passam |
| Tema escuro, largura por omissão | 512 de 512 passam |
| Tema escuro, 375 px | 512 de 512 passam |

### Correções do tema escuro

- **`text-primary` passou a `text-link` em todo o `src` do DS.** São 15 ficheiros, entre eles o `IGRPColors`, o `IGRPHeadline`, o `IGRPTextList` (através do `IGRPColors`), o `IGRPPdfViewer`, o `IGRPStatsCard`, o `Badge`, a variante `link` do `Button` e as ligações dentro do `Empty`, do `Field`, do `Item` e do rich text.
  - Porquê: o `--primary` é Atlântico nos dois temas. Usado como texto sobre o fundo escuro, ficava a 1,88:1.
  - No claro não muda nada: o `--link` do claro é `var(--primary)`, e o acento de uma entidade continua a mudá-lo.
  - Um teste novo em `colors.test.ts` falha se algum ficheiro do `src` voltar a usar `text-primary`.
  - O `Badge` outline em primary passou também a `border-link`, para a borda acompanhar o texto.
- **`Select` dentro de um `InputGroupAddon`:** o primitivo `input-group` passa a pôr o fundo do `select-trigger` transparente no escuro, como o `InputGroupInput` já fazia. O trigger somava o seu tom ao do grupo, e o texto do prefixo do `IGRPInputUrl` ficava a 3,8:1.
- **Stories:** no RadioGroup, `text-gray-500` passou a `text-muted-foreground`. No RichText, a amostra perdeu a cor inline #1d4ed8, porque nenhum hex fixo passa nos dois temas.

**Não verificado:** o template no browser com a letra nova.

## O que fica para depois

- **Ticket 02:** os primitivos ainda usam `ring-ring/50`. Como `--ring` agora é `--focus-ring`, o anel já tem a cor nova, mas a 50 % de opacidade. O ticket 02 passa-o a anel opaco de 2 px com 2 px de folga.
- **Ticket 03:** o `Badge` destrutivo do escuro usa `bg-destructive/60` com texto branco, e o contraste é fraco (já era antes). O ticket 03 passa-o para `--destructive-solid`.
- **Ticket 04:** o `--sidebar-active` continua a ser 10 % do `--sidebar-primary` (18 % no escuro). O item ativo com a barra e a seleção é o ticket 04.
- **Fora do DS:** ainda há `text-primary` no `templates/demo-v1/src/components/home-overview.tsx`, no `packages/framework/next-ui/src/templates/loading.tsx` e no `plugins/igrp/skills/design-system/references/horizon.md`. No template, a mudança obriga a uma migração.
- **Ticket 21 (nota de migração):**
  - nas apps, `text-primary` como texto fica ilegível no escuro e passa a `text-link`;
  - todas as cores mudam de valor, por isso o estilo próprio das apps assente no slate antigo tem de ser revisto;
  - a letra é mais larga do que a Geist;
  - as apps têm de copiar o `fonts.ts` ou aplicar a migração 99.
