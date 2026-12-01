# Parte 6 · Padrões táticos avançados e combinações mais longas

**Status atual:** integrada à `main` pelo PR #26 (`a83186a`). O código está em `dist/review-evidence.js`; este documento registra o escopo e as limitações da promoção.  
**Branch histórica:** `research/part6-advanced-tactical-patterns`  
**Base histórica:** `research/part4-missed-opportunities`.

## Origem do escopo

A auditoria da Parte 4 documentou lacunas em atração/remoção de defensores, peças presas e combinações longas. Esta etapa começa pelos casos em que já existe uma prova reproduzível na linha principal do Stockfish: remoção do único defensor e padrões táticos que surgem depois do primeiro lance da PV.

## Mudanças implementadas e integradas

### 1. Remoção de defensor

O detector só informa `remove-defender` se a sequência legal comprovar todos estes pontos:

1. A peça-alvo é uma dama ou torre adversária e já estava atacada pelo jogador.
2. Uma peça adversária era o único defensor identificado pela posição.
3. A linha do Stockfish captura esse defensor.
4. A resposta do adversário não recoloca um defensor na casa da peça-alvo.
5. O próximo lance do jogador captura legalmente a peça-alvo.

A detecção informa as casas e peças do defensor e do alvo, além do meio-lance da linha em que o padrão foi concluído. Não basta encontrar uma peça atacada ou uma captura isolada.

### 2. Motivos táticos em qualquer ponto da PV

A verificação de garfos, cravadas, espetos e ataques descobertos agora percorre os lances legais da principal variação, até o limite já usado pelo leitor da PV (12 meios-lances). Assim, uma combinação pode começar com um lance preparatório e só criar o padrão tático no segundo, terceiro ou lance posterior.

O resultado inclui `linePly`, indicando em qual meio-lance o padrão apareceu. Os mesmos filtros conservadores de avaliação, diferença de pontuação e profundidade continuam obrigatórios.

### 3. Identidade dos padrões

A comparação entre a posição anterior e posterior agora inclui o quadrado do atacante, além do motivo e dos dois alvos. Isso evita que uma cravada ou espeto que já existia seja rotulada novamente como uma tática recém-criada.

### 4. Desvio do único defensor

O detector também reconhece um desvio de defensor quando a PV legal comprova esta sequência:

1. Uma dama ou torre adversária já está atacada, mas possui exatamente um defensor.
2. O lance da nossa linha cria um ataque novo contra esse defensor.
3. A resposta adversária desloca a mesma peça defensora para outra casa.
4. A peça-alvo continua no tabuleiro, deixa de ter defesa adversária e permanece atacada.
5. O próximo lance da nossa linha captura legalmente a dama ou torre.

O resultado usa o motivo `deflection`, aponta as casas do defensor e do alvo e registra o meio-lance que iniciou o desvio. O detector se abstém se a ameaça ao defensor já existia, houver outro defensor, a resposta mover outra peça ou a captura final não for legal.

### 5. Atração para uma casa atacada

O motivo `attraction` exige uma sequência em que:

1. Nosso lance inicial dá xeque ou cria uma ameaça nova contra a peça adversária.
2. A resposta adversária desloca uma dama, torre, bispo ou cavalo para uma casa que passou a ser atacada por nós após o lance inicial.
3. O lance seguinte captura legalmente essa mesma peça na nova casa.

O detector compara os atacantes da casa de destino antes e depois do lance de atração, confirma que a mesma peça fez a resposta e replaya a captura final no tabuleiro. Uma peça que simplesmente se move para uma casa que já estava atacada antes não recebe esse motivo.

### 6. Peças presas

O motivo `trapped-piece` só é emitido quando a posição após um lance da nossa linha prova que:

1. A peça adversária é cavalo, bispo, torre ou dama e está atacada.
2. Ela possui pelo menos um lance legal, mas cada saída legal permite uma captura legal imediata.
3. A resposta adversária da PV não move essa peça para longe.
4. O próximo lance da nossa linha captura legalmente a peça na casa original.

