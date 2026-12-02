import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { missedOpportunity, goodPieceSacrifice, shortMateAfter, aspectEvidence, aspectGrade } from '../dist/review-evidence.js';
import { aggregateGameAccuracy, estimatePerformance, moveAccuracyBetween, phaseForPosition, gameTimeClass, getAccuracyModel, installAccuracyModel } from '../dist/review-metrics.js';
import { decisionProfile, predictBand, sideDecisions } from '../dist/decision-profile.js';
import { performanceModel } from '../dist/performance-model.js';
import { moveSound } from '../dist/board-ui.js';
import { expectedPointsFromScore, expectedPointsLoss } from '../dist/expected-points-model.js';
import { brilliantDecisionEvidence, classifyReviewMove, multiPvMargin } from '../dist/review-classification.js';
import { acceptedMove } from '../dist/coach.js';

const cp = (white, pv = [], depth = 16) => ({type:'cp', white, pv, depth});
const mate = (white, pv = [], depth = 16) => ({type:'mate', white, value:white, pv, depth});

function position(fen, played, before, after, alternatives = []) {
  const board = new Chess(fen);
  const parent = {fen:board.fen()};
  const move = board.move(played);
  return {move, parent, coach:{before, after, best:before.pv[0], choices:[before, ...alternatives]}};
}

test('mate in one is checked on the board, in both perspectives', () => {
  const white = position('7k/8/5KQ1/8/8/8/8/8 w - - 0 1', 'Qh5+', mate(1,['g6g7']), cp(0));
  assert.equal(missedOpportunity(Chess,white.parent,white)?.distance,1);
  const board = new Chess();
  for(const san of ['f3','e5','g4']) board.move(san);
  const black = position(board.fen(),'Nf6',mate(-1,['d8h4']),cp(0));
  assert.equal(missedOpportunity(Chess,black.parent,black)?.san,'Qh4#');
});

test('a missed shorter mate is detected even when the position is still winning', () => {
  const fen = '7k/8/5KQ1/8/8/8/8/8 w - - 0 1';
  const before = mate(1, ['g6g7']);
  const retained = position(fen, 'Qh5+', before, mate(3));
  const alsoSeen = position(fen, 'Qh5+', before, cp(0, [], 10), [mate(3, ['g6h5'])]);
  for (const node of [retained, alsoSeen]) {
    const result = missedOpportunity(Chess, node.parent, node);
    assert.equal(result?.kind, 'faster-mate');
    assert.equal(result.distance, 1);
    assert.ok(result.playedDistance > 1);
  }
});

test('an equally fast mate remains correct even outside the displayed alternatives', () => {
  const fen = '4n3/2q3k1/6pp/3K4/1p6/p7/7r/8 b - - 1 45';
  const before = mate(-2, ['e8f6', 'd5e6', 'h2e2']);
  const alternate = position(fen, 'Rh4', before, mate(-1));
  assert.ok(shortMateAfter(Chess, alternate.move.after, 2));
  assert.equal(missedOpportunity(Chess, alternate.parent, alternate), null);
});

test('the seven reference positions are recognized at the default review depth', () => {
  const examples = [
    { fen: 'rnb1kbnr/ppp1pppp/q7/8/1P6/2N5/1BQPPPPP/4KBNR w Kkq - 2 7', san: 'Qd3',
      before: cp(-134, ["e2e4","a6d6","c3b5"], 14), after: cp(-851, [], 14), expected: 'attack' },
    { fen: '4n3/p1q3k1/1p4pp/3K4/8/8/7r/8 b - - 3 40', san: 'a5',
      before: mate(-2, ["h2h4","d5e6","c7d6"], 14), after: mate(-3, [], 14), expected: 'faster-mate' },
    { fen: '4n3/2q3k1/6pp/pp6/8/3K4/7r/8 b - - 1 42', san: 'b4',
      before: mate(-2, ["c7f4","d3c3","f4c4"], 14), after: mate(-3, [], 14), expected: 'faster-mate' },
    { fen: '4n3/2q3k1/6pp/3K4/1p6/p7/7r/8 b - - 1 45', san: 'b3',
      before: mate(-2, ["e8f6","d5e6","h2e2"], 14), after: mate(-4, [], 14), expected: 'faster-mate' },
    { fen: '4n3/2q3k1/4K1pp/8/8/pp6/7r/8 b - - 1 46', san: 'b2',
      before: mate(-1, ["c7d6"], 14), after: mate(-2, [], 14), expected: 'faster-mate' },
    { fen: '4n3/2q3k1/6pp/3K4/8/p7/1p5r/8 b - - 1 47', san: 'a2',
      before: mate(-2, ["h2h4","d5e6","c7d6"], 14), after: mate(-3, [], 14), expected: 'faster-mate' },
    { fen: '4n3/2q3k1/4K1pp/8/8/8/pp5r/8 b - - 1 48', san: 'a1=Q',
      before: mate(-1, ["c7d6"], 14), after: mate(-2, [], 14), expected: 'faster-mate' },
  ];
  for (const { fen, san, before, after, expected } of examples) {
    const node = position(fen, san, before, after);
    const result = missedOpportunity(Chess, node.parent, node);
    assert.equal(result?.kind, expected, san);
    if (expected === 'attack') assert.match(result.reason, /ataque descoberto.*a6/);
    else assert.ok(result.playedDistance > result.distance, san);
  }
});

