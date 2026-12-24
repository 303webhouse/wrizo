// THE ACCOUNT TAKES A ROW ONLY IF IT STILL SAYS WHAT THE SENDER STARTED FROM (FIX; Fable, Dec 24, 3:24; MOBILE-B's line 9 of 12:17). Today the newer stamp wins, so a push made from a copy another device has since
// written over takes that device's words away. Browserless: the real client (persistence + sync) against a stand-in account that keeps the server's rule; the server's own SQL is walked on Postgres by
// fix-storage-two-devices-pg-ci.mjs.
//   Run: node apps/desktop/scripts/harness/fix-push-stamp-dec24.mjs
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

// TWO WINDOWS FIRST (these two hear each other; no window before them may)
fresh();
{
  const A = await boot(); await born(A, 'w', BASE);
  const B = await boot();
  await type(A, 'w', ' One from A.'); await sync(A);
  await type(B, 'w', ' Two from B.'); await sync(B);
  await type(A, 'w', ' Three from A.'); await sync(A); await sync(B); await sync(A);
  const texts = [textOf('w'), A.getJournalEntry('w')?.text, B.getJournalEntry('w')?.text];
  ok('TWO WINDOWS ON ONE COMPUTER: type in A, then B, then A: the account and both windows hold each sentence once', texts.every((t) => ['One from A.', 'Two from B.', 'Three from A.'].every((s) => times(t, s) === 1)), JSON.stringify(texts));
  // (line 11 across two windows: the second knows the first's send from the store, not from its own memory)
  await born(A, 'x', BASE); await sleep(30);
  await type(A, 'x', ' Sent by A, unheard.'); account.dropAnswer = true; await sync(A);
  await type(B, 'x', ' Then in B.'); await sync(B);
  await type(A, 'x', ' Then in A.'); await sync(A); await sync(B); await sync(A);
  const after = [textOf('x'), A.getJournalEntry('x')?.text, B.getJournalEntry('x')?.text];
  ok('TWO WINDOWS, the first one\u2019s answer lost: then in B, then in A: each sentence once', after.every((t) => ['Sent by A, unheard.', 'Then in B.', 'Then in A.'].every((s) => times(t, s) === 1)), JSON.stringify(after));
}
const Heard = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class { postMessage() {} close() {} };

fresh();
{
  const A = await boot(); await born(A, 'p', BASE);
  await type(A, 'p', '\nMy own line.');
  account.before = () => other('p', (h) => ({ text: h.text + '\nThe line from the other device.' }));   // between this device's pull and its push
  await sync(A); await sync(A);
  const texts = [textOf('p'), A.getJournalEntry('p')?.text];
  ok('ANOTHER DEVICE WRITES BETWEEN THE PULL AND THE PUSH: both lines are on the account and on this device', texts.every((t) => times(t, 'My own line.') === 1 && times(t, 'The line from the other device.') === 1), JSON.stringify(texts));
  ok('AND NOTHING IS LEFT UNSENT OR CALLED "COULD NOT SAVE"', A.getDirtyRecords().journalEntries.length === 0, JSON.stringify(A.getDirtyRecords().journalEntries.map((r) => r.id)));
}

fresh();
{
  const A = await boot(); await born(A, 'l', BASE);
  await type(A, 'l', ' First sentence.');
  account.dropAnswer = true;
  await sync(A);
  await type(A, 'l', ' Second sentence.');
  await sync(A); await sync(A);
  const texts = [textOf('l'), A.getJournalEntry('l')?.text];
  ok('A SEND WHOSE ANSWER IS LOST, then one more sentence in the same paragraph: she finds each once', texts.every((t) => times(t, 'First sentence.') === 1 && times(t, 'Second sentence.') === 1 && times(t, BASE) === 1), JSON.stringify(texts));
}

fresh();
{
  const A = await boot(); await born(A, 't', BASE);
  await type(A, 't', '\nTyped while she threw it away elsewhere.');
  account.before = () => other('t', () => ({ deletedAt: stampNow() }));
  await sync(A); await sync(A);
  const held = account.rows.get('t').rec;
  ok('TRASHED ON ANOTHER DEVICE while she typed: it stays in the Trash, and the Trash holds her line', !!held.deletedAt && times(held.text, 'Typed while she threw it away elsewhere.') === 1, JSON.stringify([!!held.deletedAt, held.text]));
}

fresh();
{
  const A = await boot(); await born(A, 'o', BASE);
  await type(A, 'o', '\nSent with no news in between.');
  const before = account.stale;
  await sync(A);
  ok('NOTHING ELSE WROTE: it is taken at the first send', account.stale === before && times(textOf('o'), 'Sent with no news in between.') === 1 && A.getDirtyRecords().journalEntries.length === 0, JSON.stringify([account.stale - before, textOf('o')]));
}
// A CLOCK THAT IS AHEAD ON ANOTHER DEVICE (Fable, 4:14 pm): her change here must be stamped later than the copy it started from, or the account never takes it and nothing says so
const ahead = (ms) => new Date(Date.now() + ms).toISOString();
// (a) the account's copy was written by a device whose clock is ahead of this one's by five minutes
fresh();
{
  const A = await boot(); await born(A, 'c', BASE);
  { const held = account.rows.get('c').rec; put({ ...held, text: held.text + '\nFrom the fast clock.', updatedAt: ahead(300000) }); }
  await sync(A);
  await type(A, 'c', '\nTyped here a minute later.');
  await sync(A); await sync(A);
  ok('CLOCK: her line typed on a copy stamped five minutes ahead reaches the account', times(textOf('c'), 'Typed here a minute later.') === 1, JSON.stringify([textOf('c'), A.getDirtyRecords().journalEntries.length, A.getJournalEntry('c')?.text]));
}
// (a2) the same, and the account's copy changes in between
fresh();
{
  const A = await boot(); await born(A, 'c2', BASE);
  await type(A, 'c2', '\nMine.');
  account.before = () => { const held = account.rows.get('c2').rec; put({ ...held, text: held.text + '\nFrom the fast clock.', updatedAt: ahead(300000) }); };
  await sync(A); await sync(A);
  await type(A, 'c2', '\nMine again.'); await sync(A); await sync(A);
  const t = textOf('c2');
  ok('CLOCK, met at the push: all three lines, once', ['Mine.', 'From the fast clock.', 'Mine again.'].every((x) => times(t, x) === 1), JSON.stringify([t, A.getDirtyRecords().journalEntries.length]));
}
globalThis.BroadcastChannel = Heard;

const pass = checks.every((c) => c.pass);
if (process.env.HARNESS_PARKED === '1') console.log('\nFIX-PUSH-STAMP PARKED: PASS (0 checks) — HARNESS_PARKED=1 armed; nothing parked');   // new: it falsifies no prior assertion
console.log(pass ? `\nFIX-PUSH-STAMP VERIFY: PASS (${checks.length} checks)` : `\nFIX-PUSH-STAMP VERIFY: FAIL — ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
