---
"@igrp/igrp-framework-react-design-system": patch
---

Seleção e pesquisa mais acessíveis.

- `IGRPSelect`: o `aria-label` e o `aria-labelledby` passam a ir para o trigger. Antes ficavam no Root, que não desenha nenhum elemento, e o leitor de ecrã não lia nome nenhum. Sem rótulo visível, sem `aria-label` e sem `aria-labelledby`, aparece um aviso na consola em desenvolvimento.
- `IGRPMultiSelect` e `IGRPDataTableFilterFaceted`: cada opção diz se está escolhida (`aria-checked`). A checkbox dentro da opção sai e dá lugar a um ✓. O `aria-selected` continua a marcar a opção ativa, porque o cmdk o impõe; por isso a lista não declara `aria-multiselectable`, onde o `aria-selected` quereria dizer «escolhida». A contagem do filtro por facetas não muda.
- `IGRPCombobox` desativado: fundo e texto `muted`, em vez de `opacity-50`.
- O X dos chips do `IGRPMultiSelect` e do `IGRPCombobox` tem agora 24 px de alvo, com o mesmo ícone.
- `IGRPInputSearch`: o botão de submeter tem sempre nome. Sem `submitButtonLabel`, o nome vem do catálogo (`inputSearch.submit`, «Pesquisar»).

**Migração:** testes das apps que procuravam a checkbox dentro de uma opção do `IGRPMultiSelect` ou do filtro por facetas (`getByRole("checkbox")`) têm de procurar a opção e ler o `aria-checked`, por exemplo `expect(getByRole("option", { name: "Praia" })).toHaveAttribute("aria-checked", "true")`. Testes que procuravam o botão de submeter da pesquisa sem nome passam a encontrá-lo por «Pesquisar».
