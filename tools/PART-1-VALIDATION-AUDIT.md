# Parte 1 · Auditoria de precisão, Brilliant e oportunidades perdidas

**Status:** auditoria concluída; sem promoção de modelos ou alteração de limiares em produção.  
**Branch:** `research/part1-validation-audit`  
**Base:** `main` em `fef0ce90ca00820a3f7adbe312c45a6e0cc0d0c1`.  
**Escopo:** examinar a evidência já existente, distinguir regressão sintética de validação real e definir o que pode ou não ser concluído.

## 1. Resultado executivo

| Área | Evidência disponível | Conclusão |
|---|---|---|
| Accuracy / aproximação CAPS2 | 10.000 partidas, Stockfish 19 Lite depth 14, divisão de jogadores 60/20/20 | Candidato promissor; holdout final foi reutilizado para comparar o piso CP 2,25. Não há mais holdout intocado para novos ajustes. |
| Classificação por lance | Modelo Expected Points treinado contra resultado final de partidas | É um proxy empírico, não rótulo oficial Chess.com por lance. |
| Brilliant | Cinco testes unitários de regras de sacrifício, mais checks de coerência MultiPV no classificador | Regras conservadoras cobertas; sem corpus humano independente para medir precisão/recall. |
| Oportunidades perdidas | 24 fixtures sintéticas e 90 posições positivas do Lichess reanalisadas com Stockfish | Boa cobertura de cenários conhecidos; falta conjunto negativo representativo para avaliar falsos positivos. |

A decisão desta etapa é **não ajustar o modelo ativo nem afrouxar detectores**. Os números existentes são úteis, mas não autorizam afirmar qualidade populacional ou equivalência ao Chess.com.

## 2. Accuracy / calibração 10k

### Dados e separação

O relatório `caps2-10k-stratified-report.json` registra 10.000 jogos de origem, Stockfish 19 Lite single-threaded npm 19.0.1, depth 14 e divisão determinística por identidade do jogador: 60% treino, 20% validação e 20% teste final. O mesmo jogador não aparece em mais de uma partição. O relatório contém 9.003 jogadores no treino, 2.952 na validação e 2.980 no teste; 6.002 jogos foram usados no treino, 1.999 na validação e 1.999 no teste final.

A métrica supervisionada é a **accuracy pública agregada por jogador/partida**. A API pública não fornece rótulos oficiais de CAPS2 por lance. Portanto, os centipawns e características de cada posição são variáveis explicativas, não ground truth de classificação individual.

### Métricas do primeiro ajuste 10k

O primeiro candidato foi avaliado no teste final uma vez:

| Métrica no teste | Baseline | Candidato sem piso CP |
|---|---:|---:|
| Lados de jogador | 3.998 | 3.998 |
| MAE | 14,247 | 4,788 |
| RMSE | 16,232 | 6,271 |
| Viés | +14,208 | +1,031 |

Por modalidade, o MAE do primeiro candidato foi 5,267 em Bullet (458 lados), 4,370 em Blitz (1.552 lados) e 4,908 em Rapid (1.988 lados). Isso é evidência de melhoria forte para o alvo agregado usado, com o motor e a amostra definidos no experimento; não demonstra que a fórmula privada CAPS2 foi reproduzida nem que cada rótulo de lance está correto.

### O holdout foi consumido para comparação adicional

Depois, o arquivo `caps2-floor-validation-summary.json` comparou o candidato sem piso com o piso de 2,25 **nos mesmos 3.998 lados do mesmo conjunto final**:

| Variante | MAE | RMSE | Viés |
|---|---:|---:|---:|
| Sem piso CP | 4,737 | 6,285 | +0,760 |
| Piso CP 2,25 | 4,483 | 5,915 | −0,616 |

