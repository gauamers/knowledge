# Personal Dictionary — fronteiras entre módulos

## Regra principal

O núcleo coordena; os módulos executam responsabilidades delimitadas. Uma funcionalidade não deve importar ou manipular directamente os detalhes internos de outra funcionalidade.

## Camadas e direcção das dependências

1. **Bootstrap** (src/bootstrap): compõe a aplicação, conduz verificações de arranque e limpa resíduos antigos identificados.
2. **Domain** (src/domain): tipos lexicais, normalização, validação e pesquisa pura. Não conhece a interface nem o armazenamento.
3. **Data ports** (src/data/ports): contratos que descrevem o que a aplicação precisa de persistir.
4. **Data adapter** (src/data/adapters): adaptador único de armazenamento local.
5. **Data repository** (src/data): coordena operações da biblioteca e relações entre entradas e colecções.
6. **App core** (src/app/core): estado de interface, contratos de execução, registo de acções e registo de funcionalidades.
7. **Controllers** (src/app/controllers): operações de utilizador. Recebem dependências por construtor; não criam repositórios nem importam vistas.
8. **Features** (src/app/features): composição de páginas e metadados de navegação.
9. **Actions** (src/app/actions): liga atributos data-action aos controllers.
10. **Shell e views** (src/app/shell, src/app/views, src/app/components): estrutura exterior e apresentação. Não persistem dados nem coordenam armazenamento.

Direcção permitida: bootstrap -> composição da aplicação e factory; shell -> feature registry -> features -> views; actions -> controllers -> runtime contract -> data port; data adapter -> domain types. Evitar dependências inversas.

## Funcionalidades opcionais

feature-flags.ts controla extensões que não fazem parte do núcleo lexical. Uma feature desactivada não aparece na navegação e não pode ser aberta por uma rota manual.

A prática e os ajustes são extensões separáveis. O núcleo mantém biblioteca, pesquisa, leitura e edição lexical.

## Persistência

A interface depende de DictionaryStore, não de DictionaryRepository ou localStorage. O adaptador guarda toda a biblioteca numa única chave JSON versionada: `personal-dictionary.library.v2`, preservada como identificador legado para compatibilidade. Entradas, colecções e preferências são gravadas no mesmo envelope.

Não há selecção automática entre IndexedDB, localStorage e memória; a instalação tem um único caminho de persistência. Não são inseridos dados de demonstração no primeiro arranque. Uma falha do armazenamento é apresentada explicitamente.

A limpeza legada remove apenas chaves antigas conhecidas, o banco IndexedDB antigo do Personal Dictionary, caches `dictionary-shell-*` e Service Workers do escopo `/dictionary/`. Nunca usa `localStorage.clear()`.

## Arranque e diagnóstico

O bootstrap executa verificações isoladas dos contratos de runtime, registo de features, factory de armazenamento, utilitários de domínio e estilos. Cada verificação comunica apenas o próprio resultado. A aplicação informa as etapas reais de armazenamento, leitura da biblioteca e renderização por um callback tipado.

O watchdog fica no HTML inicial, fora do bundle principal. Assim, também consegue reportar a falha quando o próprio módulo JavaScript não chega a executar. O limite é de 30 segundos. O HTML distingue falha no bundle de falha durante a inicialização da aplicação.

## Estado e contenção de falhas

- O estado de ecrã fica centralizado em app-state.ts.
- A falha de renderização de uma feature é isolada pelo FeatureRegistry.
- Uma feature ausente é tratada como rota indisponível, não como erro fatal.
- O armazenamento pode ser substituído através do contrato DictionaryStore.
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
