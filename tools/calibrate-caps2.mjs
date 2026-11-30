#!/usr/bin/env node
/**
 * Reproducible Chess.com accuracy calibration pipeline.
 * collect -> analyze -> fit. See tools/CAPS2-CALIBRATION.md.
 * CAPS2 is proprietary; this fits a transparent approximation to public game scores.
 */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { createReadStream } from 'node:fs';
import { mkdir, open, readFile, writeFile, access, unlink } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { availableParallelism } from 'node:os';
import { dirname, resolve } from 'node:path';
import { resolveWorkerCount, runWorkerPool } from './calibration-workers.mjs';
import { createHash } from 'node:crypto';
import { readJson, writeJson } from './json-stream.mjs';
import { playerPartition, ratingBand, gameLengthBand } from './calibration-split.mjs';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const DIR = resolve(ROOT, '.calibration');
const GAMES_FILE = resolve(DIR, 'caps2-games.json');
const ANALYSIS_FILE = resolve(DIR, 'caps2-analysis.json');
const ENGINE_LABEL = 'Stockfish 19 Lite single-threaded (npm 19.0.1)';
const REPORT_FILE = resolve(ROOT, 'dist', 'caps2-calibration-report.json');
const MODEL_FILE = resolve(ROOT, 'dist', 'caps2-model.js');
const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const USER_AGENT = 'MoveByMove-CAPS2-Research/1.0 (public game-accuracy calibration)';
const args = parseArgs(process.argv.slice(3));
const command = process.argv[2];

function parseArgs(tokens) {
  const out = {};
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (!token.startsWith('--')) continue;
    const equal = token.indexOf('=');
    if (equal >= 0) out[token.slice(2, equal)] = token.slice(equal + 1);
    else if (tokens[i + 1] && !tokens[i + 1].startsWith('--')) out[token.slice(2)] = tokens[++i];
    else out[token.slice(2)] = true;
  }
  return out;
}
const numberArg = (name, fallback) => Number.isFinite(Number(args[name])) ? Number(args[name]) : fallback;
const wait = ms => new Promise(resolveWait => setTimeout(resolveWait, ms));
const exists = async path => { try { await access(path); return true; } catch { return false; } };
function shuffle(values) {
  const list = values.slice();
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
function pgnPlyCount(pgn) {
  const moves = String(pgn).split(/\r?\n/).filter(line => !line.startsWith('[')).join(' ');
  const withoutComments = moves.replace(/\{[^}]*\}/g, ' ').replace(/;[^\n]*/g, ' ');
  const fullMoves = (withoutComments.match(/\b\d+\.(?:\.\.)?/g) || []).length;
  return fullMoves * 2;
}

