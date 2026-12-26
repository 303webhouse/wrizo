// STORAGE-FULL STEP 2 — THE DEVICE STORE MOVES TO INDEXEDDB (TOOLS built it; FIX ports it onto store/persistence/*, Fable's go of Dec 24). Browserless: the whole engine (idbStore.ts,
// writeAheadJournal.ts, storageMigration.ts, persistence.ts's reworked hydrate/flush/boot) runs bundled in Node
// against a FAKE localStorage/window/IndexedDB, so this proves the real wiring, not a description of it.
//   Run: node apps/desktop/scripts/harness/item-storage-s2.mjs
//
// FIVE THINGS, IN THE ORDER FABLE'S RULING MAKES THEM TRUE:
//   1. flushNow() KEEPS ITS SYNCHRONOUS CONTRACT — the write-ahead journal lands before flush() returns, even
//      though the real IndexedDB commit is still in flight. This is the central claim the 35 production call sites
//      and every durableSeam test seam depend on; proven by reading the journal SYNCHRONOUSLY, same tick, no await.
//   2. ONE ROW PER RECORD — a write costs what changed, never a whole-collection re-serialize.
//   3. THE RACE GUARD — a commit that completes AFTER a newer edit was already queued behind it must not clear the
//      newer edit's own pending/journal entry (would silently regress a page to an older version).
//   4. BOOT REPLAY — a "crash" (a transaction that never committed) is recovered whole from the journal on the next
//      boot, and the journal then clears once replayed.
//   5. MIGRATION, ONCE, VERIFIED — and the signed-in/signed-out asymmetry in when legacy localStorage is cleared.
// Ported: mutations name today's files; the legacy copy is cleared on Fable's rulings (signed in: at once only with nothing unsent, else after a second verified
// boot; signed out: only after the second).
// Every mutation is applied to the SOURCE TEXT before bundling and asserted to have landed before its check is
// trusted.
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { installFakeIndexedDB, resetFakeIndexedDB, failNextCommit, pauseAllCommits, releasePaused, releaseNext, dropPaused, COMMIT_DELAY_MS } from './fakeIndexedDB.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const desktop = join(here, '..', '..');
const SRC = join(desktop, 'src');
const { build } = createRequire(createRequire(join(desktop, 'package.json')).resolve('vite'))('esbuild');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 300)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// idbCommit's own first `await` (opening the database) resolves over a few MICROTASK ticks (fakeIndexedDB.mjs's
// `queueMicrotask`), not synchronously — so a transaction is not actually "queued, paused" the instant a seam call
// RETURNS; it is queued a few microtasks later. `sleep(0)` (a macrotask) is guaranteed to run only after every
// currently-queued microtask has drained, which is the precise barrier a test needs before calling `releaseNext()`
// — calling it too early is a silent no-op (nothing queued yet to release), which would make a race test pass
// vacuously regardless of whether the guard it is meant to prove actually works.
const drainMicrotasks = () => sleep(0);
const AFTER_COMMIT = COMMIT_DELAY_MS + 15; // enough real time for a fake transaction's setTimeout(COMMIT_DELAY_MS) to fire

// Harness files (this one included) are CRLF; every mutation anchor below is written against LF.
const LF = String.fromCharCode(10);
const CRLF = String.fromCharCode(13) + LF;
const deCRLF = (t) => t.split(CRLF).join(LF);
const src = (rel) => deCRLF(readFileSync(join(SRC, rel), 'utf8'));

const FAKE_API = `
  export class SyncHttpError extends Error { constructor(status, message) { super(message || 'http'); this.status = status; } }
  export async function apiSync() { return { serverTime: new Date().toISOString(), pull: {} }; }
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

// ===========================================================================================================
// 0 · THE EMPTYING AFTER SIGN OUT (Fable, 8:32 and Dec 24): a window closed at once, and an emptying that fails.
// FIRST in this file on purpose: a window of any other section, still alive in this process, would see the note and take it down (emptying a database of its own) in its stead.
// ===========================================================================================================
{
  const Heard = globalThis.BroadcastChannel;
  globalThis.BroadcastChannel = class { postMessage() {} close() {} };
  const fresh = () => { resetFakeIndexedDB(); installFakeEnv(); Object.assign(globalThis.window, { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, location: { hash: '', hostname: 'x', reload() {} } }); };
  const boot = async () => { const P = await load(['persistence', 'persistence/core']); const settled = await Promise.race([P.storageReady.then(() => 'ready', () => 'refused'), sleep(3000).then(() => 'still waiting')]); return { P, settled }; };

  // C - a window closed right after Sign Out: the next start finishes the emptying before anything is read
  fresh();
  const c1 = (await boot()).P; await sleep(30);
  c1.createJournalPage({ id: 'secret', text: 'the first account\u2019s words', origin: 'loose', source: 'page' }); c1.flushNow(); await sleep(AFTER_COMMIT);
  pauseAllCommits(true);
  c1.resetLocalData('u1');
  await drainMicrotasks();
  dropPaused();   // the window is gone: its emptying never lands
  const held = globalThis.localStorage.getItem('writer-studio-idb-emptying');
  pauseAllCommits(false);
  const c2 = await boot(); await sleep(30);
  ok('A WINDOW CLOSED RIGHT AFTER SIGN OUT: nothing of the one who left at the next start', c2.settled === 'ready' && !c2.P.getJournalEntry('secret') && globalThis.localStorage.getItem('writer-studio-idb-emptying') === null, JSON.stringify([held, c2.settled, c2.P.getJournalEntry('secret')?.text ?? 'gone']));

  for (const [what, again] of [['the second try works', false], ['the second try fails too', true]]) {
    fresh();
    const theirId = 'theirs' + Number(again), dayId = 'day' + Number(again);
    const g1 = (await boot()).P; await sleep(30);
    g1.createJournalPage({ id: theirId, text: 'the account that left', origin: 'loose', source: 'page' }); g1.flushNow(); await sleep(AFTER_COMMIT);
    failNextCommit('journalEntries');
    g1.resetLocalData('u1'); await sleep(40);
    const stood = globalThis.localStorage.getItem('writer-studio-idb-emptying');
    if (again) failNextCommit('journalEntries');
    g1.createJournalPage({ id: dayId, text: 'the next account\u2019s day', origin: 'loose', source: 'page' }); g1.flushNow(); await sleep(AFTER_COMMIT);
    const g2 = (await boot()).P; await sleep(30);
    const day = g2.getJournalEntry(dayId)?.text, theirs = g2.getJournalEntry(theirId)?.text;
    ok(`THE EMPTYING AFTER SIGN OUT FAILS, ${what}: at the next start the next account's day is there, and nothing of the one who left`,
      stood === '1' && day === 'the next account\u2019s day' && theirs === undefined && globalThis.localStorage.getItem('writer-studio-idb-emptying') === null,
      JSON.stringify([stood, day ?? 'lost', theirs ?? 'gone']));
  }
  globalThis.BroadcastChannel = Heard;
  resetFakeIndexedDB();
}

