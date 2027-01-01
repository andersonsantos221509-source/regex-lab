# Especificação do motor de explicação de expressões regulares

## 1. Objetivo e escopo

Este documento especifica o motor do **regex-lab** que transforma uma expressão regular em uma explicação em português do Brasil. É apenas uma especificação: o pseudocódigo apresentado não deve ser interpretado como implementação.

O regex-lab é um playground de regex ao vivo e independente, com destaque colorido, visualização de grupos de captura, explicação em português e execução em Web Worker com tempo limite. O motor atende à parte de explicação e fornece posições e dados de grupos para as outras partes da interface.

- **Dialeto:** JavaScript RegExp (ECMAScript), conforme o ambiente em que o site é executado. Modo padrão com as extensões de compatibilidade do Anexo B, modo Unicode (`u`) e modo de conjuntos Unicode (`v`).
- **Funcionamento:** determinístico e local. Não é necessário chamar um modelo de IA nem um serviço externo.
- **Limite:** o motor apenas explica o padrão. A procura de correspondências no texto de teste continua no Web Worker existente.
- **Sintaxe considerada:** literais, escapes, grupos, referências, alternância, quantificadores, classes, propriedades Unicode, âncoras, modificadores locais e flags. Sintaxe de outros dialetos, como grupos atômicos `(?>a)` e quantificadores possessivos `a++`, não faz parte do JavaScript e é tratada como inválida.
- **Recursos recentes:** modificadores locais `(?i:...)`, a flag `v` e nomes de grupos repetidos em alternativas mutuamente exclusivas devem ser explicados se o ambiente os aceitar. A compatibilidade final é verificada pelo motor nativo.

### 1.1 Interface pública

`explain(pattern[, flags[, opções]]) -> string`

| Parâmetro | Descrição |
|---|---|
| `pattern` | Texto do padrão. Não pode ser de outro tipo. A string vazia é válida. |
| `flags` | Texto opcional com as flags. Ausente equivale a nenhuma flag. |
| `opções.formato` | `automatico` (padrão), `bruto` ou `literal`. |
| `opções.modo` | `curto` (padrão) ou `detalhado`. |

A função devolve sempre uma string: a explicação ou uma mensagem de erro amigável. A interface também pode usar uma função complementar, `analisar`, que devolve a AST, a tabela de grupos, os avisos e os diagnósticos estruturados. Ambas usam o mesmo fluxo.

## 2. Algoritmo de tokenização e análise

### 2.1 Fornecimento das flags

As flags precisam ser conhecidas antes da tokenização, porque `u` e `v` mudam o significado de vários trechos.

1. **Flags separadas:** `pattern = abc` e `flags = gi`. É o formato preferido para a interface, que pode oferecer uma caixa para cada flag.
2. **Literal:** `pattern = /abc/gi`. O corpo é `abc` e as flags são `gi`.
3. **Formato `bruto`:** todo o conteúdo de `pattern` é o padrão. Use quando o usuário informar as flags em um campo separado.
4. **Formato `literal`:** exige os delimitadores. Se faltarem, gera erro de entrada.
5. **Formato `automatico`:** reconhece um literal somente quando todas as condições abaixo forem verdadeiras:
   - o texto começa com `/` e tem pelo menos dois caracteres;
   - existe outra `/`, e a **última** `/` do texto não está escapada por um número ímpar de barras invertidas consecutivas;
   - o sufixo depois dessa última barra está vazio ou contém somente letras ASCII;
   - essa última barra é também a primeira barra não escapada encontrada fora de uma classe, contando a partir do segundo caractere. Para verificar as classes, considera-se `v` se o sufixo ou as flags separadas contiverem `v`.

Se as condições automáticas não forem atendidas, a entrada inteira é tratada como padrão bruto. Assim, `/abc` e `a/b` são padrões brutos. Já `/abc/` é o literal do padrão `abc`, sem flags. Como há ambiguidade inevitável (por exemplo, `/abc/gi` também poderia ser um padrão bruto), a interface deve usar o formato `bruto` quando oferecer campos separados e o formato `literal` quando oferecer um único campo para literais.

- Em um literal, preserve `\/` no corpo do padrão. O analisador o interpreta como `/`, e manter o trecho original preserva as posições.
- Se o literal trouxer flags **e** o argumento `flags` também não estiver vazio, gere `CONFLITO_FLAGS`. Não combine nem escolha uma das fontes silenciosamente. Se apenas uma fonte tiver flags, use essa fonte.
- As flags diferenciam maiúsculas de minúsculas. Espaços não são removidos.
- Valide cada flag na ordem em que aparece: flag desconhecida, flag repetida ou combinação `u` com `v`.

| Flag | Significado a explicar |
|---|---|
| `d` | Disponibiliza os índices de início e fim da correspondência e dos grupos capturados, na propriedade `indices` do resultado. Não altera o texto reconhecido. |
| `g` | Busca todas as correspondências, em vez de parar na primeira. |
| `i` | Ignora diferenças entre maiúsculas e minúsculas. |
| `m` | Faz `^` e `$` reconhecerem também o início e o fim de cada linha. |
| `s` | Faz o ponto (`.`) aceitar também quebras de linha. |
| `u` | Ativa a interpretação Unicode por ponto de código e a sintaxe estrita. |
| `y` | Exige que a correspondência comece exatamente na posição atual de busca. |
| `v` | Ativa o modo Unicode com operações de conjuntos, classes aninhadas e listas de strings. |

Exiba as flags sempre na ordem `g, i, m, s, u, v, y, d`, independentemente da ordem de entrada.

### 2.2 Posições

- Converta a entrada em uma sequência de pontos de código Unicode. Um emoji como 😀 conta como uma posição.
- Internamente, `inicio` é inclusivo e `fim` é exclusivo, começando em 0.
- Para o usuário, some 1 à posição, mostrando valores a partir de 1.
- As posições dos tokens referem-se ao **corpo do padrão**, sem os delimitadores do literal. Ao mostrar um erro, some o deslocamento de abertura `/`, se houver, para apontar para a entrada original.
- Para destacar texto na interface JavaScript, mantenha também um mapa de pontos de código para índices UTF-16, usados pelos campos de texto do navegador.

### 2.3 Estrutura dos tokens e da AST

Tokens e nós compartilham os campos abaixo. Os tokens são a saída da leitura léxica; os nós são a árvore montada pelo analisador.

| Campo | Significado |
|---|---|
| `tipo` | Categoria principal, por exemplo `LITERAL`, `GRUPO`, `CLASSE`, `QUANTIFICADOR` ou `ANCORA`. |
| `subtipo` | Variação dentro da categoria, como `captura`, `nao_captura` ou `digito`. |
| `lexema` | Trecho original do token, incluindo escapes. No grupo, o lexema do nó agrupado é o trecho completo. |
| `valor` | Conteúdo decodificado ou nome interpretado; nulo quando não se aplica. |
| `inicio`, `fim` | Intervalo do elemento no corpo do padrão. Ao associar um quantificador, `fim` passa a incluir o quantificador, e `lexema` continua contendo apenas o átomo original. |
| `filhos` | Lista ordenada de nós internos; vazia para elementos simples. |
| `quantificador` | Nulo ou registro com `minimo`, `maximo` (nulo para infinito), `preguicoso`, `lexema`, `inicio` e `fim`. O próprio token de quantificador também guarda esse registro em `dados`. |
| `dados` | Informações específicas: número e nome do grupo, negação da classe, direção da verificação, propriedade Unicode, flags locais ou operação de conjuntos. |

Tipos exclusivos da AST: `RAIZ`, `SEQUENCIA` e `ALTERNANCIA`. A raiz guarda também as flags e a tabela de grupos. Cada grupo capturado registra número, nome opcional, intervalos do grupo e caminho na árvore, permitindo sincronizar o painel de grupos de captura.

### 2.4 Catálogo de tokens

