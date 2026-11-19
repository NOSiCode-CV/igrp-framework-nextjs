# Ticket 03: botão destrutivo sólido

**Data:** 19/11/2026 · **Branch:** `refactor/ds-v3-03-destrutivo-solido`, a partir da `refactor/ds-v3` (`874042d3`) · **Ticket:** [03-destrutivo-solido.md](../tickets/03-destrutivo-solido.md)

## O que se fez

O botão destrutivo passou a ser vermelho sólido #B42318 com texto branco nos dois temas. Antes era um tint (`bg-destructive/10`) com texto vermelho. O `Badge` destrutivo e as cores sólidas destrutivas do `IGRPColors` usam o mesmo fundo. No escuro, o #FF9585 (`--destructive`) fica só para texto, ícones e bordas de erro.

## O que mudou

### Tokens (`src/tokens.css`)

| Token | Claro | Escuro | Utility |
|---|---|---|---|
| `--destructive-solid-hover` (novo) | #961D14 | #961D14 | `bg-destructive-solid-hover` |
| `--destructive-foreground` | sem mudança (quase branco) | passou de escuro a quase branco, igual ao claro | `text-destructive-foreground` |

O `--destructive-foreground` é agora o texto sobre o `--destructive-solid` nos dois temas. Nenhum token foi retirado.

### Componentes

- **`Button`, variante `destructive`** (primitivo): `bg-destructive-solid text-destructive-foreground hover:bg-destructive-solid-hover`. As classes de foco ficaram como estavam (são do ticket 02).
- **`Badge`, variante `destructive`** (primitivo): o mesmo fundo e o mesmo hover em ligações. Saíram `dark:bg-destructive/60` e `text-white`.
- **`IGRPColors.solid.destructive`:** `bg`, `bgStatic`, `badge`, `bgCardIcon` e `alert` usam `bg-destructive-solid`. O `IGRPBadge`, o `IGRPAlert`, a ação do `IGRPAlertDialog` e o `IGRPInfoCard` sólidos mudam por isso. O `bgForeground` (o ponto do badge e o estado do avatar) continua `bg-destructive`, porque é um sinal gráfico e não leva texto.
- **Erros, ícones e bordas `aria-invalid`:** já usavam `--destructive` (`text-destructive`, `border-destructive`, `ring-destructive/20`). Não mudaram.

### Drift do shadcn

O `COMPONENTS.md` regista o `Button` e o `Badge` destrutivos em «IGRP-specific deltas from upstream shadcn».

### API

Nenhuma prop nova nem retirada.

## Decisões tomadas fora do ticket

- **Hover a #961D14, num token novo.** O `hover:bg-destructive/90` do shadcn clareia o vermelho sobre o fundo claro, e o texto branco ficava a 4,12–4,32:1, abaixo de 4,5:1. O DESIGN.md dá `--destructive-hover` #961D14 no claro e #FFA597 no escuro. O #FFA597 é o hover do vermelho de texto e não serve para um fundo com texto branco. Por isso o fundo sólido tem um token próprio, `--destructive-solid-hover`, igual nos dois temas. O `--destructive-hover` do DESIGN.md não foi criado, porque nenhum componente o usa ainda.
- **`--destructive-foreground` branco no escuro.** O ticket pede `--destructive-solid` com `--destructive-foreground`. O registo do ticket 01 deixou o `--destructive-foreground` do escuro escuro, a pensar em `text-white`. Fiquei com o token, para o par fundo/texto continuar a ter nome. O teste de contraste do par sólido do `destructive` passou a medir o texto sobre `--destructive-solid`.
- **Ativo:** o botão não muda de cor ao premir, só desce 1 px (`active:translate-y-px`). O ativo tem por isso o contraste do repouso, 6,57:1.

## Testes

