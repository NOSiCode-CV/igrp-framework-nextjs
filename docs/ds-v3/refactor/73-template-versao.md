# 73 — Versão do template em 0.3.0-next.0

Data: 02/12/2026. Branch: `refactor/ds-v3-73-template-versao`.

## Mudança

- `templates/demo-v1/package.json`: `version` passa de `0.2.0-beta.9` a `0.3.0-next.0`, como os pacotes publicados com a tag `next`.
- Migração 120 `120-template-version-0-3-0-next-0` (`pkg.set` da versão), e o lock do template atualizado.
- O zip (`create-zip-template.ps1`) lê esta versão e resolve `workspace:*` para as versões locais, por isso fixa os pacotes em `0.3.0-next.0`.

## Verificação

| Verificação | Resultado |
|---|---|
| `check:drift` | passa |
| Testes do migrator | 205 de 205 |

## Fica para depois

Nada.
