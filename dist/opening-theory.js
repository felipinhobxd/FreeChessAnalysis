/**
 * Returns whether a move remains on a continuous path through the opening book.
 *
 * A position may be reached by a transposition, so we check the actual game path
 * rather than requiring one exact SAN/UCI sequence. Once a move leaves every
 * catalogued opening position, later accidental matches do not restart Theory.
 *
 * Nodes are expected to be immutable game-tree nodes with { parent, fen }.
 * The result is memoized on the node because the parent path never changes.
 */
export function isOpeningTheoryNode(node, isOpeningPosition) {
  if (!node || typeof isOpeningPosition !== 'function') return false;
  if (typeof node.openingTheory === 'boolean') return node.openingTheory;

  const parent = node.parent;
  const previousMovesRemainInTheory = parent
    ? (parent.parent ? isOpeningTheoryNode(parent, isOpeningPosition) : true)
    : false;

  node.openingTheory = Boolean(
    previousMovesRemainInTheory && isOpeningPosition(node.fen)
  );
  return node.openingTheory;
}
