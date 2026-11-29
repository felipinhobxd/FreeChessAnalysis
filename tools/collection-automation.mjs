#!/usr/bin/env node
/**
 * Safe continuation controller for the resumable Chess.com reviewed-game collector.
 *
 * Commands:
 *   baseline  - emit the pre-collection counts to GITHUB_OUTPUT
 *   plan      - update the persisted chain state and decide whether to continue
 *   dispatch  - queue the next workflow_dispatch run
 *   prune     - delete an older artifact only after the replacement was uploaded
 */
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readJson } from './json-stream.mjs';

const ROOT = process.cwd();
const CALIBRATION_DIR = resolve(ROOT, '.calibration');
const DATASET_FILE = resolve(CALIBRATION_DIR, 'caps2-games.json');
const STATE_FILE = resolve(CALIBRATION_DIR, 'collection-automation.json');
const WORKFLOW_FILE = 'accuracy-dataset-500k.yml';
const ARTIFACT_NAME = 'caps2-games-dataset';

function asCount(value, fallback = 0, maximum = Number.MAX_SAFE_INTEGER) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(0, Math.min(maximum, Math.trunc(parsed)));
}

function validRunId(value) {
  const candidate = String(value ?? '').trim();
  return /^\d{1,20}$/.test(candidate) ? candidate : '';
}

async function readJsonOr(path, fallback) {
  try {
    return await readJson(path);
  } catch (error) {
    if (error?.code === 'ENOENT') return fallback;
    throw error;
  }
}

async function appendOutput(values) {
  const outputPath = process.env.GITHUB_OUTPUT;
  if (!outputPath) return;
  const lines = Object.entries(values).map(([key, value]) => `${key}=${String(value ?? '')}`);
  await appendFile(outputPath, lines.join('\n') + '\n', 'utf8');
}

async function appendSummary(markdown) {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (summaryPath) await appendFile(summaryPath, markdown + '\n', 'utf8');
}

async function loadCounts() {
  const data = await readJsonOr(DATASET_FILE, { games: [], scannedPlayers: [] });
  return {
    games: Array.isArray(data.games) ? data.games.length : 0,
    players: Array.isArray(data.scannedPlayers) ? data.scannedPlayers.length : 0,
  };
}

export function decideCollectionContinuation({
  currentGames,
  previousGames,
  currentPlayers,
  previousPlayers,
  previousState = {},
  targetGames = 500000,
  targetPlayers = 100000,
  autoContinue = true,
  maxAutoRuns = 500,
  maxNoProgressRuns = 3,
}) {
  const games = asCount(currentGames);
  const gamesBefore = asCount(previousGames);
  const players = asCount(currentPlayers);
  const playersBefore = asCount(previousPlayers);
  const gameTarget = Math.max(1, asCount(targetGames, 500000));
  const playerTarget = Math.max(1, asCount(targetPlayers, 100000));
  const runLimit = Math.max(1, asCount(maxAutoRuns, 500, 1000));
  const noProgressLimit = Math.max(1, asCount(maxNoProgressRuns, 3, 10));

  const completedRuns = asCount(previousState.completedRuns) + 1;
  const addedGames = Math.max(0, games - gamesBefore);
  const addedPlayers = Math.max(0, players - playersBefore);
  const progressed = addedGames > 0 || addedPlayers > 0;
  const noProgressRuns = progressed
    ? 0
    : asCount(previousState.consecutiveNoProgressRuns) + 1;

  let stopReason = '';
  if (games >= gameTarget) stopReason = 'target_reached';
  else if (players >= playerTarget) stopReason = 'player_limit_reached';
  else if (noProgressRuns >= noProgressLimit) stopReason = 'no_progress';
  else if (completedRuns >= runLimit) stopReason = 'max_runs_reached';
  else if (!autoContinue) stopReason = 'auto_continue_disabled';

  return {
    shouldContinue: stopReason === '',
    stopReason: stopReason || 'progress_available',
    completedRuns,
    consecutiveNoProgressRuns: noProgressRuns,
    addedGames,
    addedPlayers,
    currentGames: games,
    currentPlayers: players,
    targetGames: gameTarget,
    targetPlayers: playerTarget,
    maxAutoRuns: runLimit,
    maxNoProgressRuns: noProgressLimit,
  };
}

