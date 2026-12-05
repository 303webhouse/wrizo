// THE FILE STORE, HER DEVICE'S HALF: THE RULES (INK; the server's half is apps/server/src/files.ts). A record names a file with the string `file:<id>`.
//   * signed in only; a picture (PNG, JPEG, WebP by its first bytes) is shrunk before it goes, which also leaves behind what the camera wrote into it;
//   * every file is put in the device's waiting box before it is sent, so a lost network or a closed tab loses nothing, and leaves the box once the server has it;
//   * a refusal for good (too large, no room, not a picture) empties the box again and says why; anything else waits and is tried again;
//   * except a file that has ALREADY been waiting: a record of hers names it, so "no room" (hers, or the whole store's) leaves it in the box to be tried again;
//   * the box is per writer: only the signed-in writer's own waiting files are ever sent, counted or shown.
// No browser here: the network, the box and the shrinker are handed in (store/files.ts), so scripts/harness/stored-files-client-unit.mjs runs these rules as they ship.

export const FILE_MAX_BYTES = 10 * 1024 * 1024;
export const IMAGE_MAX_BYTES = 2 * 1024 * 1024;
export const IMAGE_MAX_SIDE = 2560;

export type FileRefusal = 'signed-out' | 'too-large' | 'unreadable' | 'full' | 'failed';
export type AddedFile =
  | { ok: true; ref: string; name: string; type: string; size: number; waiting: boolean }
  | { ok: false; why: FileRefusal };
export type PictureKind = 'image/png' | 'image/jpeg' | 'image/webp';

export interface Waiting { id: string; user: string; name: string; type: string; blob: Blob; at: number }
export interface WaitingBox {
  put(record: Waiting): Promise<void>;
  get(id: string): Promise<Waiting | null>;
  remove(id: string): Promise<void>;
  all(): Promise<Waiting[]>;
}
export interface FileDeps {
  user(): string | null;
  newId(): string;
  box: WaitingBox;
  shrink(picture: Blob, kind: PictureKind): Promise<{ blob: Blob } | null>;
  fetch(url: string, init: RequestInit): Promise<{ ok: boolean; status: number }>;
  objectUrl(blob: Blob): string;
}

export function fileIdOf(ref: string): string | null {
  const m = /^file:([A-Za-z0-9_-]{8,64})$/.exec(ref);
  return m ? m[1] : null;
}

/** The size a picture is drawn at before it is sent: never larger than it is, its long side at most `side`. */
export function planShrink(width: number, height: number, side = IMAGE_MAX_SIDE): { width: number; height: number } {
  const k = Math.min(1, side / Math.max(width, height, 1));
  return { width: Math.max(1, Math.round(width * k)), height: Math.max(1, Math.round(height * k)) };
}

/** A PNG, JPEG or WebP by its first bytes, whatever its name says; else null. */
export async function pictureKind(blob: Blob): Promise<PictureKind | null> {
  const b = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
  const at = (i: number, s: string) => [...s].every((c, k) => b[i + k] === c.charCodeAt(0));
  if (b[0] === 0x89 && at(1, 'PNG')) return 'image/png';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (at(0, 'RIFF') && at(8, 'WEBP')) return 'image/webp';
  return null;
}

type Verdict = 'done' | 'wait' | FileRefusal;
function judge(status: number): Verdict {
  if (status === 200 || status === 201) return 'done';
  if (status === 413) return 'too-large';
  if (status === 507) return 'full';
  if (status === 400 || status === 415) return 'unreadable';
  if (status === 409) return 'failed';
  return 'wait';   // no network, signed out there, too many just now, a server fault, or a server older than this app
}

