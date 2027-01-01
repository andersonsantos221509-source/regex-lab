# Especificação visual — regex-lab

**Projeto:** regex-lab  
**Dono:** Anderson Santos  
**Escopo:** playground de regex ao vivo (highlight, grupos de captura, explicação em português, Web Worker com timeout)  
**Tema:** dark limpo, acento âmbar/laranja  
**Status:** especificação de referência para implementação da UI

Este documento define a identidade visual própria do regex-lab. Os valores abaixo são a fonte da verdade para CSS, componentes e estados. A implementação deve consumir os tokens em `:root`; cores, medidas e durações soltas no CSS de componente ficam fora do padrão.

---

## 0. Contexto do repositório e layout assumido

A `main` já tem um testador mínimo (`index.html`, `styles.css`, `src/`) com campos de padrão, flags e texto e o botão Avaliar. Essa interface ainda não define a identidade visual do playground: não há tokens de tema, highlight de matches nem botões de flag. O layout abaixo é **assumido** para orientar espaçamento, breakpoints e hierarquia da UI completa. Quando o playground for implementado, este layout pode ser ajustado desde que os tokens e os estados desta especificação permaneçam.

### 0.1 Desktop (≥ 960px)

```
┌──────────────────────────────────────────────────────────────────────────┐
│  regex-lab                                          [atalhos] [tema]     │
├──────────────────────────────────────────────────────────────────────────┤
│  Padrão  /  [  expressão regular………………  ]  /   g i m s u y d v          │
│  status do padrão (ícone + mensagem inline)                               │
├────────────────────────────────────┬─────────────────────────────────────┤
│  Texto de teste                    │  Correspondências e grupos          │
│  (highlight de matches/grupos)     │  lista sincronizada com o texto     │
│                                    │  explicação em português            │
│                                    │  [Copiar]  [Limpar]                 │
└────────────────────────────────────┴─────────────────────────────────────┘
```

- Coluna esquerda (~58%): área de texto de teste com overlay de highlight.
- Coluna direita (~42%): lista de matches, grupos capturados e painel de explicação.
- Barra superior: campo do padrão, delimitadores visuais `/` `/`, botões de flag.
- Ações **Copiar** e **Limpar** ficam no cabeçalho de cada painel que tiver conteúdo copiável ou limpável (ver §6).

### 0.2 Tablet (640px–959px)

Mesma hierarquia, colunas empilhadas: padrão + flags, texto de teste, resultados. A lista de matches permanece visível abaixo do texto.

### 0.3 Mobile (< 640px)

Abas no topo do conteúdo, abaixo do campo de padrão:

1. **Padrão** — flags, status, explicação resumida
2. **Texto** — área de teste com highlights
3. **Resultados** — matches, grupos, ações Copiar/Limpar

O campo de padrão permanece visível acima das abas. Alvos de toque mínimos: 44×44px.

### 0.4 Princípios visuais

- Fundo escuro **neutro-quente** (carvão com leve viés âmbar), para o acento laranja saltar sem a tela parecer marrom ou lamacenta.
- Acento único de marca: **âmbar/laranja**. Estados de “ok/válido” usam o mesmo âmbar, com ícone e texto — a cor sozinha nunca carrega o significado.
- Highlight de match e cores de grupo são camadas de leitura, distintas do acento de UI.
- Densidade confortável, cantos moderados, sombras curtas e superfícies mates.

---

## 1. Paleta

Todas as combinações de texto listadas atendem **WCAG 2.2 AA** (4,5:1 para texto normal; 3:1 para texto grande ≥ 24px ou ≥ 18,66px em negrito). Bordas de controles interativos atendem 3:1 contra a superfície adjacente (WCAG 1.4.11). Contrastes foram calculados com a fórmula de luminância relativa sRGB.

### 1.1 Fundos e superfícies

| Token                   | Hex       | Uso                                           |
| ----------------------- | --------- | --------------------------------------------- |
| `--color-bg`            | `#12110F` | Fundo da aplicação                            |
| `--color-bg-sunken`     | `#0C0B09` | Faixas rebaixadas, trilho de abas             |
| `--color-surface-1`     | `#1C1A17` | Cartões, painéis, campo de padrão             |
| `--color-surface-2`     | `#25221E` | Superfície elevada (dropdown, tooltip, lista) |
| `--color-surface-3`     | `#2E2A25` | Inputs, área de código, chips                 |
| `--color-surface-hover` | `#35302A` | Hover de linha, item de lista, botão ghost    |

Elevação sobe do fundo para `surface-3`. Não inverter essa ordem.

### 1.2 Bordas

| Token                   | Hex       | Uso                                                                             | Contraste                                                                                                                             |
| ----------------------- | --------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `--color-border-subtle` | `#3A3630` | Divisórias decorativas entre painéis (não são o único indicador de um controle) | decorativo                                                                                                                            |
| `--color-border`        | `#8A8072` | Borda padrão de input, botão outline, flag em repouso                           | 4,86:1 sobre `--color-bg`; 4,47:1 sobre `surface-1`; 4,08:1 sobre `surface-2`; 3,67:1 sobre `surface-3`; 3,37:1 sobre `surface-hover` |
| `--color-border-strong` | `#9A9082` | Hover de borda, ênfase                                                          | 5,53:1 sobre `surface-1`; 5,04:1 sobre `surface-2`                                                                                    |

### 1.3 Texto

| Token                    | Hex       | Uso                                                   |
| ------------------------ | --------- | ----------------------------------------------------- |
| `--color-text`           | `#F4EEE6` | Texto principal, código, labels                       |
| `--color-text-secondary` | `#C9C0B2` | Texto de apoio, metadados de match                    |
| `--color-text-muted`     | `#A39A8C` | Placeholders, legendas, timestamps                    |
| `--color-text-disabled`  | `#847A6C` | Controles desabilitados (não usar em texto essencial) |
| `--color-text-on-accent` | `#1A1208` | Texto/ícone sobre preenchimento âmbar                 |
| `--color-text-inverse`   | `#1A1208` | Alias de texto sobre acento                           |

#### Contraste de texto (AA)

