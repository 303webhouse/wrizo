// A ROW KEEPS ITS PLACE (Fable, Dec 24; CHAT 1's storage pair: project-room-live ORDER). The database hands rows back by their id, so after a restart everything made in one instant (a preset's three Boards, an import's
// Sections) stood in a chance order; the old keys kept the order they were made in. src/store/idbStore.ts puts a number beside the record in its row and takes it off as the row is read. Browserless, on the fake database.
//   P1  six rows of one instant, their ids backwards, are read back by a second start in the order they were made
//   P2  the number never leaves: not in a row that is read, not in the stored row a write is handed to compare with
//   P3  an edit keeps its place, and a row made after a restart stands last
//   P4  emptied, the places begin again
//   P5  what a reload caught before the database had it (src/store/writeAheadJournal.ts) comes back in the order it was written, whatever order the small store lists its keys in
//   MUTANTS  without the sort P1 is red; without its number P5 is
// Run: node apps/desktop/scripts/harness/storage-places-dec24.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { installFakeIndexedDB, resetFakeIndexedDB } from './fakeIndexedDB.mjs';

const here = dirname(fileURLToPath(import.meta.url)), desktop = join(here, '..', '..');
const { transform } = createRequire(createRequire(join(desktop, 'package.json')).resolve('vite'))('esbuild');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 500)}]`}`); };

const source = readFileSync(join(desktop, 'src/store/idbStore.ts'), 'utf8').split('\r\n').join('\n');
let nonce = 0;
/** A fresh start of the app's own file on the same database. */
async function start(change = (s) => s) {
  const { code } = await transform(`${change(source)}\nexport const start = ${(nonce += 1)};`, { loader: 'ts', format: 'esm' });
  return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
}
const STORES = ['journalEntries', 'marks'], AT = '2026-05-02T00:00:00.000Z';
const row = (id, more = {}) => ({ id, text: `Board ${id}`, createdAt: AT, updatedAt: AT, ...more });
const six = ['z', 'y', 'x', 'w', 'v', 'u'];
const ids = (rows) => rows.map((r) => r.id).join('');
const clean = (rows) => rows.every((r) => Object.keys(r).join() === Object.keys(row('a')).join());

async function run(change) {
  resetFakeIndexedDB(); installFakeIndexedDB(globalThis);
  const A = await start(change);
  await A.idbCommit(STORES, 'journalEntries', six.slice(0, 3).map((i) => row(i)));
  await A.idbCommit(STORES, 'journalEntries', six.slice(3).map((i) => row(i)));
  const B = await start(change);
  return { B, first: await B.idbGetAll(STORES, 'journalEntries') };
}

const { B, first } = await run();
ok('P1 six things made in one instant are read back by the next start in the order they were made', ids(first) === 'zyxwvu', ids(first));
const seen = [];
await B.idbCommit(STORES, 'journalEntries', [row('x', { text: 'changed' })], [], (held, mine) => { seen.push(held); return mine; });
const second = await B.idbGetAll(STORES, 'journalEntries');
ok('P2 the number never leaves the database: a row as read, and the stored row a write compares with, are the record alone', clean(first) && clean(second) && seen.length === 1 && clean(seen) && seen[0].text === 'Board x', { first: Object.keys(first[0]), seen });
const C = await start();
await C.idbGetAll(STORES, 'journalEntries');
await C.idbCommit(STORES, 'journalEntries', [row('a')]);
const D = await start(), third = await D.idbGetAll(STORES, 'journalEntries');
ok('P3 an edit keeps its place, and a row made after a restart stands last', ids(second) === 'zyxwvu' && second[2].text === 'changed' && ids(third) === 'zyxwvua', [ids(second), ids(third)]);
await D.idbClear(STORES, 'journalEntries');
await D.idbCommit(STORES, 'journalEntries', [row('m'), row('b')]);
const E = await start(), fourth = await E.idbGetAll(STORES, 'journalEntries');
ok('P4 emptied, the places begin again', ids(fourth) === 'mb', ids(fourth));
const SORT = "rows.sort((a, b) => (a[PLACE] ?? 0) - (b[PLACE] ?? 0) || (a.createdAt ?? '').localeCompare(b.createdAt ?? ''));";
const mutant = source.includes(SORT) ? ids((await run((s) => s.replace(SORT, ''))).first) : 'anchor missing';
ok('MUTANT without the sort P1 is red', mutant === 'uvwxyz', mutant);

// P5: a small store that lists its keys as it likes (here by the letter)
const small = new Map();
globalThis.localStorage = { getItem: (k) => small.get(k) ?? null, setItem: (k, v) => { small.set(k, String(v)); }, removeItem: (k) => { small.delete(k); }, key: (i) => [...small.keys()].sort()[i] ?? null, get length() { return small.size; } };
const journal = readFileSync(join(desktop, 'src/store/writeAheadJournal.ts'), 'utf8').split('\r\n').join('\n');
async function caught(change = (s) => s) {
  small.clear();
  const { code } = await transform(`${change(journal)}\nexport const start = ${(nonce += 1)};`, { loader: 'ts', format: 'esm' });
  const J = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`), one = J.journalToken();
  for (const i of six) J.journalPut('journalEntries', row(i), one);
  J.journalPut('journalEntries', row('a'), J.journalToken());
  return Object.keys(J.journalReadAll().journalEntries).join('');
}
const kept = await caught();
ok('P5 what a reload caught before the database had it comes back in the order it was written', kept === 'zyxwvua', kept);
const unsorted = await caught((s) => s.split(', n: nth()').join(''));
ok('MUTANT without its number P5 is red', unsorted === 'auvwxyz', unsorted);

const bad = checks.filter((p) => !p).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nSTORAGE-PLACES PARKED: PASS (0 checks); HARNESS_PARKED=1 armed; nothing parked');   // new: it falsifies no prior assertion
console.log(bad ? `\nSTORAGE-PLACES VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nSTORAGE-PLACES VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
