// WHAT SHE HASN'T TOUCHED HERE IS TAKEN FROM THE ACCOUNT, AND ONE CARD CHANGED ON BOTH SIDES KEEPS BOTH (FIX; Fable, Dec 24, 4:14 and 4:53). While her words wait here, a drawing, a tag, a link, a Page setting or a move made
// on another device was written over by this one's older copy, and a Card whose words both devices changed lost one side. Browserless, on the stand-in account of fix-push-stamp-dec24.mjs (the server does not change).
//   Run: node apps/desktop/scripts/harness/fix-both-sides-dec24.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { installFakeIndexedDB, resetFakeIndexedDB, failNextCommit, COMMIT_DELAY_MS } from './fakeIndexedDB.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const desktop = join(here, '..', '..');
const SRC = join(desktop, 'src');
const { build } = createRequire(createRequire(join(desktop, 'package.json')).resolve('vite'))('esbuild');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 300)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const AFTER_COMMIT = COMMIT_DELAY_MS + 15; // enough real time for a fake transaction's setTimeout(COMMIT_DELAY_MS) to fire

const FAKE_API = `
  export class SyncHttpError extends Error { constructor(status, message) { super(message || 'http'); this.status = status; } }
  export async function apiSync(req) { return globalThis.__wzApiSync ? globalThis.__wzApiSync(req) : { serverTime: new Date().toISOString(), pull: {} }; }
`;

// Bundle a re-export of the named modules; a fresh module instance per call (real exported code, never a
// comment-only nonce — esbuild strips plain comments from its output, which silently collapsed every "fresh
// session" in step 1's own harness to the SAME bundle text until that was found and fixed; fixed here from the start).
let nonce = 0;
async function load(entries, overrides = {}) {
  nonce += 1;
  const res = await build({
    stdin: { contents: `export const __harnessNonce = ${nonce};\n${entries.map((e) => `export * from './store/${e}';`).join('\n')}`, resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
    plugins: [{ name: 'ov', setup(b) {
      b.onResolve({ filter: /^\.\/api$/ }, () => ({ path: `fake-api-${nonce}`, namespace: 'fake-api' }));
      b.onLoad({ filter: /.*/, namespace: 'fake-api' }, () => ({ contents: FAKE_API, loader: 'js' }));
      b.onLoad({ filter: /\.ts$/ }, (args) => {
        const rel = relative(SRC, args.path).split('\\').join('/');
        const text = readFileSync(args.path, 'utf8');
        return { contents: overrides[rel] ? overrides[rel](deCRLF(text)) : text, loader: 'ts' };
      });
    } }],
  });
  return import(`data:text/javascript;base64,${Buffer.from(res.outputFiles[0].text).toString('base64')}`);
}
const swap = (from, to) => (t) => { if (!t.includes(from)) throw new Error(`mutation anchor missing: ${JSON.stringify(from.slice(0, 90))}`); return t.replace(from, to); };

function installFakeEnv({ withIdb = true } = {}) {
  const map = new Map();
  const win = {};
  globalThis.window = win;
  globalThis.localStorage = {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
    clear: () => map.clear(),
    key: (i) => [...map.keys()][i] ?? null,
    get length() { return map.size; },
  };
  // Node 24 defines `globalThis.navigator` as a non-writable getter; a plain `=` throws, so it must be redefined.
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'test' }, configurable: true, writable: true }); // no `storage.estimate` — the usage check simply no-ops
  delete globalThis.indexedDB;
  if (withIdb) installFakeIndexedDB(globalThis);
  return { map, win };
}

const waj = () => { const out = {}; for (let i = 0; i < globalThis.localStorage.length; i += 1) { const k = globalThis.localStorage.key(i); if (!k.startsWith('wrizo-waj:')) continue; const [, c, id] = /^wrizo-waj:([^:]+):(.*)$/.exec(k); (out[c] ??= {})[id] = JSON.parse(globalThis.localStorage.getItem(k)); } return out; };
const wajRaw = () => (Object.keys(waj()).length ? JSON.stringify(waj()) : null);
const PAGE = (id, text = 'hello') => ({ id, text, createdAt: new Date().toISOString(), origin: null });

