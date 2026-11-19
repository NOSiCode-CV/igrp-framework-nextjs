# 04: Item ativo e linha selecionada

**Data:** 19/11/2026 · **Branch:** `refactor/ds-v3-04-item-ativo-linha-selecionada` · **Ticket:** [04-item-ativo-linha-selecionada.md](../tickets/04-item-ativo-linha-selecionada.md) · **Estado:** integrado na `refactor/ds-v3` por merge local (`8e7fc149`)

## O que se fez

O item ativo da navegação e a linha selecionada da tabela passam a ter a mesma marca: o tint de seleção e uma barra de 2 px em `--active-bar` no lado de início. O estado ARIA não mudou: `aria-current="page"` no item ativo e a caixa marcada na linha.

## O que mudou

### Ficheiros

| Ficheiro | Alteração |
|---|---|
| `packages/design-system/src/tokens.css` | `--sidebar-active` passa a `var(--sidebar-accent)` nos dois temas |
| `packages/design-system/src/lib/tokens-contrast.test.ts` | `--sidebar-active` é o tint de seleção; `--active-bar` a 3:1 sobre ele; texto ativo a 4,5:1; no escuro, `--muted` diferente de `--accent` |
| `packages/design-system/KNOWN-ISSUES.md` | Novo: o `IGRPDataTable` não tem barra de lote; as cores de estado ficam abaixo de 4,5:1 sobre o `--accent` |
| `packages/design-system/src/components/horizon/__tests__/menu-navigation.test.tsx` | Só uma secção é a página atual, e o foco fica na escolhida |
| `packages/design-system/src/components/horizon/menu-navigation.tsx` | Secção ativa com `bg-accent` e a barra (era `bg-primary/5`) |
| `packages/design-system/src/components/horizon/data-table/table-rows.tsx` | Linha selecionada com `bg-accent` (era `bg-muted`) e a barra na primeira célula |
| `packages/framework/next-ui/src/templates/menus/utils.ts` | A barra do item ativo e a do carril do submenu passam de `bg-sidebar-primary` a `bg-active-bar` |
| `packages/design-system-storybook/src/stories/data-table.stories.tsx` | Story `WithSelectedRows`, com duas linhas selecionadas |
| `.changeset/ds-v4-item-ativo-linha-selecionada.md` | `patch` no design system e no next-ui |

### Tokens

| Token | Antes | Agora |
|---|---|---|
| `--sidebar-active` (claro) | 10 % do `--sidebar-primary` | `var(--sidebar-accent)`, Névoa #E8EDF7 |
| `--sidebar-active` (escuro) | 18 % do `--sidebar-primary` | `var(--sidebar-accent)`, Marian #1D3E85 |

Nenhum token novo nem retirado.

### Comportamento

- **Navegação lateral das apps (next-ui):** o item ativo já usava `--sidebar-active` e já tinha uma barra. Fica com o fundo de seleção do token novo, e a barra passa a `--active-bar`. No escuro, a barra em `--sidebar-primary` (Atlântico) ficava a 1,88:1 sobre a barra lateral.
- **`IGRPMenuNavigation`:** a secção ativa ganha o fundo de seleção e a barra. O texto continua em `text-link`.
- **`IGRPDataTable`:** a linha selecionada usa `--accent` e a barra na primeira célula. A barra fica na célula porque uma `box-shadow` no `<tr>` não é fiável em todos os browsers.

## Decisões tomadas fora do ticket

