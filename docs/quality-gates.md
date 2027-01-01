# Quality gates do regex-lab

Este documento define os critérios de aceite, os testes obrigatórios, o lint, o CI e a regra de pull request do **regex-lab**.

## Setup escolhido

Na inspeção inicial, o repositório estava quase vazio: só existia o `README.md`, sem linguagem, testes, gerenciador de pacotes, linter ou CI.

Por isso foi adotado um setup mínimo de testador de regex em JavaScript, alinhado ao README (playground de regex ao vivo):

- Node.js 20+ e npm
- Motor em `src/engine.js`, interface em `index.html`
- Testes com o runner nativo `node:test`
- Lint com ESLint e formatação com Prettier
- CI no GitHub Actions

Qualquer mudança futura deve respeitar esse stack, salvo decisão explícita de migrá-lo.

## 1. Critérios de aceite

Uma mudança só é aceita quando todos os itens abaixo forem verdadeiros:

1. O comportamento novo ou alterado está descrito no PR e, se mudar regra de qualidade, também neste documento.
2. O motor continua avaliando padrão, flags e texto sem derrubar o processo quando a expressão ou as flags forem inválidas.
3. Erros de compilação ou de flags devolvem `ok: false` e uma mensagem clara em português, com o detalhe nativo quando houver.
4. Os testes obrigatórios da seção 2 passam, inclusive os casos concretos listados.
5. `npm run lint` termina com código 0.
6. `npm run format:check` termina com código 0.
7. `npm test` termina com código 0.
8. O check obrigatório `quality-gates` está verde no CI.
9. A mudança entra em `main` somente por pull request.

## 2. Testes obrigatórios

Os testes vivem em `tests/engine.test.js` e cobrem as categorias abaixo. Cada caso concreto deve permanecer verde.

Comando: `npm test`

### 2.1 Regex válida

O padrão válido compila e encontra a ocorrência esperada.

| Padrão | Flags | Texto      | Resultado esperado                    |
| ------ | ----- | ---------- | ------------------------------------- |
| `abc`  |       | `xxabc yy` | `ok: true`, match `abc` no índice `2` |

### 2.2 Regex inválida

A avaliação não lança exceção. O resultado traz `ok: false`, `matches: []` e mensagem clara.

| Padrão | Flags | Texto | Resultado esperado                                                          |
| ------ | ----- | ----- | --------------------------------------------------------------------------- |
| `(`    |       | `abc` | erro contendo `Expressão regular inválida` e detalhe de grupo não terminado |
| `[`    |       | `abc` | erro contendo `Expressão regular inválida` e `Unterminated character class` |

### 2.3 Flags

Flags obrigatórias: `g`, `i`, `m`, `s`, `u`, `y`. Flags inválidas e duplicadas são rejeitadas.

| Padrão      | Flags | Texto    | Resultado esperado                                              |
| ----------- | ----- | -------- | --------------------------------------------------------------- |
| `a`         | `g`   | `banana` | matches nos índices `1`, `3` e `5`                              |
| `abc`       | `i`   | `xxABC`  | match `ABC`                                                     |
| `^b`        | `m`   | `a\nb`   | match `b` no índice `2`                                         |
| `a.b`       | `s`   | `a\nb`   | match `a\nb`                                                    |
| `\u{1F600}` | `u`   | `😀`     | match `😀`                                                      |
| `a`         | `y`   | `ba`     | `matched: false` (sticky na posição 0)                          |
| `a`         | `y`   | `ab`     | match `a` no índice `0`                                         |
| `a`         | `z`   | `a`      | `Flag inválida: "z". Flags permitidas: d, g, i, m, s, u, v, y.` |
| `a`         | `gg`  | `a`      | `Flag duplicada: "g".`                                          |

As flags `d` e `v` também são aceitas pelo motor, porque o `RegExp` do JavaScript as reconhece. Os testes obrigatórios desta seção cobrem `g`, `i`, `m`, `s`, `u`, `y`, flag inválida e flag duplicada.

