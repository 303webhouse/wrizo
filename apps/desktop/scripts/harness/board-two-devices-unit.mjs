// TRUST - ONE BOARD, TWO DEVICES (the Notes build, slice 0 line 2; Fable, Dec 16, 6:29 pm: "a merged Board is stamped newer, red first, line 2 on two devices"). A Board is one saved record with its Cards inside it, and the account takes a
// push only if it is newer. A Card written on a device that had not yet seen the other device's save was refused by the account, and dropped from its own device by the next pull. BROWSERLESS: two copies of the real store/persistence.ts and
// store/sync.ts, each with its own storage, against a stand-in account that keeps the server's own rule (a push is stored only when its time is newer) and hands Cards back with their keys reordered, as Postgres jsonb does.
//   C0  CONTROL: with both online and taking turns, a Card made on one is on the other
//   B1  she adds a Card offline on the desk; meanwhile the phone adds one and saves: after both are back, the account and both devices have both Cards
//   B2  the other way round in time: the phone's Card is the older one and reaches the account last
//   B3  as B1, with the app closed and opened again on the desk before it is back online
//   B4  the phone rewrote an old Card while the desk was offline adding one: the rewrite stands, and the new Card is there
//   B5  the desk rewrote an old Card offline while the phone added one: the rewrite arrives, and so does the phone's Card
//   B6  the desk deleted a Card offline while the phone added one: it stays deleted, and the phone's Card is there
//   B7  the same when the Card was taken off outright, with no tombstone: it does not come back
//   B8  CONTROL: the phone put the Board itself in the Trash while the desk was offline adding a Card: this fix does not reach it. The Board stays in the Trash on the account and nothing is pushed into it
//   B9  both rewrote the same Card: the account and both devices end with the same words
//   B10 once they agree, they are quiet: further rounds store nothing
//   B11 the phone saved a Card first and the desk, offline since before it, added one later: the desk's push is the newer one and must not take the phone's Card away
//   B12 the phone moved the Board into a Project while the desk was offline adding a Card: the move stands, and the Card is there
// Run: node scripts/harness/board-two-devices-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 700)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const res = await build({
  stdin: { contents: "export * from './store/persistence';\nexport { syncOnce, stopSync } from './store/sync';", resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
});
const code = res.outputFiles[0].text;

globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/' };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
const storage = (map) => ({
  getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(),
  key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; },
});

// ---- the stand-in account: the server's rule, and jsonb's habit with keys
const jsonb = (v) => (Array.isArray(v) ? v.map(jsonb) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort((a, b) => a.length - b.length || (a < b ? -1 : 1)).map((k) => [k, jsonb(v[k])])) : v);
let rows = new Map(), tick = 0, stored = 0;
const at = () => { tick += 1; return new Date(Date.UTC(2026, 0, 1) + tick).toISOString(); };
let online = true;
globalThis.fetch = async (url, init) => {
  if (!online) throw new TypeError('offline');
  if (!String(url).includes('/api/sync')) return new Response('{}', { status: 404 });
  const body = JSON.parse(init.body);
  for (const rec of body.push?.journalEntries ?? []) {
    const row = rows.get(rec.id);
    if (!row || rec.updatedAt > row.rec.updatedAt) { rows.set(rec.id, { rec: jsonb(JSON.parse(J(rec))), at: at() }); stored += 1; }
  }
  const since = body.lastSyncAt;
  const pulled = body.pull === false ? [] : [...rows.values()].filter((r) => since === null || r.at > since).map((r) => JSON.parse(J(r.rec)));
  return new Response(J({ pull: { journalEntries: pulled }, serverTime: at() }), { status: 200, headers: { 'Content-Type': 'application/json' } });
};

