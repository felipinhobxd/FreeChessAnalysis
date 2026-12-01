import { hasBoundedScore, exactScoreLines } from './engine-score.js';
import { analyzePieceSacrifice } from './brilliant-analysis.js';
const values = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const decode = uci => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
const command = move => move.from + move.to + (move.promotion || '');
const sideScore = (score, sign) => !score ? null : score.type === 'mate'
  ? Math.sign(Number(score.white) || 0) * sign * 10000
  : sign * Number(score.white ?? score.value ?? 0);

function inspectLine(Chess, fen, pv, side) {
  const board = new Chess(fen);
  const moves = [];
  let material = 0;
  let capturedMajor = false;
  let givesCheck = false;
  let promotes = false;
  let mate = false;
  for (const uci of (pv || []).slice(0, 12)) {
    let move;
    try { move = board.move(decode(uci)); } catch { break; }
    const ours = move.color === side;
    if (move.captured) {
      material += (ours ? 1 : -1) * values[move.captured];
      if (ours && values[move.captured] >= 3) capturedMajor = true;
    }
    if (move.promotion) {
      material += (ours ? 1 : -1) * (values[move.promotion] - 1);
      if (ours) promotes = true;
    }
    if (ours && move.san.endsWith('+')) givesCheck = true;
    moves.push(move);
    if (move.san.endsWith('#')) {
      mate = ours;
      break;
    }
  }
  return { moves, material, capturedMajor, givesCheck, promotes, mate };
}

function mateDistance(score, sign) {
  return score?.type === 'mate' && sideScore(score, sign) > 0 && Number.isFinite(score.value)
    ? Math.abs(score.value) : null;
}

// The position is immediately after the attacker's move. To prove a mate in
// two, every legal defense must leave at least one immediate mating reply.
export function shortMateAfter(Chess, fen, distance) {
  if (distance !== 1 && distance !== 2) return false;
  const board = new Chess(fen);
  if (board.isCheckmate()) return true;
  if (distance === 1) return false;
  const replies = board.moves({ verbose: true });
  return replies.length > 0 && replies.every(reply =>
    new Chess(reply.after).moves().some(san => san.endsWith('#')));
}

function missedMate(Chess, best, after, actualLine, candidate, move, sign) {
  const distance = mateDistance(best, sign);
  if (!distance || move.san.endsWith('#')) return null;
  const afterMate = mateDistance(after, sign);
  const alternativeMate = mateDistance(actualLine, sign);
  const playedDistance = Math.min(alternativeMate ?? Infinity, afterMate === null ? Infinity : afterMate + 1);
  const short = distance <= 2;
  if (short) {
    if (!shortMateAfter(Chess, candidate.moves[0].after, distance)) return null;
    if (shortMateAfter(Chess, move.after, distance)) return null;
  } else if (best.depth < 12 || (after.depth > 0 && after.depth < 10)) {
    return null;
  }
  if (Number.isFinite(playedDistance)) {
    // For longer sequences demand a verified principal variation and a
    // meaningful delay. A one-move difference deeper in the search can flip.
    if (playedDistance <= distance || (!short && (!candidate.mate || playedDistance - distance < 2))) return null;
    return { kind: 'faster-mate', distance, playedDistance,
      reason: 'Havia mate em ' + distance + '. Depois do lance, o motor aponta mate em ' + (playedDistance - 1) + '.' };
  }
  if (short || candidate.mate || (after.depth >= 10 && sideScore(best, sign) - sideScore(after, sign) >= 1200)) {
    return { kind: 'mate', distance, reason: 'Havia mate forçado em ' + distance + '.' };
  }
  return null;
}

function discoveredMajorAttacks(Chess, fen, move, side) {
  if (!move?.from || !move?.to || !move.after) return [];
  const before = new Chess(fen);
  const after = new Chess(move.after);
  const enemy = side === 'w' ? 'b' : 'w';
  const discoveries = [];

  for (const [square, target] of boardSquares(after.fen())) {
    if (target.color !== enemy || !['q', 'r'].includes(target.type)) continue;
    const previousAttackers = new Set(before.attackers(square, side));
    const attacker = after.attackers(square, side).find(from => {
      if (from === move.to || previousAttackers.has(from)) return false;
      return ['b', 'r', 'q'].includes(after.get(from)?.type ?? ' ');
    });
    if (attacker) discoveries.push({ square, piece: target.type, attacker });
  }
  return discoveries;
}

