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

A especificação oficial atual exige OAuth2 nos endpoints do Opening Explorer. O projeto usa o fluxo **Authorization Code com PKCE (S256)**, adequado a aplicativos públicos no navegador e sem necessidade de segredo de cliente.

Para habilitar consultas:
1. Clique em **Conectar com Lichess**.
2. O Lichess abrirá a página oficial de autorização. Entre na sua conta e aprove.
3. Você retornará ao FreeChessAnalysis, que valida o parâmetro `state` e troca o código temporário pelo token usando o `code_verifier`.

O aplicativo usa o identificador público `freechessanalysis.vercel.app`, não solicita escopos de escrita e nunca recebe sua senha. O verificador PKCE e o estado aleatório ficam temporariamente no `sessionStorage`; o token de acesso fica no `localStorage` deste navegador para evitar novo login a cada visita. O navegador envia o token diretamente à Lichess no cabeçalho `Authorization: Bearer`, nunca ao backend do FreeChessAnalysis ou à coleta comunitária.

O painel tem um botão **Desconectar** que tenta revogar o token pela API oficial e, em seguida, remove a cópia local. O token continua sujeito às regras de segurança do navegador: scripts executados na mesma origem podem acessar o `localStorage`. Use o site oficial e mantenha o navegador atualizado. Os tokens OAuth do Lichess são de longa duração (aproximadamente um ano) e não têm refresh token; a reconexão é feita pelo fluxo PKCE.

A consulta só ocorre depois de clicar em um dos botões. A aplicação envia o FEN da posição raiz e os lances UCI até a posição selecionada, não o PGN completo nem os nomes dos jogadores. O fluxo OAuth não solicita permissões para alterar sua conta. A política de privacidade do usuário e as restrições da API continuam aplicáveis.

## Cache e limite de taxa

- Resultado em cache local por 24 horas, com até 40 entradas.
- Uma consulta ativa por vez dentro da aplicação.
- Nenhum retry automático.
- Ao receber HTTP 429, o cliente bloqueia novas consultas por pelo menos 60 segundos, medidos a partir da resposta, seguindo as orientações oficiais do Lichess. O prazo é persistido localmente e sobrevive a recargas da página.
- Erros de autenticação, indisponibilidade, posição inválida e limite de taxa são informados na interface.
- Sem token ou sem internet, o catálogo local e as estatísticas das partidas salvas continuam funcionando.

## Validação e limites

- Testes unitários cobrem a construção dos URLs, PKCE S256, `state`, troca e revogação do token, normalização, cache, serialização de consultas e cooldown após HTTP 429.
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
- [OAuth2 e autenticação PKCE](https://github.com/lichess-org/api/blob/master/doc/specs/tags/oauth/oauth.yaml)
- [Obter/revogar token OAuth](https://github.com/lichess-org/api/blob/master/doc/specs/tags/oauth/api-token.yaml)

