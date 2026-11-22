# 17: IGRPTreeView

**Data:** 22/11/2026 · **Ticket:** [17-tree-view.md](../tickets/17-tree-view.md) · **Estado:** feito na branch `refactor/ds-v3-17-tree-view`

## O que se fez

Há um componente novo, o `IGRPTreeView`: uma árvore navegável para departamentos, pastas e outras hierarquias. Tem uma só paragem de Tab, move-se com as setas, e cada item anuncia o nível e a posição. O modelo de teclado e o ARIA vêm do TreeList do Astryx (v0.7.16).

## O que mudou

### Ficheiros

| Ficheiro | Alteração |
|---|---|
| `components/horizon/tree-view.tsx` (novo) | `IGRPTreeView` e os tipos `IGRPTreeViewProps` e `IGRPTreeViewItem`, com o aviso de licença MIT da Meta no topo |
| `src/index.ts` | Exporta o componente e os dois tipos |
| `COMPONENTS.md` | Linha «Tree (departments, folders, hierarchies)» |
| `components/horizon/__tests__/tree-view.test.tsx` (novo) | 10 testes |
| `design-system-storybook/src/stories/tree-view.stories.tsx` (novo) | `Departamentos` (com `play`) e `Fechada` |
| `plugins/igrp/skills/design-system/references/horizon.md` | Secção do `IGRPTreeView` |
| `.changeset/ds-v3-tree-view.md` | `patch` |

### API e comportamento

- **Itens:** `items: IGRPTreeViewItem[]`, em que cada item tem `{ id, label, icon?, endContent?, children?, disabled? }`. O `id` tem de ser único na árvore toda.
- **Nome da árvore:** `aria-label` ou `aria-labelledby`.
- **Itens abertos:** `expandedIds` + `onExpandedChange(ids)` (controlado) ou `defaultExpandedIds`.
- **Seleção:** `selectedId` + `onSelect(item)` (controlado) ou `defaultSelectedId`.
- **Teclado:**
  - uma só paragem de Tab: o último item visitado, senão o selecionado, senão o primeiro;
  - as setas para cima e para baixo percorrem os itens visíveis e saltam os desativados;
  - a seta para a direita abre o item, ou, se já estiver aberto, entra no primeiro filho;
  - a seta para a esquerda fecha o item, ou, se já estiver fechado, vai para o pai;
  - Home e End vão para o primeiro e o último item;
  - Enter ou Espaço selecionam o item e abrem ou fecham-no, se tiver filhos;
  - um clique faz o mesmo que Enter;
  - num documento da direita para a esquerda, as setas laterais trocam de sentido.
- **ARIA:** `tree`, `treeitem` e `group`; cada item tem `aria-level`, `aria-posinset`, `aria-setsize`, `aria-selected`, e `aria-expanded` se tiver filhos.
  - O `treeitem` é a linha do item. Os filhos abertos ficam num `group` ao lado da linha, dentro de um `li` com `role="none"`. A hierarquia é dada pelos três atributos `aria-*`, como as APG pedem quando o DOM não põe os itens dentro dos itens.
  - O nome do item é o texto da sua linha: o rótulo e o texto do `endContent` («Recursos Humanos 12»). Não inclui o texto dos filhos.
- **Aspeto:**
  - cada linha tem 36 px, ou 44 px num ecrã tátil;
  - o item selecionado usa `--accent` com a barra `--active-bar`, como o item ativo do ticket 04;
  - o anel de foco (`focus-ring`, ticket 02) fica à volta da linha do item, que é o próprio `treeitem`.
- **Foco que desaparece:** se o item com foco desaparecer (um pai fechado por `expandedIds` controlado, ou `items` novos), o foco passa para a nova paragem de Tab, em vez de ir para o `<body>`.

## Decisões tomadas fora do ticket

