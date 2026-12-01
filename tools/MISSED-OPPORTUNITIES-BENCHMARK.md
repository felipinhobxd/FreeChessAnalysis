# Benchmark de oportunidades perdidas

Este benchmark é um conjunto pequeno de regressão com posições selecionadas manualmente. Ele **não é** uma amostra ampla nem um padrão-ouro gerado por motor: avaliações e linhas PV dos fixtures são entradas sintéticas/manualmente especificadas. Precisão e recall servem apenas para detectar regressões nesse conjunto, não para afirmar a qualidade real do detector.

## Execução

`npm run test:missed-opportunities`

O comando também é executado por `npm test`, portanto faz parte da validação de build.

## Cobertura atual

- Positivos: mate, mate mais rápido, ataque à dama, ganho material durável, garfo recém-criado, remoção do único defensor e desvio do defensor.
- Negativos do benchmark geral: recaptura que anula o ganho, alternativas MultiPV quase equivalentes, profundidade insuficiente e cravada preexistente.
- Os negativos específicos de desvio com segundo defensor e sem ataque novo permanecem nos testes unitários do motivo. Eles exigem que `deflection` seja rejeitado, mas não entram na métrica geral porque outra classificação de ganho material pode continuar correta.
- Confere os rótulos esperados nos casos positivos e exige abstenção nos negativos.
- Emite TP, FN, FP, precisão e recall do conjunto sintético.

## Limitações e próximos passos

O novo padrão de garfo identifica quando a peça movida passa a atacar pelo menos duas peças inimigas importantes, incluindo rei em xeque ou uma peça maior. Ele é combinado com a perda de avaliação já exigida pelo detector. Isso é evidência tática estrutural, não uma prova completa de que a sequência vence material: o motor ainda precisa confirmar a consequência na avaliação.

O corpus ainda não cobre de forma ampla garfos sem xeque, atração/isco em geral, peças presas, ataques descobertos variados, promoções, lances tranquilos, recursos defensivos, zugzwang ou táticas complexas de vários lances. O novo desvio exige ataque recém-criado ao único defensor, deslocamento da mesma peça e captura legal do alvo na sequência. O fixture de garfo também usa avaliação/PV sintéticas. Não use os números deste benchmark como taxa real de precisão, recall ou falsos positivos. Posições futuras devem ter a melhor jogada, alternativas, profundidades e resultado verificados independentemente por Stockfish 19 Lite ou por uma segunda referência de motor.


## Checagem adicional em posições reais do Lichess

A execução CI #46553178155 (commit `9c6b6db`) amostrou **90 posições positivas**, dez por tema: attraction, deflection, discovered-attack, fork, hanging-piece, mate, pin, skewer e trapped-piece. Todas as 90 soluções publicadas foram escolhidas como primeira linha pelo Stockfish 19 Lite na profundidade 14, MultiPV 3, sem scores limitados.

O detector emitiu algum sinal em **86/90** posições. O motivo detectado coincidiu exatamente com o único tema usado para selecionar a posição em **41/90**: attraction 4/10, deflection 0/10, discovered-attack 2/10, fork 7/10, hanging-piece 5/10, mate 10/10, pin 2/10, skewer 6/10 e trapped-piece 5/10.

**Interpretação correta:** este é um teste de estresse positivo, não uma estimativa de recall. Um detector pode encontrar um motivo tático diferente do tema que deu origem ao puzzle; por isso, “não coincidiu com o tema” não significa automaticamente falso negativo. Como não há um conjunto negativo, este teste não mede falsos positivos nem precisão. O relatório do workflow declara essas mesmas limitações.

Fonte: [workflow real-tactical-benchmark](https://github.com/felipinhobxd/FreeChessAnalysis/actions/runs/46553178155). O banco público de puzzles do Lichess é CC0; a amostra foi reavaliada localmente no CI com Stockfish 19 Lite.
