function outcomeFor(result) {
  if (result === '1-0') return 'white';
  if (result === '0-1') return 'black';
  if (result === '1/2-1/2') return 'draw';
  return null;
}

export function exploreSavedOpenings(records, ChessClass, identifyOpening) {
  if (typeof ChessClass !== 'function' || typeof identifyOpening !== 'function') {
    throw new TypeError('Opening explorer requires Chess and the local opening catalog.');
  }
  const openings = new Map();
  let analyzedGames = 0;
  let unidentifiedGames = 0;

  for (const record of records || []) {
    const pgn = record?.data?.pgn;
    if (typeof pgn !== 'string' || !pgn.trim()) continue;
    let chess;
    let history;
    let headers;
    try {
      chess = new ChessClass();
      chess.loadPgn(pgn);
      history = chess.history({ verbose: true });
      headers = chess.getHeaders();
    } catch {
      continue;
    }
    if (!history.length) continue;
    const uciMoves = history.map(move => move.from + move.to + (move.promotion || ''));
    const opening = identifyOpening(uciMoves.slice(0, 16));
    const headerName = String(headers.Opening || '').trim();
    const name = opening?.name || headerName;
    if (!name) { unidentifiedGames++; continue; }
    const eco = opening?.eco || String(headers.ECO || '').trim() || null;
    const key = (eco || '') + '::' + name;
    if (!openings.has(key)) openings.set(key, {
      key, name, eco, games: 0, scoredGames: 0,
      whiteWins: 0, blackWins: 0, draws: 0,
      replies: new Map(), firstPly: opening?.matchedPlies ?? null,
    });
    const item = openings.get(key);
    item.games++;
    analyzedGames++;
    const outcome = outcomeFor(headers.Result);
    if (outcome) {
      item.scoredGames++;
      if (outcome === 'white') item.whiteWins++;
      else if (outcome === 'black') item.blackWins++;
      else item.draws++;
    }
    const nextIndex = Number.isInteger(opening?.matchedPlies) ? opening.matchedPlies : null;
    const reply = nextIndex !== null ? history[nextIndex] : null;
    if (reply) {
      const move = reply.from + reply.to + (reply.promotion || '');
      const replyKey = reply.color + ':' + move;
      if (!item.replies.has(replyKey)) item.replies.set(replyKey, {
        color: reply.color, move, san: reply.san, count: 0,
      });
      item.replies.get(replyKey).count++;
    }
  }

  const results = [...openings.values()].map(item => ({
    key: item.key, name: item.name, eco: item.eco, games: item.games,
    scoredGames: item.scoredGames, whiteWins: item.whiteWins, blackWins: item.blackWins, draws: item.draws,
    whiteScorePercent: item.scoredGames ? (item.whiteWins + item.draws / 2) / item.scoredGames * 100 : null,
    blackScorePercent: item.scoredGames ? (item.blackWins + item.draws / 2) / item.scoredGames * 100 : null,
    replies: [...item.replies.values()].sort((a, b) => b.count - a.count || a.san.localeCompare(b.san)).slice(0, 6),
    firstPly: item.firstPly,
  })).sort((a, b) => b.games - a.games || a.name.localeCompare(b.name));

  return { openings: results, analyzedGames, unidentifiedGames };
}
