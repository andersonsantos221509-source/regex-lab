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

## Status das tarefas

| PR/branch                                                                                              | Agente autor     | Tarefa                                                               | Status       | Data       |
| ------------------------------------------------------------------------------------------------------ | ---------------- | -------------------------------------------------------------------- | ------------ | ---------- |
| [#1](https://github.com/andersonsantos221509-source/regex-lab/pull/1) (`docs/layout-spec`)             | não identificado | Especificação de layout do regex-lab                                 | em andamento | 2027-01-01 |
| [#2](https://github.com/andersonsantos221509-source/regex-lab/pull/2) (`docs/skills-research`)         | não identificado | Pesquisa de bibliotecas para parsing, destaque e explicação de regex | em andamento | 2027-01-01 |
| [#3](https://github.com/andersonsantos221509-source/regex-lab/pull/3) (`cursor/docs-visual-spec-d392`) | Cursor Agent     | Especificação visual do playground (dark âmbar)                      | em andamento | 2027-01-01 |
| [#4](https://github.com/andersonsantos221509-source/regex-lab/pull/4) (`cursor/quality-gates-1486`)    | Cursor Agent     | Quality gates, CI, lint e testes do regex-lab                        | em andamento | 2027-01-01 |
