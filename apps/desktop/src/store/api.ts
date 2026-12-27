import type { DirtyRecords, RemoteRecords } from './persistence';
import { unescapeTyped, withoutFontMarks } from './markRuns';

// Thin fetch wrappers around the server's /auth and /api endpoints. Same-origin
// in production (server serves the app); a vite dev proxy covers local dev.
// Cookies carry the session — never block writing on any of this.

export interface AuthUser {
  id: string;
  email: string;
  name?: string | null;
  /** The day the account was made (YYYY-MM-DD), from /auth/me only. Read by store/noticeLine.ts. */
  joined?: string;
}

export interface SyncResponse {
  serverTime: string;
  // B10.1 - the client build the server is serving (the entry bundle's name). Absent when the server cannot tell. A client
  // that finds it different from its own build has been loaded before a deploy and stops syncing (store/staleClient.ts).
  build?: string;
  // ITEM 224(a), SYNC INTEGRITY — absent when nothing was rejected (the
  // ordinary case). Per-collection, each a list of ids the server could NOT
  // store this push (malformed, or the insert itself failed) — never a
  // single blended count, so the client can keep EXACTLY those ids dirty.
  rejected?: Partial<Record<keyof DirtyRecords, string[]>>;
  // DELETE FOR GOOD - absent in the ordinary case: the pushed ids the server REFUSED because their record was deleted for good elsewhere.
  // Acknowledged, never rejected: the client takes the shell and clears the dirty flag (persistence.ts applyAcknowledgedPurged).
  acknowledgedPurged?: { journalEntries?: string[]; projects?: string[]; drawers?: string[]; storyPlans?: string[] };
  // Absent in the ordinary case: Pages another write reached first (their `baseAt` no longer matched). Nothing of the sender's was written for them; these are the stored rows, to merge and send again.
  stale?: { journalEntries?: RemoteRecords['journalEntries'] };
  pull: RemoteRecords;
}

async function postJson(path: string, body: unknown, signal?: AbortSignal): Promise<Response> {
  return fetch(path, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body),
  });
}

async function errorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = await res.json();
    return data?.error || fallback;
  } catch {
    return fallback;
  }
}

// WHO IS HERE (apiMe, with TRUST piece D's third answer): "the server says there is no session" and "the server could not be reached" are different: the first locks a device an account has used, the second leaves her pages with her
// TRUST (Dec 6, the /auth limiter plan): a 429 is a fourth answer, "busy": the server is there and may know her; it only asked her to wait (Retry-After, seconds). It is neither "no session" nor "no connection", and it never shows the doors.
export type Who = { kind: 'user'; user: AuthUser } | { kind: 'none' } | { kind: 'unreachable' } | { kind: 'busy'; retryAfter: number };
export async function apiWho(): Promise<Who> {
  try {
    const res = await fetch('/auth/me', { credentials: 'include' });
    if (res.ok) return { kind: 'user', user: (await res.json()) as AuthUser };
    if (res.status === 429) { const wait = Number(res.headers.get('Retry-After')); return { kind: 'busy', retryAfter: Number.isFinite(wait) && wait >= 1 ? Math.floor(wait) : 5 }; }
    return res.status === 401 ? { kind: 'none' } : { kind: 'unreachable' };
  } catch {
    return { kind: 'unreachable' };
  }
}

export interface AuthResult {
  ok: boolean;
  user?: AuthUser;
  error?: string;
}

// ITEM 224, ROUND 2 — public, no auth. `true` means codes are configured
// (the form should show); `false` — including on a network failure — reads
// as "closed," the quiet "by invitation" copy. The whole point of this
// check is to replace an ERROR with a calm message; defaulting to "show the
// form" on an unconfirmed status would just defer that same error to the
// moment the writer presses Create instead of avoiding it.
export async function apiSignupStatus(): Promise<boolean> {
  try {
    const res = await fetch('/auth/signup-status');
    if (!res.ok) return false;
    const data = (await res.json()) as { open?: boolean };
    return data.open === true;
  } catch {
    return false;
  }
}

export async function apiLogin(email: string, password: string): Promise<AuthResult> {
  const res = await postJson('/auth/login', { email, password });
  if (res.ok) return { ok: true, user: (await res.json()) as AuthUser };
  return { ok: false, error: await errorMessage(res, 'Could not sign in') };
}

// ITEM 224 — `code` is the invite code; the server is the sole judge of it
// (wrong/missing code surfaces as the server's own error string, same as
// every other register failure here). Defaults to '' so HomeFlow.tsx's own
// parked call site (superseded by Arrival.tsx, unreachable from any UI —
// see that file's own header) needs no edit; an empty code fails the
// server's own check exactly like any other wrong code.
// THE 18+ CONFIRMATION (Fable Nov 18, 5:55 pm: this call never sent it): a registration carries `adult: true` and nothing leaves without it. `adult` is the sign-up form's tick, passed in; the request is not made, and nothing is stored on this device, when it is not true.
export async function apiRegister(email: string, password: string, name: string, code = '', adult = false): Promise<AuthResult> {
  if (adult !== true) return { ok: false, error: 'Could not create account' };
  const res = await postJson('/auth/register', { email, password, name, code, adult: true });
  if (res.ok) return { ok: true, user: (await res.json()) as AuthUser };
  return { ok: false, error: await errorMessage(res, 'Could not create account') };
}