// Public player/game identifiers are pseudonymized before the research dataset
// is written. Move sequences can still be matched against public games, so
// pseudonymization is not a guarantee of anonymity.
function playerToken(username) {
  const normalized = String(username || '').trim().toLowerCase();
  return 'p_' + createHash('sha256')
    .update('move-by-move-public-player-v1:' + normalized)
    .digest('hex');
}
function gameToken(url) {
  return 'g_' + createHash('sha256')
    .update('move-by-move-public-game-v1:' + String(url || ''))
    .digest('hex');
}
function sanitizedPgn(pgn) {
  const identifyingTag = /^\[(?:White|Black|WhiteElo|BlackElo|WhiteUrl|BlackUrl|WhiteCountry|BlackCountry|WhiteTitle|BlackTitle|Link|Annotator)\s+/i;
  return String(pgn || '').split(/\r?\n/)
    .filter(line => !identifyingTag.test(line.trim()))
    .join('\n');
}
async function apiJson(url, state) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const remaining = state.delay - (Date.now() - state.lastRequest);
    if (remaining > 0) await wait(remaining);
    state.lastRequest = Date.now();
    let response;
    try {
      response = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
        signal: AbortSignal.timeout(30000)
      });
    } catch (error) {
      if (attempt === 5) throw error;
      await wait(1500 * (attempt + 1));
      continue;
    }
    if (response.status === 429 || response.status >= 500) {
      if (attempt === 5) throw new Error('Chess.com API rate limit/service error: HTTP ' + response.status);
      const retry = Number(response.headers.get('Retry-After')) * 1000 || 2000 * (2 ** attempt);
      process.stderr.write('Rate limit/service response ' + response.status + ', retrying in ' + Math.ceil(retry / 1000) + 's\n');
      await wait(retry);
      continue;
    }
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error('Chess.com API returned HTTP ' + response.status + ' for ' + url);
    }
    return response.json();
  }
  return null;
}
async function collect() {
  const targetGames = Math.max(1, numberArg('games', 5000));
  const targetPlayers = Math.max(1, numberArg('players', 1200));
  const months = Math.max(1, Math.min(12, numberArg('months', 2)));
  const perPlayer = Math.max(1, numberArg('per-player', 18));
  const maxScanned = Math.max(0, numberArg('max-scanned', 0));
  const state = { delay: Math.max(650, numberArg('delay-ms', 1000)), lastRequest: 0 };
  await mkdir(DIR, { recursive: true });
  const previous = await exists(GAMES_FILE) ? await readJson(GAMES_FILE) : { games: [] };
  const alreadyPseudonymized = previous.playerKeyVersion === 1;
  const games = new Map();
  // Normalize restored records in place. Mapping the complete dataset into a
  // second array temporarily duplicated hundreds of thousands of PGNs in RAM.
  for (const game of previous.games || []) {
    game.url = String(game.url || '').startsWith('g_')
      ? String(game.url)
      : gameToken(game.url || game.uuid);
    game.white = game.white || {};
    game.black = game.black || {};
    game.white.username = alreadyPseudonymized
      ? String(game.white.username || '')
      : playerToken(game.white.username);
    game.black.username = alreadyPseudonymized
      ? String(game.black.username || '')
      : playerToken(game.black.username);
    game.pgn = sanitizedPgn(game.pgn);
    games.set(String(game.url), game);
  }
  const seenPlayers = new Set((previous.scannedPlayers || []).map(name =>
    alreadyPseudonymized ? String(name) : playerToken(name)
  ));
  // Release the source arrays after the map and set have taken ownership.
  previous.games = [];
  previous.scannedPlayers = [];
  let seeds = [];
  if (args['seed-file']) {
    const contents = await readFile(resolve(ROOT, String(args['seed-file'])), 'utf8');
    seeds = contents.split(/\r?\n/).map(line => line.trim().split(/[,\s]+/)[0])
      .filter(name => /^[A-Za-z0-9_-]{1,30}$/.test(name));
  } else {
    const countries = String(args.countries || 'AW,AF,AO,AI,AX,AL,AD,AE,AR,AM,AS,AQ,TF,AG,AU,AT,AZ,BI,BE,BJ,BQ,BF,BD,BG,BH,BS,BA,BL,BY,BZ,BM,BO,BR,BB,BN,BT,BV,BW,CF,CA,CC,CH,CL,CN,CI,CM,CD,CG,CK,CO,KM,CV,CR,CU,CW,CX,KY,CY,CZ,DE,DJ,DM,DK,DO,DZ,EC,EG,ER,EH,ES,EE,ET,FI,FJ,FK,FR,FO,FM,GA,GB,GE,GG,GH,GI,GN,GP,GM,GW,GQ,GR,GD,GL,GT,GF,GU,GY,HK,HM,HN,HR,HT,HU,ID,IM,IN,IO,IE,IR,IQ,IS,IL,IT,JM,JE,JO,JP,KZ,KE,KG,KH,KI,KN,KR,KW,LA,LB,LR,LY,LC,LI,LK,LS,LT,LU,LV,MO,MF,MA,MC,MD,MG,MV,MX,MH,MK,ML,MT,MM,ME,MN,MP,MZ,MR,MS,MQ,MU,MW,MY,YT,NA,NC,NE,NF,NG,NI,NU,NL,NO,NP,NR,NZ,OM,PK,PA,PN,PE,PH,PW,PG,PL,PR,KP,PT,PY,PS,PF,QA,RE,RO,RU,RW,SA,SD,SN,SG,GS,SH,SJ,SB,SL,SV,SM,SO,PM,RS,SS,ST,SR,SK,SI,SE,SZ,SX,SC,SY,TC,TD,TG,TH,TJ,TK,TM,TL,TO,TT,TN,TR,TV,TW,TZ,UG,UA,UM,UY,US,UZ,VA,VC,VE,VG,VI,VN,VU,WF,WS,YE,ZA,ZM,ZW,XA,XB,XC,XE,XG,XK,XP,XS,XW,XX').split(',');
    for (const country of countries) {
      try {
        const response = await apiJson('https://api.chess.com/pub/country/' + country.trim().toUpperCase() + '/players', state);
        if (response?.players?.length) seeds.push(...shuffle(response.players).slice(0, Math.ceil(targetPlayers / countries.length * 1.5)));
      } catch (error) {
        process.stderr.write('Could not list country ' + country + ': ' + error.message + '\n');
      }
    }
    for (const title of ['GM', 'WGM', 'IM', 'WIM', 'FM', 'WFM', 'NM', 'WNM', 'CM', 'WCM']) {
      try {
        const titled = await apiJson('https://api.chess.com/pub/titled/' + title, state);
        if (Array.isArray(titled?.players)) seeds.push(...titled.players);
      } catch (error) {
        process.stderr.write('Titled-player seed skipped (' + title + '): ' + error.message + '\n');
      }
    }
    try {
      const boards = await apiJson('https://api.chess.com/pub/leaderboards', state);
      for (const key of ['live_blitz', 'live_rapid', 'live_bullet']) {
        for (const entry of boards?.[key] || []) if (entry.username) seeds.push(entry.username);
      }
    } catch (error) {
      process.stderr.write('Leaderboard seed skipped: ' + error.message + '\n');
    }
  }
  seeds = shuffle([...new Set(seeds.map(name => String(name).toLowerCase()))]).slice(0, targetPlayers);
  const cutoff = Date.parse(String(args.since || '2023-01-01')) / 1000;
  let scanned = 0;
  for (const username of seeds) {
    if (games.size >= targetGames) break;
    if (maxScanned && scanned >= maxScanned) break;
    const playerKey = playerToken(username);
    if (seenPlayers.has(playerKey)) continue;
    scanned++;
    try {
      const archives = await apiJson('https://api.chess.com/pub/player/' + encodeURIComponent(username) + '/games/archives', state);
      if (!Array.isArray(archives?.archives)) continue;
      const monthsToRead = archives.archives.slice(-months).reverse();
      let addedByPlayer = 0;
      for (const archiveUrl of monthsToRead) {
        if (games.size >= targetGames || addedByPlayer >= perPlayer) break;
        const archive = await apiJson(archiveUrl, state);
        for (const game of archive?.games || []) {
          if (games.size >= targetGames || addedByPlayer >= perPlayer) break;
          if (game.rules !== 'chess' || game.rated !== true || !game.pgn || !game.accuracies) continue;
          if (!['bullet', 'blitz', 'rapid'].includes(game.time_class)) continue;
          if (!Number.isFinite(game.end_time) || game.end_time < cutoff) continue;
          if (!game.white?.username || !game.black?.username) continue;
          if (!Number.isFinite(game.white.rating) || !Number.isFinite(game.black.rating)) continue;
          if (!Number.isFinite(game.accuracies.white) || !Number.isFinite(game.accuracies.black)) continue;
          if (pgnPlyCount(game.pgn) < 20) continue;
          const url = game.url || game.uuid;
          if (!url) continue;
          const key = gameToken(url);
          if (games.has(key)) continue;
          games.set(key, {
            url: key, endTime: game.end_time, timeClass: game.time_class,
            timeControl: game.time_control || null,
            white: { username: playerToken(game.white.username), rating: game.white.rating, accuracy: game.accuracies.white },
            black: { username: playerToken(game.black.username), rating: game.black.rating, accuracy: game.accuracies.black },
            pgn: sanitizedPgn(game.pgn)
          });
          addedByPlayer++;
        }
      }
      // Mark only successful archive reads as scanned. Failed/transient API
      // requests remain eligible for retry on the next resumed collection.
      seenPlayers.add(playerKey);
    } catch (error) {
      process.stderr.write('Skipped ' + username + ': ' + error.message + '\n');
    }
    if (scanned % 25 === 0) {
      process.stdout.write('Players scanned: ' + scanned + '/' + seeds.length + ' · reviewed games: ' + games.size + '\n');
      await writeJson(GAMES_FILE, {
        schema: 2, playerKeyVersion: 1, source: 'Chess.com Published Data API',
        note: 'Public game-level accuracy labels; player and game URLs are pseudonymized and identifying PGN tags are removed.',
        accuracyEraStart: '2023-01-01', collectedAt: new Date().toISOString(),
        games: [...games.values()], scannedPlayers: [...seenPlayers]
      });
    }
  }
  const dataset = {
    schema: 2, playerKeyVersion: 1, source: 'Chess.com Published Data API',
    note: 'Only rated standard chess games with published game-level accuracies are included. Player and game URLs are pseudonymized and identifying PGN tags are removed. The API does not expose official per-move CAPS2 scores.',
    accuracyEraStart: '2023-01-01', collectedAt: new Date().toISOString(),
    games: [...games.values()], scannedPlayers: [...seenPlayers]
  };
  await writeJson(GAMES_FILE, dataset);
  console.log('Saved ' + dataset.games.length + ' distinct reviewed games to ' + GAMES_FILE);
  const byTimeClass = Object.fromEntries(['bullet', 'blitz', 'rapid'].map(speed => [
    speed, dataset.games.filter(game => game.timeClass === speed).length
  ]));
  console.log('Players scanned this run: ' + scanned + '; unique accounts seen: ' + seenPlayers.size);
  console.log('Game counts by time class: ' + JSON.stringify(byTimeClass));
  console.log('The API only exposes game-level accuracy for games where Chess.com has published that review value.');
  if (maxScanned && scanned >= maxScanned && games.size < targetGames) {
    console.log('Per-run player limit reached. Resume from this artifact in a later workflow run.');
  }
}
class UciEngine {
  constructor(workerId) {
    this.workerId = workerId;
    this.child = null;
    this.waiters = [];
    this.searching = null;
    this.idName = '';
    this.stdoutBuffer = '';
    this.fatalError = null;
    this.closing = false;
  }
  send(command) {
    if (this.fatalError) throw this.fatalError;
    if (!this.child || !this.child.stdin?.writable) {
      throw new Error('Stockfish worker ' + this.workerId + ' is not running.');
    }
    this.child.stdin.write(command + '\n');
  }
  fail(error) {
    if (this.fatalError) return;
    this.fatalError = error instanceof Error ? error : new Error(String(error));
    for (const waiter of this.waiters.splice(0)) {
      clearTimeout(waiter.timer);
      waiter.reject(this.fatalError);
    }
    if (this.searching) {
      const pending = this.searching;
      this.searching = null;
      clearTimeout(pending.timer);
      pending.reject(this.fatalError);
    }
  }
  line(rawLine) {
    const line = String(rawLine).replace(/b\s*e\s*s\s*t\s*m\s*o\s*v\s*e/gi, 'bestmove').trim();
    if (!line) return;
    if (line.startsWith('id name ')) this.idName = line.slice(8);
    if (this.searching) {
      const match = /^info depth (\d+).*?\bscore (cp|mate) (-?\d+)(?: lowerbound| upperbound)?(?:\s|$)/.exec(line);
      if (match && !/ lowerbound| upperbound/.test(line) && Number(match[1]) >= this.searching.depth) {
        this.searching.score = { type: match[2], value: Number(match[3]) };
        this.searching.seenDepth = Number(match[1]);
      }
      if (line.startsWith('bestmove ')) {
        const pending = this.searching;
        this.searching = null;
        clearTimeout(pending.timer);
        if (!pending.score) pending.reject(new Error('Stockfish returned no score for the requested depth.'));
        else pending.resolve({ ...pending.score, depth: pending.seenDepth, bestMove: line.split(/\s+/)[1] });
      }
    }
    for (const waiter of [...this.waiters]) {
      if (waiter.predicate(line)) {
        this.waiters.splice(this.waiters.indexOf(waiter), 1);
        clearTimeout(waiter.timer);
        waiter.resolve(line);
      }
    }
  }
  waitFor(predicate, timeout = 20000) {
    if (this.fatalError) return Promise.reject(this.fatalError);
    return new Promise((resolveWaiter, rejectWaiter) => {
      const waiter = {
        predicate, resolve: resolveWaiter, reject: rejectWaiter,
        timer: setTimeout(() => {
          this.waiters = this.waiters.filter(item => item !== waiter);
          const error = new Error('Stockfish worker ' + this.workerId + ' did not respond in time.');
          rejectWaiter(error);
          this.fail(error);
          try { this.child?.kill(); } catch {}
        }, timeout)
      };
      this.waiters.push(waiter);
    });
  }
  async boot() {
    const stockfish = require('stockfish');
    if (typeof stockfish.findEngine !== 'function') {
      throw new Error('The installed stockfish package does not expose findEngine().');
    }
    const enginePath = stockfish.findEngine('lite-single');
    this.child = spawn(process.execPath, [enginePath], {
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true
    });
    this.child.stdout.setEncoding('utf8');
    this.child.stdout.on('data', chunk => {
      this.stdoutBuffer += chunk;
      let newline;
      while ((newline = this.stdoutBuffer.indexOf('\n')) >= 0) {
        const line = this.stdoutBuffer.slice(0, newline);
        this.stdoutBuffer = this.stdoutBuffer.slice(newline + 1);
        this.line(line);
      }
    });
    this.child.stderr.on('data', () => {}); // Drain stderr so a full pipe can never stall the engine.
    this.child.stdin.on('error', error => {
      if (!this.closing) this.fail(error);
    });
    this.child.on('error', error => this.fail(error));
    this.child.on('exit', (code, signal) => {
      if (!this.closing) {
        this.fail(new Error(
          'Stockfish worker ' + this.workerId + ' exited unexpectedly (code=' +
          code + ', signal=' + signal + ').'
        ));
      }
    });

    const ready = this.waitFor(line => line === 'uciok', 60000);
    this.send('uci');
    await ready;
    if (!/^Stockfish 19(?:\b|$)/i.test(this.idName)) {
      throw new Error('Expected the app-matching Stockfish 19 Lite build, received: ' + (this.idName || 'unknown engine'));
    }
    this.send('setoption name Hash value 24');
    this.send('setoption name MultiPV value 1');
    const initialized = this.waitFor(line => line === 'readyok', 60000);
    this.send('isready');
    await initialized;
    return this.idName;
  }
  async newGame() {
    this.send('ucinewgame');
    const ready = this.waitFor(line => line === 'readyok', 60000);
    this.send('isready');
    await ready;
  }
  search(rootFen, moves, depth) {
    if (this.fatalError) return Promise.reject(this.fatalError);
    if (this.searching) return Promise.reject(new Error('Concurrent search on one Stockfish worker is not supported.'));
    return new Promise((resolveSearch, rejectSearch) => {
      const pending = {
        depth, score: null, seenDepth: 0, resolve: resolveSearch, reject: rejectSearch,
        timer: setTimeout(() => {
          const error = new Error('Stockfish worker ' + this.workerId + ' exceeded the 180-second search timeout.');
          this.fail(error);
          try { this.child?.kill(); } catch {}
        }, 180000)
      };
      this.searching = pending;
      const position = rootFen === START_FEN
        ? 'position startpos' + (moves.length ? ' moves ' + moves.join(' ') : '')
        : 'position fen ' + rootFen + (moves.length ? ' moves ' + moves.join(' ') : '');
      try {
        this.send(position);
        this.send('go depth ' + depth);
      } catch (error) {
        this.fail(error);
      }
    });
  }
  async close() {
    const child = this.child;
    this.closing = true;
    this.child = null;
    if (!child || child.exitCode !== null || child.signalCode !== null) return;
    await new Promise(resolveClose => {
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        child.removeListener('exit', finish);
        resolveClose();
      };
      const timer = setTimeout(() => {
        try { child.kill(); } catch {}
        finish();
      }, 1500);
      child.once('exit', finish);
      try {
        if (child.stdin?.writable) child.stdin.end('quit\n');
        else child.kill();
      } catch {
        try { child.kill(); } catch {}
        finish();
      }
      if (child.exitCode !== null || child.signalCode !== null) finish();
    });
  }
}

