# 06: Switch que grava ao mudar

**What to build:** O switch aceita uma gravação assíncrona. Enquanto grava, a linha diz «A guardar…»; se falhar, volta ao estado anterior e diz porquê junto da linha.

**Blocked by:** 01 (Tokens Atlântico)

**Status:** done

**Spec:** ../spec.md

- [x] Durante a gravação a linha fica `aria-busy` e o estado vai para um `role="status"`
- [x] Falha: o switch reverte e mostra a mensagem de erro na linha
- [x] Sucesso: «Preferência guardada.» no `role="status"`
- [x] A documentação do componente diz que nunca se usa com um botão Guardar
- [x] Testes Vitest com Testing Library da API pública (papel e estado ARIA, foco, texto anunciado), sem testar classes
- [x] Stories com os estados das pranchetas, nos dois temas e a 375 px, sem violações do axe do Storybook
- [x] Textos de interface vindos das traduções do framework (passa `lint:i18n:framework`)
- [x] Changeset `patch` no pacote do design system

**Registo:** [refactor/06-switch-gravacao.md](../refactor/06-switch-gravacao.md)
