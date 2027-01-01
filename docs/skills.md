# Pesquisa de bibliotecas para o regex-lab

Pesquisa feita em 01/01/2027 para um playground de regex ao vivo com destaque colorido, grupos de captura, explicação em português e Web Worker com timeout. O repositório ainda contém apenas o README e não define uma stack. Este documento é somente pesquisa, sem implementação.

As licenças foram conferidas nos arquivos de licença indicados. As datas de lançamento são as das últimas versões estáveis publicadas no npm (UTC). Alguns comportamentos foram conferidos com as versões instaladas localmente; isso não substitui testes em todos os navegadores.

## 1. Parsing e análise de regex

### [@eslint-community/regexpp](https://github.com/eslint-community/regexpp)

- **Licença:** [MIT](https://github.com/eslint-community/regexpp/blob/main/LICENSE). **Versão:** 4.12.4, de 27/11/2026.
- **Prós:** parser de ECMAScript sem dependências de execução, com validação e visitante de AST. Cada nó traz início, fim e texto original, o que permite ligar a coloração do padrão à explicação. A opção `ecmaVersion` vai até ES2025. Nos testes, aceitou grupos nomeados, lookbehind, flags `d` e `v` e modificadores inline, como `(?i:abc)`.
- **Contras:** é específico de JavaScript; não gera explicações por conta própria. Um padrão incompleto durante a digitação precisa de tratamento para retornar um erro amigável.

### [refa](https://github.com/RunDevelopment/refa)

- **Licença:** [MIT](https://github.com/RunDevelopment/refa/blob/master/LICENSE). **Versão:** 0.12.1, de 13/09/2023.
- **Prós:** converte regex em autômatos finitos e permite interseção, complemento, minimização e simplificação. É útil para análises avançadas, como comparar padrões. Aceitou os exemplos com grupos nomeados, lookbehind e flags `d` e `v`.
- **Contras:** sem lançamento no npm desde 2023 e sem push no repositório desde junho de 2024. É muito maior que um parser simples. Não representa grupos de captura na sua AST, e backreferences têm suporte limitado. Rejeitou o exemplo com modificador inline.

### [regexp-tree](https://github.com/DmitrySoshnikov/regexp-tree)

- **Licença:** [MIT](https://github.com/DmitrySoshnikov/regexp-tree/blob/master/LICENSE). **Versão:** 0.1.27, de 30/04/2023.
- **Prós:** reúne parser, percurso, transformação, otimização, interpretação e linha de comando. Suporta alguns recursos fora do ECMAScript, como a flag `x` (modo estendido). Aceitou grupos nomeados e lookbehind.
- **Contras:** a versão publicada rejeitou as flags `d` e `v` e os modificadores inline. O repositório recebeu correções em dezembro de 2026, mas elas ainda não estão em um novo lançamento do npm.

### [regjsparser](https://github.com/jviereck/regjsparser)

- **Licença:** [BSD-2-Clause](https://unpkg.com/regjsparser@1.0.2/LICENSE.BSD). **Versão:** 1.0.2, de 12/12/2026.
- **Prós:** o menor pacote entre os parsers medidos. Aceitou os exemplos de sintaxe moderna quando as opções correspondentes foram ativadas. Recebe o padrão e as flags separadamente, o que combina bem com uma interface com dois campos.
- **Contras:** grupos nomeados, lookbehind, conjuntos Unicode (`v`) e modificadores exigem ativação explícita; sem as opções, alguns exemplos falharam. Depende de `jsesc`. No teste, aceitou sem erro uma flag inválida recebida como argumento, portanto a validação das flags deve ser feita à parte.

### [regexp-ast-analysis](https://github.com/RunDevelopment/regexp-ast-analysis)

- **Licença:** [MIT](https://github.com/RunDevelopment/regexp-ast-analysis/blob/HEAD/LICENSE). **Versão:** 0.7.1, de 13/09/2023.
- **Prós:** opera sobre a AST do regexpp e calcula dados adicionais, como o intervalo de tamanho das correspondências, prefixos e números dos grupos de captura. Isso pode enriquecer a explicação.
- **Contras:** não é um parser independente, usa refa e carrega o mesmo volume de código. Último lançamento em 2023.

### [scslre](https://github.com/RunDevelopment/scslre)

- **Licença:** [MIT](https://github.com/RunDevelopment/scslre/blob/master/LICENSE). **Versão:** 0.3.0, de 05/09/2023.
- **Prós:** detecta parte dos padrões com tempo superlinear, associados a ReDoS. Pode gerar avisos preventivos junto à explicação.
- **Contras:** o próprio README informa que a análise é limitada a repetições de um único caractere e pode gerar falsos positivos e negativos. Por exemplo, não detecta `^(ab)*(ab)*$`. Não substitui o Web Worker com timeout. Depende de refa e regexp-ast-analysis.

### [eslint-plugin-regexp](https://github.com/ota-meshi/eslint-plugin-regexp)

- **Licença:** [MIT](https://github.com/ota-meshi/eslint-plugin-regexp/blob/HEAD/LICENSE). **Versão:** 3.3.3, de 01/11/2026.
- **Prós:** conjunto mantido de regras para encontrar erros e problemas de estilo em regex, baseado em regexpp, refa e scslre. Serve como referência para avisos didáticos.
- **Contras:** é um plugin de ESLint; não é adequado como parser principal da interface e reúne várias dependências.

### Tamanhos medidos

Os módulos completos foram empacotados com esbuild para o navegador e minificados. Valores arredondados, em kB (1 kB = 1.000 bytes), incluindo as dependências. O resultado pode variar conforme o empacotamento.

| Pacote | Minificado | Minificado + gzip |
| --- | ---: | ---: |
| @eslint-community/regexpp | 58,7 kB | 15,1 kB |
| regjsparser | 32,0 kB | 11,8 kB |
| regexp-tree | 127,2 kB | 31,4 kB |
| refa | 1.009,5 kB | 206,6 kB |
| regexp-ast-analysis | 1.101,4 kB | 230,0 kB |
| scslre | 1.113,8 kB | 233,7 kB |
| regex-colorizer | 10,6 kB | 4,2 kB |
| explain-regex | 134,9 kB | 34,3 kB |

### Compatibilidade observada

| Parser | Grupos nomeados | Lookbehind | Flag `d` | Flag `v` | Modificadores inline |
| --- | --- | --- | --- | --- | --- |
| regexpp 4.12.4 | Sim | Sim | Sim | Sim | Sim |
| regjsparser 1.0.2 | Com opção | Com opção | Não rejeitou | Com opção | Com opção |
| regexp-tree 0.1.27 | Sim | Sim | Rejeita | Rejeita | Rejeita |
| refa 0.12.1 | Aceita, mas não representa capturas | Sim | Sim | Sim | Rejeita |

A flag `d` não muda o significado do padrão: ela adiciona ao resultado os índices de cada grupo de captura ([MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/hasIndices)). Mesmo um parser que reconheça a sintaxe nova não faz um navegador antigo executar essa sintaxe; a execução real deve passar pelo motor do navegador.

## 2. Destaque de sintaxe e de correspondências

São duas tarefas diferentes: colorir os símbolos do próprio padrão e marcar no texto de teste os trechos encontrados.

### [CodeMirror 6](https://github.com/codemirror/view)

- **Licença:** [MIT](https://github.com/codemirror/view/blob/HEAD/LICENSE). **Versão:** @codemirror/view 6.44.5, de 24/12/2026.
- **Prós:** editor modular e extensível. O [MatchDecorator](https://codemirror.net/docs/ref/#view.MatchDecorator) aplica decorações a correspondências, e decorações personalizadas permitem colorir o padrão com a AST do regexpp. O [StreamLanguage](https://codemirror.net/docs/ref/#language.StreamLanguage) permite definir um modo próprio para colorir o padrão.
- **Contras:** segundo a definição do tipo, o MatchDecorator procura correspondências apenas dentro de cada linha e na área visível. Para um testador geral, isso deixa de fora correspondências que atravessam quebras de linha e calculá-lo na interface pode travar a página. Preferir decorações comuns criadas a partir dos resultados do Web Worker. Não foi encontrado um modo dedicado a regex entre os arquivos do pacote [@codemirror/legacy-modes](https://github.com/codemirror/legacy-modes) 6.5.5. A montagem modular exige mais decisões iniciais.

### [Monaco Editor](https://github.com/microsoft/monaco-editor)

- **Licença:** [MIT](https://github.com/microsoft/monaco-editor/blob/main/LICENSE.txt). **Versão:** 0.58.0, de 23/11/2026.
- **Prós:** oferece uma experiência semelhante à do VS Code. `createDecorationsCollection` marca intervalos no texto, e `setMonarchTokensProvider` permite registrar uma linguagem personalizada.
- **Contras:** não foi encontrado um modo dedicado a regex na lista de arquivos do monaco-editor 0.58.0. É um editor completo, mais do que o necessário para um playground pequeno.

### [Prism](https://github.com/PrismJS/prism)

- **Licença:** [MIT](https://github.com/PrismJS/prism/blob/HEAD/LICENSE). **Versão:** 1.30.0, de 10/03/2025 (o repositório continua recebendo alterações).
- **Prós:** tem um componente `regex` dedicado, que colore classes, escapes, âncoras, grupos, backreferences, quantificadores e alternâncias. Reconhece também sintaxes de outros dialetos, como grupos atômicos. Pode ser carregado diretamente por `<script>`.
- **Contras:** é uma gramática de coloração, não um validador completo. Colore código estático; para edição ao vivo é preciso sobrepor o resultado a um campo de entrada ou atualizar o HTML a cada alteração. Não marca as correspondências no texto de teste por conta própria.

### [highlight.js](https://github.com/highlightjs/highlight.js)

- **Licença:** [BSD-3-Clause](https://github.com/highlightjs/highlight.js/blob/HEAD/LICENSE). **Versão:** 11.13.0, de 15/12/2026.
- **Prós:** biblioteca geral, com muitos temas. Permite carregar apenas o núcleo e registrar os idiomas necessários. Reconhece literais de regex dentro de JavaScript.
- **Contras:** a versão 11.13.0 não traz um idioma dedicado para destacar um padrão de regex isolado; o modo JavaScript destaca principalmente o literal como um todo. Também é voltado a conteúdo estático e não destaca as correspondências no texto.

### [regex-colorizer](https://github.com/slevithan/regex-colorizer)

- **Licença:** [MIT](https://github.com/slevithan/regex-colorizer/blob/master/LICENSE). **Versão:** 1.0.2, de 07/05/2025.
- **Prós:** específico para regex de JavaScript, sem dependências. Retorna HTML pronto para um padrãoe pode ser carregado por CDN; oferece temas e destaca erros, com descrição ao passar o cursor.
- **Contras:** o README declara suporte ao JavaScript ES2023, anterior à flag `v` do ES2024. Não é um editor e não marca correspondências no texto de teste. Introduz uma análise separada da usada na explicação.

### [RegExp nativo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp)

- **Licença:** recurso nativo do navegador; não adiciona dependência.
- **Prós:** executa exatamente o comportamento do JavaScript do navegador. `matchAll()` com a flag `d` fornece os índices da correspondência e de cada grupo, inclusive grupos nomeados. Pode renderizar o destaque em elementos de texto comuns, sem editor.
- **Contras:** pode haver backtracking catastrófico. Executar em Web Worker e encerrá-lo com [Worker.terminate()](https://developer.mozilla.org/en-US/docs/Web/API/Worker/terminate) ao estourar o timeout. Também é preciso tratar correspondências vazias e limitar a quantidade de resultados exibidos.

## 3. Explicação textual automática

### Percurso da AST com modelos de frases

- **Licença:** abordagem própria; depende da licença do parser, como o regexpp ([MIT](https://github.com/eslint-community/regexpp/blob/main/LICENSE)).
- **Abordagem:** gerar a AST e associar cada tipo de nó a um modelo de frase em dicionários separados para português e inglês. Manter a hierarquia: alternativas, sequências, grupos, classes, quantificadores e asserções. Tratar quantificadores preguiçosos e as flags, porque eles alteram o significado. Usar início e fim de cada nó para destacar o trecho do padrão correspondente à frase selecionada.
- **Prós:** determinística, local, instantânea e sem custo por uso. Dá controle total sobre o português, que é o idioma principal do regex-lab.
- **Contras:** exige escrever e testar modelos para todos os tipos de nó, incluindo conjuntos Unicode e modificadores. Frases aninhadas podem ficar longas sem uma boa apresentação hierárquica.

### [regex-explain](https://github.com/awalsh128/vscode-regex-explain/tree/main/packages/regex-explain)

- **Licença:** [Apache-2.0](https://github.com/awalsh128/vscode-regex-explain/blob/HEAD/LICENSE). **Versão:** 1.6.0, de 16/11/2026.
- **Prós:** explica regex de ECMAScript em inglês como uma árvore, com posição de cada trecho. Usa regexpp, regexp-ast-analysis e scslre. Informa o tamanho possível das correspondências e avisa sobre ReDoS. No teste, explicou corretamente uma classe com interseção usando `v`.
- **Contras:** as descrições são em inglês. Traz as dependências mais pesadas de análise; o empacotamento simples para navegador feito nesta pesquisa encontrou um import opcional ausente (`@vscode/tree-sitter-wasm`), que precisa ser tratado na configuração.

### [explain-regex](https://github.com/builtbyzero/regex-plain)

- **Licença:** [MIT](https://github.com/builtbyzero/regex-plain/blob/HEAD/LICENSE). **Versão:** 0.3.0, de 20/05/2026.
- **Prós:** exemplo completo de percurso de AST para texto: usa regexp-tree e gera inglês sem LLM. Oferece CLI e API.
- **Contras:** somente inglês. Herda as limitações do regexp-tree e rejeitou a flag `v` e modificadores nos testes. O README reserva alguns recursos, como documentação de grupos nomeados e avisos, para uma versão Pro.

### [Regulex](https://github.com/CJex/regulex)

- **Licença:** [MIT](https://github.com/CJex/regulex/blob/HEAD/LICENSE). **Versão:** 0.0.5, de 14/07/2019.
- **Prós:** visualiza regex de JavaScript como diagrama e pode ser incorporado em uma página ou iframe, sem backend.
- **Contras:** o README diz que o projeto está em reconstrução; último push em 2022. Gera diagrama, não explicação textual. Rejeita alguns escapes octais.

### [Regexper](https://gitlab.com/javallone/regexper-static)

- **Licença:** [MIT](https://gitlab.com/javallone/regexper-static/-/blob/main/LICENSE.txt). O repositório anterior no GitHub foi transferido para o GitLab; última atividade no GitLab em 01/11/2026.
- **Prós:** site estático que desenha diagramas de regex; é uma boa referência visual.
- **Contras:** é um site completo, não uma biblioteca pronta para importar. Não produz explicação textual.

### [railroad-diagrams](https://github.com/tabatkins/railroad-diagrams)

- **Licença:** [MIT](https://github.com/tabatkins/railroad-diagrams/blob/main/LICENSE). **Versão:** 4.0.1, de 25/12/2026.
- **Prós:** biblioteca mantida que gera diagramas ferroviários em SVG ou texto. Pode reutilizar a mesma AST do regexpp.
- **Contras:** não faz o parsing de regex; é preciso converter a AST para os componentes do diagrama.

### Dialeto Python com [Pyodide](https://github.com/pyodide/pyodide)

- **Licença:** [MPL-2.0](https://github.com/pyodide/pyodide/blob/HEAD/LICENSE). **Versão:** 314.0.8, de 13/11/2026.
- **Possibilidade:** é possível explicar padrões Python, mas não basta reutilizar o parser de JavaScript. O módulo [re do Python](https://docs.python.org/3/library/re.html) tem sintaxe diferente, como grupos nomeados `(?P<nome>...)` e referências `(?P=nome)`, modo verboso, quantificadores possessivos e grupos atômicos. Os testes com regex-explain e explain-regex rejeitaram um grupo nomeado no estilo Python.
- **Abordagem:** carregar Pyodide sob demanda quando o usuário escolher Python, validar com `re.compile` e percorrer a árvore interna de `re._parser` para gerar frases nos mesmos dois idiomas. Essa árvore foi verificada localmente com Python 3.13. Outra opção é criar um parser próprio para um subconjunto do dialeto.
- **Prós:** executa o Python real no navegador, mantendo os dados no dispositivo.
- **Contras:** `re._parser` é uma API interna e pode mudar entre versões. Pyodide é um ambiente de execução completo; aumentar o carregamento inicial não se justifica quando o usuário usa apenas JavaScript.

### Explicação opcional com LLM

- **Licença:** depende do provedor e do modelo escolhidos; nenhum serviço específico foi adotado nesta pesquisa.
- **Abordagem:** oferecer um botão para pedir uma explicação mais didática, em português ou inglês, enviando o padrão, o dialeto, as flags e a explicação determinística.
- **Prós:** produz textos mais fluidos, exemplos e explicações adaptadas a iniciantes, inclusive em Python.
- **Contras:** pode inventar significados ([OWASP: desinformação](https://genai.owasp.org/llmrisk/llm092025-misinformation/)); padrões e textos enviados podem conter dados sensíveis; há custo, latência e dependência de rede. Chaves de API não devem ficar no código de um site estático, o que exige um serviço intermediário. A entrada do usuário pode tentar manipular o modelo ([OWASP: injeção de prompt](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)), e a resposta deve ser exibida como texto, sem inserir HTML não confiável ([OWASP: tratamento de saída](https://genai.owasp.org/llmrisk/llm052025-improper-output-handling/)). Manter como recurso opcional, desativado por padrão, e conferir exemplos gerados executando-os no motor real.

## 4. Comparação geral

| Opção | Categoria | Licença | Último lançamento npm | Uso sugerido |
| --- | --- | --- | --- | --- |
| @eslint-community/regexpp | Parsing | MIT | 2026-11-27 | Parser principal |
| regjsparser | Parsing | BSD-2-Clause | 2026-12-12 | Alternativa menor |
| regexp-tree | Parsing | MIT | 2023-04-30 | Otimização, se a sintaxe antiga bastar |
| refa | Análise | MIT | 2023-09-13 | Análise avançada opcional |
| regexp-ast-analysis | Análise | MIT | 2023-09-13 | Dados extras opcionais |
| scslre | Análise | MIT | 2023-09-05 | Avisos parciais de ReDoS |
| eslint-plugin-regexp | Análise de código | MIT | 2026-11-01 | Referência ou lint |
| CodeMirror 6 | Editor e destaque | MIT | 2026-12-24 (@codemirror/view) | Editor e destaque principal |
| Monaco | Editor e destaque | MIT | 2026-11-23 | Se for necessária uma experiência de IDE |
| Prism | Destaque de sintaxe | MIT | 2025-03-10 | Alternativa simples sem editor |
| highlight.js | Destaque de sintaxe | BSD-3-Clause | 2026-12-15 | Apenas exemplos de código JavaScript |
| regex-colorizer | Destaque de regex | MIT | 2025-05-07 | Alternativa específica e pronta |
| Percurso próprio da AST | Explicação | MIT (regexpp) | — | Explicação principal em PT/EN |
| regex-explain | Explicação | Apache-2.0 | 2026-11-16 | Referência ou protótipo em inglês |
| explain-regex | Explicação | MIT | 2026-05-20 | Referência |
| Regulex | Diagrama | MIT | 2019-07-14 | Não recomendado para projeto novo |
| Regexper | Diagrama | MIT | — | Referência visual |
| railroad-diagrams | Diagrama | MIT | 2026-12-25 | Diagrama opcional |
| Pyodide | Python | MPL-2.0 | 2026-11-13 | Modo Python sob demanda |
| LLM | Explicação | Depende do provedor | — | Complemento opcional |

## 5. Recomendação final

**Stack recomendada: @eslint-community/regexpp + CodeMirror 6 + RegExp nativo em Web Worker + explicação própria a partir da AST.**

1. **Parsing:** usar regexpp como única fonte da estrutura do padrão. É mantido, não tem dependências, é pequeno o suficiente para carregar inicialmente e suporta a sintaxe mais recente verificada, incluindo `v` e modificadores do ES2025. regjsparser fica como alternativa se o tamanho mínimo for prioridade.
2. **Destaque do padrão:** usar um CodeMirror 6 e colorir o padrão com decorações derivadas da mesma AST. Assim, cor, posições e explicações permanecem consistentes. Se a equipe preferir começar sem editor, usar um campo de texto com regex-colorizer ou Prism para o padrão.
3. **Correspondências e grupos:** executar a regex no Web Worker com timeout e devolver os índices da correspondência e dos grupos, usando a flag `d` quando o navegador oferecer suporte. Aplicar decorações no CodeMirror a partir desses índices, alternando cores entre correspondências e grupos. Descartar respostas antigas do worker e preservar limites de tempo e de quantidade. Não usar MatchDecorator como mecanismo principal, por causa da limitação por linha.
4. **Explicação:** percorrer a AST com modelos em português e inglês, mostrando uma lista hierárquica sincronizada com o padrão.
5. **Extras sob demanda:** railroad-diagrams para visualização; scslre ou regexp-ast-analysis somente se os avisos e dados extras compensarem o tamanho; Pyodide para um futuro modo Python; LLM apenas como complemento opcional.

Essa combinação atende aos quatro objetivos do README do regex-lab, reutiliza uma única análise do padrão, funciona localmente sem enviar dados do usuário e usa apenas bibliotecas com licenças permissivas.
