const BOUNDS = new Set(['lowerbound', 'upperbound']);

export function hasBoundedScore(score) {
  if (!score || typeof score !== 'object') return false;
  return BOUNDS.has(score.bound) || Boolean(
    score.lowerbound || score.upperbound ||
    score.lowerBound || score.upperBound
  );
}

export function exactScoreLines(lines) {
  return Array.isArray(lines) ? lines.filter(line => line && !hasBoundedScore(line)) : [];
}

export function normalizeScoreBound(bound, sign = 1, alreadyWhitePerspective = false) {
  if (bound !== 'lowerbound' && bound !== 'upperbound') return null;
  if (alreadyWhitePerspective || sign >= 0) return bound;
  return bound === 'lowerbound' ? 'upperbound' : 'lowerbound';
}