// ===========================================================================================================
// 1 · idbStore.ts ALONE
// ===========================================================================================================
{
  resetFakeIndexedDB();
  installFakeEnv();
  const I = await load(['idbStore']);
  ok('AVAILABLE: the fake registers as available (the feature-detect itself is exercised, not assumed)', I.indexedDbAvailable() === true, '');
  await I.idbCommit(['a'], 'a', [{ id: '1', v: 1 }, { id: '2', v: 2 }]);
  const rows = await I.idbGetAll(['a'], 'a');
  ok('ROUND TRIP: a committed put is read back by getAll', JSON.stringify(rows.sort((a, b) => a.id.localeCompare(b.id))) === JSON.stringify([{ id: '1', v: 1 }, { id: '2', v: 2 }]), JSON.stringify(rows));
  await I.idbCommit(['a'], 'a', [{ id: '3', v: 3 }], ['1']);
  const rows2 = await I.idbGetAll(['a'], 'a');
  ok('ONE TRANSACTION, PUT AND DELETE TOGETHER: both land (or neither would)', JSON.stringify(rows2.map((r) => r.id).sort()) === JSON.stringify(['2', '3']), JSON.stringify(rows2));
  await I.idbClear(['a'], 'a');
  ok('CLEAR: empties the store', (await I.idbGetAll(['a'], 'a')).length === 0, '');

  delete globalThis.indexedDB;
  ok('UNAVAILABLE: a device with no indexedDB global reads as unavailable (the legacy fallback\'s own trigger)', I.indexedDbAvailable() === false, '');
}

// ===========================================================================================================
// 2 · writeAheadJournal.ts ALONE
// ===========================================================================================================
{
  installFakeEnv();
  const J = await load(['writeAheadJournal']);
  ok('EMPTY: a fresh journal is empty', J.journalSize() === 0, '');
  J.journalPut('journalEntries', { id: 'a', text: 'x', updatedAt: '1' });
  ok('PUT: one entry, one size', J.journalSize() === 1, '');
  ok('PEEK: reads the entry back by collection+id', JSON.stringify(J.journalPeek('journalEntries', 'a')) === JSON.stringify({ record: { id: 'a', text: 'x', updatedAt: '1' } }), '');
  J.journalPut('journalEntries', { id: 'w', updatedAt: '1' }, 'mine'); J.journalClearId('journalEntries', 'w', 'other');
  ok('TOKEN: a commit clears only the entry it wrote itself (a newer write of the same record stays)', J.journalPeek('journalEntries', 'w') !== undefined, ''); J.journalClearId('journalEntries', 'w', 'mine');
  J.journalDelete('journalEntries', 'b');
  ok('TOMBSTONE: a delete entry is shaped { deleted: true }, distinct from a record entry', JSON.stringify(J.journalPeek('journalEntries', 'b')) === JSON.stringify({ deleted: true }), '');
  J.journalClearId('journalEntries', 'a');
  ok('CLEAR ONE: removes just that id — the tombstone for "b" is untouched', J.journalPeek('journalEntries', 'a') === undefined && J.journalPeek('journalEntries', 'b') !== undefined, '');
  J.journalPut('projects', { id: 'p1', updatedAt: '1' });
  const all = J.journalReadAll();
  ok('READ ALL: every collection\'s bucket, for boot replay', JSON.stringify(Object.keys(all).sort()) === JSON.stringify(['journalEntries', 'projects']), JSON.stringify(all));
  J.journalClearAll();
  ok('CLEAR ALL: empties every collection', J.journalSize() === 0, '');

  // a record the small store cannot take: no stale entry stays to be replayed over the newer copy, and the writer is not told the device is full (the commit speaks for itself)
  J.journalPut('journalEntries', { id: 'big', text: 'old', updatedAt: '1' });
  const real = globalThis.localStorage.setItem;
  globalThis.localStorage.setItem = (k, v) => { if (k.startsWith('wrizo-waj:') && String(v).length > 200) throw new Error('quota'); real(k, v); };
  const H = await load(['writeAheadJournal', 'storageHealth']);
  H.journalPut('journalEntries', { id: 'big', text: 'old', updatedAt: '1' });
  const took = H.journalPut('journalEntries', { id: 'big', text: 'x'.repeat(400), updatedAt: '2' });
  globalThis.localStorage.setItem = real;
  ok('TOO LARGE FOR THE SMALL STORE: refused, no older entry left to replay, and no false "full"', took === false && H.journalPeek('journalEntries', 'big') === undefined && H.getStorageFailedCollections().length === 0, JSON.stringify([took, H.getStorageFailedCollections()]));
}

