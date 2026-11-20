# 11: IGRPIdentifierField

**What to build:** Campo para NIF, CNI, passaporte e título de residência, escrito à mão, com um botão «Pesquisar» que só fica ativo no mínimo de algarismos do documento. O resultado aparece por baixo; a pesquisa é uma função passada pela app.

**Blocked by:** 07 (Campo v3)

**Status:** done

**Spec:** ../spec.md

- [x] Mínimos: NIF 9, CNI 13, passaporte 9, título de residência 9
- [x] A pesquisar: «A pesquisar…»; resultado com os dados confirmados, «Por verificar» ou o erro
- [x] Sem permissão não há botão; o componente não conhece o serviço
- [x] A 375 px o botão passa para baixo, a toda a largura
- [x] Testes Vitest com Testing Library da API pública (papel e estado ARIA, foco, texto anunciado), sem testar classes
- [x] Stories com os estados das pranchetas, nos dois temas e a 375 px, sem violações do axe do Storybook
- [x] Textos de interface vindos das traduções do framework (passa `lint:i18n:framework`)
- [x] Changeset `patch` no pacote do design system
