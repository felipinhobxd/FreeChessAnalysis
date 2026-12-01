# Parte 3 · Explorador de aberturas com estatísticas externas

## O que foi integrado

O explorador atual mantém as estatísticas da coleção local de PGNs e acrescenta consultas sob demanda ao Lichess Opening Explorer. A consulta usa a posição selecionada no tabuleiro: FEN inicial + sequência UCI até o cursor atual.

Há duas fontes separadas, que não devem ser somadas como se fossem uma população única:

| Fonte | O que representa | Filtros |
|---|---|---|
| Lichess Masters | Partidas de mestres presenciais indexadas pelo Explorer | Base histórica de mestres |
| Lichess | Partidas ranqueadas da comunidade Lichess | Faixa de rating e ritmo configuráveis |

Cada resposta mostra o volume da amostra, resultados de brancas/empates/pretas, pontuação de cada lado e as continuações mais frequentes. Para cada lance, exibe número de partidas, pontuação do lado a jogar e rating médio publicado pelo Explorer. Selecionar uma continuação cria uma variante no tabuleiro, sem alterar o PGN original.

## Autenticação e privacidade

A especificação oficial atual exige OAuth2 nos endpoints do Opening Explorer e usa o host `explorer.lichess.org`, não `lichess.org`. Por isso, a aplicação não usa o antigo host `explorer.lichess.ovh` nem embute credenciais compartilhadas.

Para habilitar consultas:
1. Abra [tokens pessoais do Lichess](https://lichess.org/account/oauth/token).
2. Crie um token sem escopos/permissões.
3. Cole o token em **Configurar token do Lichess** e salve neste navegador.

O token fica apenas no `localStorage` deste navegador e é enviado no cabeçalho `Authorization: Bearer` diretamente a `explorer.lichess.org`. Ele não é enviado ao backend do FreeChessAnalysis nem à coleta comunitária. O aplicativo não mostra o token de volta depois de salvá-lo. Como qualquer dado mantido em `localStorage`, ele está acessível a scripts executados na mesma origem; use um token sem escopos e revogue-o nas configurações do Lichess quando não quiser mais utilizá-lo.

A consulta só ocorre depois de clicar em um dos botões. A aplicação envia o FEN da posição raiz e os lances UCI até a posição selecionada, não o PGN completo nem os nomes dos jogadores. A política de privacidade do usuário e as restrições da API continuam aplicáveis.

## Cache e limite de taxa

- Resultado em cache local por 24 horas, com até 40 entradas.
- Uma consulta ativa por vez dentro da aplicação.
- Nenhum retry automático.
- Ao receber HTTP 429, o cliente bloqueia novas consultas por pelo menos 60 segundos, seguindo as orientações oficiais do Lichess.
- Erros de autenticação, indisponibilidade, posição inválida e limite de taxa são informados na interface.
- Sem token ou sem internet, o catálogo local e as estatísticas das partidas salvas continuam funcionando.

## Validação e limites

- Testes unitários cobrem a construção dos URLs, validação de token, normalização, cache, serialização de consultas e cooldown após HTTP 429.
- Um teste Playwright usa respostas simuladas para confirmar o cabeçalho Authorization, a posição/FEN consultada, as duas bases e a criação de uma variante a partir de uma continuação.
- As porcentagens são resultados da amostra da fonte selecionada, não previsões de força ou garantias sobre o resultado de uma partida.
- As amostras Masters e Lichess têm populações diferentes; não compare diretamente os seus totais ou percentuais sem considerar essa diferença.
- O Explorer retorna movimentos agregados. Esta integração não baixa nem lista PGNs completos das partidas.
- O modo offline continua limitado ao catálogo local e aos PGNs já salvos.

## Referências oficiais

- [Lichess Opening Explorer API](https://lichess-org.github.io/api/#tag/Opening-Explorer)
- [Especificação Masters](https://github.com/lichess-org/api/blob/master/doc/specs/tags/openingexplorer/masters.yaml)
- [Especificação Lichess games](https://github.com/lichess-org/api/blob/master/doc/specs/tags/openingexplorer/lichess.yaml)
- [Dicas oficiais de uso da API](https://lichess.org/page/api-tips)
- [Criar/revogar token pessoal](https://lichess.org/account/oauth/token)