test('hanging material only counts when the gain survives replies', () => {
  const freeKnight=position('7k/p5pp/8/8/3n4/8/PP4PP/3R2K1 w - - 0 1','a3',
    cp(320,['d1d4','h7h6','a2a3','a7a6']),cp(0,['d4c6','h2h3','a7a6']));
  const recapture=position('3r3k/p5pp/8/8/3n4/8/PP4PP/3R2K1 w - - 0 1','a3',
    cp(290,['d1d4','d8d4','a2a3','a7a6']),cp(0,['d4c6','h2h3','a7a6']));
  assert.equal(missedOpportunity(Chess,freeKnight.parent,freeKnight)?.piece,'n');
  assert.equal(missedOpportunity(Chess,recapture.parent,recapture),null);
});

test('a durable conversion loss requires enough engine evidence', () => {
  const fen='7k/p5pp/8/8/3n4/8/PP4PP/3R2K1 w - - 0 1';
  const best=['h2h3','d4c6','a2a3','a7a6'];
  const decisive=position(fen,'a3',cp(380,best),cp(40,['d4c6','h2h3','a7a6']));
  const shallow=position(fen,'a3',cp(380,best,8),cp(40,['d4c6']));
  assert.equal(missedOpportunity(Chess,decisive.parent,decisive)?.kind,'advantage');
  assert.equal(missedOpportunity(Chess,shallow.parent,shallow),null);
});

test('phase and examples reflect the board, including standalone FENs', () => {
  const board=new Chess();
  const development=position(board.fen(),'Nf3',cp(25,['g1f3']),cp(25));
  assert.equal(phaseForPosition(board.fen(),0),'opening');
  assert.equal(aspectEvidence(development,'opening').get('Princípios'),'Desenvolvimento');
  assert.equal(phaseForPosition(board.fen().replace(/1$/,'29'),0),'middlegame');
  assert.equal(aspectEvidence(development,'opening').has('Final'),false);
  const ending=position('8/7k/8/8/8/6K1/P7/8 w - - 0 53','a4',cp(160,['a2a4']),cp(160));
  assert.equal(phaseForPosition(ending.parent.fen,0),'endgame');
  assert.equal(aspectEvidence(ending,'endgame').get('Final'),'Peão passado');
});

test('performance uses signed decisions and abstains on short or unsupported games', () => {
  const decisions=sign=>Array.from({length:16},()=>({before:cp(sign*100),after:cp(sign*50),sign,san:'Nc3'}));
  assert.deepEqual(decisionProfile(decisions(1)),decisionProfile(decisions(-1)));
  assert.equal(decisionProfile(decisions(1).slice(0,11)),null);
  assert.equal(estimatePerformance([{}],'w',{TimeControl:'600+0'}).reason,'short');
  assert.equal(estimatePerformance([{}],'b',{TimeControl:'60+0'}).reason,'bullet');
  assert.equal(gameTimeClass({TimeControl:'300+5'}),'blitz');
  assert.equal(gameTimeClass({TimeControl:'900+10'}),'rapid');
  const lichess={Site:'https://lichess.org'};
  assert.equal(gameTimeClass({...lichess,TimeControl:'479+0'}),'blitz');
  assert.equal(gameTimeClass({...lichess,TimeControl:'480+0'}),'rapid');
  assert.equal(gameTimeClass({...lichess,TimeControl:'420+2'}),'rapid');
  assert.equal(gameTimeClass({...lichess,TimeControl:'1499+0'}),'rapid');
  assert.equal(gameTimeClass({...lichess,TimeControl:'1500+0'}),'classical');
  const band=predictBand(performanceModel.center,performanceModel);
  assert.ok(band.low<band.rating && band.rating<band.high);
  assert.equal(predictBand(performanceModel.center.map(x=>x+100),performanceModel),null);
});


test('missed-opportunity detector ignores near-equivalent MultiPV alternatives', () => {
  const fen = '7k/p5pp/8/8/3n4/8/PP4PP/3R2K1 w - - 0 1';
  const close = position(fen, 'a3', cp(320,['d1d4','h7h6','a2a3','a7a6']),
    cp(0,['d4c6','h2h3','a7a6']),
    [cp(285,['a2a3','h7h6','d1d4','a7a6'])]);
  close.coach.choices[1].depth = 16;
  assert.equal(missedOpportunity(Chess,close.parent,close), null);
});

test('missed-opportunity detector recognizes a newly created knight fork on king and rook', () => {
  const fen = 'k1r5/8/8/3N4/8/8/8/4K3 w - - 0 1';
  const fork = position(
    fen,
    'Kf2',
    cp(550, ['d5b6', 'a8b8', 'b6c8'], 14),
    cp(-400, [], 14),
  );
  const result = missedOpportunity(Chess, fork.parent, fork);
  assert.equal(result?.kind, 'attack');
  assert.equal(result?.motif, 'fork');
  assert.deepEqual(result?.targets, [
    { square: 'a8', piece: 'k' },
    { square: 'c8', piece: 'r' },
  ]);
  assert.match(result?.reason || '', /garfo/);
});

test('missed-opportunity detector recognizes a fork between two minor pieces', () => {
  const fen = '4k3/2b3b1/8/8/3N4/8/8/4K3 w - - 0 1';
  const fork = position(
    fen,
    'Kf2',
    cp(550, ['d4e6', 'e8d8', 'e6c7'], 14),
    cp(-400, [], 14),
  );
  const result = missedOpportunity(Chess, fork.parent, fork);
  assert.equal(result?.kind, 'attack');
  assert.equal(result?.motif, 'fork');
  assert.deepEqual(result?.targets, [
    { square: 'c7', piece: 'b' },
    { square: 'g7', piece: 'b' },
  ]);
});

