// IMPORT (EXPORT; Fable's import brief: "No new package. Your own zip reader ... limits on size (100 MB), on parts and on what a part unpacks to, so a trap file is refused with a plain line").
// A zip's central directory, and one part at a time unpacked by the browser's own inflater. A part is stopped at its limit as it unpacks, whatever the directory said of its size.
import { Refusal } from './types';

export const MAX_FILE = 100 * 1024 * 1024;
const MAX_PARTS = 5000;
const MAX_TOTAL = 256 * 1024 * 1024;

export interface ZipPart { name: string; method: number; locked: boolean; size: number; csize: number; at: number }
export interface Zip { parts: Map<string, ZipPart>; read(name: string, limit: number): Promise<Uint8Array | null> }
/** What a zip read from a Blob may hold: parts, and what is unpacked from it in all. */
export interface ZipLimits { parts: number; total: number }

const u16 = (b: Uint8Array, o: number): number => b[o] | (b[o + 1] << 8);
const u32 = (b: Uint8Array, o: number): number => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
const u64 = (b: Uint8Array, o: number): number => u32(b, o) + u32(b, o + 4) * 0x100000000;

async function inflate(data: Uint8Array, limit: number): Promise<Uint8Array> {
  const out: Uint8Array[] = [];
  let n = 0;
  const reader = new Blob([data as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      n += value.length;
      if (n > limit) { await reader.cancel().catch(() => {}); throw new Refusal('importTooBig'); }
      out.push(value);
    }
  } catch (e) {
    if (e instanceof Refusal) throw e;
    throw new Refusal('importNotWhole');
  }
  const all = new Uint8Array(n);
  let at = 0;
  for (const c of out) { all.set(c, at); at += c.length; }
  return all;
}

/** The central directory of `bytes` (a zip that starts with PK). Throws Refusal when it is not whole. */
export function openZip(bytes: Uint8Array): Zip {
  let end = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 22 - 65535); i -= 1) if (u32(bytes, i) === 0x06054b50) { end = i; break; }
  if (end < 0) throw new Refusal('importNotWhole');
  let count = u16(bytes, end + 10), size = u32(bytes, end + 12), start = u32(bytes, end + 16);
  // the long form (zip64), which some writers use even for a small file
  if (end >= 20 && u32(bytes, end - 20) === 0x07064b50) {
    const long = u64(bytes, end - 12);
    if (long + 56 <= bytes.length && u32(bytes, long) === 0x06064b50) { count = u64(bytes, long + 32); size = u64(bytes, long + 40); start = u64(bytes, long + 48); }
  }
  if (count > MAX_PARTS) throw new Refusal('importTooBig');
  if (start + size > bytes.length) throw new Refusal('importNotWhole');
  const parts = listed(bytes, start, count);
  let total = 0;
  return {
    parts,
    async read(name: string, limit: number): Promise<Uint8Array | null> {
      const part = parts.get(name);
      if (!part) return null;
      if (part.locked) throw new Refusal('importLocked');
      if (part.size > limit) throw new Refusal('importTooBig');
      if (part.at + 30 > bytes.length || u32(bytes, part.at) !== 0x04034b50) throw new Refusal('importNotWhole');
      const from = part.at + 30 + u16(bytes, part.at + 26) + u16(bytes, part.at + 28);
      if (from + part.csize > bytes.length) throw new Refusal('importNotWhole');
      const data = bytes.subarray(from, from + part.csize);
      let out: Uint8Array;
      if (part.method === 0) out = data;
      else if (part.method === 8) out = await inflate(data, Math.min(limit, MAX_TOTAL - total));
      else throw new Refusal('importNotWhole');
      if (out.length > limit) throw new Refusal('importTooBig');
      total += out.length;
      if (total > MAX_TOTAL) throw new Refusal('importTooBig');
      return out;
    },
  };
}

/** The parts a central directory names, from `at` on in `bytes`. */
function listed(bytes: Uint8Array, at: number, count: number): Map<string, ZipPart> {
  const parts = new Map<string, ZipPart>();
  const names = new TextDecoder();
  for (let k = 0; k < count; k += 1) {
    if (at + 46 > bytes.length || u32(bytes, at) !== 0x02014b50) throw new Refusal('importNotWhole');
    const flags = u16(bytes, at + 8), method = u16(bytes, at + 10);
    let csize = u32(bytes, at + 20), usize = u32(bytes, at + 24), local = u32(bytes, at + 42);
    const nameLen = u16(bytes, at + 28), extraLen = u16(bytes, at + 30), commentLen = u16(bytes, at + 32);
    const name = names.decode(bytes.subarray(at + 46, at + 46 + nameLen));
    for (let x = at + 46 + nameLen; x + 4 <= at + 46 + nameLen + extraLen;) {
      const id = u16(bytes, x), len = u16(bytes, x + 2);
      if (id === 1) {
        let p = x + 4;
        if (usize === 0xffffffff) { usize = u64(bytes, p); p += 8; }
        if (csize === 0xffffffff) { csize = u64(bytes, p); p += 8; }
        if (local === 0xffffffff) local = u64(bytes, p);
      }
      x += 4 + len;
    }
    parts.set(name, { name, method, locked: (flags & 1) === 1, size: usize, csize, at: local });
    at += 46 + nameLen + extraLen + commentLen;
  }
  return parts;
}

/** A zip too big to hold at once (a Scrivener backup with its research): its directory is read from the end, and each part is cut from it only when it is wanted. */
export async function openZipBlob(blob: Blob, max: ZipLimits): Promise<Zip> {
  const cut = async (from: number, to: number) => new Uint8Array(await blob.slice(from, to).arrayBuffer());
  const tail = await cut(Math.max(0, blob.size - (22 + 65535 + 20)), blob.size);
  let end = -1;
  for (let i = tail.length - 22; i >= 0; i -= 1) if (u32(tail, i) === 0x06054b50) { end = i; break; }
  if (end < 0) throw new Refusal('importNotWhole');
  let count = u16(tail, end + 10), size = u32(tail, end + 12), start = u32(tail, end + 16);
  if (end >= 20 && u32(tail, end - 20) === 0x07064b50) {
    const long = u64(tail, end - 12);
    if (long + 56 <= blob.size) {
      const rec = await cut(long, long + 56);
      if (u32(rec, 0) === 0x06064b50) { count = u64(rec, 32); size = u64(rec, 40); start = u64(rec, 48); }
    }
  }
  if (count > max.parts) throw new Refusal('importTooBig');
  if (start + size > blob.size || size > 64 * 1024 * 1024) throw new Refusal('importNotWhole');
  const parts = listed(await cut(start, start + size), 0, count);
  let total = 0;
  return {
    parts,
    async read(name: string, limit: number): Promise<Uint8Array | null> {
      const part = parts.get(name);
      if (!part) return null;
      if (part.locked) throw new Refusal('importLocked');
      if (part.size > limit) throw new Refusal('importTooBig');
      const head = await cut(part.at, part.at + 30);
      if (head.length < 30 || u32(head, 0) !== 0x04034b50) throw new Refusal('importNotWhole');
      const from = part.at + 30 + u16(head, 26) + u16(head, 28);
      const data = await cut(from, from + part.csize);
      if (data.length < part.csize) throw new Refusal('importNotWhole');
      let out: Uint8Array;
      if (part.method === 0) out = data;
      else if (part.method === 8) out = await inflate(data, Math.min(limit, max.total - total));
      else throw new Refusal('importNotWhole');
      if (out.length > limit) throw new Refusal('importTooBig');
      total += out.length;
      if (total > max.total) throw new Refusal('importTooBig');
      return out;
    },
  };
}
