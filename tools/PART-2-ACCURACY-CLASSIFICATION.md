# Parte 2 · Precisão e classificação de jogadas

**Status atual:** integrada à `main` pelo PR #24 (`9717673`). Este documento preserva o histórico da pesquisa original; não descreve uma branch pendente.  
**Branch histórica:** `research/part2-accuracy-classification`  
**Motor de referência:** Stockfish 19 Lite single-thread, npm 19.0.1, profundidade 14, Hash 24 MB.

## 1. O que foi encontrado

A precisão agregada da partida e a classificação de cada lance são problemas diferentes:

- A precisão por jogador já era calculada separadamente, usando apenas os lances da cor correspondente.
- A precisão por lance usava a curva de Win%/Accuracy e podia tratar como quase gratuita uma queda grande em centipawns quando a posição já estava muito decidida.
- As categorias comuns eram classificadas por limiares fixos de perda de Win%, sem considerar a diferença de rating entre os jogadores.
- O ajuste de pesquisa excluía lances forçados somente quando restavam pelo menos cinco decisões não forçadas. O runtime os excluía sempre. Isso fazia produção e calibração divergirem em partidas curtas/finais forçados.

O Chess.com documenta que a Classification V2 usa Expected Points, considerando rating e avaliação do motor. Os limites publicados para perda de Expected Points são: Excellent até 0,02; Good até 0,05; Inaccuracy até 0,10; Mistake até 0,20; Blunder acima disso. A fórmula interna não é publicada.  
Referências: [Como as jogadas são classificadas?](https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-etc) · [Como a precisão é determinada?](https://support.chess.com/en/articles/8708970-how-is-accuracy-in-analysis-determined)

## 2. Alterações realizadas na pesquisa original e integradas à produção

### 2.1 Expectativa de resultado com rating

Foi criado `dist/expected-points-model.js`, um modelo experimental multinomial com três resultados possíveis:

- derrota: 0 ponto;
- empate: 0,5 ponto;
- vitória: 1 ponto.

As entradas são a avaliação em centipawns do ponto de vista de quem joga e a diferença entre o rating do jogador e o do adversário. Há parâmetros distintos para Bullet, Blitz e Rapid.

O modelo é usado na classificação-base de partidas Chess.com somente quando os dois ratings e a modalidade estão disponíveis. Partidas de outras fontes ou sem ratings usam uma curva de fallback publicada pelo Lichess. Os rótulos Brilliant, Great e Miss não foram reformulados nesta etapa.

**Importante:** isto é uma aproximação empírica baseada no resultado final das partidas. Não é a fórmula oficial do Chess.com e não foi treinada com rótulos oficiais por lance. O módulo `dist/expected-points-model.js` continua identificado como candidato de pesquisa; seus resultados não devem ser apresentados como Expected Points oficial. A calibração de accuracy em `dist/caps2-model.js` é provisória e precisa de uma confirmação em holdout independente novo antes de qualquer substituição.

### 2.2 Alinhamento da agregação por jogador

`aggregateGameAccuracy()` agora reproduz a regra do calibrador:

- com pelo menos cinco lances não forçados, eles são usados e os forçados são excluídos;
- com menos de cinco, todos os lances são mantidos.

Foi adicionado teste para os dois cenários.

### 2.3 Piso opcional de perda em centipawns

O runtime agora aceita o parâmetro opcional `centipawnFloorPerPawn` em `installAccuracyModel()`. Ele permanece em zero por padrão. Quando explicitamente configurado, o cálculo usa:

```text
perdaEfetiva = max(perdaEmExpectedPoints, perdaEmCP / 100 × pisoPorPeão)
```

O piso experimental 2,25 está em `dist/accuracy-research-candidate.js`, separado do modelo padrão e não importado pelo aplicativo. A evidência anterior indicou melhora de MAE no benchmark de precisão agregada, mas a divisão de teste já havia sido examinada em pesquisas anteriores. Portanto, esse candidato não deve ser promovido sem uma nova amostra independente.

### 2.4 Testes de regressão adicionados

- simetria entre Brancas e Pretas no cálculo de Expected Points;
- monotonicidade com a avaliação e com vantagem de rating;
- classificação comum usando a perda de Expected Points;
- fallback correto dos lances forçados;
- ativação opcional e limite do piso de centipawns.

## 3. Validação exploratória do modelo de Expected Points

**Dados:** 10.000 partidas públicas do Chess.com, com divisão por jogador: 6.002 treino, 1.999 validação e 1.999 teste final. Cada jogador permanece em uma única partição. O ajuste abaixo usa somente treino e a avaliação abaixo usa somente validação. O teste final não foi aberto nesta análise.

Foram selecionadas até seis posições pré-lance uniformemente espaçadas por jogador/partida. O peso inverso da amostragem de cada partida foi dividido entre as posições selecionadas. O alvo foi o resultado final da partida visto pelo jogador que estava para jogar.

| Métrica ponderada na validação | Curva fixa | Modelo por modalidade + rating |
|---|---:|---:|
| Brier (menor é melhor) | 0,20751 | **0,15072** |
| Erro absoluto médio | 0,38402 | **0,32626** |
| Log loss | 0,64170 | **0,52235** |

A redução do Brier foi de **27,4%**. Um bootstrap aproximado por partida, estratificado pelas células originais da amostra, estimou redução média de 0,0567, com intervalo aproximado de 95% entre 0,0505 e 0,0629. Como a amostra tem seleção estratificada e pesos desiguais, esse intervalo é exploratório, não uma inferência completa do desenho amostral.

| Modalidade | Brier da curva fixa | Brier do candidato |
|---|---:|---:|
| Bullet | 0,23812 | **0,18929** |
| Blitz | 0,20891 | **0,16864** |
| Rapid | 0,19947 | **0,12809** |

O sinal é consistente nas três modalidades. Ainda assim, os resultados medem previsão do resultado final da partida, não a concordância de cada rótulo de lance com o Chess.com.

## 4. O que ainda não pode ser comprovado

A API pública do Chess.com fornece precisão agregada por jogador/partida, não rótulos oficiais CAPS2 nem rótulos oficiais de classificação para cada lance. Portanto, não é possível calcular precisão, recall ou taxa real de falsos positivos de Excellent, Good, Inaccuracy, Mistake e Blunder contra a classificação oficial apenas com esta base.

A nova camada melhora a calibração do resultado esperado na validação, mas a qualidade final dos rótulos por lance ainda precisa de uma amostra rotulada por revisão oficial ou de uma avaliação manual controlada. Antes de promover qualquer novo conjunto de parâmetros ao baseline de produção, é obrigatório repetir a validação em uma divisão por jogadores nova e intocada.

O piso CP 2,25 continua experimental: o resultado anterior foi promissor, mas o teste correspondente não é um holdout intocado. O efeito também variou por faixa de rating.

## 5. Decisão e estado atual

A pesquisa original foi integrada à `main` pelo PR #24. A agregação por jogador e a classificação baseada em Expected Points fazem parte do runtime atual; o piso CP experimental não deve ser tratado como limiar universal nem ativado sem validação.

- A versão de produção usa `dist/expected-points-model.js` como aproximação de Expected Points, condicionada por rating/modalidade quando há dados suficientes, com fallback quando não há.
- A implementação não reproduz a fórmula proprietária do Chess.com e não foi treinada em rótulos oficiais por lance.
- O baseline de accuracy carregado por `dist/review-metrics.js` permanece provisório. O resultado do split de 10 mil jogos foi exploratório, pois o holdout final havia sido inspecionado em ciclos anteriores.
- O candidato de calibração só deve substituir o baseline após uma avaliação player-disjoint nova, pré-registrada e sem consulta ao holdout durante o ajuste.
- Brilliant, Great e Miss têm regras próprias documentadas na etapa específica; não são resultados diretos do ajuste Expected Points.
