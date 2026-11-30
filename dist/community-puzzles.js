const UCI = /^[a-h][1-8][a-h][1-8][qrbn]?$/;

function moveFromUci(value) {
  return {
    from: value.slice(0, 2),
    to: value.slice(2, 4),
    ...(value.length === 5 ? { promotion: value[4] } : {}),
  };
}

function lastMoveSquares(value) {
  return typeof value === 'string' && UCI.test(value)
    ? { from: value.slice(0, 2), to: value.slice(2, 4) }
    : null;
}

export function normalizeCommunityPuzzle(payload, ChessClass) {
  if (typeof ChessClass !== 'function') throw new TypeError('Chess engine is required.');
  const raw = payload?.puzzle && typeof payload.puzzle === 'object' ? payload.puzzle : payload;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Invalid puzzle response.');
  }

  const id = String(raw.id || '').trim();
  const fen = String(raw.fen || '').trim();
  const solution = Array.isArray(raw.solution) ? raw.solution : [];
  if (!/^[a-z0-9]{4,16}$/i.test(id)) throw new Error('Invalid puzzle ID.');
  if (!fen || fen.length > 120) throw new Error('Invalid puzzle position.');
  if (!solution.length || solution.length > 40 || solution.some(move => typeof move !== 'string' || !UCI.test(move))) {
    throw new Error('Invalid puzzle solution.');
  }

  let board;
  try {
    board = new ChessClass(fen);
  } catch {
    throw new Error('Invalid puzzle position.');
  }
  if (board.isGameOver()) throw new Error('Puzzle position is already finished.');
  const solverColor = board.turn();
  for (const command of solution) {
    let move;
    try { move = board.move(moveFromUci(command)); } catch { move = null; }
    if (!move) throw new Error('Puzzle contains an illegal solution move.');
  }

  const rating = Number(raw.rating);
  if (!Number.isInteger(rating) || rating < 100 || rating > 4000) {
    throw new Error('Invalid puzzle rating.');
  }

  const themes = Array.isArray(raw.themes)
    ? [...new Set(raw.themes.filter(theme => typeof theme === 'string' && /^[a-zA-Z][a-zA-Z0-9]{0,39}$/.test(theme)))]
      .slice(0, 20)
    : [];

  return {
    id,
    fen,
    lastMove: lastMoveSquares(raw.lastMove),
    rating,
    plays: Number.isInteger(Number(raw.plays)) && Number(raw.plays) >= 0
      ? Number(raw.plays)
      : null,
    themes,
    solution: [...solution],
    solverColor,
  };
}

function refreshExpectedMove(state, ChessClass) {
  if (state.status !== 'active') return;
  const command = state.solution[state.solutionIndex];
  if (!command) return;
  const board = new ChessClass(state.position.fen);
  let move;
  try { move = board.move(moveFromUci(command)); } catch { move = null; }
  if (!move) {
    state.status = 'failed';
    return;
  }
  state.node = {
    move,
    parent: { fen: state.position.fen },
    coach: { best: command, choices: [{ pv: state.solution.slice(state.solutionIndex) }] },
    chanceLost: null,
  };
}

export function createCommunityPuzzleState(puzzle, ChessClass) {
  if (!puzzle || !Array.isArray(puzzle.solution) || !puzzle.solution.length) {
    throw new Error('A normalized puzzle is required.');
  }
  const state = {
    ...puzzle,
    source: 'lichess',
    position: {
      fen: puzzle.fen,
      move: puzzle.lastMove ? { ...puzzle.lastMove } : null,
      terminal: null,
      communityPuzzle: true,
    },
    solutionIndex: 0,
    status: 'active',
    lives: 3,
    attempts: 0,
    lastAttempt: null,
    lastFeedback: null,
    wrongSquare: null,
    hint: false,
    result: null,
    reviewIndex: 0,
    decisionIndex: 0,
    node: null,
  };
  refreshExpectedMove(state, ChessClass);
  if (!state.node) throw new Error('Puzzle does not have a playable first move.');
  return state;
}

export function applyCommunityPuzzleMove(state, command, ChessClass) {
  if (!state || state.source !== 'lichess' || state.status !== 'active') {
    return { kind: 'inactive', moves: [] };
  }
  const board = new ChessClass(state.position.fen);
  let played;
  try { played = board.move(moveFromUci(command)); } catch { played = null; }
  if (!played) return { kind: 'illegal', moves: [] };

  state.attempts += 1;
  const expected = state.solution[state.solutionIndex];
  const acceptsAnyMate = state.themes.includes('mateIn1') && board.isCheckmate();
  if (command !== expected && !acceptsAnyMate) {
    state.lives = Math.max(0, state.lives - 1);
    state.lastAttempt = played.san;
    state.lastFeedback = 'wrong';
    state.wrongSquare = played.to;
    if (!state.lives) state.status = 'failed';
    return { kind: 'wrong', moves: [played] };
  }

  const playedMoves = [played];
  state.solutionIndex += 1;
  if (board.isCheckmate() || board.isDraw()) {
    state.solutionIndex = state.solution.length;
  } else if (state.solutionIndex < state.solution.length) {
    const replyCommand = state.solution[state.solutionIndex];
    let reply;
    try { reply = board.move(moveFromUci(replyCommand)); } catch { reply = null; }
    if (!reply) {
      state.status = 'failed';
      state.lastFeedback = 'invalid';
      return { kind: 'invalid', moves: playedMoves };
    }
    playedMoves.push(reply);
    state.solutionIndex += 1;
  }

  state.position.fen = board.fen();
  state.position.move = playedMoves.at(-1);
  state.wrongSquare = null;
  state.lastAttempt = null;
  state.lastFeedback = 'correct';
  if (state.solutionIndex >= state.solution.length || board.isGameOver()) {
    state.status = 'solved';
    state.result = { move: playedMoves.at(-1) };
  } else {
    refreshExpectedMove(state, ChessClass);
  }
  return { kind: 'correct', moves: playedMoves, solved: state.status === 'solved' };
}

export function communityPuzzleSolutionSan(puzzle, ChessClass) {
  if (!puzzle || !Array.isArray(puzzle.solution)) return '';
  const board = new ChessClass(puzzle.fen);
  const san = [];
  for (const command of puzzle.solution) {
    let move;
    try { move = board.move(moveFromUci(command)); } catch { move = null; }
    if (!move) break;
    san.push(move.san);
  }
  return san.join(' ');
}
