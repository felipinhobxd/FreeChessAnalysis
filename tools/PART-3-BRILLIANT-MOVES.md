# Parte 3 · Identificação de jogadas brilhantes

**Status:** implementação de pesquisa em ramo separado; não integrada à produção.  
**Ramo:** `research/part3-brilliant-moves`  
**Base:** `research/part2-accuracy-classification` (trabalho empilhado sobre a Parte 2).

## 1. Referências e princípios

### Definição publicada pelo Chess.com

A documentação de Classification V2 descreve uma jogada Brilliant como o melhor lance ou quase o melhor, que também seja um bom sacrifício de peça. A posição resultante não deve ser ruim e a posição não poderia continuar completamente ganha sem encontrar o sacrifício. O Chess.com informa que é mais generoso com jogadores de rating mais baixo, mas não publica os limiares internos.

Fonte: [Chess.com · How are moves classified?](https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-etc)

### Pesquisa acadêmica

Zaidi e Guerzhoy, *Predicting User Perception of Move Brilliance in Chess* (2024), estudaram anotações humanas do Lichess. O conjunto reuniu 8.574 partidas de estudos populares, com 820 lances marcados como brilhantes, 1.637 como bons e 4.518 como outras anotações. O modelo combinou avaliações de Leela Chess Zero e Maia com características da estrutura das árvores de busca, atingindo 79% de acurácia em um teste balanceado, com 50% de base rate. Os autores observaram que a percepção de brilhantismo não é igual a escolher o melhor lance: a dificuldade de encontrar o lance e o modo como motores de diferentes forças avaliam a jogada também carregam informação.

