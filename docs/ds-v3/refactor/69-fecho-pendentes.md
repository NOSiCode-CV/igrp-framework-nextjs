# Fecho dos pontos em aberto

**Data:** 02/12/2026 · **Branch:** `refactor/ds-v3-69-fecho-pendentes`, a partir da `refactor/ds-v3` (`e947a926`), com as mudanças 66, 67 e 68 aplicadas por cima · **Origem:** a lista do que faltava no DS, pedida a 02/12/2026, e o que as mudanças 66 a 68 deixaram em aberto.

## Decisões

- **Títulos de card a 15 px e peso 700.** Os títulos de card, de secção de formulário e de card de gráfico ficam como estão no código e no canvas «Identidades v3». O `DESIGN.md` passou a ter um estilo «Card title» (700, 15px, 1.3); o «Title» (600, 18px) fica para os títulos de diálogo.
- **NIF e CNI.** Pesquisa nas fontes oficiais:
  - CNI: o número tem 13 caracteres, `aaaammdd` + a letra do sexo `M`/`F` + 3 algarismos + 1 dígito de controlo (Decreto-Lei n.º 19/2014, art. 15.º, B.O. I Série n.º 19, 17/03/2014). O algoritmo do dígito de controlo não é público.
  - NIF: 9 algarismos (Manual Técnico da Fatura Eletrónica, DNRE). Nenhuma fonte oficial define um dígito de controlo.
  - Os campos verificam só os caracteres e o comprimento; nenhum calcula o dígito de controlo.

## Mudança

- `IGRPIdentifierField`, CNI: guarda a letra `M`/`F` em maiúscula e recusa outras letras. Antes tirava todas as letras, e nenhum CNI real chegava aos 13 caracteres.
- `IGRPBanner` de manutenção: sem `role="status"` (decisão 14 do registo 65, regra R16).
- `IGRPForm disabled`: a ajuda e o erro de cada campo desaparecem, como num campo desativado (`IGRPFormFieldMessage` lê o `disabled` do formulário).
- Skill do plugin: `IGRPFormField` com `disabled` e `labelClassName`, o erro do switch em `role="status"`, o `showEuro` do `IGRPCurrencyField`, a regra do CNI, os tokens de marca que não passam a validação, e o atraso de 300 ms no provider do next-ui, na barra lateral e no `IGRPInfoTip`.

## Pontos dados por fechados

- **Limite de 2 linhas nas células (registo 64):** o texto simples quebra sem limite e só a célula com tooltip corta a 2 linhas, como pede o quadro «Densidade» (reticências só numa célula com elemento focável).
- **Nomes de props dos exemplos (registo 64):** fica a API do código; os exemplos do canvas passaram a usá-la (decisão 16 do registo 65).
- **Tokens de marca fora do acento (registo 67):** ficam gravados e sem efeito. Nada é apagado.
- **Triggers de menu sem motivo (registo 67):** mantêm o `disabled` nativo, que já impede a abertura.

## Verificação

Com as mudanças 66, 67, 68 e 69 juntas:

| Verificação                                                             | Resultado                                                                        |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `pnpm ci:local`: drift, skills, i18n, e2e (Edge)                        | passam                                                                           |
| `pnpm ci:local`: storybook (`test-storybook` com axe, todas as stories) | 649 de 649                                                                       |
| `test` do design system                                                 | 2 465 testes passam, em 221 ficheiros                                            |
| `test` do next-ui / do next                                             | 422 / 451 testes passam                                                          |
| `test` do next-auth                                                     | 522 passam; sob a carga do Storybook, 2 testes passaram os 5 s e passam sozinhos |
| `typecheck`, `format:check` (DS e next-ui)                              | passam                                                                           |
| `lint`                                                                  | 0 erros (os 4 avisos de antes)                                                   |
| `lint:i18n:framework`                                                   | sem texto fixo                                                                   |

- `fecho-69.test.tsx` (novo): o teste do formulário desativado falhou sem a mudança.
- O `ci:local` encontrou 2 testes que ainda esperavam o comportamento antigo: a story `Components/Switch/SaveFailed` (erro em `alert`) e o teste do banner de manutenção da mudança 64 (`role="status"`). Os dois foram atualizados.
- Visto no browser: o traço do cabeçalho fica por baixo do título com o botão de voltar; o botão desativado com motivo fica focável, com `aria-disabled`, e o motivo é lido uma só vez, a 1280 e a 375 px.
- O canvas ficou na versão 49 («Fecho de 02/12/2026»): «Iniciar sessão» estável, a regra do CNI no quadro «Identificadores», e os títulos de card a 15 px e peso 700 nos quadros «Identificadores», «Gráficos», «Tarefas», «Formulário» e «Erros».

## Fica para depois

Nada.