- **A barra fica no next-ui e não no primitivo `sidebar`.** O next-ui já desenha a barra com um `before:`, incluindo a do carril do submenu, que fica noutra posição. Pôr outra barra no primitivo dava duas barras, e o primitivo vem do shadcn (registo de drift). Quem usa o primitivo `SidebarMenuButton` diretamente fica com o fundo de seleção (`data-active` já usava `--sidebar-accent`), sem barra.
- **`aria-current` no primitivo:** não se acrescentou. O `isActive` do primitivo também se usa numa pasta com um filho ativo, que não é a página atual. O next-ui já põe `aria-current="page"` no link (`menu-item-link.tsx`), e o `IGRPMenuNavigation` já o tinha.
- **Sem `aria-selected` na linha:** numa tabela simples (sem `role="grid"`), o estado anunciado é a caixa marcada «Selecionar linha». O ticket 19 (tabela virtualizada) pode rever isto se passar a grelha.
- **Branding:** uma app que pintava a barra só com `--sidebar-primary` passa a segui-la pelo `--primary` no claro (o `--active-bar` do claro é `var(--primary)`). O `--active-bar` ainda não está no catálogo de branding do next-ui.
- **Barra de lote fora do 04 (decisão da pessoa, opção b):** o `IGRPDataTable` não tem barra de ações em lote, e este ticket não a cria. O critério ficou como não aplicável. O teste de contraste garante só que, no escuro, o `--muted` (onde a barra há de ficar) é diferente do `--accent` das linhas selecionadas. A falta da barra está no `packages/design-system/KNOWN-ISSUES.md`.

## Verificação

O teste de contraste foi escrito antes do token: na primeira execução, 6 casos falharam pelas razões esperadas (3 por tema).

| Comando | Resultado |
|---|---|
| `test` do DS | 1259 testes passam, em 106 ficheiros (corrido com `--pool=threads --testTimeout=60000`, por causa da carga das outras sessões) |
| `lint` do DS | 0 erros e os mesmos 2 avisos antigos |
| `typecheck` do DS | passa |
| `lint:i18n:framework` | sem textos escritos no código |
| Testes do next-ui em `src/templates` | passam |
| Build do DS e do Storybook | passam; o CSS gerado tem a barra na primeira célula (`[data-state=selected]>*:first-child`) e o tint da linha selecionada vem depois do `hover` |

**Axe do Storybook,** com a configuração temporária do handoff:

| Passagem | Resultado |
|---|---|
| Tema claro, largura por omissão | 513 de 513 passam |
| Tema claro, 375 px | 513 de 513 passam |
| Tema escuro, largura por omissão | 513 de 513 passam |
| Tema escuro, 375 px | 513 de 513 passam |

A story nova `With Selected Rows` passa nos quatro, mas no escuro o axe deixa um aviso de `color-contrast`: o badge suave «Inactive» de uma linha selecionada fica a 4,47:1. Ver «O que fica para depois».

**Como se correu o axe nesta worktree:** o test-runner não encontra as stories quando o caminho tem `\.claude`, porque o glob do Jest lê `\.` como um ponto escapado. Correu-se a partir de uma pasta temporária sem pontos no caminho, com cópia das stories, da configuração do axe e uma junção para o `node_modules` do Storybook. O código de saída foi 1 em todas as passagens só por causa de um snapshot obsoleto numa pasta `.cursor/` que a junção expôs; não tem a ver com as stories.

**Não verificado:** o menu do next-ui no template, no browser.

## O que fica para depois

- **Barra de lote:** fica por construir, registada no `packages/design-system/KNOWN-ISSUES.md`. Quando existir, usa `bg-muted`, anuncia o número de linhas selecionadas numa região viva e tira os textos das traduções.
- **Cores de estado sobre o tint de seleção:** dentro de uma linha selecionada, o texto e os badges suaves de estado ficam um pouco abaixo de 4,5:1 (no claro: indigo, destructive, success, warning e info suaves, e o texto indigo; no escuro: o indigo). Corrigir obriga a mudar valores que o DESIGN.md fixa, por isso ficou no `packages/design-system/KNOWN-ISSUES.md` para decisão.
- **Catálogo de branding do next-ui:** acrescentar `--active-bar` para as apps o poderem mudar no escuro.
- **Ticket 21 (nota de migração):** o item ativo deixou de ser um tint do `--sidebar-primary`; quem reescrevia `--sidebar-active` não é afetado.
