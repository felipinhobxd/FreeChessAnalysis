import { createReadStream } from 'node:fs';

/** Yield objects from a top-level JSON array while keeping memory bounded. */
export async function* streamJsonArray(path, key = 'games') {
  const iterator = createReadStream(path, { encoding: 'utf8' })[Symbol.asyncIterator]();
  const escapedKey = String(key).replace(/[.*+?^${}()|[\\]\\\\]/g, '\\  const marker = new RegExp('"' + key + '"\\s*:\\s*\\[');');
  // Ignore escaped quotes inside JSON string values while locating the root array.
  const marker = new RegExp('(?<!\\\\)"' + escapedKey + '"\\\\s*:\\\\s*\\\\[');
  let buffer = '';
  let offset = 0;
  let found = false;
  while (!found) {
    const next = await iterator.next();
    if (next.done) throw new Error('Top-level JSON array property not found: ' + key);
    buffer += next.value;
    const match = marker.exec(buffer);
    if (match) {
      offset = match.index + match[0].length;
      found = true;
    } else {
      buffer = buffer.slice(-Math.max(64, key.length + 16));
    }
  }
  let collecting = false;
  let depth = 0;
  let inString = false;
  let escaped = false;
  let segmentStart = offset;
  let parts = [];
  while (true) {
    if (offset >= buffer.length) {
      if (collecting && segmentStart < buffer.length) parts.push(buffer.slice(segmentStart));
      const next = await iterator.next();
      if (next.done) {
        if (collecting) throw new SyntaxError('Unexpected end of file inside JSON array item.');
        throw new SyntaxError('Unexpected end of file before the JSON array closed.');
      }
      buffer = next.value;
      offset = 0;
      segmentStart = 0;
      continue;
    }
    const character = buffer[offset];
    if (!collecting) {
      if (/\s|,/.test(character)) {
        offset++;
        continue;
      }
      if (character === ']') return;
      collecting = true;
      depth = 0;
      inString = false;
      escaped = false;
      parts = [];
      segmentStart = offset;
    }
    if (inString) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === '"') inString = false;
    } else if (character === '"') {
      inString = true;
    } else if (character === '{' || character === '[') {
      depth++;
    } else if (character === '}' || character === ']') {
      depth--;
    }
    offset++;
    if (!inString && depth === 0) {
      parts.push(buffer.slice(segmentStart, offset));
      const item = JSON.parse(parts.join(''));
      collecting = false;
      segmentStart = offset;
      parts = [];
      yield item;
    }
  }
}