A comparação também incluiu bootstrap pareado por partida com 5.000 réplicas. O ganho médio de MAE foi 0,254 ponto, com intervalo aproximado de 95% entre 0,166 e 0,339. Porém, como esse mesmo holdout foi consultado para avaliar a variante com piso, esses números **não são uma nova confirmação independente**. O holdout deixou de ser intocado para quaisquer outras escolhas de parâmetro, limiar ou variante.

O modelo em `main` permanece com status `provisional` e inclui o piso 2,25. A auditoria não o substitui, não muda os coeficientes e não o promove para “calibrado”. A melhoria numérica observada é promissora, mas o uso repetido do teste final exige uma nova avaliação cega.

### Protocolo exigido para a próxima calibração

1. Criar um holdout final por jogador usando jogadores que não apareçam em nenhum dos relatórios/experimentos já inspecionados, inclusive a rodada de 10k e os testes de 2k.
2. Definir a regra de seleção e os parâmetros candidatos antes de abrir esse holdout.
3. Manter os dois jogadores de cada partida na mesma partição; excluir partidas cruzadas.
4. Amostrar com pesos de inclusão e estratos por Bullet/Blitz/Rapid, rating, resultado e comprimento.
5. Treinar e selecionar somente em treino/validação; abrir o teste final uma única vez.
6. Publicar MAE, RMSE, viés, cobertura e resultados por modalidade/faixa. Manter a baseline se a melhoria global vier acompanhada de regressão importante em algum segmento.

Não é necessário rodar Stockfish depth 14 nos 500 mil jogos. O dataset grande serve para definir a população e selecionar uma amostra de posições/jogos; a análise de motor deve ficar limitada à amostra estratificada.

## 3. Expected Points e classificação por lance são outra validação

A classificação de jogadas usa `dist/expected-points-model.js`, que estima a probabilidade de derrota, empate e vitória a partir da avaliação da posição, diferença de rating e modalidade. O modelo foi ajustado ao **resultado final da partida do ponto de vista de quem joga**, não a rótulos oficiais Excellent/Good/Inaccuracy/Mistake/Blunder nem a valores oficiais Expected Points por posição.

O relatório desse candidato registra 22.022 posições de 1.999 jogos de validação. Na comparação reportada, o Brier score foi 0,1507 para o candidato contra 0,2075 para a curva de fallback; o MAE foi 0,3263 contra 0,3840 e o log-loss 0,5223 contra 0,6417. Esses números avaliam previsão do resultado final em posições amostradas, não concordância de categorias por lance.

O próprio módulo permanece marcado como `research-candidate` e registra que a partição de validação de 10k já havia sido usada em pesquisas anteriores. Assim, os resultados são exploratórios, não uma confirmação cega nova. O modelo pode servir como aproximação transparente para alimentar a classificação, mas não deve ser descrito como implementação oficial de Expected Points ou como comprovadamente equivalente ao Chess.com. Para medir os rótulos, ainda seriam necessários lances rotulados de forma independente e uma amostra não usada no desenvolvimento.

## 4. Brilliant

O detector atual combina prova local de sacrifício material voluntário e líquido com qualidade do lance e evidência MultiPV coerente. Isso é substancialmente mais seguro do que rotular qualquer lance cuja primeira PV capture uma peça.

A suíte `tests/brilliant-analysis.test.mjs` tem cinco fixtures:
- sacrifício voluntário de cavalo com custo material duradouro;
- oferta de bispo devolvida por recaptura;
- lance forçado;
- oferta de peão;
- posição/lance ausente ou inválido.

Esses testes comprovam regras específicas do algoritmo; não representam amostra de partidas, nem medem precision/recall. O classificador também declara `humanFindingDifficulty: 'not-measured'`: singularidade da melhor linha e estabilidade da busca não equivalem à dificuldade humana de encontrar um lance.

