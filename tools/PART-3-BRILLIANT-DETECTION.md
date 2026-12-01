# Parte 3 · Identificação de lances brilhantes

**Status atual:** detector conservador integrado à `main` pelo PR #24 (`9717673`). Este documento registra a pesquisa original e suas limitações, não uma implementação pendente.  
**Branch histórica:** `research/part3-brilliant-detection`  
**Base histórica:** ramo de pesquisa da Parte 2.  
**Motor:** Stockfish 19 Lite, sem alteração de versão, profundidade ou perfil.

## 1. Auditoria do detector anterior

O detector antigo considerava um lance sacrifício quando a principal variação após o lance capturava a peça movida em até oito meios-lances. Isso era insuficiente como prova:

- Uma captura na linha principal não demonstra que a perda material é duradoura.
- Uma recaptura imediata podia devolver completamente a peça, mas o detector já havia retornado `true`.
- Não havia prova explícita de que o sacrifício era voluntário, isto é, de que o jogador possuía outra jogada legal que preservava a peça.
- O algoritmo dependia da decisão do adversário na PV. Uma oferta pode ser um sacrifício legítimo mesmo quando o adversário escolhe recusá-la.
- A classificação não verificava de modo explícito se outra jogada também mantinha uma posição claramente vencedora.

## 2. Pesquisa e referências

### Definição pública do Chess.com

A documentação publicada em 9 de fevereiro de 2026 descreve um Brilliant como um lance melhor ou quase melhor que inclui um bom sacrifício de peça. Também exige que a posição após o lance não seja ruim e que o jogador não estivesse completamente ganho mesmo sem encontrar o sacrifício. A plataforma informa ainda que a definição de sacrifício varia com o rating, mas não publica os limiares internos exatos.

Referência: [Chess.com · How are moves classified?](https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-etc)

### Pesquisa acadêmica sobre a percepção de brilhantes

Zaidi e Guerzhoy (Universidade de Toronto, 2024) estudaram rótulos humanos publicados em estudos do Lichess. O conjunto extraído continha 8.574 partidas, 820 lances anotados como brilhantes e 1.637 como bons. O classificador combinou avaliações de LCZero e Maia com características da árvore de busca em diferentes tamanhos. O melhor resultado informado foi 79% de acurácia, PPV de 83% e NPV de 75%, com base balanceada.

A conclusão útil para este projeto é que “ser a melhor jogada” não basta para medir a percepção humana de brilhantismo: a estrutura da árvore, a dificuldade de encontrar a jogada e a diferença entre a avaliação de motores fortes e mais fracos também carregam informação. Esses números são resultados daquele conjunto e modelo, não uma garantia de desempenho para este aplicativo.

