# 08: Formulário v3

**What to build:** O `IGRPForm` valida ao sair do campo e, depois do primeiro erro, a cada alteração. Ao submeter com erros mostra no topo um resumo com o número de campos a corrigir, foca-o, e cada item leva o foco ao campo. A barra de ações fixa fica acima da área segura do telemóvel.

**Blocked by:** 07 (Campo v3)

**Status:** done

**Spec:** ../spec.md

- [x] Validação no modo «tocado»: nada a vermelho enquanto se escreve pela primeira vez; o erro sai assim que o valor fica certo
- [x] Resumo de erros com contagem, foco ao submeter e uma ligação por campo que foca o campo e o traz acima das barras fixas
- [x] O resumo desaparece quando todos os campos ficam certos
- [x] Barra fixa com `env(safe-area-inset-bottom)` e altura reservada no fim do conteúdo
- [x] Testes Vitest com Testing Library da API pública (papel e estado ARIA, foco, texto anunciado), sem testar classes
- [x] Stories com os estados das pranchetas, nos dois temas e a 375 px, sem violações do axe do Storybook
- [x] Textos de interface vindos das traduções do framework (passa `lint:i18n:framework`)
- [x] Changeset `patch` no pacote do design system
