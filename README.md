# KNOWLEDGE — Personal Lexicon

Dicionário pessoal com estrutura editorial, relações lexicais explícitas e armazenamento local.

## Começar

Requer Node.js 20 ou superior.

    npm install
    npm run dev

## Verificações

    npm run typecheck
    npm test
    npm run build

## Módulos e manutenção

A aplicação está dividida em domínio, contratos de dados, adaptadores, core, controllers, acções, features, shell, vistas e estilos. O núcleo não conhece a implementação concreta do armazenamento. As páginas e acções são registadas por módulos; áreas opcionais podem ser desligadas em src/app/features/feature-flags.ts.

Leia docs/MODULE_BOUNDARIES.md antes de criar, remover ou reorganizar funcionalidades. Cada módulo deve possuir responsabilidade única e comunicar pelas interfaces documentadas.

## Dados e privacidade

O conteúdo é guardado no navegador e não é enviado para um servidor. Limpar os dados do navegador pode eliminar a biblioteca. Exporte cópias de segurança regularmente.

## Publicação

O projecto usa GitHub Actions e GitHub Pages. O caminho público é configurado para gauamers/knowledge.