| Tipo | Subtipos e sintaxe |
|---|---|
| `LITERAL` | Caractere comum; caractere de controle; escape de pontuação (`\.`, `\\`, `\/`, `\*` etc.); `\n`, `\r`, `\t`, `\f`, `\v`, `\0`; controle `\cA`; hexadecimal `\xNN`; Unicode `\uHHHH` e `\u{...}`. |
| `CLASSE_PREDEFINIDA` | `\d`, `\D`, `\w`, `\W`, `\s`, `\S` e ponto `.` fora de classe. |
| `PROPRIEDADE_UNICODE` | `\p{...}` e `\P{...}` com `u` ou `v`. |
| `ANCORA` | `^`, `$`, `\b` fora de classe e `\B` fora de classe. |
| `ABRE_GRUPO` | `(`, `(?:`, `(?<nome>`, `(?=`, `(?!`, `(?<=`, `(?<!` e modificadores `(?i:`, `(?i-m:`, `(?-s:`. |
| `FECHA_GRUPO` | `)` fora de classe. |
| `REFERENCIA` | Numérica `\1`, `\12` etc.; nomeada `\k<nome>`. Guarde o número ou nome em `valor`. |
| `ALTERNANCIA` | `\|` fora de classe. |
| `QUANTIFICADOR` | `*`, `+`, `?`, `{n}`, `{n,}`, `{n,m}`, cada um opcionalmente seguido de `?`. |
| `CLASSE` | Classe positiva ou negada (`^` logo após `[`). Seus `filhos` são literais, classes predefinidas, propriedades, intervalos e, com `v`, operações de conjuntos. |
| `INTERVALO` | Elemento interno de classe, com dois filhos: início e fim. |
| `OPERACAO_CONJUNTO` | Com `v`: união, interseção `&&` ou subtração `--`. |
| `STRINGS_CLASSE` | Com `v`: `\q{ab\|cd}` dentro de uma classe. |
| `FIM` | Marcador final, com `inicio = fim = tamanho do padrão`. |


### 2.5 Preparação para referências antecipadas

Uma referência numérica ou nomeada pode aparecer antes do grupo a que se refere, e sua interpretação depende dos grupos existentes em todo o padrão. Faça uma varredura preparatória linear, antes da tokenização principal, apenas para coletar:

- a quantidade total de grupos de captura, incluindo os nomeados;
- se existe pelo menos um grupo nomeado.

Essa varredura ignora caracteres escapados e o conteúdo de classes, respeitando classes aninhadas quando `v` estiver ativo. Ela não valida toda a sintaxe. A numeração definitiva e os nomes são registrados na análise sintática.

### 2.6 Varredura principal

O tokenizador principal é uma máquina de estados de passagem única, da esquerda para a direita. Os estados são `NORMAL`, `ESCAPE`, `CLASSE`, `GRUPO` e `QUANTIFICADOR`. Ler um token composto pode consumir vários caracteres consecutivos; o cursor nunca volta para reler um token já emitido. Uma tentativa local, como verificar se `{` inicia um quantificador, limita-se ao conteúdo daquele candidato.

1. Comece no estado `NORMAL`, com cursor 0 e lista vazia.
2. Marque o início do token. Se o cursor chegou ao fim, emita `FIM`.
3. Conforme o caractere atual:
   - **Barra invertida:** entre em `ESCAPE` e leia o escape completo (seção 2.7).
   - **`[`:** entre em `CLASSE` e leia a classe completa (seção 2.8).
   - **`(`:** entre em `GRUPO`, identifique o prefixo mais específico e emita `ABRE_GRUPO`. Diferencie `(?<=` e `(?<!` de grupos nomeados `(?<nome>`.
   - **`)`:** emita `FECHA_GRUPO`.
   - **`|`:** emita `ALTERNANCIA`.
   - **`^` ou `$`:** emita a âncora correspondente.
   - **`.`:** emita a classe predefinida “qualquer caractere”.
   - **`*`, `+`, `?`:** entre em `QUANTIFICADOR`.
   - **`{`:** tente ler um quantificador numérico. No modo padrão, uma chave que não forma quantificador é literal. Com `u` ou `v`, é erro.
   - **`}` ou `]`:** literal no modo padrão; erro com `u` ou `v`.
   - **Qualquer outro caractere:** emita `LITERAL`. Espaços também são literais, pois o JavaScript não possui modo que ignore espaços no padrão.
4. Volte ao estado `NORMAL` após cada token completo.

**Leitura de quantificadores:**

- `*` → mínimo 0, máximo infinito.
- `+` → mínimo 1, máximo infinito.
- `?` → mínimo 0, máximo 1.
- `{n}` → mínimo e máximo iguais a `n`.
- `{n,}` → mínimo `n`, máximo infinito.
- `{n,m}` → mínimo `n`, máximo `m`.
- Use somente dígitos ASCII, sem espaços. Zeros à esquerda são aceitos numericamente, por exemplo `a{01}`.
- Se o próximo caractere for `?`, consuma-o e marque `preguicoso = verdadeiro`. Apenas um `?` pertence a esse sufixo.
- Se o formato for reconhecido e o mínimo for maior que o máximo, gere `QUANTIFICADOR_INVERTIDO`, mesmo no modo padrão.
- Números muito grandes não devem causar estouro: limite a comparação à quantidade de dígitos de entrada e mantenha o valor como decimal textual ou inteiro de precisão arbitrária.

**Leitura de grupos:**

- Nomes de grupos seguem as regras de identificadores do ECMAScript: primeira posição aceita letra, `$`, `_` e outros caracteres válidos para início de identificador Unicode; as demais aceitam também dígitos. Escapes Unicode em nomes são decodificados antes da comparação.
- Um nome vazio ou inválido gera `NOME_GRUPO_INVALIDO`.
- Modificadores locais aceitam apenas `i`, `m` e `s`, sem repetição e sem ativar e desativar a mesma flag ao mesmo tempo. O grupo não é de captura.
- `(?<` seguido de texto que não seja `=` ou `!` inicia grupo nomeado.

### 2.7 Escapes

Se a barra invertida estiver no fim da entrada, gere `ESCAPE_INCOMPLETO`. Caso contrário, leia o caractere seguinte.

| Escrita | Interpretação |
|---|---|
| `\n`, `\r`, `\t`, `\f`, `\v` | Quebra de linha, retorno de carro, tabulação, avanço de página e tabulação vertical. |
| `\0` não seguido de dígito | Caractere nulo, U+0000. |
| `\c` seguido de letra ASCII | Caractere de controle. O código é o da letra maiúscula convertido para seu valor módulo 32. |
| `\xNN` | Exatamente dois dígitos hexadecimais. |
| `\uHHHH` | Exatamente quatro dígitos hexadecimais. |
| `\u{H...}` | Com `u` ou `v`, um ou mais dígitos hexadecimais, com valor máximo U+10FFFF. |
| `\d`, `\D`, `\w`, `\W`, `\s`, `\S` | Classes predefinidas, dentro ou fora de `[...]`. |
| `\p{...}`, `\P{...}` | Propriedade Unicode com `u` ou `v`. Sem essas flags, `\p` e `\P` são as letras `p` e `P`, e o restante segue a leitura normal. |
| `\b` | Âncora de limite de palavra fora de classe; retrocesso U+0008 dentro de classe. |
| `\B` | Âncora de não limite de palavra fora de classe. Dentro de classe, é literal `B` no modo padrão e erro nos modos Unicode. |
| `\1` a `\9...` | Fora de classe, consuma todos os dígitos consecutivos. Se o número estiver entre 1 e o total de capturas, é referência. |
| `\k<nome>` | Referência nomeada com `u` ou `v`, ou quando o padrão contém grupos nomeados. Caso não haja grupos nomeados no modo padrão, `\k` representa a letra `k`. |
| `\q{...}` | Lista de strings, somente dentro de classe com `v`. |
| Pontuação escapada | O próprio caractere, quando o escape for permitido. Com `u` ou `v`, apenas os escapes definidos pelo ECMAScript são aceitos; por exemplo, `\-` é permitido dentro de classe, mas não fora dela. |

Com `u` ou `v`, informe erro para escape incompleto, valor Unicode acima de U+10FFFF, propriedade desconhecida ou referência inexistente. A validade do nome de uma propriedade Unicode deve ser confirmada pelo motor nativo.

No modo padrão, o JavaScript aceita algumas formas antigas. Preserve esse comportamento e registre um aviso `SINTAXE_LEGADA`:

- `\xZ` corresponde ao texto `xZ`; `\u12` corresponde ao texto `u12`. Nesses casos, emita como literal apenas a letra `x` ou `u` e continue a leitura principal a partir do caractere seguinte.
- `\c` sem letra válida corresponde a uma barra invertida literal; o `c` seguinte continua disponível para a leitura.
- Fora de classe, uma referência numérica maior que o total de capturas é interpretada como escape octal antigo, se começar com dígito de 1 a 7, ou como dígito literal, nos casos 8 e 9. O mesmo tratamento octal se aplica a dígitos dentro de classes.
- `\a` corresponde à letra `a` no modo padrão.

Em modos Unicode, uma sequência de duas unidades UTF-16 escritas como escapes `\uD83D\uDE00` representa um único ponto de código quando formam um par substituto. A tokenização pode emitir os dois escapes e a fase de montagem deve uni-los em um literal, preservando o intervalo original. Uma unidade substituta isolada permanece como unidade isolada e deve ser descrita por seu código.

