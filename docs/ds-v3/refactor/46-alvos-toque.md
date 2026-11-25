# Alvos de toque: controlos de 44 px abaixo de 768 px

**Data:** 24/11/2026 · **Branch:** `refactor/ds-v3-46-alvos-toque`, a partir da `refactor/ds-v3` (`63d93a43`) · **Origem:** decisão em aberto de [45-onda5-pendentes.md](45-onda5-pendentes.md), aceite a 24/11/2026; quadros «Densidade» e «Alvos de toque» (Fundações) e a regra de densidade do `DESIGN.md`

## Decisão

Abaixo de 768 px a densidade passa sempre a confortável: botões, campos e triggers têm 44 px, o mínimo de toque para dedos. Antes, um botão tinha 32 a 36 px no telemóvel. Isto cumpria o mínimo de 24 px da WCAG 2.5.8, mas não o canvas.

O pedido falava em botões. Os campos e os triggers também mudaram, porque o canvas os trata como o mesmo controlo (`--control-h`). Além disso, se só os botões crescessem, ficariam maiores do que os campos ao lado deles e dentro deles.

## O que se fez

Classes `max-md:` nos primitivos (o breakpoint `md` do Tailwind é 768 px):

| Primitivo | Abaixo de 768 px |
|---|---|
| `Button`, tamanhos `default`, `xs`, `sm`, `lg` | 44 px de altura (`max-md:h-11`) |
| `Button`, tamanhos `icon`, `icon-xs`, `icon-sm`, `icon-lg` | 44 × 44 px (`max-md:size-11`) |
| `Button variant="link"` | Fica como texto, sem caixa de 44 px: a WCAG 2.5.8 isenta as ligações no texto. Usa um `compoundVariant`, porque a classe do tamanho vem depois da variante. |
| `Input`, `InputGroup`, `NativeSelect`, `SelectTrigger` | 44 px de altura. O texto dos campos já subia a 16 px abaixo de `md`. No `SelectTrigger`, a classe é `max-md:data-[size=default]:h-11`, porque a altura do trigger vem de um seletor `data-[size]` mais específico. |
| `Toggle` (e o `IGRPSegmentedControl`, que o usa) | 44 px de altura e de largura mínima |
| Botões dentro de um `InputGroup` (mostrar palavra-passe, limpar, pesquisar, lookup) | Ficam em 32 px dentro do campo de 44 px, que é o alvo. A regra está no `InputGroupAddon` e vale também para os `IGRPButton` que as apps põem lá dentro. |
| Quadrado do `IGRPInputColor`, caixa do `IGRPTagInput` | 44 px |
| Paginação do `IGRPDataTable` | A linha quebra: com os botões de 44 px, deixava de caber em 375 px e a página deslizava na horizontal |

Os componentes Horizon herdam a regra dos primitivos, por isso as apps não mudam código.

## Verificação

| Comando | Resultado |
|---|---|
| `test` do design system | 1970 testes passam (13 novos; o dos botões dentro do campo foi escrito ao mesmo tempo que a correção, os outros falharam antes dela) |
| `lint:i18n:framework` | sem textos fixos |
| `typecheck`, `lint` | 0 erros |

Medido no Storybook a 375 px, em 194 histórias (campos, tabelas, assistente e peças das ondas 3 a 5), e corrigido o que apareceu:

- Botões, campos e triggers com 44 px; por exemplo, os botões do cartão de tarefa passaram de 32 para 44 px.
- A primeira medição encontrou 4 problemas, já corrigidos:
  - o `SelectTrigger` ficava em 36 px;
  - o botão da pesquisa e do lookup crescia para 44 px dentro do campo de 44 px, por cima do contorno;
  - o quadrado da cor e a caixa das etiquetas ficavam pequenos;
  - a paginação fazia a página deslizar na horizontal.
- Na segunda medição, os campos têm 44 px, os botões dentro deles 32 px e não há transbordo causado pela mudança.
- **Transbordos que já existiam:** 2 histórias transbordam a 375 px por causa do próprio layout. «MultiSelect · In form» fixa o formulário em 384 px (`w-96`), e «RadioGroup · Option cards» tem um texto que não quebra.
- **Ficam abaixo de 44 px, de propósito:**
  - as checkboxes (16 px), porque o rótulo também é alvo e a WCAG 2.5.8 as aceita pelo espaçamento;
  - o «Ver mais» do texto rico, porque é uma ligação no texto.
- No desktop nada mudou: os botões do cartão ficam em 32 px e a pesquisa em 36 px.

## Fica de fora

- O atributo `data-density="compact|normal|comfortable"` por ecrã, do `DESIGN.md`, não existe. Esta mudança aplica só a regra «abaixo de 768 px, sempre confortável» aos controlos.
- As linhas de tabela (52 px), os itens de navegação e de menu e os cabeçalhos de tabela (44 px) da densidade confortável não mudaram. Os itens de menu já crescem num ecrã tátil em alguns componentes (`IGRPRowActions`, `IGRPFacetFilter`).