// ===========================================================================================================
// 3 · storageMigration.ts ALONE
// ===========================================================================================================
{
  resetFakeIndexedDB();
  installFakeEnv();
  const M = await load(['idbStore', 'storageMigration']);
  const PLAN = (signedIn, unsent = false) => ({ storeNames: ['journalEntries'], legacyKeys: { journalEntries: 'legacy-key' }, signedIn, unsent });
  ok('MIGRATION STATE: starts not-started', M.getMigrationState() === 'not-started', '');

  globalThis.localStorage.setItem('legacy-key', JSON.stringify([{ id: 'a', updatedAt: '1' }, { id: 'b', updatedAt: '1' }]));
  const r1 = await M.migrateLegacyStorageOnce(PLAN(false)); // signed OUT
  ok('SIGNED OUT, first pass: migrates and VERIFIES, but does not clear yet', r1.state === 'migrated-pending-clear' && r1.migratedCollections.includes('journalEntries') && r1.clearedKeys.length === 0, JSON.stringify(r1));
  ok('SIGNED OUT: the legacy key is STILL THERE after the first verified pass', globalThis.localStorage.getItem('legacy-key') !== null, '');
  const landed = await M.idbGetAll(['journalEntries'], 'journalEntries');
  ok('SIGNED OUT: the records genuinely landed in IndexedDB on the first pass (not merely a state flag flipped)', landed.some((r) => r.id === 'a') && landed.some((r) => r.id === 'b'), JSON.stringify(landed));

  const r2 = await M.migrateLegacyStorageOnce(PLAN(false)); // a LATER, independent boot — re-verifies
  ok('SIGNED OUT, second verified pass: NOW clears the legacy copy and reaches "done"', r2.state === 'done' && r2.clearedKeys.includes('legacy-key'), JSON.stringify(r2));
  ok('SIGNED OUT: legacy key is gone only after the SECOND verified boot', globalThis.localStorage.getItem('legacy-key') === null, '');
  const r3 = await M.migrateLegacyStorageOnce(PLAN(false));
  ok('DONE: a further call is a true no-op', JSON.stringify(r3) === JSON.stringify({ state: 'done', migratedCollections: [], clearedKeys: [] }), JSON.stringify(r3));

  // Signed IN: clears on the SAME boot as a verified migration.
  resetFakeIndexedDB();
  installFakeEnv();
  const M2 = await load(['idbStore', 'storageMigration']);
  globalThis.localStorage.setItem('legacy-key', JSON.stringify([{ id: 'c', updatedAt: '1' }]));
  const r4 = await M2.migrateLegacyStorageOnce(PLAN(true));
  ok('SIGNED IN: the server copy is the floor — clears on the SAME boot as a verified migration', r4.state === 'done' && r4.clearedKeys.includes('legacy-key') && globalThis.localStorage.getItem('legacy-key') === null, JSON.stringify(r4));

  // Between the two boots: what something wrote to the old key after the move joins the store; a draft she deleted since stays deleted; then the old copy goes.
  resetFakeIndexedDB();
  installFakeEnv();
  const M5 = await load(['idbStore', 'storageMigration']);
  const P5 = { storeNames: ['journalEntries', 'drafts'], legacyKeys: { journalEntries: 'old-entries', drafts: 'old-drafts' }, signedIn: false };
  globalThis.localStorage.setItem('old-entries', JSON.stringify([{ id: 'a', updatedAt: '2000-01-01T00:00:00.000Z' }]));
  globalThis.localStorage.setItem('old-drafts', JSON.stringify([{ id: 'gone', updatedAt: '2000-01-01T00:00:00.000Z' }]));
  await M5.migrateLegacyStorageOnce(P5);
  await M5.idbCommit(['journalEntries', 'drafts'], 'drafts', [], ['gone']);
  globalThis.localStorage.setItem('old-entries', JSON.stringify([{ id: 'a', updatedAt: '2000-01-01T00:00:00.000Z' }, { id: 'raw', updatedAt: '2999-01-01T00:00:00.000Z' }]));
  const p2 = await M5.migrateLegacyStorageOnce(P5);
  const ents = (await M5.idbGetAll(['journalEntries', 'drafts'], 'journalEntries')).map((r) => r.id).sort();
  const drafts = await M5.idbGetAll(['journalEntries', 'drafts'], 'drafts');
  ok('BETWEEN THE BOOTS: a row written to the old key after the move joins the store, a deleted draft does not come back, and the old copy goes', p2.state === 'done' && ents.join() === 'a,raw' && drafts.length === 0 && globalThis.localStorage.getItem('old-entries') === null, JSON.stringify([p2, ents, drafts]));

  // Signed in with edits the account has not taken: the legacy copy stays until a second verified boot (Fable's Q2).
  resetFakeIndexedDB();
  installFakeEnv();
  const M4 = await load(['idbStore', 'storageMigration']);
  globalThis.localStorage.setItem('legacy-key', JSON.stringify([{ id: 'u', updatedAt: '1' }]));
  const u1 = await M4.migrateLegacyStorageOnce(PLAN(true, true));
  const kept = globalThis.localStorage.getItem('legacy-key') !== null;
  const u2 = await M4.migrateLegacyStorageOnce(PLAN(true, true));
  ok('SIGNED IN WITH UNSENT EDITS: the legacy copy stays through the first boot and goes after the second verified one', u1.state === 'migrated-pending-clear' && kept && u2.state === 'done' && globalThis.localStorage.getItem('legacy-key') === null, JSON.stringify([u1, u2]));

  // A VERIFICATION FAILURE must not clear the legacy copy, signed in or not.
  resetFakeIndexedDB();
  installFakeEnv();
  // A broken idbCommit that silently drops every record it is given — simulating "the write resolved but did not land."
  const M3b = await load(['idbStore', 'storageMigration'], {
    'store/idbStore.ts': swap(
      'export async function idbCommit<T extends { id: string }>(\n  storeNames: readonly string[],\n  name: string,\n  puts: readonly T[],\n  deletes: readonly string[] = [],\n  resolveRow?: (held: T | undefined, mine: T) => T,\n  marked?: ReadonlySet<string>,\n): Promise<void> {\n  if (puts.length === 0 && deletes.length === 0) return;',
      'export async function idbCommit<T extends { id: string }>(\n  storeNames: readonly string[],\n  name: string,\n  puts: readonly T[],\n  deletes: readonly string[] = [],\n  resolveRow?: (held: T | undefined, mine: T) => T,\n  marked?: ReadonlySet<string>,\n): Promise<void> {\n  return;',
    ),
  });
  globalThis.localStorage.setItem('legacy-key', JSON.stringify([{ id: 'd', updatedAt: '1' }]));
  const r5 = await M3b.migrateLegacyStorageOnce(PLAN(true));
  ok('VERIFY FAILS: a migration whose write never actually landed does NOT clear the legacy copy, even signed in', r5.state === 'not-started' && r5.clearedKeys.length === 0 && globalThis.localStorage.getItem('legacy-key') !== null, JSON.stringify(r5));
}