function newlyCreatedLineTactics(Chess, fen, side, previousFen) {
  const enemy = side === 'w' ? 'b' : 'w';
  const values = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
  const inspect = positionFen => {
    const pieces = boardSquares(positionFen);
    const found = [];
    for (const [attackerSquare, attacker] of pieces) {
      if (attacker.color !== side) continue;
      let directions = [];
      if (attacker.type === 'b' || attacker.type === 'q') {
        directions.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
      }
      if (attacker.type === 'r' || attacker.type === 'q') {
        directions.push([1, 0], [-1, 0], [0, 1], [0, -1]);
      }
      for (const [df, dr] of directions) {
        let first = null;
        for (let step = 1; step < 8; step++) {
          const file = attackerSquare.charCodeAt(0) - 97 + df * step;
          const rank = Number(attackerSquare[1]) + dr * step;
          if (file < 0 || file > 7 || rank < 1 || rank > 8) break;
          const square = 'abcdefgh'[file] + rank;
          const piece = pieces.get(square);
          if (!piece) continue;
          if (piece.color === side) break;
          if (!first) {
            first = { square, piece };
            continue;
          }
          if (piece.color !== enemy) break;
          const frontValue = values[first.piece.type] || 0;
          const backValue = values[piece.type] || 0;
          let motif = null;
          if (piece.type === 'k' || (backValue >= 5 && backValue > frontValue)) {
            motif = 'pin';
          } else if (['k', 'q', 'r'].includes(first.piece.type) &&
              frontValue > backValue && backValue >= 3) {
            motif = 'skewer';
          }
          if (motif) {
            found.push({
              motif,
              attacker: attackerSquare,
              front: { square: first.square, piece: first.piece.type },
              back: { square, piece: piece.type },
            });
          }
          break;
        }
      }
    }
    return found;
  };

  const beforeKeys = new Set(inspect(previousFen).map(item =>
    [item.motif, item.attacker, item.front.square, item.back.square].join(':')
  ));
  return inspect(fen).filter(item =>
    !beforeKeys.has([item.motif, item.attacker, item.front.square, item.back.square].join(':'))
  );
}

function newlyForkedTargets(Chess, fen, move, side) {
  if (!move?.from || !move?.to || !move.after) return [];
  const before = new Chess(fen);
  const after = new Chess(move.after);
  const enemy = side === 'w' ? 'b' : 'w';
  const targets = [];
  const priority = { k: 100, q: 9, r: 5, b: 3, n: 3 };

  for (const [square, piece] of boardSquares(after.fen())) {
    if (piece.color !== enemy || priority[piece.type] < 3) continue;
    const attackedByMovedPiece = after.attackers(square, side).includes(move.to);
    const wasAttackedByMovedPiece = before.attackers(square, side).includes(move.from);
    if (!attackedByMovedPiece || wasAttackedByMovedPiece) continue;
    targets.push({ square, piece: piece.type });
  }

  const checksKing = targets.some(target => target.piece === 'k') &&
    (move.san?.includes('+') || move.san?.includes('#'));
  const materialTargetValue = targets.reduce((total, target) =>
    total + (target.piece === 'q' ? 9 : target.piece === 'r' ? 5 : target.piece === 'b' || target.piece === 'n' ? 3 : 0), 0);
  const kingAndPiece = checksKing && targets.some(target => target.piece !== 'k');
  // Two minor pieces (3+3), a rook plus a minor, or any stronger pair
  // can form a meaningful fork. A checking king fork remains sufficient.
  if (targets.length < 2 || (!kingAndPiece && materialTargetValue < 6)) return [];
  return targets;
}

const TACTICAL_PIECE_NAMES = Object.freeze({
  k: 'rei', q: 'dama', r: 'torre', b: 'bispo', n: 'cavalo', p: 'peão'
});

function tacticalMotifInLine(Chess, moves, side) {
  for (let index = 0; index < moves.length; index += 1) {
    const move = moves[index];
    const beforeFen = move?.before;
    if (move?.color !== side || !beforeFen || !move.after) continue;

    const fork = newlyForkedTargets(Chess, beforeFen, move, side);
    if (fork.length) {
      return {
        motif: 'fork',
        targets: fork,
        linePly: index + 1,
        reason: move.san + ' criava um garfo sobre ' + fork.map(target =>
          TACTICAL_PIECE_NAMES[target.piece] + ' em ' + target.square
        ).join(' e ') + '.'
      };
    }

    const lineTactics = newlyCreatedLineTactics(Chess, move.after, side, beforeFen);
    if (lineTactics.length) {
      const tactic = lineTactics[0];
      const frontName = TACTICAL_PIECE_NAMES[tactic.front.piece];
      const backName = TACTICAL_PIECE_NAMES[tactic.back.piece];
      if (tactic.motif === 'pin') {
        const absolute = tactic.back.piece === 'k';
        return {
          motif: 'pin',
          targets: [tactic.front, tactic.back],
          linePly: index + 1,
          reason: absolute
            ? move.san + ' criava uma cravada absoluta: ' + frontName + ' em ' +
              tactic.front.square + ' ficava alinhado com o rei em ' + tactic.back.square + '.'
            : move.san + ' cravava o ' + frontName + ' em ' + tactic.front.square +
              ' contra a peça mais valiosa em ' + tactic.back.square + '.'
        };
      }
      return {
        motif: 'skewer',
        targets: [tactic.front, tactic.back],
        linePly: index + 1,
        reason: move.san + ' criava um espeto: atacava o ' + frontName + ' em ' +
          tactic.front.square + ' e deixava o ' + backName + ' em ' + tactic.back.square + ' atrás dele.'
      };
    }

    const discoveries = discoveredMajorAttacks(Chess, beforeFen, move, side);
    if (discoveries.length) {
      const description = discoveries.map(target =>
        TACTICAL_PIECE_NAMES[target.piece] + ' em ' + target.square
      ).join(' e ');
      return {
        motif: 'discovered-attack',
        targets: discoveries,
        linePly: index + 1,
        reason: move.san + ' revelava um ataque descoberto sobre ' + description + '.'
      };
    }
  }
  return null;
}

