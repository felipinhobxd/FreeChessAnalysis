# Parte 2 · Segunda análise seletiva dos lances críticos

## Objetivo

A revisão normal continua usando Stockfish 19, o modo escolhido pelo usuário, a profundidade configurada e MultiPV 3. Ao terminar essa primeira passada, o aplicativo pode executar uma segunda busca apenas nas posições que tenham evidência de instabilidade ou relevância tática.

A etapa adicional não reduz a profundidade principal nem troca de engine. Para uma revisão configurada em depth 14, a busca adicional é depth 18. O acréscimo é limitado a quatro plies de profundidade de busca, sem alterar o valor de referência da revisão original.

## Critérios de seleção

O planejador `dist/critical-reanalysis.js` prioriza:

1. Scores delimitados pelo UCI, que não devem ser usados como avaliação exata.
2. Erros graves, oportunidades perdidas e erros.
3. Lances brilhantes e ótimos, para conferir sacrifícios e decisões de alta relevância.
4. Posições em que a melhor jogada mudou pelo menos duas vezes durante a busca, ou só apareceu nos 35% finais da profundidade observada.
5. Posições com mate detectado ou uma perda de avaliação de pelo menos 1,8 peões.
6. Desvios táticos com captura, promoção ou xeque quando a perda estimada é relevante.

A lista é ordenada por prioridade. Cada lance reserva o par anterior/depois em conjunto, para que os dois scores usados na reclassificação tenham a mesma profundidade. O orçamento evita que uma partida inteira seja pesquisada novamente.

## Limites por ambiente

| Ambiente | Máximo de lances | Máximo de posições | Profundidade adicional |
|---|---:|---:|---:|
| Desktop | 9 | 18 | profundidade principal + 4 |
| Mobile | 4 | 8 | profundidade principal + 4 |

O número efetivo de lances também é limitado pela proporção do tamanho da partida. Não há segunda passada se os dados da primeira busca não mostrarem posições críticas.

## Integridade dos resultados

- A primeira análise continua sendo a referência uniforme da partida.
- Cada reclassificação usa antes/depois no mesmo depth adicional e até três linhas MultiPV.
- Scores com lowerbound/upperbound são descartados da evidência exata.
- Se uma busca adicional falhar, os resultados da revisão principal são mantidos. Uma busca incompleta não substitui os scores anteriores.
- O cache principal continua armazenando apenas a profundidade original. A análise mais profunda é salva em uma seção separada e reaplicada quando a revisão é restaurada.
- A coleta comunitária recebe uma cópia da primeira passada. Ela não mistura avaliações depth 14 e depth 18 em uma única amostra declarada como depth 14.

## Testes

- `tests/critical-reanalysis.test.mjs`: prioridade, instabilidade, mate, score limitado, orçamento e pares completos.
- `tests/critical-reanalysis.integration.spec.mjs`: simula uma posição cujo melhor lance oscila durante a busca e confirma duas novas buscas depth 18 com MultiPV 3, preservando a revisão base depth 14.
- `tests/mobile-review.integration.spec.mjs`: garante que posições comuns sem evidência suficiente não provoquem buscas adicionais.
- `tests/mobile-review-benchmark.integration.spec.mjs`: contabiliza a busca base e as buscas críticas adicionais no benchmark mobile.

## Limitações

A profundidade adicional aumenta o tempo total quando há posições selecionadas. Não é uma prova matemática de que a classificação está correta, nem substitui uma validação externa com partidas anotadas por humanos. É uma verificação de consistência mais forte, feita pelo mesmo Stockfish 19 e com o mesmo número de linhas. Os limites de seleção são conservadores e devem ser ajustados somente com benchmarks representativos.
