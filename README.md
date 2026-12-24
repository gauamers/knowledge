# LEXORA — Personal Lexical Library

A Lexora é uma biblioteca lexical pessoal. Cada dicionário pode reunir palavras, acepções, exemplos, relações semânticas, variantes linguísticas e notas editoriais.

## Começar

Requer Node.js 20 ou superior.

    npm install
    npm run dev

## Verificações

    npm run typecheck
    npm test
    npm run build

## O que existe

- Biblioteca inicial composta apenas pelos dicionários do utilizador.
- Criação e edição de grupos de dicionários.
- Associação de uma entrada a um ou mais dicionários.
- Editor com múltiplas acepções, exemplos, sinónimos, antónimos, contexto e registo por acepção.
- Pronúncia, classe gramatical, variante, nível, flexões, colocações e família lexical.
- Pesquisa lexical e filtros.
- Leitura editorial e revisão activa.
- Cópias de segurança JSON com validação e compatibilidade com o formato anterior.
- IndexedDB, localStorage alternativo e memória de sessão como último recurso.
- Interface PWA responsiva.

## Arquitectura

O código está dividido por responsabilidades: bootstrap, aplicação, domínio, persistência e apresentação. Os estilos também estão agrupados por fundação, layout, componentes, leitura, responsividade e carregamento. Leia docs/ARCHITECTURE.md e docs/MODULE_BOUNDARIES.md antes de acrescentar, remover ou reorganizar uma funcionalidade.

## Inicialização e diagnóstico

O bootstrap verifica os limites principais entre runtime, features, armazenamento, domínio e estilos. A lista de verificações avança em intervalos de 500 ms; as mensagens da etapa activa mudam a cada 3 segundos. Um watchdog independente interrompe a espera aos 30 segundos e apresenta o último módulo confirmado.

As verificações incidem sobre os módulos e contratos carregados no runtime. Como o Vite agrega dependências durante o build, a tela não afirma fazer pedidos de rede independentes para cada arquivo-fonte.

## Armazenamento e privacidade

O conteúdo é guardado no navegador e não é enviado para um servidor. Limpar os dados do site pode apagar a biblioteca local. Exporte cópias de segurança regularmente.

Se o navegador bloquear IndexedDB e localStorage, a Lexora pode iniciar em modo temporário para evitar um ecrã vazio. Nesse modo os dados desaparecem ao terminar a sessão; a aplicação apresenta um aviso explícito.

Os identificadores internos antigos do armazenamento são mantidos por compatibilidade com bibliotecas criadas antes da mudança de marca.

## Publicação

A publicação utiliza GitHub Actions e GitHub Pages. O site publicado está disponível em https://gauamers.github.io/lexora/. O branch de publicação é main.
