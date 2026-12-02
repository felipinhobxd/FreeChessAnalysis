import { hasBoundedScore } from './engine-score.js';
const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const PIECE = { p: 'peão', n: 'cavalo', b: 'bispo', r: 'torre', q: 'dama' };

export const isTrainingMove = node => ['inaccuracy', 'mistake', 'blunder', 'chance-lost'].includes(node.classification) && Boolean(node.coach?.best);

const decode = move => ({ from: move.slice(0, 2), to: move.slice(2, 4), promotion: move[4] });

function lineFrom(Chess, fen, line) {
  const chess = new Chess(fen);
  const moves = [];
  const material = [];
  for (const command of line.slice(0, 6)) {
    const number = chess.fen().split(' ')[5];
    const color = chess.turn();
    let move;
    try { move = chess.move(decode(command)); } catch { break; }
    const caption = color === 'w' ? number + '. ' + move.san : moves.length ? move.san : number + '… ' + move.san;
    moves.push({ ...move, caption });
    material.push(chess.board().flat().reduce((total, piece) => total + (piece ? VALUE[piece.type] * (piece.color === 'w' ? 1 : -1) : 0), 0));
  }
  return { moves, material, text: moves.map(move => move.caption).join(' ') };
}

export function inspectMove(Chess, node, gamePath = []) {
  const { before, after, best, choices } = node.coach;
  const fen = node.parent.fen;
  const played = node.move.from + node.move.to + (node.move.promotion || '');
  const recommended = choices.find(line => line.pv?.[0] === best)?.pv ?? (best ? [best] : []);
  const index = gamePath.indexOf(node);
  const recorded = index < 0 ? [] : gamePath.slice(index, index + 6).map(({ move }) =>
    move.from + move.to + (move.promotion || ''));
  const actualLine = lineFrom(Chess, fen, recorded);
  const chosenLine = lineFrom(Chess, fen, [played, ...(hasBoundedScore(after) ? [] : (after.pv ?? []))]);
  const bestLine = lineFrom(Chess, fen, recommended);
  const proposal = bestLine.moves[0]?.san;
  const player = node.move.color === 'w' ? 1 : -1;
  const opponentMate = after.type === 'mate' && after.white * player < 0;
  const missedMate = before.type === 'mate' && before.white * player > 0 && (after.type !== 'mate' || after.white * player < 0);
  const reply = chosenLine.moves[1];
  const captured = PIECE[reply?.captured];
  const capture = captured
    ? 'O adversário podia capturar ' + ('qr'.includes(reply.captured) ? 'uma ' : 'um ') + captured + ' com ' + reply.san + '. '
    : '';
  const overlap = Math.min(chosenLine.material.length, bestLine.material.length);
  const even = overlap - overlap % 2;
  const extraMaterial = even ? player * (bestLine.material[even - 1] - chosenLine.material[even - 1]) : 0;
  const alreadyLosingToMate = before.type === 'mate' && before.white * player < 0;

  let reason;
  const missed = node.classification === 'blunder' ? null : node.chanceLost;
  if (missed?.kind === 'faster-mate') {
    const { distance, playedDistance, san } = missed;
    reason = 'Havia mate em ' + distance + ' com ' + san + '. Depois do lance, o motor aponta mate em ' + (playedDistance - 1) + '.';
  } else if (missed?.kind === 'mate') {
    reason = 'Você deixou escapar um mate forçado. A melhor sequência começava com ' + (node.chanceLost.san || proposal) + '.';
  } else if (missed?.kind === 'piece') {
    const pieceName = PIECE[node.chanceLost.piece] || 'peça';
    reason = 'Você deixou passar ' + proposal + ', que capturava uma peça sem defesa suficiente (' + pieceName + '). A posição ainda era favorável, mas a oportunidade de ganhar material foi perdida.';
  } else if (missed?.kind === 'attack') {
    reason = (proposal ? 'A melhor opção encontrada foi ' + proposal + '. ' : '') + node.chanceLost.reason;
  } else if (missed?.kind === 'advantage') {
    reason = node.chanceLost.reason;
  } else if (!proposal) {
    reason = 'O Stockfish avaliou o lance sem fornecer uma alternativa verificável.';
  } else if (best === played) {
    reason = 'O Stockfish escolheu ' + node.move.san + ' como a melhor opção desta posição.';
  } else if (opponentMate && !alreadyLosingToMate && Math.abs(after.value) <= 1) {
    reason = reply
      ? 'Depois de ' + node.move.san + ', o adversário dá mate imediatamente com ' + reply.san + '. O motor recomenda ' + proposal + '.'
      : 'Depois de ' + node.move.san + ', o motor encontrou mate em um para o adversário.';
  } else if (opponentMate && !alreadyLosingToMate) {
    reason = 'Depois de ' + node.move.san + ', o adversário passa a ter mate forçado em ' + Math.abs(after.value) + '. Com ' + proposal + ', essa sequência é evitada.';
  } else if (missedMate) {
    reason = proposal + ' iniciava um mate forçado em ' + Math.abs(before.value) + '. Ao jogar ' + node.move.san + ', você perdeu essa sequência.';
  } else if (isTrainingMove(node) && extraMaterial >= 2) {
    reason = capture + 'Na continuação analisada, ' + proposal + ' preserva cerca de ' + extraMaterial + ' ponto' + (extraMaterial === 1 ? '' : 's') + ' a mais de material.';
  } else if (isTrainingMove(node)) {
    const consequence = capture || (reply ? 'O adversário pode responder com ' + reply.san + '. ' : '');
    reason = consequence + 'A avaliação piora depois de ' + node.move.san + '. A alternativa encontrada foi ' + proposal + '.';
  } else {
    reason = 'A posição após ' + node.move.san + ' ficou próxima da melhor linha encontrada, que começa com ' + proposal + '.';
  }
  return { before, after, played: node.move.san, proposal, reason, actual: actualLine.text, reply: reply ? chosenLine.text : '', recommended: bestLine.text };
}

export function acceptedMove(coach, command) {
  if (!coach?.before || hasBoundedScore(coach.before)) return false;
  const bestLine = coach.choices.find(line => line.pv?.[0] === command);
  if (command === coach.best) return Boolean(bestLine && !hasBoundedScore(bestLine));
  const alternative = coach.choices.find(line => line.pv[0] === command && line.depth === coach.before.depth && !hasBoundedScore(line));
  if (!alternative || alternative.type !== coach.before.type) return false;
  if (alternative.type === 'mate') {
    return Math.sign(alternative.value) === Math.sign(coach.before.value) && Math.abs(alternative.value) === Math.abs(coach.before.value);
  }
  return Math.abs(alternative.value - coach.before.value) <= 20;
}