test('missed-opportunity detector recognizes the removal of a sole defender before winning a queen', () => {
  const fen = '3q3k/p1b5/8/1N6/8/8/7P/3R2K1 w - - 0 1';
  const opportunity = position(
    fen,
    'h3',
    cp(550, ['b5c7', 'a7a6', 'd1d8'], 14),
    cp(-400, [], 14),
  );
  const result = missedOpportunity(Chess, opportunity.parent, opportunity);
  assert.equal(result?.kind, 'attack');
  assert.equal(result?.motif, 'remove-defender');
  assert.deepEqual(result?.targets, [
    { square: 'c7', piece: 'b' },
    { square: 'd8', piece: 'q' },
  ]);
  assert.equal(result?.linePly, 1);
  assert.match(result?.reason || '', /único defensor.*dama em d8/);
});

test('missed-opportunity detector scans later plies for a tactical fork in a longer combination', () => {
  const fen = 'k1r5/p7/8/3N4/8/8/8/4K3 w - - 0 1';
  const opportunity = position(
    fen,
    'Kd2',
    cp(550, ['e1f2', 'a7a6', 'd5b6'], 14),
    cp(-400, [], 14),
  );
  const result = missedOpportunity(Chess, opportunity.parent, opportunity);
  assert.equal(result?.kind, 'attack');
  assert.equal(result?.motif, 'fork');
  assert.equal(result?.linePly, 3);
  assert.deepEqual(result?.targets, [
    { square: 'a8', piece: 'k' },
    { square: 'c8', piece: 'r' },
  ]);
});

test('missed-opportunity detector recognizes a deflection that lures the sole defender away from an attacked queen', () => {
  const fen = '3q3k/5npp/8/8/2N5/1B6/7P/K2R4 w - - 0 1';
  const opportunity = position(
    fen,
    'h3',
    cp(550, ['c4a5', 'f7h6', 'd1d8'], 14),
    cp(-400, [], 14),
  );
  const result = missedOpportunity(Chess, opportunity.parent, opportunity);
  assert.equal(result?.kind, 'attack');
  assert.equal(result?.motif, 'deflection');
  assert.deepEqual(result?.targets, [
    { square: 'f7', piece: 'n' },
    { square: 'd8', piece: 'q' },
  ]);
  assert.equal(result?.linePly, 1);
  assert.match(result?.reason || '', /ameaça contra o único defensor.*dama em d8/);
});

test('deflection is not reported when the target has a second defender', () => {
  const fen = '3q3k/5npp/8/6b1/2N5/1B6/7P/K2R4 w - - 0 1';
  const opportunity = position(
    fen,
    'h3',
    cp(550, ['c4a5', 'f7h6', 'd1d8'], 14),
    cp(-400, [], 14),
  );
  const result = missedOpportunity(Chess, opportunity.parent, opportunity);
  assert.notEqual(result?.motif, 'deflection');
});

test('deflection is not reported when the move creates no new attack on the defender', () => {
  const fen = '3q3k/5npp/8/8/2N5/1B6/7P/K2R4 w - - 0 1';
  const opportunity = position(
    fen,
    'h3',
    cp(550, ['a1b2', 'f7h6', 'd1d8'], 14),
    cp(-400, [], 14),
  );
  const result = missedOpportunity(Chess, opportunity.parent, opportunity);
  assert.notEqual(result?.motif, 'deflection');
});



test('missed-opportunity detector recognizes attraction of a queen to a newly attacked square', () => {
  const fen = '7k/4q3/8/8/8/8/1P6/B6K w - - 0 1';
  const opportunity = position(
    fen,
    'Kh2',
    cp(550, ['b2b3', 'e7e5', 'a1e5'], 14),
    cp(-400, [], 14),
  );
  const result = missedOpportunity(Chess, opportunity.parent, opportunity);
  assert.equal(result?.kind, 'attack');
  assert.equal(result?.motif, 'attraction');
  assert.deepEqual(result?.targets, [{ square: 'e5', piece: 'q' }]);
  assert.equal(result?.linePly, 1);
  assert.match(result?.reason || '', /atraía a dama de e7 para e5.*casa recém-atacada/);
});

test('an opponent piece moving to a square attacked before the lure is not attraction', () => {
  const fen = 'k7/1p2q3/8/8/8/2B5/1P6/B6K w - - 0 1';
  const opportunity = position(
    fen,
    'Kh2',
    cp(550, ['b2b3', 'e7e5', 'c3e5'], 14),
    cp(-400, [], 14),
  );
  const result = missedOpportunity(Chess, opportunity.parent, opportunity);
  assert.notEqual(result?.motif, 'attraction');
});

test('missed-opportunity detector recognizes a trapped knight with no safe legal escape', () => {
  const fen = 'k7/1p2B2n/8/5P2/4B3/4Q3/8/K7 w - - 0 1';
  const opportunity = position(
    fen,
    'Kb1',
    cp(550, ['f5f6', 'a8b8', 'e4h7'], 14),
    cp(-400, [], 14),
  );
  const result = missedOpportunity(Chess, opportunity.parent, opportunity);
  assert.equal(result?.kind, 'attack');
  assert.equal(result?.motif, 'trapped-piece');
  assert.deepEqual(result?.targets, [{ square: 'h7', piece: 'n' }]);
  assert.equal(result?.linePly, 1);
  assert.match(result?.reason || '', /prendia o cavalo em h7.*saídas legais permitiam captura/);
});

test('a piece with at least one safe legal escape is not called trapped', () => {
  const fen = 'k7/1p5n/8/5P2/4B3/4Q3/8/K7 w - - 0 1';
  const opportunity = position(
    fen,
    'Kb1',
    cp(550, ['f5f6', 'a8b8', 'e4h7'], 14),
    cp(-400, [], 14),
  );
  const result = missedOpportunity(Chess, opportunity.parent, opportunity);
  assert.notEqual(result?.motif, 'trapped-piece');
});