// A defender-removal motif is only reported when the PV proves the whole
// sequence: the target was attacked by us, its sole defender was captured,
// the opponent's reply did not restore protection, and our next move took it.
function removedDefenderInLine(Chess, moves, side) {
  const enemy = side === 'w' ? 'b' : 'w';
  const value = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };

  for (let index = 0; index + 2 < moves.length; index += 1) {
    const removal = moves[index];
    const followUp = moves[index + 2];
    if (removal?.color !== side || !removal.captured || !removal.before ||
        followUp?.color !== side || !followUp.before || !followUp.captured) continue;

    let before;
    let replyPosition;
    try {
      before = new Chess(removal.before);
      replyPosition = new Chess(followUp.before);
    } catch {
      continue;
    }
    const defenderSquare = removal.to;
    const defendersPiece = before.get(defenderSquare);
    if (!defendersPiece || defendersPiece.color !== enemy ||
        defendersPiece.type !== removal.captured) continue;

    for (const [targetSquare, target] of boardSquares(removal.before)) {
      if (target.color !== enemy || value[target.type] < 5 || targetSquare === defenderSquare) continue;
      const defenders = before.attackers(targetSquare, enemy);
      if (defenders.length !== 1 || defenders[0] !== defenderSquare) continue;
      if (!before.attackers(targetSquare, side).length) continue;

      const targetAfterReply = replyPosition.get(targetSquare);
      if (!targetAfterReply || targetAfterReply.color !== enemy || targetAfterReply.type !== target.type) continue;
      if (replyPosition.turn() !== side || followUp.to !== targetSquare || followUp.captured !== target.type) continue;
      if (replyPosition.attackers(targetSquare, enemy).length !== 0) continue;
      if (!replyPosition.attackers(targetSquare, side).length) continue;

      return {
        defender: { square: defenderSquare, piece: defendersPiece.type },
        target: { square: targetSquare, piece: target.type },
        linePly: index + 1
      };
    }
  }
  return null;
}

// A deflection motif is reported only when a legal PV proves that our
// move creates a new attack on the target's sole defender, the opponent moves
// that defender away, and our next move captures the now-undefended queen/rook.
function deflectedDefenderInLine(Chess, moves, side) {
  const enemy = side === 'w' ? 'b' : 'w';

  for (let index = 0; index + 2 < moves.length; index += 1) {
    const lure = moves[index];
    const reply = moves[index + 1];
    const followUp = moves[index + 2];
    if (lure?.color !== side || !lure.before || !lure.after ||
        reply?.color !== enemy || !reply.from || !reply.to || reply.from === reply.to ||
        followUp?.color !== side || !followUp.before || !followUp.captured) continue;

    let before;
    let afterLure;
    let afterReply;
    try {
      before = new Chess(lure.before);
      afterLure = new Chess(lure.after);
      afterReply = new Chess(followUp.before);
    } catch {
      continue;
    }

    const targetSquare = followUp.to;
    const target = before.get(targetSquare);
    const defender = before.get(reply.from);
    if (!target || target.color !== enemy || !['q', 'r'].includes(target.type) ||
        !defender || defender.color !== enemy || defender.type !== reply.piece ||
        reply.captured === target.type) continue;

    const originalDefenders = before.attackers(targetSquare, enemy);
    if (originalDefenders.length !== 1 || originalDefenders[0] !== reply.from) continue;
    if (!before.attackers(targetSquare, side).length) continue;

    const targetAfterLure = afterLure.get(targetSquare);
    if (targetAfterLure?.color !== enemy || targetAfterLure.type !== target.type) continue;

    const previousThreats = new Set(before.attackers(reply.from, side));
    const newThreat = afterLure.attackers(reply.from, side)
      .some(square => !previousThreats.has(square));
    if (!newThreat) continue;

    const targetAfterReply = afterReply.get(targetSquare);
    if (targetAfterReply?.color !== enemy || targetAfterReply.type !== target.type) continue;
    if (afterReply.turn() !== side ||
        afterReply.attackers(targetSquare, enemy).length !== 0 ||
        afterReply.attackers(targetSquare, side).length === 0) continue;
    if (followUp.captured !== target.type) continue;

    // inspectLine already replays the PV legally, but keep the final capture
    // check local so malformed or partial line records fail closed.
    let capture;
    try {
      capture = afterReply.move({
        from: followUp.from,
        to: followUp.to,
        ...(followUp.promotion ? { promotion: followUp.promotion } : {}),
      });
    } catch {
      capture = null;
    }
    if (!capture || capture.captured !== target.type) continue;

    return {
      defender: { square: reply.from, piece: defender.type },
      target: { square: targetSquare, piece: target.type },
      lureSan: lure.san,
      replyTo: reply.to,
      linePly: index + 1,
    };
  }
  return null;
}



