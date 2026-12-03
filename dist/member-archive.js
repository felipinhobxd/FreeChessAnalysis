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

export async function* chessComMonths(username, signal) {
  if (!/^[A-Za-z0-9_-]{1,30}$/.test(username)) throw new Error('Informe um nome de usuário válido.');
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
    yield games.filter(game => game.rules === 'chess' && typeof game.pgn === 'string' && game.pgn.trim()).map(game => ({
      name: game.white.username + ' × ' + game.black.username,
      date: game.end_time * 1000,
      sourceUrl: game.url,
      white: game.white.username, black: game.black.username,
      whiteRating: game.white.rating, blackRating: game.black.rating,
      timeClass: game.time_class, timeControl: game.time_control,
      result: /^\[Result "(1-0|0-1|1\/2-1\/2)"\]/m.exec(game.pgn)?.[1],
      opening: /^\[Opening "([^"]+)"\]/m.exec(game.pgn)?.[1] ||
        /^\[ECOUrl "https:\/\/www\.chess\.com\/openings\/([^"]+)"\]/m.exec(game.pgn)?.[1]?.replaceAll('-', ' '),
      data: { pgn: game.pgn, side: game.white.username.toLowerCase() === username.toLowerCase() ? 'w' : 'b' },
    })).sort((a, b) => b.date - a.date);
  }
}

export async function loadMemberArchive(username, onMonth, signal) {
  for await (const games of chessComMonths(username, signal)) await onMonth(games);
}

export function formatChessComTimeControl(value, locale) {
  if (typeof value !== 'string') return '';
  const daily = /^1\/(\d+)$/.exec(value);
  const standard = /^(\d+)(?:\+(\d+))?$/.exec(value);
  const unit = (number, name) => new Intl.NumberFormat(locale, {
    style: 'unit', unit: name, unitDisplay: 'short', maximumFractionDigits: 2,
  }).format(number);
  if (daily) return unit(Number(daily[1]) / 86400, 'day');
  if (!standard) return value;
  const base = Number(standard[1]);
  const duration = base >= 60 && base % 60 === 0 ? unit(base / 60, 'minute') : unit(base, 'second');
  return standard[2] ? duration + ' + ' + unit(Number(standard[2]), 'second') : duration;
}
