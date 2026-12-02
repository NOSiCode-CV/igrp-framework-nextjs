---
"@igrp/igrp-framework-react-design-system": patch
---

O `id` explícito passa a ganhar ao `name` no `id` do elemento. Nos campos, rótulos e restantes componentes que faziam `name ?? id`, o elemento recebe agora o `id` quando a app passa os dois; o `name` continua a ser o nome do campo no formulário e o recurso quando não há `id`. O `htmlFor` do rótulo e os ids de ajuda e de erro do `aria-describedby` seguem o mesmo `id`. O `IGRPAddressField` (ids de cada nível, `-abroad`, erro) e a variante `dropzone` do `IGRPInputFile` (rótulo, texto da zona, ajuda, erro) seguem a mesma regra.

A paginação numérica da tabela deixa de usar `id="results-per-page"` fixo: cada tabela tem o seu id, por isso duas tabelas na mesma página já não repetem ids.

**Migração:** quem passa `id` e `name` diferentes passa a ver o `id` no elemento. Testes ou CSS que procuram `#<name>` nesses casos têm de procurar `#<id>`. Quem procurava `#results-per-page` tem de usar o rótulo («Resultados por página») ou outro seletor.