async function analyzeGame(engine, game, depth, Chess) {
  await engine.newGame();
  const parser = new Chess();
  parser.loadPgn(game.pgn);
  const headers = parser.getHeaders();
  const history = parser.history({ verbose: true });
  if (history.length < 10) throw new Error('PGN contains fewer than 10 plies.');
  const rootFen = headers.FEN || history[0]?.before || START_FEN;
  const board = new Chess(rootFen);
  const moves = [];
  const positions = [];
  for (let ply = 0; ply <= history.length; ply++) {
    const legalMoves = board.moves({ verbose: true });
    const terminal = board.isCheckmate() ? 'mate' : board.isDraw() ? 'draw' : null;
    positions.push({ legalMoves: legalMoves.length, terminal, sideToMove: board.turn() });
    if (ply < history.length) {
      const move = history[ply];
      const applied = board.move({ from: move.from, to: move.to, promotion: move.promotion });
      if (!applied) throw new Error('PGN replay diverged at ply ' + (ply + 1));
      moves.push(move.from + move.to + (move.promotion || ''));
    }
  }
  let searchedPositions = 0;
  for (let ply = 0; ply < positions.length; ply++) {
    const position = positions[ply];
    if (position.terminal === 'mate') {
      position.score = { type: 'mate', value: position.sideToMove === 'w' ? -1 : 1 };
    } else if (position.terminal === 'draw') {
      position.score = { type: 'cp', value: 0 };
    } else {
      const line = await engine.search(rootFen, moves.slice(0, ply), depth);
      position.score = { type: line.type, value: position.sideToMove === 'w' ? line.value : -line.value };
      searchedPositions++;
    }
  }
  const scoredMoves = history.map((move, ply) => ({
    color: move.color, forced: positions[ply].legalMoves <= 1,
    before: positions[ply].score, after: positions[ply + 1].score
  }));
  return {
    searchedPositions,
    record: {
      url: game.url, timeClass: game.timeClass, white: game.white, black: game.black,
      moves: scoredMoves, depth, engine: ENGINE_LABEL,
      sampleWeight: Number.isFinite(game.sampleWeight) && game.sampleWeight > 0 ? game.sampleWeight : 1,
      result: headers.Result || '*', plyCount: history.length
    }
  };
}

