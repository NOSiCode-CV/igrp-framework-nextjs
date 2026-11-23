# 01: Correções do que o canvas dá como «Estável»

**Data:** 23/11/2026 · **Branch:** `refactor/ds-v3-25-correcoes`, a partir da `refactor/ds-v3` (`eed33662`), por commitar · **Ticket:** [01-correcoes.md](../tickets/01-correcoes.md)

## O que se fez

Os 23 critérios do ticket: os defeitos de acessibilidade e de comportamento que a auditoria de 23/11/2026 encontrou em componentes que já existiam. Nenhum componente novo. O trabalho foi feito em cinco grupos de ficheiros separados (ids; seleção e pesquisa; primitivos e navegação; formulário e feedback; datas, campos de Cabo Verde e breadcrumb), seguidos de uma revisão independente e da correção dos seus achados. Cada critério tem um teste que falhou antes da correção.

## O que mudou

### API e comportamento
- **Ids (A1, A2):** o `id` explícito ganha ao `name` em ~57 componentes. O valor de nome do formulário continua `name ?? id ?? _id`; o `id` do elemento e os ids derivados (`-helper`, `-error`, `-label`, `-result`…) passam a `fieldId = id ?? name ?? _id`. A paginação numérica gera o id do seletor com `useId`.
- **Select (A4):** `aria-label` e `aria-labelledby` vão para o trigger; aviso em desenvolvimento sem nome.
- **MultiSelect e filtro por facetas (A5):** `aria-checked` e ✓, sem checkbox. Sem `aria-multiselectable` (ver Decisões).
- **Desativado (A6):** sem `opacity-50` em botão, input, textarea, checkbox, combobox, separadores, stepper e campo numérico. Fundo `--muted` só nas variantes do botão com fundo; `ghost` e `link` ficam só com o texto em `--muted-foreground`.
- **Alvos (A7):** X dos chips com 24 px; X do banner com 32 px (44 px em toque) e nome «Dispensar»; setas do campo numérico fora da ordem de Tab.
- **Stepper (A8):** `text-xs`, sem `opacity-70`; título do passo concluído visível com o foco.
- **Área de texto (A9):** o contador visível já não é região viva; uma região `sr-only` anuncia aos 80 % e no limite. 16 px abaixo de 768 px.
- **Pesquisa (A10):** o botão de submeter tem sempre nome (`inputSearch.submit`).
- **Identificador (A11):** o resultado entra no `aria-describedby` do campo.
- **Campo inválido (A12):** sem halo; o anel de foco passa a `--destructive`.
- **FormList (B1):** `removeBehavior` e `removeDialog*` passam a públicos e funcionam. Com `"confirm"`, um `IGRPAlertDialog` antes de remover; foco na linha seguinte, ou de volta ao botão se se cancelar; «Removido: {label}.» numa região `role="status"`.
- **IGRPForm (B2):** o erro global usa sempre o texto do catálogo; a app mostra o seu com `formRef.current.setGlobalError(...)`. O segundo envio é ignorado enquanto o primeiro corre (reset num `finally`). Erro global com `role="alert"`, `tabIndex=-1`, foco e novo anúncio a cada falha.
- **Toaster (B3):** erros e toasts com ação ficam abertos; o erro do `promise` usa o catálogo; sucesso «Concluído.»; um toast sem texto mostra o texto do tipo; `toast.title` deprecada. O botão de fechar e a região têm nome do catálogo (`toast.close`, `toast.region`), em vez do inglês do sonner. Os valores por omissão (canto inferior direito, 5 s, botão de fechar, `richColors`) passaram do provider do next-ui para o `IGRPToaster`, e um `theme` indefinido já não anula o do next-themes.
- **AlertDialog (B4):** sem «Continuar»: a ação diz «Confirmar» sem `actionLabel`. Uma Promise rejeitada mostra o erro dentro do diálogo, que fica aberto; o erro deixou de ser relançado como rejeição por tratar e vai para `reportError`, que chega aos mesmos handlers globais. Nenhuma app do workspace dependia de «Continuar»: todas passam `actionLabel`.
- **Breadcrumb (B5):** segmentos só com maiúsculas, dígitos e `_`, e UUIDs, aparecem como estão.
- **Morada (B6):** alternar de modo repõe os dados de cada modo; um valor novo vindo de fora descarta os guardados.
- **Datas (B7):** no `multiple` e no `range`, `disabled` booleano desativa o campo; `disabledDays` para os dias; um matcher em `disabled` continua a funcionar com aviso; `disabledPicker` deprecado. Novo `date-picker/disabled.ts`. O `calendar/multiple.tsx` e o `calendar/range.tsx` ignoravam o `disabled` e passaram a aplicá-lo.
- **Data e hora (B8):** placeholder de `dateTime.placeholder`, «dd/mm/aaaa, hh:mm» (com a vírgula da máscara). A máscara e o valor não mudaram.
- **Cabeçalho (B9):** `IGRPHeadline` ganha `as` (tag) e o `variant` passa a ser só o tamanho; `IGRPPageHeader` ganha `level`, `h1` por omissão, com o tamanho de antes.
- **Radar (B10):** `accessibilityLayer` explícito (o Recharts 3 já o ligava).
- **Teste intermitente (B11):** o primeiro teste do `build-pipeline` que corre o Babel com o React Compiler passa de 5 s para 120 s de timeout.

