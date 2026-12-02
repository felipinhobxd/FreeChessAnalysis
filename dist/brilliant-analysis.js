// Conservative, local board proof for a voluntary piece sacrifice.
// This is board evidence only; engine quality and position context are checked separately.
const VALUE = Object.freeze({ p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 });
const NON_PAWN = new Set(['n', 'b', 'r', 'q']);
const uci = move => move.from + move.to + (move.promotion || '');
const credit = move =>
  (move.captured ? VALUE[move.captured] : 0) +
  (move.promotion ? VALUE[move.promotion] - VALUE.p : 0);

function budgetExceeded(budget) {
  budget.nodes += 1;
  return budget.nodes > budget.maxNodes;
}

// Best legal material gain available through a capture exchange on one square.
// The side to move may decline the exchange when it has another legal move.
function exchangeGain(Chess, fen, square, budget) {
  const board = new Chess(fen);
  const key = board.fen().split(' ').slice(0, 4).join(' ') + ':' + square;
  if (budget.memo.has(key)) return budget.memo.get(key);
  if (budgetExceeded(budget)) return null;

  const legal = board.moves({ verbose: true });
  const captures = legal.filter(move => move.to === square && move.captured);
  if (!captures.length) {
    budget.memo.set(key, 0);
    return 0;
  }

  let best = legal.length > captures.length ? 0 : -Infinity;
  for (const move of captures) {
    const reply = exchangeGain(Chess, move.after, square, budget);
    if (reply === null) return null;
    best = Math.max(best, credit(move) - reply);
  }
  budget.memo.set(key, best);
  return best;
}

function bestLocalExchange(Chess, fen, budget) {
  const board = new Chess(fen);
  const targets = new Set(board.moves({ verbose: true })
    .filter(move => move.captured)
    .map(move => move.to));
  let best = 0;
  for (const square of targets) {
    const gain = exchangeGain(Chess, fen, square, budget);
    if (gain === null) return null;
    best = Math.max(best, gain);
  }
  return best;
}

// Look briefly beyond the offered square for a forcing counter-capture on another
// square. Quiet check evasions are included because a checked side cannot pass.
function shortCaptureGain(Chess, fen, plies, budget) {
  const board = new Chess(fen);
  const key = board.fen().split(' ').slice(0, 4).join(' ') + ':' + plies;
  if (budget.memo.has(key)) return budget.memo.get(key);
  if (budgetExceeded(budget)) return null;

  const legal = board.moves({ verbose: true });
  if (!legal.length) {
    budget.memo.set(key, 0);
    return 0;
  }
  const mustEvade = plies > 0 && board.isCheck();
  const candidates = legal.filter(move => move.captured || move.promotion || mustEvade);
  let best = legal.length > candidates.length ? 0 : -Infinity;

  for (const move of candidates) {
    const after = new Chess(move.after);
    const reply = plies > 0
      ? shortCaptureGain(Chess, move.after, plies - 1, budget)
      : bestLocalExchange(Chess, move.after, budget);
    if (reply === null) return null;
    best = Math.max(best, credit(move) - reply);
  }
  budget.memo.set(key, best);
  return best;
}

// Could the mover have played a DIFFERENT legal move and avoided this piece's
// material loss? This rejects forced moves and inherited hanging pieces.
function couldBeSaved(Chess, beforeFen, square, color, playedUci, budget) {
  const before = new Chess(beforeFen);
  const legal = before.moves({ verbose: true });
  for (const alternative of legal) {
    if (uci(alternative) === playedUci) continue;
    const after = new Chess(alternative.after);
    const target = alternative.from === square ? alternative.to : square;
    const remaining = after.get(target);
    if (!remaining || remaining.color !== color || remaining.type !== before.get(square)?.type) continue;

    const gain = exchangeGain(Chess, alternative.after, target, budget);
    if (gain === null) return null;
    if (gain <= credit(alternative)) return true;
  }
  return false;
}

// A piece offer is lasting only if at least one legal acceptance leaves a
// positive material investment after immediate recaptures and short refunds.
function hasLastingOffer(Chess, afterFen, square, playedCredit, budget) {
  const after = new Chess(afterFen);
  const accepts = after.moves({ verbose: true })
    .filter(move => move.to === square && move.captured);

  for (const capture of accepts) {
    const recovery = shortCaptureGain(Chess, capture.after, 3, budget);
    if (recovery === null) return null;
    if (credit(capture) - playedCredit - recovery > 0) {
      return {
        capturedBy: uci(capture),
        recoveredMaterial: recovery,
        netMaterialCost: credit(capture) - playedCredit - recovery
      };
    }
  }
  return false;
}

