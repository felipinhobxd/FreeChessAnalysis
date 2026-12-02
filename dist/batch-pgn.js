export const batchLimit = 10;

export function splitBatchPgn(input) {
  const games = [];
  let lines = [];
  let inMoves = false;
  let comment = false;
  let variation = 0;
  for (const line of input.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const header = !comment && !variation && /^\s*\[[A-Za-z][A-Za-z0-9_]*\s+"(?:[^"\\]|\\.)*"\s*\]\s*$/.test(line);
    if (header && inMoves) {
      games.push(lines.join('\n').trim());
      lines = [];
      inMoves = false;
    }
    if (!header && line.trim() && !/^\s*[%;]/.test(line)) {
      inMoves = true;
      for (const char of line) {
        if (comment) {
          if (char === '}') comment = false;
        } else if (char === ';') break;
        else if (char === '{') comment = true;
        else if (char === '(') variation++;
        else if (char === ')') variation = Math.max(0, variation - 1);
      }
    }
    lines.push(line);
  }
  if (lines.join('\n').trim()) games.push(lines.join('\n').trim());
  return games;
}
