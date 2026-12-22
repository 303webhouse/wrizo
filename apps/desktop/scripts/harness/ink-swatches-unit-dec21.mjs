// THE INK TAB'S SWATCHES, BROWSERLESS (Fable, Dec 21, 3:48 pm, I2a: "write `mergeSwatches` as a pure function with its own check in I2a, wired to nothing"). The real store/inkSwatches.ts is transpiled and run;
// it imports nothing, so nothing is stubbed. Each law has a mutant (a text rewrite of the module) that must land and turn its own check red.
//   READ    a stored value read safely: junk dropped, colours upper-cased, a repeated id dropped, a name trimmed, a non-list is an empty list
//   ADD     one more swatch; a bad colour, a colour she already has and a full list give the SAME list back (the one that was passed)
//   CAP     24 live swatches a home; a removed one does not count
//   REMOVE  a delete is a stamp that stays in the list, so a merge cannot bring it back
//   BRING   another home's colours become this home's own (new ids), all or some, the cap and her own colours respected
//   MERGE   (a) two devices each add one offline: both survive; (b) a newer delete on one device is not undone by the other; (c) a newer re-stamp wins over an older delete; (d) a tie goes to the delete;
//           (e) the same set whichever way round; (f) merging a list with itself changes nothing
//   BUILT   the palette (8) and the grey scale (8): colours, all different, the greys from white to black
// Run: node scripts/harness/ink-swatches-unit-dec21.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const SRC = lf(fs.readFileSync(new URL('../../src/store/inkSwatches.ts', import.meta.url), 'utf8'));
const J = (v) => JSON.stringify(v);

function load(src) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}

const T = (n) => `2026-12-21T10:00:${String(n).padStart(2, '0')}.000Z`;
const sw = (id, hex, n, extra = {}) => ({ id, hex, at: T(n), ...extra });
const ids = (list) => list.map((s) => s.id).sort();

