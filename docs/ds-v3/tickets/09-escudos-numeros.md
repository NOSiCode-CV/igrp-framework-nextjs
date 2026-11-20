# 09: Escudos e números

**What to build:** Os números leem-se como em Cabo Verde: ponto nos milhares em todos os números (exceto NIF e telefones), e os escudos com o cifrão antes dos centavos. O `IGRPCurrencyField` escreve-se como número, formata ao sair e guarda em centavos; o `IGRPMoney` mostra o valor numa só linha.

**Blocked by:** 07 (Campo v3)

**Status:** done

**Spec:** ../spec.md

- [x] Um só utilitário de formatação com ponto nos milhares, usado pelos componentes existentes que mostram números
- [x] 1250050 centavos aparece como 12.500$50 e é anunciado como escudos, nunca dólar
- [x] Negativos com sinal de menos; o montante nunca parte de linha; figuras grandes descem de 32 para 24 px abaixo de 768 px
- [x] O valor em euros só como informação, ao câmbio fixo
- [x] Testes Vitest com Testing Library da API pública (papel e estado ARIA, foco, texto anunciado), sem testar classes
- [x] Stories com os estados das pranchetas, nos dois temas e a 375 px, sem violações do axe do Storybook
- [x] Textos de interface vindos das traduções do framework (passa `lint:i18n:framework`)
- [x] Changeset `patch` no pacote do design system
