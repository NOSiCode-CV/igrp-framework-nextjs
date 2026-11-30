# Correções da revisão do código contra os tickets e o canvas

**Data:** 30/11/2026 · **Branch:** `refactor/ds-v3-50-correcoes-revisao-codigo`, a partir da `refactor/ds-v3` (`589e76a8`) · **Origem:** a revisão de 29/11/2026, que comparou o código dos tickets 01 a 21 com os critérios e com os canvas «Fundações e componentes» e «Identidades v3»

A revisão encontrou a `refactor/ds-v3` vermelha depois do merge do `development` (`3db7dbc8`), um defeito grave, três regressões e divergências com o canvas. O coordenador corrigiu os bloqueios, os defeitos e as lacunas dos tickets. Quatro agentes, cada um com ficheiros separados, corrigiram as divergências com o canvas. Todas as correções têm um teste escrito antes, que falhou primeiro.

## Bloqueios

- **Teste de contraste do `development`:** o texto de estado no seu tint, sobre a linha selecionada, ficava abaixo de 4,5:1 (indigo claro 4,19, destrutivo escuro 4,46, indigo escuro 3,32).
  - `--indigo` passa a `oklch(0.54 …)` no claro e a `oklch(0.807 …)` no escuro.
  - O `--destructive` escuro passa de #FF9585 a #FF9787, por decisão da pessoa (30/11/2026). O `DESIGN.md` da raiz, o `spec.md` e a tabela hex do `tokens-contrast.test.ts` acompanham.
- **Formato:** o `ds-v3-p1-correcoes.test.tsx` foi formatado.
- **Stories com violações do axe:**
  - `TreeView`: com ações, o `treegrid` passa a um `<div>`, com a lista dentro em `role="none"`. O ARIA em HTML não deixa o `treegrid` num `<ul>`.
  - `BrandAndEntity`: o nome do `IGRPEntitySwitcher` vem do texto visível («NOSi Entidade») e acaba com «, Trocar de entidade» em texto só para leitores de ecrã. Deixou de ter `aria-label`.
  - `ColorContrast`: a amostra do `IGRPInputColor` é desenhada por um pseudo-elemento (`data-sample`), por isso o axe não a lê como texto da página.
  - `PageHeader`: os rótulos das stories passam de `h3` para `h2`.

## Defeitos e regressões

- **`IGRPCurrencyField` no `IGRPForm`:** sair do campo com um texto que não é montante escrevia só o erro local, e o Guardar submetia o montante antigo. Agora escreve `NaN` no formulário, o esquema falha e a submissão para. O texto fica como foi escrito, para corrigir.
- **Wizard e cabeçalho multi-passo:** o passo com erro usa `bg-destructive-solid`. O teste `destructive-fill.test.ts` falha se uma classe juntar `bg-destructive` e `text-destructive-foreground`.
- **Sidebar:** o `SidebarMenuButton` e o `SidebarMenuSubButton` deixam de pôr `aria-current="page"` a partir do `isActive`, como decidiu o registo 04: é o link que o tem. O `SidebarRail` usa o `focus-ring`.
- **Envio de ficheiros:** a barra de progresso volta a chamar-se «Progresso do envio de {nome}».
- **Tabela:** uma linha não selecionada saía com `data-state="false"`. Agora não tem o atributo.

## Lacunas dos tickets

- **09:** o `igrpFormatMessage` aceita um `locale` opcional e formata os números com o formatador do pacote. A barra de lote, o `IGRPAssignmentList`, o `IGRPFacetFilter`, o `IGRPListToolbar` e o seletor com âmbito passam-no nas contagens. Sem `locale` nada muda, para não agrupar códigos e referências.
- **10:** a falha ao guardar vai para um `role="alert"`. No modo em lote, o `::after` do rótulo cobre a linha, e um toque em qualquer ponto chega à checkbox.
- **14:** o `NativeSelect` desativado ou com `aria-disabled` fica com fundo muted e borda `--border`, sem opacidade. O nível de morada bloqueado já parece bloqueado.
- **21:** a nota de migração ganha a secção «Changes after the first note». Cobre o `--control-checked`, o TanStack Table v9, o `disabledReason` só nos campos de texto, as ligações sublinhadas, o breadcrumb «Início», os 44 px abaixo de 768 px, o que ficou obsoleto, o filtro por facetas, os tokens novos e as contagens.

## Divergências com o canvas