Sem `u` ou `v`, o ponto corresponde a uma unidade de código UTF-16; com essas flags, corresponde a um ponto de código Unicode. O modo detalhado deve mencionar essa diferença.

### 2.8 Classes de caracteres

1. Ao encontrar `[`, consuma-o. Se o próximo caractere for `^`, marque a classe como negada.
2. Se o próximo caractere for `]`, feche a classe imediatamente. No JavaScript, `[]` é uma classe vazia que nunca corresponde, e `[^]` corresponde a qualquer unidade ou ponto de código, conforme as flags.
3. Leia os elementos até encontrar o `]` de fechamento. Dentro da classe, `*`, `+`, `?`, `(`, `)`, `|`, `$` e `.` são, em geral, literais. Com `v`, alguns desses sinais precisam de escape fora de posições permitidas; a validação nativa confirma esses casos.
4. Um `^` que não esteja logo após a abertura é literal.
5. Um hífen no início ou no fim da classe é literal. Entre dois caracteres, forma um intervalo inclusivo.
6. Compare os pontos de código do intervalo. Se o início for maior que o fim, como em `[z-a]`, gere `INTERVALO_INVALIDO`.
7. Depois de um intervalo, outro hífen não inicia automaticamente um novo intervalo: em `[a-c-e]`, no modo padrão, a classe contém o intervalo de `a` a `c`, o hífen e a letra `e`.
8. Se uma extremidade for uma classe predefinida, como em `[\d-z]`, gere erro nos modos Unicode. No modo padrão, descreva os elementos e o hífen literal, com aviso de compatibilidade.
9. Se a entrada terminar antes do fechamento, gere `COLCHETE_NAO_FECHADO`, apontando para a abertura.

**Flag `v`:**

- Use uma pilha de classes para ler classes aninhadas, como `[[a-z]--[aeiou]]`.
- Reconheça `&&` como interseção e `--` como subtração antes de tratar um hífen simples.
- Em cada nível, a classe usa uma única forma: união, interseção ou subtração. Não misture operadores diferentes no mesmo nível sem aninhar classes.
- Interseção e subtração exigem operandos nos dois lados. Intervalos usados como operandos dessas operações devem estar em uma classe aninhada.
- `\q{...}` representa alternativas de strings, incluindo strings vazias ou com vários caracteres. Separe as alternativas somente nas barras verticais não escapadas.
- Gere erro se uma classe aninhada não for fechada, apontando para a mais interna.

### 2.9 Montagem da AST com pilha

A precedência, da maior para a menor, é: átomo ou grupo, quantificador, concatenação e alternância. Por exemplo, `ab|cd+` significa `ab` ou `c` seguido de um ou mais `d`.

Use uma pilha de contextos. Cada contexto contém: tipo do grupo, nó de abertura, número e nome, sequência atual e lista de alternativas concluídas. A base da pilha é a raiz.

1. Empilhe o contexto da raiz.
2. Para cada token, considere o contexto do topo:
   - **Abertura de grupo:** se for captura, incremente o contador de capturas, começando em 1. Grupos não capturantes, verificações e modificadores não recebem número. Empilhe um novo contexto.
   - **Fechamento de grupo:** se o topo for a raiz, gere `PARENTESE_EXCEDENTE`. Caso contrário, finalize o contexto, desempilhe-o e adicione o grupo à sequência do contexto anterior.
   - **Alternância:** salve a sequência atual como uma alternativa e inicie uma sequência vazia. Alternativas vazias são válidas.
   - **Quantificador:** associe-o ao último elemento da sequência atual, conforme a seção 2.10.
   - **Átomo:** adicione-o à sequência atual.
   - **Fim:** se restarem grupos abertos, gere `PARENTESE_NAO_FECHADO`, apontando para o grupo aberto mais interno. Caso contrário, finalize a raiz.
3. Ao finalizar um contexto, transforme uma única alternativa em sua sequência ou átomo; com várias alternativas, crie um nó `ALTERNANCIA`. Uma sequência com um único elemento pode ser substituída por esse elemento.

A numeração segue a ordem dos parênteses de abertura. Em `((a)b)(c)`, o grupo externo é 1, `(a)` é 2 e `(c)` é 3.

### 2.10 Associação de quantificadores

- O quantificador se aplica **somente ao átomo imediatamente anterior na mesma sequência**. Em `ab+`, repete-se apenas `b`; em `(ab)+`, repete-se o grupo `ab`.
- Se não houver átomo anterior, como em `*a`, `(+a)` ou `a|*`, gere `QUANTIFICADOR_SEM_ALVO`.
- Se o átomo anterior já tiver quantificador, como em `a**` ou `a++`, gere `QUANTIFICADOR_REPETIDO`. Para repetir novamente, o elemento precisa estar agrupado: `(?:a+)+`.
- Âncoras e verificações para trás não podem receber quantificadores. Verificações para frente podem recebê-los apenas no modo padrão; com `u` ou `v`, são erro.
- O sufixo preguiçoso `?` pertence ao próprio quantificador e não constitui um segundo quantificador.
- Quantificador com máximo 0, como `a{0}`, é válido: descreva que o elemento não deve ocorrer.

Após montar a árvore, resolva as referências pela tabela de grupos e valide nomes duplicados. Nomes iguais são permitidos somente quando os grupos estão em ramos diferentes de uma mesma alternância, de modo que não possam participar juntos da mesma correspondência. Em qualquer outro caso, gere `GRUPO_NOMEADO_DUPLICADO`.

## 3. Modelos de frases em português

### 3.1 Convenções

- Os marcadores entre chaves nesta seção são substituídos pelo conteúdo correspondente.
- Mostre caracteres e textos entre aspas curvas: “a”. Caracteres invisíveis usam seu nome, como “tabulação”.
- A primeira letra da resposta final, mesmo após colchetes de abertura, deve ser maiúscula, sem alterar o conteúdo citado, e a resposta termina com pontuação adequada.
- Frases internas permanecem em minúsculas.
- O símbolo `{conteúdo}` é a descrição recursiva dos filhos.

### 3.2 Literais, classes predefinidas e propriedades

| Elemento | Singular | Plural usado com quantificadores | Gênero |
|---|---|---|---|
| Caractere literal `a` | o caractere “a” | caracteres “a” | masculino |
| Espaço comum isolado | um espaço comum | espaços comuns | masculino |
| Texto literal agrupado na renderização | o texto “abc” | textos “abc” | masculino |
| `\.` e outros sinais escapados | o caractere “.” | caracteres “.” | masculino |
| `\n` | uma quebra de linha (LF) | quebras de linha (LF) | feminino |
| `\r` | um retorno de carro (CR) | retornos de carro (CR) | feminino |
| `\t` | uma tabulação | tabulações | feminino |
| `\f` | um avanço de página | avanços de página | feminino |
| `\v` | uma tabulação vertical | tabulações verticais | feminino |
| `\0`, `\cA`, retrocesso | o caractere de controle “{nome ou código}” | caracteres de controle “{nome ou código}” | masculino |
| `\xNN`, `\uHHHH`, `\u{...}` | o caractere “{decodificado}” (U+{código}) | caracteres “{decodificado}” (U+{código}) | masculino |
| `\d` | um dígito de 0 a 9 | dígitos de 0 a 9 | masculino |
| `\D` | um caractere que não é dígito de 0 a 9 | caracteres que não são dígitos de 0 a 9 | masculino |
| `\w` | um caractere de palavra (letra ASCII, dígito ou sublinhado) | caracteres de palavra (letras ASCII, dígitos ou sublinhado) | masculino |
| `\W` | um caractere que não é de palavra | caracteres que não são de palavra | masculino |
| `\s` | um espaço em branco | espaços em branco | masculino |
| `\S` | um caractere que não é espaço em branco | caracteres que não são espaços em branco | masculino |
| `.` sem `s` | um caractere qualquer, exceto quebra de linha | caracteres quaisquer, exceto quebras de linha | masculino |
| `.` com `s` | um caractere qualquer, incluindo quebra de linha | caracteres quaisquer, incluindo quebras de linha | masculino |
| `\p{L}` | uma letra Unicode | letras Unicode | feminino |
| `\p{N}` | um número Unicode | números Unicode | masculino |
| `\p{propriedade}` | um caractere com a propriedade Unicode “{propriedade}” | caracteres com a propriedade Unicode “{propriedade}” | masculino |
| `\P{propriedade}` | um caractere sem a propriedade Unicode “{propriedade}” | caracteres sem a propriedade Unicode “{propriedade}” | masculino |

Para elementos cuja descrição singular acima começa com artigo, remova o artigo ao aplicar um quantificador e use a coluna plural. `\d` com `+` fica “um ou mais dígitos de 0 a 9”.

