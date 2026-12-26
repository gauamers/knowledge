# Personal Dictionary — arquitectura

Personal Dictionary separa conteúdo lexical, persistência, coordenação de interface, páginas, acções e apresentação.

## Princípios

- O domínio lexical não importa código de interface.
- A interface depende de contratos, não de implementações concretas.
- Cada página é uma feature registada; páginas opcionais podem ser desligadas.
- Cada acção de interface é registada por um módulo responsável.
- O shell não contém lógica de negócio.
- A persistência não é acoplada aos controllers.
- A falha de uma feature não deve impedir a renderização das restantes áreas.
- O armazenamento usa um único adaptador local e uma única estrutura versionada; não há fallback encadeado nem dados fictícios automáticos.

## Estrutura

- src/bootstrap: composição da aplicação, sequência de arranque, watchdog e verificações de integração.
- src/domain: modelos, validação e regras lexicais puras.
- src/data/ports: contratos de armazenamento.
- src/data/adapters: adaptador único de localStorage.
- src/data: repositório, factory, formato local versionado, limpeza de resíduos antigos e cópias de segurança.
- src/app/core: estado, contratos e registos.
- src/app/controllers: operações e fluxos de utilizador.
- src/app/actions: despacho de acções declarativas.
- src/app/features: páginas e flags opcionais.
- src/app/shell: estrutura exterior, navegação e modais.
- src/app/views: apresentação das páginas.
- src/styles/foundation: tokens, normalização e base visual.
- src/styles/layout: estrutura e navegação.
- src/styles/components: componentes visuais e identidade.
- src/styles/reading: apresentação editorial e leitura.
- src/styles/responsive: pontos de quebra.
- src/styles/boot: tela de arranque, tipografia e animações.

## Composição

bootstrap/main.ts instancia DictionaryApp e injecta DictionaryStore através de createDictionaryStore(). boot-sequence.ts coordena verificações de módulos e etapas de inicialização. A aplicação comunica o progresso por um contrato tipado e não importa o ecrã de arranque.

## Persistência

O repositório utiliza uma única chave versionada no localStorage: `personal-dictionary.library.v2`. Na primeira abertura, as bibliotecas existentes são migradas para a chave actual antes da remoção da origem. Entradas, colecções e preferências são gravadas no mesmo envelope JSON, reduzindo estados parcialmente escritos. A aplicação não cria dados de demonstração no primeiro arranque.

Se o navegador recusar o armazenamento local, a falha é apresentada directamente. Não existe fallback silencioso para IndexedDB ou memória temporária.

## Limpeza de legado

A rotina de migração remove somente chaves antigas conhecidas do produto, solicita a remoção do banco IndexedDB legado `knowledge-personal-lexicon`, elimina caches `dictionary-shell-*` e anula Service Workers com escopo do projecto. Essa limpeza é não bloqueante e nunca utiliza `localStorage.clear()`.

## Publicação

O workflow de qualidade valida o código. O workflow de publicação Vite é executado depois da rotina automática `pages build and deployment`, garantindo que o artefacto compilado seja publicado por último. O objectivo permanente é configurar GitHub Pages com origem GitHub Actions para remover a rotina Jekyll concorrente.

## Recuperação

Cada fronteira crítica é verificada antes da abertura da aplicação. O HTML mantém um watchdog independente do bundle principal. Se o JavaScript de produção não iniciar, a falha é identificada como problema de publicação ou entrega de assets, e não atribuída ao armazenamento local.
