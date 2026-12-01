import { mergeStudies, validStudy } from './study-tools.js';
import { isValidTrainingSchedule } from './training-schedule.js';

export const ARCHIVE_BACKUP_FORMAT = 'move-by-move-archive';
export const ARCHIVE_BACKUP_VERSION = 1;
export const MAX_ARCHIVE_BACKUP_BYTES = 64 * 1024 * 1024;
export const MAX_ARCHIVE_BACKUP_ENTRIES = 10000;

function validEngineLine(line) {
  return Boolean(line && ['cp', 'mate'].includes(line.type) &&
    Number.isFinite(line.value) && Number.isFinite(line.white) &&
    Number.isFinite(line.depth) && Array.isArray(line.pv) &&
    line.pv.length <= 128 &&
    line.pv.every(move => /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move)) &&
    (!line.bound || ['lowerbound', 'upperbound'].includes(line.bound)));
}

export function validBackupStudy(record) {
  if (!validStudy(record)) return false;
  if (record.data.pgn && record.data.pgn.length > 1024 * 1024) return false;
  if (record.data.fen && record.data.fen.length > 512) return false;
  if (record.analysis !== undefined && record.analysis !== null) {
    const analysis = record.analysis;
    if (analysis.version !== 2 || !Array.isArray(analysis.positions) ||
        analysis.positions.length > 2000) return false;
    if (analysis.positions.some(position =>
      !Array.isArray(position?.lines) || position.lines.length < 1 ||
      position.lines.length > 3 || !position.lines.every(validEngineLine) ||
      (position.best !== null && position.best !== undefined &&
        !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(position.best)))) return false;
  }
  if (record.drills !== undefined && record.drills !== null) {
    if (typeof record.drills !== 'object' || Array.isArray(record.drills) ||
        Object.keys(record.drills).length > 2000) return false;
    for (const [index, drill] of Object.entries(record.drills)) {
      if (!/^\d{1,4}$/.test(index) || !drill || typeof drill !== 'object' ||
          !['active', 'solved', 'failed'].includes(drill.status) ||
          !Number.isFinite(drill.lives) || drill.lives < 0 || drill.lives > 3 ||
          !Number.isFinite(drill.attempts) || drill.attempts < 0 || drill.attempts > 10000 ||
          (drill.schedule !== undefined && drill.schedule !== null && !isValidTrainingSchedule(drill.schedule))) return false;
    }
  }
  return true;
}

export function createArchiveBackup(entries, exportedAt = new Date().toISOString()) {
  if (!Array.isArray(entries) || entries.length > MAX_ARCHIVE_BACKUP_ENTRIES) {
    throw new TypeError('O arquivo contém uma quantidade inválida de partidas.');
  }
  if (!entries.every(validBackupStudy)) {
    throw new TypeError('O arquivo contém uma revisão inválida ou incompatível. Nenhuma partida foi exportada.');
  }
  const studies = mergeStudies(entries, []);
  const backup = {
    format: ARCHIVE_BACKUP_FORMAT,
    version: ARCHIVE_BACKUP_VERSION,
    exportedAt,
    studyCount: studies.length,
    studies,
  };
  const serialized = JSON.stringify(backup, null, 2);
  if (new TextEncoder().encode(serialized).byteLength > MAX_ARCHIVE_BACKUP_BYTES) {
    throw new RangeError('O backup excede o limite de 64 MB.');
  }
  return serialized;
}

export function parseArchiveBackup(serialized) {
  if (typeof serialized !== 'string' ||
      new TextEncoder().encode(serialized).byteLength > MAX_ARCHIVE_BACKUP_BYTES) {
    throw new RangeError('O arquivo é maior que o limite de 64 MB ou não é válido.');
  }
  let backup;
  try { backup = JSON.parse(serialized); }
  catch { throw new TypeError('O arquivo não contém um JSON válido.'); }
  if (!backup || backup.format !== ARCHIVE_BACKUP_FORMAT ||
      backup.version !== ARCHIVE_BACKUP_VERSION ||
      !Array.isArray(backup.studies) ||
      backup.studies.length > MAX_ARCHIVE_BACKUP_ENTRIES) {
    throw new TypeError('Este arquivo não é um backup compatível do Move by Move.');
  }
  if (!backup.studies.every(validBackupStudy)) {
    throw new TypeError('O backup contém partidas ou análises inválidas. Nada foi importado.');
  }
  const studies = mergeStudies(backup.studies, []);
  if (Number.isInteger(backup.studyCount) && backup.studyCount !== studies.length) {
    throw new TypeError('A quantidade de partidas do backup não corresponde ao seu conteúdo.');
  }
  return { exportedAt: backup.exportedAt || null, studies };
}