| Frente                   | Fundo                   | Razão   | Nível |
| ------------------------ | ----------------------- | ------- | ----- |
| `--color-text`           | `--color-bg`            | 16,37:1 | AAA   |
| `--color-text`           | `--color-surface-1`     | 15,06:1 | AAA   |
| `--color-text`           | `--color-surface-2`     | 13,74:1 | AAA   |
| `--color-text`           | `--color-surface-3`     | 12,36:1 | AAA   |
| `--color-text`           | `--color-surface-hover` | 11,33:1 | AAA   |
| `--color-text-secondary` | `--color-bg`            | 10,48:1 | AAA   |
| `--color-text-secondary` | `--color-surface-1`     | 9,65:1  | AAA   |
| `--color-text-secondary` | `--color-surface-2`     | 8,80:1  | AAA   |
| `--color-text-secondary` | `--color-surface-3`     | 7,91:1  | AAA   |
| `--color-text-muted`     | `--color-bg`            | 6,79:1  | AA    |
| `--color-text-muted`     | `--color-surface-1`     | 6,25:1  | AA    |
| `--color-text-muted`     | `--color-surface-2`     | 5,70:1  | AA    |
| `--color-text-muted`     | `--color-surface-3`     | 5,13:1  | AA    |
| `--color-text-muted`     | `--color-surface-hover` | 4,70:1  | AA    |
| `--color-text-on-accent` | `--color-accent-300`    | 9,93:1  | AAA   |
| `--color-text-on-accent` | `--color-accent-400`    | 8,54:1  | AAA   |
| `--color-text-on-accent` | `--color-accent-hover`  | 11,04:1 | AAA   |
| `--color-text-on-accent` | `--color-accent-500`    | 6,51:1  | AA    |
| `--color-text-on-accent` | `--color-accent-active` | 5,41:1  | AA    |

`--color-text-disabled` (`#847A6C`) fica em 4,12:1 sobre `surface-1`, 3,76:1 sobre `surface-2` e 3,38:1 sobre `surface-3`. Use só em controles `disabled`, nunca em placeholder ou mensagem de status.

Placeholder usa `--color-text-muted` e um `<label>` visível; o placeholder não substitui o rótulo.

### 1.4 Acento âmbar / laranja

Escala própria do regex-lab. O preenchimento padrão de botão primário e de flag ativa é `--color-accent-300` com texto `--color-text-on-accent`. Laranja profundo (`600`/`700`) entra em hover de ênfase e em detalhes, sempre com texto claro `--color-text` quando o fundo for `#9A3412` ou mais escuro.

| Token                   | Valor                      | Uso                                                         |
| ----------------------- | -------------------------- | ----------------------------------------------------------- |
| `--color-accent-100`    | `#FDE8C4`                  | Texto de destaque raro sobre fundo escuro; ênfase em código |
| `--color-accent-200`    | `#F5C98A`                  | Ícones secundários, underline suave                         |
| `--color-accent-300`    | `#F0B429`                  | Acento principal, links, flag ativa, estado válido          |
| `--color-accent-400`    | `#E8A317`                  | Preenchimento alternativo, highlight de match A             |
| `--color-accent-500`    | `#D4890F`                  | Pressionado / active de botão âmbar                         |
| `--color-accent-600`    | `#C45C12`                  | Laranja de ênfase (ícone de aviso forte, detalhe)           |
| `--color-accent-700`    | `#9A3412`                  | Fundo de botão laranja com texto claro                      |
| `--color-accent-hover`  | `#F5C04A`                  | Hover de acento e anel de foco                              |
| `--color-accent-active` | `#C47A0A`                  | Active/pressed de acento                                    |
| `--color-accent-subtle` | `rgba(232, 163, 23, 0.16)` | Fundo sutil de chip, item selecionado na lista              |
| `--color-accent-muted`  | `rgba(232, 163, 23, 0.28)` | Fundo de hover em controle ghost âmbar                      |

Contraste do acento como texto/ícone:

| Frente                 | Fundo                | Razão   |
| ---------------------- | -------------------- | ------- |
| `--color-accent-300`   | `--color-bg`         | 10,12:1 |
| `--color-accent-300`   | `--color-surface-1`  | 9,31:1  |
| `--color-accent-300`   | `--color-surface-2`  | 8,49:1  |
| `--color-accent-400`   | `--color-bg`         | 8,70:1  |
| `--color-accent-400`   | `--color-surface-1`  | 8,01:1  |
| `--color-accent-hover` | `--color-bg`         | 11,25:1 |
| `--color-accent-hover` | `--color-surface-1`  | 10,35:1 |
| `--color-text`         | `--color-accent-700` | 6,34:1  |

Links no corpo usam `--color-accent-300` com underline de 1px e `text-underline-offset: 0.15em`. Hover: `--color-accent-hover`.

### 1.5 Highlight de match (alternância)

Matches consecutivos alternam duas famílias para o olho separar um match do seguinte, inclusive com visão de cores reduzida (diferença de matiz âmbar × azul-ardósia **e** de luminância do sublinhado).

| Token                           | Valor                       | Papel                                                  |
| ------------------------------- | --------------------------- | ------------------------------------------------------ |
| `--color-match-a`               | `#E8A317`                   | Sublinhado / marcador do match par (índice 0, 2, 4…)   |
| `--color-match-a-bg`            | `rgba(232, 163, 23, 0.28)`  | Fundo do match par                                     |
| `--color-match-a-bg-hover`      | `rgba(232, 163, 23, 0.40)`  | Hover / sync do match par                              |
| `--color-match-b`               | `#8BA4E0`                   | Sublinhado / marcador do match ímpar (índice 1, 3, 5…) |
| `--color-match-b-bg`            | `rgba(139, 164, 224, 0.28)` | Fundo do match ímpar                                   |
| `--color-match-b-bg-hover`      | `rgba(139, 164, 224, 0.40)` | Hover / sync do match ímpar                            |
| `--color-match-current-outline` | `#F5C04A`                   | Contorno do match em foco na lista                     |

O texto sobre o highlight permanece `--color-text`.

| Camada              | Fundo composto sobre `surface-1` | Texto `#F4EEE6` | Secundário `#C9C0B2` |
| ------------------- | -------------------------------- | --------------- | -------------------- |
| match A 28%         | `#554017`                        | 8,55:1          | 5,47:1               |
| match B 28%         | `#3B414F`                        | 8,87:1          | 5,68:1               |
| match A 40% (hover) | —                                | 6,39:1          | —                    |
| match B 40% (hover) | —                                | 6,88:1          | —                    |

Sublinhado de 2px na base do trecho, na cor sólida `--color-match-a` ou `--color-match-b` (8,01:1 e 7,01:1 sobre `surface-1`). A alternância **não** depende só da cor: matches ímpares também recebem sublinhado tracejado `2px dashed`, pares ficam `2px solid`.

