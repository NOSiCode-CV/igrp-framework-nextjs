# Onda 3: verificação

**Data:** 19/11/2026 · **Tickets:** 08, 09, 10, 11, 12, 13, 14 e 20

A pessoa pediu a onda 3 numa só sessão, um ticket a seguir ao outro, por esta ordem: 08, 09, 12, 13, 20, 11, 14 e 10. Os tickets ficaram na árvore de trabalho da `refactor/ds-v3`, sem commit e sem branches próprias, até a pessoa decidir como os quer integrar. Cada ticket seguiu o mesmo processo: primeiro um teste a falhar, depois o código, depois a story e o changeset `patch`.

## Comandos

| Comando | Resultado |
|---|---|
| `pnpm --filter @igrp/igrp-framework-react-design-system test` | 1441 testes em 120 ficheiros, todos passam (antes da onda havia 1347) |
| `… lint` | 0 erros e os 2 avisos antigos (`react-hooks/incompatible-library`) |
| `… typecheck` | passa |
| `pnpm lint:i18n:framework` | sem textos escritos no código |
| `pnpm build:framework` e `build-storybook` | passam |

**Teste lento:** numa das corridas completas, com a máquina carregada, o `build-pipeline.test.ts` › «emits the production JSX runtime even with NODE_ENV unset» passou dos 5 s. Corrido à parte, passa. Os registos do 06 e do 07 já falam deste caso.

## Axe do Storybook

Usou-se a configuração temporária do handoff (`.storybook-axe`, copiada para o pacote só durante a verificação e depois apagada), com o Storybook construído a ser servido na porta 6006.

| Passagem | Resultado |
|---|---|
| Tema claro, largura por omissão | 554 de 554 passam |
| Tema claro, 375 px | 554 de 554 passam |
| Tema escuro, largura por omissão | 554 de 554 passam |
| Tema escuro, 375 px | 554 de 554 passam |

São 26 stories novas sobre as 528 da onda 2. Nas stories com `play`, o axe corre no estado a que o `play` chega, por exemplo o erro ao sair do campo, o resumo de erros, o envio que falhou ou a lista com alterações por guardar.

As primeiras corridas falharam, e as falhas foram corrigidas antes desta tabela:

| Falha | Causa | Correção (ticket) |
|---|---|---|
| `SelectErrorA11y` e `DatePickerErrorA11y` deixaram de se desenhar | Um `setError` sem `type` fazia o resumo de erros descer pela mensagem letra a letra | 08 |
| `label-content-name-mismatch` na zona de envio | O nome não tinha o texto dos tipos e do tamanho, e o axe junta os dois parágrafos sem espaço | 20 |
| `nested-interactive` na zona de envio | O `<input type="file">` escondido estava dentro do `role="button"` (já era assim antes). Passou para fora da zona. | 20 |
| `color-contrast` (3,19:1) no indicativo do telefone só de leitura | O `select` desativado deixava o grupo a 50 % | 13 |

## Revisão

Feita com a skill `ponytail-review` sobre a onda inteira. Os pontos corrigidos estão no registo de cada ticket (08, 09, 12 e 20).

## Não verificado

- O comportamento num browser real com leitor de ecrã (NVDA ou VoiceOver).
- O preenchimento automático e o colar do sistema no telemóvel.
- O template `demo-v1`.
