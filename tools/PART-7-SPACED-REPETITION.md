# Parte 7 · Repetição espaçada dos próprios erros

## Objetivo

Transformar os puzzles já extraídos das revisões em uma fila de treino recorrente. O jogador não precisa procurar novamente uma partida antiga: o arquivo mostra quais exercícios venceram e abre primeiro o próximo erro que precisa ser revisto.

## Como funciona

- Um exercício entra na agenda quando o jogador conclui uma tentativa, acertando ou esgotando as três vidas.
- Um acerto na primeira tentativa, sem dica, recebe qualidade 5; na segunda, 4; com mais tentativas ou dica, 3. Uma tentativa encerrada sem solução recebe 1.
- O agendador é inspirado no SM-2, mas usa intervalos iniciais conservadores de 1 e 3 dias. A partir da terceira repetição bem-sucedida, multiplica o intervalo anterior pelo fator de facilidade.
- Um resultado abaixo de 3 reinicia a sequência de acertos e programa uma nova tentativa para o dia seguinte. O fator de facilidade diminui, respeitando o piso de 1,3.
- O intervalo tem limite de 365 dias. A agenda guarda a próxima data, o número de acertos consecutivos, o fator de facilidade e a qualidade da última tentativa.
- Ao vencer, o exercício pode ser reaberto diretamente pela lista do arquivo. Uma tentativa em andamento não é reiniciada se a página for fechada ou recarregada.
- Puzzles já concluídos antes da Parte 7, mas ainda sem agenda, entram como revisão vencida imediatamente ao abrir a partida. O progresso antigo é preservado até a nova tentativa ser concluída.

## Armazenamento e desempenho

A agenda fica dentro do progresso de cada puzzle já salvo no registro local da partida. Não cria outra base IndexedDB, não exige migração, não executa buscas adicionais do Stockfish e não envia posições automaticamente à rede. O backup completo e a sincronização opcional já transportam o registro inteiro, portanto também transportam a agenda.

Os exercícios continuam sendo posições verificadas pela revisão existente e aceitam as alternativas que o coach já considera equivalentes. O agendador não altera avaliações, profundidade, accuracy ou classificação de lances.

## Validação

Os testes unitários cobrem intervalos, crescimento, limite anual, falhas, dicas, tentativas repetidas, datas vencidas, dados malformados e validação de backup. O teste de integração do arquivo verifica que as revisões pendentes aparecem na lista.

## Referências de produto

- [henrikamnas/chess-analyzer](https://github.com/henrikamnas/chess-analyzer): padrões recorrentes a partir de partidas anteriores e puzzles com repetição espaçada.
- [jcabiles/chess-coach](https://github.com/jcabiles/chess-coach): transforma os próprios erros em exercícios recorrentes e mantém o treino local.

Esses repositórios foram consultados como referências de comportamento. Esta implementação é independente e não reutiliza seu código.

## Limites

Este agendador é uma ferramenta prática de organização do treino, não uma alegação de superioridade pedagógica validada em estudo controlado. Ele agenda apenas erros que já passaram pela revisão e só começa a criar intervalos depois da primeira tentativa concluída.
