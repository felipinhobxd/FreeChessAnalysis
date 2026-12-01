import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  TRAINING_DAY_MS,
  dueTrainingDrills,
  trainingScheduleForDrill,
  isTrainingReviewDue,
  isValidTrainingSchedule,
  qualityForPuzzleReview,
  scheduleTrainingReview,
} from '../dist/training-schedule.js';
import { validBackupStudy } from '../dist/archive-backup.js';

const NOW = 1_800_000_000_000;

test('first and second successful reviews receive conservative intervals', () => {
  const first = scheduleTrainingReview(null, 5, NOW);
  assert.equal(first.repetitions, 1);
  assert.equal(first.intervalDays, 1);
  assert.equal(first.dueAt, NOW + TRAINING_DAY_MS);

  const second = scheduleTrainingReview(first, 5, first.dueAt);
  assert.equal(second.repetitions, 2);
  assert.equal(second.intervalDays, 3);
  assert.equal(second.dueAt, first.dueAt + 3 * TRAINING_DAY_MS);
});

test('later intervals grow using the ease factor and are capped at one year', () => {
  let schedule = scheduleTrainingReview(null, 5, NOW);
  schedule = scheduleTrainingReview(schedule, 5, schedule.dueAt);
  schedule = scheduleTrainingReview(schedule, 5, schedule.dueAt);
  assert.equal(schedule.repetitions, 3);
  assert.equal(schedule.intervalDays, 8);

  schedule = { ...schedule, intervalDays: 300, repetitions: 20 };
  const capped = scheduleTrainingReview(schedule, 5, schedule.dueAt);
  assert.equal(capped.intervalDays, 365);
});

test('a failed review resets the successful streak and schedules a short retry', () => {
  const first = scheduleTrainingReview(null, 5, NOW);
  const second = scheduleTrainingReview(first, 5, first.dueAt);
  const failed = scheduleTrainingReview(second, 1, second.dueAt);
  assert.equal(failed.repetitions, 0);
  assert.equal(failed.intervalDays, 1);
  assert.equal(failed.lastQuality, 1);
  assert.ok(failed.easeFactor < second.easeFactor);
});

test('hints and repeated attempts lower the quality grade', () => {
  assert.equal(qualityForPuzzleReview({ status: 'solved', attempts: 1 }), 5);
  assert.equal(qualityForPuzzleReview({ status: 'solved', attempts: 2 }), 4);
  assert.equal(qualityForPuzzleReview({ status: 'solved', attempts: 3 }), 3);
  assert.equal(qualityForPuzzleReview({ status: 'solved', attempts: 1, hint: true }), 3);
  assert.equal(qualityForPuzzleReview({ status: 'solved', attempts: 1, hintUsed: true }), 3);
  assert.equal(qualityForPuzzleReview({ status: 'failed', attempts: 3 }), 1);
});

test('malformed schedule records are rejected and not treated as due', () => {
  const valid = scheduleTrainingReview(null, 5, NOW);
  assert.equal(isValidTrainingSchedule(valid), true);
  assert.equal(isTrainingReviewDue(valid, valid.dueAt), true);
  assert.equal(isTrainingReviewDue(valid, valid.dueAt - 1), false);
  assert.equal(isValidTrainingSchedule({ ...valid, intervalDays: 0 }), false);
  assert.equal(isValidTrainingSchedule({ ...valid, dueAt: Number.NaN }), false);
  assert.throws(() => scheduleTrainingReview(null, 6, NOW), RangeError);
  assert.throws(() => scheduleTrainingReview(null, 5, -1), RangeError);
});

test('legacy completed puzzles without a schedule are immediately eligible', () => {
  const legacy = trainingScheduleForDrill({ status: 'solved' }, NOW);
  assert.ok(legacy);
  assert.equal(legacy.dueAt, NOW);
  assert.equal(legacy.repetitions, 0);
  assert.equal(trainingScheduleForDrill({ status: 'active' }, NOW), null);
  assert.equal(trainingScheduleForDrill({ status: 'failed', schedule: null }, NOW).dueAt, NOW);
  assert.equal(trainingScheduleForDrill({ status: 'solved', schedule: { ...legacy, easeFactor: 9 } }, NOW), null);
});

test('due puzzles are sorted by due time and only valid saved schedules are returned', () => {
  const later = scheduleTrainingReview(null, 5, NOW - TRAINING_DAY_MS);
  const earlier = scheduleTrainingReview(null, 5, NOW - 2 * TRAINING_DAY_MS);
  const drills = dueTrainingDrills({
    drills: {
      8: { status: 'solved', schedule: later },
      2: { status: 'failed', schedule: earlier },
      3: { status: 'active', schedule: { ...earlier, dueAt: -1 } },
      bad: { status: 'solved', schedule: earlier },
    },
  }, NOW);
  assert.deepEqual(drills.map(item => item.index), [2, 8]);
});

test('archive backups preserve valid schedules and reject malformed scheduler metadata', () => {
  const schedule = scheduleTrainingReview(null, 5, NOW);
  const record = {
    id: 'a'.repeat(64),
    date: NOW,
    name: 'Training fixture',
    data: { pgn: '1. e4 *' },
    drills: {
      1: { status: 'solved', lives: 3, attempts: 1, answer: 'e2e4', schedule },
    },
  };
  assert.equal(validBackupStudy(record), true);
  assert.equal(validBackupStudy({
    ...record,
    drills: { 1: { ...record.drills[1], schedule: { ...schedule, easeFactor: 9 } } },
  }), false);
});
