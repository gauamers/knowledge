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

No Deep Study, os grupos são apresentados como categorias navegáveis e os itens como páginas horizontais. A ficha de um item abre num painel próprio. Os campos avançados são opcionais e começam recolhidos no editor.

## Idioma e variante

A variante é explícita: en-CA, en-US, en-GB, es-MX, es-AR, pt-BR ou outro. A interface da aplicação é fixada em inglês canadiano (`en-CA`); o conteúdo lexical continua aberto a qualquer idioma ou variante BCP 47.

## Persistência local

Toda a biblioteca é guardada num único envelope JSON versionado na chave `lexora.library.v2` do localStorage. O envelope contém entradas, colecções e preferências. Uma escrita substitui o envelope completo, evitando que entradas, colecções e preferências fiquem em versões diferentes.

A instalação começa com arrays vazios. Não existe semeadura de dados demonstrativos. A limpeza de migração remove apenas chaves e estruturas antigas identificadas como pertencentes à Lexora.

## Evolução

O esquema exportado e o envelope local são versionados. Alterações incompatíveis devem introduzir uma nova versão e uma migração testada antes de serem aplicadas. Campos opcionais novos, como o formato do dicionário e os grupos de relações detalhadas, devem continuar a aceitar bibliotecas e backups antigos sem apagar conteúdo existente.
