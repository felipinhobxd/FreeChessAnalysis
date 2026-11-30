#!/usr/bin/env node
/**
 * Select a deterministic, weighted, player-disjoint sample for Stockfish research.
 * The raw 500k collector artifact is streamed twice and is never modified.
 */
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { streamJsonArray } from './stream-json-array.mjs';
import {
  allocateProportional, allocateWeighted, gameLengthBand, playerPartition,
  pgnPlyCount, ratingBand, resultFromPgn,
} from './calibration-split.mjs';

const args = parseArgs(process.argv.slice(2));
const input = resolve(process.cwd(), String(args.input || '.calibration/caps2-games.json'));
const output = resolve(process.cwd(), String(args.output || '.calibration/caps2-stratified-sample.json'));
const targetGames = Math.max(1, Math.min(20000, Math.floor(Number(args.games) || 2000)));
const seed = String(args.seed || 'caps2-stratified-v1');
const splitWeights = { train: 0.60, validation: 0.20, test: 0.20 };
const partitions = Object.keys(splitWeights);
const timeClasses = ['bullet', 'blitz', 'rapid'];

function parseArgs(tokens) {
  const result = {};
  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index];
    if (!token.startsWith('--')) continue;
    const separator = token.indexOf('=');
    if (separator >= 0) result[token.slice(2, separator)] = token.slice(separator + 1);
    else if (tokens[index + 1] && !tokens[index + 1].startsWith('--')) result[token.slice(2)] = tokens[++index];
    else result[token.slice(2)] = true;
  }
  return result;
}

function describe(game) {
  if (!game || !game.url || !game.pgn || !timeClasses.includes(game.timeClass)) return null;
  const white = game.white;
  const black = game.black;
  if (!white?.username || !black?.username ||
      !Number.isFinite(white.rating) || !Number.isFinite(black.rating) ||
      !Number.isFinite(white.accuracy) || !Number.isFinite(black.accuracy)) return null;
  const whiteSplit = playerPartition(white.username);
  const blackSplit = playerPartition(black.username);
  if (whiteSplit !== blackSplit) return null;
  const plies = pgnPlyCount(game.pgn);
  if (plies < 20) return null;
  const result = resultFromPgn(game.pgn);
  const ratingGroup = ratingBand((white.rating + black.rating) / 2);
  const lengthGroup = gameLengthBand(plies);
  const key = [game.timeClass, whiteSplit, ratingGroup, lengthGroup, result].join('|');
  return { key, split: whiteSplit, timeClass: game.timeClass };
}

function priorityFor(game, seedValue) {
  return createHash('sha256')
    .update(seedValue + '\0' + String(game.url))
    .digest()
    .readUInt32BE(0) / 0x100000000;
}