test('defender removal is not claimed when the target has a second defender', () => {
  const fen = '3q3k/p1b2n2/8/1N6/8/8/7P/3R2K1 w - - 0 1';
  const opportunity = position(
    fen,
    'h3',
    cp(550, ['b5c7', 'a7a6', 'd1d8'], 14),
    cp(-400, [], 14),
  );
  const result = missedOpportunity(Chess, opportunity.parent, opportunity);
  assert.notEqual(result?.motif, 'remove-defender');
});

test('an already existing pin is not reported as a newly created tactic', () => {
  const fen = 'k7/n6p/8/8/8/8/7P/R3K3 w - - 0 1';
  const opportunity = position(
    fen,
    'Kd2',
    cp(550, ['h2h3', 'h7h6'], 14),
    cp(-400, [], 14),
  );
  const result = missedOpportunity(Chess, opportunity.parent, opportunity);
  assert.notEqual(result?.motif, 'pin');
});

test('missed-opportunity detector recognizes a discovered attack against a queen', () => {
  const fen = 'q6k/8/8/8/N7/8/8/R3K3 w - - 0 1';
  const discovery = position(
    fen,
    'Kf2',
    cp(550, ['a4c5', 'h8g8', 'a1a8'], 14),
    cp(-400, [], 14),
  );
  const result = missedOpportunity(Chess, discovery.parent, discovery);
  assert.equal(result?.kind, 'attack');
  assert.equal(result?.motif, 'discovered-attack');
  assert.deepEqual(result?.targets?.map(({ square, piece }) => ({ square, piece })), [
    { square: 'a8', piece: 'q' },
  ]);
  assert.match(result?.reason || '', /ataque descoberto.*dama em a8/);
});

test('missed-opportunity detector recognizes a newly created absolute pin', () => {
  const fen = 'k7/n7/8/8/N7/8/8/R3K3 w - - 0 1';
  const pin = position(
    fen,
    'Kd2',
    cp(550, ['a4c5', 'a8b8', 'a1a7'], 14),
    cp(-400, [], 14),
  );
  const result = missedOpportunity(Chess, pin.parent, pin);
  assert.equal(result?.kind, 'attack');
  assert.equal(result?.motif, 'pin');
  assert.deepEqual(result?.targets, [
    { square: 'a7', piece: 'n' },
    { square: 'a8', piece: 'k' },
  ]);
});

test('missed-opportunity detector recognizes a newly created skewer', () => {
  const fen = 'r6k/q7/8/8/N7/8/8/R3K3 w - - 0 1';
  const skewer = position(
    fen,
    'Kd2',
    cp(550, ['a4c5', 'h8g8', 'a1a7'], 14),
    cp(-400, [], 14),
  );
  const result = missedOpportunity(Chess, skewer.parent, skewer);
  assert.equal(result?.kind, 'attack');
  assert.equal(result?.motif, 'skewer');
  assert.deepEqual(result?.targets, [
    { square: 'a7', piece: 'q' },
    { square: 'a8', piece: 'r' },
  ]);
});

test('aspect grades reflect excellent play and serious mistakes', () => {
  const excellent = aspectGrade([{classification:'excellent'},{classification:'best'},{classification:'great'}]);
  const veryBad = aspectGrade([{classification:'blunder'},{classification:'chance-lost'},{classification:'mistake'}]);
  assert.equal(excellent.key,'excellent');
  assert.equal(veryBad.key,'blunder');
  assert.equal(veryBad.misses,1);
  assert.equal(aspectGrade([]),null);
});

test('aspect evidence separates opening and endgame decision groups', () => {
  const board = new Chess();
  const development = position(board.fen(),'Nf3',cp(25,['g1f3']),cp(25));
  development.classification = 'best';
  assert.equal(aspectEvidence(development,'opening',Chess).has('Abertura'),true);
  assert.equal(aspectEvidence(development,'opening',Chess).has('Princípios'),true);
  const ending = position('8/7k/8/8/8/6K1/P7/8 w - - 0 53','a4',cp(160,['a2a4']),cp(160));
  ending.classification = 'good';
  assert.equal(aspectEvidence(ending,'endgame',Chess).has('Final'),true);
});

test('Chess.com game rating uses the PGN as an anchor and ignores play in decided games', () => {
  const headers = { Site: 'Chess.com', TimeControl: '600', WhiteElo: '400', BlackElo: '486' };
  const before = cp(30);
  const good = [{}, ...Array.from({ length: 40 }, (_, i) => ({
    move: { color: i % 2 ? 'b' : 'w' },
    coach: { before, after: before },
  }))];
  const strong = estimatePerformance(good, 'w', headers);
  const forced = good.map((node, i) => i && i % 4 === 1 ? { ...node, forced: true } : node);
  const decided = [{}, ...good.slice(1).map(node => ({ ...node, coach: { before: cp(2400), after: cp(2400) } }))];
  const bad = [{}, ...good.slice(1).map(node => node.move.color === 'b' ? node : ({
    ...node, coach: { before, after: cp(-600) },
  }))];
  assert.ok(strong.available && strong.rating > 400 && strong.rating < 800);
  assert.ok(estimatePerformance(forced, 'w', headers).rating <= strong.rating);
  assert.ok(estimatePerformance(bad, 'w', headers).rating < 400);
  assert.equal(estimatePerformance(decided, 'w', headers).reason, 'short');
  assert.equal(estimatePerformance(good, 'w', { ...headers, WhiteElo: '?' }).reason, 'rating');
  assert.equal(estimatePerformance(good, 'w', { ...headers, Site: '?' }).reason, 'pool');
});