// Attraction is only reported when our forcing move either checks the king
// or newly attacks the target, the opponent moves that same valuable piece
// onto a newly attacked square, and the next legal move captures it there.
function attractedPieceCapturedInLine(Chess, moves, side) {
  const enemy = side === 'w' ? 'b' : 'w';
  const eligible = new Set(['n', 'b', 'r', 'q']);

  for (let index = 0; index + 2 < moves.length; index += 1) {
    const lure = moves[index];
    const reply = moves[index + 1];
    const capture = moves[index + 2];
    if (lure?.color !== side || !lure.before || !lure.after ||
        reply?.color !== enemy || !reply.from || !reply.to || reply.from === reply.to ||
        capture?.color !== side || !capture.before || !capture.captured) continue;

    let before;
    let afterLure;
    let afterReply;
    try {
      before = new Chess(lure.before);
      afterLure = new Chess(lure.after);
      afterReply = new Chess(capture.before);
    } catch {
      continue;
    }

    const target = before.get(reply.from);
    const targetAfterLure = afterLure.get(reply.from);
    if (!target || target.color !== enemy || !eligible.has(target.type) ||
        target.type !== reply.piece ||
        targetAfterLure?.color !== enemy || targetAfterLure.type !== target.type) continue;
    if (afterLure.get(reply.to)) continue;

    const previousDestinationAttackers = new Set(before.attackers(reply.to, side));
    const newlyAttackedDestination = afterLure.attackers(reply.to, side)
      .some(square => !previousDestinationAttackers.has(square));
    if (!newlyAttackedDestination) continue;

    const previousTargetAttackers = new Set(before.attackers(reply.from, side));
    const newlyAttackedTarget = afterLure.attackers(reply.from, side)
      .some(square => !previousTargetAttackers.has(square));
    const forcingLure = lure.san?.endsWith('+') || lure.san?.endsWith('#') || newlyAttackedTarget;
    if (!forcingLure) continue;

    const attractedPiece = afterReply.get(reply.to);
    if (!attractedPiece || attractedPiece.color !== enemy || attractedPiece.type !== target.type) continue;
    if (afterReply.turn() !== side || capture.to !== reply.to || capture.captured !== target.type) continue;

    let verifiedCapture;
    try {
      verifiedCapture = afterReply.move({
        from: capture.from,
        to: capture.to,
        ...(capture.promotion ? { promotion: capture.promotion } : {}),
      });
    } catch {
      verifiedCapture = null;
    }
    if (!verifiedCapture || verifiedCapture.captured !== target.type) continue;

    return {
      target: { square: reply.to, piece: target.type },
      from: reply.from,
      lureSan: lure.san,
      replySan: reply.san,
      linePly: index + 1,
    };
  }
  return null;
}

// A trapped-piece motif requires board proof, not only a PV capture:
// after our move the attacked enemy piece has legal moves, but every legal
// escape can be captured immediately by a legal reply. The PV must then leave
// the piece in place and legally capture it on our next move.
function trappedPieceCapturedInLine(Chess, moves, side) {
  const enemy = side === 'w' ? 'b' : 'w';
  const eligible = new Set(['n', 'b', 'r', 'q']);

  for (let index = 0; index + 2 < moves.length; index += 1) {
    const setup = moves[index];
    const reply = moves[index + 1];
    const capture = moves[index + 2];
    if (setup?.color !== side || !setup.after ||
        reply?.color !== enemy || !reply.after ||
        capture?.color !== side || !capture.before ||
        !capture.captured || !capture.to) continue;

    let trappedPosition;
    let afterReply;
    try {
      trappedPosition = new Chess(setup.after);
      afterReply = new Chess(capture.before);
    } catch {
      continue;
    }
    if (afterReply.turn() !== side) continue;

    // The candidate must be the actual piece captured by this PV segment.
    // This avoids scanning every enemy piece in every intermediate position.
    const targetSquare = capture.to;
    const piece = trappedPosition.get(targetSquare);
    if (!piece || piece.color !== enemy || !eligible.has(piece.type) ||
        piece.type !== capture.captured) continue;
    if (!trappedPosition.attackers(targetSquare, side).length) continue;

    const stillThere = afterReply.get(targetSquare);
    if (!stillThere || stillThere.color !== enemy || stillThere.type !== piece.type) continue;

    const escapes = trappedPosition.moves({ square: targetSquare, verbose: true });
    // A piece with no legal moves may be pinned or immobilized; do not
    // confuse that with a demonstrated trapped-piece combination.
    if (!escapes.length) continue;

    let hasSafeEscape = false;
    for (const escape of escapes) {
      let afterEscape;
      let moved;
      try {
        afterEscape = new Chess(trappedPosition.fen());
        moved = afterEscape.move({
          from: escape.from,
          to: escape.to,
          ...(escape.promotion ? { promotion: escape.promotion } : {}),
        });
      } catch {
        moved = null;
      }
      if (!moved) continue;

      // Use legal captures, not pseudo-attacks. This avoids treating a
      // pinned attacker as proof that the destination is unsafe.
      const canBeCaptured = afterEscape.moves({ verbose: true }).some(candidate =>
        candidate.to === moved.to && candidate.captured === piece.type
      );
      if (!canBeCaptured) {
        hasSafeEscape = true;
        break;
      }
    }
    if (hasSafeEscape) continue;

    let verifiedCapture;
    try {
      verifiedCapture = afterReply.move({
        from: capture.from,
        to: capture.to,
        ...(capture.promotion ? { promotion: capture.promotion } : {}),
      });
    } catch {
      verifiedCapture = null;
    }
    if (!verifiedCapture || verifiedCapture.captured !== piece.type) continue;

    return {
      target: { square: targetSquare, piece: piece.type },
      setupSan: setup.san,
      linePly: index + 1,
    };
  }
  return null;
}

