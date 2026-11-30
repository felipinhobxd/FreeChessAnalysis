import { mkdir, rm, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { Chess } from 'chess.js';

export const CATALOG_BANDS = [
  { key: '400-999', min: 400, max: 999, target: 8000 },
  { key: '1000-1399', min: 1000, max: 1399, target: 10000 },
  { key: '1400-1799', min: 1400, max: 1799, target: 14000 },
  { key: '1800-2199', min: 1800, max: 2199, target: 11000 },
  { key: '2200-2400', min: 2200, max: 2400, target: 7000 },
];

const UCI = /^[a-h][1-8][a-h][1-8][qrbn]?$/;

export function parseCsvRecord(line) {
  const fields = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === '"') {
      if (quoted && line[index + 1] === '"') {
        field += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (char === ',' && !quoted) {
      fields.push(field);
      field = '';
    } else {
      field += char;
    }
  }

  if (quoted) throw new Error('CSV row contains an unclosed quoted field.');
  fields.push(field.replace(/\r$/, ''));
  return fields;
}

function uciMove(value) {
  if (typeof value !== 'string' || !UCI.test(value)) return null;
  return {
    from: value.slice(0, 2),
    to: value.slice(2, 4),
    ...(value.length === 5 ? { promotion: value[4] } : {}),
  };
}

export function convertLichessPuzzleRow(row, ChessClass = Chess) {
  const moves = String(row.moves || '').trim().split(/\s+/).filter(Boolean);
  if (!/^[a-z0-9]{4,16}$/i.test(String(row.id || '')) || moves.length < 2 || moves.length > 30) {
    throw new Error('Puzzle ID or solution length is invalid.');
  }
  if (moves.some(move => !UCI.test(move))) throw new Error('Puzzle contains a malformed UCI move.');

  const initialBoard = new ChessClass(String(row.fen || ''));
  let opponentMove;
  try { opponentMove = initialBoard.move(uciMove(moves[0])); } catch { opponentMove = null; }
  if (!opponentMove || initialBoard.isGameOver()) throw new Error('Puzzle does not have a playable initial move.');

  const puzzleFen = initialBoard.fen();
  const validationBoard = new ChessClass(puzzleFen);
  for (const command of moves.slice(1)) {
    let played;
    try { played = validationBoard.move(uciMove(command)); } catch { played = null; }
    if (!played) throw new Error('Puzzle solution contains an illegal move.');
  }

  const rating = Number(row.rating);
  const plays = Number(row.plays);
  const themes = String(row.themes || '').trim().split(/\s+/).filter(Boolean);

  return [
    String(row.id),
    rating,
    puzzleFen,
    moves.slice(1),
    moves[0],
    [...new Set(themes)].slice(0, 20),
    Number.isSafeInteger(plays) && plays >= 0 ? plays : 0,
  ];
}

function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function reservoirPush(pool, value, seen, random) {
  seen.count += 1;
  if (pool.length < seen.limit) {
    pool.push(value);
    return;
  }
  const slot = Math.floor(random() * seen.count);
  if (slot < seen.limit) pool[slot] = value;
}

function shuffle(values, random) {
  for (let index = values.length - 1; index > 0; index -= 1) {
    const next = Math.floor(random() * (index + 1));
    [values[index], values[next]] = [values[next], values[index]];
  }
  return values;
}

function argument(name, fallback) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
}

