# Guia: usar as skills de design no template demo-v1

Este guia diz que skill usar no template do iGRP Horizon e por que ordem.

Pasta: `shared/frontend/nextjs/templates/demo-v1`.
O template é a base de todas as apps geradas pelo iGRP Studio. Um defeito aqui passa para todas as apps novas.

Outros guias:
- [guia-skills-ds.md](guia-skills-ds.md): design system.
- [guia-skills-app-center.md](guia-skills-app-center.md): Application Center.
- [guia-skills-portal.md](guia-skills-portal.md): portal igrp.cv.

## Skills

| Skill | Faz | Altera código? |
|---|---|---|
| `impeccable` | Principal. Planeia, audita e pole os ecrãs. Lê o `PRODUCT.md` e o `DESIGN.md`. | Sim |
| `igrp:igrp-design-system` | Diz que componente `IGRP*` usar e que props tem. | Não |
| `shadcn` | Dá as regras dos primitivos shadcn, que estão na base do DS. | Sim |
| `improve-ui` | Compara os ecrãs com o design system e escreve planos em `design-plans/`. | Não |

## Regras

1. Abra o Claude Code na pasta do template, não na raiz do workspace.
2. Corrija um defeito de componente no DS, não no template. É o princípio 1 do `PRODUCT.md`.
3. Peça sempre **refinamento**, nunca **redesenho**. O redesenho substitui a identidade «Atlântico».
4. Não use `/impeccable bolder` nem `/impeccable overdrive`. O template serve ecrãs de trabalho (modo Operate).
5. Não use a skill `igrp-module-architecture`. Ela serve só os projetos SIMPLE.
6. Não use a skill `design-taste-frontend`. Ela serve sites públicos, não aplicações.
7. Não edite a pasta `(generated)`. O iGRP Studio reescreve-a.

## Fontes de verdade

| Ficheiro | Contém |
|---|---|
| `DESIGN.md` (raiz) | Tokens, tipografia e componentes da identidade «Atlântico». |
| `PRODUCT.md` (raiz) | Utilizadores, princípios, WCAG 2.2 AA e voz PT-PT. |
| `templates/demo-v1/.agents/rules/ui.md` | Regras de UI do template. |
| `templates/demo-v1/.agents/rules/permissions.md` | Regras de permissões do template. |

## 1. Antes de começar

1. Instale o plugin `igrp` uma vez:

   ```text
   /plugin marketplace add https://git.nosi.cv/igrp-3_0/igrp-framework-frontend/igrp-framework-nextjs
   /plugin install igrp@nosi
   ```

   Os detalhes estão em `shared/frontend/nextjs/plugins/igrp/README.md`.
2. Leia `.agents/rules/ui.md` e `.agents/rules/permissions.md`.

## 2. Criar ou alterar um ecrã

1. Execute `/impeccable shape <ecrã>` para planear o ecrã antes de escrever código.
2. Use `/igrp:igrp-design-system` para escolher os componentes `IGRP*`.
3. Construa o ecrã com os componentes Horizon primeiro, depois os primitivos.
4. Coloque os textos em `src/i18n/messages/`.
5. Execute `/impeccable audit <ecrã>` e corrija os erros de acessibilidade.
6. Execute `/impeccable harden <ecrã>` para os erros, o estado vazio e o carregamento.
7. Execute `/impeccable polish <ecrã>`.
8. Execute as verificações da secção 4.

## 3. Rever o template antes de uma versão

1. Execute o `improve-ui` sobre os ecrãs base: login, layout e página inicial.
2. Escolha os planos a aplicar. Os planos ficam em `design-plans/`.
3. Aplique cada plano numa sessão nova, com os passos da secção 2.

## 4. Verificações

Execute estes comandos antes de dar uma alteração como feita:

```powershell
pnpm lint
```

```powershell
pnpm lint:i18n
```

```powershell
pnpm test
```

O template usa Biome, não ESLint. O `pnpm lint` altera ficheiros: reveja o diff depois.
