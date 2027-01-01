# Setup do regex-lab

Este repositório começou só com o `README.md`. O setup atual é um testador mínimo em JavaScript (Node.js + npm), com motor em `src/engine.js`, página em `index.html` e quality gates em `docs/quality-gates.md`.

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

Critérios de aceite, testes obrigatórios, lint, CI e regra de PR estão em [quality-gates.md](quality-gates.md).
