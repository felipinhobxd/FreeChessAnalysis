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
