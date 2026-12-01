const THEME_PRIORITY = Object.freeze([
  ['mate', themes => /(?:^|,)mateIn[1-5](?:,|$)/.test(themes)],
  ['fork', themes => /(?:^|,)fork(?:,|$)/.test(themes)],
  ['pin', themes => /(?:^|,)pin(?:,|$)/.test(themes)],
  ['skewer', themes => /(?:^|,)skewer(?:,|$)/.test(themes)],
  ['discovered-attack', themes => /(?:^|,)discoveredAttack(?:,|$)/.test(themes)],
  ['deflection', themes => /(?:^|,)deflection(?:,|$)/.test(themes)],
  ['attraction', themes => /(?:^|,)attraction(?:,|$)/.test(themes)],
  ['trapped-piece', themes => /(?:^|,)trappedPiece(?:,|$)/.test(themes)],
  ['hanging-piece', themes => /(?:^|,)hangingPiece(?:,|$)/.test(themes)],
  ['remove-defender', themes => /(?:^|,)removeTheDefender(?:,|$)/.test(themes)],
]);

export function parseCsvLine(line) {
  const fields = [];
  let field = '';
  let quoted = false;
  for (let index = 0; index < String(line).length; index++) {
    const char = line[index];
    if (quoted) {
      if (char === '"' && line[index + 1] === '"') {
        field += '"';
        index++;
      } else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"' && field.length === 0) quoted = true;
    else if (char === ',') {
      fields.push(field);
      field = '';
    } else field += char;
  }
  if (quoted) throw new TypeError('CSV row ended inside a quoted field.');
  fields.push(field);
  return fields;
}

function themeFor(themes) {
  const value = String(themes || '');
  return THEME_PRIORITY.find(([, matches]) => matches(value))?.[0] || null;
}

export function normalizeLichessPuzzle(row, ChessClass) {
  if (!row || typeof row !== 'object' || typeof ChessClass !== 'function') return null;
  const themes = String(row.Themes || '');
  const theme = themeFor(themes);
  const id = String(row.PuzzleId || '');
  const fen = String(row.FEN || '');
  const rawMoves = String(row.Moves || '').trim().split(/\s+/).filter(Boolean);
  const rating = Number(row.Rating);
  const popularity = Number(row.Popularity);
  const nbPlays = Number(row.NbPlays);
  if (!theme || !/^[A-Za-z0-9_-]{4,32}$/.test(id) || !fen ||
      rawMoves.length < 2 || rawMoves.length > 20 ||
      !Number.isFinite(rating) || rating < 800 || rating > 2800 ||
      !Number.isFinite(popularity) || popularity < 80 ||
      !Number.isFinite(nbPlays) || nbPlays < 1000 ||
      !rawMoves.every(move => /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move))) return null;

  try {
    const chess = new ChessClass(fen);
    const playedMove = rawMoves[0];
    const moveFromUci = move => ({
      from: move.slice(0, 2), to: move.slice(2, 4),
      ...(move.length === 5 ? { promotion: move[4] } : {}),
    });
    const played = chess.move(moveFromUci(playedMove));
    if (!played) return null;
    const solverFen = chess.fen();
    for (const command of rawMoves.slice(1)) {
      if (!chess.move(moveFromUci(command))) return null;
    }
    if (!chess.isCheck() && rawMoves.length < 3) return null;
    return {
      id, theme, rating, popularity, nbPlays, themes,
      rootFen: fen,
      playedUci: playedMove,
      solverFen,
      solutionUci: rawMoves.slice(1),
    };
  } catch {
    return null;
  }
}

function randomFor(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function createPuzzleSampler({ perTheme = 4, seed = 0x19a2026 } = {}) {
  const limit = Math.max(1, Math.min(50, Math.floor(Number(perTheme) || 4)));
  const random = randomFor(seed);
  const samples = new Map();
  let rowsSeen = 0;
  let eligible = 0;
  let rejected = 0;
  return {
    add(row, ChessClass) {
      rowsSeen++;
      const puzzle = normalizeLichessPuzzle(row, ChessClass);
      if (!puzzle) { rejected++; return false; }
      eligible++;
      const current = samples.get(puzzle.theme) || [];
      const seen = current.length ? current[0]._seen + 1 : 1;
      // Keep the per-theme population count outside the candidate records.
      const count = (this.counts.get(puzzle.theme) || 0) + 1;
      this.counts.set(puzzle.theme, count);
      const candidate = { ...puzzle, _seen: count };
      if (current.length < limit) current.push(candidate);
      else {
        const index = Math.floor(random() * count);
        if (index < limit) current[index] = candidate;
      }
      samples.set(puzzle.theme, current);
      return true;
    },
    counts: new Map(),
    report() {
      const result = [...samples.entries()].sort(([a], [b]) => a.localeCompare(b))
        .flatMap(([theme, entries]) => entries
          .map(({ _seen, ...puzzle }) => puzzle)
          .sort((a, b) => a.rating - b.rating || a.id.localeCompare(b.id)));
      return {
        version: 1,
        source: 'Lichess puzzle database · CC0',
        sampleSeed: seed >>> 0,
        perTheme: limit,
        rowsSeen, eligible, rejected,
        availableByTheme: Object.fromEntries([...this.counts.entries()].sort(([a], [b]) => a.localeCompare(b))),
        puzzles: result,
      };
    },
  };
}
