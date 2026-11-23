# Ligações como no canvas

**Data:** 23/11/2026 · **Branch:** `refactor/ds-v3-29-ligacoes-canvas`, a partir da `refactor/ds-v3` (`1085f06f`) · **Origem:** comparação do canvas «Horizon · Identidades v3» com o código

## Decisão

As ligações seguem o canvas nos dois temas: sublinhado sempre, 1 px de espessura, afastado 3 px, a 45% da cor da ligação, e peso normal. Esta decisão substitui o ponto 3 de [23-decisoes-spec.md](23-decisoes-spec.md), que sublinhava as ligações no claro só ao passar o rato.

O símbolo da marca não muda: o `logo-no-text.png` do template é o logótipo do IGRP.

## O que mudou

- `tokens.css`:
  - o utilitário `link-underline` passa a `underline`, `text-decoration-thickness: 1px`, `text-underline-offset: 3px` e `text-decoration-color: color-mix(in oklch, currentColor 45%, transparent)`;
  - sai o token `--link-underline` dos dois temas.
- `IGRPLink`: `underline="hover"` (o valor por omissão) usa só o utilitário e `hover:decoration-current`. O nome da variante não muda, porque é API pública. `"none"` e `"always"` não mudaram.
- `Button`, variante `link`: `font-normal` e o utilitário, sem `underline-offset-4`.
- `spec.md` e `COMPONENTS.md` descrevem o sublinhado novo.

## Verificação

| Comando | Resultado |
|---|---|
| `test` do design system | 1618 testes passam; os 3 casos novos do `link-underline` falharam antes da mudança |
| `lint`, `typecheck` do design system | 0 erros, os 2 avisos de sempre; typecheck passa |
| `lint:i18n:framework` | sem textos fixos |

Não corri o Storybook.

## Para depois

- O `DESIGN.md` da raiz do workspace só fala das ligações no escuro.
- Outras ligações fora do utilitário (`rich-text`, `chat`) usam `underline` do Tailwind, com outro afastamento.
