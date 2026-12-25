// SHARE INTO WRIZO, THE TAKING (MOBILE-B; Fable, share-into-wrizo-brief-dec24.md). The helper (public/m/sw.js) holds what another app shared, in a store of its own; the companion takes it from there once, and deletes it
// in the same pass. Older than ten minutes: deleted, never offered. Sign-out deletes all of it. Nothing of it is sent or logged from here.
export const SHARE_HOLD = 'wz-share-hold';
export const HOLD_MS = 10 * 60 * 1000;

export interface Shared { at: number; title: string; text: string; url: string; files: File[] }
interface Meta { at: number; title: string; text: string; url: string; files: { name: string; type: string; key: string }[] }

/** A form sends every line break as two characters (CR LF: the web's own rule for a form's words); her note has one. (Fable, Dec 24) */
const ownBreaks = (s: string | undefined): string => (s ?? '').replace(/\r\n?/g, '\n');

/** What is held, oldest first, taken: each entry is deleted as it is read. `now`: for a check. */
export async function takeShared(store: CacheStorage | undefined = globalThis.caches, now: number = Date.now()): Promise<Shared[]> {
  if (!store) return [];
  const cache = await store.open(SHARE_HOLD);
  const out: Shared[] = [];
  for (const k of await cache.keys()) {
    if (!k.url.endsWith('/meta')) continue;
    const res = await cache.match(k);
    await cache.delete(k);
    if (!res) continue;
    let m: Meta;
    try { m = (await res.json()) as Meta; } catch { continue; }
    const files: File[] = [];
    for (const f of m.files ?? []) {
      const r = await cache.match(f.key);
      if (r) files.push(new File([await r.blob()], f.name, { type: f.type }));
      await cache.delete(f.key);
    }
    if (now - m.at <= HOLD_MS) out.push({ at: m.at, title: ownBreaks(m.title), text: ownBreaks(m.text), url: m.url ?? '', files });
  }
  // a picture whose words never landed (the helper was stopped mid-way) goes once it is old
  for (const k of await cache.keys()) if (now - Number(/\/held\/(\d+)-/.exec(k.url)?.[1] ?? 0) > HOLD_MS) await cache.delete(k);
  return out.sort((a, b) => a.at - b.at);
}

/** All of it, gone (sign-out, and a phone that is handed over). */
export async function dropShared(store: CacheStorage | undefined = globalThis.caches): Promise<void> {
  try { await store?.delete(SHARE_HOLD); } catch { /* nothing held */ }
}

/** A shared link or passage as a note: the title on one line, the address on the next, letter for letter. Nothing is fetched from the address. */
export function sharedNote(all: readonly Shared[]): { title: string; text: string } {
  const parts = all.map((s) => {
    const bare = /^https?:\/\/\S+$/.test(s.text.trim()) ? s.text.trim() : '';   // an Android app often puts the address in the words
    const address = s.url || bare;
    const words = s.text.trim() === address ? '' : s.text;
    return [s.title !== address ? s.title : '', words, address].filter(Boolean).join('\n');
  }).filter(Boolean);
  return { title: '', text: parts.join('\n\n') };
}
