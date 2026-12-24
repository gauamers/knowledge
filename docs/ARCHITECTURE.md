# KNOWLEDGE — arquitectura

KNOWLEDGE é um dicionário pessoal com uma composição editorial. O sistema separa conteúdo lexical, armazenamento, coordenação de interface, páginas e interacções.

Consulte MODULE_BOUNDARIES.md para as regras de dependência, pontos de extensão, isolamento de falhas e procedimento para acrescentar ou remover áreas.

## Princípios

- O domínio lexical não importa código de interface.
- A interface depende de contratos, não de implementações concretas.
- Cada página é uma feature registada; páginas opcionais podem ser desligadas.
- Cada acção de interface é registada por um módulo responsável.
- O shell não contém lógica de negócio.
- A persistência não é acoplada aos controllers.

## Estrutura

- src/domain: modelos e regras lexicais puras.
- src/data/ports: contratos de armazenamento.
- src/data: adaptadores e cópias de segurança.
- src/app/core: estado, contratos e registos.
- src/app/controllers: operações e fluxos de utilizador.
- src/app/actions: despacho de acções declarativas.
- src/app/features: páginas e flags opcionais.
- src/app/shell: composição visual exterior e modais.
- src/app/views: apresentação das páginas.
- src/styles: identidade, componentes e responsividade.

## Composição

main.ts instancia a aplicação com createKnowledgeStore(). A aplicação recebe o contrato KnowledgeStore por injecção de dependência, em vez de instanciar a implementação de IndexedDB directamente.
