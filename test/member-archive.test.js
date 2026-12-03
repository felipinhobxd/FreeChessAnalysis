import assert from 'node:assert/strict';
import test from 'node:test';
import { loadMemberArchive, memberGameKey, formatChessComTimeControl } from '../dist/member-archive.js';

test('Chess.com archive covers every month, skips unsupported games and keeps the player side', async t => {
  const prefix = 'https://api.chess.com/pub/player/player/games/';
  const calls = [];
  const white = { username: 'Opponent' };
  const black = { username: 'Player' };
  t.mock.method(globalThis, 'fetch', async url => {
    calls.push(url);
    const payload = url.endsWith('archives')
      ? { archives: [prefix + '2023/12', prefix + '2022/11', prefix + '2024/01', prefix + '2024/01', 'https://example.org/2025/01'] }
      : { games: [{ white, black, rules: 'chess', pgn: '1. e4', end_time: 12 }, { rules: 'chess960', pgn: '1. e4' }] };
    return Response.json(payload);
  });
  const months = [];
  await loadMemberArchive('Player', games => months.push(games), new AbortController().signal);
  assert.deepEqual(calls, ['archives', '2024/01', '2023/12', '2022/11'].map(suffix => prefix + suffix));
  assert.equal(months.length, 3);
  assert.deepEqual(months[0].map(game => [game.data.side, game.date, game.name]), [['b', 12000, 'Opponent × Player']]);
});

test('member history matches saved reviews to archive games by Chess.com live or daily URL', () => {
  const saved = { data: { pgn: '[Site "Chess.com"]\n[Link "https://www.chess.com/game/live/123"]\n\n1. e4' } };
  const archived = { data: { pgn: '1. e4 { [%clk 0:10:00] }' }, sourceUrl: 'https://www.chess.com/game/live/123' };
  assert.equal(memberGameKey(saved), memberGameKey(archived));
  assert.notEqual(memberGameKey(saved), memberGameKey({ ...archived, sourceUrl: 'https://www.chess.com/game/daily/123' }));
});

test('formats public Chess.com time controls without losing increments or daily limits', () => {
  assert.equal(formatChessComTimeControl('600+5', 'en'), '10 min + 5 sec');
  assert.equal(formatChessComTimeControl('1/259200', 'en'), '3 days');
  assert.equal(formatChessComTimeControl(undefined, 'en'), '');
});
