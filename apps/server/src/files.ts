import { createHash } from 'node:crypto';
import { sniffPicture } from './rail';

// THE FILE STORE, the server's rules (INK; Nick, Nov 30: her dropped pictures and files are kept in Wrizo's own database, like the box pictures; the plan accepted by Fable, Dec 2, 11:14 pm).
//
// One table, `stored_files`, one row a file. A record of hers (a Page, a card, a Source) names a file with the string `file:<id>`; the id is made on her device.
//   1. NEVER OVERWRITTEN. The same id and bytes again is a no-op; the same id with other bytes is refused.
//   2. ONLY A PICTURE SHOWS. PNG, JPEG and WebP, by their own first bytes, are served inline; every other file comes down as an attachment of plain bytes, so an HTML or SVG file can never run.
//   3. THE LIMITS ARE THE SERVER'S. A picture: 2 MB and 2560 px a side (the browser shrinks it first). Any other file: 10 MB. An account: 500 MB and 2,000 files. All accounts together: FILES_TOTAL_MAX_MB.
//   4. HERS ONLY. Every statement is scoped by her session's user id, so another writer's id answers 404.
//   5. NOT LOST BY A LATE DAY. A file nothing of hers names is only marked; named again, the mark clears; marked 7 days and still unnamed, it goes.
// Not part of /sync. No database here: the SQL is behind FileStore (fileRoutes.ts), so these rules run unchanged in the browserless check (apps/desktop/scripts/harness/stored-files-unit.mjs).

const MB = 1024 * 1024;
export const IMAGE_MAX_BYTES = 2 * MB;
export const IMAGE_MAX_SIDE = 2560;
export const FILE_MAX_BYTES = 10 * MB;
export const ACCOUNT_MAX_BYTES = 500 * MB;
export const ACCOUNT_MAX_FILES = 2000;
export const NAME_MAX = 200;
/** A file is removed with a purged Page or Project only once it is this old: a record on another device may not have arrived yet. */
export const RELEASE_AFTER_HOURS = 24;
/** How long a file must stay marked as unnamed before the daily sweep removes it: a day offline, or a card brought back, loses her nothing (Fable, Dec 3). */
export const SWEEP_AFTER_DAYS = 7;
const ID_RE = /^[A-Za-z0-9_-]{8,64}$/;
const TYPE_RE = /^[a-z0-9][a-z0-9.+-]{0,60}\/[a-z0-9][a-z0-9.+-]{0,60}$/;

export interface StoredFile { id: string; name: string; mime: string; sha: string; bytes: Uint8Array }
export interface FileStore {
  get(userId: string, id: string): Promise<StoredFile | null>;
  /** Keeps it if the id is free and both the account and the whole store have room, in one transaction. 'same': that id already holds these bytes. */
  put(userId: string, file: StoredFile): Promise<'stored' | 'same' | 'conflict' | 'full' | 'store-full'>;
  remove(userId: string, id: string): Promise<number>;
}
export interface Reply { status: number; json?: any; bytes?: Uint8Array; headers?: Record<string, string> }

export function validFileId(id: unknown): id is string {
  return typeof id === 'string' && ID_RE.test(id);
}

/** Every file a stretch of stored text names. */
export function namedFileIds(text: string): string[] {
  return [...new Set([...text.matchAll(/file:([A-Za-z0-9_-]{8,64})/g)].map((m) => m[1]))];
}

/** Her file's name as sent (percent-encoded), kept clean: no control or direction-override characters, no slashes, never empty. */
export function cleanName(header: unknown): string {
  let s = typeof header === 'string' ? header : '';
  try { s = decodeURIComponent(s); } catch { /* a bare % in a name that was sent unencoded: keep it as it came */ }
  s = s.replace(/[\u0000-\u001f\u007f-\u009f\u200E\u200F\u2028\u2029\u202A-\u202E\u2066-\u2069]/g, '').replace(/[\\/]/g, '_').trim();
  s = Array.from(s).slice(0, NAME_MAX).join('').trim();
  return s && s !== '.' && s !== '..' ? s : 'file';
}