### 1.6 Grupos de captura (1…n)

Cores distintas entre si, do âmbar de marca e do vermelho de erro. A sequência usa azul, lilás, coral, violeta, areia, pervinca, rosa e bege. Após o grupo 8, a paleta cicla (`((n - 1) % 8) + 1`).

Cada grupo combina:

1. fundo translúcido 24%;
2. sublinhado 2px na cor sólida;
3. número do grupo em um marcador (ver §4.4), para a identidade não depender só da cor.

| Token                                    | Sólido    | Fundo                       | Nome interno |
| ---------------------------------------- | --------- | --------------------------- | ------------ |
| `--color-group-1` / `--color-group-1-bg` | `#7EB6FF` | `rgba(126, 182, 255, 0.24)` | azul         |
| `--color-group-2` / `--color-group-2-bg` | `#E0A8F0` | `rgba(224, 168, 240, 0.24)` | lilás        |
| `--color-group-3` / `--color-group-3-bg` | `#FF9B7A` | `rgba(255, 155, 122, 0.24)` | coral        |
| `--color-group-4` / `--color-group-4-bg` | `#C4B0FF` | `rgba(196, 176, 255, 0.24)` | violeta      |
| `--color-group-5` / `--color-group-5-bg` | `#E8C98A` | `rgba(232, 201, 138, 0.24)` | areia        |
| `--color-group-6` / `--color-group-6-bg` | `#9BB8F0` | `rgba(155, 184, 240, 0.24)` | pervinca     |
| `--color-group-7` / `--color-group-7-bg` | `#E8A0C0` | `rgba(232, 160, 192, 0.24)` | rosa         |
| `--color-group-8` / `--color-group-8-bg` | `#D2C4AE` | `rgba(210, 196, 174, 0.24)` | bege         |

Contraste do sólido sobre `surface-1` e do texto `#F4EEE6` sobre o fundo 24%:

| Grupo | Sólido em `surface-1` | Texto no wash |
| ----- | --------------------- | ------------- |
| 1     | 8,29:1                | 9,25:1        |
| 2     | 9,12:1                | 8,90:1        |
| 3     | 8,45:1                | 9,18:1        |
| 4     | 9,10:1                | 8,90:1        |
| 5     | 10,87:1               | 8,32:1        |
| 6     | 8,69:1                | 9,04:1        |
| 7     | 8,45:1                | 9,13:1        |
| 8     | 10,13:1               | 8,51:1        |

Quando um grupo está aninhado no match, o fundo do grupo **substitui** o fundo do match naquele intervalo; o sublinhado do match permanece na base, e o sublinhado do grupo fica 2px acima, para as duas camadas coexistirem.

O coral do grupo 3 (`#FF9B7A`) é mais claro e mais alaranjado que o erro (`#F07167`). Erro nunca pinta trecho de texto de teste; erro pinta borda, ícone e mensagem do campo de padrão.

### 1.7 Erro (regex inválida)

| Token                  | Valor                       | Uso                         |
| ---------------------- | --------------------------- | --------------------------- |
| `--color-error`        | `#F07167`                   | Borda, ícone, texto de erro |
| `--color-error-strong` | `#FF8A80`                   | Texto de erro sobre wash    |
| `--color-error-bg`     | `rgba(240, 113, 103, 0.18)` | Fundo da mensagem inline    |
| `--color-error-border` | `#F07167`                   | Borda do campo inválido     |

| Combinação                                       | Razão   |
| ------------------------------------------------ | ------- |
| `--color-error` sobre `--color-bg`               | 6,53:1  |
| `--color-error` sobre `--color-surface-1`        | 6,00:1  |
| `--color-error` sobre `--color-surface-2`        | 5,48:1  |
| `--color-error-strong` sobre `--color-surface-1` | 7,61:1  |
| `--color-error-strong` sobre wash `#422A25`      | 5,79:1  |
| `--color-text` sobre wash de erro                | 11,46:1 |

### 1.8 Estado válido

O estado válido usa o âmbar de marca, com ícone de check e o texto **“Padrão válido”**.

| Token                  | Valor                      | Uso                               |
| ---------------------- | -------------------------- | --------------------------------- |
| `--color-valid`        | `#F0B429`                  | Ícone, borda e texto de válido    |
| `--color-valid-bg`     | `rgba(232, 163, 23, 0.16)` | Fundo sutil da mensagem de válido |
| `--color-valid-border` | `#F0B429`                  | Borda do campo válido             |

`--color-valid` sobre `--color-surface-1`: 9,31:1. Texto `--color-text` sobre `--color-valid-bg` composto (`#3D3017`): 11,15:1.

### 1.9 Aviso (timeout / backtracking catastrófico)

| Token                    | Valor                      | Uso                           |
| ------------------------ | -------------------------- | ----------------------------- |
| `--color-warning`        | `#FF9F43`                  | Ícone, borda e texto de aviso |
| `--color-warning-bg`     | `rgba(255, 159, 67, 0.18)` | Fundo do banner de timeout    |
| `--color-warning-border` | `#FF9F43`                  | Borda do banner               |

| Combinação                                  | Razão   |
| ------------------------------------------- | ------- |
| `--color-warning` sobre `--color-bg`        | 9,25:1  |
| `--color-warning` sobre `--color-surface-1` | 8,51:1  |
| `--color-warning` sobre `--color-surface-2` | 7,76:1  |
| `--color-warning` sobre wash `#45321F`      | 5,95:1  |
| `--color-text` sobre wash de aviso          | 10,54:1 |

Aviso e acento são ambos quentes; o aviso se distingue pelo texto (“Tempo esgotado”, “Possível backtracking catastrófico”), pelo ícone de alerta e pela borda esquerda de 3px no banner. A cor sozinha não basta.

### 1.10 Seleção e foco

| Token                    | Valor                                  | Uso                                             |
| ------------------------ | -------------------------------------- | ----------------------------------------------- |
| `--color-selection-bg`   | `rgba(232, 163, 23, 0.35)`             | `::selection` em UI e código                    |
| `--color-selection-text` | `#F4EEE6`                              | Texto selecionado                               |
| `--color-focus`          | `#F5C04A`                              | Anel de foco                                    |
| `--shadow-focus`         | `0 0 0 2px #12110F, 0 0 0 4px #F5C04A` | Anel com offset, visível em qualquer superfície |

Texto `#F4EEE6` sobre seleção composta em `surface-1` (`#634A17`): 7,22:1.