const deCRLF = (t) => t.split('\r\n').join('\n');

// ---- the stand-in account: apps/server/src/sync.ts's rule for a Page ------------------------------------------------
const account = { rows: new Map(), before: null, dropAnswer: false, seq: 0, stale: 0 };
const stampNow = () => new Date(Date.now() + (account.seq += 1)).toISOString();
const put = (rec) => account.rows.set(rec.id, { rec: { ...rec }, at: new Date().toISOString() });
/** Another device's write, landing straight on the account: newer than what is there. */
const other = (id, change) => { const held = account.rows.get(id).rec; put({ ...held, ...change(held), updatedAt: stampNow() }); };
globalThis.__wzApiSync = async ({ lastSyncAt, push }) => {
  const sent = push?.journalEntries ?? [];
  if (sent.length && account.before) { const f = account.before; account.before = null; f(); }
  const stale = [];
  for (const row of sent) {
    const { baseAt, ...rec } = row;
    const held = account.rows.get(rec.id)?.rec;
    const newer = !held || rec.updatedAt > held.updatedAt, same = !baseAt || !held || held.updatedAt === baseAt;
    if (newer && same) put(rec);
    else if (baseAt && held && held.updatedAt !== baseAt && held.updatedAt !== rec.updatedAt) { stale.push({ ...held }); account.stale += 1; }
  }
  if (sent.length && account.dropAnswer) { account.dropAnswer = false; throw new Error('the answer was lost'); }
  const pulled = [...account.rows.values()].filter((r) => !lastSyncAt || r.at >= lastSyncAt).map((r) => ({ ...r.rec }));
  return { serverTime: new Date().toISOString(), pull: { journalEntries: pulled }, ...(stale.length ? { stale: { journalEntries: stale } } : {}) };
};
const textOf = (id) => account.rows.get(id)?.rec.text ?? '';
const times = (text, s) => String(text ?? '').split(s).length - 1;
const fresh = () => { resetFakeIndexedDB(); installFakeEnv(); Object.assign(globalThis.window, { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, location: { hash: '', hostname: 'x', reload() {} } }); account.rows.clear(); account.before = null; account.dropAnswer = false; };
const boot = async () => { const P = await load(['persistence', 'persistence/core', 'sync']); await P.storageReady; await sleep(30); return P; };
const sync = async (P) => { await P.syncOnce(); await sleep(AFTER_COMMIT); };
const born = async (P, id, text) => { P.createJournalPage({ id, text, origin: 'loose', source: 'page' }); await sync(P); };
const type = async (P, id, more) => { const e = P.getJournalEntry(id); P.saveJournalEntry({ ...e, text: e.text + more }); P.flushNow(); await sleep(AFTER_COMMIT); };
const BASE = 'The harbour keeps two calendars.';

globalThis.BroadcastChannel = class { postMessage() {} close() {} };

