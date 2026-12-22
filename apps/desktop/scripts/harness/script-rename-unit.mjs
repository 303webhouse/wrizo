// SCRIPT (Fable, Dec 22, 2:24 pm: "Next: Rename Everywhere's engine. Pure, no screen: Nick has the drawings. Red first."). The real store/scriptRename.ts, transpiled and asked directly.
//   R1  every place, in cues, headings, action, speech and parentheticals, each with its line as it is and as it would be; asking changes nothing
//   R2  whole words only: "Ann" never touches "Annie", "Joanne", "Ann-Marie" or "Mary-Ann"; a possessive stays, straight or curly
//   R3  a cue stays a cue: capitals stay capitals, (V.O.), (O.S.) and (CONT'D) stay; a cue stored in small letters (the screen capitals it) stays so
//   R4  the new name takes the shape of what it replaces; a name of two words is one name
//   R5  a place where the name could be just a word ("Will you stay?") comes back unticked; a cue never does
//   R6  each change is a swap in the marks' own terms: start, removed, added, swap; and the line as it would be is that change made
//   R7  applying takes only the ticked places, several in one line included, keeps untouched elements as they are, and skips a place whose line has changed since
//   R8  nothing to rename is nothing listed
// Run: node scripts/harness/script-rename-unit.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const read = (rel) => lf(fs.readFileSync(new URL(rel, import.meta.url), 'utf8'));
const load = (src, mods = {}) => {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', out)((p) => { if (p in mods) return mods[p]; throw new Error('unstubbed import ' + p); }, module.exports, module);
  return module.exports;
};
const checks = [];
const NAMES = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);
const done = () => {
  for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${J(c.detail).slice(0, 900)}]`}`);
  const passed = checks.filter((c) => c.pass).length;
  const all = checks.length === NAMES.length;
  console.log(passed === checks.length && all ? `\nSCRIPT-RENAME-UNIT VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-RENAME-UNIT VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
  process.exit(passed === checks.length && all ? 0 : 1);
};

let M;
try {
  const source = read('../../src/store/scriptRename.ts');
  M = load(source, { './scriptMetrics': load(read('../../src/store/scriptMetrics.ts')) });
  if (typeof M.renamePlaces !== 'function' || typeof M.applyRename !== 'function') throw new Error('no renamePlaces');
} catch (e) {
  for (const n of NAMES) ok(n, false, 'the module is not there: ' + String(e && e.message).slice(0, 200));
  done();
}

let seq = 0;
const els = (list) => list.map(([t, text]) => ({ id: `e${++seq}`, t, text }));
const doc = (...sections) => sections.map((elements, i) => ({ id: `s${i + 1}`, elements }));
const find = (sections, from, to) => M.renamePlaces(sections, from, to);
const woulds = (list) => list.map((p) => p.would);
const check = (name, fn) => { try { fn(); } catch (e) { ok(name, false, String((e && e.stack) || e).slice(0, 400)); } };

check('R1', () => {
  const sections = doc(els([['scene', "INT. ANN'S ROOM - DAY"], ['action', 'Ann waits.'], ['character', 'ANN'], ['paren', '(to Ann)'], ['dialogue', 'Stay, Ann.']]), els([['character', 'BEN'], ['dialogue', 'Where is Ann?']]));
  const before = J(sections);
  const r = find(sections, 'Ann', 'Bea');
  ok('R1', r.length === 6 && J(r.map((p) => [p.section, p.type])) === J([['s1', 'scene'], ['s1', 'action'], ['s1', 'character'], ['s1', 'paren'], ['s1', 'dialogue'], ['s2', 'dialogue']])
    && J(r.map((p) => p.line)) === J(["INT. ANN'S ROOM - DAY", 'Ann waits.', 'ANN', '(to Ann)', 'Stay, Ann.', 'Where is Ann?'])
    && J(woulds(r)) === J(["INT. BEA'S ROOM - DAY", 'Bea waits.', 'BEA', '(to Bea)', 'Stay, Bea.', 'Where is Bea?']) && r.every((p) => p.id && p.ticked) && J(sections) === before, r);
});
check('R2', () => {
  const r = find(doc(els([['action', 'Annie and Joanne meet Ann-Marie and Mary-Ann. Ann’s hat, Ann\'s coat, ann-like, Ann.']])), 'Ann', 'Bea');
  ok('R2', r.length === 3 && J(r.map((p) => p.edit.start)) === J([46, 57, 79]) && r[0].would.includes('Bea’s hat') && r[1].would.includes("Bea's coat") && r[2].would.endsWith('ann-like, Bea.')
    && woulds(r).every((w) => w.includes('Annie') && w.includes('Joanne') && w.includes('Ann-Marie') && w.includes('Mary-Ann')), r.map((p) => [p.edit.start, p.would]));
});
check('R3', () => {
  const r = find(doc(els([['character', 'ANN (V.O.)'], ['character', 'ANN (O.S.) (CONT\'D)'], ['character', 'ann'], ['character', 'Ann (to Ann)'], ['character', 'ANNIE'], ['scene', 'int. ann - day'], ['transition', 'BACK TO ANN:']])), 'Ann', 'Beatrice');
  ok('R3', J(woulds(r)) === J(['BEATRICE (V.O.)', "BEATRICE (O.S.) (CONT'D)", 'beatrice', 'Beatrice (to Ann)', 'Ann (to Beatrice)', 'int. beatrice - day', 'BACK TO BEATRICE:']) && r.every((p) => p.ticked), woulds(r));
});
check('R4', () => {
  const caps = find(doc(els([['action', 'Ann nods. ANN stands. ann'], ['dialogue', 'ANN!']])), 'ann', 'MARY JO');
  const two = find(doc(els([['character', 'OLD TOM'], ['action', 'Old  Tom, the old man, sees Old Tommy. Ask Old Tom.']])), 'Old Tom', 'Young Sam');
  ok('R4', J(woulds(caps).map((w, i) => w.slice(caps[i].edit.start, caps[i].edit.start + caps[i].edit.added.length))) === J(['Mary Jo', 'MARY JO', 'mary jo', 'MARY JO'])
    && J(two.map((p) => p.would)) === J(['YOUNG SAM', 'Young Sam, the old man, sees Old Tommy. Ask Old Tom.', 'Old  Tom, the old man, sees Old Tommy. Ask Young Sam.']), { caps: woulds(caps), two: woulds(two) });
});
check('R5', () => {
  const lines = [['character', 'WILL'], ['dialogue', 'Will you stay?'], ['dialogue', 'Tell Will I said so.'], ['dialogue', 'I will.'], ['action', 'Will stands. They watch Will.'], ['action', 'WILL enters.'], ['scene', "INT. WILL'S ROOM - DAY"], ['dialogue', 'WILL YOU STOP'], ['dialogue', 'Stay. Will, please.']];
  const r = find(doc(els(lines)), 'Will', 'Sam');
  const ann = find(doc(els([['dialogue', 'Ann, stay.'], ['dialogue', 'and ann too'], ['scene', 'INT. ANN HALL']])), 'Ann', 'Bea');
  ok('R5', J(r.map((p) => p.ticked)) === J([true, false, true, false, false, true, true, false, false, false]) && J(ann.map((p) => p.ticked)) === J([true, false, true]), { will: r.map((p) => [p.line, p.ticked]), ann: ann.map((p) => [p.line, p.ticked]) });
});
check('R6', () => {
  const r = find(doc(els([['action', 'Ann and Ann.'], ['character', 'ANN']])), 'Ann', 'Bea');
  const make = (line, e) => line.slice(0, e.start) + e.added + line.slice(e.start + e.removed);
  ok('R6', r.length === 3 && r.every((p) => p.edit.swap === true && p.edit.removed === 3 && p.line.slice(p.edit.start, p.edit.start + p.edit.removed).toLowerCase() === 'ann' && make(p.line, p.edit) === p.would && J(Object.keys(p.edit).sort()) === J(['added', 'removed', 'start', 'swap'])), r);
});
check('R7', () => {
  const sections = doc(els([['action', 'Ann sees Ann and Ann.'], ['action', 'Nobody.'], ['character', 'ANN']]), els([['dialogue', 'Ann?']]));
  const before = J(sections);
  const places = find(sections, 'Ann', 'Beatrice');
  places[1].ticked = false;
  const out = M.applyRename(sections, places);
  const changed = J(sections.map((s) => s.elements[0]));
  sections[1].elements[0] = { ...sections[1].elements[0], text: 'Ann, no?' };
  const late = M.applyRename(sections, places);
  ok('R7', J(out.map((s) => [s.id, s.elements.map((e) => e.text)])) === J([['s1', ['Beatrice sees Ann and Beatrice.', 'Nobody.', 'BEATRICE']], ['s2', ['Beatrice?']]])
    && out[0].elements[1] === sections[0].elements[1] && changed === J(JSON.parse(before).map((s) => s.elements[0])) && late[1].elements[0].text === 'Ann, no?', { out, late });
});
check('R8', () => {
  const s = doc(els([['action', 'Ann waits.']]));
  ok('R8', [['', 'Bea'], ['Ann', ''], ['Ann', 'Ann'], ['Zed', 'Bea'], ['  ', 'x']].every(([a, b]) => find(s, a, b).length === 0) && find([], 'Ann', 'Bea').length === 0 && find(s, 'Ann', 'ann').length === 1, [find(s, 'Ann', 'Ann'), find(s, 'Ann', 'ann')]);
});
done();
