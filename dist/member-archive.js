const origin = 'https://api.chess.com';

function gameId(url) {
  return /^(?:https?:\/\/)?(?:www\.)?chess\.com\/(?:analysis\/)?game\/(live|daily)\/(\d+)(?:[/?#]|$)/i
    .exec(url)?.slice(1, 3).join('/');
}

export function memberGameKey(game) {
  const pgn = game.data.pgn;
  const id = gameId(game.sourceUrl || '') ||
    [...pgn.matchAll(/^\[(?:Link|Site)\s+"([^"]+)"\]/gm)].map(match => gameId(match[1])).find(Boolean);
  return id ? 'chess.com/' + id : pgn;
}

export async function loadMemberArchive(username, onMonth, signal) {
  const account = encodeURIComponent(username.toLowerCase());
  const prefix = '/pub/player/' + account + '/games/';
  async function json(url) {
    signal.throwIfAborted();
    const response = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]) });
    if (!response.ok) throw new Error(String(response.status));
    return response.json();
  }
  const { archives } = await json(origin + prefix + 'archives');
  for (const address of [...new Set(archives)].sort().reverse()) {
    const url = new URL(address);
    if (url.origin !== origin || !url.pathname.startsWith(prefix) ||
        !/^\d{4}\/\d{2}$/.test(url.pathname.slice(prefix.length))) continue;
    const { games } = await json(url.href);
    await onMonth(games.filter(game => game.rules === 'chess' && typeof game.pgn === 'string' && game.pgn.trim()).map(game => ({
      name: game.white.username + ' × ' + game.black.username,
      date: game.end_time * 1000,
      sourceUrl: game.url,
      data: { pgn: game.pgn, side: game.white.username.toLowerCase() === username.toLowerCase() ? 'w' : 'b' },
    })));
  }
}
