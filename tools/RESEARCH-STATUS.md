# Estado da pesquisa, produção e próximas validações

Atualizado em 1º de dezembro de 2026, após os PRs #30, #33, #34, #37, #38, #39 e #40.

Este documento separa três coisas que não devem ser misturadas: código que já está em produção, candidatos de pesquisa e evidência que ainda falta. “Passou nos testes” significa que as regressões conhecidas passaram; não significa que um modelo esteja calibrado para toda a população de partidas.

## O que já está integrado

| Área | Estado atual | Onde verificar |
|---|---|---|
| Precisão e classificação por Expected Points | Integração original pelo PR #24; aproximação própria, nunca fórmula oficial do Chess.com | `dist/review-classification.js`, `dist/expected-points-model.js`, `dist/review-metrics.js` |
| Lances brilhantes | Detector conservador de sacrifício voluntário, qualidade do lance e evidência MultiPV | `dist/brilliant-analysis.js`, `dist/review-classification.js` |
| Oportunidades perdidas | Mate, ganho material, garfos, ataques descobertos, cravadas, espetos e outros padrões com validação legal da linha | `dist/review-evidence.js` |
| Motivos táticos avançados | Remoção/desvio de defensor, atração, peça presa e padrões que aparecem mais tarde na PV; PR #26 | `dist/review-evidence.js` |
| Mobile | Pool Lite de dois workers somente em aparelhos que passam os gates de CPU/memória; mantém depth/MultiPV | `dist/mobile-review.js`, `tests/mobile-review-benchmark.integration.spec.mjs` |
| Arquivo de estudos | Backup/importação, histórico e estatísticas locais; explorador de aberturas externo do Lichess; PR #33 e Parte 3 | `dist/archive-backup.js`, `dist/player-history.js`, `dist/opening-explorer.js`, `dist/opening-explorer-api.js`, `dist/study-storage.js` |
| Foco de aprendizagem | Foco de treino por partida com limites de evidência (PR #30); histórico entre partidas por fase e mês (PR #33) | `dist/review-insights.js`, `dist/player-history.js` |
| Repetição espaçada | Integrada pelo PR #40; agenda local por puzzle, revisões vencidas no arquivo, compatibilidade com puzzles antigos e sem buscas extras do motor | `dist/training-schedule.js`, `tests/training-schedule.test.mjs` |
| Tempo por lance | Exibe `%emt` ou calcula `%clk` apenas quando a referência é confiável; PR #34 | `dist/move-timing.js` |
| Motor | Stockfish 19 Full/Lite/Economy; a versão npm usada pelo build é 19.0.1 | `package.json`, `dist/engine.js`, `android/README.md` |

## Modelos: o que os números significam

### Accuracy / CAPS2

A accuracy pública do Chess.com é um alvo de **partida inteira**. O Published Data API não oferece um rótulo oficial por lance nem a fórmula proprietária CAPS2. Assim, o projeto pode ajustar uma aproximação de accuracy agregada; não pode afirmar que reconstruiu os rótulos oficiais de cada lance.

O arquivo `dist/caps2-model.js` é o baseline provisório carregado por `dist/review-metrics.js`. A pesquisa mais antiga de 10 mil jogos reportou melhoria no split usado à época, mas esse conjunto de teste já havia sido inspecionado em ciclos anteriores. Não deve ser tratado como confirmação independente final.

O conjunto de 500 mil jogos é útil para estimar relações em escala de partida e criar amostras estratificadas. Não é necessário analisar os 500 mil jogos com Stockfish depth 14. Para promover coeficientes novos, a próxima experiência deve:
1. fixar antes de olhar os resultados um holdout final por jogador, não por partida;
2. manter ambos os jogadores de cada jogo no mesmo split e excluir jogos cruzados;
3. estratificar por Bullet/Blitz/Rapid, rating, tamanho, resultado e grupos populacionais;
4. usar pesos de amostragem quando a seleção não for proporcional à população;
5. comparar MAE/RMSE/bias e cobertura por classe, rating, comprimento e resultado com a baseline;
6. não publicar o candidato se ele não superar a baseline no holdout novo ou se houver segmentos claramente piores.

### Brilliant

A prova atual procura um sacrifício material voluntário, líquido e sound, não apenas uma captura da peça na primeira PV. O código separa explicitamente dificuldade de busca de dificuldade humana. A última ainda não está medida: precisamos de rótulos humanos independentes e de posições negativas difíceis, não apenas de exemplos brilhantes.

### Oportunidades perdidas

O benchmark sintético atual é regressão de código. As posições públicas de puzzles do Lichess ajudam a conferir se o motor e os leitores de PV interpretam táticas conhecidas, mas uma amostra composta apenas por soluções positivas não estima falsos positivos. É necessário um corpus balanceado, com motivos positivos e posições negativas parecidas, e divisão desenvolvimento/teste antes de alterar limiares.

### Dados da comunidade

A ingestão valida estrutura, legalidade, hashes e consistência interna, mas o navegador é um cliente não confiável. Uma sequência legal não comprova que o Stockfish foi executado nem que os scores/classificações enviados sejam verdadeiros. Esses registros **não são ground truth** para treinar modelos ou alegar precisão. Para esse uso, seria necessária reanálise independente confiável e um estado separado de verificação.

## O que falta para subir de nível

### Prioridade 0: correção e confiança

- **Parte 1 (auditoria):** `tools/PART-1-VALIDATION-AUDIT.md` registra a análise dos relatórios 10k, do benchmark de 90 puzzles positivos e dos testes do detector Brilliant. A auditoria não autoriza promover outro modelo nem alterar limiares táticos.
- Fazer benchmark tático real com positivos e negativos, análise de erros e revisão humana. Não afrouxar detector de Brilliant com base somente em fixtures.
- Reexecutar accuracy com holdout final realmente intocado e publicar resultados por modalidade/faixa; manter o modelo provisório se a nova validação não melhorar.

### Prioridade 1: recursos que agregam informação nova

- **Opening explorer com estatísticas:** integrado na Parte 3. O Lichess Masters e a base de partidas ranqueadas do Lichess fornecem frequência, resultados e continuações. A consulta é sob demanda, com OAuth2 Authorization Code + PKCE (S256), sem escopos de escrita, token salvo localmente e revogável pela interface, cache de 24 horas, serialização, cooldown persistente de 60 segundos contado da resposta HTTP 429 e fallback para os dados locais.
**Parte 4 · Tablebases Syzygy: integrada na `main` pelo PR #39 em 1º de dezembro de 2026** (squash `ea61796fef1a4707afe8c3ca36c95534d8a883d7`). Consulta manual à API pública oficial do Lichess para finais standard cobertos de até sete peças; mostra categorias WDL com nuances da regra dos 50 lances, DTZ/DTM quando disponíveis, lista completa de candidatos e comparação do melhor lance Stockfish com a classificação/DTZ Syzygy. A interface distingue igualdade com DTZ preciso de igualdade apenas arredondada. O Stockfish, profundidade, classificações e precisão permanecem inalterados. Cache local de 30 dias (80 posições), uma consulta ativa por instância e cooldown persistente após HTTP 429. Build, testes unitários, benchmark de oportunidades perdidas, Playwright (incluindo comparação e continuação legal) e PostgreSQL passaram no CI do PR. Os benchmarks reais mobile e tático foram ignorados pelo workflow. **Deploy:** o status do Vercel para o commit de merge retornou `build-rate-limit`; a atualização do site público ainda não foi confirmada.
- **Resumo do relógio:** ainda pendente. Os tempos por lance já são lidos e exibidos; falta agregar mediana e tempo total em erros vs. lances normais, somente com cobertura suficiente. Relógio ausente ou ambíguo deve continuar sem inferência.
- **Padrões entre partidas:** o histórico já agrega taxa de erro, melhores lances, fases e evolução mensal, mas ainda não compara motivos táticos recorrentes com evidência suficiente entre partidas.
- **Treino espaçado:** o foco de treino por partida e o histórico já estão integrados. A Parte 7 adiciona a agenda recorrente aos puzzles dos próprios erros, sem gerar análises novas.

### Prioridade 2: qualidade de explicação e uso

- Transformar as explicações em fatos verificáveis: o que ficou atacado, o que o lance ameaça, qual resposta refuta, o que muda depois da troca. Mostrar a linha no mini-tabuleiro; nunca gerar uma afirmação apenas a partir de um número de avaliação.
- Melhorar a classificação de fases/estruturas de peões e de tipos de final com testes de transposição e cores invertidas.
- Criar PWA/offline: manifest, service worker, cache versionado dos arquivos essenciais e do Stockfish Lite após download consentido; importação/revisão PGN local deve funcionar sem rede. Chess.com/Lichess, Supabase e tablebase online devem falhar de forma clara e opcional.
- Validar Android em aparelhos reais de diferentes RAM/CPU, calor/bateria e retorno de suspensão. O APK atual é um WebView remoto e ainda depende de internet para carregar o site; não prometer análise totalmente offline antes do PWA/cache funcionar dentro dele.

## Projetos de referência examinados

- [Chess Review](https://github.com/T-Julsgaard/Chess-Review): método reprodutível, corpus de Brilliant revisado, perfis e hábitos por relógio.
- [Chess Game Analyzer](https://github.com/cooperbuilds/chess-game-analyzer): exportação completa, explicações baseadas no motor, gráficos e cache local.
- [Chess Analyzer](https://github.com/Barabosik/chess-analyzer): relação entre tempo gasto e qualidade dos lances.
- [OpenChess](https://github.com/NerdBlud/OpenChess): painéis móveis, autoplay e diferentes perfis de força.
- [what’sthisposition](https://github.com/acunli/whatsthisposition): explicações passo a passo, mini-tabuleiros para linhas, estatísticas de livro, planos e visão de estruturas.
- [Patzer](https://github.com/SikamikanikoBG/patzer): lessons, treino de abertura e coach opcional que explica fatos já verificados pelo motor.

Os projetos foram estudados como referências de produto e metodologia. Não se deve copiar código sem avaliar licença e dependências. O repositório atual não tem um arquivo `LICENSE` na raiz, embora publique dependências e assets sob licenças diferentes; antes de convidar contribuições ou reutilizar código externo, o projeto precisa escolher e documentar explicitamente a licença do seu próprio código.

## Referências técnicas

- [Stockfish 19](https://stockfishchess.org/blog/2026/stockfish-19/) e [Stockfish.js 19.0.1](https://github.com/nmrugg/stockfish.js/releases): a versão usada pelo projeto ainda é a estável atual; não há motivo comprovado para trocar de engine agora.
- [Lichess API](https://lichess-org.github.io/api/): explorer, puzzles e tablebase.
- [Lichess API usage tips](https://lichess.org/page/api-tips): uma requisição por vez e pausa de um minuto depois de HTTP 429.
- [Chess.com move classifications](https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-etc): bandas publicadas, sem fórmula interna completa.



## Parte 1 · Auditoria de validação

**Concluída e integrada à `main` pelo PR #36 (`0f1b3e7`).** A revisão confirmou que o holdout do experimento 10k foi consultado novamente para avaliar o piso CP 2,25. O resultado mais baixo desse segundo teste é exploratório, não confirmação independente. O baseline em produção permanece provisório.

O benchmark tático de 90 posições do Lichess é um teste de estresse composto somente por posições positivas. As taxas de sinais e correspondência de tema não são precisão nem recall. Os 24 fixtures sintéticos continuam sendo testes de regressão. A suíte de Brilliant tem cinco fixtures de regras de sacrifício, mas não contém anotação humana independente.

A próxima validação quantitativa exige novos jogadores que não apareçam nos conjuntos já analisados. A próxima validação tática exige negativos representativos e revisão humana independente, além de posições positivas. Até lá, preservar parâmetros e limiares atuais.


## Parte 2 · Segunda análise seletiva

**Integrada na `main` pelo PR #37 em 1º de dezembro de 2026** (`fcda7b10c9bce1e32b8e2573bf3f9928447b12c3`). Build, testes unitários, benchmark de oportunidades perdidas, Chromium e migrações PostgreSQL passaram no CI. A revisão principal mantém Stockfish 19, depth configurado e MultiPV 3. Depois dela, o planejador pode selecionar pares de posições críticas para uma busca adicional no mesmo motor, com quatro níveis extras de profundidade.

A seleção considera erro grave, oportunidade perdida, erro, brilhante/ótimo, score limitado, mate, oscilação do melhor lance, emergência tardia da melhor linha e algumas perdas táticas grandes. O orçamento é de até nove lances/dezoito posições em desktop e quatro lances/oito posições em mobile. Pares antes/depois são mantidos juntos.

Os resultados profundos ficam separados do cache de profundidade principal e são restaurados junto à revisão salva. A coleta comunitária recebe um snapshot da primeira passada, sem misturar profundidades. Consulte [Parte 2 · Segunda análise seletiva dos lances críticos](./PART-2-SELECTIVE-REANALYSIS.md).

A integração adiciona testes unitários do planejador e um teste Playwright com motor simulado para confirmar a segunda busca. O benchmark mobile passa a contabilizar também as buscas adicionais, sem alterar o requisito de profundidade/MultiPV da primeira passada.


## Parte 3 · Explorador de aberturas com estatísticas externas

**Integrada na `main` pelo PR #38 em 1º de dezembro de 2026** (squash `847e399d6844d1507397950761ed9752704cd066`). Build, testes unitários, benchmark de oportunidades perdidas, Playwright e migrações PostgreSQL passaram no CI de validação do PR. Os benchmarks reais de mobile e do corpus tático ficaram ignorados pelas condições do workflow, não foram executados.

A área de revisão consulta sob demanda as bases oficiais Lichess Masters e Lichess rated games para a posição selecionada. Mostra volume, resultados, pontuação por lado e continuações frequentes com rating médio; clicar numa continuação abre a variante no tabuleiro. A integração preserva o catálogo e as estatísticas locais de PGNs.

A autenticação é Authorization Code com PKCE (S256), como cliente público sem segredo e sem escopos de escrita. O verificador/estado fica no `sessionStorage`; o token de acesso é guardado apenas no `localStorage` do navegador, enviado diretamente à API e pode ser revogado pela interface. Nunca passa pelo backend do projeto. Consultas são manuais; há cache de 24 horas, uma consulta por vez e cooldown persistente de 60 segundos após a resposta HTTP 429. A CSP autoriza somente o host oficial `explorer.lichess.org`, sem liberar origens HTTPS genéricas. O explorador local continua disponível sem conta ou conexão.

Consulte [Parte 3 · Explorador de aberturas com estatísticas externas](./PART-3-OPENING-EXPLORER.md).

## Parte 4 · Tablebases Syzygy

**Integrada na `main` pelo PR #39 em 1º de dezembro de 2026** (squash `ea61796fef1a4707afe8c3ca36c95534d8a883d7`). A revisão consulta manualmente a API pública oficial do Lichess para finais standard cobertos de até sete peças. Apenas o FEN da posição selecionada é enviado. A referência fica separada das avaliações Stockfish e não altera profundidade, classificações ou accuracy.

A integração preserva as categorias WDL com as nuances da regra dos 50 lances, apresenta DTZ/DTM quando disponíveis e valida localmente a legalidade dos lances sugeridos. O DTM não está disponível para posições de sete peças. Não há login, API key, serviço pago ou proxy próprio. O navegador usa cache de 30 dias limitado a 80 entradas, uma consulta ativa por instância e cooldown persistente de 60 segundos após HTTP 429. Testes unitários e Playwright cobrem elegibilidade, respostas, cache, limite de taxa e aplicação de continuações legais.

O status Vercel do commit posterior `b073bcd9f24594f5429b64d3e158164c85517731` retornou sucesso. Isso confirma o check de implantação reportado pelo GitHub, não substitui a conferência visual do site público.

Consulte [Parte 4 · Tablebases Syzygy](./PART-4-SYZYGY-TABLEBASES.md).

## Parte 7 · Repetição espaçada dos próprios erros

**Integrada na `main` pelo PR #40 em 1º de dezembro de 2026** (squash `5b9441dfa4bf2ef946495f060ee41d8b61350e05`). O CI completo passou: build, 284 testes unitários, benchmark de oportunidades perdidas, Playwright/Chromium, PostgreSQL, type-check Deno e GitGuardian. Os benchmarks reais mobile e tático foram ignorados pelas condições do workflow, não foram executados.

Agenda os puzzles criados a partir de erros já analisados. O progresso fica no registro local de cada partida, aparece como revisão pendente no arquivo e é transportado pelo backup e pela sincronização opcional. Usa um agendador SM-2-inspired com intervalos conservadores, reduz a qualidade quando uma dica foi usada ou são necessárias várias tentativas e reinicia a sequência após uma falha. Puzzles concluídos antes da Parte 7 ficam disponíveis para revisão imediata, sem migração ou reescrita de dados em segundo plano.

Não cria nova base, não exige migração Supabase, não faz chamadas adicionais ao Stockfish e não envia posições automaticamente. Consulte [Parte 7 · Repetição espaçada](./PART-7-SPACED-REPETITION.md).