/** Every check of one build of the module: [name, pass, detail]. */
function checks(src) {
  const M = load(src);
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);

  // READ
  const read = M.readSwatches([sw('a', '#ff0000', 1, { name: '  Barn  ' }), { id: 'b', hex: 'red', at: T(1) }, 7, null, sw('a', '#00ff00', 2), sw('c', '#00FF00', 3, { gone: true }), { hex: '#000000', at: T(1) }, sw('d', '#123456', 4, { name: 'x'.repeat(80) })]);
  ok('READ: junk dropped, a repeated id dropped, colours upper-cased, a name trimmed (and cut at 40), a delete kept', J(read.map((s) => [s.id, s.hex, s.name ?? null, !!s.gone])) === J([['a', '#FF0000', 'Barn', false], ['c', '#00FF00', null, true], ['d', '#123456', 'x'.repeat(40), false]]), read);
  ok('READ: a value that is not a list is an empty list', M.readSwatches(undefined).length === 0 && M.readSwatches('x').length === 0 && M.readSwatches({}).length === 0);

  // ADD
  const one = M.addSwatch([], '#abcdef', 'n1', T(1));
  ok('ADD: one more swatch, upper-cased and stamped', J(one) === J([{ id: 'n1', hex: '#ABCDEF', at: T(1) }]), one);
  ok('ADD: a bad colour gives the same list back', M.addSwatch(one, 'blue', 'n2', T(2)) === one && M.addSwatch(one, '#12345', 'n2', T(2)) === one && M.addSwatch(one, '#GGGGGG', 'n2', T(2)) === one);
  ok('ADD: a colour she already has gives the same list back, whatever its case', M.addSwatch(one, '#ABCDEF', 'n2', T(2)) === one && M.addSwatch(one, '#abcdef', 'n2', T(2)) === one);
  const gone = M.removeSwatch(one, 'n1', T(3));
  ok('ADD: a colour she deleted can be made again', M.addSwatch(gone, '#ABCDEF', 'n3', T(4)).length === 2);

  // CAP
  let full = [];
  for (let i = 0; i < 24; i++) full = M.addSwatch(full, '#' + (0x100000 + i * 17).toString(16).toUpperCase().padStart(6, '0'), 's' + i, T(i));
  ok('CAP: 24 swatches fit and the cap is 24', full.length === 24 && M.SWATCH_CAP === 24 && M.atCap(full), { n: full.length });
  ok('CAP: the 25th gives the same list back, nothing dropped', M.addSwatch(full, '#FEDCBA', 'x', T(30)) === full);
  const freed = M.removeSwatch(full, 's0', T(31));
  ok('CAP: a removed swatch frees a place (it stays in the list as a stamp, and does not count)', freed.length === 24 && M.live(freed).length === 23 && !M.atCap(freed) && M.addSwatch(freed, '#FEDCBA', 'x', T(32)).length === 25);

  // REMOVE
  ok('REMOVE: a delete is a stamp that stays: same id, gone, the new time, nothing else lost', J(gone) === J([{ id: 'n1', hex: '#ABCDEF', at: T(3), gone: true }]) && M.live(gone).length === 0, gone);
  ok('REMOVE: removing what is not there (or already gone) gives the same list back', M.removeSwatch(one, 'zz', T(5)) === one && M.removeSwatch(gone, 'n1', T(5)) === gone);

  // BRING
  const mine = [sw('m1', '#111111', 1)];
  const theirs = [sw('t1', '#111111', 1), sw('t2', '#222222', 2, { name: 'Sea' }), sw('t3', '#333333', 3), sw('t4', '#444444', 4, { gone: true })];
  let k = 0; const nid = () => 'new' + (++k);
  const all = M.bringIn(mine, theirs, null, nid, T(9));
  ok('BRING: all of them come in as this home\'s own (new ids, this moment\'s stamp), except the colour she already has and the one deleted over there', all.added === 2 && J(all.list.slice(1).map((s) => [s.hex, s.name ?? null, s.at])) === J([['#222222', 'Sea', T(9)], ['#333333', null, T(9)]]) && all.list.slice(1).every((s) => /^new/.test(s.id)), all);
  const some = M.bringIn(mine, theirs, ['t3'], nid, T(9));
  ok('BRING: some of them, by id', some.added === 1 && some.list.length === 2 && some.list[1].hex === '#333333', some);
  const crowded = M.bringIn(full.slice(0, 23), theirs, null, nid, T(9));
  ok('BRING: the cap stops it, and what did not fit is simply not brought', crowded.list.length === 24 && crowded.added === 1, { n: crowded.list.length, added: crowded.added });
  ok('BRING: it does not touch the other home\'s list', theirs.length === 4 && theirs[1].id === 't2');

  // MERGE
  const base = [sw('x', '#AAAAAA', 1)];
  const dev1 = M.addSwatch(base, '#111111', 'd1', T(5));
  const dev2 = M.addSwatch(base, '#222222', 'd2', T(6));
  ok('MERGE (a): two devices each add one swatch offline and BOTH survive', J(ids(M.mergeSwatches(dev1, dev2))) === J(['d1', 'd2', 'x']), M.mergeSwatches(dev1, dev2));
  const deleted = M.removeSwatch(base, 'x', T(7));
  ok('MERGE (b): a newer delete on one device is not undone by the other, either way round', M.mergeSwatches(deleted, base).find((s) => s.id === 'x').gone === true && M.mergeSwatches(base, deleted).find((s) => s.id === 'x').gone === true);
  const remade = [sw('x', '#AAAAAA', 9)];
  ok('MERGE (c): a newer stamp wins over an older delete (the swatch is hers again)', !M.mergeSwatches(deleted, remade).find((s) => s.id === 'x').gone && !M.mergeSwatches(remade, deleted).find((s) => s.id === 'x').gone);
  const tieDelete = [sw('x', '#AAAAAA', 7, { gone: true })], tieLive = [sw('x', '#AAAAAA', 7)];
  ok('MERGE (d): a tie in time goes to the delete, whichever way round', M.mergeSwatches(tieDelete, tieLive)[0].gone === true && M.mergeSwatches(tieLive, tieDelete)[0].gone === true);
  const ab = M.mergeSwatches(dev1, dev2), ba = M.mergeSwatches(dev2, dev1);
  ok('MERGE (e): the same set of swatches whichever list is first', J(ids(ab)) === J(ids(ba)) && J([...ab].sort((p, q) => p.id.localeCompare(q.id))) === J([...ba].sort((p, q) => p.id.localeCompare(q.id))));
  ok('MERGE (f): merging a list with itself changes nothing', J(M.mergeSwatches(dev1, dev1)) === J(dev1) && M.mergeSwatches([], []).length === 0 && J(M.mergeSwatches(dev1, [])) === J(dev1));
  ok('MERGE: it does not change the lists it was given', J(base) === J([sw('x', '#AAAAAA', 1)]) && dev1.length === 2);

  // BUILT-IN
  const lum = (h) => 0.2126 * parseInt(h.slice(1, 3), 16) + 0.7152 * parseInt(h.slice(3, 5), 16) + 0.0722 * parseInt(h.slice(5, 7), 16);
  ok('BUILT: the palette is eight colours, all different, all colours', M.PALETTE.length === 8 && new Set(M.PALETTE).size === 8 && M.PALETTE.every((h) => M.HEX.test(h)), M.PALETTE);
  ok('BUILT: the greys are eight, from white to black, each darker than the one before', M.GREYS.length === 8 && M.GREYS[0] === '#FFFFFF' && M.GREYS[7] === '#000000' && M.GREYS.every((h, i) => i === 0 || lum(h) < lum(M.GREYS[i - 1])), M.GREYS);
  return out;
}

