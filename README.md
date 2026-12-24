# KNOWLEDGE — Personal Lexicon

Um dicionário pessoal com estrutura editorial, relações lexicais explícitas e armazenamento local.

## Começar

Requer Node.js 20 ou superior.

    npm install
    npm run dev

## Verificações

    npm run typecheck
    npm test
    npm run build

## O que já existe

- Biblioteca e índice de entradas.
- Entradas com múltiplos significados.
- Exemplos, sinónimos, antónimos, contexto e registo associados a cada significado.
- Pronúncia, variante linguística, classe gramatical e nível.
- Flexões, colocações, expressões e família lexical.
- Pesquisa no lema e no conteúdo da entrada.
- Favoritos e filtros.
- Revisão lexical simples.
- IndexedDB com alternativa local.
- Exportação e importação de cópias JSON validadas.
- PWA básica e interface responsiva.

## Dados e privacidade

O conteúdo é guardado no navegador e não é enviado para um servidor. Limpar os dados do navegador pode eliminar a biblioteca. Exporta uma cópia de segurança regularmente.

## Estrutura

A arquitectura e o modelo lexical estão documentados na pasta docs.

## Publicação

O projecto está preparado para GitHub Pages através de GitHub Actions. O caminho público é configurado para o repositório gauamers/knowledge.
