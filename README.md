# Personal Dictionary

Personal Dictionary é uma biblioteca lexical pessoal. Cada dicionário pode reunir palavras, acepções, exemplos, relações semânticas, variantes linguísticas e notas editoriais.

## Começar

Requer Node.js 20 ou superior.

    npm install
    npm run dev

## Verificações

    npm run typecheck
    npm test
    npm run build

## O que existe

- Biblioteca inicial vazia, composta apenas pelos dicionários criados pelo utilizador.
- Criação e edição de dicionários com dois formatos: Quick Reference e Deep Study.
- Abertura de cada dicionário dentro da área Dictionaries; Words é uma pesquisa global independente.
- Associação de uma entrada a um ou mais dicionários.
- Editor compacto para Quick Reference e editor por grupos recolhíveis para Deep Study.
- Relações detalhadas por acepção, com prévias compactas, listas alfabéticas paginadas e fichas completas para cada item.
- Exclusão segura de palavras e dicionários; palavras partilhadas sobrevivem à exclusão de um dicionário.
- Pronúncia, classe gramatical, variante, nível, flexões, colocações e família lexical.
- Pesquisa lexical e filtros.
- Leitura editorial e revisão activa.
- Cópias de segurança JSON com validação e compatibilidade com o formato anterior.
- Uma única estrutura local versionada em localStorage.
- Limpeza delimitada de chaves, banco IndexedDB e caches legados de versões anteriores.
- Interface ligada à preferência linguística central da SOUTHSTABR, com suporte de locale para inglês canadiano (`en-CA`), português do Brasil (`pt-BR`) e espanhol da Argentina (`es-AR`). O conteúdo lexical pode utilizar qualquer idioma. A cobertura de tradução de textos próprios do produto continua a ser ampliada e verificada por catálogo.

## Arquitectura

O código está dividido por responsabilidades: bootstrap, aplicação, domínio, persistência e apresentação. Os estilos também estão agrupados por fundação, layout, componentes, leitura, responsividade e carregamento. Leia docs/ARCHITECTURE.md e docs/MODULE_BOUNDARIES.md antes de acrescentar, remover ou reorganizar uma funcionalidade.

## Inicialização e diagnóstico

O bootstrap verifica os limites principais entre runtime, features, armazenamento, domínio e estilos. A lista de verificações avança em intervalos de 500 ms; as mensagens da etapa activa mudam a cada 3 segundos. Um watchdog independente interrompe a espera aos 30 segundos.

Se o bundle de produção não iniciar, o HTML informa explicitamente que a falha é anterior ao armazenamento local e identifica o caminho de assets esperado. A tela não atribui erros de publicação ao IndexedDB ou ao localStorage.

## Armazenamento e privacidade

O conteúdo é guardado numa única chave versionada (`lexora.library.v2`) no navegador e não é enviado para um servidor. A instalação começa vazia: não são criadas palavras, dicionários ou entradas fictícias automaticamente.

A rotina de limpeza remove somente chaves antigas conhecidas, o banco IndexedDB legado do produto, caches com o prefixo `lexora-shell-` e Service Workers registados no caminho do projecto. Não utiliza `localStorage.clear()` nem apaga dados de outros sites.

## Publicação

A rotina de qualidade executa TypeScript, testes e build. Depois da rotina automática do GitHub Pages, um segundo workflow publica o artefacto Vite compilado por último, impedindo que o site-fonte do Jekyll substitua a aplicação compilada.

Site: https://southstabr.github.io/dictionary/
Branch: main.

Para preservar bibliotecas existentes, a chave local `lexora.library.v2` e o formato de cópia `lexora-backup` permanecem estáveis. Esses identificadores são internos e não representam o nome actual do produto.