- **Portou-se o comportamento, não o código.** O TreeList do Astryx usa StyleX, animações e utilitários próprios (`useTreeFocus`, `LayoutChangeSnapshot`, `moveFocusLeftBehind`). Aproveitou-se o modelo de teclado do `useTreeFocus`, por isso o aviso MIT fica no `tree-view.tsx`.
- **Sem pesquisa por letras (typeahead).** O Astryx tem-na; o ticket não a pede.
- **Sem `href` nos itens.** Um link dentro de um `treeitem` seria um controlo dentro de outro. Para navegar, a app usa o `onSelect`.
- **A linha é o `treeitem`, e não o `li` que contém os filhos.** Na primeira versão, o `treeitem` era o `li` e o nome vinha do rótulo (`aria-labelledby`). O axe acusou `label-content-name-mismatch`: o texto dentro do `treeitem` incluía os filhos e o `endContent`, mas o nome não. Tentou-se depois ligar o grupo com `aria-owns`, mas o cálculo do nome acessível também inclui o texto dos elementos associados por `aria-owns`. A versão final não usa `aria-owns`.

## Verificação

- **TDD:** os 7 testes de comportamento foram escritos antes do componente e falharam porque o módulo não existia. Os 3 testes dos pontos da revisão foram escritos com as correções.
- **Comandos:**

| Comando | Resultado |
|---|---|
| `test` do DS | 1455 testes passam |
| `lint` do DS | 0 erros; os 2 avisos já existiam |
| `typecheck` do DS | passa |
| `pnpm lint:i18n:framework` | sem textos escritos no código (o componente não tem textos de interface) |

- **Browser** (Storybook construído, story `Departamentos`):
  - o `play` deixa o foco em «Tecnologias de Informação» (nível 2);
  - os níveis e as posições, por ordem, são `1/1/3 2/1/2 2/2/2 3/1/2 3/2/2 1/2/3 1/3/3`;
  - com uma tecla real, o `:focus-visible` mostra um contorno de 2 px só à volta da linha do item.

- **Axe do Storybook:** foi corrido com o Storybook construído, servido na porta 6106, e o mesmo runner dos tickets 19 e 18. Na primeira corrida, a story `Departamentos` falhou nas quatro passagens por `label-content-name-mismatch` (ver «Decisões»). Depois da correção:

| Passagem | Resultado | Stories da TreeView |
|---|---|---|
| Tema claro, 1280 px | 556 de 559 passam; as falhas são timeouts, `__test` e «The story was missing» (servidor estático) | passam |
| Tema claro, 375 px | 524 de 534 passam; as falhas são do mesmo tipo | passam |
| Tema escuro, 1280 px | 512 de 559 passam; 30 stories falham por `color-contrast`, o resto são timeouts e `__test` | passam |
| Tema escuro, 375 px | 515 de 552 passam; 28 stories falham por `color-contrast`, o resto é `__test` | passam |

As falhas de contraste no escuro são as mesmas da `refactor/ds-v3` antes da onda 4 e dos tickets 19 e 18. Nenhuma é nova.

## Revisão

Revisão (`code-review`, nível high), com 5 pontos, todos corrigidos:
- depois de um clique num item desativado, as setas deixavam de funcionar; agora o item atual é procurado na lista visível toda (testado);
- um botão em `endContent` também selecionava o item e abria-o ou fechava-o; agora os cliques em controlos dentro da linha ficam com o controlo (testado);
- quando o item com foco desaparecia, o foco ia para o `<body>`; agora vai para a nova paragem de Tab (testado);
- documentado que um `defaultSelectedId` dentro de um ramo fechado fica escondido, se os antepassados não estiverem em `defaultExpandedIds`;
- documentado que o `endContent` não deve ter controlos, porque ficam fora do alcance das setas.

Antes da revisão, duas correções minhas:
- as teclas usam o item onde o evento aconteceu, e não a paragem de Tab;
- o `id` do rótulo é codificado, porque um `id` de item com espaços partia o `aria-labelledby`.

## O que fica para depois

- **Pesquisa por letras (typeahead)**, se as árvores reais forem grandes.
- **Abrir automaticamente os antepassados do item selecionado.** Hoje a app tem de os pôr em `defaultExpandedIds` ou em `expandedIds`.
