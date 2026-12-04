const phases = ['opening', 'middlegame', 'endgame'];

function validCounts(row) {
  return Number.isSafeInteger(row?.decisions) && row.decisions > 0 &&
    Number.isSafeInteger(row.errors) && row.errors >= 0 && row.errors <= row.decisions;
}

function tag(pgn, field) {
  return pgn.match(new RegExp('^\\[' + field + ' "([^"]*)"\\]', 'm'))?.[1];
}

function playedDate(pgn) {
  for (const field of ['UTCDate', 'Date']) {
    const value = tag(pgn, field);
    if (!/^\d{4}\.\d{2}\.\d{2}$/.test(value ?? '')) continue;
    const day = value.replaceAll('.', '-');
    const time = Date.parse(day);
    if (Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === day) return day;
  }
  return null;
}

function tally(rows) {
  const counts = { games: 0, decisions: 0, errors: 0, rate: null };
  for (const row of rows) {
    if (!validCounts(row)) continue;
    counts.games++;
    counts.decisions += row.decisions;
    counts.errors += row.errors;
  }
  if (counts.decisions) counts.rate = counts.errors / counts.decisions;
  return counts;
}

export function profileProgress(games, usernames) {
  const accounts = new Set(usernames.filter(Boolean).map(name => name.trim().toLowerCase()));
  const rows = [];
  for (const game of games) {
    if (!Array.isArray(game.analysis?.positions) || game.metrics?.version !== 1) continue;
    const pgn = game.data.pgn;
    const white = accounts.has(tag(pgn, 'White')?.trim().toLowerCase());
    const black = accounts.has(tag(pgn, 'Black')?.trim().toLowerCase());
    if (white === black) continue;
    const stats = game.metrics.sides?.[white ? 'w' : 'b'];
    if (validCounts(stats)) rows.push({ stats, accuracy: game.accuracy?.[white ? 'w' : 'b'], day: playedDate(pgn), time: tag(pgn, 'UTCTime') ?? '', id: game.id });
  }

  const dated = rows.filter(row => row.day).sort((a, b) => b.day.localeCompare(a.day) || b.time.localeCompare(a.time));
  const latest = tally(dated.slice(0, 10).map(row => row.stats));
  const previous = tally(dated.slice(10, 20).map(row => row.stats));
  const delta = latest.games === 10 && previous.games === 10 &&
    latest.decisions >= 30 && previous.decisions >= 30 ? latest.rate - previous.rate : null;

  const monthRows = new Map();
  for (const { day, stats } of dated) {
    const month = day.slice(0, 7);
    if (!monthRows.has(month)) monthRows.set(month, []);
    monthRows.get(month).push(stats);
  }
  const months = [];
  if (dated.length) {
    const end = new Date(dated[0].day);
    for (let offset = 11; offset >= 0; offset--) {
      const month = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - offset, 1)).toISOString().slice(0, 7);
      if (!months.length && !monthRows.has(month)) continue;
      months.push({ month, ...tally(monthRows.get(month) ?? []) });
    }
  }

  const phaseStats = phases.map(phase => {
    const recent = tally(dated.slice(0, 10).map(row => row.stats.phases?.[phase]));
    const prior = tally(dated.slice(10, 20).map(row => row.stats.phases?.[phase]));
    const change = [recent, prior].every(row => row.games >= 5 && row.decisions >= 30)
      ? recent.rate - prior.rate : null;
    return { phase, ...tally(dated.slice(0, 20).map(row => row.stats.phases?.[phase])), recent, prior, change };
  });
  const focus = phaseStats.filter(row => row.games >= 5 && row.decisions >= 30 && row.errors >= 3)
    .sort((a, b) => b.rate - a.rate)[0] ?? null;
  const exampleId = focus
    ? dated.slice(0, 20).find(row => row.id && row.stats.phases?.[focus.phase]?.errors > 0)?.id
    : null;
  const knownAccuracy = rows.map(row => row.accuracy).filter(value => Number.isFinite(value) && value >= 0 && value <= 100);
  const totalFor = key => {
    const counts = rows.map(row => row.stats[key]).filter(value => Number.isSafeInteger(value) && value >= 0);
    return counts.length ? { count: counts.reduce((sum, value) => sum + value, 0), games: counts.length } : null;
  };
  const accuracyFor = value => Number.isFinite(value) && value >= 0 && value <= 100 ? value / 100 : null;
  const accuracyWindow = group => {
    const values = group.map(row => accuracyFor(row.accuracy)).filter(Number.isFinite);
    return values.length === 10 ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
  };
  const recentAccuracy = accuracyWindow(dated.slice(0, 10));
  const previousAccuracy = accuracyWindow(dated.slice(10, 20));
  const history = dated.slice(0, 20).reverse().map(({ day, stats, accuracy, id }) => ({
    day, id,
    accuracy: accuracyFor(accuracy),
    errors: stats.errors / stats.decisions,
    ...Object.fromEntries(phases.map(phase => [phase, tally([stats.phases?.[phase]]).rate])),
    blunders: Number.isSafeInteger(stats.blunders) && stats.blunders >= 0 ? stats.blunders : null,
    brilliants: Number.isSafeInteger(stats.brilliants) && stats.brilliants >= 0 ? stats.brilliants : null,
  }));
  const summary = {
    accuracy: knownAccuracy.length ? knownAccuracy.reduce((sum, value) => sum + value, 0) / knownAccuracy.length / 100 : null,
    blunders: totalFor('blunders'), brilliants: totalFor('brilliants'),
    opening: tally(rows.map(row => row.stats.phases?.opening)),
  };
  return { history, summary, recentAccuracy, previousAccuracy, totals: tally(rows.map(row => row.stats)), months, latest, previous, delta, focus, phaseStats, exampleId };
}