/** A picture's width and height, read from its own header; null when they cannot be read. */
export function pictureSize(b: Uint8Array): { width: number; height: number } | null {
  const kind = sniffPicture(b);
  const be16 = (i: number) => (b[i] << 8) | b[i + 1];
  const le16 = (i: number) => b[i] | (b[i + 1] << 8);
  const le24 = (i: number) => b[i] | (b[i + 1] << 8) | (b[i + 2] << 16);
  const ascii = (i: number, n: number) => String.fromCharCode(...b.subarray(i, i + n));
  const out = (width: number, height: number) => (width > 0 && height > 0 ? { width, height } : null);
  if (kind === 'image/png') {
    if (b.length < 24 || ascii(12, 4) !== 'IHDR') return null;
    return out(be16(16) * 65536 + be16(18), be16(20) * 65536 + be16(22));
  }
  if (kind === 'image/jpeg') {
    // walk the segments to the first start-of-frame (C0-CF, except the tables C4, C8 and CC)
    let i = 2;
    while (i + 4 <= b.length) {
      if (b[i] !== 0xff) return null;
      const m = b[i + 1];
      if (m === 0xff) { i += 1; continue; }
      if (m === 0x01 || (m >= 0xd0 && m <= 0xd8)) { i += 2; continue; }
      if (m === 0xd9 || m === 0xda) return null;
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return i + 9 <= b.length ? out(be16(i + 7), be16(i + 5)) : null;
      i += 2 + be16(i + 2);
    }
    return null;
  }
  if (kind === 'image/webp') {
    if (b.length < 30) return null;
    const chunk = ascii(12, 4);
    if (chunk === 'VP8 ') return b[23] === 0x9d && b[24] === 0x01 && b[25] === 0x2a ? out(le16(26) & 0x3fff, le16(28) & 0x3fff) : null;
    if (chunk === 'VP8L') return b[20] === 0x2f ? out(1 + (le16(21) & 0x3fff), 1 + (((b[22] >> 6) | (b[23] << 2) | (b[24] << 10)) & 0x3fff)) : null;
    if (chunk === 'VP8X') return out(1 + le24(24), 1 + le24(27));
    return null;
  }
  return null;
}

export function hasRoom(files: number, bytes: number, adding: number): boolean {
  return files < ACCOUNT_MAX_FILES && bytes + adding <= ACCOUNT_MAX_BYTES;
}

/** The whole table's room, every account together. */
export function storeHasRoom(total: number, adding: number, maxBytes: number): boolean {
  return total + adding <= maxBytes;
}

const sha256Hex = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const tooLarge = (limitBytes: number): Reply => ({ status: 413, json: { error: 'payload too large', limitBytes } });
const BAD: Reply = { status: 400, json: { error: 'bad request' } };
const NOT_FOUND: Reply = { status: 404, json: { error: 'not found' } };

export async function filePut(store: FileStore, userId: string, id: unknown, body: unknown, nameHeader: unknown, typeHeader: unknown): Promise<Reply> {
  if (!validFileId(id)) return BAD;
  if (!(body instanceof Uint8Array)) return { status: 415, json: { error: 'send the file as bytes' } };
  if (body.length === 0) return BAD;
  if (body.length > FILE_MAX_BYTES) return tooLarge(FILE_MAX_BYTES);
  const picture = sniffPicture(body);
  if (picture) {
    if (body.length > IMAGE_MAX_BYTES) return tooLarge(IMAGE_MAX_BYTES);
    const size = pictureSize(body);
    if (!size) return { status: 415, json: { error: 'not a picture' } };
    if (size.width > IMAGE_MAX_SIDE || size.height > IMAGE_MAX_SIDE) return { status: 413, json: { error: 'picture too large', limitSide: IMAGE_MAX_SIDE } };
  }
  // what she says a file is is kept only as a label, and never as one of the three picture types it is not
  const said = typeof typeHeader === 'string' ? typeHeader.trim().toLowerCase() : '';
  const mime = picture ?? (TYPE_RE.test(said) && !['image/png', 'image/jpeg', 'image/webp'].includes(said) ? said : 'application/octet-stream');
  const file: StoredFile = { id, name: cleanName(nameHeader), mime, sha: sha256Hex(body), bytes: body };
  const result = await store.put(userId, file);
  if (result === 'conflict') return { status: 409, json: { error: 'that id holds another file' } };
  if (result === 'full') return { status: 507, json: { error: 'full', limitBytes: ACCOUNT_MAX_BYTES, limitFiles: ACCOUNT_MAX_FILES } };
  if (result === 'store-full') return { status: 507, json: { error: 'store full' } };
  return { status: result === 'stored' ? 201 : 200, json: { id, name: file.name, mime, size: body.length, sha: file.sha } };
}

export async function fileGet(store: FileStore, userId: string, id: unknown): Promise<Reply> {
  if (!validFileId(id)) return BAD;
  const file = await store.get(userId, id);
  if (!file) return NOT_FOUND;
  // decided by the bytes themselves, never by the stored label
  const shown = sniffPicture(file.bytes);
  const encoded = encodeURIComponent(file.name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  return {
    status: 200,
    bytes: file.bytes,
    headers: {
      'Content-Type': shown ?? 'application/octet-stream',
      'Content-Disposition': `${shown ? 'inline' : 'attachment'}; filename*=UTF-8''${encoded}`,
      'Cache-Control': 'private, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
      'Cross-Origin-Resource-Policy': 'same-origin',
    },
  };
}

export async function fileRemove(store: FileStore, userId: string, id: unknown): Promise<Reply> {
  if (!validFileId(id)) return BAD;
  return { status: 200, json: { deleted: await store.remove(userId, id) } };
}