// ===========================================================================================================
// 4 · persistence.ts, INTEGRATED — flushNow()'s synchronous contract, one-row-per-record, the race guard
// ===========================================================================================================
{
  resetFakeIndexedDB();
  installFakeEnv();
  const P = await load(['persistence', 'persistence/core', 'idbStore', 'writeAheadJournal', 'storageHealth', 'storageMigration', 'currentUser']);
  await P.storageReady;
  const W = globalThis.window;

  // --- 1. flushNow()'s synchronous contract -----------------------------------------------------------------
  const before = Date.now();
  W.wrizoCreateJournalPage(PAGE('sync1'));
  const elapsedSync = Date.now() - before;
  const journalRightAway = wajRaw();
  ok('SYNCHRONOUS CONTRACT: wrizoCreateJournalPage (a durableSeam call) returns having ALREADY written the journal — no await needed, matching every one of the 35 production call sites', journalRightAway !== null && JSON.parse(journalRightAway).journalEntries?.sync1 !== undefined, journalRightAway);
  ok('SYNCHRONOUS CONTRACT: this took native-call time, not "waited for a network-speed promise" (a sanity bound, not a precise timing claim)', elapsedSync < 50, `${elapsedSync}ms`);
  // IndexedDB is NOT the source of truth yet at this instant — the journal is what made the call durable.
  const idbRightAway = await P.idbGetAll(['journalEntries'], 'journalEntries');
  ok('AT THIS INSTANT: IndexedDB does not have it yet (it is still in flight) — the journal is what is actually durable right now', idbRightAway.length === 0, JSON.stringify(idbRightAway));

  await sleep(AFTER_COMMIT);
  const idbAfter = await P.idbGetAll(['journalEntries'], 'journalEntries');
  ok('ONCE THE COMMIT LANDS: IndexedDB has the record and the journal entry for it is cleared', idbAfter.some((r) => r.id === 'sync1') && JSON.parse(wajRaw() || '{}').journalEntries?.sync1 === undefined, JSON.stringify({ idbAfter, journal: wajRaw() }));

  // --- 2. one row per record: a SECOND collection's write does not touch the first's stored row -------------
  W.wrizoCreateProject('another project');
  await sleep(AFTER_COMMIT);
  const je = await P.idbGetAll(['journalEntries'], 'journalEntries');
  ok('ONE ROW PER RECORD: writing to projects does not re-touch journalEntries\' own store at all (still exactly the one row)', je.length === 1 && je[0].id === 'sync1', JSON.stringify(je));

  // --- 3. the hard delete: a tombstone reaches IndexedDB as an actual removal ---------------------------------
  W.wrizoCreateProject('for a draft');
  const pid = (await P.idbGetAll(['projects'], 'projects')).find((p) => p.title === 'for a draft')?.id;
  // saveDraft/clearDraft are not window seams (not durableSeam-wrapped) — PageEditor.tsx's own toggleStar pattern is
  // "call the plain store function, then flushNow()", so this does the same rather than waiting out the 300ms debounce.
  P.saveDraft('d1', 'draft text');
  P.flushNow();
  await sleep(AFTER_COMMIT);
  const draftsBefore = await P.idbGetAll(['drafts'], 'drafts');
  ok('DRAFT SAVED: lands as a normal per-record row first', draftsBefore.some((d) => d.id === 'd1'), JSON.stringify(draftsBefore));
  P.clearDraft('d1');
  P.flushNow();
  await sleep(AFTER_COMMIT);
  const draftsAfter = await P.idbGetAll(['drafts'], 'drafts');
  ok('TOMBSTONE: clearDraft() actually REMOVES the row from IndexedDB (not merely stops writing it)', !draftsAfter.some((d) => d.id === 'd1'), JSON.stringify(draftsAfter));
  void pid;

  // --- 4. the race guard: a STALE completion must not touch a NEWER edit's own bookkeeping --------------------
  // The danger is not "which value ends up in IndexedDB" (two commits that both eventually land always leave the
  // LATER one, guard or no guard — puts are inherently last-write-wins). The real danger is a STALE completion
  // (commit A, for the OLD value) firing its cleanup UNCONDITIONALLY and erasing commit B's (the newer edit's) own
  // still-pending journal entry before B has had any chance to land — which would silently lose B forever if the
  // page then crashed before B's commit completed. So: release A alone, inspect what it did to B's bookkeeping,
  // THEN simulate a crash (a reboot that never lets B's own commit land) and check what survives.
  // NOTE — this is the LAST thing this block does: it loads a fresh module instance (`Preboot`) below, which
  // re-attaches ITS OWN seams onto the shared fake `window` — any `W.wrizoX` call after this point in this block
  // would silently hit Preboot's state, not P's, which is exactly why every test that needs P's own window seams
  // runs BEFORE this one.
  const journalRaceEntry = () => JSON.parse(wajRaw() || '{}').journalEntries?.race;
  pauseAllCommits(true);
  W.wrizoCreateJournalPage(PAGE('race', 'first version'));   // commit A: queued, paused, journal holds v1
  W.wrizoPatchEntry('race', { text: 'second version' });      // commit B: queued, paused, journal OVERWRITTEN with v2
  ok('RACE SETUP: the journal holds the NEWER value before either commit has settled', journalRaceEntry()?.record?.text === 'second version', JSON.stringify(journalRaceEntry()));
  await drainMicrotasks(); // let BOTH idbCommit calls actually reach "queued, paused" before releasing either
  releaseNext(); // settle ONLY commit A (the stale one) — B stays paused, exactly as "A completes first" looks
  await sleep(AFTER_COMMIT);
  ok('RACE GUARD: commit A\'s OWN (stale) completion does NOT erase commit B\'s still-pending journal entry', journalRaceEntry()?.record?.text === 'second version', JSON.stringify(journalRaceEntry()));
  // The "crash": B's commit never lands (never released) — a fresh module instance's own read must recover v2
  // from the journal, not regress to v1 (which DID commit, via A) or lose the edit outright.
  const Preboot = await load(['persistence', 'persistence/core', 'idbStore', 'writeAheadJournal', 'storageHealth', 'storageMigration', 'currentUser']);
  await Preboot.storageReady;
  ok('RACE GUARD, CRASH BEFORE B LANDS: a reboot recovers the NEWER value from the journal, never the stale committed one', Preboot.getJournalEntry('race')?.text === 'second version', JSON.stringify(Preboot.getJournalEntry('race')));
  pauseAllCommits(false);
  await sleep(AFTER_COMMIT);
}

// ===========================================================================================================
// 5 · BOOT REPLAY — a transaction that never committed (the crash this whole design exists for) is recovered
// ===========================================================================================================
{
  resetFakeIndexedDB();
  installFakeEnv();
  const P1 = await load(['persistence', 'persistence/core', 'idbStore', 'writeAheadJournal', 'storageHealth', 'storageMigration', 'currentUser']);
  await P1.storageReady;
  pauseAllCommits(true); // every commit from here on queues and never fires until released — simulating a crash
  P1.saveDraft('lost', 'never committed to IndexedDB before the crash');
  globalThis.window.wrizoFlushNow(); // saveDraft() alone is debounced (300ms); force it NOW, the same way every real `visibilitychange: hidden` handler does
  const journalHasIt = JSON.parse(wajRaw() || '{}').drafts?.lost;
  ok('BEFORE THE "CRASH": the journal already holds the record — this is the one thing that makes recovery possible', journalHasIt?.record?.text === 'never committed to IndexedDB before the crash', JSON.stringify(journalHasIt));
  // The "crash": a FRESH module instance (a reboot) — never released the paused commit, so IndexedDB's own backing
  // store genuinely never received the row (fakeIndexedDB.mjs's own atomicity — see its header).
  const P2 = await load(['persistence', 'persistence/core', 'idbStore', 'writeAheadJournal', 'storageHealth', 'storageMigration', 'currentUser']);
  await P2.storageReady;
  ok('AFTER REBOOT, REPLAYED: the record is back in the live cache, read the normal synchronous way', P2.getDraft('lost')?.text === 'never committed to IndexedDB before the crash', JSON.stringify(P2.getDraft('lost')));
  // PORTED: the entry is cleared when its re-commit lands, not before (a crash between would lose the edit). TOOLS' line asked it at storageReady:
  //> ok('AFTER REBOOT: the OLD journal was cleared once replayed (it does not grow forever across reboots)', Object.keys(JSON.parse(wajRaw() || '{}')).length === 0 || !JSON.parse(wajRaw() || '{}').drafts?.lost, wajRaw());
  pauseAllCommits(false);
  await sleep(AFTER_COMMIT);
  ok('AFTER REBOOT: once the replayed record is committed again, the journal is empty (it does not grow across reboots)', !waj().drafts?.lost, JSON.stringify(waj()));
  const landedNow = await P2.idbGetAll(['drafts'], 'drafts');
  ok('AND THE REPLAYED RECORD RE-QUEUED ITSELF FOR A FRESH COMMIT (the normal flush cycle, not a special replay-only write path)', landedNow.some((d) => d.id === 'lost'), JSON.stringify(landedNow));
}

// ===========================================================================================================
// 6 · THE LEGACY FALLBACK — a device with no IndexedDB at all is untouched by any of the above
// ===========================================================================================================
{
  resetFakeIndexedDB();
  installFakeEnv({ withIdb: false });
  const P = await load(['persistence', 'persistence/core', 'idbStore', 'writeAheadJournal', 'storageHealth', 'storageMigration', 'currentUser']);
  await P.storageReady;
  const W = globalThis.window;
  W.wrizoCreateJournalPage(PAGE('legacy1'));
  ok('LEGACY: a whole-collection blob lands in localStorage, synchronously, exactly as step 1 built it', (() => { const raw = globalThis.localStorage.getItem('writer-studio-journal-entries'); return !!raw && JSON.parse(raw).some((r) => r.id === 'legacy1'); })(), '');
  ok('LEGACY: the write-ahead journal is NEVER TOUCHED on this path (nothing to recover — the blob write is itself synchronous and complete)', wajRaw() === null, '');
}

