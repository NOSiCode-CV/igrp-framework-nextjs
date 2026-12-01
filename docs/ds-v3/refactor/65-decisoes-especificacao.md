# Decisões sobre os conflitos da auditoria «Especificação»

**Data:** 01/12/2026 · **Branch:** `refactor/ds-v3-65-decisoes-especificacao`, a partir da `refactor/ds-v3` (`dcceaffa`), com as mudanças 62, 63 e 64 aplicadas por cima · **Origem:** a auditoria dos 20 boards da página «Especificação» do canvas encontrou 97 divergências. 16 eram conflitos entre um board e o `DESIGN.md`; a 01/12/2026 decidiu-se seguir a recomendação de cada um.

## Decisões

| #   | Tema                     | Decisão                                                            | Onde ficou                                            |
| --- | ------------------------ | ------------------------------------------------------------------ | ----------------------------------------------------- |
| 1   | Sublinhado das ligações  | 45 %, peso 400, como o código                                      | boards Botão, Acento por entidade, Tooltip e Alerta   |
| 2   | Tons de estado           | Pendente = aviso, Expirado = erro (board «Badge e tag»)            | código e board «Estado da entidade»                   |
| 3   | Tint do badge            | 10 % em todo o lado                                                | código, `DESIGN.md` e boards                          |
| 4   | Tamanho do switch        | 36×20, polegar de 14 px                                            | board «Controlos»                                     |
| 5   | Item realçado no claro   | Névoa com texto Basalto; só a barra segue o acento                 | `DESIGN.md` e boards Acento por entidade e Item ativo |
| 6   | Raio do popover          | 10 px (`--radius-inner`)                                           | board «Forma, ícones e grelha»                        |
| 7   | Peso do título da página | 700                                                                | `DESIGN.md`                                           |
| 8   | Tooltip no escuro        | Basalto nos dois temas                                             | código e board «Tooltip»                              |
| 9   | X do banner              | 32 px                                                              | board «Alvos» (o código já tinha 32)                  |
| 10  | Movimento reduzido       | Fica a opacidade                                                   | código (mudança 63)                                   |
| 11  | Elevação no escuro       | Card e popover #0C2240, com anel branco de 8 % (12 % nos overlays) | board «Movimento»                                     |
| 12  | CVE no campo de escudos  | Sufixo, como no board «Escudos e datas»                            | board «Foco nos controlos compostos»                  |
| 13  | Botões − e + nos números | Não existem                                                        | board «Alvos»                                         |
| 14  | Banner de manutenção     | Sem `role="status"` (R16)                                          | board «Alerta e banner»                               |
| 15  | Acento da entidade       | O CSS de marca do next-ui, com validação (mudança 64)              | código                                                |
| 16  | API nos exemplos         | A API real do `IGRPButton`                                         | board «Botão»                                         |

O canvas ficou na versão 47 («Decisões de 01/12/2026»).

## Mudança no código

- `IGRPStatusBadge`: `pending` passa a aviso e `expired` a erro.
- Badges suaves com tint de 10 % (`lib/colors.ts`).
- `--tooltip` e `--tooltip-foreground` iguais nos dois temas: #0F2236 e #EEF3F8.
- `Button` com erro: anel `--focus-ring-destructive` (o token da mudança 62).
- Restos das mudanças 62 a 64 que ficaram de fora por pertencerem a outro ficheiro: `z-(--z-sticky)` no cabeçalho de página, no rodapé de página, na barra de alterações e no cabeçalho da tabela; `--shadow-raised` no rodapé de página; `--shadow-overlay` no banner de cookies; tokens de duração no banner; `--shadow-raised` no separador ativo das tabs.
- O teste de guarda da mudança 63 deixa de excluir ficheiros: nenhuma classe solta de camada, duração ou sombra fica no código dos componentes.
- A barra lateral recolhida centra o botão de 32 px no trilho de 64 px.

## Verificação

Com as mudanças 62, 63, 64 e 65 juntas:

| Verificação                                                                        | Resultado                             |
| ---------------------------------------------------------------------------------- | ------------------------------------- |
| `test` do design system                                                            | 2 393 testes passam, em 218 ficheiros |
| `test` do next-ui                                                                  | 414 testes passam (3 ignorados)       |
| `typecheck`, `format:check` (os dois pacotes)                                      | passam                                |
| `lint`                                                                             | 0 erros (os 4 avisos de antes)        |
| `lint:i18n:framework`                                                              | sem texto fixo                        |
| `test-storybook` com axe: alerta, botão, banner, menu, densidade, tabs e cabeçalho | 48 de 48                              |

- `decisoes-65.test.tsx` (novo) falhou nos 5 casos antes da mudança.
- Visto no Storybook: os banners de ambiente e de manutenção, o item realçado do menu, o tooltip no escuro, o alerta `tint` nos dois temas e o botão desativado.
- História nova `Components/Alert/Tint`; o controlo `variant` passa a incluir `tint`.
- Não verificado: leitor de ecrã real, ecrã tátil real e as apps que usam o DS.

## Fica para depois

- Mudança 62: o combobox, a seleção múltipla, as etiquetas, a cor, os ficheiros, as datas e o número em modo formulário ainda mostram a ajuda quando estão desativados; a ajuda do `IGRPInputColor` e das datas múltiplas e de intervalo ainda tem o seu próprio tamanho.
- Mudança 64: a validação do acento existe (`igrpCheckEntityAccent`), mas o `igrpParseBranding` e o catálogo do editor ainda aceitam qualquer token. Mudar isso apaga tokens já gravados e muda o contrato do editor do Application Center.
- Mudança 64: com o tooltip do motivo aberto, o leitor de ecrã lê o motivo duas vezes.
- O skill do plugin e as stories do Storybook não acompanham ainda estas mudanças.
