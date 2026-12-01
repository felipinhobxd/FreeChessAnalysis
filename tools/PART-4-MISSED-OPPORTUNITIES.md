# Parte 4 · Oportunidades perdidas e táticas não encontradas

**Status atual:** a base da Parte 4 foi integrada à `main` pelo PR #24 (`9717673`) e ampliada pelo PR #26 (`a83186a`). Este arquivo descreve a etapa inicial da pesquisa, não a cobertura completa do código atual.  
**Branch histórica:** `research/part4-missed-opportunities`  
**Base histórica:** Parte 3, com as mudanças anteriores empilhadas.

## Objetivo

Reduzir oportunidades táticas importantes que passam despercebidas sem transformar qualquer ameaça visual em uma oportunidade real. O detector deve combinar estrutura legal do tabuleiro com a evidência de avaliação e profundidade do Stockfish.

## Detecção implementada na etapa original

- Reconhece garfos diretos recém-criados pela peça que se moveu.
- Amplia os alvos válidos: também reconhece pares de peças menores (bispo/cavalo), desde que o valor material conjunto seja relevante; um rei em xeque mais outra peça também qualifica.
- Reconhece ataques descobertos por bispos, torres ou damas contra damas e torres adversárias, exigindo que a linha de ataque seja nova após o lance.
- Detecta cravadas absolutas/relativas e espetos recém-criados em linhas de bispos, torres e damas, comparando a geometria antes e depois do lance.
- Mantém os filtros de avaliação, diferença entre a melhor continuação e o lance jogado, e profundidade mínima.
- Reaproveita a busca MultiPV já coletada. Não adiciona buscas extras ao Stockfish.
- Registra o motivo, o padrão tático e os alvos identificados no resultado da oportunidade perdida.
- Acrescenta testes unitários e fixtures de regressão para os novos padrões.
- Executa o benchmark junto de `npm test`.

## Critérios de segurança

A presença de um garfo ou de um ataque descoberto no tabuleiro, isoladamente, não basta para classificar uma oportunidade. Os filtros de avaliação e profundidade continuam obrigatórios. O reconhecimento ainda é local: não cobre todos os desvios, atração, remoção de defensores, ataques duplos indiretos, recursos defensivos ou combinações longas. Os testes estruturais de cravada e espeto não substituem a validação tática completa pelo motor. Um ataque descoberto é reportado apenas quando uma peça deslizante que já estava no tabuleiro passa a atacar uma dama ou torre adversária; não se afirma que o alvo esteja matematicamente ganho sem a confirmação do motor.

## Validação

O benchmark usa evidência sintética/manual e é apenas uma suíte de regressão. As posições de garfo e ataque descoberto adicionadas não devem ser tratadas como exemplos verificados por Stockfish nem como ground truth. Antes de promover mudanças para produção, ainda serão necessários:
1. build e testes unitários;
2. execução do benchmark sintético;
3. validação de posições reais com Stockfish 19 Lite e revisão independente;
4. medição separada de falsos positivos e falsos negativos em amostra não usada para desenvolver as regras;
5. CI completo, incluindo Chromium e PostgreSQL.

## Dependências e integração

Este ramo parte de `research/part3-brilliant-detection`, que por sua vez inclui as alterações do PR #21. A ordem de integração deve ser reconciliada. Não mesclar este PR diretamente antes de resolver as Partes 2 e 3. `main` e produção permanecem intocadas.


## Estado na versão de produção

A implementação atual está em `dist/review-evidence.js` e inclui, além dos motivos descritos nesta etapa, remoção/desvio de defensor, atração, peça presa e padrões que surgem mais tarde na PV (até 12 meios-lances). Os detectores reaproveitam as linhas já produzidas pelo Stockfish; sua presença não reduz a profundidade nem adiciona uma segunda busca de rotina.

**Limite de validação:** o benchmark de regressão usa posições/avaliações sintéticas ou especificadas manualmente. Ele comprova os casos cobertos pelas fixtures, não a taxa de acerto em partidas reais. O benchmark adicional com puzzles reais do Lichess verifica uma amostra positiva de posições com Stockfish 19 Lite depth 14, mas não fornece um conjunto amplo de negativos nem permite estimar falsos positivos em produção.
