# KNOWLEDGE — arquitectura

## Princípio de produto

KNOWLEDGE é um sistema editorial pessoal para construir um léxico próprio. Não é um motor de tradução nem uma lista de palavras com definições superficiais. Cada entrada pode conter diversas acepções, e cada acepção possui os seus próprios exemplos, sinónimos, antónimos, contexto e registo.

## Camadas

- src/domain: tipos, validação, normalização e pesquisa sem dependência da interface.
- src/data: IndexedDB, repositório, dados de demonstração e cópias de segurança.
- src/app: composição da aplicação, eventos e vistas.
- src/styles: identidade visual, componentes, leitura editorial e responsividade.
- public: manifesto PWA, ícones e service worker.

## Persistência

IndexedDB é o armazenamento principal. localStorage funciona como alternativa quando IndexedDB não está disponível. Não há conta, API externa ou sincronização remota nesta primeira versão. O utilizador controla a exportação e a recuperação dos dados.

## Integridade

A validação ocorre antes de persistir uma entrada e antes de aceitar uma cópia JSON. Os dados importados não são executados como código. O formato exportado contém uma versão explícita de esquema para permitir futuras migrações.
