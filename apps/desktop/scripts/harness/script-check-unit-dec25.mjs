// CHECK THIS SCRIPT, ITS RULES (Fable, Dec 25, 8:55 pm; NOMAD). The real store/scriptCheck.ts, asked directly: no screen, no AI. "Only what is plainly so."
//   C1  each of the seven is found once, with her words in it, in the order of the script; the same script mended has nothing
//   C2  what a script does every day is held against nobody: a speech broken by action with its name again, a parenthetical first or in the middle, (V.O.), a speech in two paragraphs, a transition, a montage, a flashback, NIGHT CLUB
//   C3  the line she stands on is never held against her, empty or not, nor the name or heading she has just written over it
//   C4  no time of day is asked for where the others have none, or where only one has
//   C5  two names a letter apart: only a seldom one beside one that speaks far more; GUARD 1 and GUARD 2, two who both speak, and short names are left alone
//   C6  Sections are one script: a heading at the end of one and at the head of the next, a speech whose name ended the one before
//   C7  a stage play is not asked for INT., a time, or words after a direction
//   C8  nothing she wrote is changed by the asking, and an empty script has nothing
//   MUT a rule taken out leaves its fault unfound (each of the seven)
// Run: node scripts/harness/script-check-unit-dec25.mjs (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const DESKTOP = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), SRC = join(DESKTOP, 'src');
const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const load = async (mutate) => {
  const plugins = mutate ? [{ name: 'mutant', setup(b) { b.onLoad({ filter: /scriptCheck\.ts$/ }, (a) => { const t = fs.readFileSync(a.path, 'utf8'); if (!t.includes(mutate[0])) throw new Error('mutant text not found: ' + mutate[0]); return { contents: t.replace(mutate[0], mutate[1]), loader: 'ts' }; }); } }] : [];
  const r = await build({ stdin: { contents: "export { checkScript, letterApart } from './store/scriptCheck';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', plugins });
  return import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
};
let count = 0, fails = 0;
const J = JSON.stringify, ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const T = { s: 'scene', a: 'action', c: 'character', p: 'paren', d: 'dialogue', t: 'transition' };
let n = 0;
const script = (...rows) => rows.map((r) => ({ id: `e${(n += 1)}`, t: T[r[0]], text: r.slice(2) }));   // "s INT. KITCHEN - DAY"
const one = (els, id = 'one') => [{ id, elements: els }];
const kinds = (f) => f.map((x) => x.kind).join(), says = (f) => f.map((x) => [x.kind, x.words, x.next].filter((y) => y !== undefined));
const FAULTY = script('s INT. KITCHEN - NIGHT', 'a Water stands to the third stair.', 'c MAREN', 'd Eleven.', 'c JORY', 'a He waits.', 'a The bell.', 'd It rang once. Then it held.', 'c MAREN', 'd Put it down.', 'p not looking up', 'a She turns.',
  's EXT. HARBOR WALL - DAWN', 's INT. BELL TOWER - DAY', 'a The rope is new.', 'c MARAN', 'd Who bought it?', 'c MAREN', 'd Nobody said.', 's THE LOW ROAD - DUSK', 'a Rain.', 's EXT. NINTH BOAT', 'a It turns.', 'c MAREN', 'd Twelve.', 'c JORY', 'd Eleven.');
try {
  const M = await load(), f = M.checkScript(one(FAULTY));
  ok('C1 each of the seven once, with her words, in the order of the script', J(says(f)) === J([['unsaid', 'JORY'], ['unnamed', 'It rang once. Then it held.'], ['bracket', '(not looking up)'], ['empty', 'EXT. HARBOR WALL - DAWN', 'INT. BELL TOWER - DAY'], ['twins', 'MARAN', 'MAREN'], ['where', 'THE LOW ROAD - DUSK'], ['when', 'EXT. NINTH BOAT']]), says(f));
  ok('C1b each finding names its own line', f.every((x) => FAULTY.some((e) => e.id === x.element)) && new Set(f.map((x) => x.element)).size === 7, f);
  const EVERY = script('s INT. KITCHEN - NIGHT', 'a Water.', 'c MAREN (V.O.)', 'p quietly', 'd Eleven.', 'p a breath', 'd Twelve.', 'd And then none.', 'a She stops.', "c MAREN (CONT'D)", 'd Eleven.', 't CUT TO:', 's MONTAGE - THE FLOOD', 'a Boats.', 's FLASHBACK', 'a The wall.', 's INT. NIGHT CLUB', 'a Music.', 's EXT. ROAD - 3 A.M.', 'a Rain.', 's 12. INT./EXT. CAR - LATER', 'a It turns.', 's I/E. BOAT - CHRISTMAS EVE', 'a Snow.');
  ok('C2 what a script does every day is held against nobody', M.checkScript(one(EVERY)).length === 0, says(M.checkScript(one(EVERY))));
  const at = (els, i) => ({ section: 'one', element: els[i].id });
  const A = script('s INT. KITCHEN - NIGHT', 'a Water.', 'c MAREN', 'd '), B = script('s INT. KITCHEN - NIGHT', 'a Water.', 'c MAREN', 'd Yes.', 'p softly', 'd '), D = script('a Water.', 'd I am about to name this'), E = script('s INT. HALL - DAY', 's EXT. ROAD - DAY', 'a '), H = script('s INT. A - DAY', 'a x', 's INT. B - DAY', 'a x', 's INT. C');
  ok('C3 the line she stands on is never held against her', [[A, 3], [A, 2], [B, 5], [B, 4], [D, 1], [E, 0], [H, 4]].every(([e, i]) => M.checkScript(one(e), undefined, at(e, i)).length === 0) && kinds(M.checkScript(one(A))) === 'unsaid' && kinds(M.checkScript(one(B))) === 'bracket' && kinds(M.checkScript(one(D))) === 'unnamed' && kinds(M.checkScript(one(E))) === 'empty' && kinds(M.checkScript(one(H))) === 'when', [A, B, D, E, H].map((e) => says(M.checkScript(one(e)))));
  const none = script('s INT. A', 'a x', 's INT. B', 'a x', 's INT. C', 'a x'), few = script('s INT. A - DAY', 'a x', 's INT. B', 'a x', 's INT. C', 'a x');
  ok('C4 no time of day is asked for where the others have none, or one alone has', M.checkScript(one(none)).length === 0 && M.checkScript(one(few)).length === 0, [says(M.checkScript(one(none))), says(M.checkScript(one(few)))]);
  const talk = (name, k) => Array.from({ length: k }, () => [`c ${name}`, 'd Yes.']).flat(), cast = (...w) => says(M.checkScript(one(script('s INT. A - DAY', 'a x', ...w.flatMap(([a, k]) => talk(a, k))))));
  ok('C5 two names a letter apart: the seldom one beside the one that speaks far more', J(cast(['MAREN', 6], ['MARNE', 1])) === J([['twins', 'MARNE', 'MAREN']]) && J(cast(['HARBORMASTER', 3], ['HARBORMSTER', 1])) === J([['twins', 'HARBORMSTER', 'HARBORMASTER']]), [cast(['MAREN', 6], ['MARNE', 1]), cast(['HARBORMASTER', 3], ['HARBORMSTER', 1])]);
  ok('C5b and nobody else', [[['GUARD 1', 6], ['GUARD 2', 1]], [['TWIN A', 6], ['TWIN B', 1]], [['MARY', 6], ['MARK', 5]], [['JOE', 9], ['JON', 1]], [['MAREN', 2], ['MARAN', 1]], [['MAREN', 9], ['MARTIN', 1]]].every((w) => cast(...w).length === 0), [cast(['GUARD 1', 6], ['GUARD 2', 1]), cast(['MARY', 6], ['MARK', 5])]);
  const two = [{ id: 'one', elements: script('s INT. A - DAY', 'a x', 'c MAREN') }, { id: 'two', elements: script('d Yes.', 's INT. B - DAY') }, { id: 'three', elements: script('s INT. C - DAY', 'a x') }], g = M.checkScript(two);
  ok('C6 Sections are one script', J(g.map((x) => [x.kind, x.section])) === J([['empty', 'two']]), g);
  const play = script('s The kitchen', 'a Night.', 'c MAREN', 'd Yes.', 'p She sits.', 's The yard', 'a Rain.', 'c JORY');
  ok('C7 a stage play is asked for a voice under a name, and for nothing a play does not have', kinds(M.checkScript(one(play), 'stage')) === 'unsaid', says(M.checkScript(one(play), 'stage')));
  const was = J(FAULTY); M.checkScript(one(FAULTY)); ok('C8 nothing she wrote is changed, and an empty script has nothing', J(FAULTY) === was && M.checkScript([]).length === 0 && M.checkScript(one([])).length === 0);
  const MUTS = [['unsaid', "add(i, 'unsaid', name);", ''], ['unnamed', "add(i, 'unnamed', clip(x.words));", '{}'], ['bracket', "add(i, 'bracket',", "void (0,"], ['empty', "add(i, 'empty', clip(x.words), clip(after.words));", '{}'], ['where', "if (!x.hers) add(i, 'where', clip(x.words));", ''], ['when', "add(h.at, 'when',", "void (0,"], ['twins', "add(at, 'twins', seldom.name, often.name);", '{}']];
  const left = []; for (const [k, a, z] of MUTS) { const m = await load([a, z]); if (kinds(m.checkScript(one(FAULTY))).split(',').includes(k)) left.push(k); if (m.checkScript(one(FAULTY)).length !== 6) left.push(k + '?'); }
  ok('MUT a rule taken out leaves its fault unfound', left.length === 0, left);
} catch (e) { ok('the rules load and run', false, String(e?.stack || e).slice(0, 700)); }
console.log(`SCRIPT-CHECK-UNIT-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exit(fails ? 1 : 0);
