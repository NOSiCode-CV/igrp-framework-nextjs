---
"@igrp/igrp-framework-react-design-system": patch
---

Correções de acessibilidade em primitivos e componentes que já existem (DS v3 P1, ticket 01).

- **Desativado sem opacidade.** `Button`, `Input`, `Textarea`, `Checkbox`, `TabsTrigger` e o `IGRPInputNumber` desativados deixam o `opacity-50`: passam a fundo `--muted` e texto `--muted-foreground`. No `Button` `ghost` e `link`, que não têm fundo, só o texto muda. O passo desativado do `Stepper` fica com texto `--muted-foreground`. Os botões de deslocamento do `IGRPTabs` (`aria-disabled`) também. O cursor não mudou. Um campo desativado com `disabledReason` (que fica `aria-disabled`) mantém o fundo `--muted` também no escuro.
- **Campo inválido.** Sai o halo translúcido (`ring-destructive/20`, `ring-ring-invalid`). A borda é `--destructive` e o anel de foco de um campo inválido passa a vermelho de erro.
- **`IGRPTabs`.** O traço do separador ativo (`variant="underline"`) usa `--active-bar` em vez de `--primary`. No escuro, o Atlântico sobre o card tinha 1,56:1.
- **`IGRPBanner`.** O X tem uma caixa de 32 px (44 px em ecrãs de toque) e já não usa opacidade.
- **`IGRPInputNumber`.** As setas saem da ordem de Tab. Continuam a funcionar com o rato, e as setas do teclado fazem o mesmo dentro do campo.
- **`IGRPStepperProcess`.** O texto passa de 10 px a `text-xs` e o visto deixa o `opacity-70`. O título de um passo concluído aparece também com o foco.
- **`IGRPRadarChart`** declara o `accessibilityLayer`, como os outros gráficos.
- **`IGRPHeadline`** ganha a prop `as` (`h1` a `h6`): o nível do título. O `variant` passa a ser só o tamanho; sem `as`, a tag continua a ser a do `variant`.

Migração:

- **O título do `IGRPPageHeader` passa a ser um `h1`**, com o tamanho de antes. Uma página que já tenha o seu próprio `h1` fica com dois: passe `level="h2"` (ou outro nível) ao `IGRPPageHeader`.
- **Os controlos desativados já não ficam translúcidos.** Ficam com fundo cinzento-azulado e texto `--muted-foreground`. Se uma app imitava o desativado com `opacity-50` à volta de um destes componentes, retire-o; se tinha classes próprias para o desativado, confirme que continuam a ganhar (a `Checkbox` usa `!`).