async function restoreAnalysisJournal(path, expectedHeader, results) {
  let firstLine = true;
  let compatible = false;
  let reader;
  try {
    reader = createInterface({ input: createReadStream(path, { encoding: 'utf8' }), crlfDelay: Infinity });
    for await (const line of reader) {
      if (!line.trim()) continue;
      let entry;
      try { entry = JSON.parse(line); } catch { continue; }
      if (firstLine) {
        firstLine = false;
        compatible = entry?.type === 'meta' &&
          entry.sourceFingerprint === expectedHeader.sourceFingerprint &&
          entry.engine === expectedHeader.engine &&
          entry.depth === expectedHeader.depth;
        if (!compatible) break;
        continue;
      }
      if (entry?.type === 'game' && entry.game?.url && Array.isArray(entry.game.moves)) {
        results.set(entry.game.url, entry.game);
      }
    }
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  } finally {
    reader?.close();
  }
  return compatible;
}

async function analyze() {
  const gamesFile = resolve(ROOT, String(args['games-file'] || GAMES_FILE));
  const analysisFile = resolve(ROOT, String(args['analysis-file'] || ANALYSIS_FILE));
  const sample = await readJson(gamesFile);
  if (!sample.games?.length) throw new Error('No collected games found. Run the collect command first.');
  let Chess;
  try { ({ Chess } = await import('chess.js')); }
  catch { throw new Error('Install local calibration tools first with: npm install'); }
  const depth = Math.max(8, Math.min(30, numberArg('depth', 14)));
  const limit = Math.max(0, numberArg('limit', 0));
  const fingerprint = createHash('sha256');
  for (const game of sample.games.slice().sort((a, b) => String(a.url).localeCompare(String(b.url)))) {
    fingerprint.update([
      String(game.url), String(game.timeClass || ''), String(game.white?.username || ''),
      String(game.white?.rating ?? ''), String(game.white?.accuracy ?? ''),
      String(game.black?.username || ''), String(game.black?.rating ?? ''),
      String(game.black?.accuracy ?? ''), String(game.sampleWeight ?? 1),
      String(game.sampleStratum || ''), String(game.pgn || ''),
    ].join('\0')).update('\n');
  }
  const sourceFingerprint = fingerprint.digest('hex');
  const existing = await exists(analysisFile) ? await readJson(analysisFile) : null;
  const cacheMatchesSource = existing?.sourceFingerprint === sourceFingerprint;
  const results = new Map((cacheMatchesSource && existing?.engine === ENGINE_LABEL && existing.depth === depth ? existing.games : [])
    .map(game => [game.url, game]));
  const journalPath = analysisFile + '.journal.ndjson';
  const journalHeader = {
    type: 'meta', schema: 1, sourceFingerprint, engine: ENGINE_LABEL, depth
  };
  const journalMatches = await restoreAnalysisJournal(journalPath, journalHeader, results);
  const pending = sample.games.filter(game => !results.has(game.url));
  const work = limit ? pending.slice(0, limit) : pending;
  const availableCpus = availableParallelism();
  const workerCount = resolveWorkerCount(args.workers ?? 'auto', work.length, availableCpus);
  console.log('Stockfish: ' + ENGINE_LABEL + ' · depth ' + depth +
    ' · workers ' + workerCount + '/' + availableCpus +
    ' · pending games ' + work.length + ' · restored cache ' + results.size);

  if (!work.length) {
    const games = [...results.values()].sort((a, b) => String(a.url).localeCompare(String(b.url)));
    await writeJson(analysisFile, {
      schema: 1, source: 'Chess.com Published Data API', sourceGamesFile: gamesFile,
      sourceFingerprint, engine: ENGINE_LABEL, engineIdentity: existing?.engineIdentity || 'Stockfish 19',
      depth, analyzedAt: new Date().toISOString(), games
    });
    await unlink(journalPath).catch(error => { if (error?.code !== 'ENOENT') throw error; });
    console.log('All sample games are already present in the analysis cache.');
    console.log('Analysis cache: ' + analysisFile);
    return;
  }

  await mkdir(dirname(analysisFile), { recursive: true });
  const journalHandle = await open(journalPath, journalMatches ? 'a' : 'w');
  if (!journalMatches) {
    await journalHandle.appendFile(JSON.stringify(journalHeader) + '\n');
    await journalHandle.sync();
  } else {
    // A process/power interruption can leave a valid final JSON line without its newline.
    // Add a separator before any new journal records; blank lines are ignored on restore.
    await journalHandle.appendFile('\n');
    await journalHandle.sync();
  }
  let journalQueue = Promise.resolve();
  const appendJournal = entry => {
    journalQueue = journalQueue.then(async () => {
      await journalHandle.appendFile(JSON.stringify(entry) + '\n');
      await journalHandle.sync();
    });
    return journalQueue;
  };

  const startedAt = Date.now();
  let completed = 0;
  let successful = 0;
  let skipped = 0;
  let searchedPositions = 0;
  let identity = '';
  const formatDuration = seconds => {
    const value = Math.max(0, Math.round(seconds));
    const hours = Math.floor(value / 3600);
    const minutes = Math.floor((value % 3600) / 60);
    const remaining = value % 60;
    return (hours ? hours + 'h ' : '') + (minutes ? minutes + 'm ' : '') + remaining + 's';
  };

  try {
    await runWorkerPool({
      items: work,
      concurrency: workerCount,
      createWorker: async workerIndex => {
        const engine = new UciEngine(workerIndex + 1);
        try {
          const currentIdentity = await engine.boot();
          if (identity && currentIdentity !== identity) {
            throw new Error('Stockfish worker builds do not match: ' + identity + ' vs ' + currentIdentity);
          }
          identity = currentIdentity;
          return engine;
        } catch (error) {
          await engine.close();
          throw error;
        }
      },
      processItem: async (engine, game, index, workerIndex) => {
        try {
          return await analyzeGame(engine, game, depth, Chess);
        } catch (error) {
          if (engine.fatalError) throw engine.fatalError;
          process.stderr.write('Skipped game ' + game.url + ' on worker ' +
            (workerIndex + 1) + ': ' + error.message + '\n');
          return null;
        }
      },
      onResult: async outcome => {
        completed++;
        if (outcome?.record) {
          results.set(outcome.record.url, outcome.record);
          await appendJournal({ type: 'game', game: outcome.record });
          successful++;
          searchedPositions += outcome.searchedPositions;
        } else {
          skipped++;
        }
        if (completed % 10 === 0 || completed === work.length) {
          const elapsed = Math.max(0.001, (Date.now() - startedAt) / 1000);
          const positionRate = searchedPositions / elapsed;
          const eta = (work.length - completed) * elapsed / completed;
          process.stdout.write(
            'Completed ' + completed + '/' + work.length +
            ' · cached ' + results.size +
            ' · skipped ' + skipped +
            ' · ' + positionRate.toFixed(1) + ' positions/s' +
            ' · ETA ' + formatDuration(eta) + '\n'
          );
        }
      }
    });
    await journalQueue;
  } finally {
    await journalQueue.catch(() => {});
    await journalHandle.sync().catch(() => {});
    await journalHandle.close();
  }

  const games = [...results.values()].sort((a, b) => String(a.url).localeCompare(String(b.url)));
  await writeJson(analysisFile, {
    schema: 1, source: 'Chess.com Published Data API', sourceGamesFile: gamesFile,
    sourceFingerprint, engine: ENGINE_LABEL, engineIdentity: identity || existing?.engineIdentity || 'Stockfish 19',
    depth, analyzedAt: new Date().toISOString(), games
  });
  await unlink(journalPath).catch(error => { if (error?.code !== 'ENOENT') throw error; });
  console.log('Successfully analyzed this run: ' + successful + ' games; skipped: ' + skipped + '.');
  console.log('Analysis cache: ' + analysisFile);
  console.log('Cached scores are Stockfish annotations, not Chess.com per-move labels.');
}
function sigmoid(score, k) {
  if (!score) return 50;
  if (score.type === 'mate') return score.value > 0 ? 100 : score.value < 0 ? 0 : 50;
  return 100 / (1 + Math.exp(-k * Math.max(-1000, Math.min(1000, score.value))));
}
function scoreMove(move, params) {
  const beforeWhite = sigmoid(move.before, params.winK);
  const afterWhite = sigmoid(move.after, params.winK);
  const before = move.color === 'w' ? beforeWhite : 100 - beforeWhite;
  const after = move.color === 'w' ? afterWhite : 100 - afterWhite;
  const loss = Math.max(0, before - after);
  const raw = 103.1668100711649 * Math.exp(-params.decay * loss) - 3.166924740191411 + 1;
  return Math.max(params.floor || 0, Math.min(100, raw + (params.offset || 0)));
}
function aggregate(values, mode) {
  if (!values.length) return null;
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  if (mode === 'mean') return average;
  const harmonic = values.length / values.reduce((sum, value) => sum + 1 / Math.max(1, value), 0);
  return mode === 'harmonic' ? harmonic : average * 0.8 + harmonic * 0.2;
}
function prepareSplits(games) {
  const train = [], validation = [], test = [];
  const trainPlayers = new Set(), validationPlayers = new Set(), testPlayers = new Set();
  let crossPartitionGames = 0;
  for (const game of games) {
    if (!game.white?.username || !game.black?.username) continue;
    const whitePartition = playerPartition(game.white.username);
    const blackPartition = playerPartition(game.black.username);
    if (!whitePartition || whitePartition !== blackPartition) {
      crossPartitionGames++;
      continue;
    }
    const target = whitePartition === 'train' ? train
      : whitePartition === 'validation' ? validation : test;
    const players = whitePartition === 'train' ? trainPlayers
      : whitePartition === 'validation' ? validationPlayers : testPlayers;
    target.push(game);
    players.add(game.white.username.toLowerCase());
    players.add(game.black.username.toLowerCase());
  }
  return {
    train, validation, test, trainPlayers, validationPlayers, testPlayers, crossPartitionGames
  };
}
function sideAccuracy(game, side, params) {
  const player = game[side];
  if (!Number.isFinite(player?.accuracy)) return null;
  let moves = game.moves.filter(move => move.color === (side === 'white' ? 'w' : 'b'));
  if (params.forcedPolicy === 'exclude') {
    const nonForced = moves.filter(move => !move.forced);
    if (nonForced.length >= 5) moves = nonForced;
  }
  return aggregate(moves.map(move => scoreMove(move, params)), params.aggregation);
}
function collectErrors(games, params) {
  const errors = [];
  for (const game of games) for (const side of ['white', 'black']) {
    const predicted = sideAccuracy(game, side, params);
    if (predicted !== null) errors.push({
      error: predicted - game[side].accuracy, actual: game[side].accuracy,
      timeClass: game.timeClass, rating: game[side].rating,
      result: game.result || '*', plyCount: game.plyCount || 0,
      weight: Number.isFinite(game.sampleWeight) && game.sampleWeight > 0 ? game.sampleWeight : 1
    });
  }
  return errors;
}
function median(values) {
  if (!values.length) return null;
  const sorted = values.slice().sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}
