# regex-lab

Playground de regex ao vivo: highlight, grupos de captura, explicação em português, Web Worker com timeout. Projeto standalone, sem dependência do RenewHub.

Este repositório começou só com este README. O setup atual é um testador mínimo em JavaScript (Node.js + npm), com motor em `src/engine.js`, página em `index.html` e quality gates em `docs/quality-gates.md`.

## Requisitos

- Node.js 20 ou superior
- npm

## Como rodar

```bash
npm ci
npm test
npm run lint
npm run format:check
```

Para o pipeline completo local:

```bash
npm run ci
```

Abra `index.html` no navegador para usar o testador.

## Quality gates

Critérios de aceite, testes obrigatórios, lint, CI e regra de PR estão em [docs/quality-gates.md](docs/quality-gates.md).