const ahead = (ms) => new Date(Date.now() + ms).toISOString();
// (c) drawing: strokes added there while words were typed here
fresh();
{
  const A = await boot(); await born(A, 's', BASE);
  await type(A, 's', '\nTyped.');
  account.before = () => other('s', () => ({ strokes: [{ points: [{ x: 0.1, y: 0.1 }, { x: 0.2, y: 0.2 }] }] }));
  await sync(A); await sync(A);
  const r = account.rows.get('s').rec;
  ok('STROKES: a line drawn there and words typed here are both on the account', times(r.text, 'Typed.') === 1 && (r.strokes ?? []).length === 1, JSON.stringify([r.text, (r.strokes ?? []).length]));
}
// (c2) the same without the race: the drawing is already on the account when she syncs
fresh();
{
  const A = await boot(); await born(A, 's2', BASE);
  await type(A, 's2', '\nTyped.');
  other('s2', () => ({ strokes: [{ points: [{ x: 0.1, y: 0.1 }, { x: 0.2, y: 0.2 }] }] }));
  await sync(A); await sync(A);
  const r = account.rows.get('s2').rec;
  ok('STROKES, pulled first: both are on the account', times(r.text, 'Typed.') === 1 && (r.strokes ?? []).length === 1, JSON.stringify([r.text, (r.strokes ?? []).length]));
}
// (d) tags, links and settings changed there
fresh();
{
  const A = await boot(); await born(A, 'g', BASE);
  await type(A, 'g', '\nTyped.');
  account.before = () => other('g', (h) => ({ tags: ['tide'], pageSettings: { ...(h.pageSettings ?? {}), font: 'lora' }, pageLinks: [{ id: 'l1', aEntryId: 'g', bEntryId: 'z', createdAt: ahead(0), updatedAt: ahead(0) }] }));
  await sync(A); await sync(A);
  const r = account.rows.get('g').rec;
  ok('TAGS, LINKS, SETTINGS changed there while words were typed here', JSON.stringify(r.tags) === '["tide"]' && (r.pageLinks ?? []).length === 1 && r.pageSettings?.font === 'lora', JSON.stringify([r.tags, (r.pageLinks ?? []).length, r.pageSettings]));
}
// (e) moved to another Project there
fresh();
{
  const A = await boot(); await born(A, 'm', BASE);
  await type(A, 'm', '\nTyped.');
  account.before = () => other('m', () => ({ projectId: 'p-other', origin: 'project' }));
  await sync(A); await sync(A);
  const r = account.rows.get('m').rec;
  ok('MOVED to a Project there while words were typed here: it stays moved', r.projectId === 'p-other' && times(r.text, 'Typed.') === 1, JSON.stringify([r.projectId, r.text]));
}

// ---- one Card's words changed on both sides (lines 9 of the ten, and Fable's "the longer stays") ---------------------
const card = (id, text, at, x = 0.1) => ({ id, kind: 'text', x, y: 0.1, w: 0.2, h: 0.1, z: 1, text, updatedAt: at });
const board = async (P, id, boxes) => { P.createJournalPage({ id, text: 'Board', origin: 'loose', source: 'page', pageType: 'board', boxes }); await sync(P); };
const keep = async (P, id, change) => { const e = P.getJournalEntry(id); P.saveJournalEntry({ ...e, boxes: e.boxes.map((x) => ({ ...x, ...change(x), updatedAt: new Date().toISOString() })) }); P.flushNow(); await sleep(AFTER_COMMIT); };
const theirs = (id, change) => other(id, (h) => ({ boxes: h.boxes.map((x) => ({ ...x, ...change(x), updatedAt: stampNow() })) }));
const boxOf = (rec, id) => (rec?.boxes ?? []).find((x) => x.id === id);
const both = async (name, id, mine, theirsChange, want) => {
  fresh();
  const A = await boot(); await board(A, id, [card('k', 'One.', new Date().toISOString())]);
  await keep(A, id, mine);
  account.before = () => theirs(id, theirsChange);
  await sync(A); await sync(A); await sync(A);
  const got = [boxOf(account.rows.get(id).rec, 'k'), boxOf(A.getJournalEntry(id), 'k')];
  ok(name, got.every(want), JSON.stringify(got.map((b) => [b?.text, b?.x])));
};
await both('ONE CARD, BOTH SIDES: each said something else: the Card keeps both, hers first', 'c1', () => ({ text: 'One. Said here.' }), () => ({ text: 'Said there.' }), (b) => b?.text === 'One. Said here.\n\nSaid there.');
await both('ONE CARD, BOTH SIDES: one side holds the other whole: the longer stays, nothing twice', 'c2', () => ({ text: 'One. Said here.' }), () => ({ text: 'One. Said here. And more there.' }), (b) => b?.text === 'One. Said here. And more there.');
await both('ONE CARD: its words changed here, the Card moved there: moved, with her words', 'c3', () => ({ text: 'One. Said here.' }), () => ({ x: 0.6 }), (b) => b?.text === 'One. Said here.' && b?.x === 0.6);

