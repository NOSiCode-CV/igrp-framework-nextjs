# Onda 4 do levantamento: campos e controlos

**Data:** 24/11/2026 · **Branch:** `refactor/ds-v3-43-onda4-campos`, a partir da `refactor/ds-v3` (`d14901e3`) · **Origem:** onda 4 de [38-levantamento-componentes.md](38-levantamento-componentes.md), com os quadros «Segredo» (M15), «Iniciar sessão», «Badge e tag», «Switch», «Combobox», «Breadcrumb», «Datas», «Escudos e datas», «Alerta e banner» e «Toaster» (Fundações), «IGRPAppShell» (Templates) e M06, M29, T13 e T19 (Application Center)

Feito por 4 agentes em paralelo (campos; seleção; combobox e datas; cor, banner, toast e caminho). Antes, o coordenador pôs as chaves do catálogo nas 3 línguas e as exportações. Depois reviu o trabalho, corrigiu-o e viu tudo no Storybook.

## O que se fez

| Peça | Como ficou |
|---|---|
| `IGRPSecretField` | Segredo mostrado uma vez. O valor fica oculto por omissão (24 pontos, sempre iguais, para não revelar o tamanho), com «Segredo oculto» para o leitor de ecrã. «Mostrar»/«Ocultar» e «Copiar» são botões separados, e «Copiar» copia sempre o valor inteiro. «Copiado» é anunciado num `role=status`. A ajuda diz porque está oculto. |
| `IGRPCodeField` | Código num só campo (`inputMode=numeric`, `autocomplete=one-time-code`). Ao escrever ou colar, tira tudo o que não é algarismo, e `onComplete` corre uma vez ao chegar a 6. Com `onResend`, mostra «Pode pedir outro código daqui a {n} segundos.», com «Reenviar código» desativado até 0. O texto da contagem não é anunciado a cada segundo; «Já pode pedir outro código.» é anunciado uma vez. |
| `IGRPIconPicker` | Escolher um ícone: botão com o ícone e o nome, pesquisa sem distinguir maiúsculas, «Sem ícones para «…».», «Sem ícone» com `clearable`. Mostra no máximo 120 resultados. |
| `IGRPSegmentedControl` | 2 a 4 opções exclusivas (sobre o `ToggleGroup`). Nunca fica sem valor. Avisa na consola, fora de produção, com menos de 2 ou mais de 4 opções. 32 px de altura, 44 px em ecrã tátil. |
| `IGRPCount` | Contador com algarismos tabulares e «99+» acima de `max`. Com 0 ou sem valor não aparece. `tone`: `neutral` ou `accent`. |
| `IGRPTag` | Valor escolhido com X «Remover {valor}» de 24 px (44 px em ecrã tátil). Usa altura mínima, sem altura fixa, e o texto quebra linha. |
| `IGRPTagInput` | Etiquetas livres (âmbitos). Enter ou vírgula adicionam o texto. Um repetido mostra ««x» já está na lista.», e `validate` pode bloquear. Ao chegar a `maxTags` mostra «Pode adicionar até {max}.». Backspace no campo vazio tira a última etiqueta. O foco passa para a etiqueta seguinte. Adicionar e remover são anunciados. |
| `IGRPBreadcrumb` | Caminho fora do chrome. O `<nav>` chama-se «Caminho», o último nível tem `aria-current="page"`, e os separadores têm `aria-hidden`. Abaixo de 768 px, os níveis do meio recolhem em «…», que abre o caminho completo. |
| `IGRPCombobox` | Estados novos: `loading` («A carregar…»), `loadError` (mensagem e «Tentar novamente» fora da lista) e `emptyMessage` (por omissão «Sem resultados para «…».»). |
| `IGRPDatePickerRange` | `presets` (Hoje, Últimos 7 dias, Últimos 30 dias, Este mês, Mês passado). `confirm` acrescenta o rodapé «Cancelar» / «Aplicar período», e os dias escolhidos ficam em rascunho até Aplicar. `holidays` marca os feriados com «Feriado: {nome}» no nome acessível. `countBusinessDays` mostra «{n} dias úteis». A semana começa à segunda-feira e são 2 meses a partir de `md`. |
| `IGRPInputColor` | `contrastWith` mostra o contraste ao vivo («Contraste 10,6:1. Legível.»): passa a partir de 4,5, avisa a partir de 3, e abaixo de 3 falha, com `aria-invalid`. Tem um botão de exemplo e `onContrastChange(ratio, level)`. As funções `igrpContrastRatio` e `igrpContrastLevel` são exportadas. |
| `IGRPBanner` | `variant="environment"` com `environment: test | staging | training`. Mostra a marca («TESTES») e o texto do catálogo, fica colado ao topo e não se fecha. É uma região «Ambiente». Soma a sua altura ao `scroll-padding-top`, por isso nunca tapa o elemento com foco. `variant="maintenance"` usa o tom de aviso e pode ser fechado. `message` passou a opcional; `children` substitui o texto. |
| Toast repetido | O mesmo `id`, com o toast ainda visível, mostra «2×», «3×» no mesmo toast. O contador tem `aria-hidden` e o texto não muda, por isso o leitor de ecrã não o lê de novo. |

