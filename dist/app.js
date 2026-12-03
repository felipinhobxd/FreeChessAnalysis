import { chessComMonths, formatChessComTimeControl } from './member-archive.js';
import { reviewStatus } from './review-status.js';
import { parseGameLink, reviewHighlights, mergeStudies, validStudy } from './study-tools.js';
import { gameFingerprint, listStudies, getStudy, putStudy } from './study-storage.js';
import { createArchiveBackup, parseArchiveBackup, MAX_ARCHIVE_BACKUP_BYTES } from './archive-backup.js';
import { summarizeCurrentReview, summarizePlayerHistory } from './player-history.js';
import { exploreSavedOpenings } from './opening-explorer.js';
import { createLichessOAuthAuthorizationUrl, exchangeLichessOAuthCode, fetchOpeningExplorer, revokeLichessOAuthToken, validateLichessToken } from './opening-explorer-api.js';
import { compareSyzygyMove, fetchSyzygyTablebase, syzygyCooldownRemaining, syzygyEligibility } from './syzygy-tablebase.js';
import { moveElapsedTimeDetails, formatElapsedTime, initialGameClock } from './move-timing.js';
import { syncArchive, newSyncCode, syncCodeKey, validCode, prepareSyncArchive } from './study-cloud.js';
import { missedOpportunity, shortMateAfter, aspectEvidence, aspectGrade } from './review-evidence.js';
import { analyzePieceSacrifice, analyzePromotionSacrifice } from './brilliant-analysis.js';
import { syncSprites, resetSprites, liftSprite, moveLiftedSprite, releaseLiftedSprite } from './board-motion.js';
import { Engine, analysisLimits } from './engine.js';
import { hasBoundedScore, normalizeScoreBound } from './engine-score.js';
import { isMobileReviewDevice, liteReviewWorkerCount } from './mobile-review.js';
import { compactSearchPosition, isIrreversibleTransition } from './engine-position.js';
import { liveLinesFor, reviewLinesFor, reviewDataFromLive } from './analysis-reuse.js';
import { selectCriticalReanalysis } from './critical-reanalysis.js';
import { enqueueCommunityReview, flushCommunityQueue, clearCommunityQueue } from './community-data.js';
import { calibrationModel } from './caps2-model.js';
import { acceptedMove, inspectMove, isTrainingMove } from './coach.js';
import { TRAINING_DAY_MS, dueTrainingDrills, isTrainingReviewDue, normalizeTrainingSchedule, qualityForPuzzleReview, scheduleTrainingReview, trainingScheduleForDrill } from './training-schedule.js';
import { puzzleHintSquare } from './puzzle-hints.js';
import { icon, unlockSound, boardSound, setBoardVolume, moveSound, mateCelebration, clearMateCelebration } from './board-ui.js';
import { exportStudyPgn } from './study-export.js';
import { initLanguage, setLanguage, getLanguage, translate } from './i18n.js';
import { recordedRating, sourcePool } from './game-rating.js';
import { classifyReviewMove, winPercent, searchComplexityEvidence } from './review-classification.js';
import { expectedPointsLoss } from './expected-points-model.js';
import { isOpeningPosition, identifyOpening } from './opening-book.js';
import { isOpeningTheoryNode } from './opening-theory.js';
import { summarizeReview } from './review-insights.js';
import { REVIEW_CHART_MARKERS, chartMarkerPoints, chartSelectionFor } from './review-chart.js';
import { aggregateGameAccuracy, estimatePerformance, moveAccuracyBetween, phaseForPosition, gameTimeClass } from './review-metrics.js';

const $ = id => document.getElementById(id);
const batchWorker = window.parent !== window && location.pathname === '/batch-worker';
let batchSlots = 1;
let batchSlot = 0;
const languageState = initLanguage();
const profileStorageKey = 'move-by-move/chess-profile';
function readChessProfile() {
  try {
    const value = JSON.parse(localStorage.getItem(profileStorageKey));
    return value && typeof value === 'object'
      ? { platform: value.platform || 'none', username: String(value.username || '') }
      : null;
  } catch { return null; }
}
const preferencesStorageKey = 'livro-de-lances/preferencias/v1';
const engineChoiceStorageKey = 'move-by-move/engine-choice/v1';

function readStoredPreferences() {
  try {
    const value = JSON.parse(localStorage.getItem(preferencesStorageKey) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch { return {}; }
}
const communityConsentStorageKey = 'move-by-move/community-consent/v3';
const previousCommunityConsentStorageKeys = [
  'move-by-move/community-consent/v2',
  'move-by-move/community-consent/v1',
];
function readCommunityConsent() {
  try {
    const saved = localStorage.getItem(communityConsentStorageKey);
    if (saved === 'accepted' || saved === 'declined') return saved;
    // Newer revisions supersede older choices; old acceptances need fresh v3 consent.
    const previous = previousCommunityConsentStorageKeys
      .map(key => localStorage.getItem(key))
      .find(choice => choice === 'accepted' || choice === 'declined');
    clearCommunityQueue();
    const preferences = readStoredPreferences();
    preferences['community-data'] = false;
    localStorage.setItem(preferencesStorageKey, JSON.stringify(preferences));
    if (previous === 'declined') {
      localStorage.setItem(communityConsentStorageKey, 'declined');
      return 'declined';
    }
  } catch { /* Consent remains opt-in when storage is unavailable. */ }
  return null;
}
let communityConsent = batchWorker ? null : readCommunityConsent();

function refreshCommunityConsentUI() {
  const accepted = communityConsent === 'accepted';
  const declined = communityConsent === 'declined';
  const allow = $('community-consent-allow');
  const deny = $('community-consent-decline');
  if (allow) allow.setAttribute('aria-pressed', String(accepted));
  if (deny) deny.setAttribute('aria-pressed', String(declined));
  allow?.classList.toggle('is-selected', accepted);
  deny?.classList.toggle('is-selected', declined);
  const status = $('community-consent-status');
  if (status) {
    const message = accepted
      ? 'Your choice is saved. Contribution is enabled.'
      : declined
        ? 'Your choice is saved. Contribution is disabled.'
        : 'Please choose whether to share review statistics before continuing.';
    status.textContent = message;
  }
  const enter = $('language-enter');
  if (enter) enter.disabled = !accepted && !declined;
}

function saveCommunityConsent(allowed) {
  communityConsent = allowed ? 'accepted' : 'declined';
  const preferences = readStoredPreferences();
  preferences['community-data'] = Boolean(allowed);
  try {
    localStorage.setItem(preferencesStorageKey, JSON.stringify(preferences));
    localStorage.setItem(communityConsentStorageKey, communityConsent);
  } catch { /* The decision still applies for this session. */ }
  const settingsToggle = $('community-data');
  if (settingsToggle) settingsToggle.checked = Boolean(allowed);
  refreshCommunityConsentUI();
  if (!allowed) clearCommunityQueue();
}
function readEngineChoice() {
  const mode = readStoredPreferences()['engine-mode'];
  if (['lite', 'full', 'economy'].includes(mode)) return mode;
  return 'lite';
}
function hasSavedEngineChoice() {
  const mode = readStoredPreferences()['engine-mode'];
  if (['lite', 'full', 'economy'].includes(mode)) return true;
  try { return localStorage.getItem(engineChoiceStorageKey) === '1'; } catch { return false; }
}
function saveEngineChoice(mode) {
  if (!['lite', 'full', 'economy'].includes(mode)) return;
  try {
    localStorage.setItem(preferencesStorageKey, JSON.stringify({
      ...readStoredPreferences(),
      'engine-mode': mode,
    }));
    localStorage.setItem(engineChoiceStorageKey, '1');
  } catch { /* The engine choice remains usable for this session. */ }
}

function configureLanguageGate() {
  const languageSelect = $('language-select');
  const profilePlatform = $('profile-platform');
  const profileUsername = $('profile-username');
  const applyProfile = profile => {
    profilePlatform.value = profile?.platform || 'none';
    profileUsername.value = profile?.username || '';
  };
  const applyEngineChoice = () => {
    const selected = document.querySelector('input[name="welcome-engine-mode"][value="' + readEngineChoice() + '"]');
    if (selected) selected.checked = true;
  };
  const savedProfile = readChessProfile();
  languageSelect.value = getLanguage();
  applyProfile(savedProfile);
  applyEngineChoice();
  refreshCommunityConsentUI();
  languageSelect.addEventListener('change', () => {
    setLanguage(languageSelect.value);
    refreshCommunityConsentUI();
  });
  $('community-consent-allow').addEventListener('click', () => saveCommunityConsent(true));
  $('community-consent-decline').addEventListener('click', () => saveCommunityConsent(false));
  $('language-enter').addEventListener('click', () => {
    if (communityConsent !== 'accepted' && communityConsent !== 'declined') return;
    setLanguage(languageSelect.value);
    refreshCommunityConsentUI();
    const previousProfile = readChessProfile();
    const profile = {
      platform: profilePlatform.value,
      username: profileUsername.value.trim().slice(0, 40),
    };
    const profileChanged = !previousProfile ||
      previousProfile.platform !== profile.platform ||
      previousProfile.username !== profile.username;
    try { localStorage.setItem(profileStorageKey, JSON.stringify(profile)); } catch { /* Profile is optional. */ }
    const engineChoice = document.querySelector('input[name="welcome-engine-mode"]:checked')?.value || readEngineChoice();
    saveEngineChoice(engineChoice);
    if ($('engine-mode') && ['lite', 'full', 'economy'].includes(engineChoice)) $('engine-mode').value = engineChoice;
    $('language-gate').hidden = true;
    $('app-content').hidden = false;
    if (profileChanged && ['chesscom', 'lichess'].includes(profile.platform)) {
      setSource(profile.platform);
      $('game-input').value = profile.username;
    } else if (profileChanged && ['chesscom', 'lichess'].includes(previousProfile?.platform) &&
      source === previousProfile.platform) {
      setSource('pgn');
    }
    render();
  });
  $('language-open').addEventListener('click', () => {
    languageSelect.value = getLanguage();
    applyProfile(readChessProfile());
    applyEngineChoice();
    refreshCommunityConsentUI();
    $('language-gate').hidden = false;
    $('app-content').hidden = true;
  });
  const profileReady = Boolean(savedProfile);
  const showGate = !languageState.saved || !profileReady || !hasSavedEngineChoice() ||
    (communityConsent !== 'accepted' && communityConsent !== 'declined');
  $('language-gate').hidden = !showGate;
  $('app-content').hidden = showGate;
}
configureLanguageGate();
const element = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
};

const EXAMPLE = `[Event "Partida de exemplo"]
[White "Brancas"]
[Black "Pretas"]
[Result "1-0"]

1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0`;
const FIGURES = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
const NAMES = { p: 'Peão', n: 'Cavalo', b: 'Bispo', r: 'Torre', q: 'Dama', k: 'Rei' };
const CLASSIFICATIONS = {
  brilliant: ['!!', 'Brilhante'],
  excellent: ['✓', 'Excelente'],
  theory: ['▤', 'Teoria'],
  best: ['★', 'Melhor'],
  great: ['!', 'Ótimo'],
  good: ['○', 'Bom'],
  inaccuracy: ['?!', 'Imprecisão'],
  mistake: ['?', 'Erro'],
  'chance-lost': ['X', 'Oportunidade perdida'],
  blunder: ['!!', 'Erro grave'],
};
const BOOK = new Set(['e2e4', 'd2d4', 'c2c4', 'g1f3']);
const BOOK_REPLY = {
  e2e4: ['e7e5', 'c7c5', 'e7e6', 'c7c6', 'd7d6', 'd7d5', 'g8f6', 'g7g6', 'b8c6'],
  d2d4: ['d7d5', 'g8f6', 'e7e6', 'f7f5', 'c7c5', 'd7d6'],
  c2c4: ['e7e5', 'g8f6', 'c7c5', 'e7e6', 'c7c6', 'g7g6'],
  g1f3: ['d7d5', 'g8f6', 'c7c5', 'g7g6', 'e7e6', 'b7b6'],
};
const PREFS = ['review-depth', 'line-depth', 'multi-pv', 'show-arrow', 'show-coordinates', 'engine-mode', 'piece-set', 'sound-enabled', 'sound-volume', 'animation-speed', 'mate-enabled', 'community-data'];
const TABS = ['import', 'report', 'lines', 'puzzles'];
const lichessOpeningTokenKey = 'move-by-move/lichess-opening-explorer-token/v1';
const lichessOAuthSessionKey = 'move-by-move/lichess-oauth-session/v1';
let lichessOAuthFeedback = null;

let reviewSide = 'all';
let playerSide = null;
let demo;
let studyId;
let studyAnalysis;
let studyTimer;
let archiveRun = 0;
let cloudBusy = false;
let generatedSyncCode;

let Chess;
let root;
let cursor;
let gameHeaders = {};
let originalPath, originalPgn, resumeReview = false;
let soundTimer, lastMate;
const preferred = new WeakMap();
let turnCounter = 0;
let selected;
let flipped = false;
let tab = 'import';
let reviewMode = 'summary';
let source = 'pgn';
let engineOn = true;
let live;
let review;
let analysisTimer;
let runningTimer;
let toastTimer;
let remoteRequest;
let pendingPromotion;
let sharedEngine;
let engineProfile;
let activePuzzle;
let mateTimer;
let fullscreenFallback = false;
const puzzleProgress = new Map();
const positions = new Map();
const syzygyUiState = new Map();
let syzygyCooldownTimer = null;
let boardMarks = [];
let activeBoardMark = null;
let activePieceDrag = null;
let suppressBoardClick = false;

const setting = id => $(id).type === 'checkbox' ? $(id).checked : ['engine-mode', 'piece-set', 'animation-speed'].includes(id) ? $(id).value : Number($(id).value);
const playSound = name => {
  if (!setting('sound-enabled')) return;
  unlockSound(true);
  boardSound(name, true, setting('sound-volume'));
};
const readLocal = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const writeLocal = (key, data) => localStorage.setItem(key, JSON.stringify(data));
const reportError = message => {
  $('import-error').textContent = message ?? '';
  $('import-error').hidden = !message;
};
const toast = message => {
  clearTimeout(toastTimer);
  $('toast').textContent = message;
  $('toast').hidden = false;
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2600);
};
const uci = move => move.from + move.to + (move.promotion || '');
const moveFromUci = string => ({ from: string.slice(0, 2), to: string.slice(2, 4), promotion: string[4] });
const material = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

async function loadChess() {
  try {
    const module = await import('./vendor/chess.js');
    if (module.Chess) return module.Chess;
  } catch {
    throw new Error('Não foi possível carregar as regras locais do xadrez. Recompile o aplicativo e tente novamente.');
  }
  throw new Error('A versão local de chess.js não exportou a classe Chess.');
}

function createPosition(chess, parent = null, move = null) {
  const result = chess.isCheckmate()
    ? { type: 'mate', value: 0, white: chess.turn() === 'b' ? 1 : -1, depth: 0, pv: [] }
    : chess.isDraw() ? { type: 'cp', value: 0, white: 0, depth: 0, pv: [] } : null;
  return {
    id: turnCounter++, fen: chess.fen(), parent, move, terminal: result,
    children: [], lines: result ? [result] : [], evaluation: result, classification: null,
    depth: 0, best: null, accuracy: null,
  };
}

function pathTo(node) {
  const moves = [];
  for (let item = node; item?.parent; item = item.parent) moves.unshift(item);
  return moves;
}

function mainPath() {
  if (originalPath) return originalPath;
  const nodes = [root];
  while (nodes.at(-1).children[0]) nodes.push(nodes.at(-1).children[0]);
  return nodes;
}

function linePath(node) {
  const path = [root, ...pathTo(node)];
  while (path.at(-1).children.length) path.push(preferred.get(path.at(-1)) || path.at(-1).children[0]);
  return path;
}

function boardAt(node) {
  const board = new Chess(root.fen);
  for (const item of pathTo(node)) board.move(moveFromUci(uci(item.move)));
  return board;
}

function addChild(parent, board, move) {
  const exploring = Boolean(originalPath) || tab === 'report' || parent.userEdited;
  if (exploring && !originalPath) originalPath = mainPath();
  const existing = parent.children.find(child => uci(child.move) === uci(move) && (!exploring || child.userEdited));
  if (existing) return existing;
  if (!exploring && (studyId || studyAnalysis) && mainPath().at(-1) === parent) {
    flushStudy();
    studyId = undefined;
    studyAnalysis = undefined;
  }
  const node = createPosition(board, parent, move);
  node.userEdited = exploring;
  parent.children.push(node);
  positions.set(node.id, node);
  return node;
}

function setGame({ pgn, fen, ply, side, account } = {}, shouldReview = false) {
  const loader = new Chess();
  let moves = [];
  let first;
  if (pgn !== undefined) {
    if (!pgn.trim()) throw new Error('Cole o PGN de uma partida para continuar.');
    loader.loadPgn(pgn.trim());
    moves = loader.history({ verbose: true });
    first = moves[0]?.before ?? loader.fen();
    if (!moves.length && !loader.getHeaders().FEN) throw new Error('O PGN precisa conter lances ou uma posição inicial.');
  } else {
    if (fen !== undefined && !fen.trim()) throw new Error('Cole um FEN para continuar.');
    if (fen !== undefined) loader.load(fen.trim());
    first = loader.fen();
  }
  const position = new Chess(first);
  const mover = position.turn();
  const other = mover === 'w' ? 'b' : 'w';
  const [otherKing] = position.findPiece({type:'k',color:other});
  if (position.isAttacked(otherKing,mover)) {
    throw new Error('Posição inválida. O lado que acabou de jogar está em xeque.');
  }
  let nextRoot = createPosition(position);
  const initialClock = pgn !== undefined ? initialGameClock(first, loader.getHeaders().TimeControl) : null;
  nextRoot.clocks = { w: initialClock, b: initialClock };
  const newPositions = [nextRoot];
  const moveTiming = pgn !== undefined
    ? moveElapsedTimeDetails(moves, loader.getComments(), loader.getHeaders().TimeControl)
    : [];
  for (const [moveIndex, incoming] of moves.entries()) {
    const move = position.move(moveFromUci(uci(incoming)));
    const parent = newPositions.at(-1);
    const child = createPosition(position, parent, move);
    const timing = moveTiming[moveIndex];
    child.clocks = { ...parent.clocks, [move.color]: timing?.clockAfter ?? null };
    if (timing?.seconds != null) child.elapsedSeconds = timing.seconds;
    if (timing?.clockBefore != null) child.clockBefore = timing.clockBefore;
    parent.children.push(child);
    newPositions.push(child);
  }
  flushStudy();
  stopDemo();
  studyId = undefined;
  studyAnalysis = undefined;
  stopReview();
  stopLive();
  stopPlayback();
  clearTimeout(soundTimer);
  hideMate();
  activePuzzle = null;
  puzzleProgress.clear();
  positions.clear();
  boardMarks = [];
  activeBoardMark = null;
  for (const child of newPositions) positions.set(child.id, child);
  root = nextRoot;
  reviewMode = "summary";
  originalPgn = pgn;
  originalPath = pgn !== undefined ? newPositions : null;
  resumeReview = false;
  resetSprites();
  lastMate = null;
  cursor = newPositions[Math.min(Math.max(Number(ply) || 0, 0), newPositions.length - 1)];
  if (shouldReview && cursor !== root) reviewMode = 'guided';
  gameHeaders = loader.getHeaders();
  const normalizeName = name => String(name ?? '').trim().toLowerCase();
  const username = normalizeName(account || readChessProfile()?.username);
  const matches = username && username !== '?' ? ['w', 'b'].filter(color =>
    normalizeName(gameHeaders[color === 'w' ? 'White' : 'Black']) === username) : [];
  playerSide = ['w', 'b'].includes(side) ? side : matches.length === 1 ? matches[0] : null;
  reviewSide = playerSide ?? 'all';
  flipped = playerSide === 'b';
  $('choose-player-side').hidden = !moves.length;
  selected = null;
  $('panel-sub').textContent = gameHeaders.Event && gameHeaders.Event !== '?' ? gameHeaders.Event : moves.length ? displayName('w') + ' × ' + displayName('b') : fen ? 'Posição importada' : 'Posição inicial';
  $('chart-end').textContent = 'Fim';
  $('engine-status').textContent = 'Motor aguardando análise';
  $('report-status').textContent = 'Carregue ou jogue uma partida.';
  $('review-btn').textContent = 'Revisar';
  render();
  if (!shouldReview || !moves.length) announceMate();
  if (shouldReview && moves.length) {
    setTab('report');
    openSavedReview(Number.isFinite(Number(ply)) && ply !== undefined);
  } else if (shouldReview) {
    setTab('lines');
  }
}

function activeChallenge() {
  return tab === 'puzzles' ? activePuzzle : null;
}

function shownPosition() {
  const puzzle = activeChallenge();
  if (!puzzle) return demo?.frames[demo.index] ?? cursor;
  return puzzle.reviewPath?.[puzzle.reviewIndex] ?? puzzle.result ?? puzzle.node.parent;
}

function pieceGraphic(piece, square, playable) {
  const file = piece.color + piece.type.toUpperCase() + '.svg';
  const image = element('img', undefined, 'piece piece-art ' + (piece.color === 'b' ? 'black' : 'white'));
  const fallback = element('span', FIGURES[piece.type], 'piece fallback ' + piece.color);
  image.alt = '';
  image.setAttribute('aria-hidden', 'true');
  fallback.setAttribute('aria-hidden', 'true');
  fallback.hidden = true;
  image.onerror = () => {
    image.hidden = true;
    fallback.hidden = false;
  };
  const set = setting('piece-set');
  const directory = set === 'chessnut' ? 'pieces/' : 'pieces/' + set + '/';
  image.src = '/' + directory + file;
  for (const view of [image, fallback]) view.draggable = false;
  return [image, fallback];
}

function showLegalTargets(square) {
  const board = new Chess(shownPosition().fen);
  const legal = new Set(board.moves({ square, verbose: true }).map(move => move.to));
  for (const cell of $('board').querySelectorAll('[data-square]')) {
    const name = cell.dataset.square;
    cell.classList.toggle('selected', name === square);
    cell.classList.toggle('legal', legal.has(name));
    cell.classList.toggle('occupied', Boolean(board.get(name)));
  }
}

function renderPieces() {
  const puzzle = activeChallenge();
  const position = shownPosition();
  const board = new Chess(position.fen);
  const legal = new Set(selected ? board.moves({ square: selected, verbose: true }).map(move => move.to) : []);
  const hintSquare = puzzle?.hint && puzzle.status === 'active' &&
    puzzle.reviewIndex === puzzle.decisionIndex
    ? puzzleHintSquare(Chess, position.fen, puzzle.node.coach)
    : null;
  const orientBlack = puzzle ? puzzle.node.move.color === 'b' : flipped;
  const files = orientBlack ? 'hgfedcba' : 'abcdefgh';
  const ranks = orientBlack ? '12345678' : '87654321';
  const focused = document.activeElement?.dataset.square;
  const fragment = document.createDocumentFragment();
  for (const [row, rank] of [...ranks].entries()) {
    for (const [column, file] of [...files].entries()) {
      const square = file + rank;
      const piece = board.get(square);
      const button = element('button', undefined, 'square');
      button.dataset.square = square;
      button.type = 'button';
      button.classList.toggle('dark', (row + column) % 2 === 1);
      button.classList.toggle('occupied', Boolean(piece));
      button.classList.toggle('last', position.move?.from === square || position.move?.to === square);
      button.classList.toggle('selected', square === selected);
      button.classList.toggle('legal', legal.has(square));
      button.classList.toggle('check', piece?.type === 'k' && piece.color === board.turn() && board.isCheck());
      button.classList.toggle('puzzle-wrong', puzzle?.wrongSquare === square && puzzle.status === 'active');
      button.classList.toggle('puzzle-right', puzzle?.result?.move.to === square);
      button.classList.toggle('puzzle-hint-piece', square === hintSquare);
      const rating = !puzzle && piece && position.move?.to === square && CLASSIFICATIONS[position.classification] ? CLASSIFICATIONS[position.classification][1] : null;
      const ariaName = piece ? square + ', ' + NAMES[piece.type] + (piece.color === 'w' ? ' das brancas' : ' das pretas') : square;
      button.setAttribute('aria-label', ariaName +
        (hintSquare === square ? ' · Peça indicada pela dica' : '') +
        (rating ? ' · ' + rating : ''));
      if (hintSquare === square) button.title = 'Peça indicada pela dica';
      else if (rating) button.title = rating;
      button.tabIndex = square === (focused || selected || files[0] + ranks[0]) ? 0 : -1;
      if (piece) {
        button.append(...pieceGraphic(piece, square, piece.color === board.turn() && !position.terminal && !demo && (!puzzle || puzzle.status === 'active')));
        if (rating) {
          const mark = badge(position.classification);
          mark.classList.add('board-badge');
          mark.setAttribute('aria-hidden', 'true');
          button.append(mark);
        }
      }
      if (setting('show-coordinates')) {
        if (column === 0) button.append(element('span', rank, 'coord rank'));
        if (row === 7) button.append(element('span', file, 'coord file'));
      }
      fragment.append(button);
    }
  }
  $('board').replaceChildren(fragment);
  syncSprites(position, board, orientBlack, setting('piece-set'), moveAnimationDuration(), setting('animation-speed'));
  const sprites = $('piece-layer').querySelectorAll('.sprite');
  for (const sprite of sprites) {
    sprite.classList.toggle('puzzle-hint-sprite', Boolean(hintSquare && sprite.dataset.square === hintSquare));
  }
  if (focused) $('board').querySelector('[data-square="' + focused + '"]')?.focus({ preventScroll: true });
}

