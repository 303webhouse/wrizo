// MOBILE slice 1 (MOBILE-B, Nov 26) - THE MOBILE BOARD (Fable's ruling (b), Nov 24) AND WHAT "SENT" MEANS. RED FIRST: written while src/mobile/mobileBoard.ts was a held stub.
// The ruling: an unfiled phone note goes to the Board named exactly "Mobile" (spaces trimmed, same case) in Unfiled, the earliest-made if several. None (renamed or deleted): the next unfiled note makes a new one.
// A note whose Board was deleted goes there too. Nothing is ever lost, and no field is added to a Board.
// This file bundles the REAL persistence, sync and src/mobile modules with the repo's own esbuild and runs them in Node against a stand-in account that keeps the real server's one rule that matters here:
// a push replaces a row only when its updatedAt is NEWER (apps/server/src/sync.ts), and an older one is dropped without a word.
//   MB-NEW       no Mobile Board: the note makes one in Unfiled, and it carries only the keys a loose Board born at the desk carries
//   MB-SAME      the next note lands on the same Board
//   MB-RENAME    she renames it: the next note makes a new one; the renamed one keeps its Card
//   MB-EARLIEST  two named "Mobile": the earliest-made
//   MB-CASE      "mobile" and "Mobile ideas" are not matched; "  Mobile  " is
//   MB-ELSEWHERE a "Mobile" Board filed in a Doc, one in the Notebook and a deleted one are not "in Unfiled"
//   MB-GONE      a note whose Board was deleted at the desk goes to Mobile, and the deleted Board is left alone
//   MB-NOSIGNAL  with no signal nothing is written on the phone: no Board, no Card; the send rejects (the note keeps waiting)
//   MB-THEIRS    the account already holds a Mobile Board this phone never saw: it is used, no second one is made
//   MB-LOSTACK   the account took the note, the answer was lost, she renames the Board: the resend adds nothing anywhere
//   MB-STALE     the push failed, then the desk changed the Board: the resend still lands the Card on the account and keeps the desk's change
//   MB-DENIED    the account never took it: the send rejects, so the note keeps waiting
//   MB-OTHER     the phone's session is now another account: nothing of the note is sent
// THE ONE QUESTION (Fable, Nov 26): GET /api/card-held/<id> answers { held } for her own account, so a sent note no longer downloads the whole account.
//   MB-ASK           once the phone has synced, a note is sent with no whole-account download; the account is asked yes or no
//   MB-ASK-THEIRS    a Mobile Board made at the desk since the phone's last sync is still the one used
//   MB-ASK-NOANSWER  the account cannot be asked (404, or an answer that is not yes or no): the note keeps waiting and nothing is written
//   MB-LOSTACK-GONE  the account took the note, the answer was lost, she deleted the Board: the resend adds nothing and the NEXT note does not bring it back
// Browserless. Run: node scripts/harness/mobile-board-unit.mjs   (from apps/desktop)
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const clone = (v) => JSON.parse(JSON.stringify(v));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const bundled = await build({
  stdin: {
    contents: [
      "export * as store from './store/persistence';",
      "export * as user from './store/currentUser';",
      "export * as send from './mobile/sendNote';",
      "export * as rail from './reorg/railData';",
      "export * as sync from './store/sync';",
    ].join('\n'),
    resolveDir: SRC, loader: 'ts',
  },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
  nodePaths: [path.join(DESKTOP, 'node_modules')],
  loader: { '.css': 'empty', '.png': 'empty', '.svg': 'empty', '.woff2': 'empty' },
  define: { 'import.meta.env.DEV': 'false', 'import.meta.env.PROD': 'true', 'import.meta.env.MODE': '"production"' },
});

// ---- the stand-in account ----------------------------------------------------------------------------------------------------------------------------------
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
function makeAccount() {
  const S = { who: 'main', asked: 0, wholeReads: 0, answer: null, offline: false, failPush: false, dropAfterPush: false, ignorePush: false, tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])), pushes: [] };
  const stamp = () => new Date(Date.UTC(2026, 10, 26, 12, 0, 0, S.tick++)).toISOString();
  const json = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => clone(body), headers: { get: () => null } });
  S.put = (coll, row) => { S.rows[coll].set(row.id, { row: clone(row), at: stamp() }); };
  S.get = (id, coll = 'journalEntries') => S.rows[coll].get(id)?.row ?? null;
  S.boards = () => [...S.rows.journalEntries.values()].map((v) => v.row).filter((r) => r.pageType === 'board');
  S.cardsWithId = (id) => S.boards().flatMap((b) => (b.boxes || []).filter((x) => x.id === id).map((x) => ({ board: b, box: x })));
  S.fetch = async (url, opts = {}) => {
    if (S.offline) throw new TypeError('no signal');
    if (String(url) === '/auth/me') return S.who ? json(200, { id: S.who, email: '' }) : json(401, {});
    if (String(url).startsWith('/api/card-held/')) {
      S.asked += 1;
      if (S.answer) return json(S.answer.status, S.answer.body);
      const id = decodeURIComponent(String(url).slice('/api/card-held/'.length));
      return json(200, { held: S.cardsWithId(id).length > 0 || S.get(id) !== null });
    }
    if (String(url) !== '/api/sync') return json(404, {});
    const body = JSON.parse(opts.body);
    if (!body.lastSyncAt && body.pull !== false) S.wholeReads += 1;
    const pushing = COLLECTIONS.some((c) => (body.push?.[c] ?? []).length);
    if (pushing && S.failPush) throw new TypeError('signal dropped before the push arrived');
    for (const c of COLLECTIONS) for (const r of body.push?.[c] ?? []) {
      S.pushes.push(r.id);
      if (S.ignorePush) continue;
      const have = S.rows[c].get(r.id);
      if (!have || r.updatedAt > have.row.updatedAt) S.put(c, r);   // the real server's rule: newer wins, older is dropped without a word
    }
    if (pushing && S.dropAfterPush) { S.dropAfterPush = false; throw new TypeError('the account took it; the answer was lost'); }
    const since = body.lastSyncAt;
    const pull = Object.fromEntries(COLLECTIONS.map((c) => [c, [...S.rows[c].values()].filter((v) => !since || v.at > since).map((v) => v.row)]));
    return json(200, { serverTime: stamp(), pull: body.pull === false ? {} : pull, rejected: [] });
  };
  return S;
}

