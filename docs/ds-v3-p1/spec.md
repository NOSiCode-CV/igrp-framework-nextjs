# Spec: Horizon DS v3 · P1 no design system

**Estado:** ready-for-agent · **Data:** 23/11/2026 · **Antecede:** o spec dos templates (fase seguinte do `design/plano-implementacao.md`)

**Fontes de verdade, por esta ordem:**

1. As regras R01 a R49 em `.interface-design/system.md`, no root do workspace.
2. `DESIGN.md`, no root do workspace, com as decisões de 22/11/2026 (pesos de 400 a 800, seleção em `--control-checked`, ligações sublinhadas no escuro).
3. As fichas de catálogo C01 a C54 em `design/briefing/cobertura.md` (secção «Fase 3c · Promovidos P1»).
4. O canvas publicado «Horizon DS v3: fundações e componentes», página «Especificação», e a sua página «Rastreabilidade».

Se o canvas e o código divergirem, ganha o canvas. Há duas exceções, porque o canvas ficou atrás de uma decisão posterior: a checkbox marcada do escuro é Névoa (não Atlântico), e os pesos vão de 400 a 800. Se o canvas for ambíguo, pergunta-se antes de decidir.

## Problem Statement

O spec v3 levou ao pacote `@igrp/igrp-framework-react-design-system` a paleta Atlântico, o foco, a seleção, os campos de Cabo Verde e os componentes do ADR 0002. Uma auditoria de 23/11/2026, prancheta a prancheta, mostrou que isso é só parte do que o canvas do DS desenha. Isto cria três problemas.

**O canvas diz «Estável» e o código não acompanha:**
- o Toaster fecha os erros sozinhos, mostra o `err.message` do servidor e usa o título «Notificação»;
- o `aria-label` passado ao Select não chega ao trigger, e o MultiSelect põe uma checkbox dentro de cada opção;
- nos seletores de datas, `disabled` ainda quer dizer «dias bloqueados»;
- os campos usam o `name` como `id`, e o botão desativado e os campos desativados usam opacidade;
- a paginação não mostra a primeira e a última página e repete o mesmo `id` quando há duas tabelas;
- o cabeçalho de página é um `h3` por omissão, e o breadcrumb transforma códigos em texto («DEPT_FINANCAS» passa a «Dept Financas»).

**Tokens que existem mas nenhum componente usa, e tokens que faltam:**
- `--shadow-raised`, `--shadow-overlay` e o raio de controlo de 6 px estão no ficheiro de tokens, mas os componentes usam `rounded-md` (8 px) e nenhuma sombra com nome;
- não há tokens de densidade, de duração, de curva nem de camada; os componentes têm `z-50` soltos;
- não há `--primary-hover`, nem anel de erro, nem rampa sequencial para os gráficos.

**Faltam os 18 componentes P1 que as apps repetem à mão:** confirmações, estado da entidade, estado vazio, a carregar, erros, ações por linha, filtros, painel responsivo, diálogo de formulário. Somam 251 usos nas apps auditadas, segundo as fichas da Rastreabilidade (de 1 uso no breadcrumb a 47 no `useIGRPErrorMessage`). Enquanto não existem, cada app escreve a sua versão, com textos e comportamentos diferentes.

## Solution

O pacote do design system passa a implementar tudo o que o canvas do DS desenha, exceto as famílias que este spec deixa de fora. Uma app que atualize a versão do pacote recebe:
- os componentes P1 com o prefixo `IGRP` e a API mínima das fichas de catálogo;
- os estados que faltavam nos componentes que já existem;
- os tokens de densidade, movimento, camadas e gráficos.

Como no v3, o que muda de valor sem mudar de API chega por tokens. O que muda de nome ou de significado segue expand–contract: o nome novo entra ao lado do antigo, o antigo fica como alias deprecado, com aviso em desenvolvimento, até nenhum consumidor o usar.

## User Stories

