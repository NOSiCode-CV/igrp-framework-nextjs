# Onda 6 do levantamento, 1.ª ronda: peças médias

**Data:** 24/11/2026 · **Branch:** `refactor/ds-v3-47-onda6-ronda1`, a partir da `refactor/ds-v3` (`4abc4836`) · **Origem:** onda 6 de [38-levantamento-componentes.md](38-levantamento-componentes.md), com os quadros «Gráficos · paleta e alternativa textual» e «Marca e lockup» (Fundações), «IGRPScopedPickerDialog», «IGRPAuthCardLayout» e «IGRPAppShell» (Templates) e M22, T20 e T21 (Application Center)

**Decisões do pedido (24/11/2026):** a onda 6 faz-se em 2 rondas, com commit entre elas. Esta 1.ª ronda tem as 4 peças médias; a 2.ª terá as 6 grandes. A `IGRPSortableList` vai usar o arrastar nativo do browser, sem biblioteca. O QR do comprovativo vai usar a biblioteca `qrcode`.

Feito por 4 agentes em paralelo. Antes, o coordenador pôs as chaves do catálogo e as exportações; no fim, reviu, corrigiu e viu tudo no Storybook.

## O que se fez

| Peça | Como ficou |
|---|---|
| `IGRPChartCard` | Envolve um gráfico existente com título, descrição e o botão «Gráfico | Tabela» («Vista»). Na vista do gráfico, o SVG fica `aria-hidden` e a tabela fica em `sr-only`, por isso o leitor de ecrã ouve os dados. A tabela tem a coluna «Série», os valores com o separador de milhares e «Total». Os estados são «A carregar os dados do gráfico», vazio («Ainda não há dados») e erro, com «Tentar de novo». |
| `IGRPScopedPickerDialog` | Primeiro escolhe-se o âmbito, depois os itens. Sem âmbito, a lista dá lugar a «Escolha primeiro um valor em «Departamento»: a lista depende dele.». A lista tem escolha múltipla com ✓ e `aria-selected`. O rodapé diz «1 selecionado»; com 0, o botão fica bloqueado e diz «Escolha pelo menos um.». Tem os estados a carregar, erro e vazio. Um erro ao confirmar mantém o diálogo aberto e mostra o erro lá dentro. |
| `IGRPAssignmentDialog` | A variante M22 (720 px). Os já atribuídos aparecem marcados, com «Já atribuído», e não se tiram aqui. Tem «Filtrar por nome», «Válido até» e «Motivo (opcional)», e o contador «1 novo · 1 já atribuído». |
| `IGRPBrandLockup` | O símbolo Horizon (meio sol sobre a linha, sempre 28 × 16), o nome da app e, se houver, o separador, o emblema e o nome da entidade. «Horizon» só aparece com `showWordmark`. Sem emblema, mostra só o nome, sem monograma. |
| `IGRPEntitySwitcher` | O topo da barra lateral. Com uma entidade, mostra só o nome, sem botão. Com várias, abre um menu com cada entidade, e a atual tem ✓ e «atual» para o leitor de ecrã. Recolhido, mostra só o emblema. |
| `IGRPAuthCardLayout` | O cartão público de 440 px, para convites, recuperação de acesso e códigos. A marca e as preferências ficam numa barra própria, fora do cartão. O progresso diz «Etapa 2 de 3», com pontos que mostram o estado pela forma. Tem a legenda «* obrigatório», e o erro (`role="alert"`) recebe o foco quando aparece ou muda. |

## Acertos do coordenador

- **Separador de milhares:** visto no Storybook, o total do gráfico aparecia como «1283»; o canvas escreve «1.283». Em pt-PT o `Intl` não agrupa os números de 4 algarismos. O gráfico e o `IGRPMetricCard` da onda 1, que tinha o mesmo defeito, passaram a usar o `igrpNumberFormat`, que agrupa sempre. Testes novos.
- **Anéis no cartão público:** o ponto do passo atual usava um anel com a cor primária, e o alerta um anel próprio. Isto partia a regra de que os anéis são só para o foco (`src/lib/focus-ring.test.ts`). Agora o ponto atual tem uma borda mais grossa, e o alerta usa `focus-ring`.
- **Cor do sol:** o símbolo Horizon tinha o sol com a cor da linha (Atlântico), e o canvas pede #5F86C6 no tema claro. Token novo `--brand-sun`: #5F86C6 no claro e Névoa no escuro, nunca o acento da entidade.
- **Gráfico:**
  - Quando a app não dá texto ao erro, aparece «O serviço não respondeu. Tente daqui a pouco.» (chave nova `chartCard.errorMessage`).
  - As linhas da tabela já não colidem quando 2 séries têm o mesmo nome.
- **Atribuição:** o contador «já atribuído» só conta os itens do âmbito atual.
- **Teste lento:** o teste do seletor de ícones que renderiza o catálogo inteiro passou os 5 s com outros pacotes a compilar; tem agora 15 s.
- **Gráfico, visto com o axe:**
  - O recharts torna o SVG focável, para navegar pelas barras com o teclado (`tabindex=0`, `role="application"`). Um elemento focável dentro de `aria-hidden` viola a WCAG, por isso o gráfico deixou de estar em `aria-hidden`. O foco nas barras mantém-se, e a tabela continua em `sr-only` ao lado.
  - A cópia `sr-only` da tabela estava dentro de uma caixa com scroll que não recebe foco. Agora não tem caixa. A tabela visível fica numa região com nome e foco, por isso desliza com o teclado.

