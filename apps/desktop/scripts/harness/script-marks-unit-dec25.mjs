// HER MARKS ON A SCREENPLAY, THE PURE PART, BROWSERLESS (Fable, Dec 25, 11:45). The real store/marks.ts and store/scriptMarks.ts, transpiled. A mark moves with its line, splits and joins with it, goes when
// its words go, and comes back with them.
//   SM1  typing in its line, or in a line above, carries it; an edit elsewhere leaves the mark the very same object (nothing to save)
//   SM2  a line moved takes its mark; a line written above it too
//   SM3  a split before it puts it on the new line; a split through it leaves it on both
//   SM4  two lines joined: the mark goes with its words
//   SM5  its line deleted: a highlight goes (and comes back with Undo), a Comment stays, placed nowhere
//   SM6  on opening, two lines with the same words: the mark is found on its own line
//   SM7  a mark over two lines says which stretch of each
//   MUT  without the line's id, SM6 goes red
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const read = (rel) => fs.readFileSync(new URL(`../../src/${rel}`, import.meta.url), 'utf8').split('\r\n').join('\n');
const load = (src, stubs = {}) => {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => stubs[p], m, m.exports);
  return m.exports;
};
const M = load(read('store/marks.ts'));
const SRC = read('store/scriptMarks.ts');
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: JSON.stringify(detail) });
const AT = '2026-12-26T00:00:00.000Z', LATER = '2026-12-26T00:01:00.000Z';

// what a press keeps: the mark, made where every mark is made, then its line and its place in it (Fable, Dec 26: as store/markOps.ts and markState.ts do; scriptMarks.ts had a maker of its own that nothing called)
const made = (S, lines, from, to, c, id, at, note) => { const m = M.makeMark(S.scriptText(lines), from, to, c, id, at, note); return m ? S.onTheirLines(lines, [m], { [m.id]: { start: from, end: to } })[0] : null; };

function run(S, say) {
  const L = [{ id: 'h', text: 'INT. LANDING - DAY' }, { id: 'a', text: 'The ferry has not run since the spring tides.' }, { id: 'c', text: 'MARA' }, { id: 'd', text: 'We wait.' }, { id: 'e', text: 'JONAH' }, { id: 'f', text: 'We wait.' }];
  const full = S.scriptText(L), at = (word, from = 0) => full.indexOf(word, from);
  const one = (from, len, note) => { const m = made(S, L, from, from + len, 1, 'm1', AT, note); return { marks: [m], placed: S.placeScript(L, [m]), m }; };
  const word = (lines, placed, id = 'm1') => (placed[id] ? S.scriptText(lines).slice(placed[id].start, placed[id].end) : null);
  const lineOf = (step, id = 'm1') => step.marks.find((m) => m.id === id)?.line;
  const step = (before, after, s) => S.editScript(before, after, s.marks, s.placed, LATER);
  const edit = (id, fn) => L.map((l) => (l.id === id ? { ...l, text: fn(l.text) } : l));

  let s = one(at('ferry'), 5);
  const inLine = edit('a', (t) => t.replace('The ', 'The old ')), r1 = step(L, inLine, s);
  const above = [L[0], { id: 'n', text: 'Cold.' }, ...L.slice(1)], r2 = step(L, above, s);
  const away = edit('d', () => 'We wait here.'), r3 = step(L, away, s);
  say('SM1', word(inLine, r1.placed) === 'ferry' && word(above, r2.placed) === 'ferry' && r3.marks[0] === s.marks[0], { r1: word(inLine, r1.placed), r2: word(above, r2.placed), same: r3.marks[0] === s.marks[0] });

  const moved = [L[0], L[2], L[3], L[1], L[4], L[5]], r4 = step(L, moved, s);
  say('SM2', word(moved, r4.placed) === 'ferry' && lineOf(r4) === 'a' && lineOf(r2) === 'a' && r4.cut.length === 0, { r4: word(moved, r4.placed), line: lineOf(r4) });

  const cutAt = L[1].text.indexOf('has');
  const split = [L[0], { id: 'a', text: L[1].text.slice(0, 4) }, { id: 'b', text: L[1].text.slice(4) }, ...L.slice(2)], r5 = step(L, split, s);
  const s2 = one(at('not run'), 7);
  const through = [L[0], { id: 'a', text: L[1].text.slice(0, cutAt + 7) }, { id: 'b', text: L[1].text.slice(cutAt + 7) }, ...L.slice(2)], r6 = step(L, through, s2);
  say('SM3', word(split, r5.placed) === 'ferry' && lineOf(r5) === 'b' && !!r6.placed.m1 && S.onLines(through, r6.placed.m1).length === 2, { r5: word(split, r5.placed), line: lineOf(r5), r6: r6.placed.m1 && S.onLines(through, r6.placed.m1) });

  const joinedBefore = split, s3 = { marks: r5.marks, placed: r5.placed };
  const r7 = step(joinedBefore, L, s3);
  say('SM4', word(L, r7.placed) === 'ferry' && lineOf(r7) === 'a' && r7.cut.length === 0, { r7: word(L, r7.placed), line: lineOf(r7) });

  const gone = L.filter((l) => l.id !== 'a'), r8 = step(L, gone, s);
  const back = S.reviveScript(L, r8.marks, r8.cut, LATER);
  const withNote = one(at('spring'), 6, 'why spring?'), r9 = step(L, gone, withNote);
  say('SM5', r8.cut.length === 1 && r8.marks[0].gone === true && word(L, back.placed) === 'ferry' && !r9.marks[0].gone && r9.placed.m1 === null, { cut: r8.cut.length, stamp: r8.marks[0].gone, back: word(L, back.placed), note: r9.placed.m1 });

  // fourteen lines that all say the same: only the line's id tells them apart
  const same = Array.from({ length: 14 }, (_, i) => ({ id: 'y' + i, text: 'Yes.' })), ninth = made(S, same, 8 * 5, 8 * 5 + 3, 1, 'm1', AT);
  const found = S.placeScript(same, [ninth]);
  say('SM6', ninth.line === 'y8' && found.m1 && S.onLines(same, found.m1)[0].id === 'y8', { line: ninth.line, found: found.m1 });

  const two = one(at('MARA'), at('We wait.') + 8 - at('MARA'));
  const parts = S.onLines(L, two.placed.m1);
  say('SM7', parts.length === 2 && parts[0].id === 'c' && parts[0].from === 0 && parts[0].to === 4 && parts[1].id === 'd' && parts[1].to === 8, parts);
}

const real = load(SRC, { './marks': M });
run(real, (k, pass, d) => ok(k, pass, d));
const from = "return locate(text, marks.map((m) => (live(m) && typeof m.line === 'string' && at.has(m.line) ? { ...m, h: at.get(m.line)! + (typeof m.col === 'number' ? m.col : 0) } : m)));";
let red = false;
if (SRC.includes(from)) run(load(SRC.replace(from, 'return locate(text, marks.map((m) => (live(m) ? { ...m, h: 0 } : m)));'), { './marks': M }), (k, pass) => { if (k === 'SM6' && !pass) red = true; });
ok('MUT without the line’s id SM6 goes red', red, { landed: SRC.includes(from) });

let fails = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 400)}`}`); if (!c.pass) fails += 1; }
console.log(fails ? `\nSCRIPT-MARKS-UNIT VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nSCRIPT-MARKS-UNIT VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