Observações para o modo detalhado:

- Sem modificadores especiais, `\d` reconhece apenas os dígitos ASCII de 0 a 9. Para dígitos de outros sistemas de escrita, o usuário pode usar `\p{Nd}` com Unicode.
- Com `i` e Unicode, `\w` e os limites de palavra também podem considerar caracteres Unicode relacionados pela comparação sem distinção de caixa. Não afirme que `\w` reconhece todas as letras acentuadas.
- Espaços em branco incluem espaço comum, tabulações, quebras de linha e outros espaços Unicode.

**Classes:**

| Elemento | Modelo |
|---|---|
| Intervalo interno `a-z` | de “a” a “z” |
| Classe positiva | um caractere entre [{elemento 1}, {elemento 2} ou {elemento 3}] |
| Classe negada | um caractere que não esteja entre [{lista}] |
| Classe com um único intervalo `[a-z]` | um caractere de “a” a “z” |
| Classe vazia `[]` | uma classe vazia, que nunca corresponde |
| Classe negada vazia `[^]` | um caractere qualquer, incluindo quebra de linha |
| Interseção, flag `v` | um elemento que pertence a {conjunto A} e também a {conjunto B} |
| Subtração, flag `v` | um elemento que pertence a {conjunto A}, mas não a {conjunto B} |
| `\q{ab\|cd}` | uma das strings [{lista de strings}] |

Dentro de uma classe, descreva membros sem repetir artigos: literais aparecem entre aspas, intervalos como `de “a” a “z”`, e `\d` como “dígito de 0 a 9”. Exemplo: `[a-z0-9_]` → “um caractere entre [de “a” a “z”, de “0” a “9” ou “_”]”.

Para quantificar classes comuns, troque o início “um caractere” por “{quantidade} caracteres” e mantenha o complemento. Assim, `[^aeiou]+` → “um ou mais caracteres que não estejam entre [“a”, “e”, “i”, “o” ou “u”]”. Ajuste o verbo: singular “esteja”, plural “estejam”.

### 3.3 Grupos, referências e âncoras

| Elemento | Modelo |
|---|---|
| `(X)` | grupo de captura {n} ({descrição de X}) |
| `(?:X)` | grupo sem captura ({descrição de X}) |
| `(?<nome>X)` | grupo de captura {n}, chamado “{nome}” ({descrição de X}) |
| `(?=X)` | verifique, sem consumir caracteres, que o texto seguinte corresponde a ({descrição de X}) |
| `(?!X)` | verifique, sem consumir caracteres, que o texto seguinte não corresponde a ({descrição de X}) |
| `(?<=X)` | verifique, sem consumir caracteres, que o texto imediatamente anterior corresponde a ({descrição de X}) |
| `(?<!X)` | verifique, sem consumir caracteres, que o texto imediatamente anterior não corresponde a ({descrição de X}) |
| Modificador local | grupo sem captura, ativando {flags} e desativando {flags} ({descrição}) |
| `\1` | o mesmo texto capturado pelo grupo {n} |
| `\k<nome>` | o mesmo texto capturado pelo grupo “{nome}” ({n}) |
| `^` sem `m` | início do texto |
| `^` com `m` | início do texto ou de uma linha |
| `$` sem `m` | fim do texto |
| `$` com `m` | fim do texto ou de uma linha |
| `\b` | limite entre um caractere de palavra e outro caractere, ou a borda do texto |
| `\B` | posição que não é um limite de palavra |
| Sequência vazia | sequência vazia, que não consome caracteres |

- Grupos nomeados contam na mesma numeração dos demais grupos de captura. Em `(a)(?<ano>\d{4})(b)`, os números são 1, 2 e 3.
- Se uma referência nomeada apontar para vários grupos alternativos com o mesmo nome, diga “o mesmo texto capturado por um dos grupos chamados “{nome}” ({lista de números})”.
- No modo detalhado, acrescente após a descrição de um grupo capturante: “guarda o trecho encontrado”. Para grupos não capturantes, não é necessário acrescentar nada.
- Se a referência aparecer antes do grupo, ou se o grupo não tiver participado da correspondência, o modo detalhado informa: “se o grupo ainda não tiver capturado um trecho, esta referência corresponde a uma sequência vazia”.
- Modificadores locais afetam apenas o conteúdo do grupo. A renderização herda as flags efetivas e as restaura ao sair.
- Sem `m`, `$` corresponde ao fim do texto; não diga que ele aceita uma quebra de linha final antes do término.

### 3.4 Quantificadores, plural e gênero

| Quantificador | Modelo | Exemplo com `\d` ou outro átomo |
|---|---|---|
| Nenhum ou `{1}` | {singular} | um dígito de 0 a 9 |
| `*` ou `{0,}` | zero ou mais {plural} | zero ou mais dígitos de 0 a 9 |
| `+` ou `{1,}` | {um/uma} ou mais {plural} | um ou mais dígitos de 0 a 9 |
| `?` ou `{0,1}` | opcionalmente, {singular} | opcionalmente, um dígito de 0 a 9 |
| `{0}` | zero ocorrências de [{singular}] | zero ocorrências de [um dígito de 0 a 9] |
| `{n}`, n ≥ 2 | exatamente {n} {plural} | exatamente 3 dígitos de 0 a 9 |
| `{n,}`, n ≥ 2 | pelo menos {n} {plural} | pelo menos 2 dígitos de 0 a 9 |
| `{n,m}`, n < m | de {n} a {m} {plural} | de 2 a 5 dígitos de 0 a 9 |
| `{n,n}` | Use o modelo de `{n}` | `a{2,2}` → exatamente 2 caracteres “a” |

Regras de concordância:

- Use tabelas lexicais com formas singular e plural; não tente pluralizar automaticamente qualquer palavra.
- Apenas a quantidade 1 usa singular. Zero usa plural nas frases “zero ou mais”; `{0}` usa “zero ocorrências de [descrição do elemento]”.
- “Um ou mais” para masculinos e “uma ou mais” para femininos: `\p{L}+` → “uma ou mais letras Unicode”; `\t+` → “uma ou mais tabulações”.
- Quando o átomo for um grupo, uma verificação quantificada permitida ou qualquer construção composta, use a forma genérica: “{quantidade} ocorrências de [{descrição do átomo}]”. Para uma repetição mínima de 1 ou mais: “uma ou mais ocorrências de [...]”. Para opcional: “opcionalmente, [{descrição do átomo}]”. Para exatamente 1, use a descrição singular.
- Em classes negadas, flexione também o verbo do complemento.
- Não altere o texto literal citado: `a{3}` → “exatamente 3 caracteres “a””.

**Modo preguiçoso:** acrescente ao final da expressão quantificada “, preferindo a menor repetição possível”, seguido de vírgula se a frase continuar. Para `??`, use “opcionalmente, {singular}, preferindo não incluir esse elemento”. No modo curto, os quantificadores comuns não recebem comentário sobre repetição gulosa.

No modo detalhado:

- Guloso: “prefere consumir o máximo possível e devolve caracteres se o restante precisar”.
- Preguiçoso: “prefere consumir o mínimo possível e consome mais caracteres se o restante precisar”.
- Quantidade fixa, incluindo `{0}` e `{1}`: “a quantidade é fixa; o modo preguiçoso não altera o número de repetições”.

Um quantificador preguiçoso não significa necessariamente que a correspondência final será a menor possível em todos os casos; o restante do padrão e as âncoras também influenciam o resultado.

### 3.5 Junção de sequências e alternativas

1. **Agrupamento de literais:** na renderização, junte dois ou mais literais imprimíveis consecutivos e sem quantificador. `abc` → “o texto “abc””. Em `abc+`, junte `ab` e mantenha `c+` separado: “o texto “ab”, seguido de um ou mais caracteres “c””. Não junte caracteres de controle nem escapes numéricos que exibem código Unicode.
2. **Sequência curta:** um elemento é descrito diretamente. Até três elementos são unidos por “, seguido de ”. Se algum elemento interno já contiver uma descrição preguiçosa ou alternativa, delimite-o com colchetes para evitar ambiguidade.
3. **Sequência longa:** com quatro ou mais elementos na raiz, ou sempre no modo detalhado, use lista numerada. Cada grupo interno recebe uma sublista recuada no modo detalhado. No modo curto, grupos internos continuam em linha.
4. **Alternância:** “uma destas opções: (1) {opção A}; ou (2) {opção B}”. Preserve a ordem, pois o motor tenta as alternativas da esquerda para a direita. Se a alternância estiver dentro de uma sequência, coloque a descrição inteira entre colchetes.
5. **Alternância vazia:** descreva o ramo vazio como “sequência vazia, que não consome caracteres”.
6. **Padrão vazio:** “O padrão está vazio e corresponde a uma sequência vazia, sem consumir caracteres.”
7. **Flags:** ao final, acrescente uma linha “Flags: {descrição 1}; {descrição 2}.” Se não houver flags, omita essa linha no modo curto e escreva “Flags: nenhuma.” no detalhado.

