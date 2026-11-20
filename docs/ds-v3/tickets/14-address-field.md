# 14: IGRPAddressField

**What to build:** A morada em Cabo Verde escolhe-se por ilha, concelho e freguesia, por esta ordem, com cada nível desativado até haver o anterior e o motivo à vista. As listas vêm da app.

**Blocked by:** 07 (Campo v3)

**Status:** done

**Spec:** ../spec.md

- [x] Cada nível desativado com motivo até haver o anterior; uma opção única escolhe-se sozinha e diz isso
- [x] Mudar um nível limpa os de baixo
- [x] «A morada é fora de Cabo Verde» troca para país, cidade e morada livre
- [x] Em só leitura, do mais próximo para o mais geral
- [x] Testes Vitest com Testing Library da API pública (papel e estado ARIA, foco, texto anunciado), sem testar classes
- [x] Stories com os estados das pranchetas, nos dois temas e a 375 px, sem violações do axe do Storybook
- [x] Textos de interface vindos das traduções do framework (passa `lint:i18n:framework`)
- [x] Changeset `patch` no pacote do design system
