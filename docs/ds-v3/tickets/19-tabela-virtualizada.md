# 19: Tabela virtualizada

**What to build:** Listas longas na tabela de dados ficam virtualizadas sem perder o cabeçalho fixo, a contagem da seleção nem a leitura da posição de cada linha.

**Blocked by:** 04 (Item ativo e linha selecionada)

**Status:** done

**Spec:** ../spec.md

- [x] Virtualização opcional com a biblioteca de virtualização do TanStack
- [x] `aria-rowcount` com o total e `aria-rowindex` em cada linha
- [x] Cabeçalho fixo e contagem da seleção sem regressão
- [x] Testes Vitest com Testing Library da API pública (papel e estado ARIA, foco, texto anunciado), sem testar classes
- [x] Stories com os estados das pranchetas, nos dois temas e a 375 px, sem violações do axe do Storybook
- [x] Textos de interface vindos das traduções do framework (passa `lint:i18n:framework`)
- [x] Changeset `patch` no pacote do design system