// ---- rubbing out (line 4, with Fable's "the side that rubbed out goes first") -----------------------------------------
const line = (n, more = {}) => ({ points: [{ x: n / 100, y: 0.1 }, { x: n / 100, y: 0.5 }], ...more });
const names = (strokes) => (strokes ?? []).map((t) => (t.eraser ? 'rub' : 'line') + Math.round(t.points[0].x * 100)).join();
const inked = async (name, id, mine, theirsChange, want) => {
  fresh();
  const A = await boot(); A.createJournalPage({ id, text: BASE, origin: 'loose', source: 'page', strokes: [line(1), line(2)] }); await sync(A);
  const e = A.getJournalEntry(id); A.saveJournalEntry({ ...e, strokes: mine(e.strokes) }); A.flushNow(); await sleep(AFTER_COMMIT);
  account.before = () => other(id, (h) => ({ strokes: theirsChange(h.strokes) }));
  await sync(A); await sync(A);
  const got = [names(account.rows.get(id).rec.strokes), names(A.getJournalEntry(id)?.strokes)];
  ok(name, got.every((g) => g === want), JSON.stringify(got));
};
await inked('SHE RUBBED OUT HERE, a line was drawn there: the rubbing goes first, so it cannot take the new line', 'r1', (st) => [...st, line(3, { eraser: true })], (st) => [...st, line(4)], 'line1,line2,rub3,line4');
await inked('A LINE DRAWN HERE, rubbed out there: the other side\u2019s rubbing goes first', 'r2', (st) => [...st, line(3)], (st) => [...st, line(4, { eraser: true })], 'line1,line2,rub4,line3');
await inked('TAKEN BACK THERE (a stroke removed), drawn here: it stays removed, hers is kept', 'r3', (st) => [...st, line(3)], (st) => st.slice(0, 1), 'line1,line3');

// ---- her own order (Fable, Dec 24): a line she re-colored here stays under the rubbing that crossed it, whatever the other side did ------------------
const recolored = (st) => st.map((x, i) => (i === 0 ? { ...x, color: '#aa0000' } : x));
const ordered = async (name, id, strokes, theirsChange, want) => {
  fresh();
  const A = await boot(); A.createJournalPage({ id, text: BASE, origin: 'loose', source: 'page', strokes }); await sync(A);
  const e = A.getJournalEntry(id); A.saveJournalEntry({ ...e, strokes: recolored(e.strokes) }); A.flushNow(); await sleep(AFTER_COMMIT);
  account.before = () => other(id, theirsChange);
  await sync(A); await sync(A);
  const got = [names(account.rows.get(id).rec.strokes), names(A.getJournalEntry(id)?.strokes)];
  ok(name, got.every((g) => g === want), JSON.stringify(got));
};
await ordered('ORDER: a line re-colored here, a tag set there: the lines stay in her order', 'o1', [line(1), line(2, { eraser: true }), line(3)], () => ({ tags: ['x'] }), 'line1,rub2,line3');
await ordered('ORDER: a line re-colored here, a line drawn there: hers in her order, theirs after', 'o2', [line(1), line(2, { eraser: true }), line(3)], (h) => ({ strokes: [...h.strokes, line(4)] }), 'line1,rub2,line3,line4');
await ordered('ORDER: a line re-colored here, rubbed out there: the rubbing still lies over it', 'o3', [line(1), line(2)], (h) => ({ strokes: [...h.strokes, line(4, { eraser: true })] }), 'line1,line2,rub4');

const pass = checks.every((c) => c.pass);
if (process.env.HARNESS_PARKED === '1') console.log('\nFIX-BOTH-SIDES PARKED: PASS (0 checks) — HARNESS_PARKED=1 armed; nothing parked');   // new: it falsifies no prior assertion
console.log(pass ? `\nFIX-BOTH-SIDES VERIFY: PASS (${checks.length} checks)` : `\nFIX-BOTH-SIDES VERIFY: FAIL — ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