Referência: [Zaidi & Guerzhoy · Predicting User Perception of Move Brilliance in Chess (2024)](https://arxiv.org/abs/2406.11895)

### Projetos de referência

- [T-Julsgaard/Chess-Review · BRILLIANT_MOVES.md](https://github.com/T-Julsgaard/Chess-Review/blob/main/tools/calibration/BRILLIANT_MOVES.md): separa evidência de oferta material, voluntariedade, recuperação em trocas curtas, qualidade do lance e relevância competitiva. Também documenta limites de custo e casos em que é melhor não emitir o rótulo.
- [T-Julsgaard/Chess-Review · analysis.js](https://github.com/T-Julsgaard/Chess-Review/blob/main/analysis.js): referência de engenharia para trocas legais, recapturas e limites de busca.
- [Ginzoh/chess-review](https://github.com/Ginzoh/chess-review): descreve a necessidade de MultiPV e balanço material após a continuação, sem tratar a melhor jogada como brilhante por si só.
- [Zaidi & Guerzhoy](https://arxiv.org/abs/2406.11895): referência acadêmica para árvore de busca e percepção humana de dificuldade/brilhantismo.

Um estudo de 2026 sobre decisões estratégicas também usa nós pesquisados, profundidade na qual a melhor jogada se estabiliza, volatilidade da avaliação e diferença entre a primeira e a segunda alternativa como medidas de complexidade. O aplicativo ainda não armazena o histórico de busca por profundidade nem utiliza um segundo motor humano/mais fraco, portanto esses sinais não são apresentados como dificuldade humana medida.

Referência: [Speed and quality of complex strategic decisions (PNAS, 2026)](https://doi.org/10.1073/pnas.2531472123)

## 3. Mudanças implementadas no ramo

### 3.1 Prova material independente da PV

Foi criado `dist/brilliant-analysis.js`. O detector agora exige:

1. A peça oferecida é cavalo, bispo, torre ou dama. Peões não contam como sacrifício de peça.
2. O adversário tem uma captura legal da peça movida no destino.
3. O jogador tinha ao menos uma jogada legal alternativa que podia preservar aquela peça.
4. A sequência legal de capturas na mesma casa deixa uma perda material líquida positiva, após recapturas.
5. Uma busca curta e limitada por capturas/recapturas em outras casas não devolve a perda material.
6. O detector respeita limites de busca. Quando falta evidência ou o orçamento acaba, não concede o rótulo.

A captura do adversário não precisa aparecer na PV principal: uma oferta de peça pode ser correta mesmo quando o adversário a recusa. O motor continua responsável por avaliar a qualidade da posição resultante.

### 3.2 Requisitos do motor e do contexto

Foi criada `brilliantDecisionEvidence()` em `dist/review-classification.js`. Ela exige:

- O lance é o melhor ou uma alternativa quase equivalente, confirmada no conjunto MultiPV da posição original.
- A perda de Expected Points não ultrapassa 2 pontos percentuais, correspondente ao limite público de Excellent.
- A posição após o lance não fica abaixo de -0,5 peão do ponto de vista do jogador, exceto quando o próprio jogador tem mate vencedor.
- Há pelo menos uma alternativa de raiz, na mesma profundidade, para verificar se o jogador continuaria claramente ganho sem o sacrifício.
- Nenhuma alternativa diferente do lance jogado deixa o jogador com +5 peões ou mate vencedor.

Esses números são filtros conservadores e explícitos de pesquisa, não limiares internos do Chess.com. A ausência de alternativas suficientes resulta em abstenção, não em Brilliant.

### 3.3 Dificuldade, alternativas e contexto

A análise agora registra:
- a diferença de Expected Points entre a primeira e a segunda linha;
- quantas alternativas ficam até 0,02 de Expected Points da melhor;
- se a linha é isolada, claramente preferida ou quase equivalente a outras;
- a prova de custo material líquido do sacrifício;
- para buscas recém-executadas, a profundidade em que a melhor jogada final apareceu, quantas vezes a primeira linha mudou e por quantas iterações permaneceu no topo.

Esse histórico de busca vem das atualizações MultiPV já produzidas durante a análise normal; não exige uma segunda busca do Stockfish. É salvo junto ao cache de análise. Se uma posição for reutilizada de um cache mais antigo que não contém o histórico, o indicador aparece como indisponível.

**Limite importante:** o aplicativo mede agora a estabilidade/dificuldade de descoberta pelo próprio Stockfish, mas ainda não a dificuldade humana real. Para esta última, seria preciso comparar a busca de um motor forte com um modelo humano/mais fraco, como a abordagem acadêmica com LCZero e Maia. O campo `humanFindingDifficulty` permanece explicitamente como `not-measured`; o `searchDifficultyProxy` é apenas um sinal de complexidade da busca, não uma probabilidade de que uma pessoa encontre o lance.

## 4. Testes de regressão adicionados

Os novos testes cobrem:
- sacrifício voluntário de cavalo com perda material que permanece;
- peça oferecida que pode ser recusada pelo adversário;
- troca aparentemente sacrificial, mas integralmente devolvida por recaptura na mesma casa;
- lances forçados;
- ofertas de peões;
- dados de posição incompletos;
- posição resultante ruim;
- alternativa que mantém a posição claramente ganha;
- falta de alternativas MultiPV para provar que o sacrifício era relevante;
- proximidade do lance jogado com a melhor linha e sinal de unicidade/alternativas.

## 5. Custo e limitações

A detecção só é executada quando o lance jogado está entre as opções aceitas do MultiPV e é um movimento de peça não peão. Antes de uma busca maior, exige uma captura legal imediata no destino da peça.

Os limites são de até 128 estados para a prova de troca/voluntariedade e 512 estados para recuperação material em sequência curta por candidato. O limite é proposital: se a prova não terminar, o rótulo é omitido. O histórico de profundidades é recolhido durante a busca normal, portanto não aumenta o número de pesquisas, mas acrescenta pequenas estruturas de metadados por posição. A duração real e o custo médio da prova material ainda precisam ser medidos em um conjunto representativo de partidas.

O detector implementado é conservador e local. Ele não pretende reconhecer todos os sacrifícios posicionais ou preparatórios, nem inferir beleza humana. Sacrifícios de qualidade sem uma oferta de peça capturável imediata podem continuar classificados como Excelente/Ótimo até uma etapa futura de reconhecimento por árvore de busca.

## 6. Decisão e estado atual

A primeira implementação foi integrada à `main` pelo PR #24. O detector ativo está em `dist/brilliant-analysis.js` e `dist/review-classification.js`.

- Brilhante exige evidência material independente, voluntariedade, qualidade da posição e alternativas de raiz.
- Dificuldade humana é tratada com honestidade: temos um proxy da estabilidade da busca, não uma medida humana validada.
- A integração não transforma o detector em cópia oficial do Chess.com.
- A validação de CI cobre regressões conhecidas; a medição de falsos positivos/negativos em um conjunto humano independente continua pendente.



## Estado na versão de produção

O classificador ativo está em `dist/review-classification.js` e a prova de sacrifício material em `dist/brilliant-analysis.js`. A implementação exige um sacrifício voluntário legal, custo material líquido que não seja devolvido por trocas curtas, lance melhor ou quase melhor, posição resultante aceitável e evidência MultiPV coerente. Avaliações limitadas, alternativas ausentes ou linhas de profundidade incompatível fazem o detector se abster.

**Limite ainda aberto:** a implementação não mede dificuldade humana de encontrar o lance. O código registra explicitamente `humanFindingDifficulty: 'not-measured'`; um proxy da estabilidade da busca não equivale a rótulo humano. Ainda falta um conjunto independente de lances brilhantes/não brilhantes anotados por pessoas para medir precisão e recall fora das fixtures.


## Auditoria de validação concluída na Parte 1

A suíte de `tests/brilliant-analysis.test.mjs` contém cinco fixtures sintéticas focadas na prova material: sacrifício voluntário com custo líquido, recaptura que devolve o material, lance forçado, oferta de peão e entrada inválida. Elas verificam essas regras específicas, mas não formam um conjunto de avaliação de qualidade em partidas reais.

O classificador também registra explicitamente `humanFindingDifficulty: 'not-measured'`. A estabilidade da busca e a singularidade de uma linha não substituem a dificuldade humana de encontrar um lance. Ainda não há corpus independente de Brilliant/negativos anotados por humanos para estimar precisão e recall. Por isso, a auditoria não altera os limites do detector.