function displayName(color) {
  const name = gameHeaders[color === 'w' ? 'White' : 'Black'];
  return name && name !== '?' ? name : color === 'w' ? 'Brancas' : 'Pretas';
}

function renderPlayers() {
  $('choose-player-side').querySelectorAll('button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.value === playerSide));
  });
  $('player-side-label').textContent = playerSide ? 'Seu lado' : 'Qual lado é o seu?';
  const puzzle = activeChallenge();
  const position = shownPosition();
  const orientBlack = puzzle ? puzzle.node.move.color === 'b' : flipped;
  for (const [id, color] of [['top-player', orientBlack ? 'w' : 'b'], ['bottom-player', orientBlack ? 'b' : 'w']]) {
    const score = gameHeaders[color === 'w' ? 'WhiteElo' : 'BlackElo'];
    const pieces = new Chess(position.fen);
    const avatar = element('span', undefined, 'player-icon ' + (color === 'w' ? 'white' : 'black'));
    avatar.append(icon('player'));
    $(id).replaceChildren(
      avatar,
      element('span', displayName(color), 'player-name'),
    );
    if (score && score !== '?') $(id).append(element('span', score, 'player-elo'));
    const clock = position.clocks?.[color];
    if (Number.isFinite(clock)) {
      const whole = Math.floor(clock);
      const time = Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
      const badge = element('span', time, 'player-elo player-clock');
      badge.title = translate('Tempo restante');
      $(id).append(badge);
    }
    if (pieces.turn() === color) {
      const text = pieces.isCheckmate() ? 'Xeque-mate' : position.terminal ? 'Empate' : pieces.isCheck() ? 'Em xeque' : 'Vez de jogar';
      $(id).append(element('span', text, 'side-turn'));
    }
  }
}

function evaluationLabel(evaluation) {
  if (!evaluation) return '—';
  const bound = evaluation.bound === 'lowerbound' ? '≥' : evaluation.bound === 'upperbound' ? '≤' : '';
  if (evaluation.type === 'mate') return bound + (evaluation.white < 0 ? '−' : '+') + 'M' + Math.abs(evaluation.value);
  const value = evaluation.white / 100;
  return bound + (value > 0 ? '+' : '') + value.toFixed(2).replace('.', ',').replace('-', '−');
}


function canvasContext(canvas) {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return null;
  const scale = window.devicePixelRatio || 1;
  const dimensions = [Math.round(width * scale), Math.round(height * scale)];
  if (canvas.width !== dimensions[0]) canvas.width = dimensions[0];
  if (canvas.height !== dimensions[1]) canvas.height = dimensions[1];
  const context = canvas.getContext('2d');
  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.clearRect(0, 0, width, height);
  return { context, width, height };
}

function boardPoint(square, width, height) {
  const blackAtBottom = activeChallenge() ? activeChallenge().node.move.color === 'b' : flipped;
  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]) - 1;
  const column = blackAtBottom ? 7 - file : file;
  const row = blackAtBottom ? rank : 7 - rank;
  return [(column + .5) * width / 8, (row + .5) * height / 8];
}

function drawBoardArrow(context, from, to, color, width, height, preview = false) {
  if (!from || !to || from === to) return;
  const cell = Math.min(width, height) / 8;
  const [x1, y1] = boardPoint(from, width, height);
  const [x2, y2] = boardPoint(to, width, height);
  const fileDelta = to.charCodeAt(0) - from.charCodeAt(0);
  const rankDelta = Number(to[1]) - Number(from[1]);
  const knightMove = (Math.abs(fileDelta) === 1 && Math.abs(rankDelta) === 2) ||
    (Math.abs(fileDelta) === 2 && Math.abs(rankDelta) === 1);
  const elbow = knightMove ? (Math.abs(fileDelta) === 1 ? [x1, y2] : [x2, y1]) : null;
  const finalDx = elbow ? x2 - elbow[0] : x2 - x1;
  const finalDy = elbow ? y2 - elbow[1] : y2 - y1;
  const length = Math.hypot(finalDx, finalDy) || 1;
  const dirX = finalDx / length, dirY = finalDy / length;
  const head = cell * .34, half = cell * .19;
  const tipX = x2 - dirX * cell * .1, tipY = y2 - dirY * cell * .1;
  const baseX = tipX - dirX * head, baseY = tipY - dirY * head;
  context.save();
  context.globalAlpha = preview ? .7 : .86;
  context.strokeStyle = color;
  context.fillStyle = color;
  context.lineWidth = cell * .13;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.beginPath();
  context.moveTo(x1, y1);
  if (elbow) context.lineTo(elbow[0], elbow[1]);
  context.lineTo(baseX, baseY);
  context.stroke();
  context.beginPath();
  context.moveTo(tipX, tipY);
  context.lineTo(baseX - dirY * half, baseY + dirX * half);
  context.lineTo(baseX + dirY * half, baseY - dirX * half);
  context.closePath();
  context.fill();
  context.restore();
}
function drawBoardCircle(context, square, color, width, height, preview = false) {
  if (!square) return;
  const cell = Math.min(width, height) / 8;
  const [x, y] = boardPoint(square, width, height);
  context.save();
  context.globalAlpha = preview ? .22 : .27;
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, cell * .34, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = preview ? .72 : .92;
  context.strokeStyle = color;
  context.lineWidth = Math.max(3, cell * .075);
  context.beginPath();
  context.arc(x, y, cell * .34, 0, Math.PI * 2);
  context.stroke();
  context.restore();
}

function renderBoardMarks(context, width, height) {
  for (const mark of boardMarks) {
    if (mark.type === 'circle') drawBoardCircle(context, mark.from, mark.color, width, height);
    else drawBoardArrow(context, mark.from, mark.to, mark.color, width, height);
  }
  if (activeBoardMark) {
    if (activeBoardMark.to && activeBoardMark.to !== activeBoardMark.from) {
      drawBoardArrow(context, activeBoardMark.from, activeBoardMark.to, activeBoardMark.color, width, height, true);
    } else {
      drawBoardCircle(context, activeBoardMark.from, activeBoardMark.color, width, height, true);
    }
  }
}

function renderBestArrow(context, best, width, height) {
  if (!best || !setting('show-arrow') || selected || activeChallenge()) return;
  const [x1, y1] = boardPoint(best.slice(0, 2), width, height);
  const [x2, y2] = boardPoint(best.slice(2, 4), width, height);
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const distance = Math.hypot(x2 - x1, y2 - y1);
  const size = width / 8;
  context.save();
  context.translate(x1, y1);
  context.rotate(angle);
  context.fillStyle = '#e8a647db';
  context.strokeStyle = '#57471c99';
  context.lineWidth = Math.max(1, size * .018);
  context.lineJoin = 'round';
  const neck = distance - size * .35;
  context.beginPath();
  context.moveTo(size * .18, -size * .077);
  context.lineTo(neck, -size * .077);
  context.lineTo(neck, -size * .205);
  context.lineTo(distance - size * .025, 0);
  context.lineTo(neck, size * .205);
  context.lineTo(neck, size * .077);
  context.lineTo(size * .18, size * .077);
  context.closePath();
  context.fill();
  context.stroke();
  context.restore();
}

function renderScore() {
  $('evalbar').classList.toggle('puzzle-hidden', Boolean(activeChallenge()));
  if (!activeChallenge()) {
    const evaluation = shownPosition().evaluation;
    const percent = winPercent(evaluation);
    $('eval-value').textContent = evaluationLabel(evaluation);
    $('eval-value').title = evaluationLabel(evaluation);
    $('eval-white').style.height = Math.max(3, Math.min(97, percent)) + '%';
    $('evalbar').classList.toggle('low-white', percent < 12);
    $('evalbar').classList.toggle('flipped', flipped);
    $('evalbar').setAttribute('aria-valuenow', percent.toFixed(0));
    $('evalbar').setAttribute('aria-valuetext', evaluation ? evaluationLabel(evaluation) : 'Sem avaliação');
    $('chart-value').textContent = evaluationLabel(evaluation);
  }
  const surface = canvasContext($('arrows'));
  if (!surface) return;
  const { context, width, height } = surface;
  if (!demo) renderBestArrow(context, cursor.lines[0]?.pv[0], width, height);
  renderBoardMarks(context, width, height);
}
function selectSquare(square) {
  if (demo) { stopDemo(); render(); return; }
  const puzzle = activeChallenge();
  const position = shownPosition();
  if (position.terminal || (tab === 'puzzles' && (puzzle?.status !== 'active' || puzzle.reviewIndex !== puzzle.decisionIndex))) return;
  const board = new Chess(position.fen);
  const piece = board.get(square);
  if (selected && selected !== square && tryMove(selected, square)) return;
  if (puzzle) puzzle.wrongSquare = null;
  selected = selected !== square && piece?.color === board.turn() ? square : null;
  renderPieces();
  renderScore();
}

function tryMove(from, to) {
  if (demo) return false;
  const puzzle = activeChallenge();
  const position = shownPosition();
  if (position.terminal || (tab === 'puzzles' && (puzzle?.status !== 'active' || puzzle.reviewIndex !== puzzle.decisionIndex)) || !/^[a-h][1-8]$/.test(from)) return false;
  const board = boardAt(position);
  const available = board.moves({ square: from, verbose: true }).filter(move => move.to === to);
  if (!available.length) return false;
  if (available[0].promotion) {
    pendingPromotion = { from, to, node: position, puzzle };
    $('promotions').replaceChildren(...available.map(move => {
      const button = element('button', undefined, 'secondary');
      button.append(...pieceGraphic({ type: move.promotion, color: move.color }));
      button.title = NAMES[move.promotion];
      button.setAttribute('aria-label', NAMES[move.promotion]);
      button.onclick = () => {
        const pending = pendingPromotion;
        $('promotion').close();
        if (pending?.node === shownPosition() && pending.puzzle === activeChallenge()) commitMoves([pending.from + pending.to + move.promotion]);
      };
      return button;
    }));
    if (!$('promotion').open) $('promotion').showModal();
    return true;
  }
  commitMoves([from + to]);
  return true;
}

function commitMoves(moves) {
  if (tab === 'puzzles') { submitPuzzleMove(moves[0]); return; }
  const board = boardAt(cursor);
  let parent = cursor;
  try {
    for (const u of moves) {
      const move = board.move(moveFromUci(u));
      parent = addChild(parent, board, move);
    }
  } catch { return; }
  if (review && parent.userEdited) { resumeReview = true; stopReview(false); }
  if (tab === 'import') setTab('lines');
  goTo(parent);
}

const badgeViewBoxes = {
  brilliant: '0.25 -1.5 24 24',
  excellent: '0.25 -0.25 24 24',
  theory: '0 -0.346 24 24',
  best: '0 -0.65 24 24',
  great: '0 -0.45 24 24',
  good: '0 -0.05 24 24',
  inaccuracy: '-0.5 0 24 24',
  mistake: '0 -0.45 24 24',
  blunder: '0 -0.5 24 24',
};

function badge(key) {
  const value = CLASSIFICATIONS[key];
  if (!value) return null;
  const node = element('span', undefined, 'badge class-' + key);
  const glyph = icon(key);
  if (badgeViewBoxes[key]) glyph.setAttribute('viewBox', badgeViewBoxes[key]);
  node.append(glyph);
  node.title = value[1];
  node.setAttribute('aria-label', value[1]);
  return node;
}

function moveButton(node) {
  const button = element('button');
  button.dataset.ply = node.id;
  if (CLASSIFICATIONS[node.classification]) {
    const marker = badge(node.classification);
    marker.classList.add('move-classification');
    button.append(marker);
  }
  button.append(document.createTextNode(node.move.san));
  const elapsed = formatElapsedTime(node.elapsedSeconds);
  if (elapsed) {
    const time = element('small', elapsed, 'move-elapsed');
    time.title = 'Time spent: ' + elapsed;
    button.append(time);
  }
  if (node === cursor) button.setAttribute('aria-current', 'step');
  return button;
}

function renderHistory() {
  const main = mainPath();
  const active = linePath(cursor);
  const fragments = [];
  const list = $('move-list');
  const scroll = list.scrollTop;
  const focusedPly = list.contains(document.activeElement) ? document.activeElement.dataset.ply : null;
  $('ply-count').textContent = (main.length - 1) + (main.length === 2 ? ' lance' : ' lances');
  if (main.length === 1 && !cursor.userEdited && !root.children.length) {
    list.replaceChildren(element('p', 'Jogue no tabuleiro ou importe uma partida.', 'history-empty muted'));
  } else {
    const rows = [];
    for (const node of main.slice(1)) {
      const number = Number(node.parent.fen.split(' ')[5]);
      let row = rows.at(-1);
      if (!row || row.number !== number) { row = { number }; rows.push(row); }
      row[node.move.color] = node;
    }
    for (const row of rows) {
      const line = element('div', undefined, 'move-row');
      line.append(element('span', row.number + '.'), row.w ? moveButton(row.w) : element('span', '…'), row.b ? moveButton(row.b) : element('span'));
      fragments.push(line);
    }
    const branch = active.filter(node => node !== root && !main.includes(node));
    const alternatives = cursor.parent?.children.length > 1 ? cursor.parent.children : cursor.children.length > 1 ? cursor.children : [];
    if (branch.length || alternatives.length) {
      const block = element('div', undefined, 'branch pv');
      block.append(element('p', 'Variações', 'muted'));
      const unique = Array.from(new Set([...alternatives, ...branch]));
      for (const node of unique) block.append(moveButton(node));
      fragments.push(block);
    }
    list.replaceChildren(...fragments);
    list.scrollTop = scroll;
    const current = list.querySelector('[aria-current="step"]');
    if (focusedPly) list.querySelector('[data-ply="' + focusedPly + '"]')?.focus({ preventScroll: true });
    if (current) {
      const item = current.getBoundingClientRect();
      const bounds = list.getBoundingClientRect();
      if (item.top < bounds.top) list.scrollTop += item.top - bounds.top;
      else if (item.bottom > bounds.bottom) list.scrollTop += item.bottom - bounds.bottom;
    }
  }
  $('first').disabled = $('prev').disabled = !cursor.parent;
  $('next').disabled = $('last').disabled = !cursor.children.length;
  $('play').disabled = !cursor.children.length && !runningTimer;
}

const CHART_INSET = 7;

function chartX(index, count, width) {
  return CHART_INSET + (width - 2 * CHART_INSET) * index / Math.max(1, count - 1);
}

function renderChart() {
  const surface = canvasContext($('chart'));
  if (!surface) return;
  const { context, width, height } = surface;
  const nodes = mainPath();
  const y = evaluation => CHART_INSET + (height - 2 * CHART_INSET) * (1 - winPercent(evaluation) / 100);
  const segments = [];
  let segment = [];
  for (const [index, node] of nodes.entries()) {
    const evaluation = node.evaluation;
    if (evaluation && !hasBoundedScore(evaluation)) {
      segment.push({ node, x: chartX(index, nodes.length, width), y: y(evaluation) });
    } else if (segment.length) {
      segments.push(segment);
      segment = [];
    }
  }
  if (segment.length) segments.push(segment);
  const points = segments.flat();
  const fill = context.createLinearGradient(0, 0, 0, height);
  fill.addColorStop(0, '#83ceae66');
  fill.addColorStop(1, '#83ceae0a');

  for (const pointsInSegment of segments) {
    if (pointsInSegment.length < 2) continue;
    const first = pointsInSegment[0];
    const last = pointsInSegment.at(-1);
    context.beginPath();
    context.moveTo(first.x, height);
    for (const point of pointsInSegment) context.lineTo(point.x, point.y);
    context.lineTo(last.x, height);
    context.closePath();
    context.fillStyle = fill;
    context.fill();

    context.beginPath();
    context.moveTo(first.x, first.y);
    for (const point of pointsInSegment.slice(1)) context.lineTo(point.x, point.y);
    context.strokeStyle = '#bcebd3';
    context.lineWidth = 1.5;
    context.lineJoin = 'round';
    context.stroke();
  }

  context.beginPath();
  context.moveTo(0, height / 2);
  context.lineTo(width, height / 2);
  context.strokeStyle = 'rgba(126, 145, 136, .65)';
  context.lineWidth = 1;
  context.stroke();

  const current = chartSelectionFor(cursor, nodes);
  const selected = points.find(point => point.node === current);
  if (selected) {
    context.strokeStyle = current.chanceLost ? '#ff8b82' : '#c3e2a1';
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(selected.x, 0);
    context.lineTo(selected.x, height);
    context.stroke();
  }
  renderChartMarkers(points, current);
}

function renderChartMarkers(points, current) {
  const layer = $('chart-markers');
  const activeId = document.activeElement?.dataset.chartPly;
  const rendered = new Map(Array.from(layer.children, button => [Number(button.dataset.chartPly), button]));
  for (const { node, x, y } of chartMarkerPoints(points)) {
    let button = rendered.get(node.id);
    if (!button) {
      button = element('button', undefined, 'chart-marker');
      button.type = 'button';
      button.dataset.chartPly = node.id;
      const next = Array.from(layer.children).find(child => Number(child.dataset.chartPly) > node.id);
      layer.insertBefore(button, next ?? null);
    }
    if (button.dataset.category !== node.classification) {
      button.dataset.category = node.classification;
      button.replaceChildren(badge(node.classification));
    }
    const description = moveNumber(node) + ' ' + node.move.san + ' · ' + translate(CLASSIFICATIONS[node.classification][1]);
    button.title = description;
    button.setAttribute('aria-label', description);
    if (node === current) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
    button.style.left = x + 'px';
    button.style.top = y + 'px';
    rendered.delete(node.id);
  }
  for (const button of rendered.values()) button.remove();
  if (activeId && !layer.querySelector('[data-chart-ply="' + activeId + '"]')) $('chart').focus({ preventScroll: true });
}

function renderMoments(path) {
  const target = $('key-moments');
  const moments = reviewSide === 'all'
    ? path.slice(1).filter(node => node.coach && (node.terminal || ['blunder','mistake','brilliant','great','chance-lost'].includes(node.classification)))
    : reviewHighlights(path, reviewSide, winPercent);
  const top = reviewHighlights(path, reviewSide, winPercent, 3);
  const shown = top.length ? top : moments.slice(0, 3);
  const other = moments.filter(node => !shown.includes(node));
  $('more-moments').hidden = !other.length;
  if (!other.length) $('more-moments').open = false;
  $('other-moments').replaceChildren();
  const total = shown.length + other.length;
  $('moment-count').textContent = total + (total === 1 ? ' lance' : ' lances');
  if (!shown.length) {
    target.replaceChildren(element('p', 'Nenhum momento destacado na análise disponível.', 'muted moments-empty'));
    return;
  }
  const fragment = document.createDocumentFragment();
  const remainder = document.createDocumentFragment();
  for (const node of [...shown, ...other]) {
    const row = element('button', undefined, 'moment-row class-' + node.classification);
    row.type = 'button';
    row.append(badge(node.classification));
    const details = element('span', undefined, 'moment-copy');
    details.append(
      element('strong', moveNumber(node) + node.move.san),
      element('small', displayName(node.move.color) + ' · ' + CLASSIFICATIONS[node.classification][1])
    );
    if (node.classification !== 'blunder' && node.chanceLost?.reason) {
      const proposal = moveSan(Chess, node.parent.fen, node.coach?.best);
      details.append(element('small', [proposal, node.chanceLost.reason].filter(Boolean).join(' · '), 'moment-reason'));
    } else if (node.coach?.best) {
      const guide = node.momentCoach === node.coach ? node.momentGuide : inspectMove(Chess, node);
      node.momentCoach = node.coach; node.momentGuide = guide;
      details.append(element('small', guide.reason, 'moment-reason'));
    }
    row.append(details, icon('next'));
    row.title = 'Ir para ' + moveNumber(node) + node.move.san;
    row.onclick = () => selectReviewMove(node);
    (shown.includes(node) ? fragment : remainder).append(row);
  }
  target.replaceChildren(fragment);
  $('other-moments').replaceChildren(remainder);
}

function renderRatingEstimates(path) {
  const unavailable = {
    pending: 'A revisão ainda não terminou.',
    'bounded-score': 'Uma ou mais avaliações foram limitadas pelo Stockfish.',
    short: 'Poucas decisões úteis para estimar.',
    'outside-range': 'Perfil fora da amostra de referência.',
    'time-control': 'Ritmo da partida não identificado.',
    pool: 'Origem da partida não identificada no PGN.',
    rating: 'O PGN não informa um rating válido.',
    bullet: 'Estimativa indisponível no bullet.',
    classical: 'Estimativa indisponível no clássico.',
  };
  const format = new Intl.NumberFormat(getLanguage());
  const detail = ['w', 'b'].map(side => {
    const white = side === 'w';
    const prefix = white ? 'white' : 'black';
    const actual = recordedRating(gameHeaders[white ? 'WhiteElo' : 'BlackElo']);
    const estimate = estimatePerformance(path, side, gameHeaders);
    $(prefix + '-pgn-rating').textContent = actual === null ? '—' : format.format(actual);
    $(prefix + '-game-rating').textContent = estimate.available ? format.format(estimate.rating) : '—';

    const card = element('div', undefined, 'rating-estimate');
    card.append(element('b', displayName(side), 'rating-player'));
    if (!estimate.available) {
      card.append(element('small', unavailable[estimate.reason] || unavailable['outside-range']));
      return card;
    }
    const pool = estimate.pool === 'chesscom' ? 'Chess.com' : 'Lichess';
    card.append(
      element('small', 'Faixa indicativa: ' + format.format(estimate.low) + '–' + format.format(estimate.high), 'rating-range'),
      element('small', 'Escala: ' + pool + ' · ' + (estimate.timeClass === 'blitz' ? 'Blitz' : 'Rapid')),
    );
    if (Number.isFinite(estimate.validation?.mae)) {
      card.append(element('small', 'Erro médio absoluto no teste histórico: ' + Math.round(estimate.validation.mae) + ' pontos'));
    }
    return card;
  });
  $('rating-estimates').replaceChildren(...detail);
}

function tacticalPosition(before,node){
 if(node.move?.captured||node.move?.promotion||node.move?.san?.includes('+'))return true;
 const best=before.lines?.[0],second=before.lines?.[1],gap=best&&second?Math.abs(best.value-second.value):0;
 if(!best?.pv?.length)return false;
 const board=new Chess(before.fen);
 for(const [index,command] of best.pv.slice(0,3).entries()){
  let move;try{move=board.move(moveFromUci(command))}catch{break}
  if(move.captured||move.promotion||move.san.includes('+'))return index===0||gap>=100;
 }
 return gap>=120;
}
function openingPresentation(name) {
  const [base, ...tail] = String(name || '').split(':');
  const variation = tail.join(':').trim();
  const baseIsDefense = /defense|defence/i.test(base);
  const variationIsDefense = /defense|defence/i.test(variation);
  if (baseIsDefense) {
    return {
      w: { label: 'Contra a ' + base.trim(), role: 'As brancas enfrentaram' },
      b: { label: variation ? base.trim() + ': ' + variation : base.trim(), role: 'Defesa das negras' },
    };
  }
  if (variationIsDefense) {
    return {
      w: { label: base.trim(), role: 'Abertura das brancas' },
      b: { label: variation, role: 'Defesa / variante das negras' },
    };
  }
  return {
    w: { label: base.trim(), role: 'Abertura das brancas' },
    b: { label: variation || 'Resposta a ' + base.trim(), role: variation ? 'Variação das negras' : 'Resposta das negras' },
  };
}

function savedLichessOpeningToken() {
  try {
    return validateLichessToken(localStorage.getItem(lichessOpeningTokenKey)) || null;
  } catch {
    return null;
  }
}

async function handleLichessOAuthCallback() {
  const callback = new URL(location.href);
  const code = callback.searchParams.get('code');
  const state = callback.searchParams.get('state');
  const error = callback.searchParams.get('error');
  if (!code && !error) return;

  const remaining = new URLSearchParams(callback.searchParams);
  for (const key of ['code', 'state', 'error', 'error_description']) remaining.delete(key);
  const cleanUrl = callback.pathname + (remaining.size ? '?' + remaining.toString() : '') + callback.hash;
  history.replaceState(history.state, '', cleanUrl);

  let saved;
  try {
    saved = JSON.parse(sessionStorage.getItem(lichessOAuthSessionKey) || 'null');
    sessionStorage.removeItem(lichessOAuthSessionKey);
  } catch {
    saved = null;
  }
  const expectedRedirect = location.origin + location.pathname;
  if (!saved || typeof saved.state !== 'string' || !state || saved.state !== state ||
      saved.redirectUri !== expectedRedirect || !Number.isFinite(saved.createdAt) ||
      Date.now() - saved.createdAt > 15 * 60 * 1000) {
    lichessOAuthFeedback = 'A autorização do Lichess expirou ou não pôde ser validada. Tente conectar novamente.';
    return;
  }
  if (error) {
    lichessOAuthFeedback = error === 'access_denied'
      ? 'A autorização do Lichess foi cancelada.'
      : 'O Lichess não autorizou a conexão. Tente novamente.';
    return;
  }
  if (!code || typeof saved.verifier !== 'string') {
    lichessOAuthFeedback = 'A resposta de autorização do Lichess estava incompleta.';
    return;
  }
  try {
    const result = await exchangeLichessOAuthCode({
      code,
      codeVerifier: saved.verifier,
      redirectUri: saved.redirectUri,
    });
    localStorage.setItem(lichessOpeningTokenKey, result.accessToken);
    lichessOAuthFeedback = 'Conta do Lichess conectada com segurança neste navegador.';
  } catch (error) {
    lichessOAuthFeedback = error.message || 'Não foi possível concluir a conexão com o Lichess.';
  }
}

