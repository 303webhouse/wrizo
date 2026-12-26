// A PASSAGE OF A SCRIPT: what each act makes of the lines, without a browser (Fable, Dec 25; components/script/passage.ts). As she does it: script-passage-dec25.mjs.
//   U1  the two ends in the script's own order, whichever way she chose; a line that has gone, none
//   U2  taken out: what stands before and what stands after meet in one line; a whole speech taken out leaves the next line its own element
//   U3  typed over: her letter in its place, in the element the passage began in, where nothing of hers is left of the line
//   U4  Enter: the passage becomes the break; after a cue, the line below is a speech; words left after it keep their element
//   U5  its lines, and as plain words: a script's own way of writing them down, a cue tight over its speech
//   U6  cut and put back in the same place: the same lines, element for element, wherever it began and ended
//   U7  put into the middle of a line, into an empty line, at a line's start
//   U8  every line of it made one element; a line it only touches at its start is left alone
//   U10 (NOMAD, Dec 26) whole lines cut and put into the middle of another line leave the rest of it the element it was; to its start and into an empty line, as before
//   U9  MUTANT: with the ends unsorted, a passage chosen from below takes nothing out
// Run: node scripts/harness/script-passage-unit-dec25.mjs   (from apps/desktop; needs no box turn)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DESKTOP = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = join(DESKTOP, 'src');
const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const load = async (mutate) => {
  const plugins = mutate ? [{ name: 'mutant', setup(b) { b.onLoad({ filter: mutate.file }, (a) => { const t = readFileSync(a.path, 'utf8'); if (!t.includes(mutate.find)) throw new Error('mutant text not found: ' + mutate.find); return { contents: t.replace(mutate.find, mutate.put), loader: 'ts' }; }); } }] : [];
  const r = await build({ stdin: { contents: "export * from './components/script/passage';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty', '.woff': 'empty', '.woff2': 'empty' }, plugins });
  return import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
};
const J = JSON.stringify;
let failed = 0, total = 0;
const ok = (name, pass, got) => { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(got).slice(0, 700)}`}`); };

const ROWS = [['scene', 'INT. KITCHEN - NIGHT'], ['action', 'Water on the floor.'], ['character', 'MAREN'], ['dialogue', 'Eleven, she said.'], ['action', 'She counts again.'], ['character', 'TOBIAS'], ['paren', '(quiet)'], ['dialogue', 'Nine.']];
const LINES = ROWS.map(([t, text], i) => ({ id: `l${i}`, t, text }));
const said = (ls) => ls.map((l) => `${l.t[0]}|${l.text}`);
let made = 0;
const make = (t, text = '') => ({ id: `new${(made += 1)}`, t, text });
const after = (t) => (t === 'character' || t === 'paren' ? 'dialogue' : t === 'dialogue' ? 'character' : 'action');
const at = (i, offset) => ({ id: `l${i}`, offset });

try {
  const P = await load();
  const span = (a, b) => P.spanOf({ anchor: a, focus: b }, LINES);

  const u1 = [span(at(1, 6), at(4, 3)), span(at(4, 3), at(1, 6)), span(at(3, 9), at(3, 2)), span({ id: 'gone', offset: 0 }, at(3, 2))];
  ok('U1 the two ends in the script\'s own order; a line that has gone, none', J(u1[0]) === J({ from: { i: 1, offset: 6 }, to: { i: 4, offset: 3 } }) && J(u1[1]) === J(u1[0]) && u1[2].from.offset === 2 && u1[2].to.offset === 9 && u1[3] === null, u1);

  const cut = P.without(LINES, span(at(1, 5), at(3, 7))), speech = P.without(LINES, span(at(2, 0), at(4, 0))), all = P.without(LINES, span(at(0, 0), at(7, 5)));
  ok('U2 taken out: the two halves meet in one line; a whole speech out, the next line keeps its element; all of it, one empty line', J(said(cut.lines).slice(1, 3)) === J(['a|Water she said.', 'a|She counts again.']) && cut.at === 1 && cut.offset === 5 && cut.lines.length === 6
    && J(said(speech.lines).slice(1, 3)) === J(['a|Water on the floor.', 'a|She counts again.']) && speech.lines.length === 6 && all.lines.length === 1 && all.lines[0].text === '' && all.lines[0].t === 'scene', [said(cut.lines), said(speech.lines), said(all.lines)]);

  const over = P.typedOver(LINES, span(at(1, 5), at(3, 7)), 'X'), line = P.typedOver(LINES, span(at(2, 0), at(3, 17)), 'J'), next = P.typedOver(LINES, span(at(2, 0), at(4, 4)), 'H');
  ok('U3 typed over: her letter in its place; a cue and its speech typed over is a cue; the words left after it keep their line', said(over.lines)[1] === 'a|WaterX she said.' && over.offset === 6 && said(line.lines)[2] === 'c|J' && line.offset === 1 && said(next.lines)[2] === 'a|Hcounts again.', [said(over.lines), said(line.lines), said(next.lines)]);

  const br = P.brokenAt(LINES, span(at(1, 6), at(4, 4)), after, make), cue = P.brokenAt(LINES, span(at(2, 5), at(3, 17)), after, make), same = P.brokenAt(LINES, span(at(3, 7), at(3, 8)), after, make);
  ok('U4 Enter: the passage becomes the break', J(said(br.lines).slice(1, 3)) === J(['a|Water ', 'a|counts again.']) && br.at === 2 && br.offset === 0 && J(said(cue.lines).slice(2, 4)) === J(['c|MAREN', 'd|']) && J(said(same.lines).slice(3, 5)) === J(['d|Eleven,', 'd|she said.']) && new Set(same.lines.map((l) => l.id)).size === same.lines.length, [said(br.lines), said(cue.lines), said(same.lines)]);

  const pieces = P.piecesOf(LINES, span(at(1, 6), at(3, 6)));
  ok('U5 its lines, and its plain words with the cue tight over its speech', J(pieces) === J([{ t: 'action', text: 'on the floor.' }, { t: 'character', text: 'MAREN' }, { t: 'dialogue', text: 'Eleven' }]) && P.plainOf(pieces) === 'on the floor.\n\nMAREN\nEleven' && P.plainOf([{ t: 'action', text: 'one line' }]) === 'one line', [pieces, P.plainOf(pieces)]);

  const wrong = [];
  for (let a = 0; a < LINES.length; a += 1) for (let b = a; b < LINES.length; b += 1) for (const x of [0, 3, LINES[a].text.length]) for (const y of [0, 2, LINES[b].text.length]) {
    if (a === b && y <= x) continue;
    const s = span(at(a, x), at(b, y)), w = P.without(LINES, s), back = P.putIn(w.lines, w.at, w.offset, P.piecesOf(LINES, s), make);
    if (J(said(back.lines)) !== J(said(LINES)) || new Set(back.lines.map((l) => l.id)).size !== back.lines.length) wrong.push([a, x, b, y, said(back.lines).join(' / ')]);
  }
  ok('U6 cut and put back in the same place: the same lines, element for element', wrong.length === 0, wrong.slice(0, 4));

  const three = P.piecesOf(LINES, span(at(5, 0), at(7, 5))), mid = P.putIn(LINES, 1, 6, three, make), empty = P.putIn([{ id: 'e', t: 'action', text: '' }], 0, 0, three, make), one = P.putIn(LINES, 3, 6, [{ t: 'action', text: ' boats' }], make);
  ok('U7 put into the middle of a line, into an empty one, and one line\'s words into a line', J(said(mid.lines).slice(1, 4)) === J(['a|Water TOBIAS', 'p|(quiet)', 'd|Nine.on the floor.']) && mid.at === 3 && mid.offset === 5 && J(said(empty.lines)) === J(['c|TOBIAS', 'p|(quiet)', 'd|Nine.']) && said(one.lines)[3] === 'd|Eleven boats, she said.' && one.offset === 12, [said(mid.lines), said(empty.lines), said(one.lines)]);

  const whole = P.piecesOf(LINES, span(at(1, 0), at(3, 0))), w10 = [P.putIn(LINES, 7, 2, whole, make), P.putIn(LINES, 4, 4, whole, make), P.putIn(LINES, 4, 0, whole, make), P.putIn([{ id: 'e', t: 'action', text: '' }], 0, 0, whole, make)].map((x) => said(x.lines));
  ok('U10 whole lines put into the middle of a line leave the rest of it what it was', J(w10[0].slice(7)) === J(['d|NiWater on the floor.', 'c|MAREN', 'd|ne.']) && J(w10[1].slice(4, 7)) === J(['a|She Water on the floor.', 'c|MAREN', 'a|counts again.']) && J(w10[2].slice(4, 7)) === J(['a|Water on the floor.', 'c|MAREN', 'a|She counts again.']) && J(w10[3]) === J(['a|Water on the floor.', 'c|MAREN']), w10);

  const as = P.allAs(LINES, span(at(2, 3), at(4, 0)), 'action');
  ok('U8 every line of it made one element; a line it only touches at its start is left alone', J(said(as).slice(1, 6)) === J(['a|Water on the floor.', 'a|MAREN', 'a|Eleven, she said.', 'a|She counts again.', 'c|TOBIAS']) && as[4] === LINES[4] && as[1] === LINES[1], said(as));

  const M = await load({ file: /passage\.ts$/, find: 'return a < f || (a === f && A.offset <= F.offset) ? { from: A, to: F } : { from: F, to: A };', put: 'return { from: A, to: F };' });
  const bad = M.spanOf({ anchor: at(4, 3), focus: at(1, 6) }, LINES);
  ok('U9 MUTANT: with the ends unsorted, a passage chosen from below is no passage', bad.from.i > bad.to.i && M.without(LINES, bad).lines.length > LINES.length, bad);
} catch (e) {
  failed += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 10, pass = !failed && total === EXPECTED;
console.log(`\nSCRIPT-PASSAGE-UNIT-DEC25 VERIFY: ${pass ? `PASS (${total} checks)` : `FAIL - ${failed}/${total} failed (expected ${EXPECTED} checks)`}`);
process.exitCode = pass ? 0 : 1;
