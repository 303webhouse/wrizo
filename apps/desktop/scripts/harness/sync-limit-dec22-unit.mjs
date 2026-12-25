// TRUST, Dec 22 (Fable, 3:10 pm: "a laptop that wakes on a dead connection can hold every later sync until the browser gives up. Give the request a limit of its own: 30 seconds, plus a second for every
// 30 KB it sends, so a large push on a slow line is never cut off for being large. Then it counts as failed, and the next one goes as today.").
// And the answer, which the rule does not count: a first pull can be far larger than what was sent, so once the answer has started it is failed only for 30 seconds of silence, never for being large.
// Browserless: the REAL api.ts and sync.ts, a `fetch` in the check's hands (it honours the abort signal, as a browser's does) and a clock the check winds by hand.
// Run (from apps/desktop): node scripts/harness/sync-limit-dec22-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src', 'store');
const ts = createRequire(path.join(DESKTOP, 'package.json'))('typescript');
const EXPECTED = 9;
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const dir = path.join(DESKTOP, '.sync-limit-harness-scratch');
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });

// ---- the clock, by hand ----
const realSetTimeout = globalThis.setTimeout;
let now = 0, nextId = 1;
const timers = new Map();
globalThis.setTimeout = (fn, ms = 0) => { const id = nextId++; timers.set(id, { at: now + ms, fn }); return id; };
globalThis.clearTimeout = (id) => { timers.delete(id); };
globalThis.setInterval = () => 0;
globalThis.clearInterval = () => {};
const settle = () => new Promise((r) => realSetTimeout(r, 15));
async function wind(ms) {   // forward, running what falls due, in order
  const to = now + ms;
  for (;;) {
    const due = [...timers.entries()].filter(([, t]) => t.at <= to).sort((a, b) => a[1].at - b[1].at)[0];
    if (!due) break;
    timers.delete(due[0]); now = due[1].at; due[1].fn(); await settle();
  }
  now = to; await settle();
}

// ---- fetch, in the check's hands ----
const asked = [];
const aborted = () => new DOMException('aborted', 'AbortError');
globalThis.fetch = (url, init = {}) => new Promise((resolve, reject) => {
  const call = { url, init, size: Buffer.byteLength(init.body || ''), aborted: false, stream: null };
  call.answer = (status = 200) => {   // the answer starts: its bytes come when the check sends them
    const body = new ReadableStream({ start(c) { call.stream = c; } });
    resolve(new Response(body, { status }));
  };
  call.send = (text) => call.stream.enqueue(new TextEncoder().encode(text));
  call.end = () => call.stream.close();
  init.signal?.addEventListener('abort', () => { call.aborted = true; reject(aborted()); try { call.stream?.error(aborted()); } catch { /* already closed */ } });
  asked.push(call);
});

