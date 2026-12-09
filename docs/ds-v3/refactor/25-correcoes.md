# Correções do ticket 01 da P1

**Data:** 23/11/2026 · **Branch:** `refactor/ds-v3-25-correcoes`, a partir da `refactor/ds-v3` (`eed33662`), integrada por merge, `3fe8c8fb` · **Origem:** ticket [01-correcoes.md](../../ds-v3-p1/tickets/01-correcoes.md) e [spec da P1](../../ds-v3-p1/spec.md)

Registo reconstruído a partir do histórico do git a 30/11/2026. A branch tem 1 commit (`19703643`). O registo completo da fase está em [ds-v3-p1/refactor/01-correcoes.md](../../ds-v3-p1/refactor/01-correcoes.md), que entrou no mesmo commit.

## O que mudou

O commit muda 106 ficheiros (2598 linhas acrescentadas, 410 tiradas). Corrige os 23 critérios do ticket 01 e os achados da revisão. Nenhum componente novo.

### Acessibilidade

- O `id` explícito ganha ao `name` nos campos. A paginação gera o id do seletor com `useId`.
- `IGRPSelect`, `IGRPMultiSelect` e o filtro por facetas: nome no trigger e `aria-checked` nas opções.
- Desativado sem `opacity-50`: fundo `--muted` e texto `--muted-foreground`. Também com motivo, no escuro.
- Campo inválido sem halo: o anel de foco passa a `--destructive`.
- Alvos de toque, stepper, área de texto, pesquisa e campo identificador.
- Radar com `accessibilityLayer`.

### Comportamento

- `FormList` com confirmação antes de remover. `IGRPForm` ignora o segundo envio enquanto o primeiro corre.
- `IGRPToaster`: os erros ficam abertos; o botão de fechar e a região têm nomes do catálogo. O provider do next-ui deixa os valores por omissão ao `IGRPToaster`.
- `IGRPAlertDialog`: «Confirmar» por omissão. O erro aparece dentro do diálogo e vai para `reportError`.
- Breadcrumb, morada, datas (`disabled` e `disabledDays`) e cabeçalho `h1`.
- Timeout de 120 s no primeiro teste do `build-pipeline` que corre o Babel.

### Ficheiros de apoio

- Catálogo i18n: chaves novas em pt, en e fr.
- `COMPONENTS.md`: deltas dos primitivos tocados.
- 5 changesets `patch`: `ds-v3-p1-ids`, `-selecao`, `-primitivos`, `-feedback`, `-datas-campos`.
- `docs/ds-v3-p1/spec.md`, o ticket 01 e o registo da fase.

## Verificação

O commit acrescenta testes novos, entre eles `ds-v3-p1-correcoes.test.tsx`, `disabled-invalid.test.tsx`, `selection-a11y.test.tsx`, `toaster.test.tsx`, `field-id-wins.test.tsx`, `pagination-ids.test.tsx` e `breadcrumbs.test.tsx` (next-ui). O registo da P1 diz que 1590 testes do design system e 324 do next-ui passam. O git não guarda essas execuções.