// ---- a phone: fresh storage, a fresh copy of the modules -----------------------------------------------------------------------------------------------------
let nonce = 0;
const phones = [];   // each pretend phone's sync is stopped after its scenario: its retry timer reads the globals at call time and would otherwise push into the next one's account
async function phone(account) {
  nonce += 1;
  const map = new Map();
  const storage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, localStorage: storage, location: { hash: '' }, setTimeout, clearTimeout };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, documentElement: { getAttribute: () => null, setAttribute() {} } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/m/', search: '', hash: '' };
  globalThis.localStorage = storage;
  storage.setItem('writer-studio-journal-resync-v1', '1');   // a phone she has signed in on: the app's one-time journal backfill (sync.ts) has already run
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
  globalThis.fetch = account.fetch;
  const src = `/* phone ${nonce} */\n` + bundled.outputFiles[0].text;
  const m = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
  m.user.setCurrentUser({ id: 'main', email: '' });
  phones.push(m);
  return m;
}

const T0 = '2026-11-01T00:00:00.000Z';
const board = (id, name, extra = {}) => ({ id, text: name, projectId: null, pageType: 'board', boxes: [], source: 'page', origin: 'loose', createdAt: T0, updatedAt: T0, ...extra });
const note = (id, text, to = { kind: 'unfiled' }) => ({ id, text, to, madeAt: T0, account: 'main' });
const sends = async (m, n) => { try { await m.send.sendOne(n); return 'sent'; } catch (e) { return 'waits: ' + (e && e.message || e); } };
const named = (account, name) => account.boards().filter((b) => b.text === name && !b.deletedAt);

async function scenario(name, fn) {
  try { const [pass, detail] = await fn(); ok(name, pass, detail); } catch (e) { ok(name, false, 'the check threw: ' + (e && e.message || e)); }
  finally { while (phones.length) phones.pop().sync.stopSync(); }
}

// SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled note is a new Journal Page, not a Card on a Mobile Board; live successor MJ-NEW). The original, verbatim:
// await scenario('MB-NEW no Mobile Board: the note makes one in Unfiled, with only the keys a loose Board born at the desk carries', async () => {
//   const a = makeAccount(); const m = await phone(a);
//   const r = await sends(m, note('n-1', 'first thought'));
//   const made = named(a, 'Mobile');
//   const keys = made[0] ? Object.keys(made[0]).sort().join() : '';
//   const want = ['boxes', 'createdAt', 'id', 'origin', 'pageType', 'projectId', 'source', 'text', 'updatedAt'].join();
//   const inUnfiled = made[0] ? m.rail.unfiledMembers().some((e) => e.id === made[0].id) : false;
//   return [r === 'sent' && made.length === 1 && made[0].projectId === null && made[0].origin === 'loose' && keys === want && inUnfiled && a.cardsWithId('n-1').length === 1, `${r}; boards=${made.length} keys=${keys} unfiled=${inUnfiled}`];
// });

// SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled note is a new Journal Page, not a Card on a Mobile Board; live successor MJ-EACH). The original, verbatim:
// await scenario('MB-SAME the next note lands on the same Board', async () => {
//   const a = makeAccount(); const m = await phone(a);
//   await sends(m, note('n-1', 'one')); const r = await sends(m, note('n-2', 'two'));
//   const made = named(a, 'Mobile');
//   return [r === 'sent' && made.length === 1 && made[0].boxes.map((b) => b.id).sort().join() === 'n-1,n-2', `${r}; boards=${made.length} cards=${made[0]?.boxes.length}`];
// });

// SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled note is a new Journal Page, not a Card on a Mobile Board; live successor MJ-OLD-MOBILE). The original, verbatim:
// await scenario('MB-RENAME she renames it: the next note makes a new Mobile Board', async () => {
//   const a = makeAccount(); const m = await phone(a);
//   await sends(m, note('n-1', 'one'));
//   const first = named(a, 'Mobile')[0];
//   await wait(5);
//   a.put('journalEntries', { ...first, text: 'Ideas from the bus', updatedAt: new Date().toISOString() });
//   const r = await sends(m, note('n-2', 'two'));
//   const made = named(a, 'Mobile');
//   return [r === 'sent' && made.length === 1 && made[0].id !== first.id && made[0].boxes.map((b) => b.id).join() === 'n-2' && a.get(first.id).boxes.map((b) => b.id).join() === 'n-1' && a.get(first.id).text === 'Ideas from the bus', `${r}; new=${made.length} old keeps=${a.get(first.id).boxes.length} oldName=${a.get(first.id).text}`];
// });

// SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled note is a new Journal Page, not a Card on a Mobile Board; live successor MJ-OLD-MOBILE). The original, verbatim:
// await scenario('MB-EARLIEST two Boards named Mobile: the note goes to the earliest-made', async () => {
//   const a = makeAccount();
//   a.put('journalEntries', board('b-late', 'Mobile', { createdAt: '2026-11-10T00:00:00.000Z' }));
//   a.put('journalEntries', board('b-early', 'Mobile', { createdAt: '2026-11-02T00:00:00.000Z' }));
//   const m = await phone(a); const r = await sends(m, note('n-1', 'x'));
//   const where = a.cardsWithId('n-1').map((c) => c.board.id).join();
//   return [r === 'sent' && where === 'b-early' && named(a, 'Mobile').length === 2, `${r}; landed on ${where}`];
// });

// SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled note is a new Journal Page, not a Card on a Mobile Board; live successor MJ-OLD-MOBILE). The original, verbatim:
// await scenario('MB-CASE "mobile" and "Mobile ideas" are not matched', async () => {
//   const a = makeAccount();
//   a.put('journalEntries', board('b-lower', 'mobile'));
//   a.put('journalEntries', board('b-longer', 'Mobile ideas'));
//   const m = await phone(a); const r = await sends(m, note('n-1', 'x'));
//   const where = a.cardsWithId('n-1')[0]?.board;
//   return [r === 'sent' && !!where && where.id !== 'b-lower' && where.id !== 'b-longer' && where.text === 'Mobile', `${r}; landed on ${where?.id} "${where?.text}"`];
// });

// SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled note is a new Journal Page, not a Card on a Mobile Board; live successor MJ-OLD-MOBILE). The original, verbatim:
// await scenario('MB-TRIM "  Mobile  " is matched (spaces trimmed)', async () => {
//   const a = makeAccount();
//   a.put('journalEntries', board('b-spaced', '  Mobile  '));
//   const m = await phone(a); const r = await sends(m, note('n-1', 'x'));
//   const where = a.cardsWithId('n-1').map((c) => c.board.id).join();
//   return [r === 'sent' && where === 'b-spaced' && a.boards().length === 1, `${r}; landed on ${where}; boards=${a.boards().length}`];
// });

// SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled note is a new Journal Page, not a Card on a Mobile Board; live successor MJ-OLD-MOBILE). The original, verbatim:
// await scenario('MB-ELSEWHERE a Mobile Board filed in a Doc, in the Notebook, or deleted is not "in Unfiled"', async () => {
//   const a = makeAccount();
//   a.put('drawers', { id: 'd1', name: 'Novel', order: 0, createdAt: T0, updatedAt: T0 });
//   a.put('projects', { id: 'p1', title: 'A Doc', type: 'creative', drawerId: 'd1', storyPlanId: null, createdAt: T0, updatedAt: T0 });
//   a.put('journalEntries', board('b-filed', 'Mobile', { projectId: 'p1', origin: undefined }));
//   a.put('journalEntries', board('b-notebook', 'Mobile', { origin: 'journal' }));
//   a.put('journalEntries', board('b-deleted', 'Mobile', { deletedAt: '2026-11-05T00:00:00.000Z' }));
//   const m = await phone(a); const r = await sends(m, note('n-1', 'x'));
//   const where = a.cardsWithId('n-1').map((c) => c.board.id);
//   return [r === 'sent' && where.length === 1 && !['b-filed', 'b-notebook', 'b-deleted'].includes(where[0]), `${r}; landed on ${where.join()}`];
// });

// SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled note is a new Journal Page, not a Card on a Mobile Board; live successor MJ-GONE). The original, verbatim:
// await scenario('MB-GONE a note whose Board was deleted at the desk goes to Mobile', async () => {
//   const a = makeAccount();
//   a.put('journalEntries', board('b-x', 'Chapter notes'));
//   const m = await phone(a);
//   await sends(m, note('n-0', 'seen while it lived', { kind: 'board', id: 'b-x' }));
//   await wait(5);
//   a.put('journalEntries', { ...a.get('b-x'), deletedAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
//   const r = await sends(m, note('n-1', 'after it went', { kind: 'board', id: 'b-x' }));
//   const where = a.cardsWithId('n-1').map((c) => c.board.text).join();
//   return [r === 'sent' && where === 'Mobile' && !!a.get('b-x').deletedAt && a.get('b-x').boxes.map((b) => b.id).join() === 'n-0', `${r}; landed on ${where}; deleted Board still deleted=${!!a.get('b-x').deletedAt}`];
// });

await scenario('MB-NOSIGNAL with no signal nothing is written on the phone, and the note keeps waiting', async () => {
  const a = makeAccount(); const m = await phone(a); a.offline = true;
  const r = await sends(m, note('n-1', 'x'));
  const local = m.store.getJournalEntries().length;
  return [r.startsWith('waits') && local === 0 && a.boards().length === 0, `${r}; rows on the phone=${local}`];
});

// SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled note is a new Journal Page, not a Card on a Mobile Board; live successor MJ-OLD-MOBILE). The original, verbatim:
// await scenario('MB-THEIRS the account already holds a Mobile Board this phone never saw: no second one', async () => {
//   const a = makeAccount(); a.put('journalEntries', board('b-desk', 'Mobile'));
//   const m = await phone(a); const r = await sends(m, note('n-1', 'x'));
//   return [r === 'sent' && a.boards().length === 1 && a.cardsWithId('n-1')[0]?.board.id === 'b-desk', `${r}; boards=${a.boards().length}`];
// });

// SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled note is a new Journal Page, not a Card on a Mobile Board; live successor MJ-LOSTACK). The original, verbatim:
// await scenario('MB-LOSTACK the account took it, the answer was lost, she renames the Board: the resend adds nothing', async () => {
//   const a = makeAccount(); const m = await phone(a);
//   a.dropAfterPush = true;
//   const r1 = await sends(m, note('n-1', 'x'));
//   const first = named(a, 'Mobile')[0];
//   await wait(5);
//   if (first) a.put('journalEntries', { ...first, text: 'Renamed', updatedAt: new Date().toISOString() });
//   const r2 = await sends(m, note('n-1', 'x'));
//   return [!!first && r2 === 'sent' && a.cardsWithId('n-1').length === 1 && named(a, 'Mobile').length === 0, `first: ${r1}; resend: ${r2}; copies=${a.cardsWithId('n-1').length} newBoards=${named(a, 'Mobile').length}`];
// });

await scenario('MB-STALE the push failed, then the desk changed the Board: the resend lands the Card and keeps the desk change', async () => {
  const a = makeAccount(); a.put('journalEntries', board('b-x', 'Chapter notes'));
  const m = await phone(a);
  a.failPush = true;
  const r1 = await sends(m, note('n-1', 'from the phone', { kind: 'board', id: 'b-x' }));
  a.failPush = false;
  await wait(5);
  const now = new Date().toISOString();
  a.put('journalEntries', { ...a.get('b-x'), boxes: [{ id: 'desk-card', kind: 'text', x: 0.5, y: 0.5, w: 0.3, h: 0.1, z: 3, text: 'from the desk', updatedAt: now }], updatedAt: now });
  await wait(5);
  const r2 = await sends(m, note('n-1', 'from the phone', { kind: 'board', id: 'b-x' }));
  const ids = a.get('b-x').boxes.map((b) => b.id).sort().join();
  return [r1.startsWith('waits') && r2 === 'sent' && ids === 'desk-card,n-1', `first: ${r1}; resend: ${r2}; cards on the account: ${ids}`];
});

// SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled note is a new Journal Page, not a Card on a Mobile Board; live successor MJ-STALE-GONE). The original, verbatim:
// await scenario('MB-STALE-GONE the push failed, then she deleted that Board: it stays deleted and the note goes to Mobile', async () => {
//   const a = makeAccount(); a.put('journalEntries', board('b-x', 'Chapter notes'));
//   const m = await phone(a);
//   a.failPush = true;
//   await sends(m, note('n-1', 'x', { kind: 'board', id: 'b-x' }));
//   a.failPush = false;
//   await wait(5);
//   const now = new Date().toISOString();
//   a.put('journalEntries', { ...a.get('b-x'), deletedAt: now, updatedAt: now });
//   await wait(5);
//   const r = await sends(m, note('n-1', 'x', { kind: 'board', id: 'b-x' }));
//   const where = a.cardsWithId('n-1').map((c) => c.board.text).join();
//   return [r === 'sent' && !!a.get('b-x').deletedAt && where === 'Mobile', `${r}; deleted Board still deleted=${!!a.get('b-x').deletedAt}; Card on: ${where}`];
// });

// SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled note is a new Journal Page, not a Card on a Mobile Board; live successor MJ-STALE). The original, verbatim:
// await scenario('MB-STALE-RENAME the push failed, then she renamed that Board: her name stays and there is one Card', async () => {
//   const a = makeAccount(); a.put('journalEntries', board('b-desk', 'Mobile'));
//   const m = await phone(a);
//   a.failPush = true;
//   await sends(m, note('n-1', 'x'));
//   a.failPush = false;
//   await wait(5);
//   a.put('journalEntries', { ...a.get('b-desk'), text: 'Kitchen', updatedAt: new Date().toISOString() });
//   await wait(5);
//   const r = await sends(m, note('n-1', 'x'));
//   return [r === 'sent' && a.get('b-desk').text === 'Kitchen' && a.cardsWithId('n-1').length === 1 && a.boards().length === 1, `${r}; name=${a.get('b-desk').text}; copies=${a.cardsWithId('n-1').length}; boards=${a.boards().length}`];
// });

await scenario('MB-DENIED the account never took it: the note keeps waiting', async () => {
  const a = makeAccount(); a.put('journalEntries', board('b-x', 'Chapter notes'));
  const m = await phone(a); a.ignorePush = true;
  const r = await sends(m, note('n-1', 'x', { kind: 'board', id: 'b-x' }));
  return [r.startsWith('waits') && a.cardsWithId('n-1').length === 0, r];
});

await scenario('MB-OTHER the session is now another account: nothing of the note is sent', async () => {
  const a = makeAccount(); const m = await phone(a); a.who = 'sample';
  const r = await sends(m, note('n-1', 'main only'));
  return [r.startsWith('waits') && a.pushes.length === 0 && a.boards().length === 0, `${r}; pushes=${a.pushes.length}`];
});

// SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled note is a new Journal Page, not a Card on a Mobile Board; live successor MJ-ASK). The original, verbatim:
// await scenario('MB-ASK a note is sent without downloading the account; the account is asked yes or no', async () => {
//   const a = makeAccount(); const m = await phone(a);
//   await sends(m, note('n-0', 'the phone has now synced'));
//   a.wholeReads = 0; a.asked = 0;
//   const r = await sends(m, note('n-1', 'x'));
//   return [r === 'sent' && a.wholeReads === 0 && a.asked >= 1 && a.cardsWithId('n-1').length === 1, `${r}; whole-account downloads=${a.wholeReads} asked=${a.asked}`];
// });

// SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled note is a new Journal Page, not a Card on a Mobile Board; live successor MJ-OLD-MOBILE). The original, verbatim:
// await scenario('MB-ASK-THEIRS a Mobile Board made at the desk since the last sync is still the one used', async () => {
//   const a = makeAccount(); a.put('journalEntries', board('b-x', 'Chapter notes'));
//   const m = await phone(a);
//   await sends(m, note('n-0', 'x', { kind: 'board', id: 'b-x' }));
//   await wait(5);
//   a.put('journalEntries', board('b-desk', 'Mobile'));
//   const r = await sends(m, note('n-1', 'x'));
//   return [r === 'sent' && named(a, 'Mobile').length === 1 && a.cardsWithId('n-1')[0]?.board.id === 'b-desk', `${r}; Mobile boards=${named(a, 'Mobile').length} landed on ${a.cardsWithId('n-1')[0]?.board.id}`];
// });

await scenario('MB-ASK-NOANSWER the account cannot be asked (404, or no yes or no): the note waits and nothing is written', async () => {
  const out = [];
  for (const answer of [{ status: 404, body: { error: 'Not found' } }, { status: 200, body: {} }]) {
    const a = makeAccount(); const m = await phone(a); a.answer = answer;
    const r = await sends(m, note('n-1', 'x'));
    out.push([r.startsWith('waits') && a.boards().length === 0 && m.store.getJournalEntries().length === 0, `${answer.status} ${JSON.stringify(answer.body)} -> ${r}; boards=${a.boards().length}`]);
  }
  return [out.every((o) => o[0]), out.map((o) => o[1]).join(' | ')];
});

// SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled note is a new Journal Page, not a Card on a Mobile Board; live successor MJ-LOSTACK-GONE). The original, verbatim:
// await scenario('MB-LOSTACK-GONE answer lost, then she deleted the Board: the resend adds nothing and the next note leaves it deleted', async () => {
//   const a = makeAccount(); a.put('journalEntries', board('b-x', 'Chapter notes'));
//   const m = await phone(a);
//   await sends(m, note('n-0', 'x', { kind: 'board', id: 'b-x' }));
//   await wait(5);
//   a.dropAfterPush = true;
//   await sends(m, note('n-1', 'x', { kind: 'board', id: 'b-x' }));
//   await wait(5);
//   const now = new Date().toISOString();
//   a.put('journalEntries', { ...a.get('b-x'), deletedAt: now, updatedAt: now });
//   await wait(5);
//   const r1 = await sends(m, note('n-1', 'x', { kind: 'board', id: 'b-x' }));
//   await wait(5);
//   const r2 = await sends(m, note('n-2', 'x', { kind: 'board', id: 'b-x' }));
//   const where = a.cardsWithId('n-2').map((c) => c.board.text).join();
//   return [r1 === 'sent' && r2 === 'sent' && a.cardsWithId('n-1').length === 1 && !!a.get('b-x').deletedAt && where === 'Mobile', `resend: ${r1}; next: ${r2}; deleted Board still deleted=${!!a.get('b-x').deletedAt}; next note on: ${where}`];
// });