function currentOpeningExplorerPosition() {
  const node = cursor || root;
  const moves = node ? pathTo(node).map(item => uci(item.move)) : [];
  let side = 'w';
  try { side = new Chess(node?.fen || root.fen).turn(); } catch { /* Keep the initial side. */ }
  return { fen: root?.fen || '', moves, side, node };
}

function appendOpeningExplorerStats(container) {
  const section = element('section', undefined, 'opening-external');
  section.append(
    element('h4', translate('Estatísticas externas')),
    element('p',
      translate('Compare partidas de mestres com jogos ranqueados do Lichess. A consulta usa a posição selecionada e só acontece quando você pede.'),
      'opening-external-intro'
    )
  );

  const auth = element('details', undefined, 'opening-explorer-auth');
  const authSummary = element('summary', translate('Conta do Lichess'));
  auth.append(authSummary);
  auth.append(element('p',
    translate('Conecte sua conta pelo Lichess. O FreeChessAnalysis não recebe sua senha e não solicita permissões para alterar sua conta.'),
    'opening-explorer-auth-note'
  ));

  const authActions = element('div', undefined, 'opening-explorer-auth-actions');
  const connectButton = element('button', translate('Conectar com Lichess'), 'mini');
  connectButton.type = 'button';
  connectButton.id = 'opening-explorer-connect';
  const disconnectButton = element('button', translate('Desconectar'), 'mini secondary');
  disconnectButton.type = 'button';
  disconnectButton.id = 'opening-explorer-disconnect';
  const hasToken = Boolean(savedLichessOpeningToken());
  auth.open = !hasToken;
  disconnectButton.hidden = !hasToken;
  authActions.append(connectButton, disconnectButton);
  auth.append(authActions);
  const authStatus = element('p', hasToken
    ? translate('Conta do Lichess conectada neste navegador.')
    : translate(lichessOAuthFeedback || 'Conecte sua conta para consultar as estatísticas externas.'), 'opening-explorer-auth-status');
  auth.append(authStatus);
  section.append(auth);



  const filterRow = element('div', undefined, 'opening-explorer-filters');
  const ratingLabel = element('label', translate('Faixa de rating do Lichess'));
  const ratingSelect = element('select');
  ratingSelect.id = 'opening-explorer-ratings';
  for (const option of [
    { value: '', label: 'Todas as faixas' },
    { value: '1600,1800,2000,2200,2500', label: '1600+' },
    { value: '2000,2200,2500', label: '2000+' },
    { value: '2200,2500', label: '2200+' },
  ]) {
    const item = element('option', translate(option.label));
    item.value = option.value;
    ratingSelect.append(item);
  }
  ratingLabel.append(ratingSelect);

  const speedLabel = element('label', translate('Ritmo das partidas'));
  const speedSelect = element('select');
  speedSelect.id = 'opening-explorer-speeds';
  for (const option of [
    { value: '', label: 'Todos os ritmos' },
    { value: 'blitz,rapid,classical', label: 'Blitz, Rapid e Clássico' },
    { value: 'rapid,classical', label: 'Rapid e Clássico' },
    { value: 'blitz', label: 'Blitz' },
    { value: 'rapid', label: 'Rapid' },
    { value: 'classical', label: 'Clássico' },
  ]) {
    const item = element('option', translate(option.label));
    item.value = option.value;
    speedSelect.append(item);
  }
  speedLabel.append(speedSelect);
  filterRow.append(ratingLabel, speedLabel);
  section.append(filterRow);

  const actions = element('div', undefined, 'opening-explorer-actions');
  const mastersButton = element('button', translate('Consultar partidas de mestres'), 'mini');
  mastersButton.type = 'button';
  mastersButton.id = 'opening-explorer-masters';
  const lichessButton = element('button', translate('Consultar partidas ranqueadas do Lichess'), 'mini');
  lichessButton.type = 'button';
  lichessButton.id = 'opening-explorer-lichess';
  const buttons = [mastersButton, lichessButton];
  if (!savedLichessOpeningToken()) buttons.forEach(button => { button.disabled = true; });
  actions.append(mastersButton, lichessButton);
  section.append(actions);

  const status = element('p', translate('Escolha uma base para consultar a posição atual.'), 'opening-explorer-status');
  status.setAttribute('role', 'status');
  const results = element('div', undefined, 'opening-explorer-results');
  section.append(status, results);

  connectButton.onclick = async () => {
    connectButton.disabled = true;
    authStatus.textContent = translate('Abrindo a autorização segura do Lichess…');
    try {
      const redirectUri = location.origin + location.pathname;
      const authorizationUrl = await createLichessOAuthAuthorizationUrl({ redirectUri });
      location.assign(authorizationUrl);
    } catch (error) {
      authStatus.textContent = translate(error.message || 'Não foi possível iniciar a autorização do Lichess.');
      connectButton.disabled = false;
    }
  };
  disconnectButton.onclick = async () => {
    const token = savedLichessOpeningToken();
    if (!token) return;
    disconnectButton.disabled = true;
    try {
      await revokeLichessOAuthToken({ token });
      lichessOAuthFeedback = 'Token do Lichess revogado e removido deste navegador.';
      authStatus.textContent = translate(lichessOAuthFeedback);
    } catch {
      lichessOAuthFeedback = 'Token removido deste navegador, mas não foi possível confirmar a revogação no Lichess.';
      authStatus.textContent = translate(lichessOAuthFeedback);
    } finally {
      try { localStorage.removeItem(lichessOpeningTokenKey); } catch { /* Storage is optional. */ }
      buttons.forEach(button => { button.disabled = true; });
      disconnectButton.hidden = true;
      disconnectButton.disabled = false;
    }
  };

  function renderStats(data, selectedPosition) {
    results.replaceChildren();
    const sourceLabel = data.source === 'masters' ? 'Base de mestres' : 'Partidas ranqueadas do Lichess';
    const heading = element('div', undefined, 'opening-explorer-result-heading');
    heading.append(element('strong', data.opening?.name || sourceLabel),
      element('span', data.opening?.eco ? 'ECO ' + data.opening.eco : sourceLabel));
    results.append(heading);
    const total = data.total.toLocaleString(getLanguage());
    results.append(element('p',
      total + ' ' + translate('partidas na amostra') +
      (data.cached ? ' · ' + translate('resultado em cache') : ''),
      'opening-explorer-meta'
    ));
    if (!data.total) {
      results.append(element('p', translate('Nenhuma partida encontrada para esta posição e estes filtros.'), 'muted'));
      return;
    }
    const score = element('div', undefined, 'opening-explorer-overall-score');
    score.append(
      element('span', translate('Brancas') + ': ' + data.whiteScorePercent.toFixed(1) + '%'),
      element('span', translate('Empates') + ': ' + data.draws.toLocaleString(getLanguage())),
      element('span', translate('Pretas') + ': ' + data.blackScorePercent.toFixed(1) + '%')
    );
    results.append(score);
    if (data.total < 50) {
      results.append(element('p', translate('Amostra pequena: os resultados podem variar bastante.'), 'history-sample-note'));
    }

    const movesHeading = element('strong', translate('Continuações mais frequentes'), 'opening-explorer-moves-heading');
    results.append(movesHeading);
    if (!data.moves.length) {
      results.append(element('p', translate('O Lichess não retornou continuações para esta posição.'), 'muted'));
      return;
    }
    const moveGrid = element('div', undefined, 'opening-explorer-api-moves');
    for (const move of data.moves) {
      const scoreForMover = selectedPosition.side === 'w' ? move.whiteScorePercent : move.blackScorePercent;
      const button = element('button', undefined, 'opening-explorer-api-move');
      button.type = 'button';
      const main = element('span', undefined, 'opening-explorer-api-move-main');
      main.append(element('strong', move.san), element('small', move.games.toLocaleString(getLanguage()) + ' ' + translate('partidas')));
      const stats = element('span', undefined, 'opening-explorer-api-move-stats');
      stats.append(element('b', Number.isFinite(scoreForMover) ? scoreForMover.toFixed(1) + '%' : '—'));
      stats.append(element('small', move.averageRating ? 'Elo ' + move.averageRating.toLocaleString(getLanguage()) : ''));
      button.append(main, stats);
      button.title = translate('Explorar esta jogada no tabuleiro');
      button.onclick = () => {
        if ((cursor || root) !== selectedPosition.node) {
          status.textContent = translate('A posição mudou. Faça uma nova consulta antes de aplicar esta continuação.');
          return;
        }
        commitMoves([move.uci]);
      };
      moveGrid.append(button);
    }
    results.append(moveGrid);
  }

  async function query(source, button) {
    const token = savedLichessOpeningToken();
    if (!token) {
      authStatus.textContent = translate('Conecte sua conta para consultar as estatísticas externas.');
      auth.open = true;
      return;
    }
    const position = currentOpeningExplorerPosition();
    if (!position.fen) {
      status.textContent = translate('Não há uma posição carregada para explorar.');
      return;
    }
    buttons.forEach(item => { item.disabled = true; });
    status.textContent = translate('Consultando o Lichess…');
    results.replaceChildren();
    try {
      const ratings = ratingSelect.value ? ratingSelect.value.split(',').map(Number) : [];
      const speeds = speedSelect.value ? speedSelect.value.split(',') : [];
      const data = await fetchOpeningExplorer({
        source,
        fen: position.fen,
        moves: position.moves,
        token,
        ratings,
        speeds,
      });
      renderStats(data, position);
      status.textContent = data.cached
        ? translate('Estatísticas carregadas do cache local.')
        : translate('Estatísticas atualizadas do Lichess.');
    } catch (error) {
      status.textContent = translate(error.message || 'Não foi possível consultar o Lichess.');
    } finally {
      const hasToken = Boolean(savedLichessOpeningToken());
      buttons.forEach(item => { item.disabled = !hasToken; });
    }
  }
  mastersButton.onclick = () => query('masters', mastersButton);
  lichessButton.onclick = () => query('lichess', lichessButton);
  return section;
}

function renderOpeningSummary(path) {
  const container = element('section', undefined, 'opening-summary');
  const standardStart = root?.fen === new Chess().fen();
  const moves = path.slice(1).map(node => uci(node.move));
  const bookMatch = standardStart ? identifyOpening(moves) : null;
  const headerName = String(gameHeaders.Opening || '').trim();
  const headerEco = String(gameHeaders.ECO || '').trim();
  const opening = headerName
    ? { name: headerName, eco: headerEco, source: 'PGN', matchedPlies: bookMatch?.matchedPlies || 0 }
    : bookMatch
      ? { ...bookMatch, source: 'catálogo local' }
      : null;

  const heading = element('div', undefined, 'opening-summary-heading');
  const title = element('div', undefined, 'opening-summary-title');
  title.append(element('span', 'ABERTURA', 'opening-kicker'));
  title.append(element('strong', opening?.name || 'Abertura não identificada', 'opening-name'));
  heading.append(title);
  if (opening?.eco) heading.append(element('span', 'ECO ' + opening.eco, 'opening-eco'));
  container.append(heading);

  if (!opening) {
    container.append(element('p', 'O PGN não informa o nome ou o código ECO, e a sequência ainda não corresponde a uma linha identificada no catálogo local.', 'opening-summary-note'));
    container.append(appendOpeningExplorerStats(container));
    return container;
  }

  const roles = openingPresentation(opening.name);
  const players = element('div', undefined, 'opening-player-grid');
  for (const side of ['w', 'b']) {
    const card = element('article', undefined, 'opening-player-card opening-player-' + (side === 'w' ? 'white' : 'black'));
    const label = element('span', side === 'w' ? 'BRANCAS' : 'NEGRAS', 'opening-player-side');
    const player = element('strong', displayName(side), 'opening-player-name');
    const role = element('span', roles[side].role, 'opening-player-role');
    const line = path.slice(1).filter(node => node.move.color === side).slice(0, 4)
      .map(node => moveNumber(node) + node.move.san).join(' · ');
    card.append(label, player, role, element('b', roles[side].label, 'opening-player-opening'));
    card.append(element('p', line || 'Nenhum lance registrado', 'opening-player-moves'));
    players.append(card);
  }
  container.append(players);
  const source = opening.source === 'PGN'
    ? 'Nome e código fornecidos no cabeçalho do PGN.'
    : opening.matchedPlies + ' meios-lances confirmados no catálogo local lichess-org/chess-openings.';
  container.append(element('p', source, 'opening-summary-note'));
  container.append(appendOpeningExplorerStats(container));
  return container;
}

function renderLearningInsights(path) {
  const isChessCom = sourcePool(gameHeaders) === 'chesscom';
  const ratingDifference = {};
  for (const side of ['w', 'b']) {
    const own = isChessCom
      ? recordedRating(gameHeaders[side === 'w' ? 'WhiteElo' : 'BlackElo'])
      : null;
    const opponent = isChessCom
      ? recordedRating(gameHeaders[side === 'w' ? 'BlackElo' : 'WhiteElo'])
      : null;
    ratingDifference[side] = own !== null && opponent !== null ? own - opponent : null;
  }
  const insights = summarizeReview(path, {
    phaseForPosition,
    expectedPointsLoss,
    ratingDifference,
    timeClass: gameTimeClass(gameHeaders),
  });
  const section = element('section', undefined, 'learning-insights');
  section.append(
    element('h4', translate('Foco de treino desta partida')),
    element('p', translate('Padrões calculados apenas com os lances avaliados desta partida.'), 'learning-insights-intro')
  );
  const grid = element('div', undefined, 'learning-insight-grid');
  for (const insight of insights) {
    const card = element('article', undefined, 'learning-insight-card');
    card.append(element('strong', displayName(insight.color), 'learning-insight-player'));
    card.append(element('small',
      insight.decisions + ' ' + translate('decisões avaliadas') + ' · ' +
      insight.errors + ' ' + translate('imprecisões ou erros'),
      'learning-insight-count'
    ));

    if (insight.status === 'short') {
      card.append(
        element('b', translate('Amostra curta'), 'learning-insight-label'),
        element('p', translate('Ainda não há decisões suficientes para detectar um padrão confiável.'), 'learning-insight-advice')
      );
    } else if (insight.focus) {
      const focusLabel = insight.focus.kind === 'phase'
        ? translate('Fase com mais erros nesta partida') + ': ' + translate(insight.focus.label)
        : insight.focus.kind === 'error-class'
          ? translate('Categoria de erro mais frequente') + ': ' + translate(insight.focus.label)
          : translate('Padrão recorrente') + ': ' + translate(insight.focus.label);
      card.append(
        element('b', focusLabel, 'learning-insight-label'),
        element('p', translate(insight.focus.advice), 'learning-insight-advice')
      );
    } else {
      card.append(
        element('b', translate('Padrão recorrente'), 'learning-insight-label'),
        element('p', translate('Não apareceu um padrão recorrente claro nesta partida.'), 'learning-insight-advice')
      );
    }

    if (insight.worstMove) {
      const link = element('button', undefined, 'text-button learning-insight-worst');
      link.type = 'button';
      link.title = translate('Ver lance');
      link.append(
        element('span', translate('Maior perda de pontos esperados')),
        element('strong', moveNumber(insight.worstMove) + insight.worstMove.move.san)
      );
      link.onclick = () => goTo(insight.worstMove);
      card.append(link);
    }
    grid.append(card);
  }
  section.append(grid);
  return section;
}

function renderPhaseReport(path) {
  const target=$('phase-insights');if(!target)return;
  const entries=path.slice(1).flatMap(node=>{
    if(!node.coach||!node.classification||node.forced)return[];
    const ply=(Number(node.parent.fen.split(' ')[5])-1)*2+(node.move.color==='w'?1:2);
    node.aspects??=aspectEvidence(node,phaseForPosition(node.parent.fen,ply),Chess);
    return[{node,tags:node.aspects}];
  });
  const areas=['Abertura','Táticas','Estratégia','Final','Princípios'];
  const sections=areas.map(label=>{
    const section=element('details',undefined,'aspect-row'),summary=element('summary'),notes=element('div',undefined,'aspect-notes');
    summary.append(element('strong',label));
    for(const side of ['w','b']){
      const group=entries.filter(item=>item.node.move.color===side&&item.tags.has(label));
      const grade=aspectGrade(group.map(item=>item.node)),column=element('span',undefined,'aspect-grade');
      column.title=displayName(side);
      if(grade)column.append(badge(grade.key),element('small',CLASSIFICATIONS[grade.key][1]));
      else column.append(element('small','Sem dados'));
      summary.append(column);
      const note=element('div',undefined,'aspect-note');note.append(element('b',displayName(side)));
      if(!grade)note.append(element('small','Sem situação relevante para avaliar'));
      else{
        const sample=grade.count<3?' · Amostra curta':'';
        note.append(element('small',grade.count+' lances · '+grade.errors+' imprecisões/erros · '+grade.misses+' oportunidades perdidas'+sample,'aspect-metrics'));
        const ordered=[...group].sort((a,b)=>aspectGrade([a.node]).score-aspectGrade([b.node]).score);
        const examples=ordered.length>1?[ordered[0],ordered[ordered.length-1]]:[ordered[0]];
        for(const item of Array.from(new Set(examples))){
          const key=item.node.classification,link=element('button',undefined,'text-button aspect-example');
          link.append(badge(key),document.createTextNode(moveNumber(item.node)+item.node.move.san));
          link.title=item.tags.get(label)||CLASSIFICATIONS[key][1];link.onclick=()=>goTo(item.node);note.append(link);
        }
      }
      notes.append(note);
    }
    section.append(summary,notes);return section;
  });
  const previous=[...target.querySelectorAll('details.aspect-row')].map(item=>item.open);
  sections.forEach((section,index)=>section.open=previous.length?Boolean(previous[index]):index<2);
  const headings=element('div',undefined,'aspect-columns');
  headings.append(element('span','Aspecto'),element('span',displayName('w')),element('span',displayName('b')));
  target.replaceChildren(renderOpeningSummary(path), renderLearningInsights(path), headings, ...sections);
  target.append(element('p','As notas avaliam os lances relevantes de cada fase; áreas sem amostra não recebem nota.','muted phase-opening'));
}

function liveProgressMap(position, cache, multiPV) {
  const key = cache + '/' + multiPV;
  if (position.liveProgressKey !== key || !(position.liveProgressByDepth instanceof Map)) {
    position.liveProgressKey = key;
    position.liveProgressByDepth = new Map();
    position.liveSearchHistory = [];
  }
  if (!Array.isArray(position.liveSearchHistory)) position.liveSearchHistory = [];
  return position.liveProgressByDepth;
}

function rememberLiveProgress(position, lines, cache, multiPV) {
  if (!Array.isArray(lines) || !lines.length) return [];
  const normalized = lines.map(line => normalizeLine(line, position));
  const depth = normalized[0]?.depth;
  if (!Number.isFinite(depth) || normalized.length !== multiPV) return normalized;
  const progress = liveProgressMap(position, cache, multiPV);
  progress.set(depth, normalized);
  const history = position.liveSearchHistory;
  const record = {
    depth,
    bestMove: normalized[0]?.pv?.[0] || null,
    secondMove: normalized[1]?.pv?.[0] || null,
    thirdMove: normalized[2]?.pv?.[0] || null,
  };
  const existing = history.findIndex(item => item.depth === depth);
  if (existing >= 0) history[existing] = record;
  else history.push(record);
  history.sort((a, b) => a.depth - b.depth);
  return normalized;
}

async function reviewExploration(node, engine, cache, depth, count, task, status, engineLabel) {
  const parent = node.parent;
  if (!parent) return;
  const parentProgress = liveProgressMap(parent, cache, count);
  const nodeProgress = liveProgressMap(node, cache, count);
  const positionSearch = position => compactSearchPosition([root, ...pathTo(position)]);
  node.liveMoveFeedback = {
    stage: 'reference', depth: 0, maxDepth: depth,
    classification: null, final: false,
  };
  node.classification = null;
  node.chanceLost = null;
  render();

  async function ensureReference(position, role) {
    const progress = liveProgressMap(position, cache, count);
    const cached = progress.get(depth);
    if (cached?.length === count) {
      return {
        best: position.liveSearchHistory.find(item => item.depth === depth)?.bestMove || cached[0].pv[0],
        lines: cached,
        searchHistory: position.liveSearchHistory,
      };
    }
    const reusable = liveLinesFor(position.reviewData, cache, depth, count);
    if (reusable) {
      const lines = rememberLiveProgress(position, reusable, cache, count);
      return {
        best: position.reviewData.result.best || lines[0].pv[0],
        lines,
        searchHistory: position.reviewData.searchHistory || position.liveSearchHistory,
      };
    }

    const search = positionSearch(position);
    const raw = await engine.search(search.fen, search.moves, depth, count, {
      signal: task.controller.signal,
      minPublishDepth: 1,
      update: lines => {
        if (live !== task || cursor !== node) return;
        const normalized = rememberLiveProgress(position, lines, cache, count);
        if (!normalized.length) return;
        if (role === 'reference') {
          node.liveMoveFeedback = {
            stage: 'reference', depth: normalized[0].depth, maxDepth: depth,
            classification: null, final: false,
          };
          status(engineLabel + ' · preparando posição anterior · profundidade ' +
            normalized[0].depth + '/' + depth);
          render();
        }
      },
    });
    if (live !== task) throw new DOMException('Cancelled', 'AbortError');
    if (!raw.lines.length) throw new Error('O motor não retornou uma avaliação.');
    const lines = rememberLiveProgress(position, raw.lines, cache, count);
    position.lines = lines;
    position.evaluation = lines[0];
    position.depth = lines[0]?.depth || 0;
    position.best = raw.best;
    position.liveKey = cache + '/' + depth + '/' + count;
    if (count === 3 && lines.length === 3) {
      position.reviewData = {
        cache, depth, multiPV:3,
        result: { best: raw.best, lines },
        searchHistory: position.liveSearchHistory,
      };
    }
    return { best: raw.best || lines[0].pv[0], lines, searchHistory: position.liveSearchHistory };
  }

  const before = await ensureReference(parent, 'reference');
  if (live !== task || cursor !== node) return;
  // Once a position has been evaluated as the current node, its depth-by-depth
  // results become the reference for the next move. Reuse them instead of
  // searching both sides of every move again.
  const cachedAfter = nodeProgress.get(depth) || liveLinesFor(node.reviewData, cache, depth, count);
  if (cachedAfter?.length === count) {
    const afterLines = rememberLiveProgress(node, cachedAfter, cache, count);
    node.lines = afterLines;
    node.evaluation = afterLines[0];
    node.depth = cachedAfter[0].depth;
    node.best = node.liveSearchHistory.find(item => item.depth === depth)?.bestMove || cachedAfter[0].pv[0];
    gradeMove(node, before.lines, before.best, pathTo(node).length, before.searchHistory);
    node.liveMoveFeedback = {
      stage: 'after', depth: node.depth, maxDepth: depth,
      classification: node.classification, final: node.depth >= depth,
    };
    render();
    return;
  }

  if (node.terminal) {
    node.lines = [node.terminal];
    node.evaluation = node.terminal;
    node.depth = depth;
    gradeMove(node, before.lines, before.best, pathTo(node).length, before.searchHistory);
    node.liveMoveFeedback = {
      stage: 'after', depth, maxDepth: depth,
      classification: node.classification, final: true,
    };
    render();
    status(engineLabel + ' · posição final');
    return;
  }

  const search = positionSearch(node);
  node.liveMoveFeedback = { stage: 'after', depth: 0, maxDepth: depth, classification: null, final: false };
  node.classification = null;
  node.chanceLost = null;
  render();
  const raw = await engine.search(search.fen, search.moves, depth, count, {
    signal: task.controller.signal,
    minPublishDepth: 1,
    update: lines => {
      if (live !== task || cursor !== node) return;
      const normalized = rememberLiveProgress(node, lines, cache, count);
      if (!normalized.length) return;
      node.lines = normalized;
      node.evaluation = normalized[0];
      node.depth = normalized[0].depth;
      node.best = normalized[0].pv?.[0] || null;
      const referenceAtDepth = parentProgress.get(node.depth);
      if (node.depth >= 7 && referenceAtDepth?.length === count) {
        gradeMove(
          node,
          referenceAtDepth,
          referenceAtDepth[0].pv?.[0] || before.best,
          pathTo(node).length,
          parent.liveSearchHistory,
        );
      } else {
        node.classification = null;
        node.chanceLost = null;
      }
      node.liveMoveFeedback = {
        stage: 'after',
        depth: node.depth,
        maxDepth: depth,
        classification: node.classification,
        final: node.depth >= depth,
      };
      status(engineLabel + ' · profundidade ' + node.depth + '/' + depth);
      render();
    },
  });
  if (live !== task || cursor !== node) return;
  if (!raw.lines.length) throw new Error('O motor não retornou uma avaliação.');
  const afterLines = rememberLiveProgress(node, raw.lines, cache, count);
  node.lines = afterLines;
  node.evaluation = afterLines[0];
  node.depth = afterLines[0]?.depth || 0;
  node.best = raw.best || afterLines[0]?.pv?.[0] || null;
  node.liveKey = cache + '/' + depth + '/' + count;
  if (count === 3 && afterLines.length === 3 && node.depth >= depth) {
    node.reviewData = {
      cache, depth, multiPV:3,
      result: { best: raw.best, lines: afterLines },
      searchHistory: node.liveSearchHistory,
    };
  }
  const finalReference = parentProgress.get(node.depth);
  if (node.depth >= 7 && finalReference?.length === count) {
    gradeMove(node, finalReference, finalReference[0].pv?.[0] || before.best,
      pathTo(node).length, parent.liveSearchHistory);
  }
  node.liveMoveFeedback = {
    stage: 'after', depth: node.depth, maxDepth: depth,
    classification: node.classification, final: node.depth >= depth,
  };
  status(engineLabel + ' · profundidade ' + node.depth + '/' + depth);
  render();
}

