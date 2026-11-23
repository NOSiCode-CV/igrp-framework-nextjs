# Controlos como no canvas (área 1 da revisão)

**Data:** 23/11/2026 · **Branch:** `refactor/ds-v3-31-controlos-canvas`, a partir da `refactor/ds-v3` (`c5596481`) · **Origem:** área 1 de [30-revisao-canvas-identidades.md](30-revisao-canvas-identidades.md)

## O que mudou

| Componente | Antes | Agora (canvas) |
|---|---|---|
| `Button`, todos os tamanhos | raio 8 | raio 6 (`rounded-control`) |
| `Button`, tamanho por omissão | padding 10 (8 do lado do ícone), espaço 6 | padding 14, espaço 8 |
| `Button` `outline` | `bg-background` e `border-border` no claro; `bg-input/30` no escuro; sombra | `bg-card`, `border-input`, sem sombra, nos dois temas |
| `Input`, `InputGroup`, `Textarea`, `SelectTrigger`, `NativeSelect`, `InputOTP` | raio 8, fundo transparente (escuro `input/30`), sombra | raio 6, `bg-card`, sem sombra |
| `SelectTrigger`, `NativeSelect`, `Textarea` | padding 10 | padding 12 |
| `InputGroup` com ícone à esquerda | ícone a 8, 6 até ao texto | ícone a 12, 8 até ao texto |
| Erro em `InputGroup`, `SelectTrigger`, `NativeSelect`, `InputOTP`, `RadioGroupItem` | borda e halo de 3 px | só a borda, como o `Input` |
| `Checkbox`, `RadioGroupItem` por marcar | transparente (escuro `input/30`) | `bg-card` |
| Visto e traço da checkbox | traço 2 | traço 3 |
| Foco no `IGRPLink` e no `Button` `link` | raio 0 / 8 | raio 3 |
| `IGRPInputText`, `IGRPInputTextarea`, `IGRPInputTime` | `bg-background` por cima do campo | o fundo do campo (card) |
| Ícone do `IGRPInputText` | fg | muted-fg |
| `IGRPCheckbox`, `IGRPSwitch` | classe `bg-backsground` (erro de escrita, sem efeito) | removida |

## Decisões fora da revisão

- O `outline` é o botão secundário do canvas («sec»). O `secondary` (fundo muted) não aparece no canvas e não mudou.
- Num diálogo, o canvas desenha o secundário com fundo transparente. O `--popover` é igual ao `--card`, por isso o `bg-card` fica igual à vista e não há classe nova.
- O `Input` mantém `text-base md:text-sm`: abaixo de 768 px o texto tem 16 px para o iOS não ampliar a página ao focar. O `IGRPInputText` já fixa 14 px.
- Os `dark:` que saíram são do shadcn; o `drift:shadcn` compara só o upstream e continua a passar.
- **Decidido a 23/11/2026:** num campo com erro, o anel de foco é vermelho (`aria-invalid:outline-destructive`, ticket 01 A12). Fica assim, apesar de o quadro «Anel de foco» desenhar o campo com erro com o anel na cor do foco.

## Verificação

| Comando | Resultado |
|---|---|
| `test` do design system | 1626 testes passam; os 8 testes novos (`canvas-identidades-controlos.test.tsx`) falharam antes da mudança |
| `lint`, `typecheck` | 0 erros, os 2 avisos de sempre |
| `lint:i18n:framework` | sem textos fixos |
| `drift:shadcn` | 54 sem mudanças no upstream |

Não corri o Storybook.

## Para depois

- A linha da tabela com foco passa para a área 3 (tabela).
