// STORAGE STEP 2, WHAT SPEAKS OF THE ROWS (FIX; Fable, Dec 24, 10:15 and 10:23): the unsent marks, whose device it is, how far the sync has read and that the rows have moved must survive a browser that dies,
// though the small store on the disk can be a minute old. Browserless, on the fake database of item-storage-s2.mjs. A file of its own: each window here is a whole bundle, and s2's run holds many already.
//   Run: node apps/desktop/scripts/harness/fix-storage-lag-dec24.mjs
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

// ===========================================================================================================
// THE SMALL STORE IS A MINUTE OLD (Fable, Dec 24, 10:15 and 10:23). Chrome puts it on the disk five seconds after its first change and then about once a minute; the database holds each write at once. So a
// browser that dies comes back with her rows, and with a small store from before them: what speaks of the rows must be kept with the rows. A window's disk is played by a copy of the small store taken at a moment
// and put back before the next start.
// ===========================================================================================================
{
  const snap = () => { const out = []; for (let i = 0; i < globalThis.localStorage.length; i += 1) { const k = globalThis.localStorage.key(i); out.push([k, globalThis.localStorage.getItem(k)]); } return out; };
  const restore = (disk) => { globalThis.localStorage.clear(); for (const [k, v] of disk) globalThis.localStorage.setItem(k, v); };
  const fresh = () => { resetFakeIndexedDB(); installFakeEnv(); Object.assign(globalThis.window, { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, location: { hash: '', hostname: 'x', reload() {} } }); };
  const boot = async (entries = []) => { const P = await load(['persistence', 'persistence/core', ...entries]); await P.storageReady; await sleep(30); return P; };
  const make = (P, id, text) => P.createJournalPage({ id, text, origin: 'loose', source: 'page' });
  const unsent = (P) => P.getDirtyRecords().journalEntries.map((r) => r.id).sort().join();
  const settle = async (P) => { P.flushNow(); await sleep(AFTER_COMMIT); };
  const landed = async (P, ...ids) => { P.markClean(ids.map((id) => ({ collection: 'journalEntries', id }))); await sleep(AFTER_COMMIT); };

  // two windows, the account away (first here: these two hear each other, and no window before them may)
  fresh();
  {
    const A = await boot();
    make(A, 'w-a', 'the first Page'); make(A, 'w-b', 'the second Page'); await settle(A); await landed(A, 'w-a', 'w-b');
    const B = await boot();
    A.saveJournalEntry({ ...A.getJournalEntry('w-a'), text: 'the first Page, edited in one window' }); await settle(A);
    B.saveJournalEntry({ ...B.getJournalEntry('w-b'), text: 'the second Page, edited in the other' }); await settle(B);
    const C = await boot();
    ok('TWO WINDOWS, THE ACCOUNT AWAY: each edits a Page, both close; at the next start both are marked unsent', unsent(C).split(',').filter((id) => id.startsWith('w-')).join() === 'w-a,w-b', unsent(C));
  }
  const Heard = globalThis.BroadcastChannel;
  globalThis.BroadcastChannel = class { postMessage() {} close() {} };

  // the marks
  fresh();
  {
    const one = await boot();
    make(one, 'k-old', 'as the account has it'); await settle(one); await landed(one, 'k-old');
    const disk = snap();
    one.saveJournalEntry({ ...one.getJournalEntry('k-old'), text: 'changed with no network' }); make(one, 'k-new', 'made with no network'); await settle(one);
    restore(disk);
    const two = await boot();
    ok('A MINUTE-OLD SMALL STORE: the edit and the new Page made since are both still marked unsent', unsent(two).includes('k-new') && unsent(two).includes('k-old'), unsent(two) || 'nothing marked');
  }
  fresh();
  {
    const one = await boot();
    make(one, 's-1', 'sent since'); await settle(one);
    const disk = snap();
    await landed(one, 's-1');
    restore(disk);
    const two = await boot();
    ok('A MINUTE-OLD SMALL STORE: what was sent since is not marked again', !unsent(two).includes('s-1'), unsent(two));
  }

  // whose words these are, and how far the sync has read
  fresh();
  {
    const one = await boot(['deviceWords', 'sync']);
    one.settleDevice('writer-one', 'login'); await sleep(AFTER_COMMIT);
    globalThis.__wzApiSync = () => ({ serverTime: '2026-12-01T00:00:00.000Z', pull: {} });
    await one.syncOnce(); await sleep(AFTER_COMMIT);
    const disk = snap();
    await one.claimDevice('writer-two', 'login'); one.settleDevice('writer-two', 'login'); await sleep(AFTER_COMMIT);
    globalThis.__wzApiSync = () => ({ serverTime: '2026-12-02T00:00:00.000Z', pull: {} });
    await one.syncOnce(); await sleep(AFTER_COMMIT);
    restore(disk);
    const two = await boot(['deviceWords']);
    ok('A MINUTE-OLD SMALL STORE: the device is still the second writer\u2019s, and the sync has read as far as it had', two.readOwner() === 'writer-two' && globalThis.localStorage.getItem('writer-studio-last-sync') === '2026-12-02T00:00:00.000Z',
      JSON.stringify([two.readOwner(), globalThis.localStorage.getItem('writer-studio-last-sync')]));
  }
  fresh();
  {
    const one = await boot(['sync']);
    globalThis.__wzApiSync = () => ({ serverTime: '2026-12-03T00:00:00.000Z', pull: {} });
    await one.syncOnce(); await sleep(AFTER_COMMIT);
    const row = (id) => ({ id, text: 'pulled', createdAt: '2026-12-03T00:00:00.000Z', updatedAt: '2026-12-03T00:00:00.000Z', origin: 'loose', source: 'page' });
    globalThis.__wzApiSync = () => ({ serverTime: '2026-12-04T00:00:00.000Z', pull: { journalEntries: [row('c-pulled')] } });
    failNextCommit('journalEntries');
    await one.syncOnce(); await sleep(AFTER_COMMIT * 3);
    const two = await boot();
    const cursor = globalThis.localStorage.getItem('writer-studio-last-sync');
    ok('THE CURSOR NEVER RUNS AHEAD OF ITS ROWS: rows the database refused are asked for again', cursor === '2026-12-03T00:00:00.000Z' || !!two.getJournalEntry('c-pulled'), JSON.stringify([cursor, !!two.getJournalEntry('c-pulled')]));
  }
  delete globalThis.__wzApiSync;

  // that the rows have moved: its flag is as old as the rest
  fresh();
  {
    globalThis.localStorage.setItem('writer-studio-journal-entries', JSON.stringify([{ id: 'm-1', text: 'before the move', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' }]));
    const disk = snap();
    const one = await boot();
    one.saveJournalEntry({ ...one.getJournalEntry('m-1'), text: 'an hour of work after the move' }); await settle(one);
    restore(disk);
    const two = await boot();
    ok('THE MOVE\u2019S FLAG LOST WITH THE BROWSER: the old copy never goes over the newer row', two.getJournalEntry('m-1')?.text === 'an hour of work after the move', two.getJournalEntry('m-1')?.text);
  }
  globalThis.BroadcastChannel = Heard;
  resetFakeIndexedDB();
}

const all = checks;
const pass = all.every((c) => c.pass);
if (process.env.HARNESS_PARKED === '1') console.log('\nFIX-STORAGE-LAG PARKED: PASS (0 checks) — HARNESS_PARKED=1 armed; nothing parked');   // new: it falsifies no prior assertion
console.log(pass ? `\nFIX-STORAGE-LAG VERIFY: PASS (${all.length} checks)` : `\nFIX-STORAGE-LAG VERIFY: FAIL — ${all.filter((c) => !c.pass).length}/${all.length} failed`);
process.exit(pass ? 0 : 1);
