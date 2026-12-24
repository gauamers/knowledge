# LEXORA — arquitectura

A Lexora separa conteúdo lexical, persistência, coordenação de interface, páginas, acções e apresentação.

## Princípios

- O domínio lexical não importa código de interface.
- A interface depende de contratos, não de implementações concretas.
- Cada página é uma feature registada; páginas opcionais podem ser desligadas.
- Cada acção de interface é registada por um módulo responsável.
- O shell não contém lógica de negócio.
- A persistência não é acoplada aos controllers.
- A falha de uma feature não deve impedir a renderização das restantes áreas.
- O arranque tenta armazenamento persistente, armazenamento alternativo e memória de sessão, por essa ordem.

## Estrutura

- src/bootstrap: composição da aplicação, sequência de arranque, watchdog e verificações de integração.
- src/domain: modelos, validação e regras lexicais puras.
- src/data/ports: contratos de armazenamento.
- src/data/adapters: IndexedDB, localStorage e memória de sessão.
- src/data: repositório, factory, cópias de segurança e dados de demonstração.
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

bootstrap/main.ts instancia LexoraApp e injecta LexoraStore através de createLexoraStore(). boot-sequence.ts coordena verificações de módulos e etapas de inicialização. A aplicação não importa detalhes do ecrã de arranque; comunica apenas as etapas reais de armazenamento, leitura da biblioteca e renderização.

## Recuperação

A falha de IndexedDB activa localStorage. Se este também falhar, a memória de sessão permite que a aplicação abra e apresente os dados de demonstração. Este modo é explicitamente temporário e nunca é apresentado como armazenamento persistente.

A inicialização não apaga dados danificados silenciosamente. Cada fronteira crítica é verificada antes da abertura da aplicação. O HTML mantém um watchdog independente do módulo principal: se o JavaScript não confirmar o arranque em 30 segundos, a espera termina e a falha é apresentada. A rolagem é bloqueada apenas durante o carregamento e reposta ao concluir ou falhar.