test('board sound effects cover moves, special moves and results', () => {
  assert.equal(moveSound({ san: 'e4' }), 'move');
  assert.equal(moveSound({ san: 'Nxe4', captured: 'p' }), 'capture');
  assert.equal(moveSound({ san: 'Bxf7+', captured: 'p' }), 'check');
  assert.equal(moveSound({ san: 'O-O', flags: 'k' }), 'castle');
  assert.equal(moveSound({ san: 'g8=Q+', promotion: 'q' }), 'promotion');
  assert.equal(moveSound({ san: 'exd6', flags: 'e' }), 'enPassant');
  assert.equal(moveSound({ san: 'Qh7#' }), 'win');
  assert.equal(moveSound({ san: 'e4' }, '1-0'), 'win');
  assert.equal(moveSound({ san: 'e4' }, '1/2-1/2'), 'draw');
});


test('phase detection uses remaining game-phase material and rejects malformed positions', () => {
  const initial = new Chess();
  assert.equal(phaseForPosition(initial.fen(), 0), 'opening');

  const queensGoneButPiecesRemain =
    'rnb1kbnr/pppppppp/8/8/8/8/PPPPPPPP/RNB1KBNR w KQkq - 0 55';
  assert.equal(phaseForPosition(queensGoneButPiecesRemain, 108), 'middlegame');

  const queenVersusKing = '7k/8/8/8/8/8/8/Q5K1 w - - 0 50';
  assert.equal(phaseForPosition(queenVersusKing, 98), 'endgame');
  assert.equal(phaseForPosition('not-a-fen', 0), 'middlegame');
});

test('opening principles only tag actual development, central play and castling', () => {
  const initial = new Chess();
  const knight = position(initial.fen(), 'Nf3', cp(25, ['g1f3']), cp(25));
  assert.equal(aspectEvidence(knight, 'opening').get('Abertura'), 'Desenvolvimento de peças');

  const backwards = new Chess();
  for (const san of ['Nf3', 'Nf6']) backwards.move(san);
  const retreat = position(backwards.fen(), 'Ng1', cp(25, ['f3g1']), cp(25));
  assert.equal(aspectEvidence(retreat, 'opening').has('Abertura'), false);

  const center = position(initial.fen(), 'd4', cp(25, ['d2d4']), cp(25));
  assert.equal(aspectEvidence(center, 'opening').get('Princípios'), 'Controle do centro');
});

test('middlegame strategy requires a real pawn, outpost or rook-file feature', () => {
  const rookFen = '3qk2r/1pp2ppp/2n2n2/8/8/2N2N2/1PP2PPP/1R1QK2R w Kk - 0 12';
  const rookMove = position(rookFen, 'Ra1', cp(20, ['b1a1']), cp(20));
  const rookTags = aspectEvidence(rookMove, 'middlegame', Chess);
  assert.equal(rookTags.get('Estratégia'), 'Coluna aberta');

  const outpostFen = 'r2qk2r/1pp2ppp/2n2n2/8/2P1P3/2N2N2/PP3PPP/R2QK2R w KQkq - 0 12';
  const outpost = position(outpostFen, 'Nd5', cp(20, ['c3d5']), cp(20));
  assert.equal(aspectEvidence(outpost, 'middlegame', Chess).get('Estratégia'), 'Posto avançado protegido');

  const doubledFen = '4k3/1pp2ppp/2n2n2/2p5/1P6/2N2N2/1PP2PPP/R2QK2R w KQ - 0 12';
  const doubled = position(doubledFen, 'bxc5', cp(20, ['b4c5']), cp(20));
  assert.equal(aspectEvidence(doubled, 'middlegame', Chess).get('Estratégia'), 'Peões dobrados');

  const quietPawnFen = 'r2qk2r/1pp2ppp/2n2n2/8/8/2N2N2/1PP2PPP/R2QK2R w KQkq - 0 12';
  const quietPawn = position(quietPawnFen, 'b3', cp(20, ['b2b3']), cp(20));
  assert.equal(aspectEvidence(quietPawn, 'middlegame', Chess).has('Estratégia'), false);
});

test('endgame insights identify passed pawns and king activity without generic labels', () => {
  const fen = '8/7k/8/8/8/6K1/P7/8 w - - 0 53';
  const passed = position(fen, 'a4', cp(160, ['a2a4']), cp(160));
  assert.equal(aspectEvidence(passed, 'endgame').get('Final'), 'Peão passado');

  const king = position(fen, 'Kf4', cp(160, ['g3f4']), cp(160));
  assert.equal(aspectEvidence(king, 'endgame').get('Final'), 'Centralização do rei');

  const inactive = position(fen, 'Kh2', cp(160, ['g3h2']), cp(160));
  assert.equal(aspectEvidence(inactive, 'endgame').has('Final'), false);

  const oppositionFen = '8/4k3/8/8/3K4/8/8/8 w - - 0 50';
  const opposition = position(oppositionFen, 'Ke5', cp(0, ['d4e5']), cp(0));
  assert.equal(aspectEvidence(opposition, 'endgame').get('Final'), 'Oposição entre os reis');
});