// ---- THE JOURNAL (Fable, Nov 30, 5:07 pm): an unfiled phone note is a new Journal Page with the note's own id. A Board she picks still gets a Card. ------------------
//   MJ-NEW          the Page carries the note's id, her words, when she wrote it, and only what a Page born in the Journal at the desk carries; no Board is made
//   MJ-EACH         two notes are two Pages
//   MJ-OLD-MOBILE   her old Mobile Board is left as it is by an unfiled note; a note she addresses to it still makes a Card there
//   MJ-GONE         a note whose Board was deleted becomes a Journal Page
//   MJ-ASK          sent with no whole-account download
//   MJ-LOSTACK      the answer was lost and she edited the Page at the desk: the resend adds nothing and keeps her edit
//   MJ-DELETED      the answer was lost and she deleted the Page: it stays deleted
//   MJ-PURGED       the answer was lost and she deleted it for good: it is not brought back
//   MJ-STALE        the push failed: the resend lands one Page
//   MJ-STALE-GONE   the push to a Board failed, then she deleted that Board: it stays deleted and the note becomes a Journal Page
//   MJ-LOSTACK-GONE the answer was lost, then she deleted the Board: nothing is added again, and the next note leaves it deleted
const pagesOf = (a) => [...a.rows.journalEntries.values()].map((v) => v.row).filter((r) => r.pageType !== 'board');
const later = async () => { await wait(5); return new Date().toISOString(); };

