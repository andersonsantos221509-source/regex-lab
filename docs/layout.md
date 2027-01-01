# regex-lab — Especificação de layout

## 1. Objetivo e princípios

Playground independente para escrever, testar e entender expressões regulares JavaScript, com interface em português.

- **Tempo real:** atualizar destaques, grupos e explicação durante a digitação, sem bloquear a interface.
- **Legibilidade:** hierarquia clara, fonte monoespaçada para código, exemplos fictícios e mensagens objetivas.
- **Acessibilidade:** operar tudo por teclado, atender à WCAG 2.2 AA e não transmitir informação apenas por cor. Todo processamento ocorre localmente no navegador.

## 2. Tema escuro

Definir os tokens em `:root`, com `color-scheme: dark`.

| Grupo | Tokens e valores |
| --- | --- |
| Fundos | `--rl-bg-base`: #0f1115 (página); `--rl-bg-surface`: #161a21 (painéis); `--rl-bg-elevated`: #1d222b (campos, menus e hover) |
| Bordas | `--rl-border`: #343b47 (divisórias decorativas); `--rl-border-control`: #7b8491 (campos e botões) |
| Texto | `--rl-text`: #f3f4f6; `--rl-text-secondary`: #d1d5db; `--rl-text-muted`: #a3acb9; `--rl-text-on-accent`: #0f1115 |
| Destaques | `--rl-amber`: #f59e0b; `--rl-orange`: #fb923c; `--rl-orange-strong`: #ea580c (uso decorativo, texto sobre a base ou fundo com texto escuro) |
| Estados | `--rl-success`: #86efac; `--rl-error`: #fca5a5; `--rl-warning`: #fde68a. Sempre acompanhar com ícone e texto |
| Sintaxe | `--rl-syntax-literal`: var(--rl-text); `--rl-syntax-group`: var(--rl-amber); `--rl-syntax-quantifier`: var(--rl-orange); `--rl-syntax-class`: #c4b5fd; `--rl-syntax-anchor`: #93c5fd; `--rl-syntax-escape`: var(--rl-text-secondary) |
| Matches | `--rl-match-a`: #3b2b12 (sublinhado âmbar); `--rl-match-b`: #42261a (sublinhado laranja) |
| Foco | `--rl-focus`: var(--rl-amber). `:focus-visible { outline: 2px solid var(--rl-focus); outline-offset: 2px; }` |
| Tipografia | `--rl-font-sans`: Inter, system-ui, -apple-system, "Segoe UI", sans-serif (UI); `--rl-font-mono`: "JetBrains Mono", ui-monospace, "SFMono-Regular", Consolas, monospace (código). Usar fontes do sistema se as demais não estiverem disponíveis |
| Tamanhos | `--rl-text-xs`: 0.75rem; `--rl-text-sm`: 0.875rem; `--rl-text-md`: 1rem; `--rl-text-lg`: 1.125rem; `--rl-text-xl`: 1.5rem |
| Espaçamento | `--rl-space-N` = N × 4 px, para N de 1 a 12: 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44 e 48 px |
| Raios | `--rl-radius-sm`: 4px; `--rl-radius-md`: 8px; `--rl-radius-lg`: 12px; `--rl-radius-full`: 999px |
| Sombras | `--rl-shadow-sm`: 0 1px 2px rgb(0 0 0 / .35); `--rl-shadow-md`: 0 4px 12px rgb(0 0 0 / .4); `--rl-shadow-lg`: 0 12px 32px rgb(0 0 0 / .5) |

Corpo e código: 14 px, entrelinha 1,5; rótulos: 12 px, peso 600; título: 24 px, peso 700. No mobile, campos editáveis usam 16 px para evitar zoom automático. Texto corrido com até 80 caracteres por linha. Desativar ligaduras nos editores.

### Contraste WCAG AA

Razões calculadas pela luminância relativa da WCAG, truncadas em duas casas. Mínimos: 4,5:1 para texto normal e 3:1 para limites de controles e indicadores de foco.