As casas de fuga são verificadas com lances legais e as capturas são testadas pela lista de respostas legais. Isso evita depender apenas de ataques geométricos, que poderiam contar uma peça cravada como atacante. Peças sem nenhum lance legal são excluídas para não confundir uma peça presa com uma peça imobilizada ou cravada.

O resultado informa a casa da peça e o meio-lance em que o cerco foi criado. O detector exige a captura na mesma linha legal; não chama de peça presa uma peça que ainda consegue fugir para uma casa segura.

## Custo e qualidade

- O trabalho reutiliza a PV/MultiPV produzida pela revisão normal.
- Não adiciona chamadas ou buscas extras ao Stockfish.
- A inspeção adicional fica limitada à sequência já disponível, com no máximo 12 meios-lances.
- Quando a linha é incompleta, ilegal ou não comprova todas as etapas, o detector deve se abster.

## Testes adicionados

- Remoção do único defensor seguido pela captura da dama.
- Desvio do único defensor por uma ameaça recém-criada, seguido da captura da dama.
- Cavalo atacado sem casas seguras de fuga, seguido da captura legal; caso negativo com uma saída segura disponível.
- Dama atraída para uma casa recém-atacada após um xeque descoberto; caso negativo quando a casa de destino já estava atacada antes.
- Casos negativos de desvio com segundo defensor e sem ataque novo ao defensor.
- Garfo que só aparece no terceiro meio-lance da combinação.
- Cravada preexistente que não pode ser rotulada como recém-criada.

O benchmark continua sendo sintético e não mede precisão/recall em partidas reais. A promoção depende de build, testes, CI e validação independente em posições reais com Stockfish 19 Lite.

### Última validação de CI

[Execução #46517037830](https://github.com/felipinhobxd/FreeChessAnalysis/actions/runs/46517037830), concluída com sucesso no commit `058632bea6981e37903c902061393f226815e442`:

- Build e **200 testes unitários**: sucesso.
- Benchmark sintético: **24 casos**, 20 positivos e 4 negativos; 20/20 positivos reconhecidos, 0 falsos negativos e 0 falsos positivos.
- Chromium / Playwright: **29 testes passaram**.
- PostgreSQL e type-check Deno: sucesso.
- Benchmark mobile real: ignorado pela condição do workflow, não por falha.

O benchmark usa posições e avaliações sintéticas/manualmente especificadas. Seus indicadores demonstram cobertura das fixtures, não precisão em partidas reais. A validação independente com Stockfish 19 Lite em posições reais continua pendente.

## Limites que permanecem

Esta implementação não declara resolvidos todos os padrões listados na auditoria anterior. Atração/isco fora da sequência restrita que termina em captura legal e combinações que exigem explorar respostas alternativas fora da PV ainda precisam de provas próprias, fixtures positivas e negativas e controle de orçamento antes de serem ativadas. Não são inferidas apenas porque uma sequência parece tática.

## Integração

A Parte 6 foi integrada à `main` pelo PR #26. A antiga proposta de puzzles comunitários (PR #25) foi fechada sem merge e não faz parte do produto atual. As limitações de validação descritas neste documento continuam válidas para novas ampliações do detector.


## Estado da validação real

A CI aprovada e o benchmark de 24 fixtures verificam regressões conhecidas, mas essas fixtures são sintéticas/manualizadas. A amostra adicional de 90 posições de puzzles públicos do Lichess, reavaliada com Stockfish 19 Lite depth 14, é uma checagem real de posições positivas; não inclui negativos representativos suficientes para calcular precisão/recall. Portanto, não deve ser usada para afirmar que o detector tem determinada taxa de falsos positivos ou negativos em partidas comuns.

A promoção de novas regras táticas deve continuar condicionada a um corpus independente com posições positivas e negativas, linhas e resultados verificados pelo motor, orçamento de busca documentado e revisão humana do motivo comunicado ao jogador.