export async function apiLogout(): Promise<void> {
  try {
    await postJson('/auth/logout', {});
  } catch {
    // Logout is best-effort; the local session is cleared regardless.
  }
}

// ITEM 203 - the HTTP status survives the throw. `syncOnce` used to see only "sync failed" and treat EVERY failure as
// offline; a 413 (the server refusing a body over its limit) is a different fact from a dead network and is handled
// differently (split the push, or name the record that cannot travel).
export class SyncHttpError extends Error {
  constructor(public readonly status: number) { super(`sync failed: ${status}`); }
}

// THE SYNC REQUEST'S OWN LIMIT (TRUST, Dec 22; Fable, 3:10 pm): a request on a dead connection (a laptop waking) held every later sync until the browser gave it up. 30 seconds, plus one for every 30 KB it sends.
const SYNC_LIMIT_MS = 30_000;
const syncLimitMs = (bytes: number): number => SYNC_LIMIT_MS + Math.floor(bytes / (30 * 1024)) * 1000;

export async function apiSync(payload: {
  lastSyncAt: string | null;
  // A CHUNK carries only some collections; the server reads each with Array.isArray, so absent is empty.
  push: Partial<DirtyRecords>;
  // `false` = a push-only request (a non-final chunk): the server runs the upserts and skips the six pulls.
  pull?: false;
}): Promise<SyncResponse> {
  const body = JSON.stringify(payload);
  const stop = new AbortController();
  let timer = setTimeout(() => stop.abort(), syncLimitMs(new Blob([body]).size));
  try {
    // FROM A HIDDEN WINDOW the send is finished by the browser even if the page is frozen before the answer (Fable, Dec 25, 6:12 pm); a browser refuses keepalive past 64 KB, so a bigger one goes without
    const keepalive = typeof document !== 'undefined' && document.visibilityState === 'hidden' && new Blob([body]).size < 60 * 1024;
    const res = await fetch('/api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body, signal: stop.signal, keepalive });
    if (!res.ok) throw new SyncHttpError(res.status);
    // THE ANSWER can be far larger than what was sent (a first pull): once it has started it is let go only for silence, never for its size.
    const reader = res.body?.getReader();
    if (!reader) return (await res.json()) as SyncResponse;
    const parts: BlobPart[] = [];
    for (;;) {
      clearTimeout(timer);
      timer = setTimeout(() => stop.abort(), SYNC_LIMIT_MS);
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value as BlobPart);
    }
    return JSON.parse(await new Blob(parts).text()) as SyncResponse;
  } finally {
    clearTimeout(timer);
  }
}

// TU1 S5 — the Tutor's one writer-initiated call. Fires only on an
// explicit send (never ambient, never polled). `configured: false` is a
// first-class response (the server has no TUTOR_API_KEY) — not an error;
// the caller renders it as the panel's own quiet "not configured" line.
// A network failure or a non-2xx response resolves the same way (`ok:
// false`) rather than throwing — the conversation degrading quietly is
// the whole point (S5: "offline... the conversation says so in one quiet
// line"), and this file never retries on its own (no loop of any kind).
// 90 SECONDS, THEN HER QUESTION COMES BACK (Fable, Dec 26): a signal that hangs never answered and never failed, so "Thinking…" stood for good. The server gives the model 60.
const ASK_WAIT_MS = 90_000;
export interface TutorChatResult {
  /** nothing came in the time: she is given her question back */
  gaveUp?: boolean;
  ok: boolean;
  configured: boolean;
  reply?: string;
  // TU2 S5 — threaded through only on a successful, configured reply
  // (tutor.ts's own success branch is the only place either field is set
  // on the wire) so the session meter can render. Absent on offline/error
  // results is correct, not a bug: there is nothing to meter when no model
  // call actually completed.
  usage?: { inputTokens: number; outputTokens: number };
  model?: string;
}

// SPRINT'S PROMPT FROM THE CONSULTANT (server: POST /tutor/sprint-prompt). The body is exactly { seen: [the prompts already shown this session] }: nothing of her page, no conversation. Resolves to ONE line, or null for every
// kind of failure (a network error, a non-OK answer, "not configured", an empty line) so the caller answers from the local deck.
export async function apiSprintPrompt(seen: string[]): Promise<string | null> {
  try {
    const res = await postJson('/api/tutor/sprint-prompt', { seen });
    if (!res.ok) return null;
    const data = (await res.json()) as { configured?: boolean; prompt?: unknown };
    return data.configured && typeof data.prompt === 'string' && data.prompt.trim() ? data.prompt.trim() : null;
  } catch {
    return null;
  }
}