function gradeMove(node, choices, best, index, searchHistory = null) {
  const before = choices[0];
  node.forced = new Chess(node.parent.fen).moves().length <= 1;
  node.scoreBounded = !before || hasBoundedScore(before) || hasBoundedScore(node.evaluation);
  if (node.scoreBounded) {
    node.coach = null;
    node.accuracy = null;
    node.aspects = null;
    node.chanceLost = null;
    node.classification = null;
    return;
  }
  const searchComplexity = searchComplexityEvidence(searchHistory);
  node.coach = {before,after:node.evaluation,best,choices,searchHistory,searchComplexity};
  node.accuracy = moveAccuracyBetween(before,node.evaluation,node.move.color,gameTimeClass(gameHeaders));
  node.aspects = null;
  node.chanceLost = missedOpportunity(Chess,node.parent,node);
  node.classification = reviewClass(node,before,node.evaluation,best,choices,index);
}

function moveSan(ChessClass,fen,command){try{return new ChessClass(fen).move(moveFromUci(command)).san}catch{return command||''}}

function variationText(fen, pv) {
  if (!pv?.length) return '';
  const chess = new Chess(fen);
  const captions = [];
  for (const [index, command] of pv.slice(0, 10).entries()) {
    const side = chess.turn();
    const number = chess.fen().split(' ')[5];
    let move;
    try { move = chess.move(moveFromUci(command)); } catch { break; }
    captions.push((side === 'w' ? number + '. ' : index === 0 ? number + '… ' : '') + move.san);
  }
  return captions.join(' ');
}

function renderVariantEvaluation(node) {
  const target=$('variant-analysis');target.replaceChildren();target.hidden=!node?.userEdited;if(!node?.userEdited)return;
  const original=pathTo(node).reverse().find(item=>!item.userEdited)||root;
  const back=element('button','Voltar à partida','mini');back.onclick=()=>{goTo(original);if(original.children[0])preferred.set(original,original.children[0])};
  target.append(back,element('h4','Análise da variante exploratória'));
  if(!node.evaluation){target.append(element('p','Aguardando a avaliação do Stockfish para esta nova posição…','muted'));return}
  if (hasBoundedScore(node.evaluation)) {
    target.append(element('p', translate('O Stockfish retornou um limite de avaliação, não um valor exato. Este lance ficou sem classificação para evitar uma conclusão incorreta.'), 'muted'));
    target.append(element('strong', evaluationLabel(node.evaluation), 'variant-score'));
    return;
  }
  const percentage=winPercent(node.evaluation);
  const advantage=percentage>55?'Vantagem das brancas · '+Math.round(percentage)+'%':percentage<45?'Vantagem das pretas · '+Math.round(100-percentage)+'%':'Posição equilibrada · '+Math.round(Math.max(percentage,100-percentage))+'%';
  const summary=element('div',undefined,'variant-summary');
  summary.append(element('strong',evaluationLabel(node.evaluation),'variant-score'),element('span',advantage));
  target.append(summary,element('p','Stockfish 19 · profundidade '+(node.depth||'…'),'muted'));
  if(node.classification&&CLASSIFICATIONS[node.classification]){
    const quality=element('div',undefined,'variant-quality');quality.append(badge(node.classification),element('strong',CLASSIFICATIONS[node.classification][1]));target.append(quality);
  }
  if(node.coach){
    const bestUci=node.coach.best||node.coach.choices?.[0]?.pv?.[0],bestSan=bestUci?moveSan(Chess,node.parent.fen,bestUci):'—';
    const comparison=element('div',undefined,'variant-comparison');
    comparison.append(element('span','Sua jogada: '+node.move.san),element('span','Melhor alternativa: '+bestSan));
    const sign=node.move.color==='w'?1:-1,before=node.coach.before,after=node.coach.after;
    if(before&&after&&before.type!=='mate'&&after.type!=='mate'){
      const loss=Math.max(0,sign*(Number(before.white||0)-Number(after.white||0)));
      comparison.append(element('small','Variação da avaliação para quem jogou: '+(loss/100).toFixed(2)+' peões'));
    }
    target.append(comparison);
  }
  if(node.lines?.[0]?.pv?.length)appendCoachLine(target,'Melhor continuação a partir da posição atual',variationText(node.fen,node.lines[0].pv));
  else target.append(element('p','O motor ainda não encontrou uma continuação completa.','muted'));
}

function placeReviewTransport() {
  const docked = tab === 'report' && reviewMode === 'guided' &&
    document.fullscreenElement !== $('board-area') && !fullscreenFallback;
  const target = $(docked ? 'review-transport' : 'board-bottom');
  const transport = $('transport');
  $('review-transport').hidden = !docked;
  if (transport.parentElement !== target) target.append(transport);
}

function syncReviewLayout() {
  const reviewing = tab === 'report';
  const guided = reviewing && reviewMode === 'guided';
  const report = $('report');
  report.dataset.reviewMode = reviewMode;
  $('review-summary').hidden = guided;
  $('review-guided').hidden = !guided;
  $('review-start').hidden = guided;
  $('review-overview-link').hidden = !guided;
  const chart = $('chart-wrap');
  const chartSlot = $(guided ? 'review-timeline' : 'review-summary-chart');
  if (chart.parentElement !== chartSlot) chartSlot.append(chart);
  const history = $('game-history');
  const historySlot = guided ? $('review-history') : report.closest('.inspector');
  if (history.parentElement !== historySlot) historySlot.append(history);
  history.hidden = reviewing && !guided || tab === 'puzzles';
  placeReviewTransport();
}

function selectReviewMove(node) {
  if (!node) return;
  if (tab === 'report' && node !== root) reviewMode = 'guided';
  if (node === cursor) render();
  else goTo(node);
}

function startGuidedReview() {
  const path = mainPath();
  const [first] = reviewHighlights(path, reviewSide, winPercent, 3);
  selectReviewMove(first ?? (reviewSide === 'all' ? path[1] : null));
  if (matchMedia('(max-width: 820px)').matches) {
    $('board-area').scrollIntoView({ block: 'start' });
  } else {
    $('move-detail').querySelector('h4')?.focus({ preventScroll: true });
  }
}

const SYZYGY_CATEGORY_LABELS = {
  win: 'Vitória forçada para quem joga',
  loss: 'Derrota forçada para quem joga',
  draw: 'Empate com jogo perfeito',
  'cursed-win': 'Empate pela regra dos 50 lances; seria vitória sem ela',
  'blessed-loss': 'Empate pela regra dos 50 lances; seria derrota sem ela',
  'syzygy-win': 'Ganho Syzygy; a regra dos 50 lances pode afetar a conversão',
  'syzygy-loss': 'Perda Syzygy; a regra dos 50 lances pode afetar a conversão',
  'maybe-win': 'Possível ganho; efeito da regra dos 50 lances indeterminado',
  'maybe-loss': 'Possível perda; efeito da regra dos 50 lances indeterminado',
  unknown: 'Resultado desconhecido',
};
const SYZYGY_OPPOSITE_CATEGORY = {
  win: 'loss', loss: 'win', draw: 'draw',
  'cursed-win': 'blessed-loss', 'blessed-loss': 'cursed-win',
  'syzygy-win': 'syzygy-loss', 'syzygy-loss': 'syzygy-win',
  'maybe-win': 'maybe-loss', 'maybe-loss': 'maybe-win', unknown: 'unknown',
};

function syzygyCategoryLabel(category) {
  return translate(SYZYGY_CATEGORY_LABELS[category] || SYZYGY_CATEGORY_LABELS.unknown);
}

function syzygyStockfishAnalysis(position) {
  const liveLines = Array.isArray(position.lines) ? position.lines : [];
  const reviewLines = Array.isArray(position.reviewData?.result?.lines)
    ? position.reviewData.result.lines
    : [];
  const lines = (liveLines.length ? liveLines : reviewLines)
    .filter(line => line && Array.isArray(line.pv) && line.pv.length)
    .sort((a, b) => (Number(b.depth) || 0) - (Number(a.depth) || 0));
  const line = lines[0] || null;
  const best = line?.pv?.[0] || position.best || position.reviewData?.result?.best || null;
  if (!best || !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(best)) return null;
  let san = best;
  try {
    const board = new Chess(position.fen);
    const move = board.moves({ verbose: true }).find(candidate => uci(candidate) === best);
    if (!move) return null;
    san = move.san;
  } catch { return null; }
  return {
    uci: best,
    san,
    depth: Number.isSafeInteger(line?.depth) ? line.depth : Number.isSafeInteger(position.depth) ? position.depth : null,
    evaluation: line && Number.isFinite(line.white) ? evaluationLabel(line) : null,
  };
}

async function lookupSyzygyPosition(fen) {
  if (!fen || syzygyUiState.get(fen)?.status === 'loading') return;
  if (!syzygyUiState.has(fen) && syzygyUiState.size >= 40) {
    syzygyUiState.delete(syzygyUiState.keys().next().value);
  }
  syzygyUiState.set(fen, { status: 'loading' });
  if ((cursor || root)?.fen === fen) renderSyzygyPanel();
  try {
    const data = await fetchSyzygyTablebase({ fen });
    syzygyUiState.set(fen, data
      ? { status: 'ready', data }
      : { status: 'not-found' });
  } catch (error) {
    syzygyUiState.set(fen, {
      status: 'error',
      code: error?.code || 'unknown',
      retryAfterMs: Number.isFinite(error?.retryAfterMs) ? error.retryAfterMs : 0,
    });
  }
  if ((cursor || root)?.fen === fen) renderSyzygyPanel();
}

function renderSyzygyPanel() {
  const panel = $('syzygy-panel');
  if (!panel) return;
  panel.replaceChildren();
  const position = cursor || root;
  if (!position?.fen) { panel.hidden = true; return; }

  const eligibility = syzygyEligibility(position.fen);
  // Avoid noise in opening/middlegame positions. The card appears as soon as
  // the selected position enters the supported seven-piece endgame range.
  if (eligibility.reason === 'too-many-pieces' || eligibility.reason === 'invalid-fen') {
    panel.hidden = true;
    return;
  }
  panel.hidden = false;
  panel.append(element('h4', translate('Tablebases Syzygy')));
  panel.append(element('p',
    translate('Consulte resultados de finais com até sete peças. A regra dos 50 lances continua valendo.'),
    'syzygy-intro'
  ));

  if (!eligibility.eligible) {
    const messages = {
      'castling-rights': 'Esta posição ainda tem direitos de roque, que não são codificados pela tablebase.',
      'en-passant': 'Esta posição tem uma captura en passant disponível, não representada pela tablebase.',
    };
    panel.append(element('p', translate(messages[eligibility.reason] || 'Esta posição não pode ser consultada na tablebase.'), 'muted syzygy-status'));
    return;
  }

  panel.append(element('p',
    translate('Peças na posição:') + ' ' + eligibility.pieces + ' · ' +
      translate('Vez de jogar:') + ' ' + (eligibility.turn === 'w' ? translate('Brancas') : translate('Pretas')),
    'syzygy-meta'
  ));

  const state = syzygyUiState.get(position.fen);
  const remaining = syzygyCooldownRemaining();
  if (syzygyCooldownTimer) clearTimeout(syzygyCooldownTimer);
  syzygyCooldownTimer = remaining > 0 ? setTimeout(() => {
    syzygyCooldownTimer = null;
    if ((cursor || root)?.fen === position.fen && tab === 'report') renderSyzygyPanel();
  }, remaining + 25) : null;
  if (!state || state.status === 'error' || state.status === 'not-found') {
    const button = element('button',
      translate(state ? 'Tentar novamente' : 'Consultar Syzygy'),
      'mini syzygy-lookup'
    );
    button.type = 'button';
    button.id = 'syzygy-lookup';
    button.disabled = state?.status === 'loading' || remaining > 0;
    button.onclick = () => lookupSyzygyPosition(position.fen);
    panel.append(button);
  }
  if (!state && remaining > 0) {
    panel.append(element('p',
      translate('Limite temporário de consultas. Aguarde um minuto antes de tentar novamente.') + ' ' +
        translate('Tempo de espera restante:') + ' ' + Math.ceil(remaining / 1000) + ' s',
      'syzygy-status'
    ));
  }

  if (state?.status === 'loading') {
    panel.append(element('p', translate('Consultando as tablebases…'), 'syzygy-status'));
    return;
  }
  if (state?.status === 'not-found') {
    panel.append(element('p', translate('A posição não foi encontrada nas tablebases disponíveis.'), 'syzygy-status'));
    return;
  }
  if (state?.status === 'error') {
    const message = state.code === 'rate-limited'
      ? translate('Limite temporário de consultas. Aguarde um minuto antes de tentar novamente.')
      : state.code === 'request-active'
        ? translate('Outra consulta Syzygy está em andamento nesta aba.')
        : translate('Não foi possível consultar as tablebases agora.');
    panel.append(element('p', state.code === 'rate-limited' && remaining === 0
      ? translate('O tempo de espera terminou. Tente novamente.')
      : message, 'syzygy-status'));
    if (state.retryAfterMs > 0 && remaining > 0) {
      panel.append(element('p',
        translate('Tempo de espera restante:') + ' ' + Math.ceil(remaining / 1000) + ' s',
        'syzygy-meta'
      ));
    }
    return;
  }
  if (state?.status !== 'ready') return;

  const data = state.data;
  const result = element('div', undefined, 'syzygy-result');
  const category = element('strong', syzygyCategoryLabel(data.category), 'syzygy-category syzygy-' + data.category);
  result.append(category);
  if (data.cached) result.append(element('span', translate('Resultado salvo em cache.'), 'syzygy-meta'));
  if (data.checkmate) result.append(element('p', translate('Xeque-mate.'), 'syzygy-special'));
  if (data.stalemate) result.append(element('p', translate('Afogamento.'), 'syzygy-special'));
  if (data.insufficientMaterial) result.append(element('p', translate('Material insuficiente.'), 'syzygy-special'));

  const metrics = [];
  if (data.dtz !== null) metrics.push([translate('DTZ (meias-jogadas):'), String(data.dtz)]);
  if (data.preciseDtz !== null) metrics.push([translate('DTZ preciso:'), String(data.preciseDtz)]);
  if (data.dtm !== null) metrics.push([translate('DTM (meias-jogadas):'), String(data.dtm)]);
  if (data.dtc !== null) metrics.push([translate('DTC (meias-jogadas):'), String(data.dtc)]);
  if (metrics.length) {
    const grid = element('dl', undefined, 'syzygy-metrics');
    for (const [label, value] of metrics) grid.append(element('dt', label), element('dd', value));
    result.append(grid);
  }
  if (eligibility.pieces === 7 && data.dtm === null) {
    result.append(element('p', translate('DTM não está disponível para posições de sete peças.'), 'syzygy-meta'));
  }

  const comparison = element('section', undefined, 'syzygy-stockfish');
  comparison.append(element('strong', translate('Comparação com Stockfish 19')));
  const engineAnalysis = syzygyStockfishAnalysis(position);
  if (!engineAnalysis) {
    comparison.append(element('p',
      translate('O Stockfish ainda não analisou esta posição. A tablebase é independente do motor.'),
      'syzygy-meta'
    ));
    const analyzeButton = element('button', translate('Analisar com Stockfish em Variantes'), 'mini syzygy-stockfish-open');
    analyzeButton.type = 'button';
    analyzeButton.onclick = () => setTab('lines');
    comparison.append(analyzeButton);
  } else {
    const engineSummary = element('p', undefined, 'syzygy-stockfish-summary');
    engineSummary.append(
      document.createTextNode(translate('Melhor lance do Stockfish:') + ' '),
      element('strong', engineAnalysis.san)
    );
    if (engineAnalysis.depth !== null) {
      engineSummary.append(document.createTextNode(' · ' + translate('Profundidade:') + ' ' + engineAnalysis.depth));
    }
    if (engineAnalysis.evaluation) {
      engineSummary.append(document.createTextNode(' · ' + translate('Avaliação:') + ' ' + engineAnalysis.evaluation));
    }
    comparison.append(engineSummary);
    const match = compareSyzygyMove(engineAnalysis.uci, data.moves);
    const messages = {
      'same-best-move': 'Stockfish e Syzygy indicam o mesmo melhor lance.',
      'same-precise-result': 'O lance do Stockfish tem o mesmo resultado WDL e DTZ preciso do melhor lance Syzygy.',
      'same-rounded-result': 'O lance do Stockfish tem a mesma categoria e DTZ arredondado; a igualdade exata não está confirmada.',
      'ranked-lower': 'O melhor lance do Stockfish aparece em outra posição na lista Syzygy:',
      'not-listed': 'O melhor lance do Stockfish não aparece na lista de candidatos retornada pela tablebase.',
      'no-tablebase-moves': 'A tablebase não retornou lances para comparar.',
      'no-engine-move': 'Não foi possível identificar o melhor lance do Stockfish.',
    };
    const comparisonText = element('p', translate(messages[match.status] || messages['no-engine-move']), 'syzygy-stockfish-result');
    if (match.rank && match.status !== 'same-best-move') {
      comparisonText.append(document.createTextNode(' ' + match.rank + 'º ' + translate('lance da lista Syzygy') + '.'));
    }
    if (match.tablebaseBest?.san && match.status !== 'same-best-move') {
      comparisonText.append(document.createTextNode(' ' + translate('Melhor lance Syzygy:') + ' ' + match.tablebaseBest.san + '.'));
    }
    comparison.append(comparisonText);
  }
  result.append(comparison);

  if (data.moves.length) {
    result.append(element('strong', translate('Melhores lances segundo Syzygy'), 'syzygy-moves-heading'));
    const list = element('div', undefined, 'syzygy-moves');
    for (const move of data.moves.slice(0, 5)) {
      const button = element('button', undefined, 'syzygy-move');
      button.type = 'button';
      const main = element('span', undefined, 'syzygy-move-main');
      main.append(element('strong', move.san), element('small', syzygyCategoryLabel(
        SYZYGY_OPPOSITE_CATEGORY[move.category] || move.category
      )));
      const extra = element('span', undefined, 'syzygy-move-extra');
      if (move.dtz !== null) extra.append(element('b', 'DTZ ' + move.dtz));
      if (move.dtm !== null) extra.append(element('small', 'DTM ' + move.dtm));
      button.append(main, extra);
      button.title = translate('Aplicar esta jogada no tabuleiro');
      button.onclick = () => {
        if ((cursor || root)?.fen !== position.fen) {
          toast(translate('A posição mudou. Consulte novamente antes de aplicar este lance.'));
          return;
        }
        try {
          const board = boardAt(cursor || root);
          const legal = board.moves({ verbose: true }).some(candidate => uci(candidate) === move.uci);
          if (!legal) throw new Error('illegal');
        } catch {
          toast(translate('A tablebase retornou uma jogada que não é legal nesta posição.'));
          return;
        }
        commitMoves([move.uci]);
      };
      list.append(button);
    }
    result.append(list);
  } else {
    result.append(element('p', translate('A tablebase não retornou lances candidatos para esta posição.'), 'muted'));
  }
  panel.append(result);
}