test('review classification preserves precedence and compares only same-depth MultiPV', async () => {
  const { classifyReviewMove, multiPvMargin, winPercent, brilliantDecisionEvidence, searchComplexityEvidence } =
    await import('../dist/review-classification.js');
  const cp = (white, depth = 16) => ({ type: 'cp', white, value: white, depth });
  const mate = (white, value, depth = 16) => ({ type: 'mate', white, value, depth });
  const equalLines = [cp(120), cp(-120)];
  const whiteMargin = multiPvMargin(equalLines, 'w');
  const blackMargin = multiPvMargin([cp(-120), cp(120)], 'b');
  assert.ok(whiteMargin >= 12);
  assert.ok(blackMargin >= 12);
  assert.equal(multiPvMargin([cp(120, 16), cp(-120, 14)], 'w'), 0);

  const base = {
    side: 'w', before: cp(0), after: cp(0),
    actual: 'e2e4', bestMove: 'e2e4',
  };
  assert.equal(classifyReviewMove(base), 'best');
  assert.equal(classifyReviewMove({ ...base, chanceLost: true, opening: true }), 'chance-lost');
  assert.equal(classifyReviewMove({ ...base, opening: true }), 'theory');
  assert.equal(classifyReviewMove({
    ...base, before: cp(0), after: cp(-100), chanceLost: true,
  }), 'chance-lost');
  assert.equal(classifyReviewMove({
    ...base, before: cp(0), after: cp(-1000), chanceLost: true,
  }), 'blunder');
  assert.equal(classifyReviewMove({
    ...base, before: cp(0), after: cp(-1000), opening: true, chanceLost: true,
  }), 'blunder');
  const sacrificeEvidence = {
    qualifies: true, netMaterialCost: 3, reason: 'voluntary-piece-offer',
  };
  const brilliantBefore = cp(0);
  brilliantBefore.pv = ['d2d4'];
  const brilliantRunnerUp = cp(-20);
  brilliantRunnerUp.pv = ['e2e4'];
  const brilliantInput = {
    ...base, before: brilliantBefore, actual: 'd2d4', bestMove: 'd2d4',
    accepted: true, sacrifice: true, sacrificeEvidence,
    alternatives: [brilliantRunnerUp],
  };
  assert.equal(classifyReviewMove(brilliantInput), 'brilliant');
  const brilliantEvidence = brilliantDecisionEvidence({
    side: 'w', before: brilliantBefore, after: cp(0), actual: 'd2d4',
    accepted: true, loss: 0, alternatives: [brilliantRunnerUp], sacrificeEvidence,
    searchHistory: [
      {depth: 7, bestMove: 'd2d4'},
      {depth: 8, bestMove: 'd2d4'},
      {depth: 9, bestMove: 'd2d4'},
    ],
  });
  assert.equal(brilliantEvidence.qualifies, true);
  assert.equal(brilliantEvidence.humanFindingDifficulty, 'not-measured');
  assert.equal(brilliantEvidence.viableAlternatives, 1);
  const complexity = searchComplexityEvidence([
    {depth: 7, bestMove: 'a2a3'},
    {depth: 8, bestMove: 'a2a3'},
    {depth: 9, bestMove: 'e2e4'},
    {depth: 10, bestMove: 'b2b3'},
    {depth: 11, bestMove: 'b2b3'},
    {depth: 12, bestMove: 'b2b3'},
    {depth: 13, bestMove: 'b2b3'},
    {depth: 14, bestMove: 'b2b3'},
    {depth: 15, bestMove: 'b2b3'},
  ]);
  assert.equal(complexity.status, 'measured-engine-search-history');
  assert.equal(complexity.bestMoveSwitches, 2);
  assert.equal(complexity.firstFinalBestDepth, 10);
  assert.equal(complexity.finalMoveStableIterations, 6);
  assert.equal(complexity.searchDifficultyProxy, 'uncertain');
  assert.equal(complexity.humanFindingDifficulty, 'not-measured');
  assert.equal(searchComplexityEvidence(null).searchDifficultyProxy, 'unavailable');
  assert.notEqual(classifyReviewMove({
    ...brilliantInput, alternatives: [],
  }), 'brilliant');
  const greatBest = cp(120);
  greatBest.pv = ['d2d4'];
  const greatSecond = cp(-120);
  greatSecond.pv = ['e2e4'];
  assert.equal(classifyReviewMove({
    ...base, before: greatBest, after: cp(120),
    actual: 'd2d4', bestMove: 'd2d4', accepted: true,
    alternatives: [greatSecond],
  }), 'great');
  const winningBefore = cp(700);
  winningBefore.pv = ['d2d4'];
  const stillWinningAlternative = cp(600);
  stillWinningAlternative.pv = ['e2e4'];
  assert.notEqual(classifyReviewMove({
    ...base, actual: 'd2d4', accepted: true, sacrifice: true,
    sacrificeEvidence, before: winningBefore, after: cp(700),
    alternatives: [stillWinningAlternative],
  }), 'brilliant');
  assert.notEqual(classifyReviewMove({
    ...brilliantInput, after: cp(-500),
  }), 'brilliant');
  assert.equal(classifyReviewMove({
    ...base, actual: 'd2d4', accepted: false,
    alternatives: [cp(120, 16), cp(-120, 14)],
  }), 'excellent');

  const blackLoss = classifyReviewMove({
    side: 'b', before: cp(0), after: cp(100),
    actual: 'e7e5', bestMove: 'd7d5',
  });
  const whiteLoss = classifyReviewMove({
    side: 'w', before: cp(0), after: cp(-100),
    actual: 'e2e4', bestMove: 'd2d4',
  });
  assert.equal(blackLoss, 'inaccuracy');
  assert.equal(whiteLoss, 'inaccuracy');
  assert.equal(winPercent(mate(1, 4)), 100);
  assert.equal(winPercent(mate(-1, -3)), 0);
});