// ---- a device: its own copy of the app's store, and its own storage
let nonce = 0;
async function device(map = new Map()) {
  nonce += 1;
  globalThis.localStorage = storage(map);
  const m = await import('data:text/javascript;base64,' + Buffer.from(`export const __n = ${nonce};\n` + code).toString('base64'));
  const d = { map, m };
  d.on = () => { globalThis.localStorage = storage(map); return m; };
  d.sync = async (isOnline = true) => {
    d.on(); online = isOnline;
    await m.syncOnce();
    m.stopSync();   // no retry timer may fire while the other device has the storage
    m.flushNow();
    online = true;
    await sleep(15);
  };
  d.edit = async (fn) => {
    d.on();
    const e = m.getJournalEntry('b');
    m.saveJournalEntry({ ...e, boxes: fn(e.boxes ?? []) });
    m.flushNow();
    await sleep(15);
  };
  return d;
}
const card = (id, text = id) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text });
const add = (id) => (boxes) => boxes.concat([card(id)]);
const rewrite = (id, text) => (boxes) => boxes.map((b) => (b.id === id ? { ...b, text } : b));
const wordsIn = (boxes) => (boxes ?? []).filter((b) => b.kind === 'text' && !b.deletedAt && !b.purgedAt).map((b) => b.text).sort().join(' + ');
const account = () => wordsIn(rows.get('b')?.rec.boxes);
const on = (d) => { d.on(); return wordsIn(d.m.getJournalEntryIncludingDeleted('b')?.boxes); };
const all = (A, B) => ({ account: account(), desk: on(A), phone: on(B) });
const allAre = (A, B, want) => { const s = all(A, B); return s.account === want && s.desk === want && s.phone === want; };
async function settle(A, B) { for (let i = 0; i < 3; i += 1) { await A.sync(); await B.sync(); } }
async function start() {
  rows = new Map(); stored = 0;
  const A = await device();
  A.on();
  A.m.createJournalPage({ id: 'b', text: 'Notes', pageType: 'board', origin: null, source: null, boxes: [card('old', 'old'), card('other', 'other')] });
  A.m.flushNow();
  await sleep(15);
  await A.sync();
  const B = await device();
  await B.sync();
  await settle(A, B);
  return { A, B };
}
const run = async (name, fn) => { try { await fn(name); } catch (e) { ok(name + ': the scenario ran to the end', false, String(e && e.stack || e).slice(0, 600)); } };