export function analyzePieceSacrifice(Chess, node) {
  const move = node?.move;
  if (!move || !NON_PAWN.has(move.piece) || move.promotion || node.forced) {
    return { qualifies: false, reason: 'not-a-voluntary-piece-move' };
  }

  const beforeFen = node.parent?.fen || move.before;
  const afterFen = node.fen || move.after;
  if (typeof beforeFen !== 'string' || typeof afterFen !== 'string') {
    return { qualifies: false, reason: 'missing-position' };
  }

  let before, after;
  try {
    before = new Chess(beforeFen);
    after = new Chess(afterFen);
  } catch {
    return { qualifies: false, reason: 'invalid-position' };
  }

  const side = move.color;
  if (before.turn() !== side || after.turn() === side) {
    return { qualifies: false, reason: 'inconsistent-turn' };
  }
  const offered = after.get(move.to);
  if (!offered || offered.color !== side || offered.type !== move.piece) {
    return { qualifies: false, reason: 'offered-piece-not-on-destination' };
  }

  const playedUci = uci(move);
  const materialCredit = credit(move);
  const exchangeBudget = { nodes: 0, maxNodes: 128, memo: new Map() };
  const recoveryBudget = { nodes: 0, maxNodes: 512, memo: new Map() };

  // Cheap prefilter: the opponent must have a legal capture of the moved piece.
  const immediateCapture = after.moves({ verbose: true })
    .some(candidate => candidate.to === move.to && candidate.captured === move.piece);
  if (!immediateCapture) {
    return { qualifies: false, reason: 'no-legal-offer-on-destination' };
  }

  const opponentGain = exchangeGain(Chess, afterFen, move.to, exchangeBudget);
  if (opponentGain === null) {
    return { qualifies: false, reason: 'exchange-budget-exhausted' };
  }
  if (opponentGain <= materialCredit) {
    return {
      qualifies: false,
      reason: 'offer-is-not-a-net-material-loss',
      nominalGain: opponentGain,
      materialCredit
    };
  }

  const canSave = couldBeSaved(
    Chess, beforeFen, move.from, side, playedUci, exchangeBudget
  );
  if (canSave === null) {
    return { qualifies: false, reason: 'save-check-budget-exhausted' };
  }
  if (!canSave) {
    return { qualifies: false, reason: 'no-alternative-saves-the-piece' };
  }

  const lasting = hasLastingOffer(
    Chess, afterFen, move.to, materialCredit, recoveryBudget
  );
  if (lasting === null) {
    return { qualifies: false, reason: 'recovery-budget-exhausted' };
  }
  if (!lasting) {
    return { qualifies: false, reason: 'short-capture-sequence-refunds-the-offer' };
  }

  return {
    qualifies: true,
    reason: 'voluntary-piece-offer-with-positive-unrecovered-material-cost',
    piece: move.piece,
    square: move.to,
    nominalGain: opponentGain,
    materialCredit,
    netMaterialCost: lasting.netMaterialCost,
    acceptingReply: lasting.capturedBy,
    recoveredMaterial: lasting.recoveredMaterial,
    exchangeNodes: exchangeBudget.nodes,
    recoveryNodes: recoveryBudget.nodes
  };
}

/**
 * Evidence of giving up a different piece to promote a pawn. Requires the
 * exact engine line for the played move and replays the capture and promotion.
 */
export function analyzePromotionSacrifice(Chess, node, playedLine) {
  const move = node?.move;
  const rejected = { qualifies: false, reason: 'no-verified-promotion-for-piece' };
  if (move?.piece !== 'p' || move.captured || move.promotion || node.forced ||
      playedLine?.pv?.[0] !== uci(move) || playedLine.pv.length < 5) return rejected;
  // Only a pawn entering its sixth rank can promote twice later.
  if (move.to[1] !== (move.color === 'w' ? '6' : '3')) return rejected;

  try {
    const board = new Chess(move.after);
    const play = index => {
      const step = playedLine.pv[index];
      return board.move({ from: step.slice(0, 2), to: step.slice(2, 4), promotion: step[4] });
    };
    const capture = play(1);
    if (!NON_PAWN.has(capture.captured)) return rejected;
    const advance = play(2);
    if (advance.from !== move.to || advance.piece !== 'p') return rejected;
    play(3);
    const promotion = play(4);
    if (promotion.from !== advance.to || promotion.piece !== 'p' || !promotion.promotion) return rejected;

    const budget = { nodes: 0, maxNodes: 128, memo: new Map() };
    if (couldBeSaved(Chess, move.before, capture.to, move.color, uci(move), budget) !== true) return rejected;
    return {
      qualifies: true,
      reason: 'promotion-for-a-voluntary-piece-offer',
      piece: capture.captured,
      square: capture.to,
      acceptingReply: uci(capture),
      promotion: uci(promotion),
    };
  } catch {
    return rejected;
  }
}
