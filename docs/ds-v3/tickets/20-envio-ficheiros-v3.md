# 20: Envio de ficheiros v3

**What to build:** A zona de envio dá três sinais ao arrastar, cada ficheiro mostra miniatura, tipo e tamanho, o progresso diz o tempo que falta, e um envio que falhou repete-se sem escolher o ficheiro outra vez, sem travar os outros.

**Blocked by:** 07 (Campo v3)

**Status:** done

**Spec:** ../spec.md

- [x] A arrastar: borda contínua, tint de seleção e «Largue para enviar»
- [x] Miniatura (imagem ou primeira página do PDF), tipo e tamanho — a imagem tem miniatura; o PDF mostra um ícone, por decisão da pessoa (ver `KNOWN-ISSUES.md`)
- [x] Progresso «64 % · faltam 12 s», também no `aria-valuetext`
- [x] «Tentar novamente» por ficheiro; uma falha não trava os outros; «Retomar» só com envios por partes
- [x] Testes Vitest com Testing Library da API pública (papel e estado ARIA, foco, texto anunciado), sem testar classes
- [x] Stories com os estados das pranchetas, nos dois temas e a 375 px, sem violações do axe do Storybook
- [x] Textos de interface vindos das traduções do framework (passa `lint:i18n:framework`)
- [x] Changeset `patch` no pacote do design system
