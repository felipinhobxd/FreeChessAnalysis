export function catalogRowToPuzzle(row) {
  if (!Array.isArray(row) || row.length < 7) throw new TypeError('Invalid community puzzle catalog row.');
  const [id, rating, fen, solution, lastMove, themes, plays] = row;
  if (typeof id !== 'string' || !Number.isInteger(rating) || typeof fen !== 'string'
    || !Array.isArray(solution) || !solution.length || !Array.isArray(themes)) {
    throw new TypeError('Invalid community puzzle catalog fields.');
  }
  return { id, rating, fen, solution, lastMove, themes, plays };
}

export function selectCatalogPuzzle(rows, {
  minRating = 400,
  maxRating = 2400,
  theme = '',
  seenIds = new Set(),
  random = Math.random,
} = {}) {
  if (!Array.isArray(rows)) throw new TypeError('Puzzle rows must be an array.');
  if (!(seenIds instanceof Set)) throw new TypeError('seenIds must be a Set.');
  const eligible = rows.filter(row => {
    if (!Array.isArray(row) || row.length < 7) return false;
    const rating = Number(row[1]);
    if (!Number.isInteger(rating) || rating < minRating || rating > maxRating) return false;
    if (theme && (!Array.isArray(row[5]) || !row[5].includes(theme))) return false;
    return typeof row[0] === 'string';
  });
  if (!eligible.length) return null;

  const unseen = eligible.filter(row => !seenIds.has(row[0]));
  if (!unseen.length) return null;
  const pool = unseen;
  const value = Number(random());
  const index = Math.min(pool.length - 1, Math.max(0, Math.floor(value * pool.length)));
  return pool[index];
}
