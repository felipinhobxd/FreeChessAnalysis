import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createArchiveBackup, parseArchiveBackup, validBackupStudy,
  ARCHIVE_BACKUP_FORMAT, MAX_ARCHIVE_BACKUP_BYTES,
} from '../dist/archive-backup.js';

function sample(id = 'a'.repeat(64), date = 100) {
  const line = { type: 'cp', value: 35, white: 35, depth: 14, pv: ['e2e4', 'e7e5'] };
  return {
    id, date, name: 'Alice × Bob',
    data: { pgn: '1. e4 e5 *', ply: 1 },
    analysis: { version: 2, scoreBoundsVersion: 1, depth: 14, positions: [
      { lines: [line], best: 'e2e4' },
      { lines: [{ ...line, pv: ['e7e5'] }], best: 'e7e5' },
    ] },
    side: 'w',
    drills: { 1: { lives: 2, status: 'solved', hint: true, attempts: 3, answer: 'e2e4' } },
    panel: 'puzzles', puzzle: 1,
  };
}

test('full archive backup roundtrip preserves reviews, engine lines and puzzle progress', () => {
  const original = sample();
  const serialized = createArchiveBackup([original], '2026-11-30T12:00:00.000Z');
  const parsed = parseArchiveBackup(serialized);
  assert.equal(parsed.studies.length, 1);
  assert.deepEqual(parsed.studies[0], original);
  assert.equal(JSON.parse(serialized).format, ARCHIVE_BACKUP_FORMAT);
});

test('backup merge keeps the newest revision with the same stable identity', () => {
  const older = sample('a'.repeat(64), 100);
  const newer = { ...sample('a'.repeat(64), 200), drills: {} };
  const parsed = parseArchiveBackup(createArchiveBackup([older, newer]));
  assert.equal(parsed.studies.length, 1);
  assert.equal(parsed.studies[0].date, 200);
  assert.deepEqual(parsed.studies[0].drills, {});
});

test('backup rejects unsupported formats, unsafe records and malformed UCI', () => {
  assert.throws(() => parseArchiveBackup('{"format":"other","version":1,"studies":[]}'));
  const invalid = sample();
  invalid.analysis.positions[0].lines[0].pv = ['not-a-move'];
  assert.equal(validBackupStudy(invalid), false);
  assert.throws(() => createArchiveBackup([invalid]));
  assert.throws(() => parseArchiveBackup(JSON.stringify({
    format: ARCHIVE_BACKUP_FORMAT, version: 1, studyCount: 1, studies: [invalid],
  })));
});

test('backup rejects invalid JSON and oversized payloads before import', () => {
  assert.throws(() => parseArchiveBackup('{broken'));
  assert.throws(() => parseArchiveBackup(' '.repeat(MAX_ARCHIVE_BACKUP_BYTES + 1)), RangeError);
});

test('backup refuses records with invalid puzzle progress', () => {
  const invalid = sample();
  invalid.drills[1].lives = 8;
  assert.equal(validBackupStudy(invalid), false);
  assert.throws(() => createArchiveBackup([invalid]));
});