Nos textos em linha, remova a vírgula duplicada quando duas partes se encontrarem e mantenha uma única vírgula antes de “seguido de”. Se um elemento de uma sequência em linha for uma verificação à frente ou para trás, envolva essa verificação em colchetes para delimitar seu alcance.

### 3.6 Exemplos completos

As posições nas tabelas são internas, começam em 0 e têm fim exclusivo. Os quantificadores aparecem como tokens separados; na AST, ficam associados ao átomo anterior.

#### Exemplo 1: `^\d{3}-\d{4}$`

| Token | Tipo | Posição |
|---|---|---|
| `^` | ANCORA, início | 0–1 |
| `\d` | CLASSE_PREDEFINIDA, dígito | 1–3 |
| `{3}` | QUANTIFICADOR, exatamente 3 | 3–6 |
| `-` | LITERAL | 6–7 |
| `\d` | CLASSE_PREDEFINIDA, dígito | 7–9 |
| `{4}` | QUANTIFICADOR, exatamente 4 | 9–12 |
| `$` | ANCORA, fim | 12–13 |

Após associar os quantificadores, a raiz contém cinco elementos. Saída curta:

```text
1. Início do texto
2. Exatamente 3 dígitos de 0 a 9
3. O caractere “-”
4. Exatamente 4 dígitos de 0 a 9
5. Fim do texto
```

#### Exemplo 2: `(?<ano>\d{4})-(\d{2})`

| Token | Tipo | Posição |
|---|---|---|
| `(?<ano>` | ABRE_GRUPO, nomeado, captura 1 | 0–7 |
| `\d` | CLASSE_PREDEFINIDA, dígito | 7–9 |
| `{4}` | QUANTIFICADOR | 9–12 |
| `)` | FECHA_GRUPO | 12–13 |
| `-` | LITERAL | 13–14 |
| `(` | ABRE_GRUPO, captura 2 | 14–15 |
| `\d` | CLASSE_PREDEFINIDA, dígito | 15–17 |
| `{2}` | QUANTIFICADOR | 17–20 |
| `)` | FECHA_GRUPO | 20–21 |

Saída curta:

> Grupo de captura 1, chamado “ano” (exatamente 4 dígitos de 0 a 9), seguido do caractere “-”, seguido do grupo de captura 2 (exatamente 2 dígitos de 0 a 9).

#### Exemplo 3: `[^aeiou]+?`

| Token | Tipo | Posição |
|---|---|---|
| `[^aeiou]` | CLASSE, negada; filhos: a, e, i, o, u | 0–8 |
| `+?` | QUANTIFICADOR, um ou mais, preguiçoso | 8–10 |

Saída curta:

> Um ou mais caracteres que não estejam entre [“a”, “e”, “i”, “o” ou “u”], preferindo a menor repetição possível.

#### Exemplo 4: padrão semelhante a e-mail

`^[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z]{2,})+$` com flags `i`.

| Token | Tipo | Posição |
|---|---|---|
| `^` | ANCORA, início | 0–1 |
| `[a-z0-9._%+-]` | CLASSE; intervalos a-z e 0-9; literais ., _, %, + e - | 1–14 |
| `+` | QUANTIFICADOR | 14–15 |
| `@` | LITERAL | 15–16 |
| `[a-z0-9-]` | CLASSE; intervalos a-z e 0-9; literal - | 16–25 |
| `+` | QUANTIFICADOR | 25–26 |
| `(?:` | ABRE_GRUPO, sem captura | 26–29 |
| `\.` | LITERAL, ponto escapado | 29–31 |
| `[a-z]` | CLASSE | 31–36 |
| `{2,}` | QUANTIFICADOR | 36–40 |
| `)` | FECHA_GRUPO | 40–41 |
| `+` | QUANTIFICADOR aplicado ao grupo | 41–42 |
| `$` | ANCORA, fim | 42–43 |

Saída curta:

```text
1. Início do texto
2. Um ou mais caracteres entre [de “a” a “z”, de “0” a “9”, “.”, “_”, “%”, “+” ou “-”]
3. O caractere “@”
4. Um ou mais caracteres entre [de “a” a “z”, de “0” a “9” ou “-”]
5. Uma ou mais ocorrências de [grupo sem captura (o caractere “.”, seguido de pelo menos 2 caracteres de “a” a “z”)]
6. Fim do texto

Flags: ignora diferenças entre maiúsculas e minúsculas.
```

O motor deve explicar a estrutura, sem afirmar que esse padrão valida todos os endereços de e-mail existentes.

#### Exemplo 5: alternativa e referência

Entrada: `(gato|cachorro) \1`.

Tokens: abertura de captura; literais `g`, `a`, `t`, `o`; alternância; literais de `cachorro`; fechamento; espaço literal; referência `\1`.

Saída curta:

> Grupo de captura 1 (uma destas opções: (1) o texto “gato”; ou (2) o texto “cachorro”), seguido de um espaço comum, seguido do mesmo texto capturado pelo grupo 1.

### 3.7 Contrações e acabamento

Ao unir uma sequência, use “seguido de” e contraia com o artigo inicial do próximo elemento, sem alterar textos citados:

| Início do próximo elemento | Resultado |
|---|---|
| `o caractere...` | seguido do caractere... |
| `o texto...` | seguido do texto... |
| `o mesmo texto...` | seguido do mesmo texto... |
| `a ...` | seguido da ... |
| `grupo...` | seguido do grupo... |
| `início do texto...` | seguido do início do texto... |
| `fim do texto...` | seguido do fim do texto... |
| `limite...` | seguido do limite... |
| `posição...` | seguido da posição... |

Nos demais casos, mantenha “seguido de”, como em “seguido de um dígito de 0 a 9”, “seguido de exatamente 3 dígitos de 0 a 9” e “seguido de uma ou mais letras Unicode”. Se o próximo elemento começar com uma verificação (“verifique...”), use “seguido desta verificação: {descrição}” e delimite essa descrição com colchetes.

O espaço comum literal, quando isolado ou quantificado, é descrito como “um espaço comum”; no plural, “espaços comuns”. Dentro de um texto literal agrupado, preserve o espaço entre os demais caracteres.

## 4. Tratamento de expressões inválidas

### 4.1 Estratégia de validação

1. Verifique os tipos de entrada, as opções e os limites antes de analisar.
2. Separe e valide as flags.
3. Execute a tokenização, a montagem da AST e a validação semântica próprias. Interrompa no **primeiro erro**, para não gerar uma sequência de erros derivados.
4. Compile o padrão com o construtor nativo `RegExp` do JavaScript, usando exatamente o corpo e as flags normalizadas. Apenas compile; não execute correspondências nessa etapa.
5. Combine os resultados:

| Análise própria | Motor nativo | Resultado |
|---|---|---|
| Sucesso | Sucesso | Gerar a explicação. |
| Erro | Erro | Mostrar o erro próprio, com posição e sugestão. |
| Sucesso | Erro | Mostrar `REGEX_INVALIDA`, com mensagem genérica amigável. |
| Erro de sintaxe ou recurso desconhecido | Sucesso | Mostrar que o padrão é válido no JavaScript, mas o explicador não conseguiu detalhar aquele trecho. Não classificá-lo como regex inválida. |
| Limite excedido | Qualquer resultado | Mostrar o limite excedido e interromper. |

Se a análise própria parar por erro, a compilação nativa ainda pode ser feita para distinguir os casos da tabela, desde que a entrada esteja dentro dos limites. Se as flags próprias estiverem inválidas e isso impedir a análise, valide as flags nativamente quando possível.

As mensagens nativas variam entre navegadores e normalmente não informam uma posição confiável. Por isso, não dependa do texto exato dessas mensagens para localizar o erro. Elas podem alimentar apenas um mapeamento interno de categorias; nunca as exiba diretamente.

### 4.2 Categorias, mensagens e sugestões

