import { profileProgress } from './member-progress.js';

const copy = {
  en: ['Error rate', 'Reviewed games', 'Latest 10 vs. previous 10', 'Monthly error rate', 'No dated reviews for this username yet.', 'Compare once you have 20 dated reviews with at least 30 decisions in each group.', 'Training focus', 'Opening', 'Middlegame', 'Endgame', 'Review the first move that left your pieces undeveloped or your king exposed. Compare it with the engine’s line.', 'Before you move, check the opponent’s threats, then look for checks, captures and forks.', 'Replay the position and compare king activity, pawn races and the engine’s line.', 'No phase has enough recent evidence for a training focus yet.', 'Practice with your puzzles', 'Includes inaccuracies, mistakes, blunders and missed opportunities. Rates are weighted by decisions.', 'percentage points', 'decisions', 'No data'],
  'pt-BR': ['Taxa de erros', 'Partidas revisadas', 'Últimas 10 × 10 anteriores', 'Taxa de erros por mês', 'Ainda não há revisões com data para este usuário.', 'A comparação aparece com 20 revisões datadas e pelo menos 30 decisões em cada grupo.', 'Foco de treino', 'Abertura', 'Meio-jogo', 'Final', 'Reveja o primeiro lance que atrasou seu desenvolvimento ou expôs seu rei. Compare com a linha do motor.', 'Antes de jogar, confira as ameaças do adversário e procure xeques, capturas e garfos.', 'Rejogue a posição e compare a atividade do rei, a corrida de peões e a linha do motor.', 'Ainda faltam dados recentes para apontar uma fase como foco de treino.', 'Treinar com seus puzzles', 'Inclui imprecisões, erros, erros graves e oportunidades perdidas. As taxas são ponderadas pelo número de decisões.', 'pontos percentuais', 'decisões', 'Sem dados'],
  es: ['Tasa de errores', 'Partidas revisadas', 'Últimas 10 frente a las 10 anteriores', 'Tasa mensual de errores', 'Aún no hay revisiones con fecha para este usuario.', 'La comparación requiere 20 revisiones con fecha y al menos 30 decisiones por grupo.', 'Prioridad de entrenamiento', 'Apertura', 'Medio juego', 'Final', 'Revisa la primera jugada que retrasó tu desarrollo o dejó expuesto a tu rey. Compárala con la línea del motor.', 'Antes de jugar, comprueba las amenazas rivales y busca jaques, capturas y dobles ataques.', 'Repite la posición y compara la actividad del rey, la carrera de peones y la línea del motor.', 'Aún faltan datos recientes para elegir una fase de entrenamiento.', 'Entrenar con tus problemas', 'Incluye imprecisiones, errores, errores graves y oportunidades perdidas. Las tasas se ponderan por decisiones.', 'puntos porcentuales', 'decisiones', 'Sin datos'],
  fr: ['Taux d’erreurs', 'Parties analysées', '10 dernières contre les 10 précédentes', 'Taux d’erreurs mensuel', 'Aucune analyse datée pour ce pseudo.', 'La comparaison exige 20 analyses datées et au moins 30 décisions par groupe.', 'Priorité d’entraînement', 'Ouverture', 'Milieu de partie', 'Finale', 'Rejouez le premier coup qui a retardé votre développement ou exposé votre roi. Comparez avec la ligne du moteur.', 'Repérez les menaces adverses, puis cherchez les échecs, les prises et les fourchettes.', 'Rejouez la position et comparez l’activité du roi, la course des pions et la ligne du moteur.', 'Les données récentes ne suffisent pas pour choisir une phase à travailler.', 'S’entraîner avec ses exercices', 'Inclut les imprécisions, les erreurs, les gaffes et les occasions manquées. Les taux sont pondérés par décision.', 'points de pourcentage', 'décisions', 'Aucune donnée'],
};

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  if (className) node.className = className;
  return node;
}

