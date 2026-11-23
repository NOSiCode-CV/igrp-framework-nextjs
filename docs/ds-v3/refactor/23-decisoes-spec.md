# Decisões de 22/11/2026: pesos, cor de seleção e ligações

**Data:** 22/11/2026 · **Branch:** `refactor/ds-v3-23-decisoes-spec`, a partir da `refactor/ds-v3` (`f86bfe83`) · **Origem:** diferenças face ao spec em [21-nota-migracao.md](21-nota-migracao.md)

## Decisões

1. **Pesos de 400 a 800**, em vez dos quatro pesos de 19/11/2026: 400 no texto, 500 nos rótulos e botões, 600 nos títulos e legendas, 700 nos títulos de página e no Display, 800 só no título principal (h1). Nada abaixo de 400.
2. **A seleção usa `--control-checked`** na checkbox (marcada e parcial), no rádio e no switch, em vez do `--primary`.
3. **As ligações ficam sublinhadas no escuro**, como o spec já pedia.

## O que mudou

### Pesos

- Spec (`docs/ds-v3/spec.md`) e `DESIGN.md` da raiz do workspace: «The Four Weights Rule» passa a «The Weight Range Rule».
- `fonts.ts` do template e payload da migração `99-fonts-atkinson-hyperlegible` carregam 400 a 800; o lock foi regenerado. A migração 99 ainda não foi publicada, por isso muda-se o payload e não se cria outra.
- Storybook: o `preview-head.html` pede 400..800 ao Google Fonts.
- Fora do intervalo:
  - `IGRPText` `weight="light"` desenha a 400 e fica `@deprecated` (a prop é API pública, por isso não sai);
  - o rótulo de grupo do select do `IGRPInputWithAddons` deixa o `font-light`;
  - o `font-extrabold` do h1 do `IGRPHeadline` (800) fica, agora dentro do intervalo.
- Teste novo `src/lib/font-weights.test.ts`: nenhuma fonte do design system, do next-ui ou do template usa `font-thin`, `font-extralight`, `font-light`, `font-black` nem `font-[100|200|300|900]`. Confirmei que falha com o `font-light` antigo.

### Cor de seleção

- Token novo `--control-checked-foreground`: branco no claro, #040F20 no escuro. Sobre a Névoa, o visto, o ponto e o polegar têm de ser escuros. O `DESIGN.md` não tinha este valor; o #040F20 é o fundo da página no escuro.
- Primitivos:
  - `Checkbox`: `bg-control-checked text-control-checked-foreground`, sem o `dark:data-checked:bg-primary` do shadcn;
  - `RadioGroup`: borda `--control-checked-border`, fundo `--control-checked` e ponto `--control-checked-foreground`;
  - `Switch`: calha `--control-checked`, polegar `--control-checked-foreground` quando ligado.
- O `DESIGN.md` dizia que a checkbox marcada do escuro «mantém Atlântico». Passou a Névoa, como foi decidido.
- O tint do cartão de escolha (`FieldLabel` com `has-data-checked:bg-primary/5`) não mudou: não fazia parte da decisão.

### Ligações

- Token `--link-underline` (`none` no claro, `underline` no escuro) e utilitário `link-underline` no `tokens.css`. Assim não há `dark:` nos componentes Horizon, que a política proíbe.
- `IGRPLink` com `underline="hover"` (o valor por omissão) e a variante `link` do `Button` usam-no, com `hover:underline` para o claro. `underline="none"` e `"always"` não mudaram.

### Testes de contraste

- `--control-checked-foreground` sobre `--control-checked` a 4,5:1 nos dois temas.
- `--link-underline` com o valor certo em cada tema, e o utilitário com `text-decoration-line: var(--link-underline)`.
- Os 5 casos novos falharam antes dos tokens.

## Verificação

| Comando | Resultado |
|---|---|
| `test` do design system | 1504 testes passam |
| `lint`, `typecheck` do design system | 0 erros, os 2 avisos de sempre; typecheck passa |
| `lint:i18n:framework` | sem textos no código |
| `template-migrator`: `sync:template-lock`, `check:drift`, `test` | sem drift; 217 testes |
| `biome check` do `fonts.ts` | sem problemas |
| `build:framework` e `ci:local` completo | os seis jobs passam numa só execução (`drift`, `skills`, `i18n`, `verify`, `e2e`, `storybook`) |

## Verificação no browser (22/11/2026)

No Storybook estático (`ds-storybook-static-base`), com o tema escolhido pelo `globals=backgrounds.value`, medindo as cores calculadas:

| Controlo | Claro | Escuro |
|---|---|---|
| Checkbox marcada | fundo e borda Atlântico, visto branco | fundo Névoa, borda #5F86C6, visto #040F20 |
| Checkbox parcial | fundo e borda Atlântico | **defeito**, depois corrigido: fundo Névoa, borda #5F86C6, traço #040F20 |
| Rádio escolhido | — | fundo Névoa, borda #5F86C6, ponto #040F20 |
| Switch ligado | — | calha Névoa, polegar #040F20 |
| `IGRPLink` (`underline="hover"`) | sem sublinhado | sublinhado |
| `Button` `variant="link"` | Atlântico, sem sublinhado | Névoa, sublinhado |

**Defeito encontrado:** no escuro, a checkbox parcial ficava com o fundo do `dark:bg-input/30` e o traço escuro quase não se via. Ao tirar o `dark:data-[state=indeterminate]:bg-primary` do shadcn, saiu a regra que vencia o `dark:bg-input/30`; a variante arbitrária `data-[state=indeterminate]` perde para o `dark:`. A regra voltou como `dark:data-[state=indeterminate]:bg-control-checked` (branch `refactor/ds-v3-24-checkbox-parcial-escuro`), registada nos deltas do `COMPONENTS.md`. Depois disso: lint sem erros, testes de `src/lib` e o job `storybook` do `ci:local` passam.

## O que fica para depois

- O tint do cartão de escolha e o marco atual do stepper: o `DESIGN.md` diz que também usam `--control-checked`, mas continuam no `--primary`.