export function createFiles(deps: FileDeps) {
  let known: Waiting[] = [];
  const urls = new Map<string, string>();
  let sending: Promise<void> | null = null;
  const mine = (r: Waiting) => r.user === deps.user();

  async function refresh(): Promise<void> {
    try { known = await deps.box.all(); } catch { known = []; }
  }

  async function send(record: Waiting, waited = false): Promise<{ sent: boolean; why?: FileRefusal }> {
    let status = 0;
    try {
      const res = await deps.fetch(`/api/file/${record.id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/octet-stream', 'X-File-Name': encodeURIComponent(record.name), 'X-File-Type': record.type },
        body: record.blob,
      });
      status = res.status;
    } catch { /* no network: it waits */ }
    const verdict = judge(status);
    if (verdict === 'wait') return { sent: false };
    if (verdict === 'full' && waited) return { sent: false };
    await deps.box.remove(record.id).catch(() => {});
    return verdict === 'done' ? { sent: true } : { sent: false, why: verdict };
  }

  /** `held` is told the ref once the device box has the file and before it is sent, so a record can name it even if the app is closed mid-upload. Not called when there is no device box. */
  async function addFile(file: Blob, name?: string | ((type: string) => string), held?: (ref: string) => void): Promise<AddedFile> {
    const user = deps.user();
    if (!user) return { ok: false, why: 'signed-out' };
    if (file.size === 0) return { ok: false, why: 'unreadable' };
    if (file.size > FILE_MAX_BYTES) return { ok: false, why: 'too-large' };
    let blob = file;
    let type = file.type || 'application/octet-stream';
    const kind = await pictureKind(file);
    if (kind) {
      const shrunk = await deps.shrink(file, kind).catch(() => null);
      if (!shrunk) return { ok: false, why: 'unreadable' };
      blob = shrunk.blob;
      type = blob.type || kind;
      if (blob.size > IMAGE_MAX_BYTES) return { ok: false, why: 'too-large' };
    }
    const stored = typeof name === 'function' ? name(type) : name;   // a name chosen by what the picture became
    const record: Waiting = { id: deps.newId(), user, name: stored ?? (file as Blob & { name?: string }).name ?? 'file', type, blob, at: Date.now() };
    let kept = true;
    try { await deps.box.put(record); } catch { kept = false; }   // no device box (a private window, a full disk): it has to go now or not at all
    if (kept) held?.(`file:${record.id}`);
    const out = await send(record);
    await refresh();
    const added = { ref: `file:${record.id}`, name: record.name, type, size: blob.size };
    if (out.sent) return { ok: true, ...added, waiting: false };
    if (out.why) return { ok: false, why: out.why };
    return kept ? { ok: true, ...added, waiting: true } : { ok: false, why: 'failed' };
  }

  /** Send what is waiting, hers only, one at a time; a second call while one runs joins it. */
  function sendWaiting(): Promise<void> {
    if (sending) return sending;
    sending = (async () => {
      await refresh();
      for (const record of known.filter(mine).sort((a, b) => a.at - b.at)) {
        if (!mine(record)) break;   // signed out while sending
        await send(record, true);
      }
      await refresh();
    })().finally(() => { sending = null; });
    return sending;
  }

  /** The address to show or download a file from: the device's own copy while it waits, the server's after. */
  async function fileUrl(ref: string): Promise<string | null> {
    const id = fileIdOf(ref);
    if (!id) return null;
    let record: Waiting | null = null;
    try { record = await deps.box.get(id); } catch { /* no device box */ }
    if (record && mine(record)) {
      let url = urls.get(id);
      if (!url) { url = deps.objectUrl(record.blob); urls.set(id, url); }
      return url;
    }
    return `/api/file/${id}`;
  }

  /** Remove a file of hers: the waiting copy at once, and the server's. False when the server could not be told. */
  async function removeFile(ref: string): Promise<boolean> {
    const id = fileIdOf(ref);
    if (!id || !deps.user()) return false;
    const record = await deps.box.get(id).catch(() => null);
    if (record && mine(record)) await deps.box.remove(id).catch(() => {});
    await refresh();
    try { return (await deps.fetch(`/api/file/${id}`, { method: 'DELETE', credentials: 'include' })).ok; } catch { return false; }
  }

  /** A sign-out that has gone through: that writer's waiting files leave this device. */
  async function dropWaiting(user: string): Promise<void> {
    await refresh();
    for (const record of known.filter((r) => r.user === user)) await deps.box.remove(record.id).catch(() => {});
    await refresh();
  }

  return { addFile, fileUrl, removeFile, sendWaiting, dropWaiting, refresh, waitingNow: (): number => known.filter(mine).length, waiting: (): Waiting[] => known.filter(mine) };
}