function renderReport() {
  renderChart();
  if (!root) return;
  const path = mainPath();
  const counts = { w: {}, b: {} };
  for (const node of path.slice(1)) {
    if (!node.classification) continue;
    const side = node.move.color;
    counts[side][node.classification] = (counts[side][node.classification] || 0) + 1;
  }
  $('white-accuracy-label').textContent = displayName('w');
  $('black-accuracy-label').textContent = displayName('b');
  const reviewTimeClass = gameTimeClass(gameHeaders);
  const whiteGameAccuracy = aggregateGameAccuracy(path, 'w', reviewTimeClass);
  const blackGameAccuracy = aggregateGameAccuracy(path, 'b', reviewTimeClass);
  const percent = new Intl.NumberFormat(getLanguage(), { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
  $('white-acc').textContent = whiteGameAccuracy === null ? '—' : percent.format(whiteGameAccuracy / 100);
  $('black-acc').textContent = blackGameAccuracy === null ? '—' : percent.format(blackGameAccuracy / 100);
  $('accuracy-calibration').hidden = calibrationModel.status !== 'provisional' ||
    (whiteGameAccuracy === null && blackGameAccuracy === null);
  renderRatingEstimates(path);
  renderPhaseReport(path);
  renderVariantEvaluation(cursor);
  renderSyzygyPanel();
  $('chart-end').textContent = path.length === 1 ? 'Fim' : (path.length - 1) + ' lances';
  renderMoments(path);
  $('review-btn').disabled = path.length === 1 && !review;
  $('review-side').value = reviewSide;
  $('review-filter').hidden = path.length < 2;
  $('review-start').disabled = Boolean(review && !review.baseReady) || (reviewSide === 'all'
    ? !path.some(node => node.classification) : !reviewHighlights(path, reviewSide, winPercent).length);
  renderCoach(cursor, path);
  const count = path.filter(isPlayerTrainingMove).length;
  $('practice-from-report').hidden = !count;
  $('practice-from-report').textContent = count === 1 ? 'Treinar no puzzle' : 'Treinar em ' + count + ' puzzles';
  const rows = Object.entries(CLASSIFICATIONS).map(([key, [, label]]) => {
    const row = element('tr', undefined, 'class-' + key);
    const kind = element('th');
    kind.scope = 'row';
    const classification = element('span', undefined, 'review-classification');
    const mark = badge(key);
    mark.setAttribute('aria-hidden', 'true');
    classification.append(mark, element('span', label));
    kind.append(classification);
    row.append(kind);
    for (const side of ['w', 'b']) {
      const count = counts[side][key] ?? 0;
      const cell = element('td', count);
      cell.dataset.count = count;
      row.append(cell);
    }
    return row;
  });
  $('class-breakdown').replaceChildren(...rows);
}

function stopDemo() {
  if (!demo) return;
  clearTimeout(demo.timer);
  demo = null;
}

function showDemo(node, better = false) {
  if (!node?.parent || !node.coach?.best) return;
  stopPlayback();
  stopDemo();
  clearTimeout(soundTimer);
  hideMate();
  const board = boardAt(node.parent);
  const moves = better ? [node.coach.best] : [uci(node.move), node.coach.after?.pv?.[0]].filter(Boolean);
  const frames = [node.parent];
  for (const move of moves) {
    try {
      const played = board.move(moveFromUci(move));
      const frame = createPosition(board, frames.at(-1), played);
      frame.evaluation = better ? node.coach.before : node.coach.after;
      if (!better && frames.length === 1) frame.classification = node.classification;
      frames.push(frame);
    } catch { break; }
  }
  selected = null;
  const state = { frames, index: 0, timer: null, better };
  demo = state;
  render();
  if (matchMedia('(max-width: 820px)').matches) $('board-area').scrollIntoView({ block: 'start', behavior: 'instant' });
  const advance = () => {
    if (demo !== state || state.index >= frames.length - 1) return;
    state.index++;
    render();
    const frame = frames[state.index];
    scheduleMoveSound(() => {
      if (demo === state && frames[state.index] === frame) playSound(moveSound(frame.move));
    });
    if (state.index < frames.length - 1) state.timer = setTimeout(advance, 650);
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    state.index = frames.length - 1;
    render();
  } else {
    state.timer = setTimeout(advance, 475);
  }
}

function renderCoach(node, path) {
  const detail = $('move-detail');
  if (reviewMode !== 'guided') return;
  const reviewed = node;
  const wasOpen = detail.querySelector('#coach-explanation')?.hidden === false && detail.dataset.ply === String(reviewed.id);
  const focusedAction = document.activeElement?.dataset.coachAction;
  detail.dataset.ply = reviewed.id;
  detail.className = 'move-detail' + (reviewed.classification ? ' class-' + reviewed.classification : '');
  detail.replaceChildren();

  const headingText = reviewed.move ? moveNumber(reviewed) + ' ' + reviewed.move.san : 'Posição inicial';
  const classification = CLASSIFICATIONS[reviewed.classification];
  const heading = element('h4', headingText + (classification ? ' · ' + classification[1] : ''));
  heading.tabIndex = -1;
  const head = element('div', undefined, 'move-detail-head');
  head.append(classification ? badge(reviewed.classification) : icon('chart'), heading,
    element('span', evaluationLabel(reviewed.evaluation), 'move-detail-eval'));
  detail.append(head);

  const guide = reviewed.coach?.best ? inspectMove(Chess, reviewed, path) : null;
  const reason = guide?.reason || (reviewed.scoreBounded
    ? translate('O Stockfish retornou um limite de avaliação, não um valor exato. Este lance ficou sem classificação para evitar uma conclusão incorreta.')
    : reviewed.move
      ? 'A explicação aparece quando esta posição for revisada.'
      : 'Selecione um lance no histórico ou no gráfico.');
  detail.append(element('p', reason, 'coach-reason'));
  const elapsed = formatElapsedTime(reviewed.elapsedSeconds);
  const startingClock = formatElapsedTime(reviewed.clockBefore);
  const clockLabels = [];
  if (elapsed) clockLabels.push(translate('Tempo gasto') + ' ' + elapsed);
  if (startingClock) clockLabels.push(translate('Relógio antes do lance') + ' ' + startingClock);
  if (clockLabels.length) detail.append(element('p', clockLabels.join(' · '), 'muted'));
  if (demo) {
    const frame = demo.frames[demo.index];
    detail.append(element('p', frame === reviewed.parent ? 'Posição antes do lance' : 'No tabuleiro: ' + moveNumber(frame) + ' ' + frame.move.san, 'coach-preview'));
  }

  const actions = element('div', undefined, 'coach-actions');
  const action = (id, label, handler) => {
    const button = element('button', label, 'mini');
    button.type = 'button';
    button.dataset.coachAction = id;
    button.onclick = handler;
    actions.append(button);
    return button;
  };

  let explanation;
  if (guide) {
    explanation = element('div', undefined, 'coach-variations');
    explanation.id = 'coach-explanation';
    explanation.hidden = !wasOpen;
    const toggle = action('explain', 'Explicar', () => {
      explanation.hidden = !explanation.hidden;
      toggle.setAttribute('aria-expanded', String(!explanation.hidden));
    });
    toggle.setAttribute('aria-controls', explanation.id);
    toggle.setAttribute('aria-expanded', String(!explanation.hidden));
    const visual = action('demo', demo ? 'Encerrar demonstração' : 'Explicar no tabuleiro', () => {
      if (demo) { stopDemo(); render(); } else showDemo(reviewed);
    });
    visual.disabled = Boolean(review);
    const flow = element('div', undefined, 'analysis-flow');
    flow.append(element('span', 'Antes ' + evaluationLabel(guide.before)),
      element('span', 'Depois ' + evaluationLabel(guide.after)));
    explanation.append(flow);
    appendCoachLine(explanation, 'Na partida', guide.actual);
    appendCoachLine(explanation, 'Resposta possível do motor', guide.reply);
    appendCoachLine(explanation, 'Melhor linha', guide.recommended);
  }
  if (guide?.proposal && guide.played !== guide.proposal) {
    const preview = action('best', demo?.better ? 'Voltar ao lance' : 'Melhor lance', () => {
      if (demo?.better) { stopDemo(); render(); }
      else showDemo(reviewed, true);
    });
    preview.classList.add('coach-best');
    preview.disabled = Boolean(review);
  }
  const index = path.indexOf(reviewed);
  const highlights = reviewSide === 'all' ? null : reviewHighlights(path, reviewSide, winPercent);
  const next = index >= 0 ? highlights ? highlights.find(item => path.indexOf(item) > index)
    : path.slice(index + 1).find(isPlayerTrainingMove) || path[index + 1] : null;
  if (next) action('next', 'Próximo destaque', () => {
    goTo(next);
    detail.querySelector('h4')?.focus({ preventScroll: true });
  });
  if (isPlayerTrainingMove(reviewed)) action('puzzle', 'Tentar como puzzle', () => {
    startPuzzle(reviewed);
    setTab('puzzles');
  });
  if (actions.childElementCount) detail.append(actions);
  if (explanation) detail.append(explanation);
  if (focusedAction) detail.querySelector('[data-coach-action="' + focusedAction + '"]')?.focus({ preventScroll: true });
}

function appendCoachLine(target, label, variation) {
  if (!variation) return;
  const line = element('p', undefined, 'coach-line');
  line.append(element('strong', label + ' '), document.createTextNode(variation));
  target.append(line);
}

function moveNumber(node) {
  return node.parent.fen.split(' ')[5] + (node.move.color === 'w' ? '.' : '…');
}

function createPuzzleState(node, saved) {
  const reviewPath = [root, ...pathTo(node.parent)];
  const decisionIndex = reviewPath.length - 1;
  const state = {
    node: { ...node }, lives: 3, status: 'active', wrongSquare: null, lastAttempt: null,
    result: null, reviewPath, reviewIndex: decisionIndex, decisionIndex,
    attempts: Number.isInteger(saved?.attempts) ? Math.max(0, saved.attempts) : 0,
    hint: Boolean(saved?.hint),
    hintUsed: Boolean(saved?.hintUsed || saved?.hint),
    schedule: normalizeTrainingSchedule(saved?.schedule),
  };
  if (saved?.status === 'active' && Number.isInteger(saved.lives)) state.lives = Math.max(1, Math.min(3, saved.lives));
  if (['solved', 'failed'].includes(saved?.status) && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(saved.answer)) {
    try {
      const board = boardAt(node.parent);
      const move = board.move(moveFromUci(saved.answer));
      state.result = createPosition(board, node.parent, move);
      state.status = saved.status;
      state.lives = saved.status === 'solved' ? Math.max(1, Math.min(3, Number(saved.lives) || 1)) : 0;
      state.reviewPath.push(state.result);
      state.reviewIndex++;
    } catch { /* Keep the position available if a saved move is obsolete. */ }
  }
  return state;
}

function puzzleHint(puzzle) {
  const square = puzzleHintSquare(Chess, puzzle.node.parent.fen, puzzle.node.coach);
  return square
    ? 'Mova a peça destacada. O destino continua por sua conta.'
    : 'Não foi possível identificar com segurança a peça desta dica.';
}

function isPlayerTrainingMove(node) {
  return playerSide !== null && node?.move?.color === playerSide && isTrainingMove(node);
}

function startPuzzle(node) {
  if (!isPlayerTrainingMove(node)) return;
  let puzzle = puzzleProgress.get(node.id);
  if (!puzzle) {
    puzzle = createPuzzleState(node);
  } else if (puzzle.status !== 'active' && isTrainingReviewDue(trainingScheduleForDrill(puzzle))) {
    puzzle = createPuzzleState(node, {
      status: 'active', lives: 3, attempts: 0, hint: false, hintUsed: false,
      schedule: trainingScheduleForDrill(puzzle),
    });
  }
  puzzleProgress.set(node.id, puzzle);
  activePuzzle = puzzle;
  scheduleStudy();
  selected = null;
  if (matchMedia('(max-width: 820px)').matches) {
    requestAnimationFrame(() => $('board-area').scrollIntoView({ block: 'start' }));
  }
}

function submitPuzzleMove(command) {
  const puzzle = activeChallenge();
  if (!puzzle || puzzle.status !== 'active' || puzzle.reviewIndex !== puzzle.decisionIndex) return;
  const position = shownPosition();
  const board = boardAt(position);
  let move;
  try { move = board.move(moveFromUci(command)); } catch { playSound('illegal'); return; }
  puzzle.attempts += 1;
  selected = null;
  puzzle.wrongSquare = null;
  const correct = acceptedMove(puzzle.node.coach, command) ||
    shortMateAfter(Chess, move.after, puzzle.node.chanceLost?.distance);
  if (command !== uci(puzzle.node.move) && correct) {
    puzzle.status = 'solved';
    puzzle.result = createPosition(board, position, move);
  } else {
    puzzle.lives -= 1;
    puzzle.lastAttempt = move.san;
    puzzle.wrongSquare = move.to;
    if (!puzzle.lives) {
      puzzle.status = 'failed';
      const solution = boardAt(position);
      const answer = solution.move(moveFromUci(puzzle.node.coach.best));
      puzzle.result = createPosition(solution, position, answer);
    }
  }
  if (puzzle.result) {
    puzzle.schedule = scheduleTrainingReview(
      puzzle.schedule,
      qualityForPuzzleReview(puzzle),
      Date.now()
    );
    puzzle.reviewPath.push(puzzle.result);
    puzzle.reviewIndex = puzzle.reviewPath.length - 1;
  }
  render();
  scheduleMoveSound(() => {
    if (activeChallenge() === puzzle) playSound(moveSound(move));
  });
  scheduleStudy();
}

function renderPuzzles() {
  const training = mainPath().filter(isPlayerTrainingMove);
  const solved = training.filter(node => puzzleProgress.get(node.id)?.status === 'solved').length;
  const due = training.filter(node => isTrainingReviewDue(trainingScheduleForDrill(puzzleProgress.get(node.id)))).length;
  const puzzle = activeChallenge();
  const list = $('puzzle-list');
  const content = $('puzzle-content');
  const hearts = $('puzzle-lives');
  hearts.replaceChildren();
  hearts.hidden = !puzzle;
  content.replaceChildren();
  $('puzzle-summary').textContent = training.length
    ? solved + ' de ' + training.length + ' resolvidos' + (due ? ' · ' + due + ' ' + translate('para revisar') : '')
    : playerSide ? 'Encontre alternativas melhores para os seus lances.'
      : 'Escolha seu lado para treinar os seus lances.';
  const card = element('div', undefined, 'puzzle-card');
  if (puzzle) {
    hearts.setAttribute('aria-label', puzzle.lives + ' de 3 vidas');
    for (let index = 0; index < 3; index += 1) {
      const heart = element('span', undefined, index < puzzle.lives ? '' : 'lost');
      heart.append(icon('heart'));
      heart.setAttribute('aria-hidden', 'true');
      hearts.append(heart);
    }
    const color = puzzle.node.move.color === 'w' ? 'Brancas' : 'Pretas';
    const atMove = 'Lance ' + moveNumber(puzzle.node) + ' · ' + color;
    const reviewIndex = puzzle.reviewIndex ?? puzzle.decisionIndex;
    const decisionIndex = puzzle.decisionIndex ?? puzzle.reviewPath.length - 1;
    const historyEnd = puzzle.reviewPath.length - 1;
    const atDecision = reviewIndex === decisionIndex;
    const previous = puzzle.node.parent;
    card.append(element('p',
      previous?.move ? 'Último lance do adversário: ' + moveNumber(previous) + previous.move.san : 'Posição inicial da partida.',
      'puzzle-last-move'
    ));
    const navigation = element('div', undefined, 'puzzle-navigation');
    const controls = [
      { label: 'Voltar ao início', icon: 'first', index: 0 },
      { label: 'Voltar um lance', icon: 'prev', index: Math.max(0, reviewIndex - 1) },
      { label: 'Avançar um lance', icon: 'next', index: Math.min(historyEnd, reviewIndex + 1) },
      { label: 'Ir ao final', icon: 'last', index: historyEnd },
    ];
    controls.forEach((control, controlIndex) => {
      const button = element('button', undefined, 'mini puzzle-nav-button');
      button.type = 'button';
      button.append(icon(control.icon));
      button.title = control.label;
      button.setAttribute('aria-label', control.label);
      button.disabled = control.index === reviewIndex ||
        (controlIndex < 2 && reviewIndex === 0) ||
        (controlIndex > 1 && reviewIndex === historyEnd);
      button.onclick = () => {
        puzzle.reviewIndex = control.index;
        selected = null;
        render();
      };
      navigation.append(button);
    });
    navigation.append(element('span', 'Posição ' + (reviewIndex + 1) + ' de ' + puzzle.reviewPath.length, 'puzzle-position-count'));
    card.append(navigation);
    if (puzzle.status === 'active') {
      card.append(element('h4', atMove), element('p',
        atDecision ? 'Encontre o melhor lance para ' + color.toLowerCase() + '.' : 'Revise a partida livremente. Avance até a posição final para resolver o puzzle.',
        'muted'
      ));
      if (atDecision) {
        const hint = element('button', puzzle.hint ? 'Ocultar dica' : 'Ver dica', 'mini puzzle-hint-button');
        hint.type = 'button';
        hint.setAttribute('aria-expanded', String(puzzle.hint));
        hint.onclick = () => { puzzle.hint = !puzzle.hint; if (puzzle.hint) puzzle.hintUsed = true; selected = null; render(); scheduleStudy(); $('puzzle-content').querySelector('.puzzle-hint-button')?.focus(); };
        card.append(hint);
        if (puzzle.hint) {
          let message;
          try { message = puzzleHint(puzzle); }
          catch { message = 'Compare os xeques, as capturas e as ameaças dos dois lados antes de jogar.'; }
          card.append(element('p', message, 'puzzle-hint'));
        }
      }
    } else {
      const guide = inspectMove(Chess, puzzle.node);
      card.append(element('h4', puzzle.status === 'solved' ? 'Puzzle resolvido' : 'Você ficou sem vidas', puzzle.status === 'solved' ? 'puzzle-done' : 'puzzle-failed'));
      card.append(element('p', puzzle.status === 'solved' ? 'Seu lance ' + puzzle.result.move.san + ' funciona nesta posição.' : 'O melhor lance era ' + guide.proposal + '.', 'coach-reason'));
      if (puzzle.status === 'solved' && uci(puzzle.result.move) !== puzzle.node.coach.best) {
        card.append(element('p', puzzle.node.chanceLost?.distance
          ? 'Esta alternativa também encontra o mate procurado.'
          : 'Sua alternativa mantém a avaliação próxima da melhor linha do motor.', 'muted'));
      }
      card.append(element('p', guide.reason, 'coach-reason'));
      appendCoachLine(card, 'Melhor continuação', guide.recommended);
      const next = training.find(node => {
        if (node.id === puzzle.node.id) return false;
        const progress = puzzleProgress.get(node.id);
        return (progress?.status ?? 'active') === 'active' || isTrainingReviewDue(trainingScheduleForDrill(progress));
      });
      if (next || puzzle.status === 'failed') {
        const actions = element('div', undefined, 'coach-actions');
        if (puzzle.status === 'failed') {
          const retry = element('button', 'Tentar de novo', 'mini');
          retry.onclick = () => {
            puzzleProgress.set(puzzle.node.id, createPuzzleState(puzzle.node, { attempts: puzzle.attempts, hintUsed: puzzle.hintUsed, schedule: puzzle.schedule }));
            startPuzzle(puzzle.node);
            render();
          };
          actions.append(retry);
        }
        const nextButton = element('button', 'Próximo puzzle', 'mini');
        nextButton.onclick = () => { startPuzzle(next); render(); };
        if (next) actions.append(nextButton);
        card.append(actions);
      }
    }
  } else {
    const empty = review ? 'Os puzzles aparecem conforme o Stockfish revisa os lances.' : 'Carregue uma partida e faça a revisão para gerar puzzles a partir dos erros.';
    card.append(element('p', training.length ? 'Escolha uma posição. Você tem três vidas por puzzle.' : empty, 'muted'));
  }
  content.append(card);
  list.replaceChildren(...training.map(node => {
    const progress = puzzleProgress.get(node.id);
    const kind = CLASSIFICATIONS[node.classification][1];
    const button = element('button', undefined, 'game-option puzzle-option');
    button.append(element('span', 'Lance ' + moveNumber(node) + ' · ' + kind));
    const status = progress?.status;
    const schedule = trainingScheduleForDrill(progress);
    const dueNow = isTrainingReviewDue(schedule);
    const days = schedule ? Math.max(1, Math.ceil((schedule.dueAt - Date.now()) / TRAINING_DAY_MS)) : 0;
    const hint = dueNow
      ? translate('Revisar agora')
      : schedule
        ? translate('Revisar em') + ' ' + days + ' ' + translate(days === 1 ? 'dia' : 'dias')
        : status === 'solved' ? 'Resolvido' : status === 'failed' ? 'Encerrado' : (progress?.lives ?? 3) + ' vidas';
    button.append(element('span', hint, 'puzzle-state'));
    if (dueNow) button.classList.add('puzzle-due');
    if (puzzle?.node.id === node.id) button.setAttribute('aria-current', 'true');
    button.onclick = () => { startPuzzle(node); render(); };
    return button;
  }));
}

function renderLines() {
  const lines = cursor.lines.filter(line => line.pv.length);
  const shown = lines.map((line, index) => {
    const moveSequence = [];
    const row = element('div', undefined, 'pv');
    if (index === 0) row.classList.add('pv-best');
    const buttons = element('div');
    row.append(element('strong', evaluationLabel(line)), buttons);
    const chess = new Chess(cursor.fen);
    for (const u of line.pv.slice(0, 9)) {
      const side = chess.turn();
      const number = chess.fen().split(' ')[5];
      let move;
      try { move = chess.move(moveFromUci(u)); } catch { break; }
      moveSequence.push(u);
      const prefix = side === 'w' ? number + '. ' : moveSequence.length === 1 ? number + '… ' : '';
      const button = element('button', prefix + move.san);
      if (index === 0 && moveSequence.length === 1) button.classList.add('best-variation');
      const sequence = [...moveSequence];
      button.onclick = () => commitMoves(sequence);
      buttons.append(button);
    }
    return row;
  });
  if (!shown.length) {
    shown.push(element('p', cursor.terminal ? 'Posição final.' : engineOn ? 'As melhores continuações aparecem aqui.' : 'Análise pausada.', 'muted'));
  }
  $('pv-lines').replaceChildren(...shown);
}

function render() {
  if (!cursor) return;
  renderPieces();
  renderPlayers();
  renderScore();
  const training = tab === 'puzzles';
  const puzzle = activeChallenge();
  $('transport').hidden = training;
  syncReviewLayout();
  $('export').hidden = training;
  const feedback = $('board-feedback');
  const liveFeedback = !puzzle && !training && cursor.userEdited ? cursor.liveMoveFeedback : null;
  const rating = !puzzle && !training && CLASSIFICATIONS[cursor.classification] ? CLASSIFICATIONS[cursor.classification] : null;
  feedback.hidden = !puzzle && !rating && !demo && !liveFeedback;
  feedback.dataset.demo = String(Boolean(demo));
  if (demo) {
    const frame = demo.frames[demo.index];
    const back = element('button', 'Voltar à explicação', 'mini');
    back.onclick = () => {
      stopDemo();
      render();
      $('move-detail').scrollIntoView({ block: 'nearest' });
    };
    feedback.replaceChildren(element('span', frame.move?.san || 'Posição inicial'), back);
  } else if (puzzle) {
    feedback.textContent = puzzle.status === 'solved'
      ? 'Boa! ' + puzzle.result.move.san + ' resolve a posição.'
      : puzzle.status === 'failed'
        ? 'Fim das três vidas. A solução está no tabuleiro.'
        : puzzle.reviewIndex !== puzzle.decisionIndex
          ? 'Você está revendo o histórico. Avance até a última posição para jogar.'
          : puzzle.lastAttempt
            ? puzzle.lastAttempt + ' não resolve. ' + (puzzle.lives === 1 ? 'Resta uma vida.' : 'Restam duas vidas.')
            : 'Jogue a melhor opção no tabuleiro.';
  } else if (liveFeedback) {
    const progress = ' · profundidade ' + liveFeedback.depth + '/' + liveFeedback.maxDepth;
    if (liveFeedback.classification && CLASSIFICATIONS[liveFeedback.classification]) {
      const label = CLASSIFICATIONS[liveFeedback.classification][1];
      const provisional = liveFeedback.final ? '' : ' · provisório';
      feedback.replaceChildren(
        badge(liveFeedback.classification),
        document.createTextNode(cursor.move.san + ' · ' + label + provisional + progress),
      );
    } else {
      const message = liveFeedback.stage === 'reference'
        ? 'Preparando avaliação da posição anterior'
        : 'Analisando o lance';
      feedback.textContent = message + progress + '…';
    }
  } else if (rating) {
    feedback.replaceChildren(badge(cursor.classification), document.createTextNode(cursor.move.san + ' · ' + rating[1]));
  }
  if (tab === 'report') renderReport();
  if (!training) renderHistory();
  if (tab === 'lines') renderLines();
  if (training) renderPuzzles();
}

function setTab(name) {
  if (name !== tab) stopDemo();
  if (name === 'puzzles') { stopPlayback(); hideMate(); }
  if (tab !== name) selected = null;
  tab = name;
  for (const id of TABS) {
    $(id).hidden = id !== name;
    const button = $('tab-' + id);
    button.setAttribute('aria-selected', String(id === name));
    button.tabIndex = id === name ? 0 : -1;
  }
  if (!cursor) return;
  if (name !== 'lines') stopLive();
  $('nav-puzzles').classList.toggle('active', name === 'puzzles');
  $('nav-today').classList.toggle('active', name !== 'puzzles');
  render();
  $('inspector-scroll').scrollTop = 0;
  if (name === 'lines' || (name === 'report' && cursor.userEdited)) queueLive();
  scheduleStudy();
}

function moveAnimationDuration() {
  const speeds = { slow: 420, normal: 235, fast: 125, natural: 205 };
  return speeds[setting('animation-speed')] ?? speeds.natural;
}


function scheduleMoveSound(play) {
  clearTimeout(soundTimer);
  const delay = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : moveAnimationDuration() * .77;
  if (delay) soundTimer = setTimeout(play, delay);
  else play();
}

function endResult(node) {
  if (node.terminal?.type === 'mate') return node.terminal.white > 0 ? '1-0' : '0-1';
  if (node.terminal?.type === 'cp') return '1/2-1/2';
  if (originalPath && originalPath.length > 1 && originalPath.at(-1) === node) return gameHeaders.Result;
  return null;
}

function goTo(node) {
  if (!node) return;
  if (demo) { stopDemo(); if (node === cursor) render(); }
  if (node === cursor) return;
  const previous = cursor;
  if (node.parent === previous) preferred.set(previous,node);
  if (previous.parent === node) preferred.set(node,previous);
  if (!node.userEdited && previous.parent !== node && node.children[0]) preferred.set(node,node.children[0]);
  const step = previous.parent === node ? previous.move : node.move;
  stopLive();
  hideMate();
  lastMate = null;
  clearTimeout(soundTimer);
  boardMarks = [];
  activeBoardMark = null;
  cursor = node;
  selected = null;
  render();
  scheduleStudy();
  scheduleMoveSound(() => {
    if (cursor !== node || tab === 'puzzles') return;
    if (node.terminal?.type === 'mate') announceMate();
    else if (step && previous.parent !== node) playSound(moveSound(step, endResult(node)));
    else playSound('move');
  });
  if (resumeReview && !node.userEdited) { resumeReview = false; runReview(); }
  else if (tab === 'lines' || (tab === 'report' && node.userEdited)) queueLive();
}

function stopPlayback() {
  clearInterval(runningTimer);
  runningTimer = null;
  $('play').replaceChildren(icon('play'));
  $('play').setAttribute('aria-pressed', 'false');
  if (cursor) $('play').disabled = !cursor.children.length;
}

function togglePlayback() {
  if (demo) { stopDemo(); render(); }
  if (runningTimer) { stopPlayback(); return; }
  if (!cursor.children.length) return;
  $('play').replaceChildren(icon('pause'));
  $('play').setAttribute('aria-pressed', 'true');
  runningTimer = setInterval(() => {
    goTo(preferred.get(cursor) || cursor.children[0]);
    if (!cursor.children.length) stopPlayback();
  }, 780);
}

function hideMate() {
  clearTimeout(mateTimer);
  mateTimer = null;
  const layer = $('mate-effect');
  clearMateCelebration(layer);
  layer.hidden = true;
  $('board-area').classList.remove('mate-highlight');
}

function announceMate() {
  if (!cursor || cursor.terminal?.type !== 'mate' || tab === 'puzzles' || review) return;
  if (lastMate === cursor) return;
  lastMate = cursor;
  if (setting('mate-enabled')) {
    const layer = $('mate-effect');
    hideMate();
    const winner = cursor.terminal.white > 0 ? 'w' : 'b';
    $('mate-winner').textContent = displayName(winner) + ' · ' + (winner === 'w' ? '1–0' : '0–1');
    $('board-area').classList.add('mate-highlight');
    mateTimer = mateCelebration(layer);
  }
  playSound('win');
}

function syncBoardTools() {
  const full = document.fullscreenElement === $('board-area') || fullscreenFallback;
  placeReviewTransport();
  $('fullscreen').replaceChildren(icon(full ? 'contract' : 'expand'));
  $('fullscreen').setAttribute('aria-pressed', String(full));
  $('fullscreen').title = full ? 'Sair da tela cheia (Esc)' : 'Tela cheia (G)';
  $('fullscreen').setAttribute('aria-label', full ? 'Sair da tela cheia' : 'Tela cheia');
  const soundOn = setting('sound-enabled');
  $('sound').replaceChildren(icon(soundOn ? 'sound' : 'mute'));
  $('sound').setAttribute('aria-pressed', String(soundOn));
  $('sound').title = soundOn ? 'Silenciar tabuleiro' : 'Ativar som do tabuleiro';
}

function fallbackFullscreen(enabled) {
  fullscreenFallback = enabled;
  document.body.classList.toggle('focus-board', enabled);
  syncBoardTools();
}

async function toggleFullscreen() {
  if (fullscreenFallback) { fallbackFullscreen(false); return; }
  if (document.fullscreenElement === $('board-area')) { await document.exitFullscreen(); return; }
  try {
    if (!document.fullscreenEnabled) throw new Error('fullscreen indisponível');
    await $('board-area').requestFullscreen();
  } catch { fallbackFullscreen(true); }
}

function normalizeLine(line, node) {
  const sign = node.fen.split(' ')[1] === 'w' ? 1 : -1;
  const bound = normalizeScoreBound(line.bound, sign, line.boundPerspective === 'white');
  return { ...line, ...(bound ? { bound, boundPerspective: 'white' } : {}), white: (line.type === 'mate' ? Math.sign(line.value) : line.value) * sign };
}

function syncEngine(status, caption) {
  const chip = document.querySelector('.engine-label');
  chip.dataset.status = status;
  chip.querySelector('span').textContent = caption;
}

function readyEngine(status = 'ready') {
  if (!engineProfile) return;
  const threads = engineProfile.threads;
  syncEngine(status, engineProfile.name + ' · ' + threads + (threads === 1 ? ' thread' : ' threads'));
}

async function useEngine(onLoad) {
  const mode = setting('engine-mode');
  if (!sharedEngine || sharedEngine.mode !== mode) {
    sharedEngine?.dispose();
    sharedEngine = new Engine(mode, batchWorker ? batchSlots : 1, batchSlot);
  }
  const engine = sharedEngine;
  try {
    const profile = await engine.start(build => {
      const loading = build.native
        ? 'Iniciando Stockfish nativo ARM64'
        : build.name === 'Completo'
          ? 'Carregando completo (~95 MB)'
          : build.name === 'Eco' ? 'Carregando Lite econômico' : 'Carregando Lite';
      syncEngine('loading', loading);
      onLoad?.(loading);
    });
    if (sharedEngine === engine) engineProfile = profile;
    return { engine, profile, cache: ['stockfish', profile.version, profile.file, profile.hash, profile.threads].join('/') };
  } catch (error) {
    if (sharedEngine === engine) {
      sharedEngine = null;
      engineProfile = null;
      engine.dispose();
    }
    throw error;
  }
}

function engineFailure(error, status) {
  const message = error.name === 'AbortError' ? 'Motor interrompido. Tente iniciar outra análise.' : error.message;
  $(status).textContent = message;
  syncEngine('error', 'Indisponível');
  if (sharedEngine && !sharedEngine.worker) {
    sharedEngine.dispose();
    sharedEngine = null;
    engineProfile = null;
  }
}

function stopLive() {
  clearTimeout(analysisTimer);
  live?.controller.abort();
  live = null;
}

function queueLive() {
  stopLive();
  const showInReport = tab === 'report' && Boolean(cursor?.userEdited);
  if (review && cursor?.userEdited) { resumeReview = true; stopReview(false); }
  const statusId = showInReport ? 'variant-status' : 'engine-status';
  if (!engineOn) { $(statusId).textContent = 'Análise pausada'; return; }
  if (cursor.terminal && !cursor.userEdited) { $(statusId).textContent = 'Posição final'; renderVariantEvaluation(cursor); return; }
  if (review) { $('engine-status').textContent = 'O relatório está usando o motor'; return; }
  $(statusId).textContent = cursor.lines.length ? 'Refinando variante…' : 'Preparando variante…';
  if (showInReport) renderVariantEvaluation(cursor);
  const position = cursor;
  analysisTimer = setTimeout(() => runLive(position, showInReport), 140);
}

async function runLive(position, showInReport = false) {
  const limits = position.userEdited
    ? analysisLimits(setting('engine-mode'), 'live', 14, 3)
    : analysisLimits(setting('engine-mode'), 'live', setting('line-depth'), setting('multi-pv'));
  const { depth, lines: count } = limits;
  const task = { controller: new AbortController() };
  const statusId = showInReport ? 'variant-status' : 'engine-status';
  const status = message => { $(statusId).textContent = message; };
  live = task;
  try {
    const { engine, profile, cache } = await useEngine(text => { if (live === task) status(text + '…'); });
    if (live !== task) return;
    const engineLabel = 'Stockfish 19 ' + profile.name + ' · profundidade ';
    const key = cache + '/' + depth + '/' + count;
    if (position.userEdited) {
      await reviewExploration(position, engine, cache, depth, count, task, status, engineLabel);
      if (live !== task || cursor !== position) return;
      render();
      status(engineLabel + position.depth + '/' + depth);
      return;
    }
    if (position.liveKey === key) {
      readyEngine();
      status(engineLabel + position.depth);
      if (showInReport) renderVariantEvaluation(position);
      return;
    }
    readyEngine();
    function update(lines) {
      if (live !== task || !lines.length) return;
      position.lines = rememberLiveProgress(position, lines, cache, count);
      if (!position.lines.length) return;
      position.evaluation = position.lines[0];
      position.depth = position.lines[0].depth;
      status(engineLabel + position.depth + ' / ' + depth);
      renderScore();
      if (tab === 'lines') renderLines();
      if (showInReport) renderVariantEvaluation(position);
    }
    const reusableLines = liveLinesFor(position.reviewData, cache, depth, count);
    if (reusableLines) {
      update(reusableLines);
      position.liveKey = key;
      status(engineLabel + position.depth);
      if (showInReport) renderVariantEvaluation(position);
      return;
    }
    const search = compactSearchPosition([root, ...pathTo(position)]);
    const result = await engine.search(search.fen, search.moves, depth, count, {
      update, signal: task.controller.signal, minPublishDepth: 1,
    });
    if (live !== task) return;
    update(result.lines);
    position.liveKey = key;
    const seeded = result.lines.length === count
      ? reviewDataFromLive(cache, depth, result.best, position.lines, count)
      : null;
    if (seeded && !reviewLinesFor(position.reviewData, cache, depth, 3)) {
      position.reviewData = seeded;
    }
    status(engineLabel + position.depth);
  } catch (error) {
    if (live === task) engineFailure(error, statusId);
  } finally {
    if (live === task) live = null;
  }
}

function reviewClass(node, before, after, previousBest, runnersUp, index) {
  const timeClass = gameTimeClass(gameHeaders);
  const side = node.move.color;
  const isChessCom = sourcePool(gameHeaders) === 'chesscom';
  const ownRating = isChessCom
    ? recordedRating(gameHeaders[side === 'w' ? 'WhiteElo' : 'BlackElo'])
    : null;
  const opponentRating = isChessCom
    ? recordedRating(gameHeaders[side === 'w' ? 'BlackElo' : 'WhiteElo'])
    : null;
  const ratingDifference = ownRating !== null && opponentRating !== null
    ? ownRating - opponentRating
    : null;
  const loss = expectedPointsLoss(before, after, side, ratingDifference, timeClass) * 100;
  const actual = uci(node.move);
  const accepted = acceptedMove(node.coach, actual);
  const opening = root.fen === new Chess().fen() && loss < 5 &&
    isOpeningTheoryNode(node, isOpeningPosition);
  let sacrificeEvidence = null;
  if (accepted && !node.forced) {
    if (node.move.piece === 'p') {
      const playedLine = runnersUp.find(line => line.depth === before.depth &&
        !hasBoundedScore(line) && line.pv?.[0] === actual);
      sacrificeEvidence = analyzePromotionSacrifice(Chess, node, playedLine);
      // A fresh search after the move can expose a different legal defence.
      if (!sacrificeEvidence.qualifies && after.depth === before.depth &&
          !hasBoundedScore(after) && after.pv?.length >= 4) {
        sacrificeEvidence = analyzePromotionSacrifice(Chess, node, { pv: [actual, ...after.pv] });
      }
    } else if (['n', 'b', 'r', 'q'].includes(node.move.piece)) {
      sacrificeEvidence = analyzePieceSacrifice(Chess, node);
    }
  }
  return classifyReviewMove({
    side: node.move.color,
    before,
    after,
    actual,
    bestMove: previousBest,
    accepted,
    chanceLost: node.chanceLost,
    opening,
    alternatives: runnersUp,
    sacrificeEvidence,
    timeClass,
    ratingDifference,
    searchHistory: node.coach?.searchHistory || null,
    searchComplexity: node.coach?.searchComplexity || null,
  });
}
function stopReview(resumeLive = true) {
  if (!review) return;
  review.controller.abort();
  review = null;
  $('review-btn').textContent = 'Revisar';
  $('review-progress').hidden = true;
  $('report-status').textContent = 'Revisão interrompida.';
  if (resumeLive && tab === 'lines') queueLive();
}

const deepReviewCache = new Map();
const reviewCacheLimit = 512;
const recentReviewPositions = new Map();

async function runReview(onProgress) {
  const path = mainPath();
  if (path.length < 2 || review) return;
  stopLive();
  const task = { controller: new AbortController() };
  review = task;
  const { depth } = analysisLimits(setting('engine-mode'), 'review', setting('review-depth'), 3);
  const progress = $('review-progress');
  progress.hidden = false;
  progress.max = path.length;
  progress.value = 0;
  $('review-btn').textContent = 'Parar';
  $('report-status').textContent = 'Iniciando Stockfish 19…';
  for (const node of path) { node.classification = null; node.accuracy = null; node.coach = null; node.chanceLost = null; node.scoreBounded = false; }
  render();
  let auxiliaryEngine = null;
  let abortAuxiliary = null;
  let completed = false;
  try {
    const { engine, profile, cache } = await useEngine(text => { if (review === task) $('report-status').textContent = text + '…'; });
    if (review !== task) return;
    readyEngine();

    const commands = path.slice(1).map(node => uci(node.move));
    const searchBaseIndexes = new Array(path.length);
    let searchBaseIndex = 0;
    for (const [index, node] of path.entries()) {
      if (index > 0 && isIrreversibleTransition(path[index - 1], node)) searchBaseIndex = index;
      searchBaseIndexes[index] = searchBaseIndex;
    }

    // A multithreaded Lite engine already uses the phone's CPU for each position.
    // Only add a second review worker when the selected Lite build is single-threaded.
    const uncachedPositions = path.reduce((count, node) =>
      count + (!node.terminal && !reviewLinesFor(node.reviewData, cache, depth, 3) ? 1 : 0), 0);
    const useParallelLite = !batchWorker && setting('engine-mode') === 'lite' &&
      profile.threads === 1 && !profile.native && liteReviewWorkerCount() > 1 &&
      uncachedPositions >= 8;
    // Fewer expensive DOM rebuilds keep the main thread responsive while both
    // WebAssembly workers are using CPU time on mobile devices.
    const renderInterval = useParallelLite ? 240 : 100;
    let auxiliaryStart = null;
    let auxiliaryReady = false;
    if (useParallelLite) {
      const candidate = new Engine('lite');
      auxiliaryEngine = candidate;
      abortAuxiliary = () => candidate.dispose();
      task.controller.signal.addEventListener('abort', abortAuxiliary, { once: true });

      // Do not make the user wait for a second WASM download/initialization.
      // The primary engine starts reviewing immediately while this one loads.
      auxiliaryStart = candidate.start().then(auxiliaryProfile => {
        if (review !== task || task.controller.signal.aborted) return null;
        if (auxiliaryProfile.file !== profile.file ||
            auxiliaryProfile.version !== profile.version ||
            auxiliaryProfile.hash !== profile.hash) {
          throw new Error('O segundo motor Lite não corresponde ao motor principal.');
        }
        auxiliaryReady = true;
        return candidate;
      }).catch(() => {
        candidate.dispose();
        if (auxiliaryEngine === candidate) auxiliaryEngine = null;
        // The second worker is optional. The primary engine keeps reviewing.
        return null;
      });
    }

    const positionResults = new Array(path.length);
    const gradedMoves = new Set();
    let completedPositions = 0;
    let nextPaint = 0;

    const gradeWhenReady = moveIndex => {
      if (moveIndex <= 0 || moveIndex >= path.length || gradedMoves.has(moveIndex)) return;
      if (!positionResults[moveIndex - 1] || !positionResults[moveIndex]) return;
      const before = path[moveIndex - 1];
      const node = path[moveIndex];
      gradeMove(node, before.lines, before.best, moveIndex, before.searchHistory);
      gradedMoves.add(moveIndex);
    };

    // Pull-based scheduling avoids leaving one worker with a much slower
    // half of the game. Each worker still searches sequentially, preserving its
    // own transposition table between positions.
    let nextPositionIndex = 0;
    const reviewRange = async (worker, isPrimary = false) => {
      while (true) {
        const index = nextPositionIndex++;
        if (index >= path.length) {
          // If the primary worker consumed the whole queue before the optional
          // engine finished loading, cancel that download instead of waiting.
          if (isPrimary && auxiliaryEngine && !auxiliaryReady) {
            auxiliaryEngine.dispose();
            auxiliaryEngine = null;
          }
          return;
        }
        if (review !== task) return;

        const node = path[index];
        let result = node.terminal ? { lines: [node.terminal], best: null } : null;
        node.searchHistory = null;
        if (!result && reviewLinesFor(node.reviewData, cache, depth, 3)) {
          result = node.reviewData.result;
          node.searchHistory = node.reviewData.searchHistory || null;
        }
        const baseIndex = searchBaseIndexes[index];
        const baseFen = path[baseIndex].fen;
        const history = commands.slice(baseIndex, index);
        const signature = JSON.stringify([cache, baseFen, history, depth, 3]);
        if (!result) {
          const reused = recentReviewPositions.get(signature);
          if (reused) {
            result = reused.result;
            node.searchHistory = reused.searchHistory;
            node.reviewData = reused;
          }
        }
        if (!result) {
          const searchHistory = [];
          const raw = await worker.search(
            baseFen,
            history,
            depth,
            3,
            {
              signal: task.controller.signal,
              update: lines => {
                if (!Array.isArray(lines) || lines.length < 2 || !lines[0]?.pv?.[0]) return;
                searchHistory.push({
                  depth: lines[0].depth,
                  bestMove: lines[0].pv[0],
                  secondMove: lines[1]?.pv?.[0] || null,
                  thirdMove: lines[2]?.pv?.[0] || null
                });
              }
            },
          );
          if (!raw.lines.length) throw new Error('O motor não retornou uma avaliação.');
          result = { ...raw, lines: raw.lines.map(line => normalizeLine(line, node)) };
          node.searchHistory = searchHistory;
          node.reviewData = { depth, cache, multiPV:3, result, searchHistory };
          if (review === task && result.lines.length === 3 &&
              result.lines.every(line => line.depth >= depth && !hasBoundedScore(line))) {
            if (recentReviewPositions.size >= reviewCacheLimit) recentReviewPositions.delete(recentReviewPositions.keys().next().value);
            recentReviewPositions.set(signature, node.reviewData);
          }
        }
        if (review !== task) return;

        positionResults[index] = result;
        node.evaluation = result.lines[0];
        node.lines = result.lines;
        node.liveKey = null;
        node.best = result.best;
        node.depth = result.lines[0].depth;

        // Grade only after both adjacent positions have full-depth results.
        gradeWhenReady(index);
        gradeWhenReady(index + 1);

        completedPositions++;
        onProgress?.(completedPositions, path.length);

        const cursorReady = node === cursor ||
          (path[index + 1] === cursor && gradedMoves.has(index + 1));
        if (!batchWorker && (cursorReady || performance.now() >= nextPaint || completedPositions === path.length)) {
          progress.value = completedPositions;
          $('report-status').textContent = reviewStatus(getLanguage(), 'base', completedPositions, path.length);
          if (cursorReady) render();
          else if (tab === 'puzzles') renderPuzzles();
          else if (tab === 'report') renderChart();
          else if (tab === 'lines') renderHistory();
          nextPaint = performance.now() + renderInterval;
        }

        if (completedPositions % 16 === 0) {
          await new Promise(resolve => setTimeout(resolve, 0));
          if (review !== task) return;
        }
      }
    };

    try {
      const reviewTasks = [reviewRange(engine, true)];
      if (auxiliaryStart) {
        reviewTasks.push(auxiliaryStart.then(worker =>
          worker ? reviewRange(worker) : undefined
        ));
      }
      await Promise.all(reviewTasks);
    } catch (error) {
      task.controller.abort();
      throw error;
    }
    if (review !== task) return;

    // Every move must have a matching full-depth before/after pair.
    for (let index = 1; index < path.length; index++) gradeWhenReady(index);

    // Keep the first pass immutable: it remains the uniform-depth reference for
    // the study cache and optional community sample.
    const baselinePositions = positionResults.map((result, index) => {
      const resolved = result || (path[index]?.terminal
        ? { lines: [path[index].terminal], best: null }
        : null);
      return resolved ? { lines: resolved.lines, best: resolved.best } : null;
    });
    const communityPath = setting('community-data')
      ? path.map(node => ({ ...node }))
      : null;

    const mobileReview = isMobileReviewDevice();
    const moveBudget = Math.min(mobileReview ? 4 : 9,
      Math.max(1, Math.ceil((path.length - 1) * (mobileReview ? 0.08 : 0.15))));
    const criticalPlan = selectCriticalReanalysis(path, {
      maxMoves: moveBudget,
      maxPositions: mobileReview ? 8 : 18,
    });
    const deepDepth = Math.min(30, depth + 4);
    const deepPositionResults = new Map();
    const deepRecords = [];
    let deepSearchFailures = 0;

    if (criticalPlan.positions.length && deepDepth > depth) {
      progress.max = path.length + criticalPlan.positions.length;
      task.baseReady = true;
      if (!batchWorker && tab === 'report') renderReport();
      let nextCriticalPosition = 0;
      let completedCriticalPositions = 0;
      const deepWorkers = [engine];
      if (auxiliaryReady && auxiliaryEngine) deepWorkers.push(auxiliaryEngine);

      $('report-status').textContent =
        reviewStatus(getLanguage(), 'deep', 0, criticalPlan.positions.length, deepDepth);

      const deepenWithWorker = async worker => {
        while (true) {
          const queueIndex = nextCriticalPosition++;
          if (queueIndex >= criticalPlan.positions.length) return;
          if (review !== task) return;

          const index = criticalPlan.positions[queueIndex];
          const position = path[index];
          const history = commands.slice(searchBaseIndexes[index], index);
          const signature = JSON.stringify([cache, deepDepth, 3, path[searchBaseIndexes[index]].fen, history]);
          const searchHistory = [];
          try {
            const saved = deepReviewCache.get(signature);
            if (saved) {
              deepPositionResults.set(index, saved);
              continue;
            }
            const raw = await worker.search(
              path[searchBaseIndexes[index]].fen,
              history,
              deepDepth,
              3,
              {
                signal: task.controller.signal,
                update: lines => {
                  if (!Array.isArray(lines) || !lines.length || !lines[0]?.pv?.[0]) return;
                  const row = {
                    depth: lines[0].depth,
                    bestMove: lines[0].pv[0],
                    secondMove: lines[1]?.pv?.[0] || null,
                    thirdMove: lines[2]?.pv?.[0] || null,
                  };
                  const existing = searchHistory.findIndex(item => item.depth === row.depth);
                  if (existing >= 0) searchHistory[existing] = row;
                  else searchHistory.push(row);

                },
              },
            );
            const exactLines = raw.lines
              .map(line => normalizeLine(line, position))
              .filter(line => line.depth === deepDepth && !hasBoundedScore(line) &&
                Array.isArray(line.pv) && line.pv.length > 0 &&
                /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(line.pv[0]));
            if (exactLines.length) {
              const best = exactLines.some(line => line.pv[0] === raw.best)
                ? raw.best
                : exactLines[0].pv[0];
              const result = { best, lines: exactLines, searchHistory: searchHistory.sort((a, b) => a.depth - b.depth) };
              deepPositionResults.set(index, result);
              const expectedLines = Math.min(3, new Chess(position.fen).moves().length);
              if (review === task && exactLines.length === expectedLines) {
                if (deepReviewCache.size >= reviewCacheLimit) deepReviewCache.delete(deepReviewCache.keys().next().value);
                deepReviewCache.set(signature, result);
              }
            }
          } catch (error) {
            if (task.controller.signal.aborted) throw error;
            deepSearchFailures++;
            // A failed deeper search never invalidates the completed base review.
            if (worker === engine) {
              if (sharedEngine === engine) {
                sharedEngine = null;
                engineProfile = null;
              }
              engine.dispose();
            } else if (worker === auxiliaryEngine) {
              worker.dispose();
              auxiliaryEngine = null;
              auxiliaryReady = false;
            }
            return;
          } finally {
            if (review === task) {
              completedCriticalPositions++;
              progress.value = path.length + completedCriticalPositions;
              $('report-status').textContent =
                reviewStatus(getLanguage(), 'deep', completedCriticalPositions, criticalPlan.positions.length, deepDepth);
              onProgress?.(path.length + completedCriticalPositions, progress.max);
            }
          }
        }
      };

      await Promise.all(deepWorkers.map(deepenWithWorker));
      if (review !== task) return;

      for (const candidate of criticalPlan.moves) {
        const node = path[candidate.index];
        const before = deepPositionResults.get(candidate.index - 1);
        const after = node.terminal
          ? { best: null, lines: [node.terminal], searchHistory: [] }
          : deepPositionResults.get(candidate.index);
        if (!before?.lines?.length || !after?.lines?.length) continue;
        if (before.lines.some(line => line.depth !== deepDepth) ||
            (!node.terminal && after.lines.some(line => line.depth !== deepDepth))) continue;

        node.lines = after.lines;
        node.evaluation = after.lines[0];
        node.best = after.best;
        node.depth = after.lines[0].depth;
        node.searchHistory = after.searchHistory;
        gradeMove(node, before.lines, before.best, candidate.index, before.searchHistory);

        deepRecords.push({
          index: candidate.index,
          depth: deepDepth,
          reasons: candidate.reasons,
          before: {
            best: before.best,
            lines: before.lines,
            searchHistory: before.searchHistory,
          },
          after: {
            best: after.best,
            lines: after.lines,
            searchHistory: after.searchHistory,
          },
        });
      }
    }

    completed = true;
    if (setting('community-data')) {
      void enqueueCommunityReview(communityPath || path, gameHeaders, profile, depth, typeof originalPgn === 'string')
        .then(result => {
          if (result?.reason === 'queue-full') {
            toast(translate('Contribution queue full. Pending games are safe; this game was not added.'));
          } else if (profile?.native && result?.reason === 'not-eligible') {
            toast(translate('Native Stockfish 19 reviews stay on this device and are not added to community statistics yet.'));
          }
        })
        .catch(() => { /* Optional collection never blocks review. */ });
    }
    studyAnalysis = {
      version: cacheVersion,
      scoreBoundsVersion,
      depth,
      positions: baselinePositions,
      ...(deepRecords.length ? {
        deepReanalysis: { depth: deepDepth, moves: deepRecords },
      } : {}),
    };
    if (!batchWorker) scheduleStudy();
    const deepIncomplete = deepPositionResults.size < criticalPlan.positions.length || deepSearchFailures > 0;
    const deepSummary = deepRecords.length
      ? ' · ' + deepRecords.length + (deepRecords.length === 1
        ? ' lance aprofundado até '
        : ' lances aprofundados até ') + deepDepth +
        (deepIncomplete ? ' · busca adicional parcial' : '')
      : criticalPlan.moves.length
        ? ' · aprofundamento adicional não confirmado; avaliação base preservada'
        : '';
    $('report-status').textContent = 'Revisão concluída · profundidade ' + depth + deepSummary;
    readyEngine();
  } catch (error) {
    if (review === task) engineFailure(error, 'report-status');
  } finally {
    if (abortAuxiliary) task.controller.signal.removeEventListener('abort', abortAuxiliary);
    auxiliaryEngine?.dispose();
    if (review === task) {
      review = null;
      progress.hidden = true;
      $('review-btn').textContent = completed ? 'Revisar de novo' : 'Revisar';
      if (tab === 'lines') queueLive();
      if (!batchWorker) {
        if (completed) { render(); announceMate(); }
        else if (tab === 'puzzles') renderPuzzles();
        else if (tab === 'report') renderReport();
      }
    }
  }
  return completed;
}
function setSource(value) {
  source = value;
  remoteRequest?.abort();
  remoteRequest = null;
  $('submit').disabled = false;
  reportError();
  $('remote-games').replaceChildren();
  $('remote-games').hidden = true;
  const link = value === 'link';
  $('link-options').hidden = !link;
  const external = value === 'chesscom' || value === 'lichess';
  const input = $('game-input');
  const profile = readChessProfile();
  input.value = external && profile?.platform === value ? profile.username : '';
  input.classList.toggle('username', external || link);
  input.rows = external || link ? 1 : 4;
  input.placeholder = link ? 'https://www.chess.com/game/live/…' : value === 'pgn' ? '1. e4 e5 2. Nf3 Nc6 …' : value === 'fen' ?
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' : 'Nome de usuário';
  $('input-label').textContent = link ? 'Link da partida' : value === 'pgn' ? 'PGN da partida' : value === 'fen' ? 'FEN da posição' : 'Nome de usuário';
  $('submit-label').textContent = link ? 'Abrir link' : value === 'pgn' ? 'Analisar partida' : value === 'fen' ? 'Analisar posição' : 'Buscar partidas';
  $('file-btn').hidden = value !== 'pgn';
  $('example').hidden = external || link;
  $('example').querySelector('small').textContent = value === 'fen' ? 'Posição de exemplo' : 'Partida de exemplo';
  $('example').querySelector('strong').textContent = value === 'fen' ? 'Posição de meio-jogo' : 'Mate do Pastor';
  document.querySelectorAll('[data-source]').forEach(button => button.setAttribute('aria-pressed', button.dataset.source === value ? 'true' : 'false'));
}

function chessComImportError(error) {
  if (error.message === '404') return 'Usuário não encontrado.';
  if (error.message === '429') return 'O serviço limitou as consultas. Tente daqui a pouco.';
  if (error.name === 'TimeoutError' || error instanceof TypeError) return 'A consulta falhou. Você também pode importar um PGN.';
  if (error.message === 'Informe um nome de usuário válido.') return error.message;
  return 'O serviço está indisponível no momento.';
}

async function fetchLichessGames(username, signal) {
  if (!/^[A-Za-z0-9_-]{1,30}$/.test(username)) throw new Error('Informe um nome de usuário válido.');
  const account = encodeURIComponent(username.toLowerCase());
  async function request(url, headers) {
    const response = await fetch(url, { signal, headers });
    if (response.status === 404) throw new Error('Usuário não encontrado.');
    if (response.status === 429) throw new Error('O serviço limitou as consultas. Tente daqui a pouco.');
    if (!response.ok) throw new Error('O serviço está indisponível no momento.');
    return response;
  }
    const response = await request('https://lichess.org/api/games/user/' + account + '?max=12&pgnInJson=true&perfType=ultraBullet,bullet,blitz,rapid,classical,correspondence', { Accept: 'application/x-ndjson' });
    const games = (await response.text()).split(/\r?\n/).filter(Boolean).map(row => JSON.parse(row));
    return games.filter(game => game.pgn).map(game => ({
      pgn: game.pgn, white: game.players.white.user?.name || 'Brancas',
      black: game.players.black.user?.name || 'Pretas', timestamp: game.createdAt,
    }));
}

async function importGameLink(text, signal) {
  const link = parseGameLink(text);
  if (!link) throw new Error('Cole um link público de partida do Chess.com ou do Lichess.');
  let pgn;
  let account;
  if (link.platform === 'lichess') {
    const response = await fetch('https://lichess.org/game/export/' + link.id, {
      signal, headers: { Accept: 'application/x-chess-pgn' },
    });
    if (!response.ok) throw new Error('Não encontrei essa partida pública do Lichess.');
    pgn = await response.text();
  } else {
    const profile = readChessProfile();
    const player = $('link-account').value.trim() || (profile?.platform === 'chesscom' ? profile.username : '');
    const query = new URLSearchParams({ type: link.type, id: link.id });
    if (player) {
      account = player;
      query.set('account', player);
    }
    const response = await fetch('/api/import-pgn?' + query, { signal });
    if (response.status === 429) throw new Error('O serviço limitou as consultas. Tente daqui a pouco.');
    const result = await response.json().catch(() => null);
    if (!response.ok || !result) throw new Error(result?.error || 'Não foi possível consultar a partida.');
    pgn = result.pgn;
  }
  if (typeof pgn !== 'string' || !/^\s*\[/.test(pgn)) throw new Error('A partida não retornou um PGN válido.');
  if (!/\[Result\s+"(?:1-0|0-1|1\/2-1\/2)"\]/.test(pgn)) {
    throw new Error('Só dá para revisar pelo link depois que a partida termina.');
  }
  return { pgn, side: link.side, account };
}

async function submitImport(event) {
  event.preventDefault();
  if (!Chess) return;
  reportError();
  const text = $('game-input').value.trim();
  let pending;
  try {
    if (source === 'link' || (source === 'pgn' && parseGameLink(text))) {
      remoteRequest?.abort();
      pending = new AbortController();
      remoteRequest = pending;
      $('submit').disabled = true;
      $('submit-label').textContent = 'Buscando…';
      const game = await importGameLink(text, AbortSignal.any([pending.signal, AbortSignal.timeout(30000)]));
      if (remoteRequest === pending) { setGame(game, true); playSound('start'); }
      return;
    }
    if (source === 'pgn' || source === 'fen') {
      setGame({ [source]: text }, true);
      playSound('start');
      return;
    }
    remoteRequest?.abort();
    pending = new AbortController();
    remoteRequest = pending;
    $('submit').disabled = true;
    $('submit-label').textContent = 'Buscando…';
    if (source === 'chesscom') {
      const list = $('remote-games');
      const months = chessComMonths(text, pending.signal);
      const rows = [];
      const next = element('button', 'Mostrar mais partidas', 'mini');
      next.type = 'button';
      let shown = 0;
      let exhausted = false;
      function renderGame(game) {
        const button = element('button', undefined, 'game-option archive-import-game');
        button.type = 'button';
        const players = [game.white, game.black].map((name, index) => {
          const rating = index ? game.blackRating : game.whiteRating;
          return (index ? '♟ ' : '♙ ') + name + (Number.isFinite(rating) ? ' (' + rating + ')' : '');
        });
        const date = Number.isFinite(game.date) ? new Intl.DateTimeFormat(getLanguage(), { dateStyle: 'medium' }).format(game.date) : '';
        const lineup = element('span', undefined, 'archive-import-lineup');
        for (const player of players) lineup.append(element('strong', player));
        const outcome = element('span', game.result || '—', 'archive-import-result');
        const ownResult = game.data.side === 'w' ? '1-0' : '0-1';
        if (game.result) outcome.dataset.outcome = game.result === ownResult ? 'win'
          : game.result === '1/2-1/2' ? 'draw' : 'loss';
        const meta = element('small', [date, game.timeClass, formatChessComTimeControl(game.timeControl, getLanguage())].filter(Boolean).join(' · '), 'archive-import-meta');
        button.append(lineup, outcome, meta);
        if (game.opening) button.append(element('small', game.opening, 'archive-import-opening'));
        button.onclick = () => {
          try { setGame({ pgn: game.data.pgn, side: game.data.side, account: text }, true); playSound('start'); }
          catch { reportError('Esta partida não pôde ser importada.'); }
        };
        return button;
      }
      async function appendPage() {
        next.disabled = true;
        const target = shown + 12;
        while (rows.length <= target && !exhausted) {
          const month = await months.next();
          exhausted = month.done;
          if (!exhausted) rows.push(...month.value);
          if (rows.length >= target) break;
        }
        if (pending.signal.aborted) return;
        next.remove();
        list.append(...rows.slice(shown, target).map(renderGame));
        shown = Math.min(target, rows.length);
        if (!exhausted || shown < rows.length) list.append(next);
        next.disabled = false;
        if (!shown) reportError('Nenhuma partida de xadrez padrão encontrada.');
      }
      next.onclick = async () => {
        try { await appendPage(); }
        catch (error) {
          if (!pending.signal.aborted) {
            next.remove();
            reportError(chessComImportError(error));
          }
        }
      };
      list.replaceChildren();
      list.hidden = false;
      try { await appendPage(); }
      catch (error) { if (!pending.signal.aborted) reportError(chessComImportError(error)); }
      return;
    }
    const games = await fetchLichessGames(text, AbortSignal.any([pending.signal, AbortSignal.timeout(15000)]));
    if (remoteRequest !== pending) return;
    $('remote-games').hidden = false;
    $('remote-games').replaceChildren(...games.map(game => {
      const button = element('button', game.white + ' × ' + game.black + ' · ' + new Date(game.timestamp).toLocaleDateString(getLanguage()), 'game-option');
      button.type = 'button';
      button.onclick = () => {
        try { setGame({ pgn: game.pgn, account: text }, true); playSound('start'); } catch { reportError('Esta partida não pôde ser importada.'); }
      };
      return button;
    }));
    if (!games.length) reportError('Nenhuma partida de xadrez padrão encontrada.');
  } catch (error) {
    if (pending && remoteRequest !== pending) return;
    if (source === 'link' || (source === 'pgn' && parseGameLink(text))) reportError(error.name === 'TimeoutError' ? 'A consulta demorou demais. Você também pode importar o PGN.' : error.message);
    else if (source === 'pgn') reportError(!text ? error.message : 'PGN inválido. Confira a notação e tente de novo.');
    else if (source === 'fen') reportError(!text ? error.message : 'FEN inválido. Confira os campos da posição.');
    else reportError(error instanceof TypeError || error.name === 'TimeoutError' ? 'A consulta falhou. Você também pode importar um PGN.' : error.message);
  } finally {
    if (pending && remoteRequest === pending) {
      if (source !== 'chesscom') remoteRequest = null;
      $('submit').disabled = false;
      $('submit-label').textContent = source === 'link' ? 'Abrir link' : source === 'pgn' ? 'Analisar partida' : 'Buscar partidas';
    }
  }
}

function exportPgn() {
  if (cursor?.userEdited) {
    const branch = pathTo(cursor);
    const result = endResult(cursor) || '*';
    return exportStudyPgn(Chess, root.fen, gameHeaders, branch.map(node => node.move), result);
  }
  return mainPgn(mainPath());
}

function mainPgn(path) {
  return originalPgn ?? exportStudyPgn(Chess, root.fen, gameHeaders, path.slice(1).map(node => node.move), endResult(path.at(-1)) || '*');
}

async function copyText(text, confirmation) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const buffer = element('textarea');
      buffer.value = text;
      $('share').append(buffer);
      buffer.select();
      const copied = document.execCommand('copy');
      buffer.remove();
      if (!copied) throw new Error('clipboard denied');
    }
    toast(confirmation);
  } catch { toast('O navegador bloqueou o acesso à área de transferência.'); }
}

