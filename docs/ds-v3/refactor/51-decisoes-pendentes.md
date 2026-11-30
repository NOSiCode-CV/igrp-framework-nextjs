# Decisões pendentes, canvas e peças em falta

**Data:** 30/11/2026 · **Branch:** `refactor/ds-v3-51-decisoes-pendentes`, a partir da `refactor/ds-v3` (`ab296563`) · **Origem:** «Fica para depois» de [50-correcoes-revisao-codigo.md](50-correcoes-revisao-codigo.md). A pessoa decidiu os três pontos em aberto e pediu o canvas atualizado, as peças em falta e os registos 25 a 28.

O coordenador aplicou as três decisões e atualizou o canvas. Quatro agentes, cada um com ficheiros separados, fizeram o seletor do indicativo, o envio de ficheiros, o estado pressionado do botão e os registos em falta. Cada mudança de código tem um teste escrito antes, que falhou primeiro.

## Decisões da pessoa (30/11/2026)

- **Padding do botão por omissão:** 16 px (`px-4`). Era 14 px.
- **Cabeçalho da tabela:** 40 px de altura e 14 px de padding. Era 38/12. A letra fica em 13 px, peso 600, `--muted-foreground`.
- **Item ativo da navegação:** barra de 3 px e peso 600, nos itens de topo e no trilho dos subitens. A linha selecionada da tabela fica com a barra de 2 px. O `spec.md` passa de «2–3 px» a «3 px, peso 600».

## Canvas

- O #FF9585 passa a #FF9787 nos dois canvas: 42 quadros em «Fundações e componentes» e 6 em «Identidades v3». O contraste do erro sobre o card passa de 7,50:1 a 7,61:1.
- Os quadros também seguem as três decisões: o botão com 16 px, o cabeçalho com 40/14 e a barra da navegação com 3 px e peso 600 (quadros «Item ativo» e «Navegação lateral»).
- A barra de 2 px dos itens de menu realçados (`Command`, `Select`, …) não mudou: a decisão é só da navegação.

## Peças em falta

- **Seletor do indicativo (`IGRPInputPhone` e `IGRPPhoneField`):**
  - O `<select>` nativo passa a combobox (`Popover` + `Command`), com pesquisa pelo nome do país, sem acentos, ou pelo indicativo («238» ou «+238»).
  - O seletor fica numa caixa própria, ao lado do número, e cada caixa tem o seu anel de foco.
  - O nome acessível é «Indicativo: {país} +{código}». Chaves novas: `inputPhone.countrySelectorValue` e `inputPhone.searchCountry`.
  - A bandeira sai do seletor, como no quadro. Sai também o conjunto de bandeiras carregado à parte (cerca de 58 KB gzip).
  - As props não mudam. Os testes das apps que procuram o combobox «Selecionar país» ou leem o valor do `<select>` deixam de passar.
- **Envio de ficheiros (`IGRPInputFile`):**
  - Os rejeitados são linhas da lista, com a mensagem do catálogo e um X «Remover {nome}». Sai o `Alert` por cima da lista; `rejectedAlertTitle` fica obsoleto.
  - Durante o envio, o X da linha chama-se «Cancelar envio de {nome}» (chave nova `inputFile.cancelUpload`) e cancela o envio.
  - A falha no envio vai para um `role="alert"`. A mensagem de rejeição também, porque substitui o alerta que antes anunciava as rejeições.
  - O hover da zona usa a borda `--foreground`.
  - Os X das linhas têm 32 px, e 44 px abaixo de 768 px.
- **Botão pressionado:**
  - Outline e fantasma: token novo `--muted-active` (`--muted` a 70 % com `--input`), #CBD4DE no claro e #2E4B77 no escuro. O texto sobre ele tem 10,77:1 e 7,47:1.
  - Destrutivo: mantém o fundo do hover. Isto muda a decisão do ticket 03, em que o pressionado não mudava de cor.
  - Ligação: mantém o sublinhado do hover.

## Registos em falta

Os registos 24 a 28 foram reconstruídos do histórico do git: [24](24-checkbox-parcial-escuro.md), [25](25-correcoes.md), [26](26-identidade-canvas.md), [27](27-superficies.md) e [28](28-superficies-detalhes.md). O 24 também faltava. Cada registo diz no cabeçalho que foi reconstruído e só dá como verificado o que os commits mostram.

## Verificação

- **Testes dos pacotes:** design system 2 227, next-ui 402, next 451, next-auth 522 (1 ignorado), next-i18n 33, template-migrator 205 e template 150. Todos passam.
- **Design system:** `typecheck` passa. `lint` tem 0 erros e 4 avisos já existentes. O `format:check` passa depois de formatar 2 ficheiros do telefone.
- **`lint:i18n:framework`:** passa.
- **`ci:local`:**
  - `drift`, `skills`, `i18n` e `storybook` passam: 103 suites e 612 stories, sem violações do axe.
  - `e2e`: na corrida do `ci:local` falhou 1 teste («sidebar navigates to a page»), à espera do URL durante a primeira compilação do `next dev`. Corrido sozinho logo a seguir, passam os 10 testes.
  - `verify` falha só no `format:check` do `next-auth` (`src/_interop.ts`, `vitest.config.ts`), pelos fins de linha CRLF desta cópia, como no registo 50. Os testes dos pacotes do `verify` correram à mão (acima).
- **Não verificado:** os estados pressionado e hover no browser, e o combobox do telefone a 375 px fora das stories.

## Fica para depois

- **Telefone:** a lista tem 288 px, e o quadro tem 300 px. O «+238» e o número não usam a letra mono do quadro.
- **Envio de ficheiros:** o ícone de imagem nos rejeitados, a borda `--border` das linhas, «Carregado» como badge e o texto da falha do quadro.
- **Ligação:** o sublinhado de 2 px no hover e no pressionado.
- **Storybook:** sem addon de pseudo-estados, nenhuma story mostra o hover nem o pressionado.
