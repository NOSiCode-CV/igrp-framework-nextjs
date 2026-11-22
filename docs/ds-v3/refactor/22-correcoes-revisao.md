# Correções da revisão final (depois do ticket 21)

**Data:** 22/11/2026 · **Branch:** `refactor/ds-v3-22-correcoes-revisao`, a partir da `refactor/ds-v3` (`c98960d8`) · **Origem:** pontos em aberto em [21-nota-migracao.md](21-nota-migracao.md)

## O que se fez

Resolveram-se os pontos da revisão final que não precisavam de decisão de design: os defeitos 4 a 8, os consumidores dos aliases, os avisos do axe no Storybook e o `COMPONENTS.md`. As diferenças face ao spec (pesos de letra, `--control-checked`, sublinhado das ligações no escuro) ficam para decisão.

## O que mudou

### Defeitos 4 a 8 (teste primeiro: os 8 testes novos falharam antes da correção)

- **Hook novo `useIGRPExternalFieldChange`** (`src/lib/use-external-field-change.ts`, interno): chama a função do campo quando o valor muda por fora (`reset()`, `setValue()`, `resetKey`). Usa o `subscribe` do react-hook-form; as alterações do próprio controlo chegam como eventos `change`/`blur` e são ignoradas. Confirmei com um teste descartável que o `reset()` emite sem `type`, mesmo quando o valor não muda.
- **`IGRPDateField`:**
  - Enter com texto que não é data trava o envio e mostra o erro;
  - ano antes de 1000 é recusado (chave nova `dateField.year` em pt, en e fr);
  - texto e erro limpos quando o valor muda por fora: `value` novo (efeito que compara com o último valor que o campo escreveu) e `reset()` (hook).
- **`IGRPPhoneField`:** o número verificado e o erro seguem um valor vindo de fora (hook no formulário; ajuste de estado durante o render para o `value` controlado, porque o lint do React Compiler recusa `setState` num efeito).
- **`IGRPIdentifierField`:** cada pesquisa guarda o número para que correu, e o resultado só aparece enquanto o campo tem esse número.
- **`IGRPAddressField`:** o `field.ref` vai para a ilha (ou para o país, fora de Cabo Verde), e o erro do grupo descreve todos os controlos, com `aria-invalid`.
- **`IGRPInputPhone`:** colar num campo só de leitura (desativado com motivo) não faz nada.

### Aliases `--ring` e `--sidebar-ring`

- next-ui: a ligação para saltar ao conteúdo (`focus:focus-ring`), o breadcrumb e o botão da pesquisa (`command-search.tsx`, apanhado pelo teste alargado) deixam o anel próprio.
- `outline-ring/50` → `outline-focus-ring/50` no `index.css` do design system, no do Storybook e no `globals.css` do template, com a migração `100-outline-focus-ring` (payload com o ficheiro inteiro, como as migrações 60 e 99) e o lock regenerado.
- Catálogo de branding: `--sidebar-ring` sai e entra `--active-bar`, que o registo 04 pedia; continuam 50 tokens.
- `focus-ring.test.ts` lê agora também o CSS do design system, o next-ui, o CSS do Storybook e o `src/` do template.
- Já nenhuma fonte usa os aliases. Só o `tokens.css` os define. Retirá-los fica para quando as apps tiverem migrado.

### Axe no Storybook

As duas stories tinham `a11y: { test: 'todo' }` desde antes da v3. Com o axe em `error`:
- **`Sidebar`:** o `SidebarGroupLabel` usava `text-sidebar-foreground/70`, a 3,34:1 no claro com os tokens da v3. Passou a `text-sidebar-foreground`; o mesmo nos menus do next-ui (`section-group.tsx`, `search-results.tsx`). Registado nos deltas do shadcn.
- **`FieldDescription`:** defeito da story, que passava o texto do `IGRPLabel` como filho; o componente lê a prop `label` e desenhava um rótulo vazio. As três stories passaram a `label`.
- **`Sidebar`, segunda passagem:** com o contraste resolvido, o axe apontou `landmark-main-is-top-level`: a story punha um `<main>` dentro do `SidebarInset`, que já é `<main>`. Passou a `<div>`.
- As duas exceções `'todo'` saíram; as stories ficam no `error` do `preview.ts`.

### `COMPONENTS.md` e `CLAUDE.md` do pacote

- Deltas novos: ligações em `text-link`, `Checkbox` (canto e ícone parcial), ícone de erro no `FieldError` e no `FormMessage`, `Input`/`Textarea` (autofill e `aria-disabled`), `InputGroup`, `Sidebar`.
- Regra dos plurais reescrita: há pares `…One`/`…Other`, e a contagem 0 nunca usa nenhum dos dois.
- Política de `dark:` nos primitivos: passa a admitir o `dark:bg-transparent` que anula a tinta de um controlo dentro de outro, como o próprio shadcn faz no `InputGroupInput`.

## Decisões tomadas fora do pedido

- **`{count}` e `{n}`:** as chaves novas misturam os dois nomes de marcador. Não mudei, porque as apps podem já sobrepor estas chaves.
- **Repetições no código (`timestamp.tsx`, `action-sheet.tsx`, `data-table/index.tsx`):** não mexi; são refactors sem defeito.

## Verificação

| Comando | Resultado |
|---|---|
| `test` do design system | 1495 testes passam |
| `lint` do design system | 0 erros, os 2 avisos de sempre |
| `typecheck` do design system | passa |
| `lint:i18n:framework` | sem textos no código |
| `test`, `lint`, `typecheck` do next-ui | 319 testes passam; sem problemas |
| `template-migrator`: `test`, `typecheck`, `check:drift` | 217 testes; sem drift |
| `pnpm build:framework`, depois `ci:local` completo | `drift`, `skills`, `i18n` e `verify` passam. O `e2e` falhou porque o `next/font` (Turbopack) recusou o URL do Google Fonts (`kit` e `skey`, «queries have exactly one entry»). O `storybook` falhou no `Sidebar` por um `<main>` dentro de outro `<main>` na story |
| Depois de corrigida a story: `ci:local -- --only=storybook,e2e` | os dois passam; o erro do `next/font` não voltou |

## O que fica para depois

- Decidir as diferenças face ao spec: pesos de letra, `--control-checked` no checkbox e no rádio, ligações sublinhadas no escuro.
- Retirar `--ring` e `--sidebar-ring` do `tokens.css` quando as apps tiverem aplicado a migração 100.
- O erro intermitente do `next/font` com o Google Fonts no Turbopack: se voltar, a saída é servir a letra com `next/font/local`.
- `errorText` no resumo de erros (registo 08) e a barra de lote (`KNOWN-ISSUES.md`), que já estavam registados.