// ===========================================================================================================
// 7 · FALSIFICATION
// ===========================================================================================================
{
  // M1 — the sequence-number race guard removed: a STALE completion would erase a NEWER edit's own journal entry
  // before that newer edit's commit has landed, invisible until the exact moment a crash follows it — precisely
  // the scenario section 4's own (unmutated) race-guard check is built to catch. This is also the mutation that
  // PROVED the guard needed to exist at all: an earlier version compared `updatedAt` timestamps instead of a
  // monotonic sequence, and two edits landing in the same millisecond (measured, not hypothesized — this harness's
  // own fuller run hit it) made that comparison a false match.
  await (async () => {
    const persSrc = src('store/persistence/core.ts');
    const anchor = "journalClearId(name, r.id, token); confirmed[name].add(r.id);";
    if (!persSrc.includes(anchor)) { ok('FALSIFICATION M1: the mutation LANDED', false, 'anchor text not found'); return; }
    const mutate = swap(anchor, 'journalClearId(name, r.id); confirmed[name].add(r.id);');
    resetFakeIndexedDB(); installFakeEnv();
    const P = await load(['persistence', 'persistence/core', 'idbStore', 'writeAheadJournal', 'storageHealth', 'storageMigration', 'currentUser'], { 'store/persistence/core.ts': mutate });
    await P.storageReady;
    pauseAllCommits(true);
    globalThis.window.wrizoCreateJournalPage(PAGE('m1', 'v1'));
    globalThis.window.wrizoPatchEntry('m1', { text: 'v2' }); // commit B queued behind A; journal now holds v2
    await drainMicrotasks();
    releaseNext(); // settle ONLY the stale commit A
    await sleep(AFTER_COMMIT);
    const Preboot = await load(['persistence', 'persistence/core', 'idbStore', 'writeAheadJournal', 'storageHealth', 'storageMigration', 'currentUser'], { 'store/persistence/core.ts': mutate });
    await Preboot.storageReady; // B's commit was NEVER released — this is the crash
    ok('FALSIFICATION M1 the race guard removed — must go RED (a stale completion erases the newer edit\'s journal entry; a crash before B lands loses it for good)', Preboot.getJournalEntry('m1')?.text !== 'v2', JSON.stringify(Preboot.getJournalEntry('m1')));
    pauseAllCommits(false); releasePaused();
  })();

  // M2 — flush() stops writing the journal before the async commit: must go red (the sync contract breaks).
  await (async () => {
    const persSrc = src('store/persistence/core.ts');
    // PARKED (Fable, Dec 24: the line also notes a row the small store would not hold, store/saveHerWords.ts). Was, verbatim:
    //   const anchor = 'for (const [r, json] of puts) { journalPut(name, r, token); known.set(r.id, json); }';
    // PARKED (FIX, Dec 26: a saved copy's row is told by its time and length, so what the window knows of a row is its `form`, not its serialisation). Was, verbatim:
    //> const anchor = 'for (const [r, json] of puts) { if (journalPut(name, r, token)) onlyInMemory.delete(`${name}:${r.id}`); else onlyInMemory.add(`${name}:${r.id}`); known.set(r.id, json); }';
    const anchor = 'for (const [r, , form] of puts) { if (journalPut(name, r, token)) onlyInMemory.delete(`${name}:${r.id}`); else onlyInMemory.add(`${name}:${r.id}`); known.set(r.id, form); }';
    if (!persSrc.includes(anchor)) { ok('FALSIFICATION M2: the mutation LANDED', false, 'anchor text not found'); return; }
    resetFakeIndexedDB(); installFakeEnv();
    const P = await load(['persistence', 'persistence/core', 'idbStore', 'writeAheadJournal', 'storageHealth', 'storageMigration', 'currentUser'], {
    //>  (the swap as it stood, verbatim) 'store/persistence/core.ts': swap(anchor, 'for (const [r, json] of puts) { known.set(r.id, json); }'),
      'store/persistence/core.ts': swap(anchor, 'for (const [r, , form] of puts) { known.set(r.id, form); }'),
    });
    await P.storageReady;
    globalThis.window.wrizoCreateJournalPage(PAGE('m2'));
    const journalNow = wajRaw();
    ok('FALSIFICATION M2 the synchronous journal write removed from flush() — must go RED (flushNow() would no longer be durable before the real commit lands)', !journalNow || JSON.parse(journalNow).journalEntries?.m2 === undefined, journalNow);
  })();

  // M3 — the hard-delete tombstone path removed: clearDraft() would leave the row in IndexedDB.
  await (async () => {
    const persSrc = src('store/persistence/core.ts');
    const anchor = 'const dels = [...known.keys()].filter((id) => !live.has(id));';
    if (!persSrc.includes(anchor)) { ok('FALSIFICATION M3: the mutation LANDED', false, 'anchor text not found'); return; }
    resetFakeIndexedDB(); installFakeEnv();
    const P = await load(['persistence', 'persistence/core', 'idbStore', 'writeAheadJournal', 'storageHealth', 'storageMigration', 'currentUser'], {
      'store/persistence/core.ts': swap(anchor, 'const dels: string[] = [];'),
    });
    await P.storageReady;
    P.saveDraft('m3', 'x');
    globalThis.window.wrizoFlushNow();
    await sleep(AFTER_COMMIT);
    P.clearDraft('m3');
    globalThis.window.wrizoFlushNow();
    await sleep(AFTER_COMMIT);
    const row = (await P.idbGetAll(['drafts'], 'drafts')).find((d) => d.id === 'm3');
    ok('FALSIFICATION M3 the tombstone bookkeeping removed — must go RED (the deleted draft stays in IndexedDB forever)', !!row, JSON.stringify(row));
  })();

  // M4 — migration's signed-in/out asymmetry collapsed to always-clear-immediately.
  await (async () => {
    const migSrc = src('store/storageMigration.ts');
    const anchor = 'const atOnce = plan.signedIn && !plan.unsent;';
    if (!migSrc.includes(anchor)) { ok('FALSIFICATION M4: the mutation LANDED', false, 'anchor text not found'); return; }
    resetFakeIndexedDB(); installFakeEnv();
    const M = await load(['idbStore', 'storageMigration'], { 'store/storageMigration.ts': swap(anchor, 'const atOnce = true;') });
    globalThis.localStorage.setItem('legacy-key', JSON.stringify([{ id: 'x', updatedAt: '1' }]));
    const r = await M.migrateLegacyStorageOnce({ storeNames: ['journalEntries'], legacyKeys: { journalEntries: 'legacy-key' }, signedIn: false });
    ok('FALSIFICATION M4 the signed-out asymmetry removed — must go RED (a signed-out writer\'s only other copy is cleared after ONE pass, with no server floor under it)', r.clearedKeys.includes('legacy-key'), JSON.stringify(r));
  })();

  // M5 — migration verification weakened to "did it throw" instead of counting ids back out.
  await (async () => {
    const migSrc = src('store/storageMigration.ts');
    const anchor = "if (!(await landed(plan, collection, records))) return { state, migratedCollections, clearedKeys: [] };";
    if (!migSrc.includes(anchor)) { ok('FALSIFICATION M5: the mutation LANDED', false, 'anchor text not found'); return; }
    resetFakeIndexedDB(); installFakeEnv();
    const M = await load(['idbStore', 'storageMigration'], { 'store/storageMigration.ts': swap(anchor, '') });
    globalThis.localStorage.setItem('legacy-key', JSON.stringify([{ id: 'y', updatedAt: '1' }]));
    const brokenIdb = await load(['idbStore'], { 'store/idbStore.ts': swap('export async function idbCommit<T extends { id: string }>(\n  storeNames: readonly string[],\n  name: string,\n  puts: readonly T[],\n  deletes: readonly string[] = [],\n  resolveRow?: (held: T | undefined, mine: T) => T,\n  marked?: ReadonlySet<string>,\n): Promise<void> {\n  if (puts.length === 0 && deletes.length === 0) return;', 'export async function idbCommit<T extends { id: string }>(\n  storeNames: readonly string[],\n  name: string,\n  puts: readonly T[],\n  deletes: readonly string[] = [],\n  resolveRow?: (held: T | undefined, mine: T) => T,\n  marked?: ReadonlySet<string>,\n): Promise<void> {\n  return;') });
    void brokenIdb;
    // Reload storageMigration against the mutated verification AND a no-op idbCommit together.
    const M2 = await load(['idbStore', 'storageMigration'], {
      'store/storageMigration.ts': swap(anchor, ''),
      'store/idbStore.ts': swap('export async function idbCommit<T extends { id: string }>(\n  storeNames: readonly string[],\n  name: string,\n  puts: readonly T[],\n  deletes: readonly string[] = [],\n  resolveRow?: (held: T | undefined, mine: T) => T,\n  marked?: ReadonlySet<string>,\n): Promise<void> {\n  if (puts.length === 0 && deletes.length === 0) return;', 'export async function idbCommit<T extends { id: string }>(\n  storeNames: readonly string[],\n  name: string,\n  puts: readonly T[],\n  deletes: readonly string[] = [],\n  resolveRow?: (held: T | undefined, mine: T) => T,\n  marked?: ReadonlySet<string>,\n): Promise<void> {\n  return;'),
    });
    const r = await M2.migrateLegacyStorageOnce({ storeNames: ['journalEntries'], legacyKeys: { journalEntries: 'legacy-key' }, signedIn: true });
    ok('FALSIFICATION M5 verification weakened to "did it throw" — must go RED (a write that silently landed nowhere is declared migrated anyway)', r.state === 'done', JSON.stringify(r));
  })();
}