- **Contraste (`src/lib/tokens-contrast.test.ts`):** um bloco novo, «filled destructive surfaces», lê as classes do `Button` e do `Badge` destrutivos e das cores sólidas do `IGRPColors` e mede o texto contra cada fundo que pintam, hover incluído, nos dois temas. Foi escrito antes do código e falhou em 5 casos: o `Badge` do escuro (2,12:1), o hover `/90` do claro no `Badge` (4,32:1) e no `IGRPColors` (4,12:1), e o `Button`, que o leitor de classes ainda não sabia tratar (`bg-clip-padding`). O `DESIGN_HEX` passou a conferir #961D14.
- **Comportamento (`src/components/horizon/__tests__/destructive.test.tsx`):** o botão destrutivo é alcançado por Tab, anunciado pelo verbo e objeto e ativado com Enter. Num `IGRPAlertDialog` destrutivo, o foco inicial fica em «Cancelar» e nunca na ação (DESIGN.md, «O destrutivo nunca é o foco por omissão de um diálogo»). Os dois já passavam antes da mudança: ficam como guardas.
- **Storybook:** story nova `Components/Button › DestructiveStates`, com repouso, ícone, só ícone, a carregar, desativado e foco (função `play`). O ficheiro do `Button` está em `a11y: 'todo'`, por isso a story pede `test: 'error'` para o axe a bloquear. O `Badge` destrutivo sólido já aparece na story `Colors`.

## Verificação

| Comando | Resultado |
|---|---|
| `pnpm --filter @igrp/igrp-framework-react-design-system test` | 1259 testes passam e 1 falha por timeout (ver abaixo); o teste de contraste tem 229 casos, mais 12 |
| `… lint` | 0 erros e os mesmos 2 avisos antigos (`react-hooks/incompatible-library`) |
| `… typecheck` | passa |
| `pnpm lint:i18n:framework` | sem textos escritos no código |
| `… build` e `build-storybook` | passam |

**O timeout:** o caso «emits the production JSX runtime even with NODE_ENV unset», do `src/build-pipeline.test.ts`, passou dos 5 s por omissão. Com outras cinco sessões a correr na mesma máquina, nem o worker do Vitest arrancava. Corrido isolado com `--testTimeout 60000`, os 6 casos do ficheiro passam em 37 s. O caso compila o `button.tsx` com Babel, e a única mudança neste ficheiro é a string da variante. Não comparei com a `refactor/ds-v3` nesta máquina.

**Axe do Storybook:** 513 stories (as 512 de antes e a nova `DestructiveStates`), servidas a partir do Storybook construído e corridas com a configuração temporária do handoff.

| Passagem | Resultado |
|---|---|
| Tema claro, largura por omissão | 513 de 513 passam |
| Tema claro, 375 px | 513 de 513 passam (na primeira execução falhou 1, que não se repetiu; ver abaixo) |
| Tema escuro, largura por omissão | 513 de 513 passam |
| Tema escuro, 375 px | 513 de 513 passam |

- **A falha intermitente a 375 px:** apareceu na primeira execução, com a máquina carregada. A saída filtrada não guardou o nome da story. Na segunda execução, guardada inteira, passaram todas.
- **Como correr o test-runner numa worktree:** dentro de `.claude/worktrees/…`, o test-runner não encontra stories. O Jest ignora o caminho por causa da pasta `.claude`, e o `--index-json` sozinho não resolve. Corri-o a partir de uma pasta fora do repositório, com um `package.json` mínimo, uma junção para o `node_modules` do pacote de stories e cópias de `.storybook` e `.storybook-axe`, em modo `--index-json`, contra o Storybook servido na porta 6603.
- **No browser:** a story mostra o vermelho sólido com texto branco no claro e no escuro.

## O que fica para depois

- **Ticket 02:** as classes de foco do `Button` e do `Badge` destrutivos (`focus-visible:ring-destructive/20`, `focus-visible:border-destructive/40`) ficaram por mexer.
- **`--destructive-hover` do DESIGN.md** (#961D14 / #FFA597): criar quando um componente pintar texto destrutivo com hover (menus, botão fantasma destrutivo).
- **Ticket 21 (nota de migração):** nas apps, `text-destructive-foreground` sobre `bg-destructive` fica ilegível no escuro. O fundo cheio passa a `bg-destructive-solid`.
- **Hover do sólido:** não há story com o hover, porque o Storybook não tem o addon de pseudo-estados. O contraste do hover está coberto pelo teste de contraste.