Fontes: [artigo no arXiv](https://arxiv.org/abs/2406.11895) · [Universidade de Toronto](https://www.utoronto.ca/news/what-makes-chess-move-brilliant-researchers-use-ai-find-out)

O resultado acadêmico é uma referência metodológica, não uma métrica diretamente transferível ao nosso detector: o alvo são rótulos humanos do Lichess, não os rótulos proprietários do Chess.com.

### Projetos de referência

- [T-Julsgaard / Chess-Review · BRILLIANT_MOVES.md](https://github.com/T-Julsgaard/Chess-Review/blob/main/tools/calibration/BRILLIANT_MOVES.md): separa evidência do tabuleiro da avaliação do motor; considera oferta voluntária, trocas, recapturas, alternativas, profundidade e limites de busca. É uma referência de engenharia, não uma especificação oficial.
- [burghr / chess-review](https://github.com/burghr/chess-review): usa a segunda melhor linha e a mudança de material para reduzir classificações decorativas de Brilliant.

## 2. Problemas encontrados no detector anterior

O detector anterior só reconhecia a peça que o lance havia movido e retornava `true` caso a linha principal do Stockfish a capturasse nos oito lances seguintes. Não calculava o saldo material da troca e não verificava se:

- a peça já estava pendurada antes do lance;
- a captura resultava em troca equilibrada ou devolução rápida do material;
- uma captura em outra casa recuperava o material investido;
- o lance removia um defensor e oferecia uma peça que não havia sido movida;
- o adversário podia recusar a oferta;
- havia alternativas relevantes ou se a posição já estava ganha sem o sacrifício.

A classificação final também usava apenas a aceitação do lance, uma janela ampla de expectativa de resultado e uma checagem simplificada da posição posterior.

## 3. Nova evidência de sacrifício

O detector continua separado do cálculo de precisão e das classificações comuns.

1. **Escolha voluntária.** A posição anterior precisa ter mais de um lance legal. O detector se abstém quando o jogador está em xeque, porque a comparação com uma jogada hipotética do adversário deixaria de representar uma escolha normal.
2. **Oferta legal.** Procura cavalos, bispos, torres e damas que possam ser capturados legalmente depois do lance. Isso inclui tanto a peça movida quanto uma peça que ficou exposta quando um defensor saiu.
3. **Atribuição ao lance.** Compara a perda material esperada da troca antes e depois. Uma peça que já estava pendurada não é atribuída automaticamente ao lance atual.
4. **Recapturas legais.** Simula uma aceitação forçada da oferta e, depois, permite que ambos os lados escolham capturas legais na mesma casa, com parada voluntária e limite de seis meios-lances. Isso considera pinos e legalidade das capturas.
5. **Investimento real.** Exige um custo líquido incremental de pelo menos 0,75 peão, depois de creditar material capturado e ganho de promoção pelo próprio lance. Trocas iguais e ofertas rapidamente devolvidas não contam.
6. **Linha principal e contra-capturas.** Quando a linha principal aceita a oferta, soma todas as capturas e promoções dos oito meios-lances seguintes, inclusive em outras casas. Se o saldo devolver o material, a classificação é recusada.
7. **Oferta recusada.** Se a linha principal do adversário não aceita a oferta, o detector ainda pode reconhecer o sacrifício quando a captura era legal e a análise local demonstra um investimento real. Isso evita depender de o adversário escolher a resposta que aceita a peça.

A pesquisa local tem um orçamento de 192 nós de troca por lance. Ao esgotar o orçamento, o detector se abstém, em vez de presumir que encontrou um sacrifício.

## 4. Nova porta de elegibilidade para Brilliant

A existência de um sacrifício não basta. A classificação especial exige também:

- o lance ser o melhor ou quase o melhor, segundo a aceitação existente e perda máxima de 0,02 Expected Points;
- a posição posterior manter pelo menos 0,45 Expected Points para o lado que jogou;
- a melhor alternativa que não foi jogada não representar uma vitória praticamente garantida (limite experimental de 0,95 Expected Points), nem mate vencedor;
- duas linhas MultiPV distintas, legais, exatas e na mesma profundidade;
- uma diferença suficiente entre a primeira e a segunda linha, ponderada pelo número de lances legais disponíveis.

O indicador de dificuldade usado nesta versão é:

`difficultyScore = (EP_1 - EP_2) × min(1, log₂(lancesLegais) / log₂(32))`

O limiar experimental é 0,005. A intenção é combinar a separação entre as alternativas com a quantidade de escolhas disponíveis. **Isso é apenas um proxy interpretável de dificuldade**, não um modelo humano treinado, e não reproduz a estrutura completa de árvore usada por Zaidi e Guerzhoy. Evidências ausentes ou inconsistentes fazem o detector manter a classificação comum.

Os valores 0,75 peão, 0,45, 0,95, 0,005 e seis meios-lances são parâmetros conservadores de engenharia para teste. Não são limiares publicados pelo Chess.com nem foram ajustados a rótulos humanos.

## 5. Testes de regressão adicionados

- oferta aceita pelo adversário;
- oferta legal recusada pelo adversário;
- troca equilibrada que não deve ser Brilliant;
- peça que já estava pendurada antes do lance;
- sacrifício criado ao retirar um defensor;
- orientação das Brancas e das Pretas;
- lances de peão não tratados como sacrifício de peça por si só;
- alternativa que já mantém uma vitória praticamente garantida;
- alternativas insuficientes ou com profundidades incompatíveis;
- jogada que não se destaca da segunda alternativa;
- perda excessiva de Expected Points ou posição final ruim.

Os casos de tabuleiro são testes de lógica e legalidade. A qualidade posicional continua dependente das avaliações do Stockfish 19 Lite fornecidas ao classificador; os testes sintéticos não substituem revisão humana nem reanálise com um segundo motor.

## 6. Limitações e próximas verificações

- O detector não tem atualmente um motor humano-like, como Maia, nem uma segunda força de motor para medir o quanto o lance parece ruim em análise rasa e bom em análise profunda.
- A busca de troca hipotética limita-se a recapturas na mesma casa; contra-capturas em outras casas são observadas na linha principal, mas não em uma árvore hipotética completa.
- Sacrifícios cuja compensação é uma ameaça quieta distante, uma sequência além da janela observada ou uma vantagem posicional difícil de quantificar podem não ser reconhecidos.
- A avaliação continua dependente do motor e da profundidade selecionada. O Chess.com informa que classificações podem mudar com diferentes configurações de análise.
- Ainda falta um conjunto rotulado manualmente por jogadores de diferentes ratings para medir precisão, recall e taxa de falsos positivos. A base pública de partidas não contém rótulos oficiais por lance.

## 7. Decisão

A Parte 3 foi implementada como candidata de pesquisa. A `main` não foi modificada e nenhuma versão de produção recebeu o novo detector.

Antes de integrar:
1. passar a suíte completa e os testes end-to-end;
2. revisar uma amostra balanceada de sacrifícios aceitos, recusados, falsos positivos e falsos negativos;
3. obter rótulos humanos independentes, separados por rating;
4. se possível, comparar Stockfish 19 Lite com um motor humano-like ou uma análise rasa controlada;
5. só então ajustar o proxy de dificuldade e o orçamento de busca.