// PARKED 2026-12-17 (TRUST, Notes slice 1: an unfiled phone note is a Card in Notes, under its own id). The scenarios as they stood, verbatim; live successors below, under the same names' first words:
//> await scenario('MJ-NEW an unfiled note is a new Journal Page: the note id, her words, only the keys a Journal Page born at the desk carries, and no Board', async () => {
//>   const a = makeAccount(); const m = await phone(a);
//>   const r = await sends(m, note('n-1', 'A title\nfirst thought'));
//>   const row = a.get('n-1');
//>   const inJournal = m.rail.notebookMembers().some((e) => e.id === 'n-1');
//>   const keys = row ? Object.keys(row).sort().join() : '';
//>   const desk = Object.keys(m.store.createJournalPage()).sort().join();
//>   return [r === 'sent' && !!row && row.origin === 'journal' && row.projectId === null && row.source === 'page' && row.text === 'A title\nfirst thought' && row.createdAt === T0 && row.pageSettings?.size === 11 && keys === desk && inJournal && a.boards().length === 0,
//>     `${r}; page=${!!row} origin=${row?.origin} inJournal=${inJournal} boards=${a.boards().length} keys=${keys} desk=${desk}`];
//> });
//>
//> await scenario('MJ-EACH two notes are two Journal Pages', async () => {
//>   const a = makeAccount(); const m = await phone(a);
//>   await sends(m, note('n-1', 'one')); const r = await sends(m, note('n-2', 'two'));
//>   const ids = pagesOf(a).map((p) => p.id).sort().join();
//>   return [r === 'sent' && ids === 'n-1,n-2' && a.boards().length === 0, `${r}; pages=${ids} boards=${a.boards().length}`];
//> });
//>
//> await scenario('MJ-OLD-MOBILE her old Mobile Board is left as it is; a note she addresses to it still makes a Card there', async () => {
//>   const a = makeAccount(); a.put('journalEntries', board('b-desk', 'Mobile'));
//>   const m = await phone(a);
//>   const r1 = await sends(m, note('n-1', 'unfiled'));
//>   const untouched = a.get('b-desk').boxes.length === 0 && a.get('b-desk').updatedAt === T0;
//>   const r2 = await sends(m, note('n-2', 'on that board', { kind: 'board', id: 'b-desk' }));
//>   const cards = a.get('b-desk').boxes.map((b) => b.id).join();
//>   return [r1 === 'sent' && r2 === 'sent' && untouched && cards === 'n-2' && a.get('n-1')?.origin === 'journal' && a.get('n-2') === null && a.boards().length === 1, `${r1} / ${r2}; untouched=${untouched} cards=${cards} page n-1=${a.get('n-1')?.origin}`];
//> });
//>
//> await scenario('MJ-GONE a note whose Board was deleted at the desk becomes a Journal Page', async () => {
//>   const a = makeAccount(); a.put('journalEntries', board('b-x', 'Chapter notes'));
//>   const m = await phone(a);
//>   await sends(m, note('n-0', 'seen while it lived', { kind: 'board', id: 'b-x' }));
//>   const now = await later();
//>   a.put('journalEntries', { ...a.get('b-x'), deletedAt: now, updatedAt: now });
//>   const r = await sends(m, note('n-1', 'after it went', { kind: 'board', id: 'b-x' }));
//>   return [r === 'sent' && a.get('n-1')?.origin === 'journal' && !!a.get('b-x').deletedAt && a.get('b-x').boxes.map((b) => b.id).join() === 'n-0' && a.boards().length === 1, `${r}; page=${a.get('n-1')?.origin}; deleted Board still deleted=${!!a.get('b-x').deletedAt}`];
//> });
//>
//> await scenario('MJ-ASK a Journal note is sent without downloading the account; the account is asked yes or no', async () => {
//>   const a = makeAccount(); const m = await phone(a);
//>   await sends(m, note('n-0', 'the phone has now synced'));
//>   a.wholeReads = 0; a.asked = 0;
//>   const r = await sends(m, note('n-1', 'x'));
//>   return [r === 'sent' && a.wholeReads === 0 && a.asked >= 1 && a.get('n-1')?.origin === 'journal', `${r}; whole-account downloads=${a.wholeReads} asked=${a.asked}`];
//> });
//>
//> await scenario('MJ-LOSTACK the answer was lost and she edited the Page at the desk: the resend adds nothing and keeps her edit', async () => {
//>   const a = makeAccount(); const m = await phone(a);
//>   a.dropAfterPush = true;
//>   const r1 = await sends(m, note('n-1', 'x'));
//>   const now = await later();
//>   if (a.get('n-1')) a.put('journalEntries', { ...a.get('n-1'), text: 'edited at the desk', updatedAt: now });
//>   await wait(5);
//>   const r2 = await sends(m, note('n-1', 'x'));
//>   return [r2 === 'sent' && pagesOf(a).length === 1 && a.get('n-1')?.text === 'edited at the desk' && a.boards().length === 0, `first: ${r1}; resend: ${r2}; pages=${pagesOf(a).length} words=${a.get('n-1')?.text}`];
//> });
//>
//> await scenario('MJ-DELETED the answer was lost and she deleted the Page: the resend leaves it deleted', async () => {
//>   const a = makeAccount(); const m = await phone(a);
//>   a.dropAfterPush = true;
//>   await sends(m, note('n-1', 'x'));
//>   const now = await later();
//>   if (a.get('n-1')) a.put('journalEntries', { ...a.get('n-1'), deletedAt: now, updatedAt: now });
//>   await wait(5);
//>   const r = await sends(m, note('n-1', 'x'));
//>   return [r === 'sent' && !!a.get('n-1')?.deletedAt && pagesOf(a).length === 1 && a.boards().length === 0, `${r}; deleted=${!!a.get('n-1')?.deletedAt} pages=${pagesOf(a).length}`];
//> });
//>
//> await scenario('MJ-PURGED the answer was lost and she deleted the Page for good: it is not brought back', async () => {
//>   const a = makeAccount(); const m = await phone(a);
//>   a.dropAfterPush = true;
//>   await sends(m, note('n-1', 'x'));
//>   const now = await later();
//>   if (a.get('n-1')) a.put('journalEntries', { id: 'n-1', text: '', projectId: null, deletedAt: now, purgedAt: now, createdAt: T0, updatedAt: now });
//>   await wait(5);
//>   const r = await sends(m, note('n-1', 'x'));
//>   return [r === 'sent' && !!a.get('n-1')?.purgedAt && a.get('n-1').text === '' && pagesOf(a).length === 1 && a.boards().length === 0, `${r}; purged=${!!a.get('n-1')?.purgedAt} words="${a.get('n-1')?.text}"`];
//> });
//>
//> await scenario('MJ-STALE the push failed: the resend lands one Journal Page', async () => {
//>   const a = makeAccount(); const m = await phone(a);
//>   a.failPush = true;
//>   const r1 = await sends(m, note('n-1', 'x'));
//>   a.failPush = false;
//>   await wait(5);
//>   const r2 = await sends(m, note('n-1', 'x'));
//>   return [r1.startsWith('waits') && r2 === 'sent' && pagesOf(a).length === 1 && a.get('n-1')?.origin === 'journal', `first: ${r1}; resend: ${r2}; pages=${pagesOf(a).length}`];
//> });
//>
//> await scenario('MJ-STALE-GONE the push failed, then she deleted that Board: it stays deleted and the note becomes a Journal Page', async () => {
//>   const a = makeAccount(); a.put('journalEntries', board('b-x', 'Chapter notes'));
//>   const m = await phone(a);
//>   a.failPush = true;
//>   await sends(m, note('n-1', 'x', { kind: 'board', id: 'b-x' }));
//>   a.failPush = false;
//>   const now = await later();
//>   a.put('journalEntries', { ...a.get('b-x'), deletedAt: now, updatedAt: now });
//>   await wait(5);
//>   const r = await sends(m, note('n-1', 'x', { kind: 'board', id: 'b-x' }));
//>   return [r === 'sent' && !!a.get('b-x').deletedAt && a.get('n-1')?.origin === 'journal' && a.cardsWithId('n-1').length === 0, `${r}; deleted Board still deleted=${!!a.get('b-x').deletedAt}; page=${a.get('n-1')?.origin}`];
//> });
//>
//> await scenario('MJ-LOSTACK-GONE answer lost, then she deleted the Board: nothing is added again, and the next note leaves it deleted', async () => {
//>   const a = makeAccount(); a.put('journalEntries', board('b-x', 'Chapter notes'));
//>   const m = await phone(a);
//>   await sends(m, note('n-0', 'x', { kind: 'board', id: 'b-x' }));
//>   await wait(5);
//>   a.dropAfterPush = true;
//>   await sends(m, note('n-1', 'x', { kind: 'board', id: 'b-x' }));
//>   const now = await later();
//>   a.put('journalEntries', { ...a.get('b-x'), deletedAt: now, updatedAt: now });
//>   await wait(5);
//>   const r1 = await sends(m, note('n-1', 'x', { kind: 'board', id: 'b-x' }));
//>   await wait(5);
//>   const r2 = await sends(m, note('n-2', 'x', { kind: 'board', id: 'b-x' }));
//>   return [r1 === 'sent' && r2 === 'sent' && a.cardsWithId('n-1').length === 1 && a.get('n-1') === null && !!a.get('b-x').deletedAt && a.get('n-2')?.origin === 'journal', `resend: ${r1}; next: ${r2}; deleted Board still deleted=${!!a.get('b-x').deletedAt}; next note page=${a.get('n-2')?.origin}`];
//> });
//>
//>
const notesOf = (a) => a.boards().filter((b) => (b.boxes || []).some((x) => x.systemKind === 'notes'));
const cardOf = (a, id) => notesOf(a).flatMap((b) => b.boxes).find((x) => x.id === id) ?? null;
const atDesk = (a, id, change, now) => { const b = notesOf(a).find((r) => r.boxes.some((x) => x.id === id)); if (b) a.put('journalEntries', { ...b, updatedAt: now, boxes: b.boxes.map((x) => (x.id === id ? change(x) : x)) }); };

await scenario('MJ-NEW an unfiled note is a Card in Notes: the note id, her words, made when she wrote it, and no Page', async () => {
  const a = makeAccount(); const m = await phone(a);
  const r = await sends(m, note('n-1', 'A title\nfirst thought'));
  const c = cardOf(a, 'n-1');
  return [r === 'sent' && c?.kind === 'text' && c.text === 'A title\nfirst thought' && c.madeAt === T0 && a.get('n-1') === null && notesOf(a).length === 1 && a.boards().length === 1 && pagesOf(a).length === 0,
    `${r}; card=${JSON.stringify(c)} boards=${a.boards().length} pages=${pagesOf(a).length}`];
});