## Pendentes resolvidos a pedido (25/11/2026)

- **Gráfico, leitor de ecrã e teclado:** o canvas pede o SVG escondido do leitor de ecrã e também o foco nas barras com o teclado. Um elemento focável não pode estar em `aria-hidden` (WCAG 4.1.2), e o SVG do recharts é focável. Agora o SVG passa a imagem (`role="img"`) com o nome «Gráfico «Entradas no portal». Os mesmos dados estão na tabela.». Mantém o `tabindex`, por isso o teclado chega às barras e as setas mostram a dica. O leitor de ecrã ouve essa frase e depois a tabela, em vez da navegação do gráfico. O recharts volta a pôr o seu papel quando se redesenha, por isso um `MutationObserver` repõe-no. Chave nova `chartCard.chartLabel`. No Storybook: o foco fica no SVG, a seta mostra «Seg 180», e o axe não encontra violações.
- **Diálogos em ecrã inteiro abaixo de 768 px:** o `IGRPFormDialog`, e com ele os diálogos de âmbito e de atribuição, passa a ecrã inteiro abaixo de 768 px (antes 640 px). É o breakpoint dos controlos de 44 px. As larguras (`sm` 440, `md` 560, `lg` 720, `xl` 960) aplicam-se a partir de 768 px. O rodapé empilha os botões abaixo de 768 px. No Storybook, a 700 px, o diálogo ocupa o ecrã inteiro.
- **Troca de entidade na barra lateral:** o `IGRPEntitySwitcher` está agora no topo da barra lateral do `framework-next-ui`, depois do seletor de aplicação, como no canvas (primeiro a marca, depois a entidade). Um agente fez a ligação, e eu revi-a.
  - A barra lateral (`IGRPTemplateSidebar` / `IGRPSidebarDataProvider`) aceita `entities`, `currentEntityId`, `onEntityChange`, `entityHref(id, pathname)` e `entityHrefTemplate`.
  - O layout do `framework-next` (`IGRPLayoutSidebar`) aceita `entities`, `currentEntityId` e `entityHrefTemplate`. As funções não podem passar de um componente de servidor para um de cliente, por isso o layout recebe um texto: `"/{entity}{path}"`, ou `"/entidade?id={entity}&next={path}"` para um route handler.
  - Ao trocar, a barra lateral constrói o URL com o caminho atual e navega com `router.push`. Assim abre «a mesma página na nova entidade», como pede o canvas.
  - Escolher a entidade atual não faz nada. Sem entidades, a barra lateral fica igual a antes.
  - Na revisão, corrigi o `{path}` depois de um `?`: passou a ser codificado, porque um `&` ou `#` no caminho partia o URL.
  - O regresso ao «Início», quando a página não existe na outra entidade, precisa do servidor, por isso fica para a app (no route handler ou num `not-found`).

## Decisões e o que ficou de fora

- O `IGRPChartCard` não desenha a legenda nem os rótulos diretos: isso é do gráfico que recebe.
- O M22 mostra o perfil e a descrição lado a lado, sem cabeçalho de tabela, porque uma `listbox` não tem cabeçalhos. A tabela paginada de permissões (M10) não foi feita.
- A mensagem de erro ao carregar a lista é a genérica do combobox («…as opções…»). O canvas diz «…os perfis…»; a app pode passar o seu texto em `loadError.message`.
- O `igrpGetInitials` dá «DE» para «Direção Nacional de Educação», porque usa a primeira e a última palavra. Para «DN», a app passa `shortName`.
- O ponto atual do cartão público é uma borda mais grossa, e não o anel do canvas, por causa da regra dos anéis.
- O espaço por baixo do campo «Departamento» é a área reservada para a mensagem do campo (`min-h-5`), que todos os campos têm para o layout não saltar.

## Verificação

| Comando | Resultado |
|---|---|
| `test` do design system | 2013 testes passam (43 novos) |
| `framework-next-ui`: `test`, `typecheck`, `lint` | 389 testes passam (12 novos); 0 erros |
| `framework-next`: `test`, `typecheck`, `lint` | 424 testes passam (1 novo); 0 erros |
| `typecheck`, `lint` | 0 erros |
| `lint:i18n:framework` | sem textos fixos |

Visto no Storybook (histórias novas em `Horizon/Domain v3`):

- O gráfico com «Gráfico | Tabela»; na tabela, «1.283» no total.
- O diálogo de âmbito: sem departamento, a explicação e «Escolha pelo menos um.»; com «Recursos Humanos», a lista; com «Gestor» escolhido, «1 selecionado» e «Atribuir perfil».
- O diálogo de atribuição, com «Já atribuído», o filtro, «Válido até» e «Motivo».
- A marca com a entidade e com «Horizon», e a troca de entidade com 1 e com 3 entidades.
- O cartão público com o erro, que recebe o foco ao abrir.
- **Acessibilidade:** o axe (WCAG 2 A/AA) não encontrou violações nas 7 histórias, nos 2 temas, depois das correções do gráfico.

Não foi visto num leitor de ecrã real nem num ecrã tátil. A troca de entidade na barra lateral foi testada no Vitest, mas não foi vista no template `demo-v1`: o template não passa entidades.