function errorMetrics(rows) {
  if (!rows.length) return null;
  const weights = rows.map(row => Number.isFinite(row.weight) && row.weight > 0 ? row.weight : 1);
  const weightTotal = weights.reduce((sum, weight) => sum + weight, 0);
  const values = rows.map(row => row.error);
  const weightedMean = values.reduce((sum, value, index) => sum + value * weights[index], 0) / weightTotal;
  const weightedMae = values.reduce((sum, value, index) => sum + Math.abs(value) * weights[index], 0) / weightTotal;
  const weightedRmse = Math.sqrt(values.reduce((sum, value, index) => sum + value * value * weights[index], 0) / weightTotal);
  const sorted = rows.map((row, index) => ({ value: Math.abs(row.error), weight: weights[index] }))
    .sort((a, b) => a.value - b.value);
  let cumulative = 0;
  let weightedMedianAbsoluteError = sorted.at(-1)?.value ?? 0;
  for (const item of sorted) {
    cumulative += item.weight;
    if (cumulative >= weightTotal / 2) {
      weightedMedianAbsoluteError = item.value;
      break;
    }
  }
  return {
    n: values.length,
    weightTotal: Number(weightTotal.toFixed(3)),
    mae: Number(weightedMae.toFixed(3)),
    rmse: Number(weightedRmse.toFixed(3)),
    medianAbsoluteError: Number(weightedMedianAbsoluteError.toFixed(3)),
    bias: Number(weightedMean.toFixed(3)),
    within1: values.filter(value => Math.abs(value) <= 1).length,
    within2: values.filter(value => Math.abs(value) <= 2).length,
    within5: values.filter(value => Math.abs(value) <= 5).length,
    weightedWithin1: Number((weights.reduce((sum, weight, index) => sum + (Math.abs(values[index]) <= 1 ? weight : 0), 0) / weightTotal).toFixed(4)),
    weightedWithin2: Number((weights.reduce((sum, weight, index) => sum + (Math.abs(values[index]) <= 2 ? weight : 0), 0) / weightTotal).toFixed(4)),
    weightedWithin5: Number((weights.reduce((sum, weight, index) => sum + (Math.abs(values[index]) <= 5 ? weight : 0), 0) / weightTotal).toFixed(4))
  };
}
function metrics(games, params) {
  const errors = collectErrors(games, params);
  const result = errorMetrics(errors);
  if (!result) return { n: 0, mae: null };

  for (const timeClass of ['bullet', 'blitz', 'rapid']) {
    const subset = errors.filter(row => row.timeClass === timeClass);
    if (subset.length) result[timeClass] = errorMetrics(subset);
  }

  const ratingLabels = ['<800', '800-1199', '1200-1599', '1600-1999', '2000-2399', '2400+'];
  result.ratingBands = Object.fromEntries(ratingLabels.map(label => [
    label, errorMetrics(errors.filter(row => ratingBand(row.rating) === label))
  ]).filter(([, value]) => value));

  const lengthLabels = ['20-39', '40-59', '60-79', '80+'];
  result.gameLengths = Object.fromEntries(lengthLabels.map(label => [
    label, errorMetrics(errors.filter(row => gameLengthBand(row.plyCount) === label))
  ]).filter(([, value]) => value));

  const outcomeLabels = ['1-0', '0-1', '1/2-1/2', '*'];
  result.outcomes = Object.fromEntries(outcomeLabels.map(label => [
    label, errorMetrics(errors.filter(row => (row.result || '*') === label))
  ]).filter(([, value]) => value));
  return result;
}
const PARAM_GRIDS = {
  winK: Array.from({ length: 25 }, (_, i) => Number((0.001 + i * 0.00025).toFixed(5))),
  decay: Array.from({ length: 37 }, (_, i) => Number((0.02 + i * 0.005).toFixed(3))),
  offset: [-8, -6, -4, -2, 0, 2, 4, 6, 8]
};
function optimizerBoundaryWarnings(params) {
  return Object.entries(PARAM_GRIDS).flatMap(([field, values]) => {
    const value = params[field];
    if (value === values[0]) return [{ field, value, boundary: 'minimum', gridMin: values[0], gridMax: values.at(-1) }];
    if (value === values.at(-1)) return [{ field, value, boundary: 'maximum', gridMin: values[0], gridMax: values.at(-1) }];
    return [];
  });
}
function fitTrain(train, validation) {
  if (!train.length || !validation.length) {
    throw new Error('Training and validation partitions must both contain games.');
  }
  const starts = [];
  for (const aggregation of ['mean', 'blend80', 'harmonic']) for (const forcedPolicy of ['include', 'exclude']) {
    starts.push({ winK: 0.00368208, decay: 0.055, offset: 0, floor: 0, aggregation, forcedPolicy });
  }
  let best = null;
  for (let candidateIndex = 0; candidateIndex < starts.length; candidateIndex++) {
    let current = starts[candidateIndex];
    let currentMae = metrics(train, current).mae;
    for (let round = 0; round < 3; round++) {
      let improved = false;
      for (const field of ['winK', 'decay', 'offset']) for (const value of PARAM_GRIDS[field]) {
        const trial = { ...current, [field]: value };
        const score = metrics(train, trial).mae;
        if (score < currentMae - 1e-7) {
          current = trial;
          currentMae = score;
          improved = true;
        }
      }
      if (!improved) break;
    }
    const validationMae = metrics(validation, current).mae;
    if (!best || validationMae < best.validationMae - 1e-7 ||
        (Math.abs(validationMae - best.validationMae) <= 1e-7 && currentMae < best.trainMae)) {
      best = { params: current, trainMae: currentMae, validationMae };
    }
    process.stdout.write(
      'Fitted candidate ' + (candidateIndex + 1) + '/' + starts.length +
      ' · training MAE ' + currentMae.toFixed(3) +
      ' · validation MAE ' + validationMae.toFixed(3) + '\n'
    );
  }
  return best;
}
async function fit() {
  const analysisFile = resolve(ROOT, String(args['analysis-file'] || ANALYSIS_FILE));
  const reportFile = resolve(ROOT, String(args['report-file'] || REPORT_FILE));
  const modelFile = resolve(ROOT, String(args['model-file'] || MODEL_FILE));
  const dataset = await readJson(analysisFile);
  if (dataset.engine !== ENGINE_LABEL || !dataset.games?.length) {
    throw new Error('No compatible Stockfish analysis cache found. Run analyze first.');
  }
  const splits = prepareSplits(dataset.games);
  const baseline = {
    winK: 0.00368208, decay: 0.055, offset: 0, floor: 0,
    aggregation: 'mean', forcedPolicy: 'include'
  };
  if (!splits.train.length || !splits.validation.length || !splits.test.length) {
    throw new Error('Train, validation or final-test partition is empty. Select more games.');
  }
  const baselineTrain = metrics(splits.train, baseline);
  const baselineValidation = metrics(splits.validation, baseline);
  const baselineTest = metrics(splits.test, baseline);
  console.log(
    'Player-disjoint split: train ' + splits.train.length + ' games / ' + splits.trainPlayers.size +
    ' players; validation ' + splits.validation.length + ' games / ' + splits.validationPlayers.size +
    ' players; final test ' + splits.test.length + ' games / ' + splits.testPlayers.size + ' players.'
  );
  console.log('Cross-partition games excluded: ' + splits.crossPartitionGames);

  // Parameters are optimized on training only. Validation chooses the best
  // optimizer start. The final test is not passed to any optimizer function.
  const fitted = fitTrain(splits.train, splits.validation);
  const trainedMetrics = metrics(splits.train, fitted.params);
  const validationMetrics = metrics(splits.validation, fitted.params);
  const testMetrics = metrics(splits.test, fitted.params);

  const timeClasses = ['bullet', 'blitz', 'rapid'];
  const classModels = {};
  for (const speed of timeClasses) {
    const classTrain = splits.train.filter(game => game.timeClass === speed);
    const classValidation = splits.validation.filter(game => game.timeClass === speed);
    const classTest = splits.test.filter(game => game.timeClass === speed);
    if (!classTrain.length || !classValidation.length || !classTest.length) {
      classModels[speed] = null;
      continue;
    }
    const candidate = fitTrain(classTrain, classValidation);
    classModels[speed] = {
      parameters: candidate.params,
      train: metrics(classTrain, candidate.params),
      validation: metrics(classValidation, candidate.params),
      test: metrics(classTest, candidate.params),
      baselineTrain: metrics(classTrain, baseline),
      baselineValidation: metrics(classValidation, baseline),
      baselineTest: metrics(classTest, baseline),
      trainPlayers: splits.trainPlayers.size,
      validationPlayers: splits.validationPlayers.size,
      testPlayers: splits.testPlayers.size,
      optimizerBoundaryWarnings: optimizerBoundaryWarnings(candidate.params)
    };
  }

  const minClassTrainSides = numberArg('min-timeclass-train-sides', 150);
  const minClassValidationSides = numberArg('min-timeclass-validation-sides', 100);
  const minClassTestSides = numberArg('min-timeclass-test-sides', 100);
  const enoughPerClass = timeClasses.every(speed => {
    const item = classModels[speed];
    if (!item) return false;
    const trainPlayers = new Set(splits.train.filter(game => game.timeClass === speed)
      .flatMap(game => [game.white.username.toLowerCase(), game.black.username.toLowerCase()])).size;
    const validationPlayers = new Set(splits.validation.filter(game => game.timeClass === speed)
      .flatMap(game => [game.white.username.toLowerCase(), game.black.username.toLowerCase()])).size;
    const testPlayers = new Set(splits.test.filter(game => game.timeClass === speed)
      .flatMap(game => [game.white.username.toLowerCase(), game.black.username.toLowerCase()])).size;
    item.trainPlayers = trainPlayers;
    item.validationPlayers = validationPlayers;
    item.testPlayers = testPlayers;
    return item.train.n >= minClassTrainSides &&
      item.validation.n >= minClassValidationSides &&
      item.test.n >= minClassTestSides &&
      trainPlayers >= 30 && validationPlayers >= 20 && testPlayers >= 20;
  });
  const enoughData =
    trainedMetrics.n >= numberArg('min-train-sides', 1000) &&
    validationMetrics.n >= numberArg('min-validation-sides', 300) &&
    testMetrics.n >= numberArg('min-test-sides', 300) &&
    splits.validationPlayers.size >= numberArg('min-validation-players', 100) &&
    splits.testPlayers.size >= numberArg('min-test-players', 100) &&
    enoughPerClass;
  const overallImproved = Number.isFinite(testMetrics.mae) &&
    Number.isFinite(baselineTest.mae) &&
    testMetrics.mae <= baselineTest.mae - numberArg('min-improvement', 0.3);
  const perClassNonRegression = timeClasses.every(speed => {
    const item = classModels[speed];
    return item && item.test.mae <= item.baselineTest.mae + numberArg('max-timeclass-regression', 0.5);
  });
  const improved = overallImproved && perClassNonRegression;
  const accepted = enoughData && improved;
  const boundaryWarnings = optimizerBoundaryWarnings(fitted.params);
  const report = {
    schema: 2,
    createdAt: new Date().toISOString(),
    target: 'Chess.com published game-level accuracy (CAPS2-era games)',
    disclaimer: 'CAPS2 is proprietary. This is a supervised approximation, not the private Chess.com formula or official per-move labels.',
    engine: dataset.engine,
    depth: dataset.depth,
    sourceGames: dataset.games.length,
    split: 'SHA-256 player partition (60% train / 20% validation / 20% untouched final test); games whose two players land in different partitions are excluded. No player can appear in more than one partition.',
    excludedCrossPartitionGames: splits.crossPartitionGames,
    trainPlayers: splits.trainPlayers.size,
    validationPlayers: splits.validationPlayers.size,
    testPlayers: splits.testPlayers.size,
    optimizer: {
      method: 'coordinate descent on train partition; validation selects the best optimizer start; final test is never used for parameter selection',
      grid: {
        winK: { min: PARAM_GRIDS.winK[0], max: PARAM_GRIDS.winK.at(-1), step: 0.00025 },
        decay: { min: PARAM_GRIDS.decay[0], max: PARAM_GRIDS.decay.at(-1), step: 0.005 },
        offset: PARAM_GRIDS.offset
      },
      boundaryWarnings
    },
    baseline: {
      parameters: baseline,
      train: baselineTrain,
      validation: baselineValidation,
      test: baselineTest
    },
    fitted: {
      parameters: fitted.params,
      train: trainedMetrics,
      validation: validationMetrics,
      test: testMetrics
    },
    byTimeClass: classModels,
    acceptance: {
      accepted, enoughData, improved, overallImproved, perClassNonRegression,
      evaluatedOn: 'untouched player-disjoint final test',
      requirements: {
        trainPlayerSides: numberArg('min-train-sides', 1000),
        validationPlayerSides: numberArg('min-validation-sides', 300),
        finalTestPlayerSides: numberArg('min-test-sides', 300),
        validationPlayers: numberArg('min-validation-players', 100),
        finalTestPlayers: numberArg('min-test-players', 100),
        minTimeClassTrainSides: minClassTrainSides,
        minTimeClassValidationSides: minClassValidationSides,
        minTimeClassTestSides: minClassTestSides,
        minTrainPlayersPerTimeClass: 30,
        minValidationPlayersPerTimeClass: 20,
        minTestPlayersPerTimeClass: 20,
        requiredTimeClasses: timeClasses,
        finalTestMaeImprovement: numberArg('min-improvement', 0.3),
        maxTimeClassRegression: numberArg('max-timeclass-regression', 0.5)
      },
      reason: accepted
        ? 'The model improves the untouched player-disjoint final test overall and in every time control, with sufficient independent observations.'
        : !enoughData
          ? 'Insufficient player-disjoint train, validation or final-test observations in one or more time controls.'
          : 'The fitted model did not meet the final-test improvement and per-time-class non-regression criteria.'
    }
  };
  await writeJson(reportFile, report);

  if (accepted || args.force === true) {
    const model = {
      version: 1,
      status: accepted ? 'calibrated' : 'experimental',
      source: 'Chess.com Published Data API · player-disjoint calibration',
      winK: fitted.params.winK,
      decay: fitted.params.decay,
      floor: fitted.params.floor,
      offset: fitted.params.offset,
      aggregation: fitted.params.aggregation,
      forcedPolicy: fitted.params.forcedPolicy,
      trainedGames: splits.train.length,
      validationGames: splits.validation.length,
      heldOutGames: splits.test.length,
      heldOutSides: testMetrics.n,
      heldOutMae: testMetrics.mae,
      baselineHeldOutMae: baselineTest.mae,
      optimizerBoundaryWarnings: boundaryWarnings,
      byTimeClass: Object.fromEntries(timeClasses.map(speed => [speed, classModels[speed] ? {
        ...classModels[speed].parameters,
        heldOutSides: classModels[speed].test.n,
        heldOutMae: classModels[speed].test.mae,
        baselineHeldOutMae: classModels[speed].baselineTest.mae
      } : null])),
      engine: dataset.engine,
      depth: dataset.depth
    };
    const modelSource =
      '// Generated by tools/calibrate-caps2.mjs. Review the report before publishing.\n' +
      'export const calibrationModel = Object.freeze(' + JSON.stringify(model, null, 2) + ');\n';
    await writeFile(modelFile, modelSource, 'utf8');
    console.log('Wrote ' + modelFile + ' (' + model.status + ').');
  } else {
    console.log('Kept the provisional production model. See ' + reportFile + ' for final-test metrics.');
  }
  console.log(
    'Baseline final-test MAE: ' + (baselineTest.mae ?? 'n/a') +
    '; fitted final-test MAE: ' + (testMetrics.mae ?? 'n/a')
  );
  console.log('Report: ' + reportFile);
}
if (command === 'collect') await collect();
else if (command === 'analyze') await analyze();
else if (command === 'fit') await fit();
else {
  console.log('Usage:\n  node tools/calibrate-caps2.mjs collect --games 5000 --players 1200\n  node tools/calibrate-caps2.mjs analyze --depth 14\n  node tools/calibrate-caps2.mjs fit');
}