async function main() {
  if (input === output) throw new Error('The sample output must be different from the raw dataset path.');
  const bucketCounts = new Map();
  const classCounts = new Map(timeClasses.map(speed => [speed, 0]));
  let eligibleGames = 0;
  let crossSplitExcluded = 0;
  let invalidExcluded = 0;
  let scanned = 0;

  process.stdout.write('Pass 1/2: counting eligible player-disjoint strata...\n');
  for await (const game of streamJsonArray(input, 'games')) {
    scanned++;
    if (!game || !game.url || !game.pgn || !timeClasses.includes(game.timeClass) ||
        !game.white?.username || !game.black?.username ||
        !Number.isFinite(game.white.rating) || !Number.isFinite(game.black.rating) ||
        !Number.isFinite(game.white.accuracy) || !Number.isFinite(game.black.accuracy)) {
      invalidExcluded++;
      continue;
    }
    if (playerPartition(game.white.username) !== playerPartition(game.black.username)) {
      crossSplitExcluded++;
      continue;
    }
    const info = describe(game);
    if (!info) {
      invalidExcluded++;
      continue;
    }
    bucketCounts.set(info.key, (bucketCounts.get(info.key) || 0) + 1);
    classCounts.set(info.timeClass, (classCounts.get(info.timeClass) || 0) + 1);
    eligibleGames++;
  }

  if (!eligibleGames) throw new Error('No eligible player-disjoint games were found in ' + input);
  const actualTarget = Math.min(targetGames, eligibleGames);
  const classQuota = allocateProportional(
    timeClasses.map(key => ({ key, count: classCounts.get(key) || 0 })),
    actualTarget,
  );
  const quotaByBucket = new Map();
  const populationByClassSplit = new Map();
  for (const [key, count] of bucketCounts) {
    const [speed, split] = key.split('|');
    const group = speed + '|' + split;
    populationByClassSplit.set(group, (populationByClassSplit.get(group) || 0) + count);
  }

  for (const speed of timeClasses) {
    const splitCounts = partitions.map(split => ({
      key: split,
      count: populationByClassSplit.get(speed + '|' + split) || 0,
    }));
    const splitQuota = allocateWeighted(splitCounts, classQuota.get(speed) || 0, splitWeights);
    for (const split of partitions) {
      const group = speed + '|' + split;
      const entries = [...bucketCounts.entries()]
        .filter(([key]) => key.startsWith(group + '|'))
        .map(([key, count]) => ({ key, count }));
      const allocations = allocateProportional(entries, splitQuota.get(split) || 0);
      for (const [key, quota] of allocations) quotaByBucket.set(key, quota);
    }
  }

  const unrepresentedStrata = [...bucketCounts.keys()].filter(key => !(quotaByBucket.get(key) > 0));
  if (unrepresentedStrata.length) {
    const omittedGames = unrepresentedStrata.reduce((total, key) => total + bucketCounts.get(key), 0);
    throw new Error(
      'Sample size ' + actualTarget + ' leaves ' + unrepresentedStrata.length +
      ' populated strata (' + omittedGames + ' eligible games) without representation. ' +
      'Increase --games or simplify the strata before analyzing.'
    );
  }

  const reservoirs = new Map();
  process.stdout.write('Pass 2/2: deterministic reservoir selection...\n');
  for await (const game of streamJsonArray(input, 'games')) {
    const info = describe(game);
    if (!info) continue;
    const quota = quotaByBucket.get(info.key) || 0;
    if (!quota) continue;
    const bucket = reservoirs.get(info.key) || [];
    const priority = priorityFor(game, seed);
    const candidate = { game, priority };
    if (bucket.length < quota) {
      bucket.push(candidate);
      reservoirs.set(info.key, bucket);
    } else {
      let worstIndex = 0;
      for (let index = 1; index < bucket.length; index++) {
        if (bucket[index].priority > bucket[worstIndex].priority) worstIndex = index;
      }
      if (priority < bucket[worstIndex].priority) bucket[worstIndex] = candidate;
    }
  }

  const selected = [];
  const selectedByClass = Object.fromEntries(timeClasses.map(speed => [speed, 0]));
  const selectedBySplit = Object.fromEntries(partitions.map(split => [split, 0]));
  const quotaSummary = [];
  for (const [key, count] of [...bucketCounts.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const quota = quotaByBucket.get(key) || 0;
    if (!quota) continue;
    const bucket = reservoirs.get(key) || [];
    const [timeClass, split, ratingGroup, lengthGroup, result] = key.split('|');
    quotaSummary.push({ timeClass, split, ratingBand: ratingGroup, gameLength: lengthGroup, result, population: count, selected: bucket.length });
    const sampleWeight = count / quota;
    for (const item of bucket) {
      selected.push({
        ...item.game,
        sampleWeight,
        sampleStratum: key,
        samplePopulation: count,
      });
      selectedByClass[timeClass]++;
      selectedBySplit[split]++;
    }
  }
  selected.sort((a, b) => String(a.url).localeCompare(String(b.url)));

  const expected = [...quotaByBucket.values()].reduce((total, quota) => total + quota, 0);
  if (selected.length !== expected) {
    throw new Error('Reservoir selection mismatch: expected ' + expected + ' records, selected ' + selected.length);
  }
  const summary = {
    schema: 1,
    method: 'two-pass deterministic stratified reservoir sampling',
    seed,
    requestedGames: targetGames,
    selectedGames: selected.length,
    eligiblePlayerDisjointGames: eligibleGames,
    excludedCrossSplitGames: crossSplitExcluded,
    excludedInvalidOrShortGames: invalidExcluded,
    scannedGames: scanned,
    trainValidationTestPolicy: 'same deterministic player partition only; target 60% train / 20% validation / 20% final test; cross-partition games excluded',
    strata: ['timeClass', 'playerPartition', 'averagePlayerRatingBand', 'gameLength', 'result'],
    inverseProbabilityWeights: 'sampleWeight = eligible games in stratum / selected games in stratum',
    sourceClassCounts: Object.fromEntries(classCounts),
    selectedClassCounts: selectedByClass,
    selectedSplitCounts: selectedBySplit,
    selectedStrata: quotaSummary,
  };
  const dataset = {
    schema: 2,
    playerKeyVersion: 1,
    source: 'Chess.com Published Data API',
    note: 'Deterministic stratified research sample; the original cumulative dataset is unchanged. This is a weighted sample of game-level published accuracy values, not per-move CAPS2 labels.',
    accuracyEraStart: '2023-01-01',
    collectedAt: new Date().toISOString(),
    sampling: summary,
    games: selected,
  };
  await writeFile(output, JSON.stringify(dataset), 'utf8');
  console.log(JSON.stringify({
    input, output, requestedGames: targetGames, selectedGames: selected.length,
    eligibleGames, crossSplitExcluded, invalidExcluded,
    sourceClassCounts: Object.fromEntries(classCounts),
    selectedClassCounts: selectedByClass, selectedSplitCounts: selectedBySplit, seed,
  }, null, 2));
  console.log('The cumulative 500k dataset was read only and was not changed.');
}

main().catch(error => {
  console.error(error?.stack || error);
  process.exitCode = 1;
});
