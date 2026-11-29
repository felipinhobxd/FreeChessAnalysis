import { createReadStream } from 'node:fs';
import { mkdir, open, rename, unlink } from 'node:fs/promises';
import { dirname } from 'node:path';

class JsonStreamParser {
  constructor(path) {
    this.iterator = createReadStream(path, { encoding: 'utf8' })[Symbol.asyncIterator]();
    this.chunk = '';
    this.offset = 0;
  }

  async ensureChunk() {
    while (this.offset >= this.chunk.length) {
      const next = await this.iterator.next();
      if (next.done) {
        this.chunk = '';
        this.offset = 0;
        return false;
      }
      this.chunk = next.value;
      this.offset = 0;
    }
    return true;
  }

  async peek() {
    return await this.ensureChunk() ? this.chunk[this.offset] : null;
  }

  async skipWhitespace() {
    while (await this.ensureChunk()) {
      let index = this.offset;
      while (index < this.chunk.length) {
        const code = this.chunk.charCodeAt(index);
        if (code !== 32 && code !== 9 && code !== 10 && code !== 13) break;
        index++;
      }
      this.offset = index;
      if (index < this.chunk.length) return;
    }
  }

  async expect(expected) {
    const actual = await this.peek();
    if (actual !== expected) {
      throw new SyntaxError('Expected "' + expected + '" while reading JSON, received ' + JSON.stringify(actual) + '.');
    }
    this.offset++;
  }

  async readString() {
    await this.expect('"');
    // The opening quote may be the last character in the current read chunk.
    await this.ensureChunk();
    const parts = ['"'];
    let escaped = false;
    let segmentStart = this.offset;

    while (await this.ensureChunk()) {
      let index = this.offset;
      while (index < this.chunk.length) {
        const code = this.chunk.charCodeAt(index);
        if (escaped) {
          escaped = false;
        } else if (code === 92) {
          escaped = true;
        } else if (code === 34) {
          parts.push(this.chunk.slice(segmentStart, index + 1));
          this.offset = index + 1;
          return JSON.parse(parts.join(''));
        }
        index++;
      }
      parts.push(this.chunk.slice(segmentStart));
      this.offset = this.chunk.length;
      segmentStart = 0;
    }
    throw new SyntaxError('Unterminated JSON string.');
  }

  async readPrimitive() {
    const parts = [];
    while (await this.ensureChunk()) {
      let index = this.offset;
      while (index < this.chunk.length && !/[\s,\]}]/.test(this.chunk[index])) index++;
      if (index > this.offset) parts.push(this.chunk.slice(this.offset, index));
      this.offset = index;
      if (index < this.chunk.length) break;
    }
    if (!parts.length) throw new SyntaxError('Expected a JSON value.');
    return JSON.parse(parts.join(''));
  }

  async readValue() {
    await this.skipWhitespace();
    const character = await this.peek();
    if (character === '"') return this.readString();

    if (character === '{') {
      this.offset++;
      const result = {};
      await this.skipWhitespace();
      if (await this.peek() === '}') {
        this.offset++;
        return result;
      }
      while (true) {
        await this.skipWhitespace();
        if (await this.peek() !== '"') throw new SyntaxError('Expected a JSON object key.');
        const key = await this.readString();
        await this.skipWhitespace();
        await this.expect(':');
        result[key] = await this.readValue();
        await this.skipWhitespace();
        const separator = await this.peek();
        if (separator === '}') {
          this.offset++;
          return result;
        }
        if (separator !== ',') throw new SyntaxError('Expected "," or "}" in JSON object.');
        this.offset++;
      }
    }

    if (character === '[') {
      this.offset++;
      const result = [];
      await this.skipWhitespace();
      if (await this.peek() === ']') {
        this.offset++;
        return result;
      }
      while (true) {
        result.push(await this.readValue());
        await this.skipWhitespace();
        const separator = await this.peek();
        if (separator === ']') {
          this.offset++;
          return result;
        }
        if (separator !== ',') throw new SyntaxError('Expected "," or "]" in JSON array.');
        this.offset++;
      }
    }

    return this.readPrimitive();
  }

  async parse() {
    const result = await this.readValue();
    await this.skipWhitespace();
    if (await this.peek() !== null) throw new SyntaxError('Unexpected content after the JSON value.');
    return result;
  }
}

