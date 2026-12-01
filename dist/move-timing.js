const MAX_ELAPSED_SECONDS = 60 * 60;
const STANDARD_START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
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

export function parseTimeControl(value) {
  if (typeof value !== 'string') return null;
  const match = value.trim().match(/^(\d+(?:\.\d+)?)(?:\+(\d+(?:\.\d+)?))?$/);
  if (!match) return null;
  const base = Number(match[1]);
  const increment = Number(match[2] || 0);
  if (!Number.isFinite(base) || !Number.isFinite(increment) || base <= 0 || base > 24 * 3600 ||
      increment < 0 || increment > 600) return null;
  return { base, increment };
}

export function normalizeTimeControl(value) {
  const control = parseTimeControl(value);
  return control ? String(control.base) + '+' + String(control.increment) : null;
}

/**
 * Return one timing record per mainline move. Explicit %emt annotations are
 * measured durations and are safe without a TimeControl header. A %clk delta
 * is used only when a supported TimeControl supplies the increment; otherwise
 * the result is unknown instead of silently assuming zero increment.
 *
 * chess.js stores comments by resulting FEN. Repeated positions are therefore
 * treated as ambiguous rather than assigning one comment to multiple moves.
 */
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
  // In a PGN fragment, the first observed clock per side can only anchor later moves.
  const initialClock = moves[0]?.before === STANDARD_START_FEN ? control?.base ?? null : null;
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

    if (explicitElapsed !== null && explicitElapsed <= MAX_ELAPSED_SECONDS) {
      result[index] = { seconds: Math.round(explicitElapsed * 10) / 10, source: 'emt' };
    } else if (control && clock !== null) {
      const previous = previousClock[color];
      if (previous !== null) {
        const elapsed = previous + control.increment - clock;
        if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed <= MAX_ELAPSED_SECONDS) {
          result[index] = { seconds: Math.round(elapsed * 10) / 10, source: 'clk' };
        }
      }
    }

    // A missing clock on this move breaks the chain: the next clock would
    // otherwise include time spent on more than one move.
    previousClock[color] = clock;
  });
  return result;
}

export function moveElapsedTimes(moves, comments = [], timeControl = '') {
  return moveElapsedTimeDetails(moves, comments, timeControl)
    .map(item => Number.isFinite(item?.seconds) ? item.seconds : null);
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
