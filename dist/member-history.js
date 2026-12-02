import { aggregateGameAccuracy, gameTimeClass, moveAccuracyBetween } from './review-metrics.js';

export async function savedPrecision(game) {
  if ([game.accuracy?.w, game.accuracy?.b].every(Number.isFinite)) return [game.accuracy.w, game.accuracy.b];
  const saved = game.analysis;
  if (saved?.version !== 2 || saved.scoreBoundsVersion !== 1 || !Array.isArray(saved.positions)) return null;
  try {
    const { Chess } = await import('./vendor/chess.js');
    const chess = new Chess();
    chess.loadPgn(game.data.pgn);
    const moves = chess.history({ verbose: true });
    if (!moves.length || saved.positions.length !== moves.length + 1) return null;
    const timeClass = gameTimeClass(chess.getHeaders());
    const deeper = new Map((saved.deepReanalysis?.moves ?? []).map(row => [row.index, row]));
    const path = [{}, ...moves.map((move, index) => {
      const deep = deeper.get(index + 1);
      const before = deep?.before?.lines?.[0] ?? saved.positions[index]?.lines?.[0];
      const after = deep?.after?.lines?.[0] ?? saved.positions[index + 1]?.lines?.[0];
      if (![before, after].every(line => ['cp', 'mate'].includes(line?.type) && Number.isFinite(line.white ?? line.value))) {
        return { move, accuracy: null };
      }
      return { move, forced: new Chess(move.before).moves().length <= 1,
        accuracy: moveAccuracyBetween(before, after, move.color, timeClass) };
    })];
    return ['w', 'b'].map(side => aggregateGameAccuracy(path, side, timeClass));
  } catch { return null; }
}