/**
 * Parse JSON directly from a file stream. This avoids creating one enormous
 * UTF-16 string before JSON.parse, which fails on large calibration datasets.
 */
export async function readJson(path) {
  return new JsonStreamParser(path).parse();
}

function* serializeJson(value, depth = 0, arrayValue = false) {
  if (value === null) {
    yield 'null';
    return;
  }

  if (typeof value === 'string' || typeof value === 'boolean') {
    yield JSON.stringify(value);
    return;
  }

  if (typeof value === 'number') {
    yield Number.isFinite(value) ? JSON.stringify(value) : 'null';
    return;
  }

  if (typeof value === 'bigint') {
    throw new TypeError('Do not know how to serialize a BigInt as JSON.');
  }

  if (value === undefined || typeof value === 'function' || typeof value === 'symbol') {
    yield arrayValue ? 'null' : 'null';
    return;
  }

  if (Array.isArray(value)) {
    if (!value.length) {
      yield '[]';
      return;
    }
    yield '[\n';
    for (let index = 0; index < value.length; index++) {
      yield '  '.repeat(depth + 1);
      yield* serializeJson(value[index], depth + 1, true);
      yield index + 1 < value.length ? ',\n' : '\n';
    }
    yield '  '.repeat(depth) + ']';
    return;
  }

  if (typeof value === 'object') {
    if (typeof value.toJSON === 'function') {
      yield* serializeJson(value.toJSON(), depth, arrayValue);
      return;
    }
    const entries = Object.keys(value)
      .filter(key => value[key] !== undefined &&
        typeof value[key] !== 'function' && typeof value[key] !== 'symbol')
      .map(key => [key, value[key]]);
    if (!entries.length) {
      yield '{}';
      return;
    }
    yield '{\n';
    for (let index = 0; index < entries.length; index++) {
      const [key, entryValue] = entries[index];
      yield '  '.repeat(depth + 1) + JSON.stringify(key) + ': ';
      yield* serializeJson(entryValue, depth + 1, false);
      yield index + 1 < entries.length ? ',\n' : '\n';
    }
    yield '  '.repeat(depth) + '}';
    return;
  }

  yield arrayValue ? 'null' : 'null';
}

async function writeAll(handle, content, position) {
  const bytes = Buffer.from(content, 'utf8');
  let offset = 0;
  while (offset < bytes.length) {
    const result = await handle.write(bytes, offset, bytes.length - offset, position + offset);
    if (!result.bytesWritten) throw new Error('Could not write the complete JSON checkpoint.');
    offset += result.bytesWritten;
  }
  return position + bytes.length;
}

/**
 * Write JSON incrementally through a temporary file, then replace the target.
 * No single string proportional to the complete dataset is ever constructed.
 */
export async function writeJson(path, value) {
  await mkdir(dirname(path), { recursive: true });
  const temporaryPath = path + '.' + process.pid + '.' + Date.now() + '.tmp';
  let handle;
  try {
    handle = await open(temporaryPath, 'w');
    let buffer = '';
    let position = 0;
    for (const chunk of serializeJson(value)) {
      buffer += chunk;
      if (buffer.length >= 64 * 1024) {
        position = await writeAll(handle, buffer, position);
        buffer = '';
      }
    }
    if (buffer) position = await writeAll(handle, buffer, position);
    await writeAll(handle, '\n', position);
    await handle.sync();
    await handle.close();
    handle = null;

    try {
      await rename(temporaryPath, path);
    } catch (error) {
      // Windows may require the old destination to be removed first.
      if (!['EEXIST', 'EPERM', 'ENOTEMPTY'].includes(error?.code)) throw error;
      await unlink(path).catch(unlinkError => {
        if (unlinkError?.code !== 'ENOENT') throw unlinkError;
      });
      await rename(temporaryPath, path);
    }
  } catch (error) {
    if (handle) await handle.close().catch(() => {});
    await unlink(temporaryPath).catch(() => {});
    throw error;
  }
}