// ===========================================================================================================
// 8 · TWO WINDOWS (#76, row by row; FIX, Dec 24): each window tells the other over a BroadcastChannel; a write not yet heard is met inside the write. Last, so earlier sections' windows stay quiet.
// ===========================================================================================================
{
  resetFakeIndexedDB();
  installFakeEnv();
  Object.assign(globalThis.window, { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} });   // a window the other window's merge is registered on, as a browser's is
  const A = await load(['persistence', 'persistence/core']);
  await A.storageReady;
  const page = A.createJournalPage({ id: 'tw', text: 'one\ntwo\nthree', origin: 'loose' });
  A.flushNow();
  await sleep(AFTER_COMMIT);
  const B = await load(['persistence', 'persistence/core']);
  await B.storageReady;
  A.saveJournalEntry({ ...A.getJournalEntry(page.id), text: 'one\ntwo\nthree\nfour from A' });
  A.flushNow();
  await sleep(AFTER_COMMIT * 2);
  ok('TWO WINDOWS: what one commits, the other has at once', B.getJournalEntry(page.id)?.text === 'one\ntwo\nthree\nfour from A', B.getJournalEntry(page.id)?.text);
  // a write not yet heard: with no channel at all, the second window meets the first's words inside its own write and keeps both
  resetFakeIndexedDB();
  installFakeEnv();
  Object.assign(globalThis.window, { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} });
  const Channel = globalThis.BroadcastChannel;
  delete globalThis.BroadcastChannel;
  const C = await load(['persistence', 'persistence/core']);
  await C.storageReady;
  C.createJournalPage({ id: 'tw2', text: 'one\ntwo\nthree', origin: 'loose' });
  C.flushNow(); await sleep(AFTER_COMMIT);
  const D = await load(['persistence', 'persistence/core']);
  await D.storageReady;
  C.saveJournalEntry({ ...C.getJournalEntry('tw2'), text: 'one from C\ntwo\nthree' });
  C.flushNow(); await sleep(AFTER_COMMIT);
  D.saveJournalEntry({ ...D.getJournalEntry('tw2'), text: 'one\ntwo\nthree from D' });
  D.flushNow(); await sleep(AFTER_COMMIT * 2);
  const I = await load(['idbStore']);
  const row = (await I.idbGetAll(['journalEntries'], 'journalEntries')).find((r) => r.id === 'tw2');
  const both = (s) => !!s && s.includes('one from C') && s.includes('three from D');
  ok('TWO WINDOWS, A WRITE NOT YET HEARD: the store and the writing window keep both changes', both(row?.text) && both(D.getJournalEntry('tw2')?.text), JSON.stringify([row?.text, D.getJournalEntry('tw2')?.text]));
  globalThis.BroadcastChannel = Channel;
}