`--color-focus` sobre as superfícies: 11,25:1 (`bg`), 10,35:1 (`surface-1`), 9,44:1 (`surface-2`), 8,49:1 (`surface-3`).

`:focus-visible` é o único estilo de foco de teclado. `:focus` sem `-visible` (clique) não desenha o anel, exceto em campos de texto, que mantêm borda `--color-accent-300` enquanto editáveis.

```css
::selection {
  background: var(--color-selection-bg);
  color: var(--color-selection-text);
}

:focus-visible {
  outline: none;
  box-shadow: var(--shadow-focus);
}
```

---

## 2. Tipografia

### 2.1 Famílias

| Token         | Stack                                                                                                             | Uso                                     |
| ------------- | ----------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| `--font-ui`   | `"IBM Plex Sans", "Segoe UI", system-ui, -apple-system, sans-serif`                                               | Interface, labels, botões, explicações  |
| `--font-mono` | `"IBM Plex Mono", "Cascadia Code", "Source Code Pro", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace` | Padrão, texto de teste, matches, grupos |

Se as fontes IBM Plex não estiverem carregadas, o stack de fallback permanece legível. Não usar fonte display decorativa no playground.

### 2.2 Escala

Base: `16px` (`1rem`). Escala em `rem` para respeitar zoom do navegador.

| Token            | Tamanho            | Line-height | Peso padrão | Uso                                    |
| ---------------- | ------------------ | ----------- | ----------- | -------------------------------------- |
| `--text-xs`      | `0.75rem` (12px)   | `1.4`       | 500         | Badges, índices de match, atalhos      |
| `--text-sm`      | `0.875rem` (14px)  | `1.45`      | 400         | Labels, flags, mensagens inline, lista |
| `--text-md`      | `1rem` (16px)      | `1.5`       | 400         | Corpo, explicação                      |
| `--text-lg`      | `1.125rem` (18px)  | `1.45`      | 500         | Título de painel                       |
| `--text-xl`      | `1.375rem` (22px)  | `1.3`       | 600         | Título da página                       |
| `--text-code`    | `0.9375rem` (15px) | `1.6`       | 400         | Padrão e texto de teste                |
| `--text-code-sm` | `0.8125rem` (13px) | `1.55`      | 400         | Trechos de grupo na lista              |

### 2.3 Pesos

| Token               | Valor |
| ------------------- | ----- |
| `--weight-regular`  | `400` |
| `--weight-medium`   | `500` |
| `--weight-semibold` | `600` |
| `--weight-bold`     | `700` |

Botões e flags usam `--weight-medium`. Títulos de painel usam `--weight-semibold`. Não usar `300` em fundo escuro.

### 2.4 Código: ligaturas e números

Áreas de padrão, texto de teste, matches e grupos:

```css
.font-code {
  font-family: var(--font-mono);
  font-size: var(--text-code);
  line-height: var(--leading-code);
  font-variant-ligatures: none;
  font-feature-settings:
    "liga" 0,
    "calt" 0,
    "dlig" 0;
  font-variant-numeric: tabular-nums;
  tab-size: 2;
}
```

Ligaturas desligadas evitam que `=>`, `!=` ou `ffi` alterem a largura percebida de um match. Contagens (`12 matches`, índices, offsets) usam `font-variant-numeric: tabular-nums` também na UI, via `--font-numeric: tabular-nums`.

### 2.5 Comprimento de linha

Explicação em português: máximo `68ch`. Lista de matches: largura do painel, com quebra em `overflow-wrap: anywhere` só no trecho capturado.

---

## 3. Espaçamento, layout, raio e elevação

### 3.1 Escala de espaçamento

| Token        | Valor            |
| ------------ | ---------------- |
| `--space-0`  | `0`              |
| `--space-1`  | `0.25rem` (4px)  |
| `--space-2`  | `0.5rem` (8px)   |
| `--space-3`  | `0.75rem` (12px) |
| `--space-4`  | `1rem` (16px)    |
| `--space-5`  | `1.25rem` (20px) |
| `--space-6`  | `1.5rem` (24px)  |
| `--space-8`  | `2rem` (32px)    |
| `--space-10` | `2.5rem` (40px)  |
| `--space-12` | `3rem` (48px)    |

Gaps padrão:

| Token          | Valor            | Uso                           |
| -------------- | ---------------- | ----------------------------- |
| `--gap-inline` | `var(--space-2)` | Ícone + texto, flags entre si |
| `--gap-stack`  | `var(--space-3)` | Campos empilhados             |
| `--gap-panel`  | `var(--space-4)` | Interior de cartão            |
| `--gap-layout` | `var(--space-6)` | Entre colunas / seções        |

Padding de painel: `--space-4` no mobile, `--space-5` a partir de 960px. Padding de página: `--space-4` / `--space-6`.

### 3.2 Raios

| Token           | Valor   | Uso                                                       |
| --------------- | ------- | --------------------------------------------------------- |
| `--radius-sm`   | `4px`   | Highlight de match, badge, marcador de grupo              |
| `--radius-md`   | `8px`   | Botões, inputs, flags, tooltips                           |
| `--radius-lg`   | `12px`  | Painéis, cartões                                          |
| `--radius-xl`   | `16px`  | Modal de confirmação                                      |
| `--radius-pill` | `999px` | Contador de matches, chip de flag em mobile se necessário |

### 3.3 Sombras e elevação

Sombras curtas, pretas, sem halo colorido.

| Token            | Valor                                  | Uso               |
| ---------------- | -------------------------------------- | ----------------- |
| `--shadow-1`     | `0 1px 2px rgba(0, 0, 0, 0.40)`        | Painel em repouso |
| `--shadow-2`     | `0 4px 12px rgba(0, 0, 0, 0.45)`       | Dropdown, popover |
| `--shadow-3`     | `0 12px 32px rgba(0, 0, 0, 0.55)`      | Modal             |
| `--shadow-focus` | `0 0 0 2px #12110F, 0 0 0 4px #F5C04A` | Foco              |

### 3.4 Breakpoints

| Token     | Valor    | Layout                     |
| --------- | -------- | -------------------------- |
| `--bp-sm` | `640px`  | Fim do layout em abas      |
| `--bp-md` | `960px`  | Duas colunas               |
| `--bp-lg` | `1200px` | Largura máxima confortável |

Largura máxima do app: `--layout-max: 1200px`, centralizado. Abaixo de 640px, abas; de 640px a 959px, pilha; a partir de 960px, duas colunas.

