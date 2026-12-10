// THE CARD-BY-CARD MERGE (TRUST; Fable, Dec 5, 4:57 am): store/boardMerge.ts, one pure function, wired to nothing until Nick picks A or B.
// A: `base` is the Board's boxes as this device last synced them. B: no `base`; removal marks and Card change times. The same function takes both.
// Browserless. Run: node scripts/harness/board-merge-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, '..', '..', 'src');
const require = createRequire(path.join(SRC, '..', 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');

let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

let nonce = 0;
async function load(mutate) {
  const out = await build({
    stdin: { contents: "export { mergeBoardCards } from './store/boardMerge';", resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
    plugins: mutate ? [{ name: 'mutate', setup(b) {
      b.onLoad({ filter: /boardMerge\.ts$/ }, (a) => ({ contents: mutate(fs.readFileSync(a.path, 'utf8').replace(/\r\n?/g, '\n')), loader: 'ts' }));
    } }] : [],
  });
  nonce += 1;
  return (await import('data:text/javascript;base64,' + Buffer.from(`${out.outputFiles[0].text}\n// ${nonce}`).toString('base64'))).mergeBoardCards;
}

const T1 = '2026-04-01T00:00:00.000Z', T2 = '2026-04-02T00:00:00.000Z', T3 = '2026-04-03T00:00:00.000Z';
const card = (id, over = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: id, ...over });
const line = (id, a, b) => ({ id, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 2, connA: a, connB: b });
const pin = (id, entryId) => ({ id, kind: 'page-pin', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, entryId });
const meta = (id, over = {}) => ({ id, kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, ...over });
const ids = (list) => list.map((b) => b.id).sort().join(',');
const one = (list, id) => list.find((b) => b.id === id);

const run = (merge, mine, theirs, base, newer = 'mine') => merge({ mine, theirs, base, newer });
// a Card-field definition, shape A: a connection with no ends
const def = (id, over = {}) => ({ id, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id: `kind-${id}` }, ...over });
// the merge the sync uses today (store/boxTombstones.ts), for the same entries
const today = await (async () => {
  const out = await build({ stdin: { contents: "export { mergeBoxLists, liveBoxes } from './store/boxTombstones';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
  return import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
})();

// each case: [name, (merge) => [passed, what it got]]
const CASES = [
  // ---- B: marks and Card times, no kept copy
  ['B1 a Card only one side holds is kept, either side', (m) => { const r = run(m, [card('a'), card('mine')], [card('a'), card('theirs')]); return [ids(r) === 'a,mine,theirs', ids(r)]; }],
  ['B2 both hold it: the greater Card time wins, whichever record is newer', (m) => { const r = run(m, [card('a', { text: 'old', updatedAt: T1 })], [card('a', { text: 'new', updatedAt: T2 })]); return [one(r, 'a').text === 'new', r]; }],
  ['B3 both without a time: the newer record\'s copy', (m) => { const r = [run(m, [card('a', { x: 0.4 })], [card('a')], null, 'mine'), run(m, [card('a', { x: 0.4 })], [card('a')], null, 'theirs')]; return [one(r[0], 'a').x === 0.4 && one(r[1], 'a').x === 0.1, r]; }],
  ['B4 a removal mark newer than the other side\'s change stands', (m) => { const r = run(m, [card('a', { updatedAt: T2 })], [card('a', { deletedAt: T3, updatedAt: T3 })]); return [!!one(r, 'a').deletedAt, r]; }],
  ['B5 a change newer than the mark keeps the Card', (m) => { const r = run(m, [card('a', { text: 'later', updatedAt: T3 })], [card('a', { deletedAt: T2, updatedAt: T2 })]); return [!one(r, 'a').deletedAt && one(r, 'a').text === 'later', r]; }],
  ['B6 a permanent delete is final', (m) => { const gone = card('a', { text: undefined, purgedAt: T1 }); const r = [run(m, [card('a', { updatedAt: T3 })], [gone]), run(m, [gone], [card('a', { updatedAt: T3 })])]; return [!!one(r[0], 'a').purgedAt && !!one(r[1], 'a').purgedAt, r]; }],
  // ---- A: the kept copy
  ['A1 added on either side is kept', (m) => { const r = run(m, [card('a'), card('mine')], [card('a'), card('theirs')], [card('a')]); return [ids(r) === 'a,mine,theirs', ids(r)]; }],
  ['A2 removed here with no mark stays removed (a blank Card, a line, a pin)', (m) => { const base = [card('a'), card('b'), line('l', 'a', 'b'), pin('p', 'page-1'), card('blank', { text: '' })]; const r = run(m, [card('a'), card('b')], base, base); return [ids(r) === 'a,b', ids(r)]; }],
  ['A3 removed there with no mark stays removed', (m) => { const base = [card('a'), card('b'), line('l', 'a', 'b')]; const r = run(m, base, [card('a'), card('b')], base, 'mine'); return [ids(r) === 'a,b', ids(r)]; }],
  ['A4 removed on one side, changed on the other: the changed Card is kept', (m) => { const r = run(m, [card('a', { text: 'rewritten' })], [], [card('a')]); return [one(r, 'a')?.text === 'rewritten', r]; }],
  ['A5 changed only there: theirs, though this record is newer and no Card has a time', (m) => { const r = run(m, [card('a'), card('b', { x: 0.5 })], [card('a', { text: 'from the phone' }), card('b')], [card('a'), card('b')], 'mine'); return [one(r, 'a').text === 'from the phone' && one(r, 'b').x === 0.5, r]; }],
  ['A6 changed only here: mine, though the other record is newer', (m) => { const r = run(m, [card('a', { x: 0.5 })], [card('a')], [card('a')], 'theirs'); return [one(r, 'a').x === 0.5, r]; }],
  ['A7 both changed, no times: the newer record\'s copy', (m) => { const r = run(m, [card('a', { text: 'here' })], [card('a', { text: 'there' })], [card('a')], 'theirs'); return [one(r, 'a').text === 'there', r]; }],
  ['A8 the same Card with its keys in another order (the account\'s jsonb) is not a change', (m) => { const reordered = { text: 'a', z: 1, h: 0.1, w: 0.2, y: 0.1, x: 0.1, kind: 'text', id: 'a' }; const r = run(m, [card('a', { x: 0.5 })], [reordered], [card('a')], 'theirs'); return [one(r, 'a').x === 0.5, r]; }],
  ['A9 both changed and both newly stamped: the greater time', (m) => { const r = run(m, [card('a', { text: 'here', updatedAt: T3 })], [card('a', { text: 'there', updatedAt: T2 })], [card('a', { updatedAt: T1 })], 'theirs'); return [one(r, 'a').text === 'here', r]; }],
  ['A10 a removal mark is never dropped, even when the other copy lacks the box', (m) => { const dead = card('a', { deletedAt: T2, updatedAt: T2 }); const r = run(m, [dead], [], [dead]); return [!!one(r, 'a')?.deletedAt, r]; }],
  // ---- made twice, once on each side
  ['D1 one board-meta only', (m) => { const r = run(m, [meta('m1', { updatedAt: T1 })], [meta('m2', { updatedAt: T2 })]); return [ids(r) === 'm2', ids(r)]; }],
  ['D2 the same two Cards joined on both sides: one line', (m) => { const both = [card('a'), card('b')]; const r = run(m, [...both, line('l1', 'a', 'b')], [...both, line('l2', 'b', 'a')], both); return [ids(r) === 'a,b,l1', ids(r)]; }],
  ['D3 the same Page pinned on both sides: one pin', (m) => { const r = run(m, [pin('p1', 'page-1')], [pin('p2', 'page-1')], [], 'theirs'); return [ids(r) === 'p2', ids(r)]; }],
  ['D4 two pins of one Page already on one side both stay', (m) => { const two = [pin('p1', 'page-1'), pin('p2', 'page-1')]; const r = run(m, two, two, two); return [ids(r) === 'p1,p2', ids(r)]; }],
  // ---- a definition with no ends (Card fields, shape A) is an entry like any other, by its id
  ['E1 two definitions, one made on each side, are both kept (A and B)', (m) => { const r = [run(m, [def('d1')], [def('d2')], [], 'mine'), run(m, [def('d1')], [def('d2')], [], 'theirs'), run(m, [def('d1')], [def('d2')])]; return [r.every((x) => ids(x) === 'd1,d2'), r.map(ids)]; }],
  ['E2 one id on both sides is one entry, the greater time (A and B)', (m) => { const r = [run(m, [def('d', { n: 'old', updatedAt: T1 })], [def('d', { n: 'new', updatedAt: T2 })], [def('d')], 'mine'), run(m, [def('d', { n: 'old', updatedAt: T1 })], [def('d', { n: 'new', updatedAt: T2 })])]; return [r.every((x) => x.length === 1 && x[0].n === 'new'), r]; }],
  ['E3 today\'s merge: by id, one per id, the greater time; a new one only the losing side has goes, as a new Card does', () => { const both = today.mergeBoxLists([def('d', { n: 'old', updatedAt: T1 })], [def('d', { n: 'new', updatedAt: T2 })]); const mix = today.mergeBoxLists([def('d1'), def('d2')], [def('d1'), def('d3'), card('c3')]); return [both.length === 1 && both[0].n === 'new' && ids(mix) === 'd1,d2' && ids(today.liveBoxes(mix)) === 'd1,d2', [both, ids(mix)]]; }],
  // ---- the function itself
  ['F1 the newer record\'s order, the other side\'s extras after it', (m) => { const r = run(m, [card('c'), card('a')], [card('a'), card('z'), card('c')], null, 'theirs'); const s = run(m, [card('c'), card('a')], [card('a'), card('z'), card('c')], null, 'mine'); return [r.map((b) => b.id).join() === 'a,z,c' && s.map((b) => b.id).join() === 'c,a,z', [r.map((b) => b.id), s.map((b) => b.id)]]; }],
  ['F2 nothing handed in is changed', (m) => { const mine = [card('a'), meta('m1')], theirs = [card('b'), meta('m2')], base = [card('a')]; const before = structuredClone([mine, theirs, base]); run(m, mine, theirs, base); return [isDeepStrictEqual([mine, theirs, base], before), [mine, theirs, base]]; }],
];

// a mutant must land (its anchor is in the source) and turn the named check red
const MUTANTS = [
  ['A2', 'a removal read off the kept copy is ignored', 'if (!isHiddenSelf(only) && was && same(only, was)) continue;', ''],
  ['A8', 'Cards are compared as written text, key order and all', 'const same = (a: Box, b: Box): boolean => canon(a) === canon(b);', 'const same = (a: Box, b: Box): boolean => JSON.stringify(a) === JSON.stringify(b);'],
  ['D2', 'lines made twice are both kept', "if (b.kind === 'connection' && (b.connA || b.connB)) return 'line:' + [b.connA, b.connB].sort().join('|');", ''],
  ['E1', 'every line with no ends is one thing', "if (b.kind === 'connection' && (b.connA || b.connB)) return 'line:' + [b.connA, b.connB].sort().join('|');", "if (b.kind === 'connection') return 'line:' + [b.connA, b.connB].sort().join('|');"],
];

try {
  const merge = await load();
  for (const [name, fn] of CASES) {
    try { const [pass, got] = fn(merge); ok(name, pass, got); } catch (e) { ok(name, false, String(e?.message ?? e)); }
  }
  for (const [id, what, from, to] of MUTANTS) {
    const broken = await load((src) => { if (!src.includes(from)) throw new Error('mutation anchor missing: ' + from); return src.replace(from, () => to); });
    const [, fn] = CASES.find(([name]) => name.startsWith(id + ' '));
    ok(`  mutant of "${id}" (${what}) lands and turns it red`, fn(broken)[0] === false);
  }
} catch (e) {
  ok('the merge function loads and the run reaches its end', false, String(e?.message ?? e).slice(0, 600));
}

console.log(`\nBOARD-MERGE-UNIT VERIFY: ${fails ? 'FAIL' : 'PASS'} (${count - fails}/${count} checks)`);
process.exit(fails ? 1 : 0);