await scenario('MJ-EACH two notes are two Cards on the one Notes Board', async () => {
  const a = makeAccount(); const m = await phone(a);
  await sends(m, note('n-1', 'one')); const r = await sends(m, note('n-2', 'two'));
  return [r === 'sent' && !!cardOf(a, 'n-1') && !!cardOf(a, 'n-2') && notesOf(a).length === 1 && pagesOf(a).length === 0, `${r}; notes boards=${notesOf(a).length} pages=${pagesOf(a).length}`];
});

await scenario('MJ-OLD-MOBILE her old Mobile Board is left as it is by an unfiled note; a note she addresses to it still makes a Card there', async () => {
  const a = makeAccount(); a.put('journalEntries', board('b-desk', 'Mobile'));
  const m = await phone(a);
  const r1 = await sends(m, note('n-1', 'unfiled'));
  const untouched = a.get('b-desk').boxes.length === 0 && a.get('b-desk').updatedAt === T0;
  const r2 = await sends(m, note('n-2', 'on that board', { kind: 'board', id: 'b-desk' }));
  const cards = a.get('b-desk').boxes.map((b) => b.id).join();
  return [r1 === 'sent' && r2 === 'sent' && untouched && cards === 'n-2' && !!cardOf(a, 'n-1') && !cardOf(a, 'n-2') && a.boards().length === 2, `${r1} / ${r2}; untouched=${untouched} cards=${cards}`];
});

await scenario('MJ-GONE a note whose Board was deleted at the desk is a Card in Notes', async () => {
  const a = makeAccount(); a.put('journalEntries', board('b-x', 'Chapter notes'));
  const m = await phone(a);
  await sends(m, note('n-0', 'seen while it lived', { kind: 'board', id: 'b-x' }));
  const now = await later();
  a.put('journalEntries', { ...a.get('b-x'), deletedAt: now, updatedAt: now });
  const r = await sends(m, note('n-1', 'after it went', { kind: 'board', id: 'b-x' }));
  return [r === 'sent' && !!cardOf(a, 'n-1') && !!a.get('b-x').deletedAt && a.get('b-x').boxes.map((b) => b.id).join() === 'n-0', `${r}; note=${!!cardOf(a, 'n-1')}; deleted Board still deleted=${!!a.get('b-x').deletedAt}`];
});

await scenario('MJ-ASK a note is sent without downloading the account; the account is asked yes or no', async () => {
  const a = makeAccount(); const m = await phone(a);
  await sends(m, note('n-0', 'the phone has now synced'));
  a.wholeReads = 0; a.asked = 0;
  const r = await sends(m, note('n-1', 'x'));
  return [r === 'sent' && a.wholeReads === 0 && a.asked >= 1 && !!cardOf(a, 'n-1'), `${r}; whole-account downloads=${a.wholeReads} asked=${a.asked}`];
});

await scenario('MJ-LOSTACK the answer was lost and she edited the note at the desk: the resend adds nothing and keeps her edit', async () => {
  const a = makeAccount(); const m = await phone(a);
  a.dropAfterPush = true;
  const r1 = await sends(m, note('n-1', 'x'));
  const now = await later();
  atDesk(a, 'n-1', (x) => ({ ...x, text: 'edited at the desk', updatedAt: now }), now);
  await wait(5);
  const r2 = await sends(m, note('n-1', 'x'));
  return [r2 === 'sent' && a.cardsWithId('n-1').length === 1 && cardOf(a, 'n-1')?.text === 'edited at the desk' && pagesOf(a).length === 0, `first: ${r1}; resend: ${r2}; words=${cardOf(a, 'n-1')?.text}`];
});

await scenario('MJ-DELETED the answer was lost and she deleted the note: the resend leaves it deleted', async () => {
  const a = makeAccount(); const m = await phone(a);
  a.dropAfterPush = true;
  await sends(m, note('n-1', 'x'));
  const now = await later();
  atDesk(a, 'n-1', (x) => ({ ...x, deletedAt: now, updatedAt: now }), now);
  await wait(5);
  const r = await sends(m, note('n-1', 'x'));
  return [r === 'sent' && a.cardsWithId('n-1').length === 1 && !!cardOf(a, 'n-1')?.deletedAt && pagesOf(a).length === 0, `${r}; deleted=${!!cardOf(a, 'n-1')?.deletedAt}`];
});

await scenario('MJ-PURGED the answer was lost and she deleted the note for good: it is not brought back', async () => {
  const a = makeAccount(); const m = await phone(a);
  a.dropAfterPush = true;
  await sends(m, note('n-1', 'x'));
  const now = await later();
  atDesk(a, 'n-1', (x) => ({ id: x.id, kind: x.kind, x: 0, y: 0, w: 0, h: 0, z: 0, purgedAt: now }), now);
  await wait(5);
  const r = await sends(m, note('n-1', 'x'));
  return [r === 'sent' && a.cardsWithId('n-1').length === 1 && !!cardOf(a, 'n-1')?.purgedAt && !cardOf(a, 'n-1')?.text && pagesOf(a).length === 0, `${r}; card=${JSON.stringify(cardOf(a, 'n-1'))}`];
});

await scenario('MJ-STALE the push failed: the resend lands one note', async () => {
  const a = makeAccount(); const m = await phone(a);
  a.failPush = true;
  const r1 = await sends(m, note('n-1', 'x'));
  a.failPush = false;
  await wait(5);
  const r2 = await sends(m, note('n-1', 'x'));
  return [r1.startsWith('waits') && r2 === 'sent' && a.cardsWithId('n-1').length === 1 && !!cardOf(a, 'n-1'), `first: ${r1}; resend: ${r2}; cards=${a.cardsWithId('n-1').length}`];
});