// TUTOR-B (Fable, Nov 23, call 2) — the Tutor speaks in the voice of the theme she is writing in, so the ask carries the theme's NAME and nothing else about it (never her words): plateau is the Arbor
// room, flux and machina are their own. The server takes exactly these three names from a fixed list and sends the neutral prompt for anything else, so a missing or unknown theme is safe. Read from
// the root's data-theme (store/theme.ts puts it there), so this file imports no UI code; with no document there is no key at all.
// nomad (Dec 24): the server has no Nomad voice, so the prompt stays neutral and Nomad's guide to the app goes after it
function tutorThemeName(): 'arbor' | 'flux' | 'machina' | 'nomad' | undefined {
  if (typeof document === 'undefined' || !document.documentElement) return undefined;
  const t = document.documentElement.getAttribute('data-theme');
  return t === 'plateau' ? 'arbor' : t === 'flux' || t === 'machina' || t === 'nomad' ? t : undefined;
}

// TU2 S2 / TU5 S4 — `delta` and `bible` are BOTH optional and, when present,
// already fully assembled by Tutor.tsx (delta: sliced from the persisted
// cursor, tail-capped, honesty line baked in if truncated; bible: the project's
// saved facts joined into one capped block, absent when there are none) — this
// file does no assembly logic of its own, only carries them. `JSON.stringify`
// drops any `undefined`-valued key entirely, so an omitted delta/bible really
// does leave the wire body as just `{ messages }` — true silence when there is
// nothing extra to report, per the brief's own invariant that the body carries
// exactly messages plus the optional delta and the optional book-bible, nothing
// else.
export async function apiTutorChat(
  messages: { role: 'writer' | 'tutor'; text: string }[],
  delta?: string,
  bible?: string,
  // ITEM 84, TD4 — the selection ask's own payload, and the ONLY wire key this
  // ticket adds. Optional on exactly `delta`/`bible`'s terms: absent (never an
  // empty string) on every send TD4 did not arm, so JSON.stringify drops the key
  // entirely and asks 1-3 travel byte-identically to how they travelled before
  // this ticket existed. `pageText` is NOT here and never becomes a key — the
  // lock record's own wire precision (§10): it stays a render prop.
  selection?: string,
): Promise<TutorChatResult> {
  const wait = AbortSignal.timeout((window as unknown as { __wrizoAskWaitMs?: number }).__wrizoAskWaitMs ?? ASK_WAIT_MS);   // (a check sets its own, so it need not sit the minute and a half)
  try {
    // the Tutor reads the WORDS: at this one wire call, style-span marks (and a span half cut off at an edge) and the page's typed-literal escapes are taken out; chat lines are the writer's own and are not unescaped [api §1]
    const orphans = (t: string) => t.replace(/\]\{\.(?:font|size)-[^}\n]{0,80}\}/g, '').replace(/(^|[^\\])\[/g, '$1');
    // The app's own truncation header (`[latest stretch only; ...]` or `[partial: ...]` plus a newline, Tutor.tsx) leads the text it was put on and is NOT the
    // writer's: orphans() would strip its `[`. A span's `[` is always closed by `]{`, so a first line that is `[...]` and then the newline is the header, never a span.
    const APP_HEADER = /^\[[^\]\n]*\]\n/;
    const plain = (t: string | undefined) => {
      if (t === undefined) return undefined;
      const head = APP_HEADER.exec(t)?.[0] ?? '';
      return head + unescapeTyped(orphans(withoutFontMarks(t.slice(head.length))));
    };
    const res = await postJson('/api/tutor/chat', {
      messages: messages.map((m) => (m.text.includes('{.font-') || m.text.includes('{.size-') ? { ...m, text: withoutFontMarks(m.text) } : m)),
      delta: plain(delta), bible: plain(bible), selection: plain(selection),
      theme: tutorThemeName(),
    }, wait);
    if (!res.ok) return { ok: false, configured: true };
    const data = (await res.json()) as {
      configured: boolean;
      reply?: string;
      usage?: { inputTokens: number; outputTokens: number };
      model?: string;
    };
    if (!data.configured) return { ok: true, configured: false };
    return { ok: true, configured: true, reply: data.reply ?? '', usage: data.usage, model: data.model };
  } catch {
    return { ok: false, configured: true, gaveUp: wait.aborted };
  }
}

// THE WALK'S ASK (PRESETS-B, Nov 27; TUTOR-B's contract): the same route with one more key, `walk`, her step, and nothing else beside the thread and the theme's name (no page, no Bible; the server reads no notes on
// file for it). THE ROUTE MUST BE LIVE FIRST: a server without it ignores `walk` and answers as an ordinary ask, with her notes on file.
export async function apiTutorWalk(messages: { role: 'writer' | 'tutor'; text: string }[], walk: Record<string, string>): Promise<TutorChatResult> {
  try {
    const res = await postJson('/api/tutor/chat', { messages, theme: tutorThemeName(), walk });
    if (!res.ok) return { ok: false, configured: true };
    const data = (await res.json()) as { configured: boolean; reply?: string };
    return data.configured ? { ok: true, configured: true, reply: data.reply ?? '' } : { ok: true, configured: false };
  } catch {
    return { ok: false, configured: true };
  }
}
