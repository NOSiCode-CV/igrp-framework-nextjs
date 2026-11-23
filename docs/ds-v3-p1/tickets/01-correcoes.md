# 01: Correções do que o canvas dá como «Estável»

**What to build:** Os defeitos que a auditoria de 23/11/2026 encontrou em componentes que já existem: acessibilidade e contraste que falham WCAG, e comportamento errado. Nenhum componente novo. Primeiro bloco do P1a.

**Blocked by:** None

**Status:** done

**Spec:** ../spec.md · **Branch:** `refactor/ds-v3-25-correcoes`, a partir da `refactor/ds-v3` (`eed33662`)

Cada critério tem um teste que falha antes da correção (Vitest + Testing Library, pela API pública), salvo quando a nota diz outra coisa. Mudanças que as apps veem levam aviso em desenvolvimento quando há forma de o dar e uma linha na nota de migração do changeset.

## A. Acessibilidade e contraste

- [x] A1. O `id` explícito ganha ao `name` em todos os componentes que hoje fazem `name ?? id ?? _id` (o `name` continua como recurso quando não há `id`). Nota de migração.
- [x] A2. A paginação da tabela não repete o `id` do seletor de linhas quando há duas tabelas.
- [x] A3. O separador ativo do `IGRPTabs` tem pelo menos 3:1 nos dois temas (indicador em `--active-bar`).
- [x] A4. O `aria-label` e o `aria-labelledby` passados ao `IGRPSelect` chegam ao trigger; sem nome, aviso em desenvolvimento.
- [x] A5. MultiSelect e filtro por facetas: opção com `aria-checked` e ✓, sem checkbox dentro da opção. Sem `aria-multiselectable`, ao contrário do canvas: o cmdk 1.1.1 põe `aria-selected` na opção ativa e não o deixa sobrepor, e com `aria-multiselectable` isso seria lido como «escolhida».
- [x] A6. Botão, campos, checkbox, combobox, separadores e stepper desativados sem `opacity-50`: fundo `--muted` e texto `--muted-foreground`.
- [x] A7. X dos chips com 24 px; X do banner com caixa de 32 px; setas do campo numérico fora da ordem de Tab.
- [x] A8. Stepper: texto no mínimo `text-xs`, sem `opacity-70`; o título de um passo concluído também aparece com o foco.
- [x] A9. Área de texto: contador anunciado só a 80 % e no limite; 16 px abaixo de 768 px.
- [x] A10. A pesquisa tem sempre nome no botão de submeter (do catálogo, se a app não o der).
- [x] A11. O resultado do `IGRPIdentifierField` está ligado ao campo por `aria-describedby`.
- [x] A12. Campo inválido sem o halo translúcido; o anel muda para a cor de erro.

## B. Comportamento errado

- [x] B1. `FormList`: `removeBehavior="confirm"` abre um diálogo de alerta antes de `onItemRemove`, com os `removeDialog*Label` que já existem; o foco volta para a lista e a remoção é anunciada.
- [x] B2. `IGRPForm`: não mostra o `err.message`; ignora um segundo envio enquanto o primeiro corre; o erro global tem `role="alert"`, `tabIndex=-1` e recebe o foco.
- [x] B3. Toaster: o erro por omissão do `toast.promise` não mostra o `err.message`; erros e toasts com ação não fecham sozinhos; sucesso sem «!»; a chave `toast.title` fica deprecada e deixa de ser usada como título por omissão. Os valores por omissão passam do provider do next-ui para o `IGRPToaster`. Nota de migração.
- [x] B4. `IGRPAlertDialog`: sem «Continuar» por omissão (a ação usa o rótulo da app ou «Confirmar»); quando o pedido falha, o erro aparece dentro do diálogo.
- [x] B5. Breadcrumb: um segmento que parece código (maiúsculas, `_`, dígitos) não é humanizado.
- [x] B6. `IGRPAddressField`: passar a «Fora de Cabo Verde» e voltar mantém os dados de Cabo Verde.
- [x] B7. `IGRPDatePickerMultiple` e `IGRPDatePickerRange`: `disabled` booleano desativa o campo; os dias bloqueados passam a `disabledDays`; um matcher em `disabled` continua a funcionar, com aviso em desenvolvimento.
- [x] B8. Campo de data e hora: placeholder e ajuda do catálogo (`dateTime.placeholder`), sem «dd-MM-yyyy» nem «Digite». O formato do valor não muda (decisão do refactor/12 do v3).
- [x] B9. `IGRPPageHeader`: o título é um `h1` por omissão, sem mudar o tamanho; o nível e o tamanho passam a ser independentes. Nota de migração (apps com o seu próprio `h1`).
- [x] B10. O gráfico de radar tem `accessibilityLayer`.
- [x] B11. Identificar e estabilizar o teste intermitente do design system (1 falha em 1504 a 23/11/2026). Causa provável, não reproduzida: o primeiro teste do `build-pipeline` que corre o Babel com o React Compiler tinha o timeout de 5 s; passa a 120 s, como os vizinhos.

## Fora deste ticket

- Cores de estado sobre `--accent` (decisão em aberto, `KNOWN-ISSUES.md`), e por isso também o tint de 10 % dos badges.
- Valores do canvas que não são defeitos (sombras, raios, hover do primário, tooltip, nomes «Navegação principal» e «Caminho»): vão com os tokens do P1.

## Verificação

`test`, `lint` e `typecheck` do design system e do next-ui; `pnpm lint:i18n:framework`; axe do Storybook nos componentes tocados, nos dois temas e a 375 px.
