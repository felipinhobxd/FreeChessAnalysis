export const TRAINING_DAY_MS = 24 * 60 * 60 * 1000;
export const TRAINING_SCHEDULE_VERSION = 1;

const MIN_EASE = 1.3;
const MAX_EASE = 2.6;
const MAX_INTERVAL_DAYS = 365;

export function isValidTrainingSchedule(value) {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value) &&
    value.version === TRAINING_SCHEDULE_VERSION &&
    Number.isSafeInteger(value.repetitions) && value.repetitions >= 0 && value.repetitions <= 100000 &&
    Number.isSafeInteger(value.intervalDays) && value.intervalDays >= 1 && value.intervalDays <= MAX_INTERVAL_DAYS &&
    Number.isFinite(value.easeFactor) && value.easeFactor >= MIN_EASE && value.easeFactor <= MAX_EASE &&
    Number.isSafeInteger(value.dueAt) && value.dueAt >= 0 &&
    Number.isSafeInteger(value.lastReviewedAt) && value.lastReviewedAt >= 0 &&
    Number.isInteger(value.lastQuality) && value.lastQuality >= 0 && value.lastQuality <= 5);
}

export function normalizeTrainingSchedule(value) {
  if (!isValidTrainingSchedule(value)) return null;
  return {
    version: TRAINING_SCHEDULE_VERSION,
    repetitions: value.repetitions,
    intervalDays: value.intervalDays,
    easeFactor: value.easeFactor,
    dueAt: value.dueAt,
    lastReviewedAt: value.lastReviewedAt,
    lastQuality: value.lastQuality,
  };
}

export function isTrainingReviewDue(schedule, now = Date.now()) {
  const normalized = normalizeTrainingSchedule(schedule);
  return Boolean(normalized && Number.isFinite(now) && now >= normalized.dueAt);
}

export function qualityForPuzzleReview({ status, attempts, hint, hintUsed } = {}) {
  if (status !== 'solved') return 1;
  if (hint || hintUsed) return 3;
  const count = Number.isSafeInteger(attempts) && attempts > 0 ? attempts : 1;
  if (count <= 1) return 5;
  if (count === 2) return 4;
  return 3;
}

/**
 * A small SM-2-inspired scheduler for mistakes found in a player's own games.
 * Successful reviews grow the interval; a failed review resets the streak.
 */
export function scheduleTrainingReview(previous, quality, now = Date.now()) {
  if (!Number.isInteger(quality) || quality < 0 || quality > 5) {
    throw new RangeError('Puzzle review quality must be an integer from 0 to 5.');
  }
  if (!Number.isSafeInteger(now) || now < 0) {
    throw new RangeError('Puzzle review time must be a non-negative timestamp.');
  }

  const current = normalizeTrainingSchedule(previous);
  const oldEase = current?.easeFactor ?? 2.3;
  const easeDelta = 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02);
  const easeFactor = Math.round(Math.max(MIN_EASE, Math.min(MAX_EASE, oldEase + easeDelta)) * 100) / 100;

  let repetitions;
  let intervalDays;
  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    repetitions = (current?.repetitions ?? 0) + 1;
    if (repetitions === 1) intervalDays = 1;
    else if (repetitions === 2) intervalDays = 3;
    else intervalDays = Math.min(MAX_INTERVAL_DAYS,
      Math.max(1, Math.round((current?.intervalDays ?? 3) * easeFactor)));
  }

  return {
    version: TRAINING_SCHEDULE_VERSION,
    repetitions,
    intervalDays,
    easeFactor,
    dueAt: now + intervalDays * TRAINING_DAY_MS,
    lastReviewedAt: now,
    lastQuality: quality,
  };
}

export function trainingScheduleForDrill(drill, now = Date.now()) {
  const hasSavedSchedule = drill?.schedule !== undefined && drill?.schedule !== null;
  const saved = normalizeTrainingSchedule(drill?.schedule);
  if (saved || hasSavedSchedule) return saved;
  if (!['solved', 'failed'].includes(drill?.status) || !Number.isSafeInteger(now) || now < 0) return null;
  // Pre-Part-7 solved drills have no due date. Make them eligible immediately
  // without changing the original record until the player reviews them again.
  return scheduleTrainingReview(null, 1, Math.max(0, now - TRAINING_DAY_MS));
}

export function dueTrainingDrills(record, now = Date.now()) {
  if (!record?.drills || typeof record.drills !== 'object' || Array.isArray(record.drills) ||
      !Number.isFinite(now)) return [];

  return Object.entries(record.drills)
    .map(([key, drill]) => {
      if (!/^[0-9]{1,4}$/.test(key) || !drill || typeof drill !== 'object') return null;
      const index = Number(key);
      const schedule = trainingScheduleForDrill(drill, now);
      return index >= 1 && schedule && schedule.dueAt <= now
        ? { index, schedule, status: drill.status }
        : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.schedule.dueAt - b.schedule.dueAt || a.index - b.index);
}
