# 17: IGRPTreeView

**What to build:** Uma árvore navegável com uma só paragem de Tab e as setas, que anuncia o nível e a posição de cada item. Porta o TreeList do Astryx.

**Blocked by:** 02 (Foco único em todos os primitivos)

**Status:** done

**Spec:** ../spec.md

- [x] `tree`, `treeitem` e `group` com `aria-level`, `aria-posinset` e `aria-setsize`
- [x] Setas movem o item realçado; direita abre, esquerda fecha; uma paragem de Tab
- [x] Aviso de licença MIT nos ficheiros que aproveitam lógica do Astryx
- [x] Testes Vitest com Testing Library da API pública (papel e estado ARIA, foco, texto anunciado), sem testar classes
- [x] Stories com os estados das pranchetas, nos dois temas e a 375 px, sem violações do axe do Storybook
- [x] Textos de interface vindos das traduções do framework (passa `lint:i18n:framework`)
- [x] Changeset `patch` no pacote do design system
