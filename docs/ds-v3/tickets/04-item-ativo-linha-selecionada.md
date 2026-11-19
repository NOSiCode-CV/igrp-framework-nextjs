# 04: Item ativo e linha selecionada

**What to build:** O item ativo da navegação lateral e a linha selecionada da tabela marcam-se da mesma forma: tint de seleção e barra de 2 px em `--active-bar`, além do estado ARIA.

**Blocked by:** 01 (Tokens Atlântico)

**Status:** done

**Spec:** ../spec.md

- [x] Item ativo da navegação com barra lateral, fundo de seleção e `aria-current="page"`
- [x] Linha selecionada da tabela com tint `--accent` e a barra em `inset`, além da caixa marcada
- [x] ~~No escuro a barra de lote fica em `--muted`, distinta das linhas selecionadas~~ Não aplicável: o `IGRPDataTable` não tem barra de lote e, por decisão da pessoa, ela fica fora deste ticket. O teste de contraste garante que, no escuro, `--muted` é diferente de `--accent`. Ver o [registo](../refactor/04-item-ativo-linha-selecionada.md) e o `packages/design-system/KNOWN-ISSUES.md`.
- [x] Testes Vitest com Testing Library da API pública (papel e estado ARIA, foco, texto anunciado), sem testar classes
- [x] Stories com os estados das pranchetas, nos dois temas e a 375 px, sem violações do axe do Storybook (513 de 513 nas quatro passagens; no escuro, a story `With Selected Rows` deixa um aviso de contraste num badge de estado, registado no `packages/design-system/KNOWN-ISSUES.md`)
- [x] Textos de interface vindos das traduções do framework (passa `lint:i18n:framework`)
- [x] Changeset `patch` no pacote do design system