const MUTANTS = [
  ['a merge where the older stamp wins', 's.at > had.at', 's.at < had.at', /MERGE \((b|c)\)/],
  ['a merge that forgets the tie goes to the delete', "|| (s.at === had.at && s.gone && !had.gone)", '', /MERGE \(d\)/],
  ['a cap of 25', 'SWATCH_CAP = 24', 'SWATCH_CAP = 25', /CAP:/],
  ['a delete that removes the swatch', 'return list.map((s) => (s.id === id ? { ...s, gone: true, at } : s));', 'return list.filter((s) => s.id !== id);', /REMOVE|CAP: a removed/],
  ['an add that takes a bad colour', '!HEX.test(hex) || ', '', /ADD: a bad colour/],
  ['an add that takes the same colour twice', 'if (live(list).some((s) => s.hex === up)) return list as Swatch[];', '', /ADD: a colour she already/],
  ['a gone swatch counted against the cap', 'list.filter((s) => !s.gone)', 'list.filter(() => true)', /CAP: a removed/],
  ['a bring-in that keeps the other home\'s ids', 'addSwatch(next, s.hex, newId(), at, s.name)', 'addSwatch(next, s.hex, s.id, at, s.name)', /BRING: all/],
  ['a read that keeps junk', 'if (!isSwatch(x) || seen.has(x.id)) continue;', 'if (seen.has(x.id)) continue;', /READ/],
];

let failed = 0, total = 0;
const real = checks(SRC);
for (const [name, pass, detail] of real) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail)}]`}`); }
for (const [what, from, to, expect] of MUTANTS) {
  total += 1;
  const count = SRC.split(from).length - 1;
  let landed = count === 1, red = false;
  if (landed) {
    try { red = checks(SRC.replace(from, () => to)).some(([n, pass]) => !pass && expect.test(n)); } catch { red = true; }
  }
  const pass = landed && red;
  if (!pass) failed += 1;
  console.log(`${pass ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}${landed ? '' : '  [the text did not match exactly once]'}`);
}
console.log(`\nINK-SWATCHES-UNIT-DEC21 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
