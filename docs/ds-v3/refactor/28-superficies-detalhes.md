# Superfícies elevadas: borda, anel e hovers

**Data:** 23/11/2026 · **Branch:** `refactor/ds-v3-28-superficies-detalhes`, a partir da `refactor/ds-v3` (`dd0f6fa7`), integrada por merge, `5f3670da` · **Origem:** o resto do canvas «Horizon · Identidades v3» · Superfícies elevadas, depois de [27-superficies.md](27-superficies.md)

Registo reconstruído a partir do histórico do git a 30/11/2026. A branch tem 1 commit (`1078d1d7`).

## O que mudou

### Contorno das superfícies

- `Popover`, `HoverCard`, `Select`, `DropdownMenu`, `ContextMenu` e `Menubar`: `border border-border` e `shadow-(--shadow-overlay)`, em vez de `shadow-md`/`shadow-lg` com `ring-1 ring-foreground/10`.
- `Dialog` e `AlertDialog`: a mesma sombra, sem borda. O fundo `--scrim` separa-os da página.
- No escuro, o `--shadow-overlay` é um anel de 1 px branco a 12 %, em vez dos 10 % de antes.
- O `NavigationMenu` não mudou.

### Hover em muted

Estes passam de `hover:bg-accent` a `hover:bg-muted`:

- as setas do `IGRPInputNumber`;
- o seletor de país do `IGRPInputPhone`;
- o `IGRPTabs`, variante `underline`;
- o `Badge` `outline` com ligação.

### Ficheiros de apoio

- `COMPONENTS.md`: delta «Elevated surfaces».
- Changeset `ds-v3-superficies-detalhes` (`patch`). Migração: nada a fazer.

## Verificação

O commit acrescenta 3 grupos de casos a `primitives/__tests__/superficies.test.tsx`. Os testes leem as fontes, não o DOM:

- 6 ficheiros de menus e popovers com `border border-border` e `shadow-(--shadow-overlay)`, sem `ring-foreground/10`;
- 2 ficheiros de diálogos com `shadow-(--shadow-overlay)`;
- 4 ficheiros sem `hover:bg-accent`.

O git não mostra que comandos correram nem os seus resultados.
