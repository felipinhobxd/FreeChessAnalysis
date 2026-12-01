const ERRORS = new Set(['inaccuracy', 'mistake', 'blunder', 'chance-lost']);

const MOTIFS = Object.freeze({
  fork: {
    label: 'Garfo',
    advice: 'Antes de confirmar um lance, procure ataques duplos contra o rei, a dama e outras peças importantes.',
  },
  pin: {
    label: 'Cravada',
    advice: 'Confira as peças alinhadas atrás de uma peça atacada e se ela pode realmente se mover.',
  },
  skewer: {
    label: 'Espeto',
    advice: 'Observe se uma peça valiosa está atrás da peça que você está atacando.',
  },
  'discovered-attack': {
    label: 'Ataque descoberto',
    advice: 'Antes de mover uma peça, confira quais linhas de ataque ela está bloqueando.',
  },
  'remove-defender': {
    label: 'Remoção do defensor',
    advice: 'Conte os defensores reais da peça importante antes de capturar ou trocar.',
  },
  deflection: {
    label: 'Desvio do defensor',
    advice: 'Procure ameaças que possam afastar o único defensor de uma peça importante.',
  },
  attraction: {
    label: 'Atração',
    advice: 'Confira se uma resposta forçada pode atrair uma peça adversária para uma casa vulnerável.',
  },
  'trapped-piece': {
    label: 'Peça presa',
    advice: 'Observe as rotas de fuga das peças e identifique quando uma delas não tem casas seguras.',
  },
  attack: {
    label: 'Tática forçada',
    advice: 'Em cada posição crítica, procure xeques, capturas e ameaças forçadas antes de escolher um plano tranquilo.',
  },
  mate: {
    label: 'Mate perdido',
    advice: 'Quando houver uma posição favorável, procure xeques forçados e possíveis sequências de mate antes de jogar.',
  },
  piece: {
    label: 'Ganho de material',
    advice: 'Quando surgir uma sequência para ganhar material, calcule também as melhores respostas e possíveis recapturas.',
  },
  advantage: {
    label: 'Vantagem não convertida',
    advice: 'Quando estiver melhor, procure simplificar sem permitir contra-jogo ou perder material.',
  },
});

const PHASES = Object.freeze({
  opening: {
    label: 'Abertura',
    advice: 'Priorize desenvolver as peças menores, disputar o centro e colocar o rei em segurança.',
  },
  middlegame: {
    label: 'Meio-jogo',
    advice: 'Antes de executar seu plano, confira os xeques, as capturas e as ameaças do adversário.',
  },
  endgame: {
    label: 'Final',
    advice: 'Ative o rei, conte as corridas de peões e calcule com cuidado os finais de peões.',
  },
});

const ERROR_FOCUS = Object.freeze({
  inaccuracy: { label: 'Imprecisões', advice: 'Compare mais de um lance candidato e confira a resposta mais forte do adversário antes de decidir.' },
  mistake: { label: 'Erros', advice: 'Antes de confirmar cada lance, faça uma última verificação de xeques, capturas e ameaças para os dois lados.' },
  blunder: { label: 'Erros graves', advice: 'Adote uma pausa de segurança: confira primeiro o que o adversário ameaça e se alguma peça sua ficará pendurada.' },
  'chance-lost': { label: 'Oportunidades perdidas', advice: 'Em cada posição crítica, procure xeques, capturas e ameaças forçadas antes de escolher um plano tranquilo.' },
});

export function opportunityPattern(chanceLost) {
  if (!chanceLost) return null;
  if (MOTIFS[chanceLost.motif]) return chanceLost.motif;
  if (chanceLost.kind === 'mate' || chanceLost.kind === 'faster-mate') return 'mate';
  if (chanceLost.kind === 'piece' || chanceLost.kind === 'advantage' || chanceLost.kind === 'attack') {
    return chanceLost.kind;
  }
  return null;
}

export function patternDetails(key) {
  const item = MOTIFS[key];
  return item ? { key, label: item.label, advice: item.advice } : null;
}

function countBy(items, keyOf) {
  const counts = new Map();
  for (const item of items) {
    const key = keyOf(item);
    if (!key) continue;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
}

/**
 * Summarize only evidence already produced by the game review.
 * It never runs the engine or infers a recurring weakness from a single mistake.
 */
export function summarizeReview(path, {
  phaseForPosition,
  expectedPointsLoss,
  ratingDifference = { w: null, b: null },
  timeClass = null,
} = {}) {
  const rows = (Array.isArray(path) ? path : []).slice(1).map((node, index) => ({
    node,
    ply: index + 1,
  }));

  return ['w', 'b'].map(color => {
    const decisions = rows.filter(({ node }) =>
      node?.move?.color === color &&
      !node.forced &&
      node.classification &&
      node.classification !== 'theory'
    );
    const errors = decisions.filter(({ node }) => ERRORS.has(node.classification));
    const motifs = countBy(errors, ({ node }) => opportunityPattern(node.chanceLost));
    const repeatedMotif = motifs[0]?.[1] >= 2 ? motifs[0][0] : null;

    const phaseCounts = new Map();
    for (const item of decisions) {
      const phase = typeof phaseForPosition === 'function'
        ? phaseForPosition(item.node.parent?.fen, item.ply)
        : 'middlegame';
      if (!PHASES[phase]) continue;
      const current = phaseCounts.get(phase) || { decisions: 0, errors: 0 };
      current.decisions++;
      if (ERRORS.has(item.node.classification)) current.errors++;
      phaseCounts.set(phase, current);
    }
    const weakestPhase = [...phaseCounts.entries()]
      .filter(([, stats]) => stats.decisions >= 4 && stats.errors >= 2)
      .map(([phase, stats]) => ({ phase, ...stats, rate: stats.errors / stats.decisions }))
      .sort((a, b) => b.rate - a.rate || b.errors - a.errors || a.phase.localeCompare(b.phase))[0] || null;

    const errorClasses = countBy(errors, ({ node }) => ERROR_FOCUS[node.classification] ? node.classification : null);
    const repeatedClass = errorClasses[0]?.[1] >= 2 ? errorClasses[0][0] : null;

    let focus = null;
    if (repeatedMotif) {
      focus = { kind: 'motif', key: repeatedMotif, count: motifs[0][1], ...MOTIFS[repeatedMotif] };
    } else if (weakestPhase) {
      focus = { kind: 'phase', key: weakestPhase.phase, count: weakestPhase.errors, ...PHASES[weakestPhase.phase] };
    } else if (repeatedClass) {
      focus = { kind: 'error-class', key: repeatedClass, count: errorClasses[0][1], ...ERROR_FOCUS[repeatedClass] };
    }

    let worstMove = null;
    let worstLoss = 0;
    if (typeof expectedPointsLoss === 'function') {
      for (const { node } of errors) {
        if (!node.coach?.before || !node.coach?.after) continue;
        const loss = expectedPointsLoss(
          node.coach.before,
          node.coach.after,
          color,
          ratingDifference?.[color] ?? null,
          timeClass
        );
        if (Number.isFinite(loss) && loss > worstLoss) {
          worstLoss = loss;
          worstMove = node;
        }
      }
    }

    return {
      color,
      decisions: decisions.length,
      errors: errors.length,
      status: decisions.length < 6 ? 'short' : 'ready',
      focus,
      worstMove,
      worstLoss,
      phaseCounts: Object.fromEntries(phaseCounts),
    };
  });
}