### Fundações
1. Como utilizador que trabalha com muitos dados, quero escolher uma densidade compacta, para ver mais linhas; no telemóvel, a densidade é sempre confortável, para não perder os alvos de toque.
2. Como programador, quero tokens de densidade (altura de controlo, padding, botão de ícone, altura de item, de cabeçalho e de linha, espaço entre campos) e um atributo `data-density`, para mudar a densidade de uma zona sem reescrever componentes.
3. Como utilizador, quero botões e campos com cantos de 6 px e superfícies com 12 px, como no canvas, para a interface ser coerente.
4. Como programador, quero tokens de duração, de curva e de camada (`--z-*`), para não escrever `z-50` nem tempos à mão.
5. Como utilizador, quero que diálogos, popovers, menus e toasts usem as sombras com nome, e o anel de 1 px no escuro, para perceber o que está por cima.
6. Como utilizador que prefere movimento reduzido, quero que os esqueletos e as transições parem, para não me cansar.
7. Como utilizador, quero o hover do botão principal numa cor própria (#01306C no claro, #0B4FB0 no escuro), e não uma transparência, para o botão manter o contraste.
8. Como utilizador de uma entidade com acento próprio, quero que o tint do item realçado siga o acento da entidade e que o anel de foco nunca o siga, para reconhecer a entidade sem perder o foco.
9. Como utilizador, quero ver a marca Horizon (símbolo e lockup) no cabeçalho e o motivo do horizonte nos estados vazios, para reconhecer a plataforma.
10. Como utilizador, quero um traço de 2 px em `--active-bar` sob o cabeçalho da página e no separador ativo, para ver onde estou nos dois temas.

### Foco, seleção e alvos
11. Como utilizador de teclado, quero que a opção realçada em menus, select, command e menubar tenha a barra lateral de 2 px, o tint e o peso 500, como na navegação, para a distinguir da opção escolhida.
12. Como utilizador, quero que um campo com erro mude a cor do anel para o vermelho de erro, e não ganhe um halo translúcido, para ver o foco e o erro ao mesmo tempo.
13. Como utilizador de ecrã tátil, quero que o X de cada chip tenha pelo menos 24 px, para não carregar no chip errado.
14. Como utilizador de teclado, quero que as setas do campo numérico fiquem fora da ordem de Tab, porque as setas do teclado já fazem o mesmo.
15. Como utilizador, quero que os contornos de campos compostos e a página atual da paginação usem `--input`, para terem 3:1 contra o fundo.

### Botão, badge, alerta e tooltip
16. Como utilizador, quero que um botão desativado tenha fundo neutro e texto legível, sem opacidade, para conseguir ler o que diz.
17. Como utilizador, quero que um botão desativado possa dizer porquê num tooltip que também abre com o foco.
18. Como utilizador de leitor de ecrã, quero ouvir que o botão está a processar (`aria-busy`), e que ele mantenha a largura, para não perder o sítio.
19. Como programador, quero as variantes do botão do canvas, com a secundária com contorno `--input` e as alturas de 32, 36 e 44 px.
20. Como utilizador, quero que o badge de estado use o tint a 10 % e possa partir de linha, para não cortar o texto.
21. Como programador, quero `IGRPCount` (com «99+») e `IGRPTag` com o desenho do canvas.
22. Como utilizador, quero alertas com tom, título e uma ação, e banners com um X de 32 px (44 px em toque).
23. Como utilizador de um ambiente de testes, quero um `IGRPEnvironmentBanner` que diga em que ambiente estou.
24. Como utilizador, quero que o tooltip abra ao fim de 300 ms e tenha no máximo 240 px de largura.

### Campos
25. Como programador, quero que o `id` de um campo venha do `id` ou de `useId`, e nunca do `name`, para não ter ids repetidos quando o mesmo nome aparece duas vezes.
26. Como utilizador de leitor de ecrã, quero ouvir a ajuda e o erro de um campo ao mesmo tempo, os dois ligados por `aria-describedby`.
27. Como utilizador, quero que um campo desativado não use opacidade e continue legível.
28. Como utilizador no telemóvel, quero campos com 44 px de altura e texto a 16 px, para não haver zoom ao tocar.
29. Como utilizador, quero ver uma única legenda «* obrigatório» por formulário.
30. Como utilizador, quero o botão «i» do `IGRPInfoTip` junto ao rótulo de qualquer campo, através de uma prop do campo.
31. Como utilizador, quero que uma área de texto opcional diga «(opcional)», cresça de 3 a 8 linhas e depois faça scroll.
32. Como utilizador de leitor de ecrã, quero que o contador da área de texto diga «52 de 200 caracteres» e só seja anunciado a 80 % e no limite.

### Formulários
33. Como utilizador, quero que, quando o servidor recusa o formulário, apareça um alerta no topo com uma mensagem do catálogo, que recebe o foco.
34. Como utilizador, quero nunca ver a mensagem técnica do servidor.
35. Como utilizador, quero que carregar duas vezes em Guardar não envie o formulário duas vezes.
36. Como utilizador, quero que remover uma linha de uma lista de formulário peça confirmação quando o programador o pede, que o foco volte para um sítio certo e que eu ouça o que foi removido (por exemplo «URI removida.»).
37. Como programador, quero dar um nome a cada linha da lista (`itemLabel`), com «Item {n}» quando não há nome.
38. Como utilizador num ecrã baixo, quero que a barra de ações fixa deixe de ser fixa abaixo de 480 px de altura, e que o scroll até um campo pare acima dela.

### Combobox, Select, MultiSelect e pesquisa
39. Como utilizador, quero que o combobox mostre «A carregar…», um erro com «Tentar novamente» e uma mensagem de lista vazia que repete o que escrevi.
40. Como utilizador de teclado, quero que Esc feche a lista e um segundo Esc limpe a pesquisa, e que Backspace num campo vazio remova o último chip.
41. Como utilizador de leitor de ecrã, quero que um Select sem rótulo visível tenha nome, a partir do `aria-label` que o programador passa; sem nenhum, o programador vê um aviso em desenvolvimento.
42. Como utilizador, quero um Select só de leitura (`aria-readonly`).
43. Como utilizador de leitor de ecrã, quero que o MultiSelect diga que aceita várias escolhas e se cada opção está escolhida, com um ✓ e sem checkbox dentro da opção.
44. Como utilizador, quero que o trigger diga quantas opções escolhi («2 selecionados»), com as escolhas em chips por baixo.
45. Como utilizador no telemóvel, quero o MultiSelect numa folha a toda a largura, com «Confirmar».
46. Como utilizador, quero que a pesquisa tenha um botão «Limpar pesquisa», que Esc limpe, e que diga «A pesquisar…» e «Sem resultados».
47. Como programador, quero que todos os textos da pesquisa venham do catálogo e que o botão de submeter tenha sempre nome.
48. Como programador, quero `onValueChange` (com `setValueChange` deprecado) e um debounce de 300 ms por omissão.
49. Como programador, quero um rótulo obrigatório na pesquisa, que posso esconder visualmente.

### Escolha
50. Como utilizador, quero que, num rádio em cartões, a descrição da opção escolhida seja tão legível como o título, o badge passe a contorno e a borda use `--control-checked`.
51. Como utilizador, quero que o passo atual do stepper de marcos use `--control-checked`, como os outros controlos de seleção.

### Datas, envio de ficheiros e formatos de Cabo Verde
52. Como programador, quero que `disabled` signifique «campo desativado» nos três seletores de datas e que os dias bloqueados passem para `disabledDays`, com a forma antiga deprecada e um aviso em desenvolvimento.
53. Como utilizador, quero que a máscara, o placeholder, a ajuda e o erro de um campo de data e hora usem o mesmo formato, vindo do catálogo, sem «dd-MM-yyyy» nem «Digite».
54. Como utilizador, quero a data e hora escrita «10/11/2026, 10h42», na hora de Cabo Verde, em todos os componentes que mostram hora.
55. Como funcionário, quero escolher um intervalo de datas (`IGRPDateRangeField`) e contar dias úteis com os feriados que a app fornece.
56. Como utilizador de leitor de ecrã, quero ouvir «Carregado» quando um ficheiro termina de enviar.
57. Como utilizador no telemóvel, quero só um botão «Escolher ficheiro», sem a zona de arrastar.
58. Como programador, quero saber quando há envios a decorrer, para bloquear o envio do formulário.
59. Como utilizador, quero um erro por ficheiro que diga o tamanho e o limite («Tem 12 MB; o máximo é 10 MB»).
60. Como funcionário, quero que o campo de identificador fique só de leitura enquanto pesquisa e que o botão diga «A pesquisar…».
61. Como utilizador de leitor de ecrã, quero que o resultado da pesquisa do identificador esteja ligado ao campo por `aria-describedby`.
62. Como funcionário, quero «Tentar novamente» quando a pesquisa falha, poder seguir com um número por verificar quando o programador o permite, e mensagens próprias para «sem permissão» e «o número mudou desde a pesquisa».
63. Como programador, quero que a pesquisa receba um `AbortSignal`, e que a ajuda diga «4 de 9» algarismos.
64. Como funcionário, quero que os dados de Cabo Verde se mantenham se eu passar a «Fora de Cabo Verde» e voltar.
65. Como funcionário, quero escolher o país de uma lista e ter zona, rua e referência numa morada de Cabo Verde, com o erro junto do nível que falta.
66. Como funcionário, quero pesquisar o indicativo do telefone, com os países prioritários primeiro.
67. Como funcionário, quero um campo de escudos com máximo, com «CVE» visível e, se o programador o pede, o valor em euros.
68. Como utilizador de leitor de ecrã, quero ouvir «12.500 escudos e 50 centavos».

### Feedback
69. Como utilizador, quero que os toasts fechem aos 5 s, que os de erro e os que têm ação não fechem sozinhos, e que cada um tenha um botão «Fechar: {título}».
70. Como utilizador de teclado, quero chegar aos toasts com F6, numa região chamada «Notificações», com no máximo 3 visíveis.
71. Como utilizador, quero que um toast repetido mostre «2×» em vez de outro toast, sem título genérico e sem pontos de exclamação.
72. Como utilizador, quero que um diálogo de alerta tenha sempre título, nunca um botão «Continuar» por omissão, diga o que está a fazer enquanto espera e mostre o erro dentro dele.
73. Como utilizador, quero confirmar ações com um `IGRPConfirmDialog` que diz a consequência e tem tom neutro ou destrutivo.
74. Como utilizador que vai apagar algo importante, quero escrever o código do objeto num `IGRPDestructiveConfirmDialog` para confirmar, com o erro mostrado ao sair do campo.
75. Como utilizador, quero o estado de cada entidade num `IGRPStatusBadge` com tom e rótulo vindos do catálogo, no género certo, e «—» para estados desconhecidos.
76. Como utilizador, quero um `IGRPEmptyState` que distinga «ainda não há nada», «sem resultados», «sem permissão» e «erro», anunciado num `role="status"`.
77. Como utilizador, quero um `IGRPLoadingState` com a forma do conteúdo (lista, tabela, detalhe, árvore, cartões), que só aparece depois de um atraso e avisa quando está a demorar.
78. Como programador, quero o `IGRPLoadingSpinner` em três tamanhos.
79. Como utilizador, quero um `IGRPInlineError` com `role="alert"` quando um pedido falha dentro da página.
80. Como utilizador, quero uma página de erro própria para 401, 403, 404, 500 e 503, sem `role="alert"`, com o foco no título e uma referência que posso copiar.
81. Como programador, quero `useIGRPErrorMessage` e `igrpFieldErrors`, para transformar erros do servidor em mensagens do catálogo e em erros por campo.

### Navegação
82. Como utilizador num ecrã médio, quero a navegação lateral em gaveta abaixo de 1024 px e com 64 px quando recolhida.
83. Como utilizador, quero um contador por item da navegação e trocar de entidade a partir de um seletor por baixo do nome da app.
84. Como utilizador de leitor de ecrã, quero ouvir «Navegação principal» e «Caminho».
85. Como utilizador, quero que o título da página seja um `h1`, com um voltar que diz para onde, metadados por baixo e o nível escolhido pelo programador.
86. Como utilizador, quero que um cabeçalho fixo não tape o campo para onde o scroll me leva.
87. Como utilizador, quero que o breadcrumb mostre os nomes reais (pedidos ao servidor quando é preciso, com «A carregar…»), e nunca códigos humanizados.
88. Como programador, quero passar o breadcrumb ao `IGRPLayoutFull` sem props deprecadas.
89. Como utilizador, quero separadores ligados ao URL, que funcionam como navegação, com «Mais secções» quando não cabem (só na navegação; os separadores de conteúdo fazem scroll) e setas «Separadores anteriores» e «Separadores seguintes».
90. Como utilizador, quero que um separador inativo seja legível, sem opacidade.
91. Como utilizador de leitor de ecrã, quero ouvir «Etapa 2 de 4» e «concluída» num stepper, e que a etapa atual tenha `aria-current="step"`.
92. Como utilizador, quero que uma etapa futura seja legível, com `aria-disabled` e sem opacidade, e que o título de uma etapa concluída apareça também com o foco.

### Dados e filtros
93. Como utilizador de leitor de ecrã, quero que a caixa de cada linha diga «Selecionar {nome}».
94. Como utilizador, quero ordenar uma coluna com um clique no cabeçalho.
95. Como utilizador, quero o cabeçalho da tabela fixo mesmo sem virtualização.
96. Como utilizador, quero que a tabela mostre «a carregar» e um erro com «Tentar novamente», como o resto da página.
97. Como utilizador que selecionou linhas, quero uma barra de ações em lote sobre a tabela, com a contagem anunciada, em `--muted` no escuro.
98. Como utilizador, quero a paginação «1–10 de 57» com os números de página, a primeira e a última sempre visíveis, até 7 números, e «Anterior» e «Seguinte» com texto no desktop.
99. Como utilizador de teclado, quero que o foco vá para o início da tabela quando mudo de página.
100. Como programador, quero um `IGRPRowActionsMenu` que funcione fora da tabela, com um motivo visível para ações desativadas e as ações destrutivas no fim, depois de um separador.
101. Como utilizador, quero um botão direto quando só há uma ação, e um trigger ⋯ de 32 px com rato.
102. Como programador, quero um `IGRPFacetedFilter` controlado, que funcione sem o TanStack Table.
103. Como utilizador, quero que o filtro por facetas diga o que escolhi, use ✓ sem checkbox, diga «Sem opções» e abra numa folha no telemóvel.
104. Como programador, quero o `IGRPCombobox` numa variante de filtro, com rótulo escondido e botão de limpar.
105. Como utilizador, quero gráficos com no máximo 5 séries e «Outros», uma rampa sequencial para valores ordenados e todas as séries com 3:1 contra o cartão.
106. Como utilizador de leitor de ecrã, quero uma tabela com os dados de cada gráfico, e que o SVG não seja lido duas vezes.
107. Como utilizador de teclado, quero que o gráfico de radar tenha a camada de acessibilidade, como os outros.

### Padrões
108. Como utilizador, quero que um diálogo de formulário com alterações pergunte «Sair sem guardar?» antes de fechar.
109. Como utilizador, quero diálogos de formulário em quatro larguras, com cabeçalho e rodapé fixos, até 85 % da altura, e em ecrã inteiro no telemóvel.
110. Como utilizador, quero que o rodapé do diálogo diga porquê quando Guardar está desativado, que mostre o envio a decorrer e que não feche enquanto envia.
111. Como utilizador no telemóvel, quero o botão principal do diálogo em cima.
112. Como utilizador, quero um painel lateral que é coluna no ecrã largo, Sheet no médio e Drawer no pequeno, com um só estado aberto.

## Implementation Decisions

### Tokens
- O ficheiro de tokens do pacote continua a ser a única origem dos valores. Os valores vêm do canvas (pranchetas «Densidade», «Forma, ícones e grelha», «Durações, elevação e camadas», «Gráficos») e do DESIGN.md.
- Tokens novos:
  - densidade, com `data-density="compact|normal|comfortable"` num antepassado (sem atributo vale `normal`); valores em px, compacta / normal / confortável: `--control-h` 32/36/44, `--control-px` 12/16/24, `--icon-btn` 32/36/44, `--item-h` 32/36/44, `--th-h` 32/36/44, `--row-h` 36/44/52, `--field-gap` 12/16/24; texto a 14 px nas três; abaixo de 768 px vale sempre `comfortable` e o texto dos campos passa a 16 px;
  - `--radius-pill`; os componentes passam a usar o raio de controlo (6 px) e de superfície (12 px) já existentes;
  - `--duration-*`, `--ease-*` e `--z-*`, com os valores da prancheta; os `z-50` e `z-10` soltos passam a estes tokens;
  - `--primary-hover` e `--primary-active` (#01306C / #012456 no claro, #0B4FB0 / #01306C no escuro);
  - `--focus-ring-destructive` para o anel de um campo inválido;
  - rampa sequencial `--seq-1` a `--seq-5` (o Céu é um dos passos) e `--chart-outros`.
- `--shadow-raised` e `--shadow-overlay` passam a ser usados por diálogos, popovers, menus, toasts e cartões elevados.
- O tint de estado dos badges suaves passa de 5 % para os 10 % do spec v3, e o teste de contraste mede o tint real.
- `--chart-6` a `--chart-8` ficam como aliases deprecados. A prancheta dos gráficos só tem cinco séries e «Outros».
- O acento por entidade usa `[data-entity]` e muda o tint do item realçado; o anel de foco continua literal.

### Primitivos e wrappers
- Como no v3: as mudanças ficam no wrapper `IGRP` ou em tokens sempre que possível, e o que mudar no primitivo atualiza o registo de drift do shadcn.
- **Desativado sem opacidade:** botão, campos, checkbox, separadores, stepper e combobox desativados usam `--muted` e `--muted-foreground`, e não `opacity-50`.
- **Item realçado:** dropdown, context menu, menubar, select e command usam a barra de 2 px, o tint e o peso 500 já usados na navegação.
- **Campos:** o `id` vem do `id` ou de `useId`; o rótulo usa esse `id`; o `aria-describedby` junta a ajuda e o erro. O `IGRPInfoTip` entra no rótulo através de uma prop.
- **Botão:** `disabledReason`, `aria-busy` com largura mantida e as três alturas do canvas.
- **AlertDialog:** `title` obrigatório na tipagem; sem rótulo de ação por omissão; `pendingLabel`; erro mostrado dentro do diálogo num alerta.
- **Toaster:** o `IGRPToaster` passa a ter os valores por omissão (hoje postos só pelo provider do next-ui): canto, 5 s, botão de fechar, 3 visíveis, região «Notificações», F6. O `toast.error` nunca mostra `err.message`; o título por omissão desaparece.
- **Select:** o `aria-label` e o `aria-labelledby` vão para o trigger; `readOnly`.
- **MultiSelect e filtro por facetas:** `aria-multiselectable` na lista, `aria-checked` em cada opção, ✓ em vez de checkbox; o `aria-selected` do cmdk fica para a opção ativa.
- **Seletores de datas:** `disabled` passa a desativar o campo; os dias bloqueados vão para `disabledDays`; `disabledPicker` e o `disabled` como matcher ficam deprecados. O formato vem da chave `dateTime.placeholder` do catálogo.
- **Pesquisa:** `label` obrigatório (com opção de o esconder visualmente), `clearable`, Esc limpa, `onValueChange`, debounce de 300 ms por omissão, estados «A pesquisar…» e «Sem resultados». O adaptador para a tabela chama-se `IGRPDataTableSearch`.
- **Combobox:** `loading`, `loadError` com `onRetry`, `emptyMessage(query)`, a variante de filtro (`hideLabel`, `clearable`) e os atalhos de Esc e Backspace.
- **IGRPForm e FormList:** erro global com `role="alert"`, `tabIndex=-1` e foco; submissões ignoradas enquanto uma corre; `removeBehavior="confirm"` abre um `IGRPAlertDialog` antes de `onItemRemove`; `itemLabel`. A barra fixa ganha `scroll-padding-bottom` e fica estática abaixo de 480 px de altura.
- **Área de texto:** `optional`, `minRows` e `maxRows`, contador com «n de m caracteres» anunciado a 80 % e no limite.
- **Envio de ficheiros:** «Carregado» num `role="status"`; só botão abaixo de `sm`; `onUploadingChange`; mensagens de erro por ficheiro no catálogo, sem as do react-dropzone.
- **IGRPIdentifierField:** só leitura durante a pesquisa; o resultado com `id` e ligado ao campo; `onRetry`; `allowUnverified`; mensagens para «sem permissão» e «número mudado»; `lookup(numero, { signal })`; ajuda «n de m».
- **IGRPAddressField:** guarda os dados de Cabo Verde ao alternar; lista de países (`countries`); zona, rua e referência; erro por nível.
- **IGRPPhoneField:** `priorityCountries` e indicativo pesquisável, com o componente de combobox do DS em vez do `<select>` nativo.
- **IGRPCurrencyField e IGRPMoney:** `max`, «CVE» visível, `showEuro`; nome acessível «{inteiro} escudos e {centavos} centavos».
- **Data e hora:** «dd/mm/aaaa, HHhMM» na hora de Cabo Verde, num utilitário único usado pelo `IGRPTimestamp` e pelos campos de data e hora.
- **IGRPDataTable:** `rowLabel` para o nome da caixa de cada linha; ordenar com clique no cabeçalho; cabeçalho fixo sem virtualização; `status` de carregar e de erro; barra de ações em lote (`bulkActions`) em `--muted`, com a contagem num `role="status"`. Isto fecha a entrada do `KNOWN-ISSUES.md`.
- **Paginação:** um só componente com a contagem «a–b de n» e os números; primeira e última sempre; até 7 números; texto em «Anterior» e «Seguinte» no desktop; foco no início da tabela ao mudar; `id` único.
- **Navegação lateral:** gaveta abaixo de 1024 px; 64 px recolhida; contador por item (`count`); seletor de entidade com `entity={name, emblem}`, `entities` e `onEntityChange`, por baixo do nome da app; nome «Navegação principal».
- **Separadores:** `syncWithUrl`; `as="tabs"` (por omissão, faz scroll) ou `as="nav"` (com o menu «Mais secções» quando não cabem); indicador em `--active-bar`; rótulos novos.
- **Stepper:** «Etapa n de total» e «concluída» no catálogo; `aria-disabled` nas etapas futuras; texto mínimo `text-xs`; `aria-current="step"` no `IGRPMultiStepForm`; marco atual em `--control-checked`.
- **Gráficos:** tabela `sr-only` com os dados, SVG com `aria-hidden`, radar com `accessibilityLayer`, «Outros» a partir da sexta série.

### Componentes novos e estendidos (fichas de catálogo)
| Ficha | Componente | Decisão |
|---|---|---|
| C01 | `IGRPConfirmDialog` | Novo, sobre o `IGRPAlertDialog`: `tone` neutro ou destrutivo, `consequence`, `errorMessage`, foco devolvido ao fechar |
| C02 | `IGRPDestructiveConfirmDialog` | Novo: pede o código do objeto (`objectName`), valida ao sair do campo, mantém o texto se o pedido falha |
| C03 | `IGRPRowActionsMenu` | Promovido de dentro da tabela: funciona sozinho, `disabledReason`, `tone="destructive"` no fim, uma ação vira botão |
| C04 | `IGRPStatusBadge` | Novo: estado → tom → rótulo do catálogo, `gender`, `statusMap`, «—» para desconhecidos |
| C05 | `IGRPEmptyState` | Novo, sobre o primitivo `Empty`: quatro situações, `size`, `role="status"` |
| C06 | `IGRPLoadingState`, `IGRPLoadingSpinner` | Novo e estendido: `variant`, `delayMs`, `slowAfterMs`; spinner com `size` |
| C07 | `IGRPPageHeader` | Estendido: `h1`, `back={href,label}`, `meta`, `level`, `title` como nó, `sticky` com `scroll-padding-top`, traço `--active-bar` |
| C08 | `IGRPDialogFormFooter` | Estendido do `IGRPModalDialogFooter`: `submitDisabledReason`, `pending`, fecho bloqueado, principal em cima no telemóvel |
| C09 | `IGRPFacetedFilter` | Promovido do filtro da tabela: controlado, ✓, trigger com as escolhas, folha no telemóvel; o da tabela passa a usá-lo |
| C11 | `IGRPInputSearch` | Estendido (ver Primitivos e wrappers) |
| C21 | `IGRPInlineError` | Novo: `role="alert"`, mensagem do catálogo, «Tentar novamente» opcional |
| C27 | `IGRPResponsivePanel` | Novo: coluna, Sheet ou Drawer conforme a largura, com um só estado aberto |
| C46 | `IGRPSegmentError` | Estendido: `variant` página ou inline, páginas por estado HTTP, foco no título, referência copiável |
| C49 | `useIGRPErrorMessage`, `igrpFieldErrors` | Novos: erro do servidor → mensagem do catálogo e erros por campo |
| C50 | `IGRPTabs` | Estendido (ver Primitivos e wrappers) |
| C51 | `IGRPCombobox` | Estendido com a variante de filtro |
| C53 | `IGRPFormDialog` | Novo, sobre o `IGRPModalDialog`: `dirtyGuard`, larguras 440/560/720/960, partes fixas, 85vh, ecrã inteiro no telemóvel |
| C54 | Breadcrumb do `IGRPLayoutFull` | Estendido: `resolveSegment` assíncrono, `routeLabels` por segmento, nunca humanizar códigos, nome «Caminho» |

Também novos, sem ficha: `IGRPCount`, `IGRPTag`, `IGRPEnvironmentBanner`, `IGRPDateRangeField` e o lockup da marca.

### Onde muda o código
- Todo o código muda dentro do repositório `shared/frontend/nextjs`, em três pacotes:
  - o design system (`@igrp/igrp-framework-react-design-system`): quase tudo;
  - o `@igrp/framework-next-ui`: o breadcrumb, a navegação lateral, o `IGRPSegmentError` e os valores por omissão do provider do Toaster;
  - o `@igrp/framework-next`: a prop de breadcrumb do `IGRPLayoutFull`.
- O `templates/demo-v1` só muda se uma alteração o obrigar, por exemplo um valor por omissão que o template reescreve. Nesse caso entra com uma migração do `template-migrator`, como no ticket 01 do v3.
- A ordem de dependências não muda. Depois de mudar a API pública de um pacote, corre-se `pnpm build:framework` antes de testar os pacotes que dependem dele.
- Fora do repositório, o spec só lê: `.interface-design/system.md`, `DESIGN.md` e `design/briefing/` no root do workspace, e o canvas. Duas coisas podem mudar lá, e só por decisão da pessoa: o `DESIGN.md`, se se decidirem novos valores para as cores de estado sobre a seleção, e o canvas, se for atualizado (ver Further Notes).
- As apps (Application Center e as outras) não mudam neste spec.

### Textos de interface
- Nenhum texto de interface fica no código; todos vêm das traduções do framework, com PT-PT como referência. O `lint:i18n:framework` tem de passar.
- Os rótulos de estado do `IGRPStatusBadge` e as mensagens do `useIGRPErrorMessage` ficam no catálogo, com género onde o português o pede («ativa», «ativo»).
- As mensagens seguem o guia do R16: dizem o que aconteceu e o que fazer, sem pontos de exclamação nem «com sucesso!».

### Compatibilidade e versões
- Pré-lançamento (`0.2.0-beta.*`): um changeset `patch` por mudança visível, nunca `major` nem `minor`.
- As mudanças de significado (`disabled` nas datas, `id` dos campos, valores por omissão do Toaster, `h1` no cabeçalho) entram com aviso em desenvolvimento e uma nota de migração no CHANGELOG.
- As APIs renomeadas ficam como alias deprecado: `setValueChange`, `disabledPicker`, `--chart-6` a `--chart-8`.
- Um defeito diagnosticado e deixado para depois fica no `KNOWN-ISSUES.md` do pacote.

## Testing Decisions

- Um bom teste verifica o comportamento externo: o que o utilizador vê, ouve e faz. Testa o papel e o estado ARIA, o foco e o texto anunciado, nunca as classes nem a estrutura interna.
- Os três pontos de teste do v3, e nenhum novo:
  1. **Teste de contraste dos tokens.** Passa a cobrir:
     - `--primary-hover` e `--primary-active` com texto branco a 4,5:1;
     - `--focus-ring-destructive` a 3:1 sobre o card nos dois temas;
     - as séries dos gráficos a 3:1 contra o card, e a rampa sequencial;
     - os badges suaves com o tint de 10 %;
     - a existência e os valores dos tokens de densidade, duração, curva e camada.
  2. **Testes Vitest com Testing Library da API pública dos componentes `IGRP`**, ao lado dos existentes. Exemplos:
     - o `aria-label` passado ao `IGRPSelect` dá nome ao trigger;
     - duas `IGRPInputText` com o mesmo `name` têm ids diferentes;
     - o `IGRPForm` não chama `onSubmit` duas vezes e foca o erro global;
     - o `IGRPDestructiveConfirmDialog` só ativa a confirmação com o código certo;
     - o `IGRPStatusBadge` mostra «—» para um estado desconhecido;
     - o toast de erro não fecha sozinho e nunca mostra `err.message`;
     - a paginação de 20 páginas na página 10 mostra 1, …, 9, 10, 11, …, 20;
     - com `disabled`, o `IGRPDatePicker` desativa o campo e avisa quando recebe um matcher.
  3. **O axe do Storybook**, que já falha o CI. Cada componente novo ou alterado tem stories com os estados das pranchetas, nos dois temas e a 375 px.
- O Chromatic continua só informativo.
- A Rastreabilidade do canvas diz que achados cada prancheta resolve. Cada ticket cita esses achados e confirma-os nos testes.

## Out of Scope

- Os organismos e templates do canvas «Templates v3»: `IGRPListPage`, `IGRPDetailPage`, `IGRPErrorPage`, `IGRPAuthCardLayout`, `IGRPListToolbar`, `IGRPEntityHeader`, `IGRPWizard`, `IGRPScopedPickerDialog`, `IGRPAppShell`, `IGRPFormPage`, `IGRPSettingsPage`, `IGRPDashboardPage`, `IGRPSessionTimeout`, `IGRPAuditLog`, `IGRPBulkActions` (a página; a barra da tabela está dentro), `IGRPWorkQueue`, `IGRPCaseFile` e `IGRPReceipt`. Também a tabela em cartões no telemóvel (C55), a árvore em `treegrid` com ações e reordenação (C13) e o `IGRPAssignmentList` genérico com `groupBy` (C16). Ficam para o spec dos templates.
- A migração das apps, incluindo o Application Center v3.
- A família «Processos» do canvas DS (Tarefas de processo e Stepper de marcos), exceto a cor do marco atual (história 51).
- «Iniciar sessão e código de verificação», que o canvas tem «Em revisão».
- Os candidatos P2 e P3 da matriz de cobertura.
- A miniatura da primeira página do PDF (continua no `KNOWN-ISSUES.md`).
- Os campos próprios `IGRPNifField`, `IGRPCniField` e `IGRPDocumentNumberField`, e o dígito de controlo de cada documento.
- O backend dos serviços de identificação, de divisão territorial e de feriados.

## Further Notes

- **Ordem recomendada:**
  1. tokens (densidade, movimento, camadas, hover, anel de erro, gráficos) e o desativado sem opacidade;
  2. item realçado, foco e alvos nos primitivos;
  3. campos, Select, MultiSelect, combobox, pesquisa e datas, com as mudanças de significado;
  4. Toaster, AlertDialog e as fichas de feedback (C01, C02, C04, C05, C06, C21, C46, C49);
  5. navegação (C07, C50, C54, navegação lateral, stepper);
  6. dados e filtros (tabela, paginação, C03, C09, C51, gráficos);
  7. padrões (C08, C53, C27);
  8. a nota de migração.
- **Decisões abertas, a fechar antes do ticket que lhes toca:**
  - as cores de estado sobre o tint de seleção (`--accent`) ficam abaixo de 4,5:1 (`KNOWN-ISSUES.md`); corrigir muda valores do DESIGN.md;
- **Nomes de props propostos por este spec**, porque o canvas mostra o comportamento sem lhes dar nome: `rowLabel`, `onUploadingChange` e a deprecação de `disabledPicker`. Os aliases `--chart-6` a `--chart-8` existem só no código; o canvas tem `--chart-1` a `--chart-5` e `--chart-outros`. A tabela `sr-only`, o SVG com `aria-hidden` e o `accessibilityLayer` do radar vêm da página «Rastreabilidade», não da prancheta dos gráficos.
- **O canvas está atrás em dois pontos** (checkbox marcada do escuro e pesos). Convém atualizá-lo, para a próxima auditoria não os contar como divergências.
- **Ambiguidade:** quando o canvas e este spec divergirem, pergunta-se antes de decidir.
