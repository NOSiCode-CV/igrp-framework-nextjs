# Acertos depois da revisão do canvas

**Data:** 23/11/2026 · **Branch:** `refactor/ds-v3-36-acertos-canvas`, a partir da `refactor/ds-v3` (`e9a7e9e2`)

## O que mudou

| Ponto | Antes | Agora |
|---|---|---|
| Clique na linha da tabela | não existia; a linha não recebia foco | `IGRPDataTable` aceita `onRowClick(row)`. A linha recebe foco (anel desenhado por dentro da linha), e o clique ou Enter/Espaço na linha chama-o. Cliques em ligações, botões, checkboxes e menus dentro da linha continuam a ser deles. |
| Editor de texto (`IGRPRichTextEditor`) | raio 10, `bg-background`, sombra; desativado a 50 % | o mesmo campo dos outros: raio 6, borda `--input`, `bg-card`, sem sombra; com erro, anel de foco vermelho; desativado em muted |
| Ligações no texto rico | `underline` do Tailwind, afastado 4 px, na cor toda | utilitário `link-underline` (1 px, afastado 3 px, a 45 %), peso 400 |
| `IGRPChat` | componente do design system | `@deprecated` no componente e nos tipos, no `COMPONENTS.md`, na skill e na story. Sai numa versão seguinte. |
| `DESIGN.md` da raiz | «Ligações no escuro: Névoa sublinhada» | ligações sublinhadas nos dois temas, com as medidas do canvas (commit na raiz do workspace) |

## Decisões

- Sem setas entre linhas: o Tab passa de linha em linha e o Enter abre. Setas exigiriam o padrão de grelha (`role="grid"`), que muda toda a tabela.
- O `IGRPServerDataTable` ainda não passa o `onRowClick`.

## Verificação

| Comando | Resultado |
|---|---|
| `test` do design system | 1655 testes passam; os 4 novos (clique na linha, editor, ligações do texto rico) falharam antes da mudança |
| `lint`, `typecheck` | 0 erros |
| `lint:i18n:framework` | sem textos fixos |
| `ci:local` | ver [37-ci-local.md](37-ci-local.md) |