const archiveKey = 'livro-de-lances/arquivo/v1';
const cacheVersion = 2;
const scoreBoundsVersion = 1;

function studyFingerprint() {
  if (!studyId) {
    const { White, Black, Date, Site, Link } = gameHeaders;
    studyId = gameFingerprint(JSON.stringify([root.fen, mainPath().slice(1).map(node => uci(node.move)), White, Black, Date, Site, Link]));
  }
  return studyId;
}

function currentStudy() {
  const path = mainPath();
  const data = path.length === 1
    ? { fen: root.fen }
    : { pgn: mainPgn(path), ply: path.indexOf(chartSelectionFor(cursor, path)), ...(playerSide ? { side: playerSide } : {}) };
  const drills = {};
  for (const [index, node] of path.entries()) {
    const progress = puzzleProgress.get(node.id);
    if (!progress) continue;
    drills[index] = {
      lives: progress.lives, status: progress.status, hint: Boolean(progress.hint),
      attempts: progress.attempts || 0, answer: progress.result ? uci(progress.result.move) : null,
      hintUsed: Boolean(progress.hintUsed),
      ...(progress.schedule ? { schedule: progress.schedule } : {}),
    };
  }
  return {
    name: displayName('w') + ' × ' + displayName('b'),
    date: Date.now(), data, analysis: studyAnalysis,
    metrics: summarizeCurrentReview(path),
    accuracy: studyAnalysis ? { w: aggregateGameAccuracy(path, 'w', gameTimeClass(gameHeaders)), b: aggregateGameAccuracy(path, 'b', gameTimeClass(gameHeaders)) } : undefined,
    side: reviewSide, drills, panel: tab === 'puzzles' ? 'puzzles' : 'report',
    puzzle: path.findIndex(node => node.id === activePuzzle?.node.id),
  };
}

