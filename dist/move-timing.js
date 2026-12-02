const MAX_ELAPSED_SECONDS = 60 * 60;
const STANDARD_START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const TIME_PATTERN = /^(?:(\d+):)?(\d{1,2}):(\d{2})(?:\.(\d+))?$/;

function parseTimeValue(value) {
  if (typeof value !== 'string') return null;
  const match = value.trim().match(TIME_PATTERN);
  if (!match) return null;
  const hours = Number(match[1] || 0);
  const minutes = Number(match[2]);
  const seconds = Number(match[3] + (match[4] ? '.' + match[4] : ''));
  if (!Number.isFinite(hours) || !Number.isFinite(minutes) || !Number.isFinite(seconds) ||
      (match[1] !== undefined && minutes > 59) || seconds >= 60) return null;
  const total = hours * 3600 + minutes * 60 + seconds;
  return total >= 0 && total <= MAX_ELAPSED_SECONDS * 24 ? total : null;
}

function annotationValue(comment, key) {
  if (typeof comment !== 'string') return null;
  const match = comment.match(new RegExp('%' + key + '\\s+([^\\s\\]]+)', 'i'));
  return match?.[1] || null;
}

function parseTimeControl(value) {
  if (typeof value !== 'string') return null;
  const match = value.trim().match(/^(\d+(?:\.\d+)?)(?:\+(\d+(?:\.\d+)?))?$/);
  if (!match) return null;
  const base = Number(match[1]);
  const increment = Number(match[2] || 0);
  if (!Number.isFinite(base) || !Number.isFinite(increment) || base <= 0 || base > 24 * 3600 ||
      increment < 0 || increment > 600) return null;
  return { base, increment };
}

/**
 * Return the clock context for each mainline move. Explicit %emt annotations take
 * precedence. %clk values are converted only when the previous clock reading
 * for that same player is known, including a simple PGN TimeControl baseline.
 *
 * chess.js stores comments by resulting FEN. Repeated positions are therefore
 * treated as ambiguous rather than assigning one comment to multiple moves.
 */
export function initialGameClock(fen, timeControl) {
  return fen === STANDARD_START ? parseTimeControl(timeControl)?.base ?? null : null;
}

export function moveElapsedTimeDetails(moves, comments = [], timeControl = '') {
  if (!Array.isArray(moves) || !moves.length || !Array.isArray(comments)) return [];
  const commentsByFen = new Map();
  for (const item of comments) {
    if (typeof item?.fen === 'string' && typeof item.comment === 'string') {
      commentsByFen.set(item.fen, item.comment);
    }
  }
  const fenCounts = new Map();
  for (const move of moves) {
    if (typeof move?.after === 'string') {
      fenCounts.set(move.after, (fenCounts.get(move.after) || 0) + 1);
    }
  }

  const control = parseTimeControl(timeControl);
  const initialClock = initialGameClock(moves[0]?.before, timeControl);
  const previousClock = { w: initialClock, b: initialClock };
  const result = Array(moves.length).fill(null);

  moves.forEach((move, index) => {
    const color = move?.color;
    const fen = move?.after;
    if (!['w', 'b'].includes(color) || typeof fen !== 'string' || fenCounts.get(fen) !== 1) {
      if (['w', 'b'].includes(color)) previousClock[color] = null;
      return;
    }

    const comment = commentsByFen.get(fen);
    const explicitElapsed = parseTimeValue(annotationValue(comment, 'emt'));
    const clock = parseTimeValue(annotationValue(comment, 'clk'));

    const clockBefore = control ? previousClock[color] : null;
    const clockDelta = clockBefore !== null && clock !== null ? clockBefore + control.increment - clock : null;
    let seconds = null;
    let source = null;
    if (explicitElapsed !== null && explicitElapsed <= MAX_ELAPSED_SECONDS) {
      seconds = explicitElapsed;
      source = 'emt';
    } else if (clockDelta !== null && clockDelta >= 0 && clockDelta <= MAX_ELAPSED_SECONDS) {
      seconds = clockDelta;
      source = 'clk';
    }
    if (seconds !== null || clockBefore !== null || clock !== null) result[index] = {
      seconds: seconds === null ? null : Math.round(seconds * 10) / 10,
      source, clockBefore, clockAfter: clock,
    };

    // A missing clock on this move breaks the chain: the next clock would
    // otherwise include time spent on more than one move.
    previousClock[color] = clock;
  });
  return result;
}

export function moveElapsedTimes(moves, comments = [], timeControl = '') {
  return moveElapsedTimeDetails(moves, comments, timeControl).map(timing => timing?.seconds ?? null);
}

export function formatElapsedTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0 || seconds > MAX_ELAPSED_SECONDS) return null;
  if (seconds < 60) {
    const rounded = Math.round(seconds * 10) / 10;
    return String(rounded) + 's';
  }
  const whole = Math.floor(seconds);
  const minutes = Math.floor(whole / 60);
  const remainder = String(whole % 60).padStart(2, '0');
  return minutes + ':' + remainder;
}