const transpile = (name, rewrite = (s) => s) => {
  const out = ts.transpileModule(fs.readFileSync(path.join(SRC, name), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
  fs.writeFileSync(path.join(dir, path.basename(name).replace(/\.ts$/, '.mjs')), rewrite(out));
};
const local = (s) => s.replace(/from (['"])\.\/(?:persistence\/)?([A-Za-z]+)\1/g, "from './$2.mjs'");
for (const f of ['api.ts', 'markRuns.ts', 'sync.ts', 'storageHealth.ts', 'clientBuild.ts', 'staleClient.ts']) transpile(f, local);
if (fs.existsSync(path.join(SRC, 'guestState.ts'))) transpile('guestState.ts', local);
fs.writeFileSync(path.join(dir, 'persistence.mjs'), ['export function getDirtyRecords() { return { projects: [], storyPlans: [], sessions: [], drafts: [], journalEntries: [], drawers: [] }; }', 'export function markClean() {}',
  'export function applyRemoteRecords() {}', 'export function applyAcknowledgedPurged() {}', 'export function markAllJournalEntriesDirty() {}', 'export function getJournalEntries() { return []; }', 'export function getSystemKind() { return undefined; }'].join('\n'));
// PARKED, verbatim: fs.writeFileSync(path.join(dir, 'syncBase.mjs'), 'export function dropSyncBase() {} export function getSyncBase() { return null; } export function setBoardBase() {} export function setSyncBase() {}');
// SUCCESSOR (FIX, Dec 24, storage step 2): store/sync.ts also tells this file how far it has read
fs.writeFileSync(path.join(dir, 'syncBase.mjs'), 'export function dropSyncBase() {} export function getSyncBase() { return null; } export function setBoardBase() {} export function setSyncBase() {} export function noteCursor() {} export function noteStamp() {} export async function storedStamps() { return new Map(); }');   // (and the stamps the account rule keeps, Dec 24)
fs.writeFileSync(path.join(dir, 'entryText.mjs'), 'export function boardName(t, f) { return f; }');

const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const quiet = { addEventListener() {}, removeEventListener() {} };
globalThis.window = { ...quiet, setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout };
globalThis.document = { ...quiet, visibilityState: 'visible' };
const url = (n) => 'file://' + path.join(dir, n).replace(/\\/g, '/');

try {
  const api = await import(url('api.mjs'));
  const run = (push) => { const state = { done: false, failed: null, value: null }; api.apiSync({ lastSyncAt: null, push }).then((v) => { state.done = true; state.value = v; }, (e) => { state.done = true; state.failed = e; }); return state; };
  const last = () => asked[asked.length - 1];
  const answerText = JSON.stringify({ serverTime: 't', pull: { journalEntries: [] } });

  // a small push, never answered
  let s = run({}); await settle();
  await wind(29_000);
  ok('L1 a small sync that is not answered is still being waited for at 29 s', !s.done && !last().aborted);
  await wind(2_000);
  ok('L2 and is failed at 30 s: the request is let go and the call fails', s.done && !!s.failed && last().aborted, `done=${s.done} aborted=${last().aborted}`);

  // a large push gets a second for every 30 KB
  s = run({ journalEntries: [{ id: 'big', text: 'x'.repeat(3 * 1024 * 1024) }] }); await settle();
  const due = 30_000 + Math.floor(last().size / (30 * 1024)) * 1000;
  await wind(due - 1_000);
  const stillWaiting = !s.done && !last().aborted;
  await wind(2_000);
  ok(`L3 a 3 MB push is given ${Math.round(due / 1000)} s (30, plus one for every 30 KB), and failed after that`, due > 120_000 && stillWaiting && s.done && !!s.failed, `due=${due} stillWaiting=${stillWaiting} done=${s.done}`);

  // answered at once
  s = run({}); await settle(); last().answer(); await settle(); last().send(answerText); last().end(); await settle();
  await wind(120_000);
  ok('L4 an answered sync gives its answer and is never let go afterwards', s.done && !s.failed && s.value?.serverTime === 't' && !last().aborted, String(s.failed));

  // a large answer that keeps coming for longer than the limit
  s = run({}); await settle(); last().answer(); await settle();
  for (let i = 0; i < answerText.length; i += Math.ceil(answerText.length / 6)) { last().send(answerText.slice(i, i + Math.ceil(answerText.length / 6))); await settle(); await wind(20_000); }
  last().end(); await settle();
  ok('L5 an answer that takes two minutes but keeps coming is not cut off', s.done && !s.failed && s.value?.serverTime === 't' && !last().aborted, String(s.failed));

  // an answer that goes silent half way
  s = run({}); await settle(); last().answer(); await settle(); last().send(answerText.slice(0, 10)); await settle();
  await wind(29_000);
  const half = !s.done;
  await wind(2_000);
  ok('L6 an answer that goes silent half way is failed 30 s after its last bytes', half && s.done && !!s.failed && last().aborted, `half=${half} done=${s.done}`);

  // a refusal is still told apart from a dead line
  s = run({}); await settle(); last().answer(401); await settle();
  ok('L7 a refused sync still says so by its status', s.done && s.failed?.status === 401, String(s.failed?.status));

  // through sync.ts: the stalled one fails, and the next goes
  const sync = await import(url('sync.mjs'));
  asked.length = 0;
  let first = false; void sync.syncOnce().then(() => { first = true; }); await settle();
  void sync.syncOnce(); await settle();
  ok('L8 while a sync is under way no second one is sent', asked.length === 1, String(asked.length));
  await wind(31_000);
  void sync.syncOnce(); await settle();
  ok('L9 when the stalled one has been failed, the next goes', first && asked.length >= 2, `first=${first} asked=${asked.length}`);
} catch (e) {
  ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e));
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}

for (const c of checks) console.log((c.pass ? 'PASS ' : 'FAIL ') + c.name + (c.pass ? '' : ' | ' + String(c.detail).slice(0, 300))); // eslint-disable-line no-console
const failed = checks.filter((c) => !c.pass).length;
const short = checks.length < EXPECTED;
console.log(!failed && !short
  ? `\nSYNC-LIMIT-DEC22-UNIT VERIFY: PASS (${checks.length} checks)`
  : `\nSYNC-LIMIT-DEC22-UNIT VERIFY: FAIL - ${failed}/${checks.length} failed${short ? ` (only ${checks.length} of ${EXPECTED} ran)` : ''}`);
process.exit(!failed && !short ? 0 : 1);