async function persistStudy() {
  if (!root || !cursor) return;
  const entry = currentStudy();
  const id = await studyFingerprint();
  await putStudy({ ...entry, id });
}

function flushStudy() {
  if (!studyTimer) return;
  clearTimeout(studyTimer);
  studyTimer = null;
  return persistStudy().catch(() => {});
}

function scheduleStudy() {
  if (!studyAnalysis) return;
  clearTimeout(studyTimer);
  studyTimer = setTimeout(flushStudy, 200);
}

function validEngineResult(result) {
  return Array.isArray(result?.lines) && result.lines.length >= 1 && result.lines.length <= 3 &&
    (result.best === null || /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(result.best)) &&
    result.lines.every(line => line && ['cp', 'mate'].includes(line.type) &&
      Number.isFinite(line.value) && Number.isFinite(line.white) && Number.isFinite(line.depth) &&
      Array.isArray(line.pv) && line.pv.every(move => /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move)));
}

function restoreStudy(record, preservePly = false) {
  const path = mainPath();
  const saved = record?.analysis;
  if (saved?.version !== cacheVersion || !Array.isArray(saved.positions) ||
      saved.positions.length !== path.length || !saved.positions.every(validEngineResult)) {
    return false;
  }
  if (saved.scoreBoundsVersion !== scoreBoundsVersion) {
    // Old cached scores did not preserve UCI bound flags. Do not reuse them as
    // exact analysis, but retain any saved puzzle progress before re-analysis.
    for (const [index, node] of path.entries()) {
      const progress = record.drills?.[index];
      if (progress) puzzleProgress.set(node.id, createPuzzleState(node, progress));
    }
    return false;
  }
  studyId = Promise.resolve(record.id);
  studyAnalysis = saved;
  for (const [index, node] of path.entries()) {
    const result = saved.positions[index];
    node.lines = result.lines;
    node.evaluation = result.lines[0];
    node.best = result.best;
    node.depth = node.evaluation.depth;
    if (index) gradeMove(node, path[index - 1].lines, path[index - 1].best, index);
    const progress = record.drills?.[index];
    if (progress && isTrainingMove(node)) puzzleProgress.set(node.id, createPuzzleState(node, progress));
  }

  const deepSaved = saved.deepReanalysis;
  if (Number.isInteger(deepSaved?.depth) && Array.isArray(deepSaved.moves)) {
    for (const item of deepSaved.moves) {
      const index = item?.index;
      if (!Number.isInteger(index) || index < 1 || index >= path.length ||
          !validEngineResult(item.before) || !validEngineResult(item.after) ||
          item.before.lines.some(line => line.depth !== deepSaved.depth)) continue;
      const node = path[index];
      if (node.terminal) {
        if (item.after.lines.some(line => line.depth !== 0)) continue;
      } else if (item.after.lines.some(line => line.depth !== deepSaved.depth)) {
        continue;
      }

      node.lines = item.after.lines;
      node.evaluation = item.after.lines[0];
      node.best = item.after.best;
      node.depth = node.evaluation.depth;
      node.searchHistory = item.after.searchHistory || null;
      gradeMove(node, item.before.lines, item.before.best, index,
        item.before.searchHistory || null);
    }
  }

  if (!preservePly && Number.isInteger(record.data?.ply)) cursor = path[record.data.ply] ?? root;
  if (['all', 'w', 'b'].includes(record.side)) reviewSide = record.side;
  reviewMode = cursor === root ? 'summary' : 'guided';
  const deepCount = Array.isArray(saved.deepReanalysis?.moves)
    ? saved.deepReanalysis.moves.length
    : 0;
  $('report-status').textContent = 'Revisão salva · profundidade ' + (Number(saved.depth) || '—') +
    (deepCount ? ' · ' + deepCount + (deepCount === 1
      ? ' lance aprofundado até '
      : ' lances aprofundados até ') + saved.deepReanalysis.depth : '');
  $('review-btn').textContent = 'Reanalisar';
  if (!preservePly && record.panel === 'puzzles' && path[record.puzzle]?.move && isPlayerTrainingMove(path[record.puzzle])) {
    startPuzzle(path[record.puzzle]);
    setTab('puzzles');
  } else {
    setTab('report');
  }
  return true;
}

async function openSavedReview(explicitPly) {
  const currentRoot = root;
  $('report-status').textContent = 'Buscando revisão salva…';
  const id = await studyFingerprint().catch(() => null);
  const record = id ? await getStudy(id).catch(() => null) : null;
  if (root !== currentRoot || review || studyAnalysis) return;
  if (!record || !restoreStudy(record, explicitPly)) runReview();
}


async function archiveEntriesForTools() {
  await flushStudy();
  const stored = await listStudies().catch(() => []);
  const legacy = readLocal(archiveKey, []);
  const compatibleLegacy = Array.isArray(legacy) ? legacy.filter(validStudy) : [];
  return mergeStudies(stored, compatibleLegacy);
}

