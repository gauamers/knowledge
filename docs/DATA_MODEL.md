# Modelo de dados lexical

## Entrada

Uma entrada identifica uma palavra ou expressão e contém idioma/variante, pronúncia, classe gramatical, nível, formas flexionadas, colocações, expressões relacionadas, família lexical, registo geral, notas, etiquetas e metadados de criação/actualização.

## Acepções

Uma entrada pode ter uma ou mais acepções. Cada acepção guarda definição, exemplos independentes, sinónimos com nuance opcional, antónimos com nuance opcional, contexto de uso e registo específico.

A relação pertence à acepção, não apenas ao lema. Assim, sinónimos de um sentido não são apresentados como equivalentes universais do termo.

## Idioma e variante

A variante é explícita: en-CA, en-US, en-GB, es-MX, es-AR, pt-BR ou outro. A interface inicial está em português do Brasil e o conteúdo lexical pode pertencer a qualquer uma dessas variantes.

## Persistência local

Toda a biblioteca é guardada num único envelope JSON versionado na chave `lexora.library.v2` do localStorage. O envelope contém entradas, colecções e preferências. Uma escrita substitui o envelope completo, evitando que entradas, colecções e preferências fiquem em versões diferentes.

A instalação começa com arrays vazios. Não existe semeadura de dados demonstrativos. A limpeza de migração remove apenas chaves e estruturas antigas identificadas como pertencentes à Lexora.

## Evolução

O esquema exportado e o envelope local são versionados. Alterações incompatíveis devem introduzir uma nova versão e uma migração testada antes de serem aplicadas.