async function summary() {
  const data = await readJsonOr(DATASET_FILE, { games: [], scannedPlayers: [] });
  const counts = {
    games: Array.isArray(data.games) ? data.games.length : 0,
    players: Array.isArray(data.scannedPlayers) ? data.scannedPlayers.length : 0,
  };
  const byTimeClass = Object.fromEntries(['bullet', 'blitz', 'rapid'].map(speed => [
    speed,
    (data.games || []).filter(game => game.timeClass === speed).length,
  ]));
  const markdown = [
    '## Dataset progress',
    '',
    '- Unique reviewed games: **' + counts.games.toLocaleString('en-US') + '**',
    '- Pseudonymized accounts scanned: **' + counts.players.toLocaleString('en-US') + '**',
    '- By speed: ' + JSON.stringify(byTimeClass),
    '',
    'Resume with this run ID: **' + process.env.GITHUB_RUN_ID + '**',
  ].join('\\n');
  await appendSummary(markdown);
  console.log(markdown);
}

async function baseline() {
  const counts = await loadCounts();
  await appendOutput({ games: counts.games, players: counts.players });
  console.log(`Restored baseline: ${counts.games} games; ${counts.players} scanned accounts.`);
}

async function plan() {
  const counts = await loadCounts();
  const previousState = await readJsonOr(STATE_FILE, {
    schemaVersion: 1,
    completedRuns: 0,
    consecutiveNoProgressRuns: 0,
    artifactRunId: '',
    previousArtifactRunId: '',
  });

  const decision = decideCollectionContinuation({
    currentGames: counts.games,
    previousGames: process.env.PREVIOUS_GAMES,
    currentPlayers: counts.players,
    previousPlayers: process.env.PREVIOUS_PLAYERS,
    previousState,
    targetGames: process.env.TARGET_GAMES,
    targetPlayers: process.env.TARGET_PLAYERS,
    autoContinue: process.env.AUTO_CONTINUE === 'true',
    maxAutoRuns: process.env.MAX_AUTO_RUNS,
    maxNoProgressRuns: process.env.MAX_NO_PROGRESS_RUNS,
  });

  const currentRunId = validRunId(process.env.GITHUB_RUN_ID);
  if (!currentRunId) throw new Error('GITHUB_RUN_ID is missing or invalid.');

  // Track the two newest dataset artifacts. The older one is pruned only after
  // the current artifact has been uploaded successfully.
  const resumeRunId = validRunId(process.env.RESUME_RUN_ID);
  const recordedArtifactRunId = validRunId(previousState.artifactRunId);
  const stateMatchesResume = !recordedArtifactRunId ||
    !resumeRunId ||
    recordedArtifactRunId === resumeRunId;
  const previousArtifactRunId = resumeRunId || recordedArtifactRunId;
  // A failed batch can upload a checkpoint while retaining its parent's state.
  // Do not prune anything unless the restored state identifies the resumed run.
  const pruneRunId = stateMatchesResume
    ? validRunId(previousState.previousArtifactRunId)
    : '';

  const nextState = {
    schemaVersion: 1,
    completedRuns: decision.completedRuns,
    consecutiveNoProgressRuns: decision.consecutiveNoProgressRuns,
    artifactRunId: currentRunId,
    previousArtifactRunId,
    lastRunId: currentRunId,
    lastRunAt: new Date().toISOString(),
    lastCounts: {
      games: decision.currentGames,
      scannedPlayers: decision.currentPlayers,
      addedGames: decision.addedGames,
      addedPlayers: decision.addedPlayers,
    },
    limits: {
      targetGames: decision.targetGames,
      targetPlayers: decision.targetPlayers,
      maxAutoRuns: decision.maxAutoRuns,
      maxNoProgressRuns: decision.maxNoProgressRuns,
    },
  };

  await mkdir(CALIBRATION_DIR, { recursive: true });
  await writeFile(STATE_FILE, JSON.stringify(nextState, null, 2) + '\n', 'utf8');
  await appendOutput({
    should_continue: decision.shouldContinue,
    reason: decision.stopReason,
    prune_run_id: pruneRunId && pruneRunId !== currentRunId && pruneRunId !== process.env.RESUME_RUN_ID
      ? pruneRunId
      : '',
  });

  const summary = [
    '## Automatic collection control',
    '',
    `- Cumulative games: **${decision.currentGames.toLocaleString('en-US')} / ${decision.targetGames.toLocaleString('en-US')}**`,
    `- Scanned accounts: **${decision.currentPlayers.toLocaleString('en-US')} / ${decision.targetPlayers.toLocaleString('en-US')}**`,
    `- Added in this batch: **+${decision.addedGames.toLocaleString('en-US')} games**, **+${decision.addedPlayers.toLocaleString('en-US')} accounts**`,
    `- Automatic batches completed: **${decision.completedRuns} / ${decision.maxAutoRuns}**`,
    `- Consecutive batches without progress: **${decision.consecutiveNoProgressRuns} / ${decision.maxNoProgressRuns}**`,
    decision.shouldContinue
      ? '- Next action: **queue the next batch automatically**.'
      : `- Next action: **stop** (${decision.stopReason}).`,
  ].join('\n');
  await appendSummary(summary);
  console.log(summary.replace(/\*\*/g, ''));
}

