# 21: Nota de migração

**What to build:** As equipas das apps sabem o que muda ao atualizar o pacote: tokens novos e alterados, comportamentos por omissão (validação, foco, destrutivo, switch), e os aliases que vão ser retirados mais tarde.

**Blocked by:** 01 (Tokens Atlântico), 02 (Foco único em todos os primitivos), 03 (Botão destrutivo sólido), 04 (Item ativo e linha selecionada), 05 (Checkbox com estado parcial), 06 (Switch que grava ao mudar), 07 (Campo v3), 08 (Formulário v3)

**Status:** done

**Spec:** ../spec.md

- [x] Nota no CHANGELOG do pacote com a lista de mudanças visíveis e o que cada app tem de verificar (no changeset `ds-v3-nota-migracao.md`, que entra no CHANGELOG ao versionar)
- [x] Lista dos aliases (`--ring` e outros) com a indicação de que serão retirados depois da migração das apps
- [x] Changeset `patch`
