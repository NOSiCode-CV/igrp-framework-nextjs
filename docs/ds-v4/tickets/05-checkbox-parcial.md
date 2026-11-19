# 05: Checkbox com estado parcial

**What to build:** A checkbox mostra o estado parcial com um traço e anuncia-o como misto. Um pai de grupo calcula o seu estado a partir dos filhos, e clicar no pai parcial marca todos os filhos; clicar outra vez desmarca-os. O estado parcial não se perde dentro de um formulário.

**Blocked by:** 01 (Tokens Atlântico)

**Status:** done

**Spec:** ../spec.md

- [x] Estado parcial com ícone de traço e `aria-checked="mixed"`
- [x] A versão ligada ao formulário aceita e mantém o estado parcial
- [x] Pai de grupo: parcial → todos marcados → todos desmarcados
- [x] O cabeçalho da tabela continua a usar o estado parcial sem regressão
- [x] Testes Vitest com Testing Library da API pública (papel e estado ARIA, foco, texto anunciado), sem testar classes
- [x] Stories com os estados das pranchetas, nos dois temas e a 375 px, sem violações do axe do Storybook
- [x] Textos de interface vindos das traduções do framework (passa `lint:i18n:framework`)
- [x] Changeset `patch` no pacote do design system
