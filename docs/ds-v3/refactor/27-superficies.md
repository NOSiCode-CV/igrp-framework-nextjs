# Superfícies elevadas como no canvas

**Data:** 23/11/2026 · **Branch:** `refactor/ds-v3-27-superficies`, a partir da `refactor/ds-v3` (`46753375`), integrada por merge, `dd0f6fa7` · **Origem:** canvas «Horizon · Identidades v3» · Superfícies elevadas

Registo reconstruído a partir do histórico do git a 30/11/2026. A branch tem 1 commit (`08fc0cb8`).

## O que mudou

### Fundo dos diálogos

- Token novo `--scrim` no `tokens.css`: `rgb(15 34 54 / 45%)` no claro, `rgb(0 0 0 / 60%)` no escuro. Utilitário `bg-scrim`.
- `Dialog`, `AlertDialog`, `Sheet` e `Drawer` usam `bg-scrim`, em vez de `bg-black/10`. O desfoque fica.

### Hover nos menus

- Em `DropdownMenu`, `ContextMenu`, `Menubar` e `Select`, o item com o rato ou com o foco do teclado passa a `bg-muted` e `text-foreground`.
- Antes era `--accent`, a cor de seleção. Um item com o rato parecia escolhido.
- O sub-trigger aberto segue a mesma regra.

### Ficheiros de apoio

- `COMPONENTS.md`: deltas «Overlays» e «Menu items».
- Changeset `ds-v3-superficies` (`patch`). Migração: nada a fazer.

## Verificação

O commit acrescenta `primitives/__tests__/superficies.test.tsx`, com 3 casos:

- os valores do `--scrim` nos dois temas;
- o fundo por trás do diálogo é o `--scrim`;
- o hover de um item de menu é o `--muted`, não a cor de seleção.

O git não mostra que comandos correram nem os seus resultados.