### Ficheiros
- Catálogo i18n: chaves novas em pt, en e fr (`inputSearch.submit`, `textarea.counterNear`/`counterLimit`, `dateTime.placeholder`, `form.submissionErrorFallback`, `alertDialog.error`, `toast.warning`/`toast.info`, entre outras).
- `COMPONENTS.md`: deltas dos primitivos tocados. `drift:shadcn` sem mudanças a montante.
- Changesets `patch`: `ds-v3-p1-ids`, `-selecao`, `-primitivos`, `-feedback`, `-datas-campos`, com a migração.

## Decisões tomadas fora do ticket
- **Sem `aria-multiselectable`** no MultiSelect e no filtro por facetas, ao contrário do canvas (F6Selecao, D25#2). O cmdk 1.1.1 espalha os nossos props antes do seu `aria-selected`, que marca a opção ativa e que ele próprio usa para navegar. Numa lista com `aria-multiselectable`, esse atributo seria lido como «escolhida». Fica o `aria-checked`. Reabrir quando o cmdk permitir separar os dois.
- **`href` do resumo de erros** continua `#<name>`. Com `Controller`, o RHF não guarda o elemento nem o id, e o clique já usa o `setFocus`. Só falham «abrir em novo separador» e «copiar ligação» quando `id ≠ name`.
- **Placeholder com vírgula** («dd/mm/aaaa, hh:mm») para coincidir com a máscara, que não muda (refactor/12 do v3).
- **Mensagem própria no `IGRPForm`** por `setGlobalError`, porque não havia um erro tipado para a app marcar como seguro para mostrar.

## Verificação
| Comando | Resultado |
|---|---|
| `test` do design system | 135 ficheiros, 1590 testes passam |
| `typecheck` do design system e do next-ui | passam |
| `lint` do design system | 0 erros, os 2 avisos de sempre |
| `test` do next-ui | 324 testes passam |
| `pnpm lint:i18n:framework` | sem textos no código |
| `drift:shadcn` | sem mudanças a montante (cropper e stepper são IGRP) |

## O que fica para depois
- O axe do Storybook nos componentes tocados, nos dois temas e a 375 px, não correu.
- Nada foi visto num browser. O regresso do foco no `FormList` e o fim da armadilha de foco do Radix só foram confirmados em jsdom.
- O botão de fechar do toast diz «Fechar notificação» e não «Fechar: {título}»: o sonner só aceita um nome fixo para todos os toasts.
- Os botões de deslocamento do `IGRPTabs` mudaram sem teste (o jsdom não tem overflow).
- Em modo formulário, o `IGRPInputText` continua a usar o id gerado pelo `FormItem` e ignora o `id` explícito (já era assim).
- B11: a causa é provável, não reproduzida.
- Cada `pnpm` acrescenta `@pnpm/exe` ao `pnpm-lock.yaml`; foi revertido de cada vez.