**Próxima validação necessária:** montar conjunto de casos positivos e negativos, de ratings e fases diferentes, com critérios publicados e duas revisões humanas independentes. A anotação deve registrar se houve sacrifício voluntário real, se o lance é sound, se havia alternativa igualmente boa e se a dificuldade percebida foi suficiente. Resolver discordâncias antes de calcular métricas. Não usar apenas partidas de elite nem exemplos escolhidos para agradar o detector.

## 5. Oportunidades perdidas e táticas

### Benchmark sintético existente

O benchmark `npm run test:missed-opportunities` contém 24 fixtures selecionadas/manualizadas. É uma suíte de regressão útil para mates, ganho material, garfos, remoção/desvio de defensor e casos negativos conhecidos. As avaliações e PVs são fornecidas pelos próprios fixtures; portanto, a suíte não é um ground truth de Stockfish e seus números não representam taxa de acerto em partidas reais.

### Checagem em 90 puzzles reais

O workflow [real-tactical-benchmark #46553178155](https://github.com/felipinhobxd/FreeChessAnalysis/actions/runs/46553178155) percorreu 6.193.530 linhas do banco de puzzles do Lichess, encontrou 1.078.946 elegíveis e selecionou 90 (10 por tema). Todas as 90 soluções publicadas foram escolhidas como melhor lance pelo Stockfish 19 Lite depth 14, MultiPV 3, sem scores limitados.

| Tema de origem | Posições | Sinal do detector | Correspondência exata com o tema |
|---|---:|---:|---:|
| Attraction | 10 | 9 | 4 |
| Deflection | 10 | 10 | 0 |
| Discovered attack | 10 | 10 | 2 |
| Fork | 10 | 10 | 7 |
| Hanging piece | 10 | 8 | 5 |
| Mate | 10 | 10 | 10 |
| Pin | 10 | 10 | 2 |
| Skewer | 10 | 10 | 6 |
| Trapped piece | 10 | 9 | 5 |
| **Total** | **90** | **86** | **41** |

**Não chamar 86/90 de recall nem 41/90 de precisão.** Todos os exemplos são positivos. Um detector pode encontrar um motivo diferente do tema do puzzle e ainda estar correto; por isso, não corresponder ao tema não significa automaticamente falso negativo. Sem posições negativas, a experiência não mede falsos positivos nem precisão. O relatório original do workflow registra essa limitação.

### Próxima validação necessária

- Positivos: puzzles públicos com melhor lance, PV e tema confirmados pelo motor.
- Negativos: posições de partidas normais, com amostragem independente e controles difíceis (ameaças visuais que não ganham material, garfos neutralizados, peças já atacadas, táticas preexistentes, recapturas e defesas).
- Revisão humana independente dos positivos e negativos; o próprio detector não pode definir seu ground truth.
- Divisão development/test por partida e jogador, evitando que posições da mesma partida cruzem os conjuntos.
- Relatório por motivo com TP, FP, FN, precision, recall e cobertura; separar “detector encontrou algum motivo” de “detectou o motivo anotado”.

Não alterar os limiares até o benchmark balanceado mostrar em quais motivos o detector erra.

## 6. Alterações feitas nesta etapa

- Foi criada esta auditoria e atualizada a documentação de estado.
- O benchmark tático agora documenta explicitamente os números e limitações da rodada real de 90 puzzles.
- A documentação Brilliant explicita a diferença entre prova sintética de sacrifício e validação humana.
- Nenhum valor de `dist/caps2-model.js`, limiar de classificação ou regra de Brilliant/oportunidade perdida foi modificado.
- Nenhuma análise adicional do Stockfish foi iniciada e o dataset bruto de 500k não foi alterado.

## 7. Critérios para considerar a Parte 1 encerrada

A auditoria e a documentação das evidências foram concluídas. A validação estatística definitiva continua como trabalho de uma amostra nova, porque os conjuntos existentes já foram inspecionados. A Parte 2 do plano (segunda análise seletiva de lances críticos) é uma etapa separada e só deve começar depois de autorização explícita.