| Código | Exemplo | Mensagem | Sugestão |
|---|---|---|---|
| `PARENTESE_NAO_FECHADO` | `(ab` | O parêntese aberto nesta posição não foi fechado. | Adicione “)” no fim do grupo ou escreva “\(” para usar um parêntese literal. |
| `PARENTESE_EXCEDENTE` | `ab)` | Este parêntese de fechamento não corresponde a nenhum grupo aberto. | Remova “)” ou escreva “\)”. |
| `COLCHETE_NAO_FECHADO` | `[abc` | O colchete aberto nesta posição não foi fechado. | Adicione “]” para fechar a classe. |
| `QUANTIFICADOR_SEM_ALVO` | `*abc` | O quantificador “{trecho}” não tem um elemento anterior para repetir. | Coloque antes dele um caractere, uma classe ou um grupo; para o símbolo literal, use uma barra invertida. |
| `QUANTIFICADOR_REPETIDO` | `a++` | Este quantificador foi aplicado a outro quantificador. | Remova um dos quantificadores ou agrupe a expressão anterior com o prefixo de grupo sem captura; JavaScript não possui quantificadores possessivos. |
| `QUANTIFICADOR_NAO_PERMITIDO` | `^*` | Este elemento verifica uma posição e não pode ser repetido. | Remova o quantificador. |
| `INTERVALO_INVALIDO` | `[z-a]` | O intervalo de “{início}” a “{fim}” está em ordem invertida ou tem extremidades inválidas. | Coloque primeiro o caractere de menor código, como em “a-z”, ou escape o hífen para usá-lo como literal. |
| `QUANTIFICADOR_INVERTIDO` | `a{5,2}` | A quantidade mínima ({mínimo}) é maior que a máxima ({máximo}). | Ajuste os valores para que o mínimo seja menor ou igual ao máximo. |
| `ESCAPE_INCOMPLETO` | `\u12` com `u` | O escape “{trecho}” está incompleto ou inválido. | Complete o escape: use dois dígitos hexadecimais após “\x”, quatro após “\u” ou a forma Unicode permitida. Para uma barra invertida literal, use “\\”. |
| `REFERENCIA_INEXISTENTE` | `\k<ano>` | A referência “{trecho}” aponta para um grupo que não existe. | Confira o número ou o nome dos grupos de captura. |
| `GRUPO_NOMEADO_DUPLICADO` | `(?<id>a)(?<id>b)` | O nome de grupo “{nome}” já foi usado na posição {posição anterior}. | Escolha outro nome ou use o mesmo nome apenas em alternativas mutuamente exclusivas. |
| `NOME_GRUPO_INVALIDO` | `(?<1a>x)` | O nome do grupo está vazio ou é inválido. | Use um nome que comece com letra ou sublinhado, como “ano”. |
| `GRUPO_INVALIDO` | `(?>a)` | Este tipo de grupo não é reconhecido pelo JavaScript. | Use “(…)”, “(?:…)” ou outro tipo de grupo aceito. |
| `FLAG_INVALIDA` | `abc` com `x` | A flag “{flag}” não é válida. | Use apenas d, g, i, m, s, u, v ou y. |
| `FLAG_REPETIDA` | `abc` com `gg` | A flag “{flag}” foi informada mais de uma vez. | Remova a repetição. |
| `FLAGS_INCOMPATIVEIS` | `abc` com `uv` | As flags “u” e “v” não podem ser usadas juntas. | Mantenha somente uma delas. |
| `CONFLITO_FLAGS` | `/abc/i` com flags separadas `g` | As flags foram informadas tanto no literal quanto no campo separado. | Informe as flags em apenas um desses lugares. |
| `CLASSE_INVALIDA` | `[a&&b--c]` com `v` | A classe contém uma operação de conjuntos inválida. | Separe as operações em classes aninhadas e confira os operandos. |
| `CARACTERE_NAO_ESCAPADO` | `{` com `u` | O caractere “{trecho}” precisa de escape neste modo. | Adicione uma barra invertida antes do caractere para usá-lo literalmente. |
| `ENTRADA_INVALIDA` | valor que não é texto | A entrada precisa ser um texto com padrão e flags válidos. | Digite a expressão regular no campo de texto. |
| `LITERAL_INVALIDO` | formato literal `/abc` | Não foi possível identificar o início e o fim da expressão entre barras. | Use o formato “/padrão/flags” ou informe o padrão bruto. |
| `LIMITE_EXCEDIDO` | padrão acima do limite | A expressão excede o limite de {limite}. | Reduza o tamanho ou o aninhamento da expressão. |
| `REGEX_INVALIDA` | nativo rejeita sem diagnóstico próprio | Não foi possível interpretar esta expressão regular. | Revise grupos, classes, escapes e flags. |
| `NAO_SUPORTADO` | nativo aceita e análise própria falha | Esta expressão é válida no JavaScript, mas este trecho ainda não pode ser explicado. | Simplifique o trecho indicado para obter uma explicação. |
| `ERRO_INTERNO` | falha inesperada | Não foi possível explicar esta expressão agora. | Tente novamente ou simplifique a expressão. |

### 4.3 Formato da mensagem

Modelo:

```text
Erro na posição {posição}: {mensagem}
{linha ou trecho da entrada}
{espaços}^{marcas adicionais}
Sugestão: {sugestão}
```

Exemplo para `ab(cd`:

```text
Erro na posição 3: O parêntese aberto nesta posição não foi fechado.
ab(cd
  ^
Sugestão: adicione “)” para fechar o grupo ou escreva “\(” para usar um parêntese literal.
```

Regras do indicador:

- Use uma fonte monoespaçada. Coloque `^` sob o primeiro caractere do erro. Quando o erro abranger vários caracteres, pode-se repetir o indicador ou destacar todo o intervalo na interface.
- Para erro no fim da entrada, coloque o indicador logo depois do último caractere.
- Em entradas com várias linhas, mostre também linha e coluna: “Erro na posição {posição} (linha {linha}, coluna {coluna})”. Considere LF, CR e CRLF; CRLF conta como uma quebra visual, preservando as posições originais.
- Expanda tabulações para 4 espaços tanto na linha exibida quanto no alinhamento. Substitua outros caracteres de controle por símbolos visíveis.
- Para caracteres largos e emojis, calcule o alinhamento pela largura visual aproximada. A interface gráfica deve preferir destacar o intervalo diretamente no texto, para leitores de tela e para evitar desalinhamento.
- Se a linha tiver mais de 80 caracteres, mostre uma janela de até 80 caracteres ao redor do erro, com reticências nas partes omitidas, e ajuste o indicador à janela.
- Erros de flags separadas usam “Erro nas flags, posição {posição}: ...” e mostram a string de flags.
- Erros sem posição, como entrada de tipo incorreto, omitem a linha e o indicador.
- Renderize toda a saída como texto, nunca como HTML, porque o padrão pode conter tags.

Nunca exponha rastreamentos de pilha, nomes de arquivos internos, objetos de exceção ou mensagens técnicas do ambiente. Qualquer falha inesperada deve ser convertida em `ERRO_INTERNO`. Registros técnicos, se existirem, ficam separados da resposta ao usuário e não precisam armazenar o padrão digitado.

## 5. Pseudocódigo

Os erros são interrompidos por meio da operação abstrata `falhar`, que registra um diagnóstico estruturado. As funções auxiliares de leitura avançam um cursor compartilhado.

### 5.1 `explain`

```text
função explain(pattern, flags = "", opções = {}):
    tente:
        validar tipos de pattern, flags e opções
        aplicar limites iniciais de tamanho
        entrada ← normalizarEntrada(pattern, flags, opções.formato)
        validarFlags(entrada.flags)

        contexto ← descobrirQuantidadeDeCapturasENomes(entrada.corpo, entrada.flags)
        erroPróprio ← nulo
        tente:
            tokens ← tokenize(entrada.corpo, entrada.flags, contexto)
            ast ← parse(tokens, entrada.flags, contexto)
            validarReferênciasENomes(ast)
        capturar diagnóstico:
            erroPróprio ← diagnóstico

        se erroPróprio for de limite:
            retornar formatError(erroPróprio, entrada)

        nativo ← compilarSemExecutar(entrada.corpo, entrada.flags)

        se erroPróprio existir:
            se nativo for válido:
                erroPróprio ← converterParaNãoSuportado(erroPróprio)
            retornar formatError(erroPróprio, entrada)

        se nativo for inválido:
            retornar formatError(diagnóstico REGEX_INVALIDA, entrada)

        resultado ← describeNode(ast.raiz, opções.modo ou "curto", entrada.flags)
        se entrada.corpo estiver vazio:
            resultado ← mensagem de padrão vazio
        resultado ← finalizarPontuaçãoEInicial(resultado)
        resultado ← acrescentarDescriçãoDasFlags(resultado, entrada.flags, opções.modo)
        resultado ← acrescentarAvisosSeDetalhado(resultado, ast.avisos)
        verificar limite de saída
        retornar resultado
    capturar diagnóstico:
        retornar formatError(diagnóstico, entrada disponível)
    capturar qualquer outra falha:
        retornar mensagem fixa de ERRO_INTERNO
```