function forkReason(targets) {
  const names = { k: 'rei', q: 'dama', r: 'torre', b: 'bispo', n: 'cavalo' };
  const description = targets
    .map(target => names[target.piece] + ' em ' + target.square)
    .join(' e ');
  return 'O lance criava um garfo sobre ' + description +
    ', atacando duas peças importantes ao mesmo tempo.';
}

// Backward-compatible boolean wrapper around the bounded board-evidence detector.
export function goodPieceSacrifice(Chess, node) {
  return analyzePieceSacrifice(Chess, node).qualifies === true;
}

export function missedOpportunity(Chess, before, node) {
  const coach = node?.coach;
  if (!coach?.before || !coach.after || hasBoundedScore(coach.before) || hasBoundedScore(coach.after) ||
      coach.choices?.some(hasBoundedScore) || !node.move || node.forced) return null;
  const exactChoices = exactScoreLines(coach.choices);
  const side = node.move.color;
  const sign = side === 'w' ? 1 : -1;
  const played = command(node.move);
  const bestMove = coach.best || exactChoices[0]?.pv?.[0];
  if (!bestMove || bestMove === played || !exactChoices.some(line => line.pv?.[0] === bestMove)) return null;
  const best = exactChoices.find(line => line.pv?.[0] === bestMove) || coach.before;
  if (!best?.pv?.length) return null;
  const actualLine = exactChoices.find(line =>
    line.pv?.[0] === played && (line.depth || 0) >= (best.depth || 0) - 2);
  if (mateDistance(best, sign) === null &&
      (mateDistance(coach.after, sign) !== null || mateDistance(actualLine, sign) !== null)) return null;
  const bestScore = sideScore(best, sign);
  const afterScore = sideScore(coach.after, sign);
  const playedScore = actualLine ? sideScore(actualLine, sign) : afterScore;
  if (mateDistance(best, sign) === null && actualLine && bestScore - playedScore < 75) return null;
  const candidate = inspectLine(Chess, before.fen, best.pv, side);
  const first = candidate.moves[0];
  if (!first) return null;
  const base = { move: bestMove, san: first.san };
  if (mateDistance(best, sign) !== null) {
    const miss = missedMate(Chess, best, coach.after, actualLine, candidate, node.move, sign);
    return miss ? { ...base, ...miss } : null;
  }

  const beforeScore = sideScore(coach.before, sign);
  const lost = Math.max(0, Math.min(beforeScore - afterScore, bestScore - playedScore));
  const depth = Number(best.depth || coach.before.depth || 0);
  const afterDepth = Number(coach.after.depth || 0);
  if (depth >= 12 && afterDepth >= 10 && bestScore >= -175 && playedScore <= -300 && lost >= 325) {
    const removal = removedDefenderInLine(Chess, candidate.moves, side);
    if (removal) {
      return {
        ...base,
        kind: 'attack',
        motif: 'remove-defender',
        targets: [removal.defender, removal.target],
        linePly: removal.linePly,
        reason: 'A sequência removia o único defensor da ' +
          TACTICAL_PIECE_NAMES[removal.target.piece] + ' em ' + removal.target.square +
          ' e depois capturava a peça.'
      };
    }

    const deflection = deflectedDefenderInLine(Chess, candidate.moves, side);
    if (deflection) {
      return {
        ...base,
        kind: 'attack',
        motif: 'deflection',
        targets: [deflection.defender, deflection.target],
        linePly: deflection.linePly,
        reason: deflection.lureSan + ' criava uma ameaça contra o único defensor (' +
          TACTICAL_PIECE_NAMES[deflection.defender.piece] + ' em ' + deflection.defender.square +
          ') da ' + TACTICAL_PIECE_NAMES[deflection.target.piece] + ' em ' +
          deflection.target.square + '. Após o defensor se afastar para ' + deflection.replyTo +
          ', a sequência capturava a peça.'
      };
    }

    const attraction = attractedPieceCapturedInLine(Chess, candidate.moves, side);
    if (attraction) {
      return {
        ...base,
        kind: 'attack',
        motif: 'attraction',
        targets: [attraction.target],
        linePly: attraction.linePly,
        reason: attraction.lureSan + ' atraía ' +
          (['q', 'r'].includes(attraction.target.piece) ? 'a ' : 'o ') +
          TACTICAL_PIECE_NAMES[attraction.target.piece] + ' de ' + attraction.from +
          ' para ' + attraction.target.square + '. Após ' + attraction.replySan +
          ', a peça foi capturada na casa recém-atacada.'
      };
    }

    const trapped = trappedPieceCapturedInLine(Chess, candidate.moves, side);
    if (trapped) {
      return {
        ...base,
        kind: 'attack',
        motif: 'trapped-piece',
        targets: [trapped.target],
        linePly: trapped.linePly,
        reason: trapped.setupSan + ' prendia ' +
          (['q', 'r'].includes(trapped.target.piece) ? 'a ' : 'o ') +
          TACTICAL_PIECE_NAMES[trapped.target.piece] + ' em ' + trapped.target.square +
          ': todas as saídas legais permitiam captura, e a sequência venceu a peça.'
      };
    }

    const lineTactic = tacticalMotifInLine(Chess, candidate.moves, side);
    if (lineTactic) {
      return { ...base, kind: 'attack', ...lineTactic };
    }

  }

  const actual = inspectLine(Chess, node.fen ?? node.move.after, coach.after.pv || [], side);
  const forcing = candidate.givesCheck || candidate.promotes || candidate.mate;
  const netGain = candidate.material - Math.max(0, actual.material);
  const materialOpportunity = candidate.material >= 2.5 && (candidate.capturedMajor || candidate.promotes) && netGain >= 2;
  if (depth >= 10 && afterDepth >= 8 && beforeScore >= 125 && lost >= 150 && playedScore <= bestScore - 125 &&
      (materialOpportunity || (forcing && candidate.moves.length >= 3 && lost >= 190))) {
    if (materialOpportunity) {
      const captured = first.captured || candidate.moves.find(move => move.color === side && move.captured)?.captured;
      return { ...base, kind: 'piece', piece: captured || 'material',
        reason: 'Uma sequência forçada permitia ganhar material e manter o ganho após as melhores respostas.' };
    }
    return { ...base, kind: 'attack', reason: 'Havia uma sequência tática forçada que criava uma vantagem decisiva.' };
  }
  if (depth >= 14 && afterDepth >= 12 && bestScore >= 350 && playedScore <= 90 && lost >= 260 && best.pv.length >= 4) {
    return { ...base, kind: 'advantage', reason: 'A jogada desperdiçou uma vantagem decisiva que podia ser convertida.' };
  }
  return null;
}