- **Switch:** 36×20 com botão de 14 px. Desligado tem calha muted com borda `--input`; desativado é muted, sem opacidade; o erro aparece só na borda. Tem 44 px abaixo de 768 px.
- **Botão:**
  - `sm` com 12 px de padding; `lg` com 44 px de altura, 20 px de padding e texto de 16 px.
  - O primário pressionado usa o token novo `--primary-active` (#012456 / #01306C).
  - O outline desativado fica sem borda.
  - O `IGRPButton` `loading` mantém a cor e tem `aria-busy`.
  - Prop nova `disabledReason`: o botão fica focável, com `aria-disabled` e o motivo em `aria-describedby`.
- **Campos:**
  - A data, o número e o telefone ficam sobre `--card`, e o só de leitura tem aspeto próprio. O `IGRPDateField` e o `IGRPCurrencyField` ganham `readOnly`.
  - O `IGRPCurrencyField` mostra «CVE» e ganha `max`.
  - O seletor do indicativo tem raio 6, sem sombra, e o erro aparece só na borda. Prop nova `priorityCountries`, por omissão CV, PT, US, FR, NL, SN.
- **Envio de ficheiros:**
  - Os rejeitados têm mensagens do catálogo, por exemplo «Tem 12 MB; o máximo é 5 MB.».
  - Ao arrastar, a borda é `--control-checked-border`. Desativada, a zona é muted. Com erro, a borda é destrutiva e contínua.
  - «Carregado» vai para um `role="status"`.
  - A 375 px aparece só o botão «Escolher ficheiro».
  - O formulário não submete enquanto há envios a decorrer.
- **Tabela:**
  - O ⋯ das ações por linha tem 32 px, 44 px abaixo de 768 px, e usa o `focus-ring`.
  - Na tabela virtualizada, o cabeçalho fixo soma a sua altura ao `scroll-padding-top` e fica estático abaixo de 480 px de altura.
- **`IGRPInfoTip`:** botão de 24 px, com alvo de 44 px abaixo de 768 px.
- **`IGRPTimestamp`:** a hora sai «10h42» em português. Saíram os ramos de dia, mês e ano do texto relativo, que nunca corriam.

## Decisões fora dos tickets

- **#FF9787:** decisão da pessoa. Muda um valor que o canvas fixava em #FF9585; os quadros do canvas não foram atualizados.
- **Dois modelos de contraste:** o `tokens-contrast.test.ts` mede os tints sobre `--accent` mais baixo do que o teste do `development`, que compõe como o browser. O `accent` não entrou nos `SURFACES`, e o caso ficou no `KNOWN-ISSUES.md` do pacote.
- **Só de leitura no primitivo `Input`:** o `read-only:bg-muted` também deixa cinzentos o campo do chat enquanto carrega e o `inline-edit` enquanto grava.
- **Bloqueio do envio de ficheiros:** só trava o evento `submit` do DOM. Um `formRef.current.submit()` passa (comentário `shortcut:` em `file.tsx`).
- **Padding do botão por omissão:** fica em 14 px. Os dois canvas não concordam (14 contra 16 px), e é preciso decidir.
- **`KNOWN-ISSUES.md`:** saiu a entrada da barra de lote, que já existe desde o registo 42.

## Verificação

- **Design system:**
  - `test`: 205 ficheiros e 2 212 testes passam, sem erros não tratados. O `vitest` saía com 1 por 3 rejeições que o `reportError` do jsdom 31 transformava em erros. Os testes do `alert-dialog` e do `inline-edit` passam agora a substituir o `reportError`.
  - `lint`: 0 erros. O `ColumnMeta` do `data-table/types.ts`, partido pelo Prettier, passou a ter um bloco `eslint-disable`/`eslint-enable`.
  - `typecheck`, `format:check` e `build:ds` passam.
  - 6 ficheiros que já estavam por formatar no `HEAD` foram formatados.
- **Framework:**
  - `build:framework`, `typecheck` e `lint` passam.
  - `test` passa nos 5 pacotes: next-i18n 3, next-auth 23, design-system 205, next-ui 39 e next 50 ficheiros.
  - O teste do seletor de entidade no `next-ui` passou a procurar o botão pelo `aria-haspopup`, porque o botão já não tem `aria-label`.
  - O teste do template passa (14 ficheiros).
- **`lint:i18n:framework`** passa.
- **`ci:local`:**
  - `drift`, `skills`, `i18n` e `storybook` passam: 606 stories, sem violações do axe.
  - `e2e` passou na corrida anterior às últimas correções, que só mexeram em testes e no nome do seletor de entidade.
  - `verify` falha só no `format:check` do `next-auth` (`src/_interop.ts`, `vitest.config.ts`). A causa são os fins de linha CRLF desta cópia (`core.autocrlf=true`): os ficheiros no git passam no Prettier. Os outros passos do `verify` correram à mão e passam.

## Fica para depois

- **Para decidir:** o padding do botão (14 ou 16 px), a altura e o padding do cabeçalho da tabela (38/12 ou 40/14 px) e o item ativo da navegação (barra de 2 ou 3 px, peso 500 ou 600).
- **Seletor do indicativo:** pesquisa por nome ou por indicativo, e a caixa separada do número como no quadro. Pede um combobox em vez do `<select>` nativo.
- **Envio de ficheiros:** os rejeitados como linhas da lista; o hover do quadro; o X «Cancelar envio»; o `role="alert"` na falha.
- **Botão:** o estado pressionado das variantes outline, fantasma e destrutiva.
- **Barra de lote:** fica fixa abaixo de 480 px de altura, como o quadro não quer.
- **Divergências de severidade baixa da revisão:** tooltips (atraso, largura, letra), «Tente de novo.» no switch, rótulos de 13 px, o aviso MIT nos ficheiros do ticket 18, e as props `showEuro` e `currency` do campo de escudos.
- **Canvas:** atualizar o #FF9585 para #FF9787 nos quadros.