A normalização da entrada também pode falhar por flags inválidas. Nesse caso, o erro de flags deve ser devolvido diretamente, com a indicação da flag problemática.

### 5.2 `tokenize`

```text
função tokenize(corpo, flags, contexto):
    caracteres ← pontosDeCódigo(corpo)
    tokens ← lista vazia
    cursor ← 0

    enquanto cursor < tamanho(caracteres):
        verificar orçamento de execução
        início ← cursor
        c ← caracteres[cursor]

        escolher:
            c = "\":
                token ← lerEscape(cursor, flags, contexto, dentroDeClasse = falso)
            c = "[":
                token ← lerClasseComPilha(cursor, flags, contexto)
            c = "(":
                token ← lerAberturaDeGrupo(cursor, flags)
            c = ")":
                token ← consumirECriar(FECHA_GRUPO)
            c = "|":
                token ← consumirECriar(ALTERNANCIA)
            c = "^" ou c = "$":
                token ← consumirECriar(ANCORA)
            c = ".":
                token ← consumirECriar(CLASSE_PREDEFINIDA, ponto)
            c = "*", "+" ou "?":
                token ← lerQuantificador(cursor)
            c = "{" e há quantificador numérico válido em formato:
                token ← lerQuantificadorNumérico(cursor)
            caso contrário:
                se flags Unicode e c for "{", "}" ou "]":
                    falhar(CARACTERE_NAO_ESCAPADO)
                token ← consumirECriar(LITERAL)

        preencher início, fim e lexema do token, se ainda não preenchidos
        adicionar token a tokens

    adicionar marcador FIM
    retornar tokens

função auxiliar lerEscape(...):
    consumir "\"
    se chegou ao fim: falhar(ESCAPE_INCOMPLETO)
    ler o caractere seguinte
    identificar a categoria pelas tabelas da seção 2.7
    consumir somente os caracteres pertencentes àquela forma de escape
    decodificar o valor e registrar aviso, se for forma legada
    retornar literal, classe predefinida, propriedade, âncora ou referência

função auxiliar lerClasseComPilha(...):
    criar classe inicial e colocá-la em uma pilha
    consumir "[" inicial e eventual "^" de negação
    enquanto cursor não chegou ao fim:
        se caractere atual = "]":
            consumir "]"
            fechar e validar a classe do topo
            se a pilha ficou vazia: retornar a classe fechada
            acrescentar a classe fechada aos filhos da classe pai
        senão se flag v e caractere atual = "[":
            consumir "[" e eventual "^" de negação
            verificar limite de profundidade
            empilhar nova classe
        senão se flag v e próximos caracteres forem "&&" ou "--":
            consumir e registrar operador de conjuntos
        senão:
            ler operando ou escape interno
            se houver "-" formando intervalo:
                ler a extremidade final
                validar o intervalo e criar nó INTERVALO
            acrescentar o elemento à classe do topo
    falhar(COLCHETE_NAO_FECHADO, posição da classe do topo)
```

### 5.3 `parse`

```text
função parse(tokens, flags, contexto):
    pilha ← [novo contexto raiz]
    capturas ← 0

    para cada token em tokens:
        atual ← topo(pilha)
        escolher token.tipo:
            ABRE_GRUPO:
                se profundidade atingir o limite: falhar(LIMITE_EXCEDIDO)
                se token for capturante ou nomeado:
                    capturas ← capturas + 1
                    registrar captura com número, nome e posição
                empilhar novo contexto referente ao grupo

            FECHA_GRUPO:
                se atual for raiz: falhar(PARENTESE_EXCEDENTE)
                grupo ← finalizarContexto(desempilhar(pilha), token)
                acrescentar grupo à sequência do topo

            ALTERNANCIA:
                salvar sequência atual nas alternativas de atual
                atual.sequência ← lista vazia

            QUANTIFICADOR:
                se atual.sequência estiver vazia:
                    falhar(QUANTIFICADOR_SEM_ALVO)
                alvo ← último elemento de atual.sequência
                se alvo já tiver quantificador:
                    falhar(QUANTIFICADOR_REPETIDO)
                se alvo não puder receber quantificador nas flags efetivas:
                    falhar(QUANTIFICADOR_NAO_PERMITIDO)
                alvo.quantificador ← dados do token
                alvo.fim ← token.fim

            FIM:
                se pilha tiver mais de um contexto:
                    falhar(PARENTESE_NAO_FECHADO, posição da abertura do topo)
                retornar raiz criada por finalizarContexto(desempilhar(pilha))

            caso contrário:
                acrescentar token como nó à sequência atual

função finalizarContexto(contexto, fechamento opcional):
    acrescentar contexto.sequência à lista de alternativas
    converter cada alternativa em sequência vazia, átomo único ou nó SEQUENCIA
    se houver uma alternativa:
        conteúdo ← essa alternativa
    senão:
        conteúdo ← nó ALTERNANCIA com as alternativas
    se contexto for raiz:
        retornar nó RAIZ contendo conteúdo
    retornar nó GRUPO contendo conteúdo, número, nome e intervalo completo
```

### 5.4 `describeNode`

```text
função describeNode(nó, modo, flagsEfetivas):
    verificar orçamento de execução e de saída

    se nó for RAIZ:
        retornar describeNode(nó.conteúdo, modo, flagsEfetivas)

    escolher nó.tipo:
        ALTERNANCIA:
            para cada alternativa, na ordem original:
                textos ← describeNode(alternativa, modo, flagsEfetivas)
            base ← "uma destas opções: " + alternativas numeradas unidas por "; ou "
        SEQUENCIA:
            elementos ← agruparLiteraisParaRenderização(nó.filhos)
            descrever cada elemento recursivamente
            se a sequência estiver vazia:
                base ← "sequência vazia, que não consome caracteres"
            senão se modo for detalhado ou sequência raiz tiver 4 ou mais elementos:
                base ← lista numerada, com recuo para elementos internos
            senão:
                base ← unir com "seguido de", aplicando contrações e delimitadores
        GRUPO:
            flagsInternas ← aplicar modificadores locais, se houver, às flagsEfetivas
            conteúdo ← describeNode(nó.filhos[0], modo, flagsInternas)
            base ← preencher modelo do subtipo com número, nome e conteúdo
        CLASSE:
            descrever filhos, intervalos e operações de conjuntos
            base ← modelo de classe positiva, negada ou operação
        caso contrário:
            base ← preencher modelo do token com seu valor e as flagsEfetivas

    se nó tiver quantificador:
        retornar describeQuantifier(nó, base, modo, flagsEfetivas)
    retornar base
```

Para imprimir uma lista detalhada sem duplicar níveis, a renderização pode produzir linhas estruturadas e só convertê-las em texto no final. Sequências internas em linha usam os delimitadores definidos na seção 3.

### 5.5 `describeQuantifier`

```text
função describeQuantifier(nó, base, modo, flagsEfetivas):
    q ← nó.quantificador

    se q.minimo = 1 e q.maximo = 1:
        texto ← base
    senão:
        se nó tiver formas lexicais singular e plural:
            singular ← forma singular de nó
            plural ← forma plural de nó
            artigo ← "uma" se feminino, senão "um"
        senão:
            usar formas genéricas "ocorrência de [base]" e "ocorrências de [base]"
            artigo ← "uma"

        escolher:
            q.minimo = 0 e q.maximo = 0:
                texto ← "zero ocorrências de [" + base + "]"
            q.minimo = 0 e q.maximo infinito:
                texto ← "zero ou mais " + plural
            q.minimo = 1 e q.maximo infinito:
                texto ← artigo + " ou mais " + plural
            q.minimo = 0 e q.maximo = 1:
                texto ← "opcionalmente, " + singular
            q.minimo = q.maximo:
                texto ← "exatamente " + q.minimo + " " + plural
            q.maximo infinito:
                texto ← "pelo menos " + q.minimo + " " + plural
            caso contrário:
                texto ← "de " + q.minimo + " a " + q.maximo + " " + plural

    se q.preguicoso:
        se modo for detalhado:
            acrescentar nota detalhada sobre repetição preguiçosa ou quantidade fixa
        senão se q.minimo = 0 e q.maximo = 1:
            acrescentar ", preferindo não incluir esse elemento"
        senão se q.minimo diferente de q.maximo:
            acrescentar ", preferindo a menor repetição possível"
    senão se modo for detalhado e q.minimo diferente de q.maximo:
        acrescentar nota detalhada sobre repetição gulosa

    retornar texto
```

### 5.6 `formatError`

