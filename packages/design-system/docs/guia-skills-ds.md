# Guia: usar as skills de design no design system

Este guia diz que skill usar no design system do iGRP Horizon e por que ordem.

Pasta: `shared/frontend/nextjs/packages/design-system` (`@igrp/igrp-framework-react-design-system`).
O DS é usado por todas as apps. Uma mudança aqui chega a todas.

Outros guias:

- [guia-skills-template.md](guia-skills-template.md): template demo-v1.
- [guia-skills-app-center.md](guia-skills-app-center.md): Application Center.
- [guia-skills-portal.md](guia-skills-portal.md): portal igrp.cv.

## Skills

| Skill              | Faz                                                                                  | Altera código?   |
| ------------------ | ------------------------------------------------------------------------------------ | ---------------- |
| `impeccable`       | Principal. Critica, audita e pole os componentes. Lê o `PRODUCT.md` e o `DESIGN.md`. | Sim              |
| `shadcn`           | Dá as regras dos primitivos shadcn, que estão na base do DS.                         | Sim              |
| `improve-ui`       | Compara os componentes com o design system e escreve planos em `design-plans/`.      | Não              |
| `interface-design` | Mantém o `.interface-design/system.md`.                                              | Só esse ficheiro |

## Regras

1. Abra o Claude Code na pasta do pacote, não na raiz do workspace.
2. Leia o `CLAUDE.md` do pacote antes de alterar código. A API pública é um contrato com todas as apps.
3. Use as cópias das skills do projeto (`.claude/skills/`), que estão fixadas no `skills-lock.json`.
4. Peça sempre **refinamento**, nunca **redesenho**. O redesenho substitui a identidade «Atlântico».
5. Não use `/impeccable bolder` nem `/impeccable overdrive`. Os componentes servem ecrãs de trabalho (modo Operate).
6. Não use a skill `igrp-module-architecture`. Ela serve só os projetos SIMPLE.
7. Não use a skill `design-taste-frontend`. Ela serve sites públicos, não componentes.
8. Não execute `shadcn add` dentro do pacote.
9. Não use cores da paleta Tailwind (`bg-red-500`). Se falta uma cor, adicione um token em `tokens.css`.

## Fontes de verdade

| Ficheiro                               | Contém                                                              |
| -------------------------------------- | ------------------------------------------------------------------- |
| `DESIGN.md` (raiz)                     | Tokens, tipografia e componentes da identidade «Atlântico».         |
| `PRODUCT.md` (raiz)                    | Utilizadores, princípios, WCAG 2.2 AA e voz PT-PT.                  |
| `.interface-design/system.md` (raiz)   | Regras numeradas (R29 voz, R35 densidades, R36 ícones).             |
| `packages/design-system/CLAUDE.md`     | Regras técnicas do pacote: i18n, `"use client"`, exports e `dark:`. |
| `packages/design-system/COMPONENTS.md` | Lista dos componentes e das camadas (primitives, horizon, custom).  |

## 1. Corrigir ou melhorar um componente

1. Abra a sessão na pasta do pacote.
2. Execute `/impeccable critique <componente>` para ver os problemas de UX.
3. Execute `/impeccable audit <componente>` para ver os erros de WCAG 2.2 AA, de foco e de tamanho de ecrã.
4. Escolha os achados a corrigir.
5. Execute `/impeccable harden <componente>` para os estados de erro, vazio e carregamento.
6. Execute `/impeccable polish <componente>` para o acabamento final.
7. Se o componente é um primitivo shadcn, siga a skill `shadcn` e o `CLAUDE.md` do pacote.
8. Coloque cada texto visível em `src/i18n/strings.ts`, com o valor PT-PT por defeito.
9. Execute as verificações da secção 4.
10. Crie um changeset do tipo `patch` com `pnpm changeset`. Nunca use `major` nem `minor`.
11. Verifique o componente no Storybook (`packages/design-system-storybook`).

## 2. Rever o DS antes de uma versão

1. Execute o `improve-ui` sobre uma família de componentes (por exemplo, formulários).
2. Leia os achados. O `improve-ui` não altera o código.
3. Escolha os planos a aplicar. Os planos ficam em `design-plans/`.
4. Aplique cada plano numa sessão nova, com os passos 2 a 11 da secção 1.

## 3. Atualizar as regras de design

1. Se a mudança altera um token ou uma regra, atualize primeiro o `DESIGN.md` da raiz.
2. Use a skill `interface-design` para atualizar o `.interface-design/system.md`.
3. Meça o contraste com `design/tokens/contraste.js`. Não declare um contraste sem o medir.
4. Atualize o token em `src/tokens.css`, nos blocos claro e escuro e em `@theme inline`.

## 4. Verificações

Execute estes comandos antes de dar uma alteração como feita:

```powershell
pnpm lint
```

```powershell
pnpm typecheck
```

```powershell
pnpm test
```

O `pnpm lint` corre a regra `igrp/token-policy`, que bloqueia cores da paleta e `dark:` nas camadas Horizon e Custom.