| Primeiro plano | Base #0f1115 | Surface #161a21 | Elevated #1d222b |
| --- | --- | --- | --- |
| Texto primário `#f3f4f6` | 17,17:1 | 15,85:1 | 14,50:1 |
| Texto secundário `#d1d5db` | 12,82:1 | 11,83:1 | 10,83:1 |
| Texto mudo `#a3acb9` | 8,24:1 | 7,60:1 | 6,95:1 |
| Âmbar / foco `#f59e0b` | 8,79:1 | 8,12:1 | 7,43:1 |
| Laranja claro `#fb923c` | 8,34:1 | 7,70:1 | 7,05:1 |
| Laranja escuro `#ea580c` | 5,30:1 | 4,90:1 | 4,48:1 |
| Violeta (sintaxe) `#c4b5fd` | 10,23:1 | 9,44:1 | 8,64:1 |
| Azul (sintaxe) `#93c5fd` | 10,47:1 | 9,67:1 | 8,84:1 |
| Sucesso `#86efac` | 13,45:1 | 12,42:1 | 11,36:1 |
| Erro `#fca5a5` | 9,95:1 | 9,19:1 | 8,40:1 |
| Aviso `#fde68a` | 15,17:1 | 14,00:1 | 12,81:1 |
| Borda de controles `#7b8491` | 4,99:1 | 4,61:1 | 4,21:1 |

- Texto primário nos destaques: 12,38:1 em #3b2b12 e 12,52:1 em #42261a. Sublinhados: âmbar 6,34:1 e laranja 6,08:1 sobre seus respectivos fundos.
- Texto escuro #0f1115 sobre botão âmbar: 8,79:1; sobre laranja #fb923c: 8,34:1; sobre #ea580c: 5,30:1.
- Todos os pares destinados a texto atendem AA. O laranja #ea580c sobre elevated dá 4,48:1; não deve ser usado como texto sobre esse fundo nem como único limite de controle.

## 3. Breakpoints

| Faixa | Layout |
| --- | --- |
| Mobile: <768 px | Coluna única. Padrão e flags no topo, seguidos das abas **Texto**, **Resultado** e **Matches**; explicação recolhível no final. Permite editar o padrão e ver o resultado sem trocar de aba. Usar posição `sticky` no padrão apenas com altura ≥600 px; em telas baixas ou com teclado aberto, deixá-lo no fluxo normal. |
| Tablet: 768–1023 px | Duas colunas iguais no topo: padrão à esquerda e texto de teste à direita. Abaixo, resultado e explicação em largura total. |
| Desktop: ≥1024 px | Três colunas: **padrão à esquerda (30%)**, **resultado no meio (40%)** e **texto de teste à direita (30%)**. Rodapé com explicação em português na largura total. |
| Wide: ≥1440 px | Contêiner centralizado com largura máxima de **1600 px**. Colunas **28% / 42% / 30%**; a explicação pode distribuir os tokens em duas colunas. |

- Margens externas e espaço entre painéis: mobile 12 px, tablet e desktop 16 px, wide 24 px. Padding interno: 12 px no mobile e 16 px nas demais telas.
- Desktop: área principal ocupa a altura restante de `100dvh`, com mínimo de 420 px; cada painel tem rolagem própria. Rodapé com no máximo 35dvh e rolagem interna. Tablet e mobile usam rolagem da página.
- Texto de teste: mínimo de 12 linhas no desktop, 10 no tablet e 6 no mobile.
- Usar `min-width: 0` nos itens da grade e quebrar sequências longas para evitar rolagem horizontal da página. Suportar 320 px e zoom de 200%, e respeitar `env(safe-area-inset-*)`.
- As abas mobile aparecem somente abaixo de 768 px. Ao redimensionar, preservar o conteúdo e mover o foco para um controle equivalente se o elemento focado ficar oculto.

## 4. Wireframes

Exemplo fictício com a flag `g`: `(\d{2})\/(\d{2})\/(\d{4})`. As barras externas dos wireframes são os delimitadores fixos do editor. Os colchetes e números nos resultados representam destaques e não fazem parte do texto. Posições começam em 0 e seguem o intervalo [início, fim).

### Desktop