```text
função formatError(diagnóstico, entrada):
    modelo ← catálogo fixo[diagnóstico.código]
    mensagem ← substituir marcadores do modelo por valores escapados para exibição
    sugestão ← substituir marcadores da sugestão

    se diagnóstico não tiver posição:
        retornar mensagem + nova linha + "Sugestão: " + sugestão

    selecionar a entrada original ou a string de flags, conforme a origem do erro
    converter posição interna para a posição nessa entrada
    identificar linha, coluna e posição pública iniciada em 1
    extrair janela de até 80 caracteres
    tornar controles visíveis e expandir tabulações
    calcular largura visual do trecho anterior ao erro
    criar indicador com espaços e "^"

    retornar somente:
        cabeçalho com posição e mensagem
        linha da entrada
        linha do indicador
        "Sugestão: " + sugestão
```

## 6. Limites, desempenho e integração

| Recurso | Limite proposto |
|---|---|
| Tamanho do padrão | 2.000 pontos de código, incluindo delimitadores quando a entrada for literal. |
| Tamanho das flags | 20 pontos de código por fonte de flags. |
| Aninhamento | 32 níveis, contando grupos e classes aninhadas; considerar a profundidade combinada. |
| Saída | 20.000 pontos de código. Se ultrapassar, retornar `LIMITE_EXCEDIDO`, sem entregar explicação cortada. |
| Tempo de explicação | Meta de até 50 ms para padrões dentro dos limites; verificar o orçamento durante leitura e renderização. |
| Atualização ao vivo | Aguardar 150 ms após a última alteração antes de recalcular. |
| Cache | Até 50 resultados recentes, indexados por padrão, flags, formato e modo. |

- A tokenização e a montagem devem ter custo linear em relação ao tamanho da entrada. A renderização também deve ser linear em relação ao tamanho da árvore e da saída; acumule textos sem recopiar repetidamente toda a saída.
- Não expanda quantificadores: `a{1000000}` gera uma única frase, sem criar um milhão de nós.
- A verificação cooperativa de tempo não substitui o Web Worker. Se o processamento ocorrer no worker, descarte respostas antigas usando um identificador de solicitação. A explicação não deve iniciar a busca no texto de teste.
- Use os intervalos da AST para o destaque colorido do padrão e a tabela de capturas para o painel de grupos.
- Processe localmente, sem enviar o padrão a servidores. Não use avaliação dinâmica de código.
- O resultado deve ser determinístico para a mesma entrada, opções e versão do motor.

## 7. Modos de saída

| Aspecto | `curto` | `detalhado` |
|---|---|---|
| Estrutura | Frase para até 3 elementos; lista numerada para sequências maiores na raiz. | Lista numerada em toda sequência com 2 ou mais elementos, incluindo grupos internos. |
| Quantificadores gulosos | Sem nota adicional. | Explica a preferência pelo maior consumo. |
| Grupos | Número, nome e conteúdo. | Acrescenta que o grupo guarda o trecho encontrado e mostra seu intervalo original. |
| Âncoras e verificações | Descrição da posição. | Acrescenta que não consomem caracteres, quando ainda não estiver dito. |
| Flags | Lista somente se existirem. | Lista sempre, inclusive quando não houver flags; explica diferenças relevantes de Unicode. |
| Avisos | Não exibe. | Exibe avisos de sintaxe legada ao final. |

Exemplo detalhado para `a{2,3}?` com flag `i`:

```text
De 2 a 3 caracteres “a”; prefere consumir o mínimo possível e consome mais caracteres se o restante precisar.

Flags: ignora diferenças entre maiúsculas e minúsculas.
```

No modo detalhado, separe as notas sobre repetição gulosa ou preguiçosa com ponto e vírgula, em vez da vírgula usada no modo curto.

## 8. Casos de teste

Salvo indicação, os casos usam o modo curto. As saídas de erro indicam o código esperado; a mensagem exibida deve seguir a seção 4.

| Entrada | Flags | Saída esperada |
|---|---|---|
| `abc` | nenhuma | O texto “abc”. |
| `\d+` | nenhuma | Um ou mais dígitos de 0 a 9. |
| `\t*` | nenhuma | Zero ou mais tabulações. |
| `\t+` | nenhuma | Uma ou mais tabulações. |
| `\p{L}+` | `u` | Uma ou mais letras Unicode. |
| `a?` | nenhuma | Opcionalmente, o caractere “a”. |
| `a{2,4}` | nenhuma | De 2 a 4 caracteres “a”. |
| `a{0}` | nenhuma | Zero ocorrências de [o caractere “a”]. |
| `[^aeiou]+?` | nenhuma | Um ou mais caracteres que não estejam entre [“a”, “e”, “i”, “o” ou “u”], preferindo a menor repetição possível. |
| `(?<ano>\d{4})-(\d{2})` | nenhuma | Grupo de captura 1, chamado “ano” (exatamente 4 dígitos de 0 a 9), seguido do caractere “-”, seguido do grupo de captura 2 (exatamente 2 dígitos de 0 a 9). |
| `(?:ab\|cd)` | nenhuma | Grupo sem captura (uma destas opções: (1) o texto “ab”; ou (2) o texto “cd”). |
| `(?=R\$)` | nenhuma | Verifique, sem consumir caracteres, que o texto seguinte corresponde a (o texto “R$”). |
| `^(?=.*\d).+$` | nenhuma | Lista iniciada por “Início do texto”, com verificação à frente de que o texto seguinte contém um dígito, seguida de um ou mais caracteres quaisquer e “Fim do texto”. |
| `(?<=R\$)\d+` | nenhuma | [Verifique, sem consumir caracteres, que o texto imediatamente anterior corresponde a (o texto “R$”)], seguido de um ou mais dígitos de 0 a 9. |
| `(?<!-)\b` | nenhuma | [Verifique, sem consumir caracteres, que o texto imediatamente anterior não corresponde a (o caractere “-”)], seguido do limite entre um caractere de palavra e outro caractere, ou a borda do texto. |
| `\x41` | nenhuma | O caractere “A” (U+0041). |
| `\u{1F600}` | `u` | O caractere “😀” (U+1F600). |
| `/abc/gi` | nenhuma | Primeira linha: “O texto “abc”.” Segunda linha: “Flags: busca todas as correspondências, em vez de parar na primeira; ignora diferenças entre maiúsculas e minúsculas.” |
| `abc` | `m` | Primeira linha: “O texto “abc”.” Segunda linha: “Flags: faz o circunflexo e o cifrão reconhecerem também o início e o fim de cada linha.” |
| `^a$` | `m` | Início do texto ou de uma linha, seguido do caractere “a”, seguido do fim do texto ou de uma linha. |
| `.` | `s` | Um caractere qualquer, incluindo quebra de linha. |
| `[[a-z]--[aeiou]]` | `v` | Classe contendo a subtração das letras de “a” a “z” pelas vogais “a”, “e”, “i”, “o” e “u”. |
| string vazia | nenhuma | O padrão está vazio e corresponde a uma sequência vazia, sem consumir caracteres. |
| `(ab` | nenhuma | `PARENTESE_NAO_FECHADO` na posição 1. |
| `[ab` | nenhuma | `COLCHETE_NAO_FECHADO` na posição 1. |
| `+a` | nenhuma | `QUANTIFICADOR_SEM_ALVO` na posição 1. |
| `[z-a]` | nenhuma | `INTERVALO_INVALIDO`. |
| `a{5,2}` | nenhuma | `QUANTIFICADOR_INVERTIDO`. |
| `\u12` | `u` | `ESCAPE_INCOMPLETO`. |
| `\2` | `u` | `REFERENCIA_INEXISTENTE`. |
| `(?<x>a)\k<y>` | nenhuma | `REFERENCIA_INEXISTENTE`. |
| `(?<x>a)(?<x>b)` | nenhuma | `GRUPO_NOMEADO_DUPLICADO`. |
| `(?<x>a)\|(?<x>b)` | nenhuma | Válido em ambiente que suporte nomes duplicados em alternativas exclusivas; ambos os grupos aparecem na explicação. |
| `a` | `x` | `FLAG_INVALIDA`. |
| `a` | `gg` | `FLAG_REPETIDA`. |
| `a` | `uv` | `FLAGS_INCOMPATIVEIS`. |
| `/a/g` | `i` | `CONFLITO_FLAGS`. |
| 2.001 caracteres `a` | nenhuma | `LIMITE_EXCEDIDO`. |
| 33 grupos aninhados | nenhuma | `LIMITE_EXCEDIDO`. |

Critério de aceitação: todos os casos acima devem produzir a saída ou o código de erro indicado, sem lançar exceções para a interface e sem executar a correspondência do padrão durante a explicação.
