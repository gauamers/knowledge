# KNOWLEDGE — fronteiras entre módulos

## Regra principal

O núcleo coordena; os módulos executam responsabilidades delimitadas. Uma funcionalidade não deve importar ou manipular directamente os detalhes internos de outra funcionalidade.

## Camadas e direcção das dependências

1. **Domain** (src/domain): tipos lexicais, normalização, validação e pesquisa pura. Não conhece a interface nem o armazenamento.
2. **Data ports** (src/data/ports): contratos que descrevem o que a aplicação precisa de persistir.
3. **Data adapters** (src/data): IndexedDB, localStorage, cópias de segurança e implementação concreta dos contratos.
4. **App core** (src/app/core): estado de interface, contratos de execução, registo de acções e registo de funcionalidades.
5. **Controllers** (src/app/controllers): operações de utilizador. Recebem dependências por construtor; não criam repositórios nem importam vistas.
6. **Features** (src/app/features): composição de páginas e metadados de navegação. Cada feature chama uma vista e conhece apenas o contexto de apresentação.
7. **Actions** (src/app/actions): liga os atributos data-action aos controllers correspondentes.
8. **Shell** (src/app/shell): estrutura exterior, navegação, cabeçalho e modais.
9. **Views/components** (src/app/views, src/app/components): HTML de apresentação. Não persistem dados nem coordenam outros módulos.

Direcção permitida: shell -> feature registry -> features -> views; actions -> controllers -> runtime contract -> data port; data adapters -> domain types. Evitar dependências inversas.

## Funcionalidades opcionais

feature-flags.ts controla extensões que não fazem parte do núcleo lexical. Uma feature desactivada não aparece na navegação e não pode ser aberta por uma rota manual. A aplicação regressa à Biblioteca se a rota deixar de estar registada.

A prática e os ajustes são extensões separáveis. O núcleo mantém biblioteca, pesquisa, leitura e edição lexical. Novos módulos devem ser registados explicitamente e não devem alterar o estado global fora dos contratos existentes.

## Acções

ActionRegistry é o ponto de entrada para eventos declarados no HTML. Cada acção tem um nome único e um handler. Os handlers são registados por módulos; o shell não contém a lógica de negócio. Um módulo pode ser removido juntamente com o seu registo de acções sem reescrever o dispatcher.

## Persistência

A interface depende de KnowledgeStore, não de KnowledgeRepository, IndexedDB ou localStorage. Uma implementação em memória, um adaptador local ou um serviço remoto podem satisfazer o mesmo contrato sem reescrever os controllers.

## Estado e contenção de falhas

- O estado de ecrã fica centralizado em app-state.ts; os módulos não mantêm cópias concorrentes.
- A falha de renderização de uma feature é isolada pelo FeatureRegistry.
- Uma feature ausente é tratada como rota indisponível, não como erro fatal.
- O armazenamento concreto pode ser substituído pela factory createKnowledgeStore.
- O shell não depende de nenhuma feature específica além do contrato do registry.

## Como acrescentar uma área

1. Criar a pasta da feature e a respectiva vista.
2. Implementar um PageFeature com identificador, título, navegação opcional e render.
3. Adicionar a feature ao registry.ts; para uma extensão desactivável, acrescentar uma flag.
4. Criar controllers e acções próprias, caso sejam necessários.
5. Adicionar testes focados no domínio ou no controller.
6. Não alterar os contratos existentes sem uma migração deliberada.

## Como remover uma área

Desactivar a flag ou retirar o registo da feature, depois retirar as acções e controllers exclusivos dessa área. O núcleo não deve importar código da feature removida fora do ponto de composição.