export function renderMemberProgress(games, usernames, locale) {
  const info = profileProgress(games, usernames);
  const [errorRate, reviewed, comparison, monthly, noDated, sample, focus, opening, middle, end,
    openingTip, middleTip, endTip, noFocus, practice, methodology, points, decisions, noData] =
    copy[locale] ?? copy[locale.split('-')[0]] ?? copy.en;
  const compact = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 });
  const monthLabel = new Intl.DateTimeFormat(locale, { month: 'short', year: '2-digit', timeZone: 'UTC' });
  const rate = value => value === null ? '—' : percent.format(value);
  const dashboard = document.getElementById('member-progress');
  const metrics = element('dl', undefined, 'progress-metrics');
  for (const [label, value] of [[errorRate, rate(info.totals.rate)], [reviewed, compact.format(info.totals.games)],
    [comparison, info.delta === null ? '—' : new Intl.NumberFormat(locale, {
      signDisplay: 'exceptZero', maximumFractionDigits: 1,
    }).format(info.delta * 100) + ' ' + points]]) {
    const card = element('div');
    card.append(element('dt', label), element('dd', value));
    metrics.append(card);
  }
  const trend = element('section', undefined, 'progress-trend');
  dashboard.replaceChildren(metrics, trend);
  if (info.delta === null) trend.append(element('small', sample));
  else trend.append(element('small', rate(info.previous.rate) + ' → ' + rate(info.latest.rate)));

  trend.prepend(element('h3', monthly));
  if (!info.months.length) trend.append(element('p', noDated));
  else {
    const chart = element('div', undefined, 'progress-chart');
    const values = element('div', undefined, 'progress-chart-values');
    const detail = element('p', undefined, 'progress-chart-detail');
    detail.setAttribute('aria-live', 'polite');
    const buttons = [];
    for (const month of info.months) {
      const label = monthLabel.format(new Date(month.month + '-01'));
      const summary = label + ' · ' + (month.rate === null ? noData
        : rate(month.rate) + ' · ' + compact.format(month.decisions) + ' ' + decisions);
      const bar = element('button', undefined, 'progress-bar');
      bar.type = 'button';
      bar.setAttribute('aria-label', summary);
      bar.title = summary;
      const fill = element('span');
      fill.style.blockSize = month.rate === null ? '0' : 'max(3px, ' + month.rate * 100 + '%)';
      if (month.rate === null) bar.classList.add('progress-gap');
      bar.append(fill);
      const axis = element('small', label);
      const slot = element('div');
      slot.append(bar, axis);
      values.append(slot);
      bar.onclick = () => {
        for (const button of buttons) button.setAttribute('aria-pressed', String(button === bar));
        detail.textContent = summary;
      };
      buttons.push(bar);
    }
    const legend = element('div', undefined, 'progress-chart-scale');
    legend.append(...[1, 0.5, 0].map(value => element('small', percent.format(value))));
    chart.append(legend, values);
    trend.append(chart, detail);
    buttons.at(-1).click();
  }

  const advice = element('section', undefined, 'progress-advice');
  advice.append(element('h3', focus));
  if (info.focus) {
    const [label, tip] = {
      opening: [opening, openingTip], middlegame: [middle, middleTip], endgame: [end, endTip],
    }[info.focus.phase];
    advice.append(element('strong', label + ' · ' + rate(info.focus.rate)),
      element('small', compact.format(info.focus.errors) + ' / ' + compact.format(info.focus.decisions) + ' ' + decisions),
      element('p', tip));
    const link = element('a', practice);
    link.href = '/analysis?section=puzzles';
    if (info.exampleId) {
      const example = element('a', ({
        en: 'Open a recent review', 'pt-BR': 'Abrir uma revisão recente',
        es: 'Abrir una revisión reciente', fr: 'Ouvrir une analyse récente',
      })[locale] ?? 'Open a recent review');
      example.href = '/analysis?study=' + encodeURIComponent(info.exampleId);
      advice.append(example);
    }
    advice.append(link);
  } else advice.append(element('p', noFocus));
  const phases = element('section', undefined, 'progress-phases');
  const heading = ({ 'pt-BR': 'Por fase · até 20 partidas', fr: 'Par phase · 20 parties maximum',
    es: 'Por fase · hasta 20 partidas' })[locale] ?? 'By phase · up to 20 games';
  phases.append(element('h3', heading));
  const rows = element('dl');
  for (const [index, phase] of info.phaseStats.entries()) {
    const row = element('div');
    const value = element('dd');
    value.append(element('strong', rate(phase.rate)),
      element('small', phase.decisions ? compact.format(phase.errors) + ' / ' + compact.format(phase.decisions) + ' ' + decisions : noData));
    if (phase.change !== null) value.append(element('small', rate(phase.prior.rate) + ' → ' + rate(phase.recent.rate)));
    row.append(element('dt', [opening, middle, end][index]), value);
    rows.append(row);
  }
  phases.append(rows);
  const details = element('details', undefined, 'progress-method');
  details.append(element('summary', ({ 'pt-BR': 'Como calculamos', fr: 'Méthode de calcul',
    es: 'Cómo se calcula' })[locale] ?? 'How we calculate this'), element('p', methodology));
  dashboard.prepend(advice);
  dashboard.append(phases, details);
}