test('win-loss accuracy is side-symmetric and game aggregation never mixes players', () => {
  const whiteLoss = moveAccuracyBetween(cp(0), cp(-100), 'w');
  const blackLoss = moveAccuracyBetween(cp(0), cp(100), 'b');
  const unchanged = moveAccuracyBetween(cp(0), cp(0), 'w');
  assert.equal(whiteLoss, blackLoss);
  assert.ok(unchanged > whiteLoss);
  assert.equal(moveAccuracyBetween(mate(1), cp(0), 'w'),
    moveAccuracyBetween(mate(-1), cp(0), 'b'));

  const path = [
    {},
    { move: { color: 'w' }, accuracy: 91 },
    { move: { color: 'b' }, accuracy: 12 },
    { move: { color: 'w' }, accuracy: 83 },
    { move: { color: 'b' }, accuracy: 24 },
  ];
  const white = aggregateGameAccuracy(path, 'w');
  const black = aggregateGameAccuracy(path, 'b');
  const whiteOnly = aggregateGameAccuracy([{}, path[1], path[3]], 'w');
  assert.equal(white, whiteOnly);
  assert.ok(white > black);
  assert.equal(aggregateGameAccuracy([{}], 'w'), null);
  assert.equal(aggregateGameAccuracy([{}, 
    { move: { color: 'w' }, accuracy: 91 },
    { move: { color: 'w' }, accuracy: null, scoreBounded: true },
  ], 'w'), null);
  const boundedPerformance = estimatePerformance(
    [{}, { scoreBounded: true }],
    'w',
    { TimeControl: '600+0', Site: 'https://lichess.org' }
  );
  assert.equal(boundedPerformance.reason, 'bounded-score');
});

test('performance feature extraction skips the first two plies and keeps each side separate', () => {
  const score = cp(80);
  const path = [
    { coach: { after: score } },
    { move: { color: 'w', san: 'e4' }, coach: { before: score, after: score } },
    { move: { color: 'b', san: 'e5' }, coach: { before: score, after: score } },
    { move: { color: 'w', san: 'Nf3' }, coach: { before: score, after: score } },
    { move: { color: 'b', san: 'Nc6' }, coach: { before: score, after: score } },
    { move: { color: 'w', san: 'Bb5' }, coach: { before: score, after: score } },
    { move: { color: 'b', san: 'a6' }, coach: null },
  ];
  assert.deepEqual(sideDecisions(path, 'w').map(item => item.san), ['Nf3', 'Bb5']);
  assert.deepEqual(sideDecisions(path, 'b').map(item => item.san), ['Nc6']);
});


test('piece-offer detection does not depend on the opponent accepting the offer in its PV', () => {
  const fen = '7k/8/4p3/8/8/2N5/8/K7 w - - 0 1';
  const board = new Chess(fen);
  const move = board.move('Nd5');
  const node = {
    parent: { fen },
    move,
    fen: move.after,
    coach: { after: { pv: ['h8g7'] } },
  };
  assert.equal(goodPieceSacrifice(Chess, node), true);

  const pawnFen = '7k/8/8/4P3/8/8/8/K7 w - - 0 1';
  const pawnBoard = new Chess(pawnFen);
  const pawnMove = pawnBoard.move('e6');
  const pawnNode = { move: pawnMove, fen: pawnMove.after, coach: { after: { pv: [] } } };
  assert.equal(goodPieceSacrifice(Chess, pawnNode), false);
});

test('review win probabilities support an explicitly selected slope', async () => {
  const { winPercent } = await import('../dist/review-classification.js');
  const score = cp(120);
  assert.ok(winPercent(score, 0.001) < winPercent(score, 0.005));
});

test('review win probabilities are independent of the CAPS2 calibration slope', async () => {
  const { winPercent } = await import('../dist/review-classification.js');
  const original = getAccuracyModel();
  const score = cp(500);
  try {
    installAccuracyModel({ version: 1, ...original, winK: 0.001 });
    const withLowSlope = winPercent(score);
    installAccuracyModel({ version: 1, ...original, winK: 0.005 });
    const withHighSlope = winPercent(score);
    assert.equal(withLowSlope, withHighSlope);
  } finally {
    installAccuracyModel({ version: 1, ...original });
  }
});



test('Chess.com Bullet games are detected and no longer rejected as an unsupported speed', () => {
  const headers = {
    Link: 'https://www.chess.com/analysis/game/live/188055534032/review',
    Site: 'Chess.com',
    TimeControl: '60',
  };
  assert.equal(gameTimeClass(headers), 'bullet');
  assert.equal(estimatePerformance([{}], 'w', headers).reason, 'short');
});

test('accuracy curves can be calibrated independently for Bullet, Blitz and Rapid', () => {
  const original = getAccuracyModel();
  const shared = {
    winK: original.winK,
    decay: original.decay,
    floor: original.floor,
    offset: original.offset,
    aggregation: original.aggregation,
    forcedPolicy: original.forcedPolicy,
  };
  const perSpeed = {
    bullet: { ...shared, winK: 0.001, decay: 0.05 },
    blitz: { ...shared, winK: 0.003, decay: 0.10 },
    rapid: { ...shared, winK: 0.006, decay: 0.18 },
  };
  try {
    installAccuracyModel({ version: 1, ...shared, byTimeClass: perSpeed });
    assert.equal(getAccuracyModel('bullet').winK, 0.001);
    assert.equal(getAccuracyModel('blitz').winK, 0.003);
    assert.equal(getAccuracyModel('rapid').winK, 0.006);
    const before = cp(200);
    const after = cp(0);
    const bullet = moveAccuracyBetween(before, after, 'w', 'bullet');
    const blitz = moveAccuracyBetween(before, after, 'w', 'blitz');
    const rapid = moveAccuracyBetween(before, after, 'w', 'rapid');
    assert.notEqual(bullet, blitz);
    assert.notEqual(blitz, rapid);
  } finally {
    installAccuracyModel({ version: 1, ...shared });
  }
});


test('rating-aware expected points are color-symmetric and monotonic', () => {
  const even = expectedPointsFromScore(cp(0), 'w', 0, 'blitz');
  const strongerRated = expectedPointsFromScore(cp(0), 'w', 400, 'blitz');
  const favorablePosition = expectedPointsFromScore(cp(200), 'w', 0, 'blitz');
  const mirroredPosition = expectedPointsFromScore(cp(-200), 'b', 0, 'blitz');

  assert.ok(strongerRated > even);
  assert.ok(favorablePosition > even);
  assert.ok(Math.abs(favorablePosition - mirroredPosition) < 1e-12);

  const whiteLoss = expectedPointsLoss(cp(150), cp(40), 'w', 200, 'rapid');
  const blackLoss = expectedPointsLoss(cp(-150), cp(-40), 'b', 200, 'rapid');
  assert.ok(Math.abs(whiteLoss - blackLoss) < 1e-12);
});

