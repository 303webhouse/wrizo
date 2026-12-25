// SCRIPT, HER INDEX: what is kept and how it is read (Fable, Dec 24: links-web-index-brief-dec24.md, section D). The real store/bookIndex.ts and store/carryIndex.ts are transpiled and run.
//   X1  whole words only; a word she typed in any capitals, a Card's name as the Card writes it; a possessive is the same name; each place once, in order
//   X2  a dropped mention stays dropped after she edits one side of it; with both sides changed it shows again
//   X3  two places with the same words round them are dropped one at a time; a Section split off keeps its drops
//   X4  Undo takes a drop back, and the newer press wins across devices
//   X5  add, rename, under (never under itself), see also, join (spellings and drops go with it, its sub-entries follow), take out and add again
//   X6  two devices: neither loses an entry or a drop the other never saw
//   X7  A to Z, what stands under an entry after it; page numbers as Chicago joins them
//   X8  nothing of her words is kept: no sentence, no count, no page in what is saved
//   X9  where a Project is merged, the winning copy takes what only the other holds, and is not stamped for the same Index in another order; a later shape is left alone
// Run: node scripts/harness/book-index-unit-dec24.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const read = (rel) => fs.readFileSync(new URL(rel, import.meta.url), 'utf8').split('\r\n').join('\n');
const load = (rel, mods = {}) => {
  const out = ts.transpileModule(read(rel), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', out)((p) => { if (p in mods) return mods[p]; throw new Error('unstubbed import ' + p); }, module.exports, module);
  return module.exports;
};
const NAMES = ['X1', 'X2', 'X3', 'X4', 'X5', 'X6', 'X7', 'X8', 'X9'];
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: J(detail) });
const step = (name, fn) => { try { fn(); } catch (e) { ok(name, false, String(e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)); } };
const T1 = '2026-12-24T01:00:00.000Z', T2 = '2026-12-24T02:00:00.000Z', T3 = '2026-12-24T03:00:00.000Z';