### 3.5 Alvos de toque e controles

| Token              | Valor  |
| ------------------ | ------ |
| `--touch-min`      | `44px` |
| `--control-height` | `44px` |
| `--flag-size`      | `44px` |
| `--icon-size`      | `20px` |
| `--icon-size-sm`   | `16px` |

Todo botão, flag, aba e ícone clicável tem área mínima de 44×44px, mesmo quando o glifo é menor. Em desktop com ponteiro fino, a altura visual pode ser 36px **desde que** o padding invisível complete 44px de área de clique; a especificação padrão permanece 44px para simplificar.

Inputs de padrão e texto: altura mínima 44px; a área de texto de teste cresce até `min(60vh, 480px)` e então rola por dentro.

---

## 4. Animações de highlight

O highlight acompanha a digitação sem deslocar o texto. Overlays são `position` sobre o texto (ou `<mark>` inline com a mesma métrica da fonte). Padding, borda e troca de fonte no highlight são proibidos.

### 4.1 Tokens de movimento

| Token                 | Valor                            | Uso                                                      |
| --------------------- | -------------------------------- | -------------------------------------------------------- |
| `--duration-instant`  | `80ms`                           | Troca de ícone                                           |
| `--duration-fast`     | `120ms`                          | Hover de botão, fade curto                               |
| `--duration-base`     | `180ms`                          | Aparecimento de highlight                                |
| `--duration-slow`     | `240ms`                          | Banner, tooltip                                          |
| `--duration-debounce` | `120ms`                          | Espera após a última tecla antes de reaplicar highlights |
| `--duration-copied`   | `1500ms`                         | Permanência do estado “Copiado!”                         |
| `--ease-out`          | `cubic-bezier(0.16, 1, 0.3, 1)`  | Entrada                                                  |
| `--ease-in-out`       | `cubic-bezier(0.45, 0, 0.55, 1)` | Hover / sync                                             |
| `--ease-standard`     | `cubic-bezier(0.2, 0, 0, 1)`     | UI geral                                                 |

### 4.2 Aparição e atualização ao digitar

1. O usuário digita no padrão ou no texto.
2. A UI espera `--duration-debounce` (120ms) após a última tecla.
3. O worker devolve matches; a camada de highlight atualiza.
4. Matches novos ou alterados entram com fade de opacidade `0 → 1` em `--duration-base` (180ms) e `--ease-out`.
5. Matches inalterados (mesmo índice, mesmo intervalo, mesmos grupos) **não** reanimam.
6. Matches que deixam de existir saem com fade `1 → 0` em `--duration-fast` (120ms).

Propriedades animáveis: `opacity` e `background-color`. Proibido animar `width`, `height`, `padding`, `margin`, `top`, `left` ou `font-size`.

Enquanto o debounce corre, os highlights anteriores permanecem visíveis (sem piscar a cada tecla). Se o padrão ficar inválido, os highlights somem com o fade de saída e o campo entra no estado de erro (§7).

### 4.3 Sincronização hover (texto ↔ lista)

- Hover ou foco em um item da lista de matches aplica `--color-match-*-bg-hover` no trecho correspondente e `--color-accent-subtle` no item.
- Hover no trecho destacado no texto aplica o mesmo fundo no item da lista e faz `scrollIntoView({ block: "nearest" })` se o item estiver fora da área visível.
- A transição de fundo dura `--duration-fast` (120ms) com `--ease-in-out`.
- O match “atual” (clique ou Enter na lista) recebe contorno `1px solid var(--color-match-current-outline)` além do hover, sem mudar o fluxo do texto (`outline-offset: 0`).

### 4.4 Grupos

- Com o toggle **Grupos** ligado (padrão: ligado), cada captura pinta `--color-group-N-bg` e o sublinhado sólido de 2px.
- Hover em um grupo na lista reforça só aquele grupo: fundo sobe para 36% de opacidade em 120ms; os demais grupos do mesmo match permanecem em 24%.
- Marcador de grupo: pequeno índice (`1`…`n`) em `--text-xs`, fundo da cor sólida do grupo, texto `--color-text-on-accent` se o contraste passar, senão `--color-text`. O índice usa `tabular-nums`.
- Grupos nomeados mostram o nome ao lado do índice na lista (`grupo 1 · email`); no texto, o índice basta, com o nome no `title`/`aria`.

### 4.5 Match de comprimento zero

Matches vazios (por exemplo `/a*/g` sobre `"b"`) não têm largura de texto. Marcador:

- barra vertical de `2px` × `1.1em`, cor `--color-accent-hover`;
- `border-radius: 1px`;
- posicionada no offset do match, sem ocupar espaço no fluxo (`position: absolute` no overlay);
- `aria-label` no item da lista: `Match vazio na posição N`;
- hover/sync usa o mesmo esquema da §4.3, com um halo de 4px em `--color-accent-subtle` ao redor da barra.

Vários matches vazios adjacentes deslocam a barra em 2px para cada um continuar clicável; se ainda colidirem, a lista é a fonte de navegação.

### 4.6 `prefers-reduced-motion`