### 2.4 Grupos de captura

Grupos numerados, nomeados, aninhados e opcionais/não casados.

| Padrão                           | Flags | Texto     | Resultado esperado                 |
| -------------------------------- | ----- | --------- | ---------------------------------- |
| `(\d{2})/(\d{2})`                |       | `31/12`   | grupos `31` e `12`                 |
| `(?<year>\d{4})-(?<month>\d{2})` |       | `2027-01` | nomeados `year=2027`, `month=01`   |
| `((a)(b)c)`                      |       | `abc`     | grupos `abc`, `a` e `b`            |
| `a(b)?c`                         |       | `ac`      | match `ac`, grupo 1 igual a `null` |

### 2.5 Texto vazio e padrão vazio

| Padrão | Flags | Texto | Resultado esperado                        |
| ------ | ----- | ----- | ----------------------------------------- |
| `a`    |       | ``    | `matched: false`                          |
| `^$`   |       | ``    | match vazio no índice `0`                 |
| ``     | `g`   | `ab`  | matches vazios nos índices `0`, `1` e `2` |

### 2.6 Unicode

Acentos, emoji/pares substitutos, `\u{...}` e `\p{...}` com a flag `u`.

| Padrão      | Flags | Texto      | Resultado esperado                            |
| ----------- | ----- | ---------- | --------------------------------------------- |
| `café`      |       | `um café`  | match `café` no índice `3`                    |
| `.`         |       | `😀`       | match com `length === 1` (uma unidade UTF-16) |
| `.`         | `u`   | `😀`       | match `😀`                                    |
| `\u{1F600}` |       | `u{1F600}` | match literal `u{1F600}`                      |
| `\p{L}`     | `u`   | `á`        | match `á`                                     |
| `\p{L}`     |       | `p{L}`     | match literal `p{L}`                          |

## 3. Lint e formatação

Ferramentas:

- ESLint 10 com `eslint.config.js` (configuração flat), `@eslint/js`, `globals` e `eslint-config-prettier`
- Prettier com `.prettierrc.json` e `.prettierignore`

Comandos:

```bash
npm run lint
npm run format:check
npm run format
```

O CI falha se o lint ou a checagem de formatação encontrarem erro. `npm run format` só deve ser usado na máquina local para corrigir o estilo antes do commit.

## 4. Pipeline de CI

Arquivo: `.github/workflows/ci.yml`

Gatilhos:

- `push` na branch padrão `main`
- `pull_request` com destino `main`

Job e check obrigatório: **`quality-gates`**

Passos:

1. Checkout do código
2. Setup do Node.js 22 com cache do npm
3. `npm ci`
4. `npm run lint`
5. `npm run format:check`
6. `npm test`

O nome do check exigido para merge é `quality-gates`.

## 5. Regra de PR

1. Toda mudança entra por pull request com destino à branch padrão `main`.
2. Push direto em `main` não é permitido.
3. O merge só acontece com CI verde: lint, checagem de formatação e testes, no check `quality-gates`.
4. PR com CI vermelho ou pendente permanece aberto até a correção.

## 6. Checklist de review

- [ ] A mudança atende aos critérios de aceite deste documento
- [ ] Há teste para regex válida, com resultado esperado explícito
- [ ] Regex inválida é tratada sem crash e com mensagem clara
- [ ] Flags `g`, `i`, `m`, `s`, `u` e `y` continuam cobertas
- [ ] Flag inválida e flag duplicada continuam rejeitadas
- [ ] Grupos numerados, nomeados, aninhados e opcionais/não casados continuam cobertos
- [ ] Texto vazio e padrão vazio continuam cobertos
- [ ] Unicode cobre acentos, emoji/pares substitutos, `\u{...}` e `\p{...}` com `u`
- [ ] `npm run lint` passou
- [ ] `npm run format:check` passou
- [ ] `npm test` passou
- [ ] O check `quality-gates` está verde
- [ ] O PR aponta para `main` e não houve push direto na branch padrão