test('base move classes use rating-aware expected-points loss when ratings are available', async () => {
  const { classifyReviewMove } = await import('../dist/review-classification.js');
  const base = {
    side: 'w',
    before: cp(0),
    after: cp(-100),
    actual: 'd2d4',
    bestMove: 'e2e4',
    timeClass: 'blitz',
  };

  assert.equal(classifyReviewMove({ ...base, ratingDifference: 0 }), 'inaccuracy');
  assert.equal(classifyReviewMove({ ...base, ratingDifference: 400 }), 'excellent');
});

test('game accuracy keeps forced moves when fewer than five non-forced moves remain', () => {
  const original = getAccuracyModel();
  const model = {
    version: 1,
    winK: 0.00275,
    decay: 0.145,
    floor: 0,
    offset: 0,
    aggregation: 'mean',
    forcedPolicy: 'exclude',
  };
  try {
    installAccuracyModel(model);
    const short = [
      {},
      { move: { color: 'w' }, accuracy: 10, forced: true },
      { move: { color: 'w' }, accuracy: 90, forced: false },
      { move: { color: 'w' }, accuracy: 30, forced: true },
    ];
    assert.equal(aggregateGameAccuracy(short, 'w'), 43.3);

    const enough = [
      {},
      { move: { color: 'w' }, accuracy: 100, forced: true },
      ...[10, 20, 30, 40, 50].map(accuracy => ({
        move: { color: 'w' }, accuracy, forced: false,
      })),
    ];
    assert.equal(aggregateGameAccuracy(enough, 'w'), 30);
  } finally {
    installAccuracyModel({ ...original });
  }
});

test('centipawn floor is optional and separate from the final accuracy floor', () => {
  const original = getAccuracyModel();
  const base = {
    version: 1,
    winK: 0.00275,
    decay: 0.145,
    floor: 0,
    offset: 0,
    aggregation: 'mean',
    forcedPolicy: 'include',
  };
  assert.throws(() => installAccuracyModel({
    ...base, centipawnFloorPerPawn: 7,
  }), TypeError);
  try {
    installAccuracyModel({
      ...base,
      byTimeClass: { rapid: { ...base, centipawnFloorPerPawn: 0 } },
    });
    const withoutFloor = moveAccuracyBetween(cp(1400), cp(1300), 'w', 'rapid');

    installAccuracyModel({
      ...base,
      byTimeClass: { rapid: { ...base, centipawnFloorPerPawn: 2.25 } },
    });
    const withFloor = moveAccuracyBetween(cp(1400), cp(1300), 'w', 'rapid');
    assert.ok(withFloor < withoutFloor);
  } finally {
    installAccuracyModel({ ...original });
  }
});

test('bounded Stockfish scores are not treated as exact review evidence', () => {
  const before = { ...cp(340, ['e2e4', 'e7e5']), bound: 'lowerbound' };
  const after = cp(120, ['g1f3']);
  assert.equal(expectedPointsFromScore(null, 'w'), 0.5);
  assert.equal(expectedPointsFromScore(before, 'w'), null);
  assert.equal(expectedPointsLoss(before, after, 'w'), null);
  assert.equal(moveAccuracyBetween(before, after, 'w'), null);
  assert.equal(classifyReviewMove({
    side: 'w', before, after, actual: 'e2e4', bestMove: 'e2e4', accepted: true,
  }), null);
  assert.equal(multiPvMargin([before, cp(300, ['d2d4'])], 'w'), 0);
  assert.equal(multiPvMargin([cp(340, ['e2e4']), { ...cp(300, ['d2d4']), bound: 'upperbound' }], 'w'), 0);

  const node = position('7k/8/8/8/8/8/6K1/4R3 w - - 0 1', 'Re8+', before, after);
  node.coach.before = before;
  assert.equal(missedOpportunity(Chess, node.parent, node), null);
});

test('a bounded MultiPV alternative cannot be accepted as an exact best move', () => {
  const best = cp(320, ['e2e4'], 16);
  const boundedAlternative = { ...cp(315, ['d2d4'], 16), bound: 'upperbound' };
  const coach = { before: best, after: cp(280), best: 'e2e4', choices: [best, boundedAlternative] };
  assert.equal(acceptedMove(coach, 'e2e4'), true);
  assert.equal(acceptedMove(coach, 'd2d4'), false);
});

test('direct brilliant evidence rejects bounded root or resulting scores', () => {
  const before = { ...cp(320, ['e2e4']), bound: 'lowerbound' };
  const result = brilliantDecisionEvidence({
    side: 'w',
    before,
    after: cp(280),
    actual: 'e2e4',
    accepted: true,
    loss: 0,
    sacrificeEvidence: { qualifies: true },
    alternatives: [before, cp(250, ['d2d4'])],
  });
  assert.equal(result.qualifies, false);
  assert.equal(result.reason, 'bounded-engine-score');
  const boundedAlternative = brilliantDecisionEvidence({
    side: 'w',
    before: cp(320, ['e2e4']),
    after: cp(280),
    actual: 'e2e4',
    accepted: true,
    loss: 0,
    sacrificeEvidence: { qualifies: true },
    alternatives: [cp(320, ['e2e4']), { ...cp(250, ['d2d4']), bound: 'upperbound' }],
  });
  assert.equal(boundedAlternative.qualifies, false);
  assert.equal(boundedAlternative.reason, 'bounded-engine-score');
});