async function buildCatalog(inputPath, outputDirectory) {
  if (!inputPath || !outputDirectory) {
    throw new Error('Usage: node tools/build-community-puzzle-catalog.mjs --input FILE.zst --out dist/puzzle-catalog');
  }

  const strict = CATALOG_BANDS.map(band => ({
    pool: [],
    tracker: { count: 0, limit: band.target },
    random: createRandom(0x51f15e + band.min),
  }));
  const fallback = CATALOG_BANDS.map(band => ({
    pool: [],
    tracker: { count: 0, limit: band.target * 3 },
    random: createRandom(0xc0ffee + band.min),
  }));

  const child = spawn('zstd', ['-dc', '--', inputPath], { stdio: ['ignore', 'pipe', 'inherit'] });
  const childExit = new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', resolve);
  });
  const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });
  let header;
  let processed = 0;
  let eligible = 0;

  for await (const line of lines) {
    if (!header) {
      header = parseCsvRecord(line);
      continue;
    }
    if (!line) continue;
    const fields = parseCsvRecord(line);
    const value = name => fields[header.indexOf(name)] ?? '';
    const rating = Number(value('Rating'));
    if (!Number.isInteger(rating) || rating < 400 || rating > 2400) continue;

    const bandIndex = CATALOG_BANDS.findIndex(band => rating >= band.min && rating <= band.max);
    if (bandIndex < 0) continue;

    const popularity = Number(value('Popularity'));
    const deviation = Number(value('RatingDeviation'));
    const plays = Number(value('NbPlays'));
    const moves = value('Moves').trim();
    const moveList = moves ? moves.split(/\s+/) : [];
    const id = value('PuzzleId');
    const fen = value('FEN');
    if (!/^[a-z0-9]{4,16}$/i.test(id) || !fen || moveList.length < 2 || moveList.length > 30 || moveList.some(move => !UCI.test(move))) continue;

    const candidate = {
      id,
      fen,
      moves,
      rating,
      plays: Number.isSafeInteger(plays) && plays >= 0 ? plays : 0,
      themes: value('Themes'),
    };

    const relaxed = Number.isFinite(popularity) && popularity >= 0
      && Number.isFinite(deviation) && deviation <= 350
      && candidate.plays >= 1;
    if (!relaxed) continue;

    eligible += 1;
    reservoirPush(fallback[bandIndex].pool, candidate, fallback[bandIndex].tracker, fallback[bandIndex].random);

    const highQuality = popularity >= 50 && deviation <= 150 && candidate.plays >= 10;
    if (highQuality) {
      reservoirPush(strict[bandIndex].pool, candidate, strict[bandIndex].tracker, strict[bandIndex].random);
    }

    processed += 1;
    if (processed % 500000 === 0) {
      process.stdout.write(`Scanned ${processed.toLocaleString('en-US')} eligible rows.\n`);
    }
  }

  const exitCode = await childExit;
  if (exitCode !== 0) throw new Error(`zstd exited with code ${exitCode}.`);
  if (!header?.includes('PuzzleId') || !header.includes('Moves') || !header.includes('FEN')) {
    throw new Error('The downloaded Lichess CSV does not have the expected columns.');
  }

  const shardMetadata = [];
  const totalThemes = new Map();
  let total = 0;

  await rm(outputDirectory, { recursive: true, force: true });
  await mkdir(outputDirectory, { recursive: true });

  for (let index = 0; index < CATALOG_BANDS.length; index += 1) {
    const band = CATALOG_BANDS[index];
    const strictRows = strict[index].pool;
    const fallbackRows = fallback[index].pool;
    const random = createRandom(0xabc123 + band.min);
    const strictIds = new Set(strictRows.map(row => row.id));
    const candidates = [
      ...shuffle([...strictRows], random),
      ...shuffle(fallbackRows.filter(row => !strictIds.has(row.id)), random),
    ];

    const selected = [];
    const rejected = [];
    for (const row of candidates) {
      try {
        selected.push(convertLichessPuzzleRow(row, Chess));
      } catch (error) {
        rejected.push(error.message);
      }
      if (selected.length === band.target) break;
    }

    if (selected.length !== band.target) {
      throw new Error(`Rating band ${band.key} only produced ${selected.length}/${band.target} valid puzzles. Increase the fallback sample or relax the quality filters.`);
    }

    for (const puzzle of selected) {
      for (const theme of puzzle[5]) totalThemes.set(theme, (totalThemes.get(theme) || 0) + 1);
    }

    const file = `puzzles-${band.key}.json`;
    await writeFile(path.join(outputDirectory, file), JSON.stringify({ puzzles: selected }), 'utf8');
    shardMetadata.push({
      key: band.key,
      minRating: band.min,
      maxRating: band.max,
      count: selected.length,
      file,
      bytes: Buffer.byteLength(JSON.stringify({ puzzles: selected })),
    });
    total += selected.length;
    process.stdout.write(`Built ${band.key}: ${selected.length.toLocaleString('en-US')} puzzles (strict sample ${strictRows.length}, fallback pool ${fallbackRows.length}, rejected ${rejected.length}).\n`);
  }

  const index = {
    schemaVersion: 1,
    source: 'Lichess public puzzle database',
    license: 'CC0',
    generatedAt: new Date().toISOString(),
    total,
    ratingMin: 400,
    ratingMax: 2400,
    themes: [...totalThemes.entries()]
      .map(([theme, count]) => ({ theme, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 40),
    shards: shardMetadata,
  };
  await writeFile(path.join(outputDirectory, 'catalog-index.json'), JSON.stringify(index, null, 2) + '\n', 'utf8');
  process.stdout.write(`Finished: ${total.toLocaleString('en-US')} validated puzzles from ${eligible.toLocaleString('en-US')} eligible source rows.\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  buildCatalog(argument('--input', process.env.LICHESS_PUZZLE_DUMP), argument('--out', 'dist/puzzle-catalog'))
    .catch(error => {
      console.error(error);
      process.exitCode = 1;
    });
}
