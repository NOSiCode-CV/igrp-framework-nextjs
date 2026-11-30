# Acertos ao canvas e verificação no browser

**Data:** 30/11/2026 · **Branch:** `refactor/ds-v3-52-acertos-canvas`, a partir da `refactor/ds-v3` (`15152e06`) · **Origem:** «Fica para depois» de [51-decisoes-pendentes.md](51-decisoes-pendentes.md), pedido a 30/11/2026: verificar no browser e corrigir as diferenças pequenas ao canvas.

Cada mudança tem um teste escrito antes, que falhou primeiro (8 testes).

## Mudanças

- **Envio de ficheiros (`IGRPInputFile`), como no quadro «Upload»:**
  - As linhas usam a borda `--border` em vez de `--input`. O rejeitado mantém a borda destrutiva a 45 %.
  - Um rejeitado que é imagem mostra o ícone de imagem; os outros, o de documento. Os aceites que são imagem continuam com a miniatura.
  - «Carregado» é um badge de sucesso: fundo `bg-success/10`, ponto e texto `text-success`, dentro do mesmo `role="status"`.
  - A falha diz onde parou: «Falhou a {percent} %. O ficheiro continua aqui.» (chave nova `fileUpload.failedAt`, com o locale nos números). O estado guarda o erro do catálogo, e a percentagem vem do progresso da linha.
- **Telefone:** a lista do indicativo tem 300 px (`w-[300px]`), e nunca passa da largura do ecrã menos 32 px.
- **Botão `link`:** o sublinhado tem 2 px no hover e no pressionado. O `IGRPLink` não muda: o quadro só pede isto ao botão.

## Verificação

- **Testes:** design system com 205 ficheiros e 2 232 testes, todos a passar.
- **`typecheck`**, **`format:check`** e **`lint:i18n:framework`** passam. **`lint`**: 0 erros e os 4 avisos já existentes.
- **No browser (Storybook, depois do `build:ds`):**
  - Botões: todos com 16 px de padding e 36 px de altura. No hover, a ligação tem o sublinhado de 2 px.
  - Pressionado: o CSS gerado tem as regras `active:` (`--muted-active`, `--destructive-solid-hover`, `--primary-active`, sublinhado de 2 px), e os tokens resolvem nos valores do registo 51. O browser não deixa manter o `:active` a partir da ferramenta, por isso o pressionado não foi visto no ecrã.
  - Telefone a 375 px: o seletor tem 104×44 px e o número 231×44 px. A lista tem 300 px e cabe no ecrã, sem scroll horizontal. A pesquisa «351» deixa só Portugal.
  - Envio de ficheiros: o badge «Carregado», a falha «Falhou a 40 %…», o rejeitado com ícone de imagem e borda destrutiva, e a borda `--foreground` da zona no hover.

## Fica para depois

- **Telefone:** o «+238» e o número não usam a letra mono do quadro.
- **Storybook:** sem addon de pseudo-estados, nenhuma story mostra o hover nem o pressionado.
