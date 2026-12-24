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

O código está dividido em domínio, contratos, adaptadores, controllers, acções, features, shell, vistas e estilos. Leia docs/MODULE_BOUNDARIES.md antes de acrescentar, remover ou reorganizar uma funcionalidade.

## Armazenamento e privacidade

O conteúdo é guardado no navegador e não é enviado para um servidor. Limpar os dados do site pode apagar a biblioteca local. Exporte cópias de segurança regularmente.

Se o navegador bloquear IndexedDB e localStorage, a Lexora pode iniciar em modo temporário para evitar um ecrã vazio. Nesse modo os dados desaparecem ao terminar a sessão; a aplicação apresenta um aviso explícito.

Os identificadores internos antigos do armazenamento são mantidos por compatibilidade com bibliotecas criadas antes da mudança de marca.

## Publicação

A publicação utiliza GitHub Actions e GitHub Pages. O endereço actual mantém o caminho técnico do repositório gauamers/knowledge; a marca apresentada ao utilizador é Lexora.
