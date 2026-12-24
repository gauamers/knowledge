# LEXORA — fronteiras entre módulos

## Regra principal

O núcleo coordena; os módulos executam responsabilidades delimitadas. Uma funcionalidade não deve importar ou manipular directamente os detalhes internos de outra funcionalidade.

## Camadas e direcção das dependências

1. **Domain** (src/domain): tipos lexicais, normalização, validação e pesquisa pura. Não conhece a interface nem o armazenamento.
2. **Data ports** (src/data/ports): contratos que descrevem o que a aplicação precisa de persistir.
3. **Data adapters** (src/data/adapters): IndexedDB, localStorage e memória de sessão.
4. **Data repository** (src/data): coordena regras de persistência e escolhe o adaptador disponível.
5. **App core** (src/app/core): estado de interface, contratos de execução, registo de acções e registo de funcionalidades.
6. **Controllers** (src/app/controllers): operações de utilizador. Recebem dependências por construtor; não criam repositórios nem importam vistas.
7. **Features** (src/app/features): composição de páginas e metadados de navegação.
8. **Actions** (src/app/actions): liga atributos data-action aos controllers.
9. **Shell** (src/app/shell): estrutura exterior, navegação, cabeçalho e modais.
10. **Views/components** (src/app/views, src/app/components): HTML de apresentação. Não persistem dados nem coordenam outros módulos.

Direcção permitida: bootstrap -> composição da aplicação e factory de dados; shell -> feature registry -> features -> views; actions -> controllers -> runtime contract -> data port; data adapters -> domain types. O bootstrap pode consultar as interfaces públicas dos módulos, mas não deve importar implementações internas de controllers, adaptadores ou vistas. Evitar dependências inversas.

## Funcionalidades opcionais

feature-flags.ts controla extensões que não fazem parte do núcleo lexical. Uma feature desactivada não aparece na navegação e não pode ser aberta por uma rota manual.

A prática e os ajustes são extensões separáveis. O núcleo mantém biblioteca, pesquisa, leitura e edição lexical.

## Acções

ActionRegistry é o ponto de entrada para eventos declarados no HTML. Cada acção tem um nome único e um handler. Os handlers são registados por módulos; o shell não contém lógica de negócio.

## Persistência

A interface depende de LexoraStore, não de LexoraRepository, IndexedDB ou localStorage. O adaptador activo pode ser trocado sem reescrever controllers ou vistas.

A ordem de disponibilidade é IndexedDB, localStorage e, por último, memória de sessão. A memória evita uma falha total de arranque, mas não oferece persistência entre sessões.

## Arranque e diagnóstico

O bootstrap executa verificações isoladas dos contratos de runtime, registo de features, factory de armazenamento, utilitários de domínio e estilos. Cada verificação comunica apenas o próprio resultado. A aplicação informa as etapas reais de armazenamento, leitura da biblioteca e renderização por um callback tipado.

O watchdog fica no HTML inicial, fora do bundle principal. Assim, também consegue reportar a falha quando o próprio módulo JavaScript não chega a executar. O limite é de 30 segundos. O bootstrap não altera dados nem renomeia chaves antigas.

## Estado e contenção de falhas

- O estado de ecrã fica centralizado em app-state.ts.
- A falha de renderização de uma feature é isolada pelo FeatureRegistry.
- Uma feature ausente é tratada como rota indisponível, não como erro fatal.
- O armazenamento concreto pode ser substituído pela factory createLexoraStore.
- O shell não depende de nenhuma feature específica além do contrato do registry.
- O estado de pertença às colecções é guardado nas próprias colecções, não duplicado nas entradas.

## Como acrescentar uma área

1. Criar a pasta da feature e a respectiva vista.
2. Implementar um PageFeature com identificador, título, navegação opcional e render.
3. Adicionar a feature ao registry.ts; para uma extensão desactivável, acrescentar uma flag.
4. Criar controllers e acções próprias, caso sejam necessários.
5. Adicionar testes focados no domínio ou no controller.
6. Não alterar contratos existentes sem uma migração deliberada.

## Como remover uma área

Desactivar a flag ou retirar o registo da feature, depois retirar as acções e controllers exclusivos dessa área. O núcleo não deve importar código da feature removida fora do ponto de composição.