function boardSquares(fen) {
  const result = new Map();
  const placement = String(fen || '').trim().split(/\s+/)[0] || '';
  const ranks = placement.split('/');
  if (ranks.length !== 8) return result;
  for (let row = 0; row < 8; row++) {
    let file = 0;
    for (const symbol of ranks[row]) {
      if (/[1-8]/.test(symbol)) {
        file += Number(symbol);
        continue;
      }
      if (!/[prnbqkPRNBQK]/.test(symbol) || file > 7) return new Map();
      result.set('abcdefgh'[file] + (8 - row), {
        type: symbol.toLowerCase(),
        color: symbol === symbol.toUpperCase() ? 'w' : 'b',
      });
      file++;
    }
    if (file !== 8) return new Map();
  }
  return result;
}

function pawnAttacksSquare(color, from, target) {
  const direction = color === 'w' ? 1 : -1;
  return Math.abs(from.charCodeAt(0) - target.charCodeAt(0)) === 1 &&
    Number(target[1]) - Number(from[1]) === direction;
}

function isPassedPawn(square, color, pieces) {
  const targetRank = Number(square[1]);
  const targetFile = square.charCodeAt(0);
  const enemy = color === 'w' ? 'b' : 'w';
  for (const [enemySquare, piece] of pieces) {
    if (piece.type !== 'p' || piece.color !== enemy) continue;
    const ahead = color === 'w'
      ? Number(enemySquare[1]) > targetRank
      : Number(enemySquare[1]) < targetRank;
    if (ahead && Math.abs(enemySquare.charCodeAt(0) - targetFile) <= 1) return false;
  }
  return true;
}

function isPawnSupported(square, color, pieces) {
  for (const [from, piece] of pieces) {
    if (piece.type === 'p' && piece.color === color && pawnAttacksSquare(color, from, square)) return true;
  }
  return false;
}

function isPawnAttacked(square, color, pieces) {
  const enemy = color === 'w' ? 'b' : 'w';
  for (const [from, piece] of pieces) {
    if (piece.type === 'p' && piece.color === enemy && pawnAttacksSquare(enemy, from, square)) return true;
  }
  return false;
}

