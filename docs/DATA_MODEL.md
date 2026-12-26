# Modelo de dados lexical

## Entrada

Uma entrada identifica uma palavra ou expressão e contém idioma/variante, pronúncia, classe gramatical, nível, formas flexionadas, colocações, expressões relacionadas, família lexical, registo geral, notas, etiquetas e metadados de criação/actualização.

## Acepções

Uma entrada pode ter uma ou mais acepções. Cada acepção guarda definição, exemplos independentes, sinónimos com nuance opcional, antónimos com nuance opcional, contexto de uso e registo específico.

A relação pertence à acepção, não apenas ao lema. Assim, sinónimos de um sentido não são apresentados como equivalentes universais do termo.

## Formatos de dicionário

Cada colecção guarda um formato editorial:

- `compendium` (Quick Reference): entradas compactas com acepções concisas, exemplos, sinónimos e antónimos. É também o formato aplicado a colecções antigas sem um campo `format`.
- `monograph` (Deep Study): cada acepção pode conter grupos de relações independentes: sinónimos, antónimos, phrasal verbs, expressões, colocações e família lexical. Cada relação pode guardar nuance, definição completa e exemplos próprios.

No Deep Study, os grupos são apresentados como categorias navegáveis. Cada grupo abre um navegador paginado com ordenação alfabética baseada no idioma da entrada, prévias de definição e exemplos, e oito itens por página. Seleccionar um item abre a ficha lexical completa sem perder a página de origem.

Cada relação pode guardar definição contextual, exemplos, pronúncia, idioma, classe gramatical, registo, região/variedade, etiquetas de uso, padrão gramatical, notas editoriais e sentidos adicionais. Cada sentido adicional pode ter a sua própria definição, registo, região, exemplos e notas.

## Exclusão e pertença de dicionários

Remover uma palavra elimina a entrada da biblioteca e remove a respectiva referência de todos os dicionários. Remover um dicionário remove a colecção e elimina apenas entradas que não estejam associadas a nenhuma outra colecção. Entradas partilhadas permanecem intactas. A operação é persistida por uma única substituição do estado local, evitando uma remoção parcialmente aplicada. As listas e os textos extensos são opcionais; o editor mantém os detalhes avançados recolhidos até serem solicitados.

## Idioma e variante

A interface da aplicação é fixada em inglês canadiano (`en-CA`). O idioma de cada entrada é atribuído automaticamente a partir do sistema de escrita detectado; quando o texto usa o alfabeto latino, o padrão é `en-CA`. A direcção de escrita é tratada separadamente e não exige que a pessoa introduza códigos de idioma.

## Persistência local

Toda a biblioteca é guardada num único envelope JSON versionado na chave `personal-dictionary.library.v2` do localStorage. Na primeira abertura após a actualização, os dados existentes são migrados da chave anterior para esta chave; a origem só é removida depois de a nova cópia ser gravada com sucesso. O envelope contém entradas, colecções e preferências. Uma escrita substitui o envelope completo, evitando que entradas, colecções e preferências fiquem em versões diferentes.

A instalação começa com arrays vazios quando não existe uma biblioteca anterior. Não existe semeadura de dados demonstrativos. A limpeza de migração remove apenas chaves e estruturas antigas conhecidas do próprio produto.

## Evolução

O esquema exportado e o envelope local são versionados. Alterações incompatíveis devem introduzir uma nova versão e uma migração testada antes de serem aplicadas. Campos opcionais novos, como o formato do dicionário e os grupos de relações detalhadas, devem continuar a aceitar bibliotecas e backups antigos sem apagar conteúdo existente.