// ===========================================================================================================
// 9 · FABLE'S THREE (Dec 24, 6:14 am): what is set aside is the only copy there is; an older build may write it again; a database that never answers
// ===========================================================================================================
{
  const ASIDE = 'wrizo-set-aside-v1';
  const one = (key) => ({ key, owner: null, at: '2026-01-01T00:00:00.000Z', declined: [], records: {} });
  const boot = async (overrides = {}) => { const P = await load(['persistence', 'persistence/core', 'idbStore'], overrides); await P.storageReady; return P; };
  const asideIds = async (P) => (await P.idbGetAll(['aside'], 'aside')).map((r) => r.id).sort().join();
  const start = () => { resetFakeIndexedDB(); installFakeEnv(); Object.assign(globalThis.window, { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} }); globalThis.localStorage.setItem(ASIDE, JSON.stringify([one('k1'), one('k2')])); };

  // a database that takes nothing into 'aside': the old list must stay, boot after boot
  const DROP = { 'store/persistence/core.ts': swap("await idbCommit(STORES, 'aside', missing);", '') };
  start();
  await boot(DROP); await boot(DROP); await boot(DROP);
  ok('SET ASIDE, ASKED FIRST: while the database does not show every entry, the old list stays', globalThis.localStorage.getItem(ASIDE) !== null, '');
  start();
  const first = await boot(); const kept = globalThis.localStorage.getItem(ASIDE) !== null; const ids1 = await asideIds(first);
  const second = await boot();
  ok('SET ASIDE: moved on the first boot with the old list kept; gone on the second, once the database shows it all', kept && ids1 === 'k1,k2' && globalThis.localStorage.getItem(ASIDE) === null && (await asideIds(second)) === 'k1,k2', JSON.stringify([kept, ids1]));
  // an older build ran again after the move and set more words aside under the old key
  globalThis.localStorage.setItem(ASIDE, JSON.stringify([one('k9')]));
  const third = await boot();
  ok('SET ASIDE BY AN OLDER BUILD AFTER THE MOVE: taken in, then the old key goes', (await asideIds(third)) === 'k1,k2,k9' && globalThis.localStorage.getItem(ASIDE) === null, await asideIds(third));

  // a database that never answers
  const silent = () => { globalThis.indexedDB = { open: () => ({}) }; };
  resetFakeIndexedDB(); installFakeEnv(); Object.assign(globalThis.window, { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, __wzStoreWaitMs: 60 });
  globalThis.localStorage.setItem('writer-studio-journal-entries', JSON.stringify([{ id: 'old', text: 'still here', updatedAt: '1', createdAt: '1' }]));
  silent();
  const P = await load(['persistence', 'persistence/core']);
  const settled = await Promise.race([P.storageReady.then(() => 'ready', () => 'refused'), sleep(3000).then(() => 'still waiting')]);
  ok('A SILENT DATABASE, THE MOVE NOT FINISHED: the app goes on with the old keys', settled === 'ready' && P.getJournalEntry('old')?.text === 'still here', JSON.stringify([settled, P.getJournalEntry('old')?.text]));
  resetFakeIndexedDB(); installFakeEnv(); Object.assign(globalThis.window, { __wzStoreWaitMs: 60 });
  globalThis.localStorage.setItem('writer-studio-idb-migration-v1', 'done');
  silent();
  const Q = await load(['persistence', 'persistence/core']);
  const after = await Promise.race([Q.storageReady.then(() => 'ready', () => 'refused'), sleep(3000).then(() => 'still waiting')]);
  // PARKED (Fable, 8:32: on a moved device the eight seconds only put up the page; a late answer starts the app). The line as it stood, verbatim:
  //> ok('A SILENT DATABASE, THE MOVE FINISHED: the start is refused (the unreadable page, with Reload), never an empty app', after === 'refused', after);
  ok('A SILENT DATABASE, THE MOVE FINISHED [successor, 8:32]: the start waits under the unreadable page, never an empty app', after === 'still waiting', after);
}

// ===========================================================================================================
// 10 · FABLE'S HOLE (Dec 24, 7:22 am): once rows have moved, the old keys are a photograph of the first boot. They may be taken only while nothing has moved (not-started).
// ===========================================================================================================
{
  const boot = async () => { const P = await load(['persistence', 'persistence/core']); const settled = await Promise.race([P.storageReady.then(() => 'ready', () => 'refused'), sleep(3000).then(() => 'still waiting')]); return { P, settled }; };
  const winful = () => Object.assign(globalThis.window, { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} });
  resetFakeIndexedDB(); installFakeEnv(); winful();
  globalThis.localStorage.setItem('writer-studio-journal-entries', JSON.stringify([{ id: 'p', text: 'the first boot', updatedAt: '2026-01-01T00:00:00.000Z', createdAt: '2026-01-01T00:00:00.000Z' }]));
  const one = await boot();   // signed out: the old keys are kept, the state is migrated-pending-clear
  one.P.saveJournalEntry({ ...one.P.getJournalEntry('p'), text: 'the first boot, and the whole session after it' });
  one.P.flushNow(); await sleep(AFTER_COMMIT);
  const state = globalThis.localStorage.getItem('writer-studio-idb-migration-v1');
  const real = globalThis.indexedDB;
  globalThis.window.__wzStoreWaitMs = 60;
  globalThis.indexedDB = { open: () => ({}) };
  const silent = await boot();
  // PARKED (Fable, 8:32: on a moved device the eight seconds only put up the page; a late answer starts the app). The line as it stood, verbatim:
  //> ok('PENDING, A SILENT DATABASE: the unreadable page, never the old words', state === 'migrated-pending-clear' && silent.settled === 'refused', JSON.stringify([state, silent.settled, silent.P.getJournalEntry('p')?.text]));
  ok('PENDING, A SILENT DATABASE [successor, 8:32]: the start waits under the unreadable page, never the old words', state === 'migrated-pending-clear' && silent.settled === 'still waiting' && !silent.P.getJournalEntry('p'), JSON.stringify([state, silent.settled, silent.P.getJournalEntry('p')?.text]));
  globalThis.indexedDB = { open: () => { throw new Error('the database will not open'); } };
  const broken = await boot();
  ok('PENDING, A DATABASE THAT THROWS: the unreadable page, never the old words', broken.settled === 'refused', JSON.stringify([broken.settled, broken.P.getJournalEntry('p')?.text]));
  delete globalThis.indexedDB;
  const none = await boot();
  ok('PENDING, NO DATABASE AT ALL: the unreadable page, never the old words', none.settled === 'refused', JSON.stringify([none.settled, none.P.getJournalEntry('p')?.text]));
  globalThis.indexedDB = real;
  const back = await boot();
  ok('PENDING, THE DATABASE BACK: every word is there', back.settled === 'ready' && back.P.getJournalEntry('p')?.text === 'the first boot, and the whole session after it', JSON.stringify([back.settled, back.P.getJournalEntry('p')?.text]));
}