function isOutpost(square, color, pieces) {
  const rank = Number(square[1]);
  const advanced = color === 'w' ? rank >= 5 : rank <= 4;
  const centralFile = 'cdef'.includes(square[0]);
  return advanced && centralFile &&
    isPawnSupported(square, color, pieces) &&
    !isPawnAttacked(square, color, pieces);
}

function filePawnCounts(pieces, file) {
  let white = 0;
  let black = 0;
  for (const [square, piece] of pieces) {
    if (square[0] !== file || piece.type !== 'p') continue;
    if (piece.color === 'w') white++;
    else black++;
  }
  return { w: white, b: black };
}

function rookFileTheme(square, color, pieces) {
  const rook = pieces.get(square);
  if (rook?.type !== 'r' || rook.color !== color) return null;
  const pawns = filePawnCounts(pieces, square[0]);
  if (pawns.w === 0 && pawns.b === 0) return 'Coluna aberta';
  if (pawns[color] === 0) return 'Coluna semiaberta';
  return null;
}

function pawnStructureTheme(move, beforePieces, afterPieces) {
  if (move.piece !== 'p') return null;
  const pawn = afterPieces.get(move.to);
  if (pawn?.type !== 'p' || pawn.color !== move.color) return null;

  const before = filePawnCounts(beforePieces, move.to[0])[move.color];
  const after = filePawnCounts(afterPieces, move.to[0])[move.color];
  if (after >= 2 && after > before) return 'Peões dobrados';

  const hasAdjacentPawn = pieces => [...pieces].some(([square, piece]) =>
    piece.type === 'p' && piece.color === move.color &&
    Math.abs(square.charCodeAt(0) - move.to.charCodeAt(0)) === 1
  );
  if (hasAdjacentPawn(beforePieces) && !hasAdjacentPawn(afterPieces)) {
    return 'Peão isolado';
  }
  return null;
}

function kingSquare(pieces, color) {
  for (const [square, piece] of pieces) {
    if (piece.type === 'k' && piece.color === color) return square;
  }
  return null;
}

function centerDistance(square) {
  if (!square) return Infinity;
  return Math.abs(square.charCodeAt(0) - 100.5) + Math.abs(Number(square[1]) - 4.5);
}

function createsOpposition(beforePieces, afterPieces, color) {
  const enemy = color === 'w' ? 'b' : 'w';
  const beforeOwn = kingSquare(beforePieces, color);
  const beforeEnemy = kingSquare(beforePieces, enemy);
  const afterOwn = kingSquare(afterPieces, color);
  const afterEnemy = kingSquare(afterPieces, enemy);
  const alignedOpposition = (a, b) => {
    if (!a || !b) return false;
    const sameLine = a[0] === b[0] || a[1] === b[1];
    const distance = Math.abs(a.charCodeAt(0) - b.charCodeAt(0)) +
      Math.abs(Number(a[1]) - Number(b[1]));
    return sameLine && distance >= 2 && distance % 2 === 0;
  };
  return alignedOpposition(afterOwn, afterEnemy) &&
    !alignedOpposition(beforeOwn, beforeEnemy);
}

function improvesCentralPressure(Chess, node, color) {
  const central = ['d4', 'e4', 'd5', 'e5'];
  if (central.includes(node.move.to)) return true;
  if (!Chess) return false;
  try {
    const before = new Chess(node.parent.fen);
    const after = new Chess(node.fen || node.move.after);
    return central.some(square =>
      after.attackers(square, color).length > before.attackers(square, color).length
    );
  } catch {
    return false;
  }
}

function hasTacticalContinuation(Chess, node) {
  const pv = node.coach?.choices?.[0]?.pv || [];
  if (!pv.length) return false;
  const board = new Chess(node.parent.fen);
  for (const uci of pv.slice(0, 5)) {
    let move;
    try { move = board.move(decode(uci)); } catch { break; }
    if (move.captured || move.promotion || move.san.includes('+') || board.isCheckmate()) return true;
  }
  return false;
}