let B;
try { B = load('../../src/store/bookIndex.ts'); } catch (e) { ok('X0 the module loads', false, String(e.message || e)); }
if (B) {
  const secs = [{ id: 'c4', text: 'Herring in barrels, each relied on brine. Brine strong enough to float an egg. The brinery was shut.' }, { id: 'c6', text: 'The Dutch kept their catch in brine at sea, gutting on deck. Maren’s brine; maren, MAREN.' }];
  step('X1 whole words', () => {
    const typed = B.mentionsOf(['brine'], secs, true).map((m) => [m.section, m.found]);
    const name = B.mentionsOf(['Maren'], secs, false).map((m) => m.found);
    ok('X1 whole words only; a typed word in any capitals, a name as written or all in capitals; a possessive is the same name; in order',
      J(typed) === J([['c4', 'brine'], ['c4', 'Brine'], ['c6', 'brine'], ['c6', 'brine']]) && J(name) === J(['Maren', 'MAREN']), { typed, name });
  });
  const word = { term: 'brine', at: T1 };
  let index = { v: 1, entries: { w: word } };
  const found = B.mentionsOf(['brine'], secs, true);
  step('X2 a drop holds through an edit', () => {
    index = B.dropMention(index, 'w', found[2], T2);
    const gone = (sections) => { const m = B.mentionsOf(['brine'], sections, true); const d = B.droppedKeys(index.entries.w, m, sections); return m.map((x) => d.has(x.key)); };
    const before = gone(secs);
    const oneSide = gone([secs[0], { id: 'c6', text: 'At the quay they said it twice: the Dutch kept their catch in brine for a month. Maren’s brine; maren, MAREN.' }]);
    const bothSides = gone([secs[0], { id: 'c6', text: 'Nobody agrees what the word brine means to a cooper. Maren’s brine; maren, MAREN.' }]);
    ok('X2 a dropped mention stays dropped with one side changed, and shows again with both changed', J(before) === J([false, false, true, false]) && J(oneSide) === J([false, false, true, false]) && J(bothSides) === J([false, false, false, false]), { before, oneSide, bothSides });
  });
  step('X3 twins and a split', () => {
    const twins = [{ id: 's', text: 'Salt and water. Salt and water. Salt and water.' }];
    const m = B.mentionsOf(['and'], twins, true);
    let i = { v: 1, entries: { a: { term: 'and', at: T1 } } };
    i = B.dropMention(i, 'a', m[1], T2);
    const one = [...B.droppedKeys(i.entries.a, m, twins).keys()];
    const split = [{ id: 's2', text: twins[0].text }];
    const after = B.droppedKeys(i.entries.a, B.mentionsOf(['and'], split, true), split).size;
    ok('X3 of three places with the same words round them one is dropped, and only one; its Section gone, the drop finds it elsewhere', one.length === 1 && one[0] === m[1].key && m[0].key !== m[1].key && after === 1, { one, keys: m.map((x) => x.key), after });
  });
  step('X4 undo', () => {
    const key = Object.keys(index.entries.w.dropped)[0];
    const back = B.takeBackDrop(index, 'w', key, T3);
    const after = B.droppedKeys(back.entries.w, found, secs).size;
    const joined = [B.joinIndexes(index, back), B.joinIndexes(back, index)].map((j) => B.droppedKeys(j.entries.w, found, secs).size);
    ok('X4 Undo takes a drop back, and the newer press wins across devices', after === 0 && J(joined) === J([0, 0]) && back.entries.w.dropped[key].back === true, { after, joined });
  });
  step('X5 her presses', () => {
    let i = B.emptyIndex();
    const a = B.addEntry(i, ' Salt ', T1, 'salt'); i = a.index;
    i = B.addEntry(i, 'Cod', T1, 'cod').index; i = B.addEntry(i, 'curing', T1, 'curing').index; i = B.addEntry(i, 'drying', T1, 'drying').index;
    const before = i, again = B.addEntry(i, 'salt', T2, 'other');
    i = B.rename(i, 'cod', 'cod, salt', T2);
    i = B.putUnder(i, 'drying', 'curing', T2);
    const held = i, loop = B.putUnder(i, 'curing', 'drying', T2);
    i = B.seeAlso(i, 'salt', 'cod', true, T2);
    i = B.dropMention(i, 'curing', { key: 'k', section: 'c4', b: 'x', a: 'y' }, T2);
    const joined = B.joinEntries(i, 'curing', 'salt', T3);
    const out = B.takeOut(joined, 'cod', T3);
    const back = B.addEntry(out, 'Cod, Salt', T3, 'n').index;
    const renamed = B.mentionsOf(B.termsOf(i.entries.cod), [{ id: 's', text: 'Salt the cod. A note[^Cod] and a [link](http://cod.example) here.' }], true).map((m) => m.found);
    ok('X5b a renamed entry still finds the word it was made from, and nothing inside a note label or a link address', J(i.entries.cod.also) === J(['Cod']) && J(renamed) === J(['cod']), { also: i.entries.cod.also, renamed });
    const dressed = 'Set in [Courier]{.font-courier-prime .size-14} by the [cooper]{.font-lora}, who liked prime cuts.';
    const found = B.mentionsOf(['Courier', 'prime'], [{ id: 's', text: dressed }], true);
    const line = typeof B.snippet === 'function' && found.length ? B.snippet(dressed, found[0]) : null;
    const likedIn = (text) => B.mentionsOf(['liked'], [{ id: 's', text }], true)[0].key;
    ok('X5d nothing is found inside a font or size mark, a mention\'s line shows none of one, and a font on a word beside it leaves it known by the same words',
      J(found.map((m) => m.found)) === J(['Courier', 'prime']) && !!line && line.after === ' by the cooper, who liked prime cuts.' && likedIn('Set by the cooper, who liked it.') === likedIn('Set by the [cooper]{.font-lora}, who liked it.'),
      { found: found.map((m) => m.found), line });
    ok('X5c a Section named Index with no words of hers is the Index; her own words in it, or another name, and it is an ordinary Section',
      B.isIndexSection({ text: '', pageSettings: { name: 'Index' } }) && !B.isIndexSection({ text: 'mine', pageSettings: { name: 'Index' } }) && !B.isIndexSection({ text: '', pageSettings: { name: 'Appendix' } }) && !B.isIndexSection({ pageType: 'script', text: '', pageSettings: { name: 'Index' } }), {});
    ok('X5 add, rename, under but never under itself, see also, join, take out and add again',
      a.id === 'salt' && again.id === 'salt' && again.index === before && i.entries.salt.term === 'Salt' && i.entries.cod.term === 'cod, salt' && i.entries.drying.under === 'curing' && loop === held && J(i.entries.salt.see) === J(['cod'])
      && J(joined.entries.salt.also) === J(['curing']) && !!joined.entries.salt.dropped.k && joined.entries.curing.gone === true && joined.entries.drying.under === 'salt' && out.entries.cod.gone === true && back.entries.cod.gone === false && !('n' in back.entries), { again: again.id, joined: joined.entries });
  });
  step('X6 two devices', () => {
    const base = B.addEntry(B.emptyIndex(), 'salt', T1, 'salt').index;
    const one = B.dropMention(B.addEntry(base, 'cod', T2, 'cod').index, 'salt', { key: 'k1', section: 's', b: 'a', a: 'b' }, T2);
    const two = B.rename(B.dropMention(B.addEntry(base, 'herring', T2, 'her').index, 'salt', { key: 'k2', section: 's', b: 'c', a: 'd' }, T2), 'salt', 'sea salt', T3);
    const both = [B.joinIndexes(one, two), B.joinIndexes(two, one)];
    ok('X6 neither device loses an entry or a drop the other never saw, and the newer name stands', both.every((j) => J(Object.keys(j.entries).sort()) === J(['cod', 'her', 'salt']) && J(Object.keys(j.entries.salt.dropped).sort()) === J(['k1', 'k2']) && j.entries.salt.term === 'sea salt'), both.map((j) => j.entries.salt));
  });
  step('X7 how it reads', () => {
    let i = B.emptyIndex();
    for (const [id, t] of [['d', 'dill'], ['a', 'Alicante'], ['b', 'brine'], ['h', 'for herring'], ['c', 'for cabbage']]) i = B.addEntry(i, t, T1, id).index;
    i = B.putUnder(B.putUnder(i, 'h', 'b', T2), 'c', 'b', T2);
    const lines = B.indexLines(i).map((l) => `${'  '.repeat(l.depth)}${l.term}`);
    const ranges = [[112, 113], [41, 42, 43, 88, 112], [116, 117, 118, 119, 120, 121, 122, 230], [3, 4, 5], [100, 101, 102], [101, 102, 103, 104, 105, 106, 107, 108], [1496, 1497, 1498, 1499, 1500], [99, 100]].map((p) => B.pageRanges(p));
    ok('X7 A to Z with sub-entries under their own, and page numbers as Chicago joins them', J(lines) === J(['Alicante', 'brine', '  for cabbage', '  for herring', 'dill'])
      && J(ranges) === J(['112–13', '41–43, 88, 112', '116–22, 230', '3–5', '100–102', '101–8', '1496–500', '99–100']), { lines, ranges });
  });
  step('X9 the carry', () => {
    const C = load('../../src/store/carryIndex.ts', { './bookIndex': B });
    const e = (id, at) => B.addEntry(B.emptyIndex(), id, at, id).index;
    const win = { id: 'p', docSettings: { styleGuide: 'apa', index: e('salt', T1) } }, other = { id: 'p', docSettings: { index: e('cod', T2) } };
    const changed = C.carryProjectIndex(win, other);
    const turned = { id: 'p', docSettings: { index: { entries: { salt: { at: T1, term: 'salt' }, cod: { at: T2, term: 'cod' } }, v: 1 } } };
    const again = C.carryProjectIndex(win, turned);
    const later = { id: 'p', docSettings: { index: { v: 2, shelves: [] } } };
    const left = C.carryProjectIndex(later, other);
    const nothing = { id: 'p', docSettings: { styleGuide: 'mla' } };
    const none = C.carryProjectIndex(nothing, { id: 'p', docSettings: {} });
    ok('X9 the winner takes what only the other holds; the same Index in another order stamps nothing; a later shape and an empty one are left alone',
      changed === true && J(Object.keys(win.docSettings.index.entries).sort()) === J(['cod', 'salt']) && win.docSettings.styleGuide === 'apa' && again === false && left === false && later.docSettings.index.v === 2 && none === false && !('index' in nothing.docSettings), { changed, again, left, none, win: win.docSettings });
  });
  step('X8 nothing of her words', () => {
    const saved = J(index);
    ok('X8 what is saved holds no sentence, count or page of hers', !/herring|barrels|Dutch|catch|gutting/i.test(saved) && !/"(count|page|pages|sentence|line|context)"/.test(saved), saved);
  });
}

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`); }
const missing = NAMES.filter((n) => !checks.some((c) => c.name.startsWith(`${n} `))).length;
console.log(fails === 0 && !missing ? `\nBOOK-INDEX-UNIT VERIFY: PASS (${checks.length} checks)` : `\nBOOK-INDEX-UNIT VERIFY: FAIL - ${fails + missing}/${NAMES.length} failed`);
process.exit(fails === 0 && !missing ? 0 : 1);
