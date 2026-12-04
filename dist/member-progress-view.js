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
  const [errorRate, , comparison, , noDated, sample, focus, opening, middle, end,
    openingTip, middleTip, endTip, noFocus, practice, methodology, points, decisions, noData] =
    copy[locale] ?? copy[locale.split('-')[0]] ?? copy.en;
  const compact = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 });
  const rate = value => value === null ? '—' : percent.format(value);
  const dashboard = document.getElementById('member-progress');
  const localized = ({
    'pt-BR': ['Evolução por partida', 'Precisão média', 'Erros na abertura', 'Erros graves', 'Brilhantes', 'Melhorou', 'Piorou', 'Estável', 'partidas com dados'],
    es: ['Evolución por partida', 'Precisión media', 'Errores en la apertura', 'Errores graves', 'Brillantes', 'Mejoró', 'Empeoró', 'Estable', 'partidas con datos'],
    fr: ['Évolution par partie', 'Précision moyenne', 'Erreurs en ouverture', 'Gaffes', 'Coups brillants', 'En progrès', 'En baisse', 'Stable', 'parties avec données'],
  })[locale] ?? ['Game-by-game progress', 'Average accuracy', 'Opening errors', 'Blunders', 'Brilliant moves', 'Improved', 'Declined', 'Stable', 'games with data'];
  const [title, accuracy, openingErrors, blunders, brilliants, improved, declined, stable, coverage] = localized;
  const plain = ({
    'pt-BR': ['Veja o que mudou nas partidas que você já revisou.', 'Média das revisões com precisão registrada.', 'Erros a cada 100 lances avaliados', 'Escolha uma métrica e toque em uma barra para ver a partida.', 'A comparação usa as 10 partidas mais recentes e as 10 anteriores.'],
    es: ['Descubre qué cambió en las partidas que ya analizaste.', 'Media de los análisis con precisión registrada.', 'Errores por cada 100 jugadas evaluadas', 'Elige una métrica y toca una barra para ver la partida.', 'Se comparan las 10 partidas más recientes con las 10 anteriores.'],
    fr: ['Voyez ce qui a changé dans les parties déjà analysées.', 'Moyenne des analyses avec une précision enregistrée.', 'Erreurs pour 100 coups évalués', 'Choisissez une mesure et touchez une barre pour voir la partie.', 'Les 10 dernières parties sont comparées aux 10 précédentes.'],
  })[locale] ?? ['See what changed in the games you reviewed.', 'Average for reviews with an accuracy score.', 'Errors per 100 evaluated moves', 'Choose a metric and select a bar to see the game.', 'Compares your latest 10 games with the previous 10.'];
  const [intro, accuracyHelp, perHundred, chartHelp, compareHelp] = plain;
  const number = value => value == null ? '—' : compact.format(value);
  function movement(delta, higherIsBetter = false) {
    if (delta === null) return null;
    const value = Math.round(delta * 1000) / 10;
    const better = higherIsBetter ? value > 0 : value < 0;
    const arrow = value < 0 ? '↓ ' : value > 0 ? '↑ ' : '→ ';
    const node = element('small', arrow + (value === 0 ? stable : better ? improved : declined) +
      ' · ' + number(Math.abs(value)) + ' ' + points, 'progress-movement');
    node.dataset.trend = value === 0 ? 'steady' : better ? 'better' : 'worse';
    return node;
  }
  const metrics = element('dl', undefined, 'progress-metrics');
  const accuracyChange = [info.recentAccuracy, info.previousAccuracy].every(Number.isFinite)
    ? movement(info.recentAccuracy - info.previousAccuracy, true) : null;
  for (const [label, value, detail, change] of [
    [accuracy, rate(info.summary.accuracy), accuracyChange ? compareHelp + ' ' + rate(info.previousAccuracy) + ' → ' + rate(info.recentAccuracy) : accuracyHelp, accuracyChange],
    [openingErrors, info.summary.opening.rate == null ? '—' : number(info.summary.opening.rate * 100), perHundred],
    [blunders, number(info.summary.blunders?.count), info.summary.blunders && number(info.summary.blunders.games) + ' ' + coverage],
    [brilliants, number(info.summary.brilliants?.count), info.summary.brilliants && number(info.summary.brilliants.games) + ' ' + coverage],
  ]) {
    const card = element('div');
    card.append(element('dt', label), element('dd', value));
    if (detail) card.append(element('small', detail));
    if (change) card.append(change);
    metrics.append(card);
  }
  const trend = element('section', undefined, 'progress-trend');
  trend.append(element('h3', title), element('small', comparison));
  const delta = movement(info.delta);
  trend.append(delta ?? element('small', sample));
  if (delta) trend.append(element('small', rate(info.previous.rate) + ' → ' + rate(info.latest.rate)));
  dashboard.replaceChildren(element('p', intro, 'progress-intro'), metrics, trend);
  if (!info.history.length) trend.append(element('p', noDated));
  else {
    const controls = element('div', undefined, 'progress-switch');
    const plot = element('div');
    const detail = element('div', undefined, 'progress-chart-detail');
    const dates = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' });
    const openReview = ({ 'pt-BR': 'Abrir revisão', es: 'Abrir revisión', fr: 'Ouvrir l’analyse' })[locale] ?? 'Open review';
    detail.setAttribute('aria-live', 'polite');
    const axes = [['accuracy', accuracy], ['errors', errorRate], ['opening', opening], ['middlegame', middle], ['endgame', end], ['blunders', blunders], ['brilliants', brilliants]];
    const tabs = axes.map(([key, label]) => {
      const button = element('button', label);
      button.type = 'button';
      button.onclick = () => draw(key);
      controls.append(button);
      return button;
    });
    function draw(key) {
      tabs.forEach((button, index) => button.setAttribute('aria-pressed', String(axes[index][0] === key)));
      const values = info.history.map(row => row[key]);
      const counts = key === 'blunders' || key === 'brilliants';
      const scale = counts ? Math.max(2, 2 * Math.ceil(Math.max(...values.filter(Number.isFinite), 0) / 2)) : 1;
      const formatted = value => Number.isFinite(value) ? (counts ? number(value) : rate(value)) : noData;
      const chart = element('div', undefined, 'progress-chart');
      const guide = element('div', undefined, 'progress-chart-scale');
      guide.append(...[scale, scale / 2, 0].map(value => element('small', formatted(value))));
      const bars = element('div', undefined, 'progress-chart-values');
      const targets = [];
      info.history.forEach(({ day, id }, index) => {
        const value = values[index];
        const description = dates.format(new Date(day)) + ' · ' + formatted(value);
        const button = element('button', undefined, 'progress-bar');
        button.type = 'button';
        button.title = description;
        button.setAttribute('aria-label', description);
        const fill = element('span');
        fill.style.blockSize = Number.isFinite(value) ? 'max(3px, ' + value / scale * 100 + '%)' : '0';
        button.append(fill);
        button.onclick = () => {
          for (const target of targets) target.setAttribute('aria-pressed', String(target === button));
          detail.replaceChildren(element('span', description));
          if (id) {
            const link = element('a', openReview);
            link.href = '/analysis?study=' + encodeURIComponent(id);
            detail.append(link);
          }
        };
        const slot = element('div');
        slot.append(button);
        if (index === 0 || index === values.length - 1) slot.append(element('small', String(index + 1)));
        targets.push(button);
        bars.append(slot);
      });
      chart.append(guide, bars);
      plot.replaceChildren(chart);
      const latest = values.findLastIndex(Number.isFinite);
      targets[latest < 0 ? targets.length - 1 : latest].click();
    }
    trend.append(element('small', chartHelp), controls, plot, detail);
    draw(info.history.some(row => row.accuracy !== null) ? 'accuracy' : 'errors');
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
  phases.append(element('h3', heading), element('p', perHundred, 'progress-phase-note'));
  const rows = element('dl');
  for (const [index, phase] of info.phaseStats.entries()) {
    const row = element('div');
    const value = element('dd');
    value.append(element('strong', phase.rate == null ? '—' : number(phase.rate * 100)),
      element('small', phase.decisions ? compact.format(phase.errors) + ' / ' + compact.format(phase.decisions) + ' ' + decisions : noData));
    if (phase.change !== null) value.append(movement(phase.change));
    row.append(element('dt', [opening, middle, end][index]), value);
    rows.append(row);
  }
  phases.append(rows);
  const details = element('details', undefined, 'progress-method');
  details.append(element('summary', ({ 'pt-BR': 'Como calculamos', fr: 'Méthode de calcul',
    es: 'Cómo se calcula' })[locale] ?? 'How we calculate this'), element('p', methodology));
  dashboard.append(phases, advice, details);
}