```text
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│ regex-lab                       [Exemplos ▾] [Copiar ▾] [Compartilhar] [Limpar]                  │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│ PADRÃO                        │ RESULTADO              2 matches   │ TEXTO DE TESTE              │
│                               │                                    │                             │
│ /(\d{2})\/(\d{2})\/(\d{4})/   │ Início: [1: 10/01/2027]            │ Início: 10/01/2027          │
│                               │ Fim: [2: 15/02/2027]               │ Fim: 15/02/2027             │
│ Flags                         │                                    │                             │
│ [g ✓] [i] [m] [s] [u] [y]     │ MATCHES                            │                             │
│                               │ #1  10/01/2027     pos. 8–18       │                             │
│ ✓ Padrão válido               │     $1=10  $2=01  $3=2027          │                             │
│                               │ #2  15/02/2027    pos. 24–34       │                             │
│ Substituição (opcional)       │     $1=15  $2=02  $3=2027          │                             │
│ [Texto de substituição]       │                                    │ 34 caracteres · 2 linhas    │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│ EXPLICAÇÃO DO PADRÃO                                               [▾ Recolher]                  │
│ (\d{2})   Grupo 1: exatamente dois dígitos (dia)                                                 │
│ \/        O caractere literal "/"                                                                │
│ (\d{2})   Grupo 2: exatamente dois dígitos (mês)                                                 │
│ (\d{4})   Grupo 3: exatamente quatro dígitos (ano)                                               │
│ g         Global: encontra todas as ocorrências                                                  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### Tablet

```text
┌───────────────────────────────────────────────────────────────────────────┐
│ regex-lab                 [Exemplos ▾] [Copiar ▾] [Compartilhar] [Limpar] │
├───────────────────────────────────────────────────────────────────────────┤
│ PADRÃO                              │ TEXTO DE TESTE                      │
│                                     │                                     │
│ /(\d{2})\/(\d{2})\/(\d{4})/         │ Início: 10/01/2027                  │
│ [g ✓] [i] [m] [s] [u] [y]           │ Fim: 15/02/2027                     │
│ ✓ Padrão válido                     │                                     │
│                                     │                                     │
│ Substituição (opcional)             │                                     │
│ [Texto de substituição]             │ 34 caracteres · 2 linhas            │
├───────────────────────────────────────────────────────────────────────────┤
│ RESULTADO                                      2 matches                  │
│ Início: [1: 10/01/2027]       Fim: [2: 15/02/2027]                        │
│ #1  10/01/2027   pos. 8–18    $1=10  $2=01  $3=2027                       │
│ #2  15/02/2027   pos. 24–34   $1=15  $2=02  $3=2027                       │
├───────────────────────────────────────────────────────────────────────────┤
│ EXPLICAÇÃO DO PADRÃO                                       [▾ Recolher]   │
│ (\d{2}) → Grupo 1: exatamente dois dígitos (dia)                          │
│ g → Global: encontra todas as ocorrências                                 │
└───────────────────────────────────────────────────────────────────────────┘
```

### Mobile — aba Resultado

```text
┌─────────────────────────────────────────┐
│ regex-lab               [Ações ▾]       │
├─────────────────────────────────────────┤
│ PADRÃO                                  │
│ /(\d{2})\/(\d{2})\/(\d{4})/             │
│ [g ✓] [i] [m] [s] [u] [y]               │
│ ✓ Padrão válido                         │
├─────────────────────────────────────────┤
│ [ Texto ] [ Resultado ✓ ] [ Matches 2 ] │
│                                         │
│ Início: [1: 10/01/2027]                 │
│ Fim: [2: 15/02/2027]                    │
│                                         │
│ 2 correspondências                      │
├─────────────────────────────────────────┤
│ [▸ Explicação do padrão]                │
└─────────────────────────────────────────┘
```

### Mobile — outras abas

O cabeçalho, o padrão e a explicação permanecem iguais.

```text
┌─────────────────────────────────────────┐
│ [ Texto ✓ ] [ Resultado ] [ Matches 2 ] │
│ Início: 10/01/2027                      │
│ Fim: 15/02/2027                         │
│                                         │
│ 34 caracteres · 2 linhas                │
│ Substituição (opcional)                 │
│ [Texto de substituição]                 │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ [ Texto ] [ Resultado ] [ Matches 2 ✓ ] │
│ #1  10/01/2027     pos. 8–18            │
│     $1=10  $2=01  $3=2027               │
│ #2  15/02/2027     pos. 24–34           │
│     $1=15  $2=02  $3=2027               │
└─────────────────────────────────────────┘
```

## 5. Componentes principais

Usar `<button type="button">` nos botões e `<label>` visível nos campos. Alvos de toque: mínimo de 44 × 44 px no mobile e no tablet; no desktop, mínimo de 24 × 24 px, preferencialmente 36 px. Estados comuns: normal, hover, foco, pressionado e, quando aplicável, desabilitado.

### Header/Toolbar

- **Função:** identificar o produto e reunir ações globais.
- **Anatomia:** `<header>` com o nome "regex-lab" e as ações **Exemplos**, **Copiar**, **Compartilhar** e **Limpar**. No mobile, as ações ficam em um painel não modal aberto por "Ações", com `aria-expanded` e `aria-controls`.
- **Exemplos:** datas, e-mails fictícios (`pessoa@example.com`), CEP e números. Carrega padrão, flags e texto; pede confirmação se houver alterações do usuário.
- **Copiar:** opções "Regex literal" e "Código JavaScript", com escape correto dos delimitadores e das strings.
- **Compartilhar:** gera e copia o link atual, informando que ele contém o texto de teste.
- **Limpar:** apaga padrão, texto e substituição e restaura as flags padrão. Pede confirmação em `<dialog>` modal se houver conteúdo.
- **Estados:** normal, menu aberto, copiado ("Copiado!") e falha na cópia (exibe um campo selecionável com o conteúdo). Copiar fica desabilitado quando não há padrão.
- **Acessibilidade:** diálogos retêm o foco, fecham com Esc e devolvem o foco ao acionador. Confirmações são anunciadas por `role="status"`. Menus navegam com setas, Home e End.

### PatternEditor

- **Função:** editar a expressão regular e suas flags.
- **Anatomia:** rótulo "Padrão", delimitadores `/` fixos e não editáveis, entrada de uma linha com camada espelhada de coloração, seis toggles **g, i, m, s, u, y** e mensagem de validação. Flag inicial: `g`.
- **Coloração:** grupos em âmbar, quantificadores em laranja, classes em violeta, âncoras em azul, escapes em cinza claro e literais na cor primária. A camada colorida e a entrada compartilham fonte, padding e rolagem; textos longos geram rolagem horizontal somente dentro do campo.
- **Flags:** g = global; i = ignorar maiúsculas e minúsculas; m = multilinha; s = ponto inclui quebras de linha; u = Unicode; y = busca aderente (`lastIndex`). Cada flag tem tooltip em português, visível também com foco.
- **Estados:** vazio, válido ("Padrão válido") e inválido. Exibir erro inline abaixo do campo, como "Erro na posição 8: grupo não fechado", e marcar o trecho com sublinhado ondulado. Obter a posição pelo analisador quando o navegador não a informar; se não for possível determiná-la, mostrar apenas a mensagem.
- **Acessibilidade:** flags usam `aria-pressed="true|false"` e nome acessível por extenso; a flag ativa também exibe ✓. O erro usa `role="alert"`, atualizado após o debounce; o campo recebe `aria-invalid="true"` e `aria-describedby` apontando para a mensagem. A camada decorativa recebe `aria-hidden="true"`.

### TestTextEditor

- **Função:** receber o texto em que a expressão será aplicada.
- **Anatomia:** rótulo "Texto de teste", `<textarea>` e contador de caracteres e linhas.
- **Estados:** vazio, preenchido e texto grande. Acima de 100.000 caracteres, avisar que a avaliação pode demorar, sem truncar o texto.
- **Acessibilidade:** usar `spellcheck="false"`, `autocapitalize="off"` e `autocomplete="off"`. Ligar o contador ao campo por `aria-describedby`, sem anunciá-lo a cada tecla. Tab sai do editor normalmente.

### MatchHighlighter

- **Função:** mostrar o texto com as correspondências destacadas.
- **Anatomia:** painel "Resultado", contador e `<pre>` somente leitura com quebra de linha; cada match é um `<mark>`. No tablet e no desktop, a lista de matches fica abaixo.
- **Marcação:** alternar fundo e sublinhado de 2 px entre âmbar e laranja. Ímpares têm sublinhado contínuo; pares, tracejado. Adicionar a cada match um pequeno número em `aria-hidden`, tratado como texto não selecionável. Ao copiar, usar um manipulador que copie somente o texto original.
- **Sincronia:** hover ou foco em um match destaca o item correspondente da lista, e vice-versa. Ativar um item da lista rola até o destaque e o seleciona; no mobile, abre a aba Resultado e move o foco para o painel.
- **Estados:** normal, sincronizado, selecionado (contorno adicional), desatualizado e estados vazios.
- **Acessibilidade:** número e estilo do sublinhado complementam a cor. Match vazio aparece como "∅", com descrição acessível "correspondência vazia". Inserir conteúdo do usuário apenas como nós de texto. Os destaques não entram individualmente na ordem do Tab; a navegação por teclado ocorre pela lista. Contador com `aria-live="polite"`, atualizado somente após estabilizar.

### MatchList

- **Função:** detalhar cada correspondência e seus grupos.
- **Anatomia:** lista ordenada; cada item tem um botão com índice (a partir de #1), trecho encontrado e posições inicial e final. Abaixo, mostrar grupos numerados (`$1`, `$2`) e nomeados (por exemplo, `ano ($1)`). Grupos que não participaram exibem "não capturado".
- **Limite:** renderizar no máximo **500** matches, na lista e nos destaques. Ao detectar o 501º, o worker interrompe a coleta e a interface informa "Exibindo os primeiros 500 matches; há mais correspondências".
- **Estados:** normal, sincronizado, selecionado, vazio e limitado.
- **Acessibilidade:** o item selecionado usa `aria-current="true"` e contorno. A lista tem um único ponto de Tab, com tabindex móvel; setas cima/baixo, Home e End movem entre itens, e Enter/Espaço ativa.

### ReplacePreview (opcional)

- **Função:** mostrar a substituição sem alterar o texto original.
- **Anatomia:** campo "Substituição (opcional)" no painel do padrão (no mobile, na aba Texto). Quando preenchido, o resultado oferece **Texto** e **Substituído**. Aceitar `$1`, `$<nome>`, `$&` e `$$`, conforme JavaScript.
- **Estados:** oculto com campo vazio, disponível e indisponível em caso de erro ou timeout. Sem `g`, substituir apenas a primeira ocorrência.
- **Acessibilidade:** campo com rótulo e descrição dos símbolos; alternância por botões com `aria-pressed`. Executar a substituição no mesmo worker.

### ExplanationFooter

- **Função:** explicar o padrão e as flags em português.
- **Anatomia:** `<footer>` com botão "Explicação do padrão" e lista de definição em duas colunas: token em fonte monoespaçada → explicação. Começa recolhida no mobile e aberta no tablet e no desktop, salvo preferência salva.
- **Sincronia:** hover ou foco em uma linha marca o token correspondente no editor de padrão com contorno e sublinhado. Posicionar o cursor no padrão destaca a linha correspondente.
- **Estados:** aberta, recolhida, vazia ("Digite um padrão para ver a explicação") e inválida.
- **Acessibilidade:** botão com `aria-expanded` e `aria-controls`; conteúdo recolhido fica fora da navegação. As linhas têm tabindex móvel e navegação por setas.

### Tabs mobile

- **Função:** alternar entre Texto, Resultado e Matches abaixo do padrão.
- **Anatomia:** três abas de mesma largura; Matches mostra a contagem. A aba inicial é **Resultado**, para exibir o exemplo carregado.
- **Estados:** ativa (sublinhado âmbar de 3 px e peso maior), inativa, hover e foco. Preservar cursor e conteúdo ao trocar.
- **Acessibilidade:** usar `role="tablist"`, `role="tab"` e `role="tabpanel"`, com `aria-selected`, `aria-controls` e `aria-labelledby`. Setas esquerda/direita, Home e End ativam as abas; somente a aba ativa entra na ordem do Tab. Painéis inativos ficam `hidden`.

### Estados do resultado

| Estado | Apresentação |
| --- | --- |
| Sem padrão | "Digite um padrão ou escolha um exemplo." Não buscar matches com padrão vazio. |
| Sem texto | "Digite ou cole um texto de teste." Se o padrão aceitar texto vazio, processar e mostrar esse match. |
| Calculando | Indicador discreto e `aria-busy="true"` no painel. |
| Sem match | "Nenhuma correspondência encontrada. Revise o padrão, as flags ou o texto." |
| Inválido | Erro inline no padrão; manter o último resultado válido com o aviso **"Resultado anterior — corrija o padrão"**, sem reduzir a opacidade, para preservar o contraste. |
| Lento | "A busca excedeu o tempo limite. Simplifique o padrão ou reduza o texto." Oferecer "Tentar novamente" e identificar qualquer resultado preservado como anterior. |

## 6. Comportamento

- **Debounce:** avaliar **120 ms** após a última alteração de padrão, flags, texto ou substituição. Aguardar o fim da composição de texto (IME). Numerar as requisições e descartar respostas antigas; cancelar e recriar o worker se uma avaliação ocupada ficar obsoleta.
- **Web Worker:** inicializar o worker antes da primeira avaliação e executar nele matches, grupos e substituição. O worker envia um sinal ao começar; a partir dele, contar **50 ms**. Se exceder, chamar `terminate()` e recriar o worker, protegendo a interface contra backtracking catastrófico. Não repetir automaticamente após timeout. Usar um prazo adicional de segurança de 1 s desde o envio para falhas de inicialização ou comunicação.
- **Sem suporte a worker:** informar que o navegador é incompatível; não executar a regex na thread principal.
- **Matches vazios:** após um match vazio, avançar o índice, considerando pares substitutos com `u`, para evitar loops infinitos. Sem `g` e sem `y`, retornar no máximo uma ocorrência.
- **URL:** guardar padrão, flags, texto e substituição no fragmento, como `#p=...&f=g&t=...&r=...`, usando `URLSearchParams` e `history.replaceState`, sem criar uma entrada no histórico por tecla. O fragmento não é enviado ao servidor, mas quem recebe o link consegue ler todo o conteúdo.
- **Prioridade:** a URL prevalece sobre os valores iniciais; sem parâmetros, carregar o exemplo de datas. Ignorar flags desconhecidas e reagir a alterações externas de `hashchange`. Acima de 8.000 caracteres, avisar que o link pode não funcionar e não gerar um link truncado; para compartilhar, manter a edição local e não sobrescrever silenciosamente o fragmento com dados incompletos.
- **localStorage:** salvar apenas preferências na chave `rl-preferences`: estado da explicação, por faixa de tela, e última aba mobile. Não persistir o texto do usuário nesse armazenamento. Usar `try/catch`; se indisponível, seguir com os valores padrão.
- **Atalhos:** Ctrl/Cmd+Enter avalia imediatamente; Alt+1, Alt+2 e Alt+3 focam padrão, texto e resultado (no mobile, abrem a aba correspondente); Esc fecha menus e diálogos. Preservar copiar, colar, desfazer e seleção nativos nos editores. Documentar os atalhos em um botão de ajuda no cabeçalho e indicar `aria-keyshortcuts`.
- **Ordem de foco no desktop e no tablet:** "Pular para o padrão" → cabeçalho → padrão → flags → substituição → texto de teste → controles do resultado → lista de matches → explicação. Manter o DOM nessa ordem e posicionar os painéis com CSS Grid.
- **Mesma ordem lógica:** ao entrar ou sair do mobile, mover o campo de substituição no DOM entre o painel do padrão e a aba Texto, preservando seu valor, para que a ordem do DOM acompanhe a ordem de foco.
- **Ordem de foco no mobile:** "Pular para o padrão" → Ações → padrão → flags → abas → conteúdo da aba ativa (texto e substituição, resultado ou lista) → explicação.
- **Foco e rolagem:** não forçar foco ao abrir um link. Usar `scroll-padding` para que barras fixas não cubram o elemento focado.
- **Movimento:** transições de até 150 ms. Com `prefers-reduced-motion: reduce`, remover transições e animações e usar rolagem instantânea; caso contrário, a rolagem até um match pode ser suave.
- **Cores forçadas:** em `forced-colors: active`, manter sublinhados e contornos de foco com as cores do sistema.