export function aspectEvidence(node, phase, Chess = null) {
  const move = node?.move;
  if (!move || !node.parent || !node.coach) return new Map();

  const tags = new Map();
  const color = move.color;
  const beforePieces = boardSquares(node.parent.fen);
  const afterPieces = boardSquares(node.fen || move.after);
  if (!beforePieces.size || !afterPieces.size) return tags;

  const fromRank = Number(move.from[1]);
  const toRank = Number(move.to[1]);
  const homeRank = color === 'w' ? 1 : 8;
  const forward = color === 'w' ? toRank > fromRank : toRank < fromRank;
  const development = ['n', 'b'].includes(move.piece) &&
    fromRank === homeRank && forward;
  const castle = move.san.startsWith('O-O');
  const earlyQueen = move.piece === 'q' && phase === 'opening' &&
    Number(node.parent.fen.split(/\s+/)[5]) <= 6;
  const central = improvesCentralPressure(Chess, node, color);
  const pawn = afterPieces.get(move.to);
  const passedPawn = move.piece === 'p' && pawn?.type === 'p' &&
    pawn.color === color && isPassedPawn(move.to, color, afterPieces);
  const pawnStructure = pawnStructureTheme(move, beforePieces, afterPieces);
  const outpost = move.piece === 'n' && isOutpost(move.to, color, afterPieces);
  const fileTheme = move.piece === 'r' && move.from[0] !== move.to[0]
    ? rookFileTheme(move.to, color, afterPieces)
    : null;
  const opposition = phase === 'endgame' &&
    createsOpposition(beforePieces, afterPieces, color);
  const ownKingBefore = kingSquare(beforePieces, color);
  const ownKingAfter = kingSquare(afterPieces, color);
  const kingCentralized = phase === 'endgame' && move.piece === 'k' &&
    centerDistance(ownKingAfter) < centerDistance(ownKingBefore);
  const tactical = Boolean(
    node.chanceLost || move.captured || move.promotion ||
    move.san.includes('+') || move.san.includes('#') ||
    (Chess && hasTacticalContinuation(Chess, node) &&
      ['brilliant', 'great', 'best', 'excellent', 'inaccuracy', 'mistake', 'blunder'].includes(node.classification))
  );

  const set = (area, reason) => tags.set(area, reason);

  if (phase === 'opening') {
    if (node.classification === 'theory') {
      set('Abertura', 'Teoria de abertura');
    } else if (development) {
      set('Abertura', 'Desenvolvimento de peças');
    } else if (castle) {
      set('Abertura', 'Roque e segurança do rei');
    } else if (central) {
      set('Abertura', 'Disputa pelo centro');
    } else if (earlyQueen) {
      set('Abertura', 'Saída precoce da dama');
    }

    if (castle) set('Princípios', 'Segurança do rei');
    else if (development) set('Princípios', 'Desenvolvimento');
    else if (central) set('Princípios', 'Controle do centro');
    else if (earlyQueen) set('Princípios', 'Desenvolvimento antes de expor a dama');
  }

  if (tactical) {
    set('Táticas', node.chanceLost
      ? 'Oportunidade tática perdida'
      : move.promotion
        ? 'Promoção'
        : move.captured
          ? 'Captura e cálculo'
          : move.san.includes('#')
            ? 'Xeque-mate'
            : move.san.includes('+')
              ? 'Ataque com xeque'
              : 'Continuação tática');
  }

  if (phase === 'middlegame') {
    if (passedPawn) set('Estratégia', 'Avanço de peão passado');
    else if (outpost) set('Estratégia', 'Posto avançado protegido');
    else if (pawnStructure) set('Estratégia', pawnStructure);
    else if (fileTheme) set('Estratégia', fileTheme);
    if (central) set('Princípios', 'Pressão e ocupação do centro');
    else if (outpost) set('Princípios', 'Casa avançada protegida');
    else if (pawnStructure) set('Princípios', 'Estrutura de peões');
  }

  if (phase === 'endgame') {
    if (passedPawn) {
      set('Final', 'Peão passado');
      set('Princípios', 'Avanço do peão passado');
    } else if (move.piece === 'p' && pawn?.type === 'p' &&
      pawn.color === color &&
      (color === 'w' ? toRank >= 7 : toRank <= 2)) {
      set('Final', 'Peão avançado');
      set('Princípios', 'Avanço do peão');
    } else if (kingCentralized) {
      set('Final', 'Centralização do rei');
      set('Princípios', 'Atividade do rei');
    } else if (opposition) {
      set('Final', 'Oposição entre os reis');
      set('Princípios', 'Oposição');
    } else if (fileTheme) {
      set('Final', 'Atividade da torre em coluna aberta');
      set('Princípios', fileTheme);
    }
  }

  return tags;
}

const aspectPoints = {
  brilliant: 2.2,
  great: 1.8,
  excellent: 1.6,
  best: 1.45,
  theory: 1.35,
  good: 1,
  inaccuracy: 0,
  mistake: -.8,
  'chance-lost': -1.3,
  blunder: -2,
};

export function aspectGrade(nodes) {
  const scored = (nodes || []).filter(node =>
    node && Number.isFinite(aspectPoints[node.classification])
  );
  if (!scored.length) return null;
  const score = scored.reduce((sum, node) =>
    sum + aspectPoints[node.classification], 0
  ) / scored.length;
  const key = score >= 1.95 ? 'brilliant'
    : score >= 1.55 ? 'excellent'
      : score >= 1.2 ? 'great'
        : score >= .7 ? 'good'
          : score >= .1 ? 'inaccuracy'
            : score >= -.75 ? 'mistake' : 'blunder';
  return {
    key,
    score,
    count: scored.length,
    errors: scored.filter(node =>
      ['inaccuracy', 'mistake', 'blunder', 'chance-lost'].includes(node.classification)
    ).length,
    misses: scored.filter(node => node.classification === 'chance-lost').length,
  };
}
