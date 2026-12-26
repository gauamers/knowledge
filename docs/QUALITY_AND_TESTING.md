# Qualidade e testes

## Verificações automatizadas

- TypeScript em modo estrito.
- Testes unitários para validação de entradas, pesquisa e armazenamento local versionado.
- Build de produção antes da publicação.
- Publicação do artefacto Vite depois da rotina automática do GitHub Pages.

## Casos de integridade

- Lema vazio ou excessivamente longo.
- Ausência de definição.
- Exemplos vazios.
- Relações com campos incompletos.
- Termos repetidos com identificadores distintos.
- Cópia incompatível ou com esquema desconhecido.
- Identificadores duplicados numa cópia.
- Ficheiro acima do limite de importação.
- Armazenamento local indisponível.
- Envelope JSON local inválido.
- Remoção delimitada apenas de chaves e bases antigas pertencentes ao produto.

## Revisão manual

- Leitura em largura móvel e desktop.
- Foco por teclado e estados de foco visíveis.
- Texto ampliado e respeito por redução de movimento.
- Confirmação de eliminação dentro da interface, sem diálogos nativos.
- Pesquisa em lema, definição, exemplo, etiqueta e relações.
- Exportação e importação de uma cópia antes de uma alteração estrutural.
- Verificação do bundle Vite publicado e da ausência de Service Workers antigos.