```css
@media (prefers-reduced-motion: reduce) {
  :root {
    --duration-instant: 0ms;
    --duration-fast: 0ms;
    --duration-base: 0ms;
    --duration-slow: 0ms;
    --duration-debounce: 120ms; /* debounce permanece: é lógica, não enfeite */
  }

  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Com movimento reduzido, highlights aparecem e somem de imediato; hover sync troca o fundo sem transição; `scrollIntoView` usa `behavior: "auto"`. O debounce de 120ms continua, para não disparar o worker a cada tecla.

---

## 5. Botões de flag

Flags suportadas: `g`, `i`, `m`, `s`, `u`, `y`, `d`, `v`. Cada flag é um `<button type="button">` com `aria-pressed="true|false"`.

Quando o motor em uso não suportar uma flag (`d` e/ou `v` em engines antigas), o botão permanece visível, `disabled`, com tooltip **“Não suportada neste navegador”**.

### 5.1 Significado (tooltip e nome acessível)

| Flag | Nome acessível             | Tooltip                                        |
| ---- | -------------------------- | ---------------------------------------------- |
| `g`  | Flag g, global             | Global: encontra todas as correspondências     |
| `i`  | Flag i, ignorar maiúsculas | Ignora diferença entre maiúsculas e minúsculas |
| `m`  | Flag m, multilinha         | `^` e `$` passam a valer por linha             |
| `s`  | Flag s, dotAll             | O ponto (`.`) também casa quebra de linha      |
| `u`  | Flag u, unicode            | Modo Unicode                                   |
| `y`  | Flag y, sticky             | Busca a partir de `lastIndex`                  |
| `d`  | Flag d, índices            | Expõe índices de início e fim dos grupos       |
| `v`  | Flag v, unicodeSets        | Modo Unicode Sets (implica `u`)                |

O tooltip aparece no hover após 400ms e no foco imediatamente; some no `Escape`, no blur e no `mouseleave`. Superfície `--color-surface-2`, texto `--color-text`, borda `--color-border`, `--radius-md`, `--shadow-2`, `--text-sm`, padding `--space-2` `--space-3`, máximo `240px`.

`u` e `v` são mutuamente exclusivas na UI: ativar `v` desliga `u` e vice-versa, com `aria-live` anunciando a troca.

### 5.2 Estados visuais

| Estado                              | Fundo                   | Texto                    | Borda                             | Extra                            |
| ----------------------------------- | ----------------------- | ------------------------ | --------------------------------- | -------------------------------- |
| Default (off)                       | `--color-surface-3`     | `--color-text-secondary` | `1px solid --color-border`        | —                                |
| Hover (off)                         | `--color-surface-hover` | `--color-text`           | `1px solid --color-border-strong` | —                                |
| Focus-visible                       | igual ao estado atual   | igual                    | igual                             | `--shadow-focus`                 |
| Active / on (`aria-pressed="true"`) | `--color-accent-300`    | `--color-text-on-accent` | `1px solid --color-accent-300`    | peso `--weight-semibold`         |
| Hover (on)                          | `--color-accent-hover`  | `--color-text-on-accent` | `1px solid --color-accent-hover`  | —                                |
| Pressed (pointer down)              | `--color-accent-active` | `--color-text-on-accent` | `1px solid --color-accent-active` | —                                |
| Disabled                            | `--color-surface-2`     | `--color-text-disabled`  | `1px solid --color-border-subtle` | `cursor: not-allowed`; sem hover |

Transição de fundo/borda/cor: `--duration-fast` `--ease-standard`.

Tamanho: `44×44px`, `--radius-md`, fonte `--font-mono`, `--text-sm`, letra da flag centralizada.

### 5.3 Teclado

- `Tab` / `Shift+Tab` percorrem as flags na ordem `g i m s u y d v`.
- `Space` ou `Enter` alternam a flag focada.
- Setas ← → movem o foco entre flags (roving tabindex: só a flag focada tem `tabindex="0"`, as demais `-1`), sem ativar.
- `Home` / `End` vão à primeira / última flag habilitada.
- O grupo tem `role="group"` e `aria-label="Flags da expressão regular"`.

Estado ligado é anunciado por `aria-pressed`, reforçado pelo preenchimento âmbar e pelo peso da letra — não só pela cor.

---

## 6. Botões Copiar e Limpar

Rótulos visíveis em português: **Copiar** e **Limpar**. Ícones acompanham o texto; em viewport < 640px o texto pode permanecer (preferido) ou virar `aria-label` se o espaço for insuficiente, mantendo 44px.

### 6.1 O que cada ação faz

| Contexto                           | Copiar                                                        | Limpar                                              |
| ---------------------------------- | ------------------------------------------------------------- | --------------------------------------------------- |
| Campo de padrão                    | Copia o padrão sem as barras `/ /` e sem as flags             | Esvazia o padrão; flags permanecem                  |
| Texto de teste                     | Copia o texto de teste integral                               | Esvazia o texto de teste                            |
| Lista de matches                   | Copia as correspondências, uma por linha                      | — (a lista é derivada)                              |
| Painel de resultados (ação global) | Copia um relatório: padrão, flags, contagem, matches e grupos | Limpa padrão **e** texto de teste; flags permanecem |
| Explicação                         | Copia o texto da explicação em português                      | —                                                   |

A ação global **Limpar** é a única que pode pedir confirmação ou oferecer desfazer, porque apaga o trabalho do usuário.

### 6.2 Estados

| Estado                    | Copiar                                                                  | Limpar                                |
| ------------------------- | ----------------------------------------------------------------------- | ------------------------------------- |
| Default                   | Ghost: fundo transparente, texto `--color-text`, borda `--color-border` | Igual, texto `--color-text-secondary` |
| Hover                     | Fundo `--color-surface-hover`, borda `--color-border-strong`            | Igual                                 |
| Focus-visible             | `--shadow-focus`                                                        | `--shadow-focus`                      |
| Active                    | Fundo `--color-surface-3`                                               | Igual                                 |
| Disabled (conteúdo vazio) | `disabled`, texto `--color-text-disabled`, sem hover                    | Igual                                 |
| Sucesso (só Copiar)       | Ícone de check + rótulo **Copiado!** por 1500ms                         | —                                     |
| Falha (só Copiar)         | Rótulo **Não foi possível copiar** + fallback (§6.5)                    | —                                     |

Copiar no sucesso usa fundo `--color-accent-subtle`, texto `--color-accent-300`, ícone de check. Após `--duration-copied` (1500ms) volta ao estado default.

### 6.3 Feedback acessível

- Região `aria-live="polite"` visualmente oculta (`.visually-hidden`) anuncia `Copiado!` ou `Não foi possível copiar`.
- O botão troca o ícone (copiar → check) em `--duration-instant`.
- `aria-live` não deve repetir a cada hover; só no resultado da ação.

### 6.4 Limpar: desfazer ou confirmação

Limpar o campo de padrão ou o texto de teste, quando o conteúdo tem **menos de 280 caracteres**, executa na hora e mostra um toast **“Conteúdo limpo”** com botão **Desfazer** visível por 6s. `Ctrl+Z` / `Cmd+Z` no toast também desfaz, se o foco estiver no toast.

Limpar quando o conteúdo tem **280 caracteres ou mais**, ou quando a ação é a limpeza global de padrão + texto, abre confirmação:

- Título: **Limpar o playground?**
- Corpo: **O padrão e o texto de teste serão apagados. As flags permanecem.**
- Ações: **Cancelar** (foco inicial) e **Limpar**
- `Escape` cancela; foco volta ao botão Limpar
- Modal: `--color-surface-2`, `--radius-xl`, `--shadow-3`, overlay `rgba(12, 11, 9, 0.72)`

Desfazer restaura padrão, texto e posição de rolagem.

### 6.5 Falha da área de transferência

Se `navigator.clipboard.writeText` rejeitar (permissão, contexto inseguro):

1. Tentar `document.execCommand("copy")` em um `textarea` temporário.
2. Se ainda falhar, selecionar o conteúdo de origem e anunciar: **“Não foi possível copiar. O texto foi selecionado; use Ctrl+C ou Cmd+C.”**
3. O botão mostra **Falhou** por 1500ms, borda `--color-error`, depois volta ao default.

### 6.6 Atalhos

| Atalho                                         | Ação                                                                      |
| ---------------------------------------------- | ------------------------------------------------------------------------- |
| `Ctrl+Shift+C` / `Cmd+Shift+C`                 | Copiar relatório global (não interceptar o Ctrl+C nativo)                 |
| `Ctrl+Shift+Backspace` / `Cmd+Shift+Backspace` | Limpar global (passa pela regra de confirmação)                           |
| `Ctrl+Z` / `Cmd+Z`                             | Desfazer o último Limpar, se o toast ou o histórico interno estiver ativo |
| `Escape`                                       | Fecha tooltip, modal ou toast                                             |

Atalhos não disparam enquanto o foco está em um campo e a combinação é de edição nativa (`Ctrl+C`, `Ctrl+Z` no texto). Documentar os atalhos em um diálogo **Atalhos** aberto por `?` ou pelo botão no cabeçalho.

---

## 7. Status do campo de padrão e estados vazios

### 7.1 Campo de padrão

O campo é um input monoespaçado com delimitadores visuais `/` à esquerda e `/` + flags à direita (os delimitadores são decorativos, `aria-hidden="true"`). `aria-describedby` aponta para a mensagem de status.

| Estado                | Borda                    | Ícone              | Mensagem                                                        | `aria-invalid` |
| --------------------- | ------------------------ | ------------------ | --------------------------------------------------------------- | -------------- |
| Vazio                 | `--color-border`         | nenhum             | placeholder `Digite uma expressão regular`                      | `false`        |
| Válido, zero matches  | `--color-valid-border`   | check âmbar        | `Padrão válido · nenhuma correspondência`                       | `false`        |
| Válido, N matches     | `--color-valid-border`   | check âmbar        | `Padrão válido · N correspondência(s)`                          | `false`        |
| Inválido              | `--color-error-border`   | x / alerta         | Mensagem do motor, em português quando possível                 | `true`         |
| Avaliando             | `--color-border`         | spinner 16px âmbar | `Avaliando…`                                                    | `false`        |
| Timeout               | `--color-warning-border` | alerta             | `Tempo esgotado. Simplifique o padrão ou o texto.`              | `false`        |
| Backtracking suspeito | `--color-warning-border` | alerta             | `Possível backtracking catastrófico. A busca foi interrompida.` | `false`        |

A mensagem fica imediatamente abaixo do campo, `--text-sm`, com ícone de 16px e gap `--space-2`. Fundo da faixa: `--color-error-bg`, `--color-valid-bg` ou `--color-warning-bg` conforme o estado. Texto de erro usa `--color-error-strong`; válido usa `--color-text` com ícone `--color-valid`; aviso usa `--color-text` com ícone `--color-warning`.

A borda de válido/erro tem 2px para o estado ser visível além da cor. Ícone + texto acompanham sempre.

Contagem de matches usa `tabular-nums`. Plural: `1 correspondência`, `2 correspondências`.

### 7.2 Estados vazios

| Superfície       | Quando                      | Visual                                 | Texto                                                    |
| ---------------- | --------------------------- | -------------------------------------- | -------------------------------------------------------- |
| Texto de teste   | Área vazia                  | Placeholder muted, sem highlight       | `Cole ou digite o texto em que a expressão será testada` |
| Lista de matches | Padrão vazio                | Ícone neutro 24px `--color-text-muted` | `Informe um padrão para ver as correspondências`         |
| Lista de matches | Padrão válido, zero matches | Ícone de busca                         | `Nenhuma correspondência neste texto`                    |
| Lista de matches | Padrão inválido             | Ícone de erro                          | `Corrija o padrão para listar correspondências`          |
| Lista de matches | Timeout                     | Ícone de aviso                         | `A busca foi interrompida por tempo`                     |
| Explicação       | Padrão vazio                | —                                      | `A explicação em português aparece aqui`                 |
| Explicação       | Padrão inválido             | —                                      | `Não há explicação enquanto o padrão for inválido`       |
| Grupos           | Match sem grupos            | —                                      | `Este padrão não tem grupos de captura`                  |

Estados vazios usam `--color-text-muted` sobre `surface-1` (6,25:1), alinhamento ao centro do painel, padding `--space-8`. Sem ilustração colorida que introduza outra paleta.

---

## 8. Acessibilidade

### 8.1 Checklist

- [ ] Contraste de texto AA em todos os pares da §1; bordas de controle ≥ 3:1.
- [ ] Significado nunca depende só da cor: válido/erro/aviso têm ícone e texto; matches alternam sólido/tracejado; grupos têm índice numérico; flags on têm `aria-pressed` e preenchimento.
- [ ] `:focus-visible` com `--shadow-focus` em todo controle interativo.
- [ ] Alvos de toque ≥ 44×44px.
- [ ] Labels visíveis em padrão e texto de teste; placeholder não é o único nome.
- [ ] Flags: `role="group"`, `aria-pressed`, tooltips dispensáveis por teclado, roving tabindex.
- [ ] Campo de padrão: `aria-invalid`, `aria-describedby` para a mensagem de status.
- [ ] Região `aria-live="polite"` para contagem de matches (debounce 300ms no anúncio, para não falar a cada tecla), cópia e limpeza.
- [ ] Região `aria-live="assertive"` só para timeout e erro de worker.
- [ ] Lista de matches navegável por teclado (setas, Enter para sincronizar com o texto).
- [ ] Highlights no texto não são a única via: a lista expõe índice, intervalo e trecho.
- [ ] Match vazio tem nome acessível com a posição.
- [ ] Modal de confirmação prende o foco, `Escape` fecha, foco inicial em **Cancelar**.
- [ ] `prefers-reduced-motion` zera transições; debounce permanece.
- [ ] Zoom 200% sem perda de função; layout empilha; nada depende de hover exclusivo.
- [ ] Ordem de tabulação: padrão → flags → texto → abas (mobile) → lista → ações → explicação.
- [ ] `lang="pt-BR"` no documento.
- [ ] Ícones decorativos com `aria-hidden="true"`; botões só de ícone com `aria-label`.

### 8.2 Bloco `:root` pronto para colar

```css
:root {
  /* Fundos e superfícies */
  --color-bg: #12110f;
  --color-bg-sunken: #0c0b09;
  --color-surface-1: #1c1a17;
  --color-surface-2: #25221e;
  --color-surface-3: #2e2a25;
  --color-surface-hover: #35302a;

  /* Bordas */
  --color-border-subtle: #3a3630;
  --color-border: #8a8072;
  --color-border-strong: #9a9082;

  /* Texto */
  --color-text: #f4eee6;
  --color-text-secondary: #c9c0b2;
  --color-text-muted: #a39a8c;
  --color-text-disabled: #847a6c;
  --color-text-on-accent: #1a1208;
  --color-text-inverse: #1a1208;

  /* Acento âmbar / laranja */
  --color-accent-100: #fde8c4;
  --color-accent-200: #f5c98a;
  --color-accent-300: #f0b429;
  --color-accent-400: #e8a317;
  --color-accent-500: #d4890f;
  --color-accent-600: #c45c12;
  --color-accent-700: #9a3412;
  --color-accent-hover: #f5c04a;
  --color-accent-active: #c47a0a;
  --color-accent-subtle: rgba(232, 163, 23, 0.16);
  --color-accent-muted: rgba(232, 163, 23, 0.28);

  /* Match */
  --color-match-a: #e8a317;
  --color-match-a-bg: rgba(232, 163, 23, 0.28);
  --color-match-a-bg-hover: rgba(232, 163, 23, 0.4);
  --color-match-b: #8ba4e0;
  --color-match-b-bg: rgba(139, 164, 224, 0.28);
  --color-match-b-bg-hover: rgba(139, 164, 224, 0.4);
  --color-match-current-outline: #f5c04a;

  /* Grupos de captura */
  --color-group-1: #7eb6ff;
  --color-group-1-bg: rgba(126, 182, 255, 0.24);
  --color-group-2: #e0a8f0;
  --color-group-2-bg: rgba(224, 168, 240, 0.24);
  --color-group-3: #ff9b7a;
  --color-group-3-bg: rgba(255, 155, 122, 0.24);
  --color-group-4: #c4b0ff;
  --color-group-4-bg: rgba(196, 176, 255, 0.24);
  --color-group-5: #e8c98a;
  --color-group-5-bg: rgba(232, 201, 138, 0.24);
  --color-group-6: #9bb8f0;
  --color-group-6-bg: rgba(155, 184, 240, 0.24);
  --color-group-7: #e8a0c0;
  --color-group-7-bg: rgba(232, 160, 192, 0.24);
  --color-group-8: #d2c4ae;
  --color-group-8-bg: rgba(210, 196, 174, 0.24);

  /* Erro, válido, aviso */
  --color-error: #f07167;
  --color-error-strong: #ff8a80;
  --color-error-bg: rgba(240, 113, 103, 0.18);
  --color-error-border: #f07167;
  --color-valid: #f0b429;
  --color-valid-bg: rgba(232, 163, 23, 0.16);
  --color-valid-border: #f0b429;
  --color-warning: #ff9f43;
  --color-warning-bg: rgba(255, 159, 67, 0.18);
  --color-warning-border: #ff9f43;

  /* Seleção e foco */
  --color-selection-bg: rgba(232, 163, 23, 0.35);
  --color-selection-text: #f4eee6;
  --color-focus: #f5c04a;
  --color-overlay: rgba(12, 11, 9, 0.72);

  /* Tipografia */
  --font-ui: "IBM Plex Sans", "Segoe UI", system-ui, -apple-system, sans-serif;
  --font-mono:
    "IBM Plex Mono", "Cascadia Code", "Source Code Pro", ui-monospace, "SFMono-Regular",
    Menlo, Consolas, monospace;
  --font-numeric: tabular-nums;
  --text-xs: 0.75rem;
  --text-sm: 0.875rem;
  --text-md: 1rem;
  --text-lg: 1.125rem;
  --text-xl: 1.375rem;
  --text-code: 0.9375rem;
  --text-code-sm: 0.8125rem;
  --leading-xs: 1.4;
  --leading-sm: 1.45;
  --leading-md: 1.5;
  --leading-lg: 1.45;
  --leading-xl: 1.3;
  --leading-code: 1.6;
  --leading-code-sm: 1.55;
  --weight-regular: 400;
  --weight-medium: 500;
  --weight-semibold: 600;
  --weight-bold: 700;

  /* Espaço */
  --space-0: 0;
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.25rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-10: 2.5rem;
  --space-12: 3rem;
  --gap-inline: var(--space-2);
  --gap-stack: var(--space-3);
  --gap-panel: var(--space-4);
  --gap-layout: var(--space-6);

  /* Raio, sombra, layout */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-pill: 999px;
  --shadow-1: 0 1px 2px rgba(0, 0, 0, 0.4);
  --shadow-2: 0 4px 12px rgba(0, 0, 0, 0.45);
  --shadow-3: 0 12px 32px rgba(0, 0, 0, 0.55);
  --shadow-focus: 0 0 0 2px #12110f, 0 0 0 4px #f5c04a;
  --bp-sm: 640px;
  --bp-md: 960px;
  --bp-lg: 1200px;
  --layout-max: 1200px;
  --touch-min: 44px;
  --control-height: 44px;
  --flag-size: 44px;
  --icon-size: 20px;
  --icon-size-sm: 16px;

  /* Movimento */
  --duration-instant: 80ms;
  --duration-fast: 120ms;
  --duration-base: 180ms;
  --duration-slow: 240ms;
  --duration-debounce: 120ms;
  --duration-copied: 1500ms;
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.45, 0, 0.55, 1);
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --duration-instant: 0ms;
    --duration-fast: 0ms;
    --duration-base: 0ms;
    --duration-slow: 0ms;
  }
}
```

---

## 9. Notas de implementação

- Pintar `html, body` com `--color-bg` e `--color-text`; `color-scheme: dark`.
- Componentes leem tokens; temas futuros, se existirem, trocam o bloco `:root` sem reescrever regras.
- Highlight de match e grupo vive numa camada acima do texto, com a mesma fonte, o mesmo `line-height` e o mesmo padding do campo, para não haver deslocamento.
- O worker com timeout alimenta os estados **Avaliando**, **Timeout** e **backtracking**; a UI não inventa um segundo critério visual.
- Esta especificação não define a lógica de regex; define como cada resultado deve aparecer.