await scenario('MJ-STALE-GONE the push failed, then she deleted that Board: it stays deleted and the note is a Card in Notes', async () => {
  const a = makeAccount(); a.put('journalEntries', board('b-x', 'Chapter notes'));
  const m = await phone(a);
  a.failPush = true;
  await sends(m, note('n-1', 'x', { kind: 'board', id: 'b-x' }));
  a.failPush = false;
  const now = await later();
  a.put('journalEntries', { ...a.get('b-x'), deletedAt: now, updatedAt: now });
  await wait(5);
  const r = await sends(m, note('n-1', 'x', { kind: 'board', id: 'b-x' }));
  return [r === 'sent' && !!a.get('b-x').deletedAt && a.cardsWithId('n-1').length === 1 && !!cardOf(a, 'n-1'), `${r}; deleted Board still deleted=${!!a.get('b-x').deletedAt}; in Notes=${!!cardOf(a, 'n-1')}`];
});

await scenario('MJ-LOSTACK-GONE answer lost, then she deleted the Board: nothing is added again, and the next note leaves it deleted', async () => {
  const a = makeAccount(); a.put('journalEntries', board('b-x', 'Chapter notes'));
  const m = await phone(a);
  await sends(m, note('n-0', 'x', { kind: 'board', id: 'b-x' }));
  await wait(5);
  a.dropAfterPush = true;
  await sends(m, note('n-1', 'x', { kind: 'board', id: 'b-x' }));
  const now = await later();
  a.put('journalEntries', { ...a.get('b-x'), deletedAt: now, updatedAt: now });
  await wait(5);
  const r1 = await sends(m, note('n-1', 'x', { kind: 'board', id: 'b-x' }));
  await wait(5);
  const r2 = await sends(m, note('n-2', 'x', { kind: 'board', id: 'b-x' }));
  return [r1 === 'sent' && r2 === 'sent' && a.cardsWithId('n-1').length === 1 && !cardOf(a, 'n-1') && !!a.get('b-x').deletedAt && !!cardOf(a, 'n-2'), `resend: ${r1}; next: ${r2}; deleted Board still deleted=${!!a.get('b-x').deletedAt}; next note in Notes=${!!cardOf(a, 'n-2')}`];
});

// PARKED (HARNESS_PARKED=1): the scenarios retired above (each kept verbatim as comments where it stood); a record reads its live successor's own verdict.
if (process.env.HARNESS_PARKED === '1') {
  const green = (name) => checks.some((c) => c.name.startsWith(name + ' ') && c.pass);
  ok("PARKED (was \"MB-NEW no Mobile Board: the note makes one in Unfiled, with only the keys a loose Board born at the desk carries\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: the Journal takes an unfiled note); live successor: MJ-NEW", green('MJ-NEW'));
  ok("PARKED (was \"MB-SAME the next note lands on the same Board\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: the Journal takes an unfiled note); live successor: MJ-EACH", green('MJ-EACH'));
  ok("PARKED (was \"MB-RENAME she renames it: the next note makes a new Mobile Board\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: the Journal takes an unfiled note); live successor: MJ-OLD-MOBILE", green('MJ-OLD-MOBILE'));
  ok("PARKED (was \"MB-EARLIEST two Boards named Mobile: the note goes to the earliest-made\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: the Journal takes an unfiled note); live successor: MJ-OLD-MOBILE", green('MJ-OLD-MOBILE'));
  ok("PARKED (was \"MB-CASE \"mobile\" and \"Mobile ideas\" are not matched\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: the Journal takes an unfiled note); live successor: MJ-OLD-MOBILE", green('MJ-OLD-MOBILE'));
  ok("PARKED (was \"MB-TRIM \"  Mobile  \" is matched (spaces trimmed)\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: the Journal takes an unfiled note); live successor: MJ-OLD-MOBILE", green('MJ-OLD-MOBILE'));
  ok("PARKED (was \"MB-ELSEWHERE a Mobile Board filed in a Doc, in the Notebook, or deleted is not \"in Unfiled\"\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: the Journal takes an unfiled note); live successor: MJ-OLD-MOBILE", green('MJ-OLD-MOBILE'));
  ok("PARKED (was \"MB-GONE a note whose Board was deleted at the desk goes to Mobile\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: the Journal takes an unfiled note); live successor: MJ-GONE", green('MJ-GONE'));
  ok("PARKED (was \"MB-THEIRS the account already holds a Mobile Board this phone never saw: no second one\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: the Journal takes an unfiled note); live successor: MJ-OLD-MOBILE", green('MJ-OLD-MOBILE'));
  ok("PARKED (was \"MB-LOSTACK the account took it, the answer was lost, she renames the Board: the resend adds nothing\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: the Journal takes an unfiled note); live successor: MJ-LOSTACK", green('MJ-LOSTACK'));
  ok("PARKED (was \"MB-STALE-GONE the push failed, then she deleted that Board: it stays deleted and the note goes to Mobile\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: the Journal takes an unfiled note); live successor: MJ-STALE-GONE", green('MJ-STALE-GONE'));
  ok("PARKED (was \"MB-STALE-RENAME the push failed, then she renamed that Board: her name stays and there is one Card\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: the Journal takes an unfiled note); live successor: MJ-STALE", green('MJ-STALE'));
  ok("PARKED (was \"MB-ASK a note is sent without downloading the account; the account is asked yes or no\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: the Journal takes an unfiled note); live successor: MJ-ASK", green('MJ-ASK'));
  ok("PARKED (was \"MB-ASK-THEIRS a Mobile Board made at the desk since the last sync is still the one used\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: the Journal takes an unfiled note); live successor: MJ-OLD-MOBILE", green('MJ-OLD-MOBILE'));
  ok("PARKED (was \"MB-LOSTACK-GONE answer lost, then she deleted the Board: the resend adds nothing and the next note leaves it deleted\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: the Journal takes an unfiled note); live successor: MJ-LOSTACK-GONE", green('MJ-LOSTACK-GONE'));
}

const bad = checks.filter((c) => !c.pass);
for (const c of checks) console.log((c.pass ? 'PASS ' : 'FAIL ') + c.name + (c.detail ? '  [' + c.detail + ']' : ''));
console.log(`\n${checks.length - bad.length}/${checks.length} pass`);
console.log(`MOBILE-BOARD VERIFY: ${bad.length ? 'FAIL' : 'PASS'} (${checks.length} checks)`);
process.exit(bad.length ? 1 : 0);