## Acertos do coordenador

- Depois de ver no Storybook: o botão do `IGRPIconPicker` só se chamava «Ícone», sem o ícone escolhido (o `<label for>` substitui o texto do botão). Passou a `aria-labelledby` com o rótulo e o valor, como no `IGRPDatePickerRange`.
- `IGRPSecretField`: o botão mudava de nome («Mostrar» → «Ocultar») e também tinha `aria-pressed`. Um botão premido cujo nome também muda lê-se mal; ficou só a mudança de nome.
- `IGRPTagInput`: ao chegar a `maxTags`, o texto não entrava e nada dizia porquê. Chave nova `tagInput.max`, «Pode adicionar até {max}.».
- O teste «no widespread compiler bailouts» chegou ao limite (15). Corrigi 3 ficheiros:
  - `IGRPSecretField` e a barra de ações em lote da onda 3 tinham `?.` dentro de `try/catch`, que o React Compiler não sabe compilar. Passaram a usar os handlers da promessa.
  - `IGRPInputColor` desligava uma regra do ESLint para guardar o callback fora das dependências. Passou a ler o callback de uma `ref`.
- O nome do caminho passou de «Trilho de navegação» a «Caminho», como no canvas.
- Pedido depois da revisão: o formato por omissão das datas passou de `dd-MM-yyyy` a `dd/MM/yyyy` em todos os seletores de data (`IGRPDatePickerSingle`, `IGRPDatePickerInputSingle`, `IGRPDatePickerMultiple`, `IGRPDatePickerRange`), como no canvas. O campo escrito mostra «dd/mm/aaaa» do catálogo (`dateField.placeholder`) em vez do padrão do date-fns. Quem passa `dateFormat` fica igual.
- Pedido depois da revisão: o calendário anunciava «Today» e «selected» em inglês, e os botões de mês «Go to the Next Month». O calendário primitivo passou a ler as etiquetas do catálogo (grupo novo `calendar`: «Hoje, {data}», «{data}, selecionado», «Mês seguinte», «Mês anterior», mês, ano e semana), nas 3 línguas. Vale para os 7 sítios que desenham um calendário. O intervalo junta «Feriado: {nome}» por cima delas (`useIGRPCalendarLabels()`, interno ao pacote).

## Decisões e o que ficou de fora

- **Mudança para quem já usa o `IGRPDatePickerRange`:** abre com 2 meses a partir de `md` e a semana começa à segunda-feira (o `pt` do date-fns começava ao domingo). As 2 coisas seguem o canvas e mudam-se com `numberOfMonths` e `weekStartsOn`.
- Os feriados e os dias úteis só existem no `IGRPDatePickerRange`, não no `IGRPCalendarRange` sozinho.
- O canvas nomeia `IGRPEnvironmentBanner env="test"`. Ficou `IGRPBanner variant="environment"`, como as outras variantes.
- O banner de ambiente usa `z-[60]` para ficar acima dos diálogos (z-50), porque o canvas diz «fica por cima de tudo».
- `codeField.incomplete` existe no catálogo, mas o campo não o mostra sozinho, porque não sabe quando o formulário é submetido. A app passa-o em `error`.
- Nenhum dos componentes novos se liga sozinho ao `IGRPForm` (`useFormContext`): são controlados por `value` / `onValueChange`.
- O seletor de ícones é uma lista, não uma grelha, e não é virtualizado.
- `IGRPMultiSelect` tem a sua própria lista, por isso não ganhou os estados novos do `IGRPCombobox`.

## Verificação

| Comando | Resultado |
|---|---|
| `test` do design system | 1878 testes passam (87 novos); os novos falharam antes da mudança |
| `lint`, `typecheck` | 0 erros |
| `lint:i18n:framework` | sem textos fixos |

Visto no Storybook (histórias novas em `Horizon/Fields v3`):

- Segredo oculto, com «Mostrar» e «Copiar» e a ajuda por baixo.
- Código com a contagem «daqui a 43 segundos» e «Reenviar código» desativado.
- Controlo segmentado, contadores (3, «99+», nada com 0), etiquetas e campo de âmbitos.
- Caminho com 4 níveis.
- Combobox com erro ao carregar: a mensagem e «Tentar novamente».
- Intervalo de datas com «Últimos 7 dias»: 18 a 24/11 marcados, «5 dias úteis», feriado a 25/12, «Cancelar» e «Aplicar período».
- Seletor de ícones: «user» filtra a lista.
- Cor: azul com «Contraste 10,6:1. Legível.», amarelo com o erro de 1,7:1.
- Banner de testes e de manutenção.
- Toast repetido 3 vezes: um só toast com «3×».
- Depois do pedido das datas: o intervalo mostra «18/11/2026 – 24/11/2026» no rodapé e no campo, e os dias leem «Hoje, terça-feira, 24 de novembro de 2026», «…, selecionado» e «…, Feriado: Natal»; os botões de mês leem «Mês anterior» e «Mês seguinte».

Não foi visto em ecrã tátil real nem com leitor de ecrã.
