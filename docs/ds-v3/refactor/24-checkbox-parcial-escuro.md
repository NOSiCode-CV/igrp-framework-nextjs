# Checkbox parcial no escuro

**Data:** 22/11/2026 · **Branch:** `refactor/ds-v3-24-checkbox-parcial-escuro`, a partir da `refactor/ds-v3` (`73b9c707`), integrada por merge, `4e2a0b72` · **Origem:** defeito encontrado na verificação no browser de [23-decisoes-spec.md](23-decisoes-spec.md)

Registo reconstruído a partir do histórico do git a 30/11/2026. A branch tem 1 commit (`9a65e05c`).

## Defeito

No escuro, a checkbox parcial ficava com o fundo do `dark:bg-input/30`. O traço escuro (`--control-checked-foreground`) ficava sobre um fundo escuro e quase não se via. A fase 23 tirou o `dark:data-[state=indeterminate]:bg-primary` do shadcn. Com isso saiu a regra que vencia o `dark:bg-input/30`. A variante arbitrária `data-[state=indeterminate]` perde para o `dark:`.

## O que mudou

- `primitives/checkbox.tsx`: a classe `dark:data-[state=indeterminate]:bg-control-checked` volta, no lugar da regra do shadcn.
- `COMPONENTS.md`: o delta da `Checkbox` explica porque a regra `dark:` fica.
- `23-decisoes-spec.md`: secção «Verificação no browser (22/11/2026)», com a tabela das cores medidas e o defeito.

## Verificação

O commit não acrescenta testes. O registo 23 diz que, depois da correção, o lint não tem erros e os testes de `src/lib` e o job `storybook` do `ci:local` passam. O git não guarda essas execuções.