async function dispatchNext() {
  const repository = process.env.GITHUB_REPOSITORY;
  const token = process.env.GH_TOKEN;
  const ref = process.env.DEFAULT_BRANCH;
  const runId = validRunId(process.env.GITHUB_RUN_ID);
  if (!repository || !token || !ref || !runId) {
    throw new Error('Missing repository, token, default branch or current run ID for workflow dispatch.');
  }

  const endpoint = `https://api.github.com/repos/${repository}/actions/workflows/${WORKFLOW_FILE}/dispatches`;
  const inputs = {
    resume_run_id: runId,
    target_games: String(process.env.TARGET_GAMES || '500000'),
    target_players: String(process.env.TARGET_PLAYERS || '100000'),
    months: String(process.env.MONTHS || '12'),
    per_player: String(process.env.PER_PLAYER || '100'),
    max_scanned: String(process.env.MAX_SCANNED || '250'),
    auto_continue: 'true',
    max_auto_runs: String(process.env.MAX_AUTO_RUNS || '500'),
    max_no_progress_runs: String(process.env.MAX_NO_PROGRESS_RUNS || '3'),
  };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    body: JSON.stringify({ ref, inputs }),
    signal: AbortSignal.timeout(30000),
  });
  const responseText = await response.text();
  if (!response.ok) {
    throw new Error(`GitHub workflow dispatch failed (HTTP ${response.status}): ${responseText.slice(0, 1000)}`);
  }

  let payload = {};
  try { payload = responseText ? JSON.parse(responseText) : {}; } catch {}
  const nextRunId = payload.workflow_run_id || 'pending';
  await appendSummary(`- Dispatch confirmation: **successful** (next run: ${nextRunId}).\n`);
  console.log(`Queued the next collection batch on ${ref}; workflow run: ${nextRunId}.`);
}

async function pruneOlderArtifact() {
  const repository = process.env.GITHUB_REPOSITORY;
  const token = process.env.GH_TOKEN;
  const runId = validRunId(process.env.PRUNE_RUN_ID);
  const currentRunId = validRunId(process.env.GITHUB_RUN_ID);
  if (!runId) {
    console.log('No older artifact needs pruning.');
    return;
  }
  if (!repository || !token) throw new Error('Missing repository or token for artifact cleanup.');
  if (runId === currentRunId) throw new Error('Refusing to delete the current run artifact.');

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  const base = `https://api.github.com/repos/${repository}/actions`;
  const listResponse = await fetch(`${base}/runs/${runId}/artifacts?per_page=100`, {
    headers, signal: AbortSignal.timeout(30000),
  });
  if (!listResponse.ok) {
    console.warn(`::warning::Could not list artifacts for old run ${runId} (HTTP ${listResponse.status}); keeping it.`);
    return;
  }
  const listing = await listResponse.json();
  const artifact = (listing.artifacts || []).find(item =>
    item.name === ARTIFACT_NAME && item.expired !== true
  );
  if (!artifact) {
    console.log(`No live ${ARTIFACT_NAME} artifact found for old run ${runId}; nothing to delete.`);
    return;
  }

  const deleteResponse = await fetch(`${base}/artifacts/${artifact.id}`, {
    method: 'DELETE', headers, signal: AbortSignal.timeout(30000),
  });
  if (deleteResponse.status !== 204) {
    console.warn(`::warning::Could not prune old dataset artifact ${artifact.id} (HTTP ${deleteResponse.status}); keeping it.`);
    return;
  }
  console.log(`Pruned superseded dataset artifact from run ${runId}; the two newest snapshots remain available.`);
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const command = process.argv[2];
  if (command === 'baseline') await baseline();
  else if (command === 'plan') await plan();
  else if (command === 'summary') await summary();
  else if (command === 'dispatch') await dispatchNext();
  else if (command === 'prune') await pruneOlderArtifact();
  else throw new Error('Usage: node tools/collection-automation.mjs <baseline|plan|summary|dispatch|prune>');
}
