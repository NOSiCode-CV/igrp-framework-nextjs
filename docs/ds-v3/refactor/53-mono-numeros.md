# Campos de números em Mono

**Data:** 30/11/2026 · **Branch:** `refactor/ds-v3-53-mono-numeros`, a partir da `refactor/ds-v3` (`5a99dac6`) · **Origem:** «Fica para depois» de [52-acertos-canvas.md](52-acertos-canvas.md). Pedido a 30/11/2026: aplicar a letra Mono aos números.

A identidade já tinha a letra Mono: o `--font-mono` do `tokens.css` é a Atkinson Hyperlegible Mono, e o `DESIGN.md` manda usá-la em IDs, códigos e valores técnicos. Faltava aplicá-la aos campos onde se escrevem números. Os quadros «Escudos e datas» e «Morada e telefone» desenham-nos em Mono.

## Mudanças

- `font-mono` em:
  - `IGRPInputNumber`;
  - `IGRPCurrencyField`;
  - `IGRPDateField`;
  - `IGRPInputPhone` e `IGRPPhoneField`: o número, o indicativo no seletor e os indicativos da lista.
- Não mudam os valores mostrados fora dos campos, como o `IGRPMoney`, o `IGRPTimestamp` e as células das tabelas. O `DESIGN.md` pede números tabulares na letra sem serifa para os dados. Nos quadros, a Mono fora dos campos só aparece nas anotações.
- **Stories corrigidas:**
  - `EnvioComFalha` ainda esperava «O envio falhou. Tente novamente.», o texto de antes do registo 52.
  - `PesquisarIndicativo` carregava em Enter antes de a lista filtrar e escolhia Cabo Verde. Agora espera pela opção Portugal e clica nela.

## Verificação

- O teste novo `mono-numeros.test.tsx` tem 4 testes. Falharam primeiro e agora passam.
- **Design system:** 206 ficheiros e 2 236 testes passam. O `typecheck`, o `format:check` e o `lint:i18n:framework` passam. O `lint` tem 0 erros.
- **`test-storybook`:** os ficheiros do telefone, do envio de ficheiros e do dinheiro passam as 14 stories.
- **No browser:** os 5 campos da story «Escudos · Campo» usam a Atkinson Hyperlegible Mono. A fonte carrega (`document.fonts.check`).
- **Nota:** o `ci:local` do registo 51 passou o Storybook antes do registo 52. O `test-storybook` não correu depois do 52, por isso a story `EnvioComFalha` ficou partida na `refactor/ds-v3` enviada para o remoto, entre o `5a99dac6` e este registo.
