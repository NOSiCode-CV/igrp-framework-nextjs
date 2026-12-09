# CI: repetir o download do pnpm

**Data:** 30/11/2026 · **Branch:** `refactor/ds-v3-54-ci-corepack`, a partir da `refactor/ds-v3` (`b617123f`) · **Origem:** o `verify_framework` do pipeline #47897 falhou em 10 s, antes de instalar as dependências.

## Causa

No início de cada job, o corepack descarrega o pnpm 12.23.0 de `registry.npmjs.org`. Tenta uma só vez. O runner às vezes não chega ao npmjs (`ETIMEDOUT` para `104.16.x.x:443`, `ENETUNREACH` em IPv6), e o job morre. Nos pipelines #47897 e #47081, o `verify_framework` falhou assim. Os outros jobs do mesmo pipeline fizeram o mesmo download e passaram: a falha é intermitente.

## Mudança

Em `.gitlab-ci.yml`, depois do `corepack enable`, um passo novo corre `corepack install` até 3 vezes, com 15 s entre tentativas. Sem argumentos, `corepack install` instala a versão do `packageManager`. O passo está escrito uma vez, como âncora YAML (`&corepack_install`), e é usado nos 5 jobs com Node: `check_template_drift`, `check_i18n`, `verify_framework`, `test_e2e` e `test_storybook`.

## O que se descartou

- **Proxy `npm-group` do Sonatype:** serve o pnpm 12.23.0 e o âmbito `@igrp` sem autenticação, mas o corepack falha ao descarregar o binário do pnpm 12 através dele («Cannot read properties of undefined (reading 'integrity')»). Pelo npmjs, o mesmo comando funciona.
- **Cache do pnpm no GitLab:** os jobs correm em pods do Kubernetes. Sem uma cache partilhada no runner (S3 ou MinIO), a cache não passa de um job para o seguinte.

## Verificação

- O YAML é válido, e os 5 jobs resolvem a âncora.
- O ciclo, corrido com um `corepack` falso: termina com 0 à 3.ª tentativa, e com 1 quando as 3 falham.
- `corepack install` no repositório põe o pnpm@12.23.0 na cache do corepack.
- Não verificado: o comportamento no runner do GitLab. Só se vê no próximo pipeline.

## Fica para a infraestrutura

A repetição só esconde o sintoma. A causa real é a rede do runner do GitLab. Nota para a equipa de infraestrutura:

- **Problema:** os jobs do projeto `igrp-framework-nextjs` falham de vez em quando ao descarregar o pnpm de `registry.npmjs.org`. O erro é `connect ETIMEDOUT 104.16.x.34:443` em IPv4 e `ENETUNREACH 2606:4700::6810:x22:443` em IPv6. Exemplos: o job `verify_framework` dos pipelines #47897 e #47081. Os outros jobs dos mesmos pipelines chegaram ao npmjs sem problemas.
- **Pedido 1:** garantir que os runners chegam sempre a `registry.npmjs.org` na porta 443.
- **Pedido 2, em alternativa:** o proxy `https://sonatype.nosi.cv/repository/npm-group` serve os metadados e os tarballs do pnpm, mas o corepack falha a descarregar o binário do pnpm 12 através dele, com «Cannot read properties of undefined (reading integrity)». Pelo npmjs, o mesmo comando funciona. Para reproduzir: `COREPACK_NPM_REGISTRY=https://sonatype.nosi.cv/repository/npm-group corepack pnpm@12.23.0 --version`. Com este proxy a funcionar, o CI deixa de depender da internet.

## Formato no `verify_framework` (pipeline #47907)

Depois da correção da story, o pipeline #47907 passou o `test_storybook`. O `verify_framework` falhou noutro ponto: o `format:check` do next-ui, em `canvas-identidades-estrutura.test.tsx`, mudado no registo 51. O `next` tinha mais 2 ficheiros por formatar desde o merge do `development` (`3db7dbc8`): `src/app-error.ts` e `src/__tests__/app-error.test.ts`. Os 3 foram formatados na branch `refactor/ds-v3-55-formato-next-ui`, e os seus testes passam (13 e 4).

Localmente, estes 3 ficheiros não apareceram: o `verify` do `ci:local` parava antes, no `format:check` do next-auth. Esse só falha nesta cópia, pelos fins de linha CRLF; no git, os ficheiros passam no Prettier.
