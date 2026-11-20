# 20: Envio de ficheiros v3

**Data:** 19/11/2026 · **Ticket:** [20-envio-ficheiros-v3.md](../tickets/20-envio-ficheiros-v3.md) · **Estado:** feito na árvore de trabalho da `refactor/ds-v3`, sem commit; a miniatura do PDF ficou para depois, por decisão da pessoa

## O que se fez

O `IGRPInputFile` com `variant="dropzone"` mudou em quatro pontos:
- a zona dá três sinais enquanto se arrasta um ficheiro;
- cada ficheiro mostra uma miniatura, o tipo e o tamanho;
- com a nova prop `upload`, cada ficheiro é enviado e mostra o progresso com o tempo que falta;
- um envio que falhou repete-se a partir da sua linha, e com `resumable` retoma de onde parou.

## O que mudou

### Ficheiros

| Ficheiro | Alteração |
|---|---|
| `components/horizon/input/file.tsx` | `upload`, `resumable`, tipo `IGRPFileUpload`; campos novos no `FileWithProgress` (`loaded`, `remaining`, `preview`); linha do ficheiro em `ul`/`li`; zona ao arrastar com `border-solid border-primary bg-accent` |
| `components/primitives/progress.tsx` | Passa o `value` ao `Root` do Radix (marcado `IGRP CUSTOM (DS v3)`) |
| `i18n/strings*.ts` | Grupo `fileUpload` (11 chaves); `inputFile.dragActive` passa a «Largue para enviar» |
| `index.ts` | Exporta o tipo `IGRPFileUpload` |
| `components/horizon/__tests__/file-upload-v3.test.tsx` | 7 testes |
| `design-system-storybook/src/stories/input/file-upload-v3.stories.tsx` | `Repouso`, `EnvioComFalha`, `EnvioPorPartes` |
| `KNOWN-ISSUES.md` | A miniatura do PDF |
| `.changeset/ds-v3-envio-ficheiros.md` | `patch` |

### API e comportamento

- **`upload(file, { onProgress, signal, offset })`**: o envio de cada ficheiro começa logo que é escolhido. O progresso diz «64 % · faltam 12 s» e passa para o `aria-valuetext` da barra. O tempo que falta calcula-se pela velocidade desde o início deste envio. Acima de 60 s, diz-se em minutos.
- **Falha:** a linha diz «O envio falhou. Tente novamente.», com o botão «Tentar novamente» (nome acessível «Tentar novamente {ficheiro}»). A mensagem do serviço nunca aparece (R15). Os outros ficheiros continuam.
- **`resumable`:** o botão passa a «Retomar», e o `upload` volta a ser chamado com `offset` igual aos bytes já enviados.
- **Remover um ficheiro** a meio do envio aborta o `signal` e liberta a miniatura. Desmontar o componente aborta todos os envios.
- **Miniatura:** as imagens mostram-se num `img` com `alt=""` (o nome do ficheiro está ao lado). Os outros ficheiros mostram um ícone de documento.
- **Sem `upload`**, a lista mostra o nome, o tipo e o tamanho, sem barra. Antes mostrava uma barra parada a 0 %.

## Decisões tomadas fora do ticket

- **Miniatura do PDF:** exige o `pdfjs-dist`, com cerca de 1 MB. A pessoa escolheu o ícone por agora, e ficou registado no `KNOWN-ISSUES.md`.
- **Correção no `Progress`:** o primitivo não passava o `value` ao Radix, por isso a barra era sempre lida como indeterminada (sem `aria-valuenow`). Ficou anotada nos desvios do `COMPONENTS.md`.
- **O `upload` é uma função da app**, como o `lookup` do ticket 11. O design system não conhece nenhum serviço.

## Verificação

Ver [onda-3-verificacao.md](onda-3-verificacao.md). O teste foi escrito antes do código.

## Revisão

Feita com a skill `ponytail-review`, e depois com o axe do Storybook:
- **Corrigido:** limpar o formulário (`reset`) tirava os ficheiros da lista, mas os envios continuavam. Agora são cancelados e as miniaturas libertadas. Há um teste novo para este caso.
- **Corrigido:** «Tentar novamente» mostrava a percentagem em que o envio falhado tinha parado. Agora começa nos 0 %.
- **Corrigido (axe, `label-content-name-mismatch`):** o nome da zona não tinha o texto dos tipos e do tamanho, que se vê dentro dela. A linha da ajuda passou a fazer parte do nome.
- **Corrigido (axe, `nested-interactive`, já existia antes):** o `<input type="file">` escondido estava dentro do `role="button"`. Passou para fora da zona, com `display: none`. Clicar na zona continua a abrir a janela de ficheiros.

## O que fica para depois

- **Miniatura da primeira página do PDF** (no `KNOWN-ISSUES.md`).
- **O `variant="default"`** (o input nativo) não mudou.
- **Ticket 21:** o texto ao arrastar mudou. As apps com envio por ficheiro podem passar a função `upload` em vez de enviar no submit.