await run('C0', async () => {
  const { A, B } = await start();
  await A.edit(add('desk')); await A.sync(); await B.sync();
  ok('C0: online and taking turns, a Card made on the desk is on the phone', allAre(A, B, 'desk + old + other'), all(A, B));
});
await run('B1', async () => {
  const { A, B } = await start();
  await A.edit(add('desk')); await A.sync(false);
  await B.edit(add('phone')); await B.sync();
  await settle(A, B);
  ok('B1: a Card added offline on the desk and one added meanwhile on the phone are both on the account and on both devices', allAre(A, B, 'desk + old + other + phone'), all(A, B));
});
await run('B2', async () => {
  const { A, B } = await start();
  await B.edit(add('phone')); await B.sync(false);
  await A.edit(add('desk')); await A.sync();
  await B.sync();
  await settle(A, B);
  ok('B2: the same when the phone\'s Card is the older one and reaches the account last', allAre(A, B, 'desk + old + other + phone'), all(A, B));
});
await run('B3', async () => {
  let { A, B } = await start();
  await A.edit(add('desk')); await A.sync(false);
  await B.edit(add('phone')); await B.sync();
  A = await device(A.map);
  await settle(A, B);
  ok('B3: the same with the app closed and opened again on the desk before it is back online', allAre(A, B, 'desk + old + other + phone'), all(A, B));
});
await run('B4', async () => {
  const { A, B } = await start();
  await A.edit(add('desk')); await A.sync(false);
  await B.edit(rewrite('old', 'rewritten on the phone')); await B.sync();
  await settle(A, B);
  ok('B4: a Card the phone rewrote keeps the phone\'s words, and the desk\'s new Card is there', allAre(A, B, 'desk + other + rewritten on the phone'), all(A, B));
});
await run('B5', async () => {
  const { A, B } = await start();
  await A.edit(rewrite('old', 'rewritten at the desk')); await A.sync(false);
  await B.edit(add('phone')); await B.sync();
  await settle(A, B);
  ok('B5: a Card the desk rewrote offline arrives with its words, and so does the phone\'s new Card', allAre(A, B, 'other + phone + rewritten at the desk'), all(A, B));
});
await run('B6', async () => {
  const { A, B } = await start();
  const now = new Date().toISOString();
  await A.edit((bs) => bs.map((b) => (b.id === 'old' ? { ...b, deletedAt: now, updatedAt: now } : b))); await A.sync(false);
  await B.edit(add('phone')); await B.sync();
  await settle(A, B);
  ok('B6: a Card deleted offline stays deleted, and the phone\'s new Card is there', allAre(A, B, 'other + phone'), all(A, B));
});
await run('B7', async () => {
  const { A, B } = await start();
  await A.edit((bs) => bs.filter((b) => b.id !== 'old')); await A.sync(false);
  await B.edit(add('phone')); await B.sync();
  await settle(A, B);
  ok('B7: a Card taken off outright, with no tombstone, does not come back, and the phone\'s new Card is there', allAre(A, B, 'other + phone'), all(A, B));
});
await run('B8', async () => {
  const { A, B } = await start();
  await A.edit(add('desk')); await A.sync(false);
  B.on(); B.m.softDeleteEntry('b'); B.m.flushNow(); await sleep(15); await B.sync();
  await settle(A, B);
  A.on();
  const s = { ...all(A, B), accountDeleted: !!rows.get('b')?.rec.deletedAt };
  ok('B8: a Board the phone put in the Trash stays there on the account, and nothing is pushed into it', s.accountDeleted && s.account === 'old + other', s);
});
await run('B9', async () => {
  const { A, B } = await start();
  await A.edit(rewrite('old', 'the desk says')); await A.sync(false);
  await B.edit(rewrite('old', 'the phone says')); await B.sync();
  await settle(A, B);
  const s = all(A, B);
  // PARKED, verbatim: ok('B9: both rewrote one Card: the account and both devices end with the same words', s.account === s.desk && s.desk === s.phone && /^(the desk says|the phone says) \+ other$|^other \+ (the desk says|the phone says)$/.test(s.account), s);
  // SUCCESSOR (FIX, Dec 24; Fable's yes to line 9, 4:53: one Card changed on both sides keeps both, hers first): the same words everywhere, and neither side's are dropped
  ok('B9 [successor]: both rewrote one Card: the account and both devices end with the same words, and both sides\u2019 are in it', s.account === s.desk && s.desk === s.phone && s.account.includes('the desk says') && s.account.includes('the phone says') && s.account.split('the desk says').length === 2 && s.account.split('the phone says').length === 2, s);
});
await run('B10', async () => {
  const { A, B } = await start();
  await A.edit(add('desk')); await A.sync(false);
  await B.edit(add('phone')); await B.sync();
  await settle(A, B);
  const before = stored;
  for (let i = 0; i < 3; i += 1) await settle(A, B);
  ok('B10: once they have settled they are quiet: eighteen more rounds store nothing', stored === before, { stored: stored - before });
});
await run('B11', async () => {
  const { A, B } = await start();
  await B.edit(add('phone')); await B.sync();
  await A.edit(add('desk')); await A.sync();
  await settle(A, B);
  ok('B11: a Card added offline AFTER the phone saved is the newer push, and the phone\'s Card is still there', allAre(A, B, 'desk + old + other + phone'), all(A, B));
});
await run('B12', async () => {
  const { A, B } = await start();
  await A.edit(add('desk')); await A.sync(false);
  B.on(); B.m.saveJournalEntry({ ...B.m.getJournalEntry('b'), projectId: 'a-project' }); B.m.flushNow(); await sleep(15); await B.sync();
  await settle(A, B);
  A.on();
  const s = { ...all(A, B), accountIn: rows.get('b')?.rec.projectId ?? null, deskIn: A.m.getJournalEntry('b')?.projectId ?? null };
  ok('B12: a Board the phone moved into a Project stays there, with the Card the desk added offline', s.accountIn === 'a-project' && s.deskIn === 'a-project' && s.account === 'desk + old + other' && s.desk === s.account && s.phone === s.account, s);
});

console.log(fails ? `\nBOARD-TWO-DEVICES VERIFY: FAIL - ${fails}/${count} failed` : `\nBOARD-TWO-DEVICES VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