async function exportFullArchive() {
  try {
    const entries = await archiveEntriesForTools();
    const serialized = createArchiveBackup(entries);
    const blob = new Blob([serialized], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = element('a');
    link.href = url;
    link.download = 'move-by-move-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(entries.length + ' revisões exportadas com análises e progresso dos puzzles.');
  } catch (error) {
    toast(error.message || 'Não foi possível criar o backup.');
  }
}

async function importFullArchive(file) {
  if (!file) return;
  if (file.size > MAX_ARCHIVE_BACKUP_BYTES) {
    toast('O backup ultrapassa o limite de 64 MB.');
    return;
  }
  try {
    const parsed = parseArchiveBackup(await file.text());
    const existing = await archiveEntriesForTools();
    const merged = mergeStudies(existing, parsed.studies);
    for (const record of merged) await putStudy(record);
    await renderArchive();
    toast(parsed.studies.length + ' revisões verificadas. O arquivo local foi atualizado.');
  } catch (error) {
    toast(error.message || 'Não foi possível importar o backup. Nenhuma revisão foi importada.');
  }
}


async function renderPlayerHistoryPanel(target = $('archive-history-content'), ownProfile = false) {
  target.replaceChildren(element('p', 'Calculando evolução a partir das revisões salvas…', 'muted'));
  const entries = await archiveEntriesForTools();
  const username = readChessProfile()?.username?.trim().toLowerCase();
  const history = summarizePlayerHistory(entries, Chess, ownProfile ? { username, ownSide: true } : {});
    target.replaceChildren();
  target.append(element('p',
    'As estatísticas usam somente partidas revisadas e salvas neste navegador. Jogadores são agrupados pelo nome do cabeçalho PGN, que não é uma identidade verificada.',
    'archive-panel-note'
  ));
  if (!history.players.length) {
    target.append(element('p', 'Ainda não há partidas com análises compatíveis. Conclua e salve algumas revisões para começar o histórico.', 'muted'));
    return;
  }
  if (!ownProfile) target.append(element('p',
    history.eligibleGames + ' partidas incluídas · ' + history.skippedGames + ' sem dados suficientes ou compatíveis.',
    'archive-panel-summary'
  ));
  for (const player of history.players) {
    const card = element('article', undefined, 'history-player-card');
    const heading = element('div', undefined, 'history-player-heading');
    heading.append(element('strong', player.name), element('span',
      player.games + (player.games === 1 ? ' partida' : ' partidas'),
      'history-game-count'
    ));
    card.append(heading);
    const rate = player.errorRate === null ? '—' : (player.errorRate * 100).toFixed(1).replace('.', ',') + '%';
    const best = player.bestMoveRate === null ? '—' : (player.bestMoveRate * 100).toFixed(1).replace('.', ',') + '%';
    const stats = element('div', undefined, 'history-player-stats');
    const decisions = element('div', undefined, 'history-stat');
    const errors = element('div', undefined, 'history-stat');
    const bestMoves = element('div', undefined, 'history-stat');
    decisions.append(element('small', 'Decisões avaliadas'), element('strong', String(player.decisions)));
    errors.append(element('small', 'Imprecisões e erros'), element('strong', rate));
    bestMoves.append(element('small', 'Melhores lances'), element('strong', best));
    stats.append(decisions, errors, bestMoves);
    card.append(stats);
    if (player.games < 3 || player.decisions < 30) {
      card.append(element('p', 'Amostra curta: são necessárias pelo menos 3 partidas e 30 decisões para destacar uma tendência.', 'history-sample-note'));
    } else {
      const phases = element('div', undefined, 'history-phases');
      phases.append(element('strong', 'Fases com mais erros'));
      for (const phase of ['opening', 'middlegame', 'endgame']) {
        const item = player.phases[phase];
        const pct = item.decisions ? item.errors / item.decisions * 100 : 0;
        const line = element('div', undefined, 'history-phase-row');
        line.append(element('span', phase === 'opening' ? 'Abertura' : phase === 'middlegame' ? 'Meio-jogo' : 'Final'));
        const track = element('div', undefined, 'history-bar-track');
        const fill = element('div', undefined, 'history-bar-fill');
        fill.style.width = Math.max(0, Math.min(100, pct)) + '%';
        track.append(fill);
        line.append(track, element('small', item.decisions ? pct.toFixed(1).replace('.', ',') + '%' : '—'));
        phases.append(line);
      }
      card.append(phases);
    }
    if (player.months.length) {
      const trend = element('div', undefined, 'history-trend');
      trend.append(element('strong', 'Evolução mensal da taxa de erro'));
      const bars = element('div', undefined, 'history-month-bars');
      for (const month of player.months) {
        const pct = month.errorRate === null ? 0 : month.errorRate * 100;
        const column = element('div', undefined, 'history-month-column');
        const bar = element('div', undefined, 'history-month-bar');
        bar.style.height = Math.max(3, Math.min(100, pct)) + '%';
        bar.title = pct.toFixed(1) + '% · ' + month.games + ' partidas';
        column.append(bar, element('small', month.month.slice(5)));
        bars.append(column);
      }
      trend.append(bars);
      const [previous, latest] = player.months.slice(-2);
      if (previous && latest && [previous, latest].every(month => month.games >= 3 && month.decisions >= 30)) {
        const pp = new Intl.NumberFormat(getLanguage(), { style: 'unit', unit: 'percent', signDisplay: 'always', maximumFractionDigits: 1 });
        if (previous.openingDecisions >= 15 && latest.openingDecisions >= 15) {
          const delta = latest.openingErrors / latest.openingDecisions -
            previous.openingErrors / previous.openingDecisions;
          trend.append(element('p', 'Abertura' + ' · ' + pp.format(delta * 100)));
        }
        trend.append(element('p', previous.month + ' → ' + latest.month + ' · ' +
          pp.format((latest.errorRate - previous.errorRate) * 100)));
      }
      card.append(trend);
    }
    target.append(card);
  }
}

async function renderOpeningExplorerPanel() {
  const target = $('archive-openings-content');
  target.replaceChildren(element('p', 'Contando aberturas nas partidas salvas…', 'muted'));
  const entries = await archiveEntriesForTools();
  const result = exploreSavedOpenings(entries, Chess, identifyOpening);
  target.replaceChildren();
  target.append(element('p',
    'Estatísticas calculadas somente a partir dos PGNs salvos neste navegador. Não representam a popularidade nem os resultados da população geral de jogadores.',
    'archive-panel-note'
  ));
  target.append(element('p',
    result.analyzedGames + ' partidas identificadas · ' + result.unidentifiedGames + ' sem abertura confirmada.',
    'archive-panel-summary'
  ));
  if (!result.openings.length) {
    target.append(element('p', 'Nenhuma abertura identificada ainda. Salve partidas com PGN para montar seu repertório estatístico.', 'muted'));
    return;
  }
  for (const opening of result.openings.slice(0, 25)) {
    const card = element('article', undefined, 'opening-explorer-card');
    const heading = element('div', undefined, 'opening-explorer-heading');
    heading.append(element('strong', opening.name), element('span', opening.eco ? 'ECO ' + opening.eco : ''));
    card.append(heading);
    card.append(element('p',
      opening.games + (opening.games === 1 ? ' partida' : ' partidas') + ' · ' +
      opening.scoredGames + ' resultados conhecidos',
      'opening-explorer-meta'
    ));
    if (opening.scoredGames) {
      card.append(element('p',
        'Pontuação das brancas: ' + opening.whiteScorePercent.toFixed(1).replace('.', ',') +
        '% · Pretas: ' + opening.blackScorePercent.toFixed(1).replace('.', ',') + '%',
        'opening-explorer-score'
      ));
    }
    if (opening.games < 3) card.append(element('small', 'Amostra pequena. Não tire conclusões sobre a qualidade da abertura.', 'history-sample-note'));
    if (opening.replies.length) {
      const replies = element('div', undefined, 'opening-replies');
      replies.append(element('strong', 'Continuações mais frequentes na coleção'));
      replies.append(element('p', opening.replies.map(reply =>
        reply.san + ' (' + reply.count + ')'
      ).join(' · ')));
      card.append(replies);
    }
    target.append(card);
  }
}

async function renderArchive() {
  const request = ++archiveRun;
  const target = $('archive-list');
  target.replaceChildren(element('p', 'Carregando arquivo…', 'muted'));
  const current = await listStudies().catch(() => []);
  if (request !== archiveRun) return;
  const archive = mergeStudies(current, []);
  const legacy = readLocal(archiveKey, []);
  const older = Array.isArray(legacy) ? legacy.filter(item => item?.data &&
    !archive.some(entry => entry.data?.pgn && entry.data.pgn === item.data.pgn || entry.data?.fen && entry.data.fen === item.data.fen)) : [];
  const games = [...archive, ...older];
  const count = (value, singular, plural) => value + ' ' + (value === 1 ? singular : plural);
  const drills = games.flatMap(entry => Object.values(entry.drills || {}));
  const solved = drills.filter(item => item?.status === 'solved').length;
  const attempts = drills.reduce((total, item) => total + (Number.isInteger(item?.attempts) ? item.attempts : 0), 0);
  const dueCount = games.reduce((total, entry) => total + dueTrainingDrills(entry).length, 0);
  $('archive-stats').textContent = games.length
    ? [count(games.length, 'partida salva', 'partidas salvas'), count(solved, 'puzzle resolvido', 'puzzles resolvidos'),
      count(attempts, 'tentativa', 'tentativas'),
      ...(dueCount ? [count(dueCount, 'revisão pendente', 'revisões pendentes')] : [])].join(' · ') : '';
  target.replaceChildren();
  if (!games.length) {
    target.append(element('p', 'As revisões concluídas aparecem aqui automaticamente.', 'muted'));
    return;
  }
  for (const game of games) {
    const dueItems = dueTrainingDrills(game);
    const button = element('button', undefined, 'game-option saved-game');
    button.type = 'button';
    const subtitle = dueItems.length
      ? dueItems.length + ' ' + (dueItems.length === 1 ? 'puzzle para revisar' : 'puzzles para revisar')
      : game.analysis ? 'Abrir revisão salva' : 'Abrir partida';
    button.append(element('span', game.name), element('small', subtitle, 'muted'));
    button.onclick = () => {
      try {
        setGame(game.data, false);
        if (validStudy(game) && restoreStudy(game)) {
          const dueNode = dueItems
            .map(item => mainPath()[item.index])
            .find(node => node && isPlayerTrainingMove(node));
          if (dueNode) {
            startPuzzle(dueNode);
            setTab('puzzles');
          } else {
            playSound('start');
          }
        } else if (game.data.pgn) {
          setTab('report');
          openSavedReview(true);
        } else {
          setTab('lines');
        }
        $('archive').close();
      } catch { toast('Não foi possível abrir essa partida.'); }
    };
    target.append(button);
  }
}

async function syncStudies() {
  if (cloudBusy) return;
  const code = $('cloud-code').value.trim().toLowerCase();
  const status = $('cloud-status');
  if (!validCode(code)) {
    status.textContent = 'Crie ou cole um código de sincronização válido.';
    return;
  }
  cloudBusy = true;
  $('cloud-sync').disabled = true;
  status.textContent = 'Sincronizando revisões…';
  try {
    await flushStudy();
    const local = await listStudies();
    const cached = await syncArchive(code);
    if (!cached?.length && code !== generatedSyncCode && code !== readLocal(syncCodeKey, '')) {
      status.textContent = 'Este código ainda não tem um arquivo. Sincronize primeiro no dispositivo em que ele foi criado.';
      return;
    }
    const merged = mergeStudies(local, Array.isArray(cached) ? cached : []);
    const prepared = prepareSyncArchive(merged);
    const synced = await syncArchive(code, prepared.entries);
    const remote = mergeStudies([], Array.isArray(synced) ? synced : []);
    for (const entry of remote) await putStudy(entry);
    writeLocal(syncCodeKey, code);
    const remoteIds = new Set(remote.map(entry => entry.id));
    const localOnly = merged.filter(entry => !remoteIds.has(entry.id)).length;
    status.textContent = 'Arquivo sincronizado · ' + remote.length + (remote.length === 1 ? ' partida na nuvem.' : ' partidas na nuvem.') +
      (localOnly ? ' ' + localOnly + (localOnly === 1 ? ' revisão ficou' : ' revisões ficaram') + ' somente neste navegador.' : '');
    renderArchive();
  } catch {
    status.textContent = 'Não foi possível sincronizar suas revisões.';
  } finally {
    cloudBusy = false;
    $('cloud-sync').disabled = false;
  }
}

function snapshotGame() {
  if (!root.children.length) return { fen: root.fen };
  const path = cursor?.userEdited ? [root, ...pathTo(cursor)] : mainPath();
  return { pgn: exportPgn(), ply: Math.max(0, path.indexOf(cursor)) };
}

function boardSquareAtPoint(clientX, clientY) {
  const target = document.elementFromPoint(clientX, clientY);
  const cell = target?.closest?.('[data-square]');
  return cell && $('board').contains(cell) ? cell.dataset.square : null;
}

function annotationColor(event) {
  if (event.altKey) return '#e6b84c';
  if (event.ctrlKey || event.metaKey) return '#45ad71';
  if (event.shiftKey) return '#5b9fe5';
  return '#e35a58';
}

function finishBoardMark(event) {
  const active = activeBoardMark;
  if (!active || active.pointerId !== event.pointerId) return;
  const destination = boardSquareAtPoint(event.clientX, event.clientY);
  activeBoardMark = null;
  try {
    if (destination) {
      const mark = destination === active.from
        ? { type: 'circle', from: active.from, to: null, color: active.color }
        : { type: 'arrow', from: active.from, to: destination, color: active.color };
      const duplicate = boardMarks.findIndex(item =>
        item.type === mark.type && item.from === mark.from && item.to === mark.to && item.color === mark.color);
      if (duplicate >= 0) boardMarks.splice(duplicate, 1);
      else {
        boardMarks.push(mark);
        if (boardMarks.length > 32) boardMarks.shift();
      }
    }
  } finally {
    try { $('board').releasePointerCapture(event.pointerId); } catch { /* Capture may already be released. */ }
    renderScore();
  }
}

function cancelBoardMark(event) {
  if (!activeBoardMark || activeBoardMark.pointerId !== event.pointerId) return;
  activeBoardMark = null;
  renderScore();
}

function bindEvents() {
  for (const key of REVIEW_CHART_MARKERS) { const item=element('span',undefined,'chart-key-item class-'+key); item.append(badge(key),document.createTextNode(CLASSIFICATIONS[key][1])); $('chart-key').append(item); }
  for (const [id, name] of Object.entries({ first: 'first', prev: 'prev', play: 'play', next: 'next', last: 'last', flip: 'flip', export: 'share', 'mate-icon': 'mate' })) {
    $(id).replaceChildren(icon(name));
  }

  document.addEventListener('pointerdown', () => unlockSound(setting('sound-enabled')), { passive: true });
  document.addEventListener('keydown', () => unlockSound(setting('sound-enabled')));
  document.addEventListener('fullscreenchange', syncBoardTools);
  $('fullscreen').onclick = toggleFullscreen;
  $('jump-to-panel').onclick = () => $('tab-' + tab).focus();
  $('jump-to-board').onclick = () => $('board').querySelector('[tabindex="0"]')?.focus();
  $('sound').onclick = () => {
    const control = $('sound-enabled');
    control.checked = !control.checked;
    unlockSound(control.checked);
    control.dispatchEvent(new Event('change'));
  };
  function selectBoardSquare(square) {
    if (boardMarks.length) {
      boardMarks = [];
      renderScore();
    }
    if (square) selectSquare(square);
  }
  $('board').addEventListener('click', event => {
    if (suppressBoardClick && event.detail) {
      suppressBoardClick = false;
      event.preventDefault();
      return;
    }
    const square = event.target.closest('[data-square]')?.dataset.square;
    selectBoardSquare(square);
  });
  $('board').addEventListener('contextmenu', event => event.preventDefault());
  $('board').addEventListener('pointerdown', event => {
    if (event.button === 2 && event.pointerType !== 'touch') {
      const origin = boardSquareAtPoint(event.clientX, event.clientY);
      if (!origin) return;
      event.preventDefault();
      event.stopPropagation();
      selected = null;
      activeBoardMark = { pointerId: event.pointerId, from: origin, to: origin, color: annotationColor(event) };
      try { $('board').setPointerCapture(event.pointerId); } catch { /* Pointer capture is an enhancement. */ }
      renderPieces();
      renderScore();
      return;
    }
    if (event.button !== 0 || activeBoardMark || activePieceDrag) return;
    suppressBoardClick = false;
    if (demo) return;
    const origin = boardSquareAtPoint(event.clientX, event.clientY);
    if (!origin) return;
    const position = shownPosition();
    const board = new Chess(position.fen);
    const piece = board.get(origin);
    if (!piece || piece.color !== board.turn() || position.terminal ||
        (tab === 'puzzles' && (activeChallenge()?.status !== 'active' || activeChallenge()?.reviewIndex !== activeChallenge()?.decisionIndex))) return;
    const sprite = liftSprite(origin);
    if (!sprite) return;
    const squareRect = $('board').querySelector('[data-square="'+origin+'"]')?.getBoundingClientRect();
    activePieceDrag = { pointerId: event.pointerId, from: origin, x: event.clientX, y: event.clientY,
      grabX: squareRect ? event.clientX - (squareRect.left + squareRect.width / 2) : 0,
      grabY: squareRect ? event.clientY - (squareRect.top + squareRect.height / 2) : 0, moved: false };
    showLegalTargets(origin);
    try { $('board').setPointerCapture(event.pointerId); } catch { /* Pointer capture is an enhancement. */ }
    renderScore();
  });
  $('board').addEventListener('pointermove', event => {
    if (activePieceDrag?.pointerId === event.pointerId) {
      const drag = activePieceDrag;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > 4) drag.moved = true;
      if (drag.moved) moveLiftedSprite(drag.from, event.clientX, event.clientY, drag.grabX, drag.grabY);
      return;
    }
    if (!activeBoardMark || activeBoardMark.pointerId !== event.pointerId) return;
    const destination = boardSquareAtPoint(event.clientX, event.clientY);
    if (destination && destination !== activeBoardMark.to) {
      activeBoardMark.to = destination;
      renderScore();
    }
  });
  $('board').addEventListener('pointerup', event => {
    if (activePieceDrag?.pointerId === event.pointerId) {
      const drag = activePieceDrag;
      activePieceDrag = null;
      const destination = boardSquareAtPoint(event.clientX, event.clientY);
      suppressBoardClick = true;
      releaseLiftedSprite(drag.from);
      try { $('board').releasePointerCapture(event.pointerId); } catch { /* Capture may already be released. */ }
      // A captured pointer's native click can target the board instead of its square.
      if (!drag.moved && destination === drag.from) {
        selectBoardSquare(destination);
        return;
      }
      selected = null;
      if (drag.moved) {
        if (destination) tryMove(drag.from, destination);
      }
      renderPieces();
      renderScore();
      return;
    }
    finishBoardMark(event);
  });
  $('board').addEventListener('pointercancel', event => {
    if (activePieceDrag?.pointerId === event.pointerId) {
      const drag = activePieceDrag; activePieceDrag = null;
      releaseLiftedSprite(drag.from); selected = null; renderPieces(); renderScore();
    }
    cancelBoardMark(event);
  });
  $('board').addEventListener('lostpointercapture', event => {
    if (activePieceDrag?.pointerId === event.pointerId) {
      const drag = activePieceDrag; activePieceDrag = null;
      releaseLiftedSprite(drag.from); selected = null; renderPieces(); renderScore();
    }
    cancelBoardMark(event);
  });
  $('board').addEventListener('keydown', event => {
    if (tab !== 'puzzles' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) return;
    const square = event.target.dataset.square;
    const delta = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!square || delta === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    const squares = Array.from($('board').children);
    const origin = squares.indexOf(event.target);
    if ((delta === -1 && origin % 8 === 0) || (delta === 1 && origin % 8 === 7)) return;
    const destination = squares[origin + delta];
    if (destination) {
      event.target.tabIndex = -1;
      destination.tabIndex = 0;
      destination.focus({ preventScroll: true });
    }
  });
  $('move-list').addEventListener('click', event => {
    const button = event.target.closest('[data-ply]');
    if (button) selectReviewMove(positions.get(Number(button.dataset.ply)));
  });
  $('chart').addEventListener('click', event => {
    const { width, left } = $('chart').getBoundingClientRect();
    const fraction = Math.max(0, Math.min(1, (event.clientX - left - CHART_INSET) / (width - 2 * CHART_INSET)));
    const nodes = mainPath();
    selectReviewMove(nodes[Math.round(fraction * (nodes.length - 1))]);
  });
  $('chart-markers').addEventListener('click', event => {
    const button = event.target.closest('[data-chart-ply]');
    if (!button) return;
    // When nearby points overlap, use the closest point to the pointer.
    // Keyboard activation still goes directly to the focused marker.
    let selected = button;
    if (event.detail) {
      const chart = $('chart').getBoundingClientRect();
      const x = event.clientX - chart.left;
      const y = event.clientY - chart.top;
      let nearest = Infinity;
      for (const candidate of $('chart-markers').children) {
        const dx = parseFloat(candidate.style.left) - x;
        const dy = parseFloat(candidate.style.top) - y;
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) continue;
        const distance = dx * dx + dy * dy;
        if (distance < nearest) {
          selected = candidate;
          nearest = distance;
        }
      }
    }
    const id = Number(selected.dataset.chartPly);
    selectReviewMove(positions.get(id));
    $('chart-markers').querySelector('[data-chart-ply="' + id + '"]')?.focus({ preventScroll: true });
  });
  $('first').onclick = () => goTo(root);
  $('prev').onclick = () => goTo(cursor.parent);
  $('next').onclick = () => goTo(preferred.get(cursor) || cursor.children[0]);
  $('last').onclick = () => goTo(linePath(cursor).at(-1));
  $('play').onclick = togglePlayback;
  $('flip').onclick = () => { flipped = !flipped; render(); };
  $('settings-btn').onclick = () => $('settings').showModal();
  $('nav-today').onclick = () => setTab('import');
  $('nav-puzzles').onclick = () => setTab('puzzles');
  $('nav-library').onclick = () => { renderArchive(); $('archive-history-panel').hidden = true; $('archive-openings-panel').hidden = true; $('archive').showModal(); };
  $('archive-export').onclick = exportFullArchive;
  $('archive-import').onclick = () => $('archive-import-file').click();
  $('archive-import-file').onchange = async event => {
    const file = event.target.files?.[0];
    try { await importFullArchive(file); }
    finally { event.target.value = ''; }
  };
  $('archive-history').onclick = async () => {
    const panel = $('archive-history-panel');
    panel.hidden = !panel.hidden;
    $('archive-openings-panel').hidden = true;
    if (!panel.hidden) await renderPlayerHistoryPanel();
  };
  $('archive-openings').onclick = async () => {
    const panel = $('archive-openings-panel');
    panel.hidden = !panel.hidden;
    $('archive-history-panel').hidden = true;
    if (!panel.hidden) await renderOpeningExplorerPanel();
  };
  $('export').onclick = () => $('share').showModal();
  $('review-btn').onclick = () => {
    if (review) { stopReview(); renderReport(); }
    else runReview();
  };
  $('choose-player-side').onclick = event => {
    const side = event.target.closest('button')?.value;
    if (!['w', 'b'].includes(side) || side === playerSide) return;
    playerSide = side;
    reviewSide = side;
    flipped = side === 'b';
    activePuzzle = null;
    render();
    scheduleStudy();
  };
  $('review-start').onclick = startGuidedReview;
  $('review-side').onchange = () => { reviewSide = $('review-side').value; renderReport(); scheduleStudy(); };
  $('review-overview-link').onclick = () => {
    stopPlayback();
    stopDemo();
    reviewMode = 'summary';
    render();
    $('review-summary').scrollTop = 0;
    $('review-heading').focus({ preventScroll: true });
  };
  $('practice-from-report').onclick = () => {
    const candidates = mainPath().filter(isPlayerTrainingMove);
    const next = candidates.find(node => (puzzleProgress.get(node.id)?.status ?? 'active') === 'active');
    if (next) startPuzzle(next);
    setTab('puzzles');
  };
  $('engine-toggle').onclick = () => {
    engineOn = !engineOn;
    $('engine-toggle').textContent = engineOn ? 'Pausar' : 'Retomar';
    $('engine-toggle').setAttribute('aria-pressed', String(engineOn));
    queueLive();
    renderLines();
  };
  $('import-form').onsubmit = submitImport;
  $('free-board').onclick = () => setTab('lines');
  $('example').onclick = () => {
    $('game-input').value = source === 'pgn' ? EXAMPLE : 'r3k2r/pppq1ppp/2n5/3p4/3P4/2N2N2/PPPQ1PPP/R3K2R w KQkq - 0 1';
    $('import-form').requestSubmit();
  };
  $('file-btn').onclick = () => $('pgn-file').click();
  $('pgn-file').onchange = async event => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      if (file.size > 1024 * 1024) throw new Error('Use um arquivo PGN menor que 1 MB.');
      $('game-input').value = await file.text();
      $('import-form').requestSubmit();
    } catch (error) { reportError(error.message); }
    finally { event.target.value = ''; }
  };
  $('promotion').addEventListener('close', () => { pendingPromotion = null; });
  for (const name of TABS) $('tab-' + name).onclick = () => setTab(name);
  document.querySelector('.tabs').addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const index = TABS.indexOf(tab);
    const target = event.key === 'Home' ? 0 : event.key === 'End' ? TABS.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + TABS.length) % TABS.length;
    setTab(TABS[target]);
    $('tab-' + TABS[target]).focus();
  });
  for (const button of document.querySelectorAll('[data-source]')) button.onclick = () => setSource(button.dataset.source);
  const savedPrefs = readLocal(preferencesStorageKey, {});
  let migratedPrefs = false;
  if (savedPrefs['piece-set'] === 'atelier') {
    savedPrefs['piece-set'] = 'classicas';
    migratedPrefs = true;
  }
  if (migratedPrefs) {
    try { writeLocal(preferencesStorageKey, savedPrefs); } catch { /* Private mode. */ }
  }
  for (const id of PREFS) {
    const control = $(id);
    const value = savedPrefs[id];
    if (control.type === 'checkbox' && typeof value === 'boolean') control.checked = value;
    if (control.tagName === 'SELECT' && Array.from(control.options).some(option => option.value === String(value))) control.value = value;
    if (control.type === 'range' && Number.isFinite(Number(value))) control.value = String(Math.max(Number(control.min), Math.min(Number(control.max), Number(value))));
    control.onchange = () => {
      try { writeLocal(preferencesStorageKey, Object.fromEntries(PREFS.map(key => [key, setting(key)]))); } catch { /* Private mode. */ }
      if (id === 'sound-volume') {
        $('sound-volume-value').textContent = control.value + '%';
        setBoardVolume(setting('sound-enabled') ? setting('sound-volume') / 100 : 0);
      }
      if (id === 'sound-enabled') {
        unlockSound(setting('sound-enabled'));
        setBoardVolume(setting('sound-enabled') ? setting('sound-volume') / 100 : 0);
        syncBoardTools();
      }
      if (id === 'community-data') {
        saveCommunityConsent(control.checked);
        if (control.checked) void flushCommunityQueue();
      }
      if (id === 'engine-mode') {
        stopReview();
        stopLive();
        sharedEngine?.dispose();
        sharedEngine = null;
        engineProfile = null;
        try { localStorage.setItem(engineChoiceStorageKey, '1'); } catch { /* Storage is optional. */ }
        const mode = setting(id);
        syncEngine('idle', mode === 'full' ? 'Modo completo' : mode === 'economy' ? 'Modo econômico' : 'Modo leve');
        if (tab === 'lines') queueLive();
      }
        if (id === 'mate-enabled' && !control.checked) hideMate();
      render();
      if (tab === 'lines' && (id === 'multi-pv' || id === 'line-depth')) queueLive();
    };
  }
  $('sound-volume-value').textContent = setting('sound-volume') + '%';
  $('sound-volume').oninput = () => {
    $('sound-volume-value').textContent = $('sound-volume').value + '%';
    setBoardVolume(setting('sound-enabled') ? Number($('sound-volume').value) / 100 : 0);
  };
  syncBoardTools();
  if (!batchWorker && setting('community-data')) void flushCommunityQueue();
  $('copy-fen').onclick = () => copyText(cursor.fen, 'FEN copiado.');
  $('copy-pgn').onclick = () => copyText(exportPgn(), 'PGN copiado.');
  $('copy-link').onclick = () => {
    const url = new URL(location.href);
    url.hash = new URLSearchParams(snapshotGame()).toString();
    if (url.href.length > 20000) { toast('Esta partida é longa para um link. Exporte o PGN.'); return; }
    copyText(url.href, 'Link da partida copiado.');
  };
  $('download-pgn').onclick = () => {
    const address = URL.createObjectURL(new Blob([exportPgn()], { type: 'application/x-chess-pgn' }));
    const link = element('a');
    link.href = address;
    link.download = 'partida.pgn';
    link.click();
    setTimeout(() => URL.revokeObjectURL(address), 1000);
  };
  $('save-game').onclick = async () => {
    try {
      await persistStudy();
      $('share').close();
      toast('Partida salva no arquivo.');
    } catch { toast('Não foi possível salvar a partida neste navegador.'); }
  };
  $('cloud-code').value = readLocal(syncCodeKey, '');
  $('cloud-new').onclick = () => {
    generatedSyncCode = newSyncCode();
    $('cloud-code').value = generatedSyncCode;
    $('cloud-status').textContent = 'Código criado. Copie e guarde em segredo.';
  };
  $('cloud-copy').onclick = () => {
    const code = $('cloud-code').value.trim().toLowerCase();
    if (validCode(code)) copyText(code, 'Código copiado. Guarde-o em segredo.');
    else $('cloud-status').textContent = 'Crie ou cole um código de sincronização válido.';
  };
  $('cloud-sync').onclick = syncStudies;
  addEventListener('pagehide', flushStudy);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && fullscreenFallback) { fallbackFullscreen(false); return; }
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.('input, select, textarea, dialog, [role=tab]')) return;
    if (event.key === 'g' || event.key === 'G') { event.preventDefault(); toggleFullscreen(); return; }
    if (tab === 'puzzles') return;
    const action = {
      ArrowLeft: () => goTo(cursor.parent), ArrowRight: () => goTo(preferred.get(cursor) || cursor.children[0]),
      Home: () => goTo(root), End: () => goTo(linePath(cursor).at(-1)),
      f: () => $('flip').click(),
      ' ': event.target.closest?.('button, a') ? null : togglePlayback,
    }[event.key];
    if (action) { event.preventDefault(); action(); }
  });
  new ResizeObserver(() => {
    if (cursor) { renderScore(); renderChart(); }
  }).observe(document.querySelector('.workspace'));
}

function restoreFromLink() {
  const params = new URLSearchParams(location.hash.slice(1));
  const pgn = params.get('pgn');
  const fen = params.get('fen');
  if (!pgn && !fen) return;
  const side = params.get('side');
  try { setGame(pgn ? { pgn, ply: params.get('ply'), side: ['w', 'b'].includes(side) ? side : undefined } : { fen }, true); }
  catch { toast('O link contém uma partida ou posição inválida.'); }
}

try {
  for (const placeholder of document.querySelectorAll('[data-icon]')) placeholder.replaceWith(icon(placeholder.dataset.icon));
  $('submit').disabled = true;
  $('free-board').disabled = true;
  Chess = await loadChess();
  if (!batchWorker) await handleLichessOAuthCallback();
  bindEvents();
  if (batchWorker) {
    $('community-data').checked = false;
    $('sound-enabled').checked = false;
    let assigned = false;
    const send = payload => window.parent.postMessage({ batchReview: true, ...payload }, location.origin);
    addEventListener('message', async event => {
      if (event.origin !== location.origin || event.source !== window.parent || event.data?.type !== 'review-pgn' || assigned) return;
      assigned = true;
      batchSlots = Math.max(1, Math.min(10, Number(event.data.slots) || 1));
      batchSlot = Math.max(0, Math.min(batchSlots - 1, Number(event.data.slot) || 0));
      try {
        setGame({ pgn: event.data.pgn, side: event.data.side });
        const id = await studyFingerprint();
        const saved = await getStudy(id).catch(() => null);
        const depth = analysisLimits(setting('engine-mode'), 'review', setting('review-depth'), 3).depth;
        if (saved?.analysis?.depth < depth || !restoreStudy(saved)) {
          if (!await runReview((done, total) => send({ type: 'progress', done, total }))) throw new Error('review');
          await persistStudy();
        }
        send({ type: 'done', id });
      } catch {
        send({ type: 'error' });
      } finally {
        sharedEngine?.dispose();
      }
    });
    send({ type: 'ready' });
  } else {
  setGame();
  $('submit').disabled = false;
  $('free-board').disabled = false;
  const study = new URLSearchParams(location.search).get('study');
  const record = study ? await getStudy(study).catch(() => null) : null;
  if (record?.data?.pgn) {
    setGame(record.data, false);
    setTab('report');
    if (!restoreStudy(record)) void runReview();
  } else restoreFromLink();
  const section = new URLSearchParams(location.search).get('section');
  if (!record && section === 'library') $('nav-library').click();
  if (!record && section === 'puzzles') $('nav-puzzles').click();
  addEventListener('hashchange', restoreFromLink);
  }
} catch (error) {
  reportError(error.message);
  syncEngine('error', 'Indisponível');
  if (batchWorker) window.parent.postMessage({ batchReview: true, type: 'error' }, location.origin);
}