// ===========================================================================================================
// 11 · FABLE'S FIVE (Dec 24, 8:32 am; storage-probe-dec24.mjs): the intake, a move that does not verify, a visitor with no database, sign-out, a late answer
// ===========================================================================================================
{
  const FLAG = 'writer-studio-idb-migration-v1';
  const winful = () => Object.assign(globalThis.window, { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, location: { hash: '', hostname: 'x', reload() {} } });
  const fresh = () => { resetFakeIndexedDB(); installFakeEnv(); winful(); };
  const flag = () => globalThis.localStorage.getItem(FLAG);
  const boot = async (entries = []) => { const P = await load(['persistence', 'persistence/core', ...entries]); const settled = await Promise.race([P.storageReady.then(() => 'ready', () => 'refused'), sleep(3000).then(() => 'still waiting')]); return { P, settled }; };

  // D - a new writer's first words (the intake) become her first Page, and the kept copy goes
  fresh();
  const d = (await boot(['deviceWords'])).P; await sleep(30);
  d.writeIntake({ text: 'My first words', theme: 'flux' });
  await d.claimDevice('new-user', 'intake'); d.settleDevice('new-user', 'intake'); await sleep(AFTER_COMMIT);
  const page = d.getJournalEntries().find((e) => /My first words/.test(e.text));
  ok('THE INTAKE: her first words are her Page and the kept copy is gone (the store is asked, not the old key)', !!page && d.readIntake() === null, JSON.stringify([!!page, d.readIntake()]));

  // B - a move whose rows do not land, without throwing: that start runs on the old keys, and nothing of the day is lost
  fresh();
  globalThis.localStorage.setItem('writer-studio-journal-entries', JSON.stringify([1, 2, 3].map((n) => ({ id: 'p' + n, text: 'page ' + n, updatedAt: '2026-01-01T00:00:00.000Z', createdAt: '2026-01-01T00:00:00.000Z' }))));
  const real = globalThis.indexedDB;
  let drop = true;
  globalThis.indexedDB = { open: (...args) => { const req = real.open(...args); return { set onsuccess(fn) { req.onsuccess = () => { const db = req.result; const tx0 = db.transaction.bind(db); db.transaction = (n, mode) => { const tx = tx0(n, mode); const os0 = tx.objectStore.bind(tx); tx.objectStore = (st) => { const os = os0(st); const put0 = os.put.bind(os); os.put = (v) => (drop && v.id === 'p2' ? {} : put0(v)); return os; }; return tx; }; fn({ target: req }); }; }, set onupgradeneeded(fn) { req.onupgradeneeded = fn; }, set onerror(fn) { req.onerror = fn; }, set onblocked(fn) { req.onblocked = fn; }, get result() { return req.result; }, get error() { return req.error; } }; } };
  const b1 = await boot(); await sleep(30);
  const seen = b1.P.getJournalEntries().map((e) => e.id).filter((id) => /^p\d$/.test(id)).sort().join();   // (earlier sections' windows may still write into this stand-in)
  b1.P.saveJournalEntry({ ...b1.P.getJournalEntry('p1'), text: 'page 1, and an hour of work' }); b1.P.flushNow(); await sleep(AFTER_COMMIT);
  drop = false;
  const b2 = await boot(); await sleep(30);
  ok('A MOVE THAT DOES NOT VERIFY: all her Pages that start, the old keys used, and the day\'s work is there at the next', seen === 'p1,p2,p3' && b2.P.getJournalEntry('p1')?.text === 'page 1, and an hour of work' && b2.P.getJournalEntries().filter((e) => /^p\d$/.test(e.id)).length === 3, JSON.stringify([seen, b2.P.getJournalEntry('p1')?.text, b2.P.getJournalEntries().map((e) => e.id)]));

  // E - a new visitor whose database says no, or never answers: she can still write
  for (const [what, open] of [['says no', () => { throw new Error('the database will not open'); }], ['never answers', () => ({})]]) {
    fresh(); globalThis.window.__wzStoreWaitMs = 60; globalThis.indexedDB = { open };
    const e = await boot();
    ok(`A NEW VISITOR, the database ${what}: the app starts on the old keys, never refused`, e.settled === 'ready' && flag() === null, JSON.stringify([e.settled, flag()]));
  }

  // A - sign-out leaves the device 'done': the next account's rows are in the database, so a silent database is the page, never the empty old keys
  fresh();
  const a1 = (await boot()).P; await sleep(30);
  a1.createJournalPage({ id: 'first', text: 'the first account', origin: 'loose', source: 'page' }); a1.flushNow(); await sleep(AFTER_COMMIT);
  a1.resetLocalData('u1'); await sleep(40);
  const afterOut = flag();
  a1.createJournalPage({ id: 'hers', text: 'what the second account wrote', origin: 'loose', source: 'page' }); a1.flushNow(); await sleep(AFTER_COMMIT);
  const realA = globalThis.indexedDB; globalThis.window.__wzStoreWaitMs = 60; globalThis.indexedDB = { open: () => ({}) };
  const a2 = await boot();
  globalThis.indexedDB = realA; globalThis.window.__wzStoreWaitMs = undefined;
  const a3 = await boot();
  ok('SIGN OUT leaves the move done: a silent database after it is never a fresh start, and her words are there when it answers', afterOut === 'done' && a2.settled !== 'ready' && a3.P.getJournalEntry('hers')?.text === 'what the second account wrote', JSON.stringify([afterOut, a2.settled, a3.P.getJournalEntry('hers')?.text]));

  // F - a moved device whose database answers late: the page is put up, and when the answer comes, the app starts
  fresh();
  const f1 = (await boot()).P; await sleep(30);
  f1.createJournalPage({ id: 'big', text: 'a big store', origin: 'loose', source: 'page' }); f1.flushNow(); await sleep(AFTER_COMMIT);
  const realF = globalThis.indexedDB; globalThis.window.__wzStoreWaitMs = 60;
  globalThis.indexedDB = { open: (...args) => { const out = {}; setTimeout(() => { const r = realF.open(...args); r.onupgradeneeded = (e) => { out.result = r.result; out.onupgradeneeded?.(e); }; r.onsuccess = (e) => { out.result = r.result; out.onsuccess?.(e); }; }, 200); return out; } };
  let slow = 0;
  const f2 = await load(['persistence', 'persistence/core']);
  f2.onStoreSlow?.(() => { slow += 1; });
  const late = await Promise.race([f2.storageReady.then(() => 'ready', () => 'refused'), sleep(3000).then(() => 'still waiting')]);
  ok('A LATE ANSWER on a moved device: the page is put up after the wait, and the app starts when the answer comes', slow === 1 && late === 'ready' && f2.getJournalEntry('big')?.text === 'a big store', JSON.stringify([slow, late, f2.getJournalEntry('big')?.text]));

  // no product file outside the store reads the six keys (the shim answers the checks only)
  const readers = [];
  const walk = (dir) => { for (const n of readdirSync(dir, { withFileTypes: true })) { const p = join(dir, n.name); if (n.isDirectory()) walk(p); else if (/\.tsx?$/.test(n.name)) { const rel = relative(SRC, p).split('\\').join('/'); if (rel.startsWith('store/persistence/')) continue; if (/writer-studio-(journal-entries|projects|drafts|sessions|drawers|story-plans)/.test(readFileSync(p, 'utf8'))) readers.push(rel); } } };
  walk(SRC);
  ok('NO PRODUCT FILE OUTSIDE THE STORE NAMES THE SIX OLD KEYS', readers.length === 0, readers.join(', '));
}

const parkedChecks = [];
if (process.env.HARNESS_PARKED === '1') {
  // Parks nothing: this file is new and falsifies no prior assertion (step 1's own suite is untouched by this ticket).
  console.log(parkedChecks.every((c) => c.pass)
    ? `\nITEM-STORAGE-S2 PARKED: PASS (${parkedChecks.length} checks) — HARNESS_PARKED=1 armed; nothing parked`
    : `\nITEM-STORAGE-S2 PARKED: FAIL — ${parkedChecks.filter((c) => !c.pass).length}/${parkedChecks.length} failed`);
}
const all = checks.concat(parkedChecks);
const pass = all.every((c) => c.pass);
console.log(pass ? `\nITEM-STORAGE-S2 VERIFY: PASS (${all.length} checks)` : `\nITEM-STORAGE-S2 VERIFY: FAIL — ${all.filter((c) => !c.pass).length}/${all.length} failed`);
process.exit(pass ? 0 : 1);
