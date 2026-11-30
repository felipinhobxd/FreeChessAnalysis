import { createHash } from 'node:crypto';

/**
 * Stable three-way, player-disjoint research partition.
 * The assignment is deterministic and case-insensitive.
 */
export function playerPartition(username) {
  const normalized = String(username ?? '').trim().toLowerCase();
  if (!normalized) return null;
  const fraction = createHash('sha256').update(normalized).digest().readUInt32BE(0) / 0x100000000;
  if (fraction < 0.60) return 'train';
  if (fraction < 0.80) return 'validation';
  return 'test';
}

/** Legacy 70/30 split retained for older research artifacts. */
export function playerSplit(username) {
  const hash = createHash('sha256').update(String(username).toLowerCase()).digest();
  return hash[0] % 10 <= 6 ? 'train' : 'test';
}
export function ratingBand(rating) {
  if (!Number.isFinite(rating)) return 'unknown';
  if (rating < 800) return '<800';
  if (rating < 1200) return '800-1199';
  if (rating < 1600) return '1200-1599';
  if (rating < 2000) return '1600-1999';
  if (rating < 2400) return '2000-2399';
  return '2400+';
}
export function gameLengthBand(plies) {
  if (!Number.isFinite(plies) || plies < 0) return 'unknown';
  if (plies < 40) return '20-39';
  if (plies < 60) return '40-59';
  if (plies < 80) return '60-79';
  return '80+';
}
export function pgnPlyCount(pgn) {
  const body = String(pgn || '')
    .replace(/^\s*\[[^\r\n]*\]\s*$/gm, ' ')
    .replace(/\{[^}]*\}/gs, ' ')
    .replace(/;[^\r\n]*/g, ' ')
    .replace(/\([^()]*\)/g, ' ')
    .replace(/\$\d+/g, ' ')
    .replace(/\d+\.(?:\.\.)?/g, ' ');
  const san = /^(?:O-O(?:-O)?[+#]?|[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?[+#]?)$/;
  return body.trim().split(/\s+/).filter(token => san.test(token.replace(/[!?]+$/g, ''))).length;
}
export function resultFromPgn(pgn) {
  const match = /^\s*\[Result\s+"(1-0|0-1|1\/2-1\/2|\*)"\]\s*$/im.exec(String(pgn || ''));
  return match?.[1] || '*';
}
function apportion(rows, requested, weightFor) {
  const target = Math.min(Math.max(0, Math.floor(requested || 0)), rows.reduce((sum, row) => sum + row.count, 0));
  let remaining = target;
  while (remaining > 0) {
    const available = rows.filter(row => row.quota < row.count && weightFor(row) > 0);
    if (!available.length) break;
    const totalWeight = available.reduce((sum, row) => sum + weightFor(row), 0);
    const round = remaining;
    const shares = available.map(row => {
      const exact = round * weightFor(row) / totalWeight;
      const add = Math.min(row.count - row.quota, Math.floor(exact));
      return { row, add, fraction: exact - Math.floor(exact) };
    });
    let assigned = 0;
    for (const share of shares) {
      share.row.quota += share.add;
      assigned += share.add;
    }
    remaining -= assigned;
    if (remaining > 0 && assigned === 0) {
      for (const share of shares.sort((a, b) => b.fraction - a.fraction || String(a.row.key).localeCompare(String(b.row.key)))) {
        if (!remaining) break;
        if (share.row.quota < share.row.count) {
          share.row.quota++;
          remaining--;
        }
      }
    }
  }
  return new Map(rows.map(row => [row.key, row.quota]));
}
export function allocateProportional(entries, requested) {
  const rows = entries.map(entry => ({ key: entry.key, count: Math.max(0, Math.floor(entry.count || 0)), quota: 0 }));
  const target = Math.min(Math.max(0, Math.floor(requested || 0)), rows.reduce((sum, row) => sum + row.count, 0));
  const active = rows.filter(row => row.count > 0);
  if (target >= active.length && target > 0) for (const row of active) row.quota = 1;
  const assigned = rows.reduce((sum, row) => sum + row.quota, 0);
  return apportion(rows, target - assigned, row => row.count - row.quota);
}
export function allocateWeighted(entries, requested, weights = {}) {
  const rows = entries.map(entry => ({
    key: entry.key,
    count: Math.max(0, Math.floor(entry.count || 0)),
    weight: Math.max(0, Number(weights[entry.key] ?? entry.weight ?? 1)),
    quota: 0,
  }));
  return apportion(rows, requested, row => row.weight);
}
