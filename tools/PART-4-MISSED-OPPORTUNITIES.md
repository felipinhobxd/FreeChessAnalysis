# Parte 4 · Oportunidades perdidas e táticas não encontradas

**Status:** implementação de pesquisa iniciada em ramo isolado.  
**Ramo:** `research/part4-missed-opportunities`  
**Base:** Parte 3, com as mudanças anteriores ainda empilhadas.  
**Produção:** nenhum arquivo foi integrado em `main` ou publicado.

## Objetivo

Reduzir oportunidades táticas importantes que passam despercebidas sem transformar qualquer ameaça visual em uma oportunidade real. O detector deve combinar estrutura legal do tabuleiro com a evidência de avaliação e profundidade do Stockfish.

## Alteração inicial

- Adiciona a identificação de um garfo recém-criado pela peça que acabou de se mover.
- Exige que a peça passe a atacar ao menos dois alvos inimigos importantes, incluindo o rei em xeque ou uma peça maior.
- Só aciona essa nova regra dentro do filtro já existente de perda grande, avaliações confiáveis e profundidade mínima.
- Reaproveita a busca MultiPV já coletada. Não adiciona buscas extras ao Stockfish.
- Registra o motivo e os alvos identificados no resultado de oportunidade perdida.
- Inclui um teste de regressão e um fixture no benchmark existente.
- Passa a executar o benchmark junto de `npm test`.

## Critérios de segurança

A presença de um garfo no tabuleiro, isoladamente, não basta para classificar uma oportunidade. O filtro de avaliação e profundidade continua obrigatório. O reconhecimento atual cobre garfos diretos recém-criados, não todos os garfos possíveis nem todas as consequências táticas. Ataques descobertos, cravadas, desvios, atração, promoção, recursos defensivos e táticas longas seguem como lacunas.

## Validação

O benchmark usa evidência sintética/manual e é apenas uma suíte de regressão. A nova posição de garfo não deve ser tratada como exemplo verificado por Stockfish nem como ground truth. Antes de promover mudanças para produção, ainda serão necessários:
1. build e testes unitários;
2. execução do benchmark sintético;
3. validação de posições reais com Stockfish 19 Lite e revisão independente;
4. medição separada de falsos positivos e falsos negativos em amostra não usada para desenvolver as regras;
5. CI completo, incluindo Chromium e PostgreSQL.

## Dependências e integração

Este ramo parte de `research/part3-brilliant-detection`, que por sua vez inclui as alterações do PR #21. A ordem de integração deve ser reconciliada. Não mesclar este PR diretamente antes de resolver as Partes 2 e 3. `main` e produção permanecem intocadas.
