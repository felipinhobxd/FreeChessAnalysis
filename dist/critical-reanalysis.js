import { hasBoundedScore } from './engine-score.js';

const CLASS_PRIORITY = Object.freeze({
  blunder: 120,
  'chance-lost': 116,
  mistake: 108,
  brilliant: 102,
  great: 98,
});

function scoreLoss(before, after, side) {
  if (!before || !after || before.type === 'mate' || after.type === 'mate' ||
      hasBoundedScore(before) || hasBoundedScore(after)) return null;
  const sign = side === 'w' ? 1 : -1;
  const first = Number(before.white ?? before.value);
  const second = Number(after.white ?? after.value);
  return Number.isFinite(first) && Number.isFinite(second)
    ? sign * (first - second)
    : null;
}

function searchInstability(history) {
  if (!Array.isArray(history)) return null;
  const rows = history
    .filter(row => Number.isFinite(row?.depth) &&
      typeof row.bestMove === 'string' && row.bestMove)
    .sort((a, b) => a.depth - b.depth);
  if (rows.length < 3) return null;

  const finalMove = rows.at(-1).bestMove;
  const finalDepth = rows.at(-1).depth;
  const firstFinal = rows.find(row => row.bestMove === finalMove);
  let switches = 0;
  for (let index = 1; index < rows.length; index++) {
    if (rows[index].bestMove !== rows[index - 1].bestMove) switches++;
  }

  return {
    switches,
    lateFinalMove: Boolean(firstFinal && finalDepth > 0 &&
      firstFinal.depth / finalDepth >= 0.65),
  };
}

/**
 * Choose move decisions whose classification/evidence is most likely to
 * benefit from a second, deeper search. Each selected move reserves its
 * before/after pair together, so the caller can compare equal-depth scores.
 */
export function selectCriticalReanalysis(path, {
  maxMoves = 9,
  maxPositions = 18,
} = {}) {
  if (!Array.isArray(path) || path.length < 2) {
    return { moves: [], positions: [] };
  }

  const moveLimit = Number.isFinite(Number(maxMoves))
    ? Math.max(0, Math.floor(Number(maxMoves))) : 9;
  const positionLimit = Number.isFinite(Number(maxPositions))
    ? Math.max(0, Math.floor(Number(maxPositions))) : 18;
  if (!moveLimit || !positionLimit) return { moves: [], positions: [] };

  const candidates = [];
  for (let index = 1; index < path.length; index++) {
    const node = path[index];
    const before = node?.coach?.before ?? path[index - 1]?.evaluation;
    const after = node?.coach?.after ?? node?.evaluation;
    if (!node?.move || !node.parent || typeof path[index - 1]?.fen !== 'string') continue;

    const reasons = [];
    let priority = 0;
    const classification = node.classification;
    const sign = node.move.color === 'w' ? 1 : -1;
    const beforeCp = before?.type === 'cp' ? Number(before.white ?? before.value) * sign : null;
    const afterCp = after?.type === 'cp' ? Number(after.white ?? after.value) * sign : null;
    const alreadyDecided = Number.isFinite(beforeCp) && Number.isFinite(afterCp) &&
      ((beforeCp >= 500 && afterCp >= 500) || (beforeCp <= -500 && afterCp <= -500));

    if (CLASS_PRIORITY[classification]) {
      const classPriority = alreadyDecided && ['blunder', 'mistake'].includes(classification)
        ? 72
        : CLASS_PRIORITY[classification];
      priority = Math.max(priority, classPriority);
      reasons.push('classification:' + classification);
    }

    const choices = node.coach?.choices ?? path[index - 1]?.lines ?? [];
    const bounded = node.scoreBounded || hasBoundedScore(before) ||
      hasBoundedScore(after) || (Array.isArray(choices) && choices.some(hasBoundedScore));
    if (bounded) {
      priority = Math.max(priority, 124);
      reasons.push('bounded-score');
    }

    if (before?.type === 'mate' || after?.type === 'mate') {
      priority = Math.max(priority, 112);
      reasons.push('mate-position');
    }

    if (!alreadyDecided && classification === 'inaccuracy') {
      priority = Math.max(priority, 94);
      reasons.push('boundary-inaccuracy');
    } else if (!alreadyDecided && classification === 'good' &&
        Number.isFinite(beforeCp) && Number.isFinite(afterCp) && beforeCp - afterCp >= 45) {
      priority = Math.max(priority, 86);
      reasons.push('boundary-good');
    }

    const history = node.coach?.searchHistory ??
      path[index - 1]?.searchHistory ?? node.searchHistory;
    const instability = searchInstability(history);
    if (instability?.switches >= 2) {
      priority = Math.max(priority, 88);
      reasons.push('unstable-best-move');
    }
    if (instability?.lateFinalMove) {
      priority = Math.max(priority, 84);
      reasons.push('late-best-move');
    }

    const loss = scoreLoss(before, after, node.move.color);
    if (Number.isFinite(loss) && loss >= 180) {
      priority = Math.max(priority, alreadyDecided ? 70 : 88);
      reasons.push('large-evaluation-swing');
    }

    const actualMove = node.move.from && node.move.to
      ? node.move.from + node.move.to + (node.move.promotion || '')
      : null;
    const bestMove = node.coach?.best ?? path[index - 1]?.best;
    const tacticalMove = Boolean(node.move.captured || node.move.promotion ||
      /[+#]/.test(String(node.move.san || '')));
    if (tacticalMove && actualMove && bestMove && actualMove !== bestMove &&
        Number.isFinite(loss) && loss >= 60) {
      priority = Math.max(priority, alreadyDecided ? 68 : 90);
      reasons.push('tactical-deviation');
    }

    if (!alreadyDecided && Array.isArray(choices) && choices.length >= 2 &&
        choices[0]?.type === 'cp' && choices[1]?.type === 'cp') {
      const gap = Math.abs(Number(choices[0].white ?? choices[0].value) - Number(choices[1].white ?? choices[1].value));
      if (Number.isFinite(gap) && gap <= 25 && actualMove && bestMove && actualMove !== bestMove &&
          Number.isFinite(loss) && loss >= 25) {
        priority = Math.max(priority, 80);
        reasons.push('contested-multipv');
      }
    }

    if (!reasons.length) continue;

    const indices = [index - 1];
    if (!node.terminal) indices.push(index);
    candidates.push({ index, priority, reasons, positions: indices });
  }

  candidates.sort((a, b) => b.priority - a.priority || a.index - b.index);

  const selected = [];
  const positionSet = new Set();
  for (const candidate of candidates) {
    if (selected.length >= moveLimit) break;
    const nextPositions = candidate.positions.filter(index => !positionSet.has(index));
    if (positionSet.size + nextPositions.length > positionLimit) continue;
    selected.push({
      index: candidate.index,
      priority: candidate.priority,
      reasons: candidate.reasons,
      positions: candidate.positions,
    });
    for (const index of candidate.positions) positionSet.add(index);
  }

  return {
    moves: selected,
    positions: Array.from(positionSet).sort((a, b) => a - b),
  };
}
