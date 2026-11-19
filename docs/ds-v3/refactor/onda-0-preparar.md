# Onda 0: preparar

**Data:** 19/11/2026 · **Branch:** `refactor/ds-v3` · **Commit:** `2d0e20bf`

## O que se fez

- Criei a branch de integração `refactor/ds-v3` a partir do `development` (`dca6c690`) e enviei-a para o `origin`.
- Corri `pnpm install:deps` e `pnpm build:framework` uma vez, para confirmar que o ponto de partida passa.
- Marquei a onda 0 como feita na tabela de estado do plano.

## O que mudou

Só a tabela de estado do `plano.md`. O código ficou igual ao do `development`.

## Ponto de partida

Estes resultados são a referência para comparar com as ondas seguintes.

| Verificação | Resultado |
|---|---|
| `test` do design system | 1164 testes passam, em 106 ficheiros |
| `lint` do design system | 0 erros e 2 avisos `react-hooks/incompatible-library`, do `getCoreRowModel` do TanStack |
| `typecheck` do design system | passa |

Não houve nada a registar no `KNOWN-ISSUES.md`.

## Notas

- Nesta máquina, o `pnpm install` acrescenta `@pnpm/exe@12.3.4` aos `packageManagerDependencies` do `pnpm-lock.yaml`. A causa é a forma como o pnpm está instalado aqui, não o projeto. Não deve entrar em nenhum commit: repõe-se com `git restore pnpm-lock.yaml`.
- Não foi possível criar sessões numa worktree do submódulo a partir da sessão do workspace, porque a app não tinha registo de nenhuma sessão nesse repositório. O ticket 01 foi feito no próprio checkout do submódulo.
