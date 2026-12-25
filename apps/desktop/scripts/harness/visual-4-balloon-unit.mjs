// VISUAL 4.4, A LINE OF HER SCRIPT ONTO A PANEL (Nick's yes of Nov 23; Fable, Dec 24, next wave two, part 7). The words and the balloon alone, the real store files, without a browser.
//   B1  what goes: her dialogue, without the name and the direction over it; other words as she selected them; no marks of the editor's
//   B2  a speech balloon with those words, its middle where she dropped it, in her pen's brush and ink; nothing new on the stroke
//   B3  dropped at a corner: the balloon and its tail stay on the sheet
//   B4  dropped on a panel: inside that panel (the smallest that holds the place), tail and all
//   B5  her words stand at the lettering's own size: a line, and a speech of two hundred letters
//   B6  the balloon is a copy: nothing here reads or writes her script, saves or sends
//   M*  each mutant turns its own check red
// Run: node scripts/harness/visual-4-balloon-unit.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const read = (p) => { try { return fs.readFileSync(new URL(p, import.meta.url), 'utf8'); } catch { return ''; } };
function load(src, stubs = {}) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (stubs[p]) return stubs[p]; if (/\/inkAlong$/.test(p)) return { isAlong: () => false, onName: () => false, paintAlong: () => {} }; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}

const I = load(read('../../src/store/ink.ts'), { './mapLines': { MAP_LINES: [], paintMapLine: () => {} } });
const Sh = load(read('../../src/store/inkShape.ts'), { './ink': I });
// the editor's marks, as far as these words go: *bold* and _italic_ lose their signs
const marks = { readLead: () => ({ tokens: [], length: 0 }), stripLine: (s) => s.replace(/[*_]/g, '') };
const L = load(read('../../src/store/inkLetter.ts'), { './ink': I, './inkShape': Sh, './markRuns': marks });
const SRC = read('../../src/store/inkBalloon.ts');
const stubs = { './ink': I, './inkLetter': L };

const PAGE = { w: 600, h: 900 };
const PEN = { tip: 'marker', nib: 'regular', ink: 'walnut', hex: '#336699', size: 7 };
const frame = (ax, ay, bx, by) => Sh.shapeStroke({ points: [] }, { kind: 'frame', a: { x: ax, y: ay }, b: { x: bx, y: by } }, PAGE.w);
const inBox = (p, r, e = 1e-9) => p.x >= r.x0 - e && p.x <= r.x1 + e && p.y >= r.y0 - e && p.y <= r.y1 + e;
const whole = (s, r) => [s.letter.a, s.letter.b, s.letter.tail].every((p) => inBox(p, r)) && s.points.every((p) => inBox(p, r, 1e-6));
const SHEET = { x0: 0, y0: 0, x1: 1, y1: 1.5 };
const measure = (text, size) => text.length * size * 0.5;

function run(B) {
  const results = [];
  const ok = (name, fn) => {
    let pass = false, detail = '';
    try { const got = fn(); pass = !!got.pass; detail = JSON.stringify(got.detail ?? ''); } catch (e) { detail = String(e.message || e).slice(0, 160); }
    results.push({ name, pass, detail });
  };

  ok('B1 her dialogue goes, without the name and the direction; other words as selected; no marks', () => {
    const speech = B.spokenWords([{ type: 'character', text: 'MARA' }, { type: 'parenthetical', text: '(quietly)' }, { type: 'dialogue', text: 'You *kept* it.' }, { type: 'action', text: 'A pause.' }, { type: 'dialogue', text: 'All these years.' }]);
    const plain = B.spokenWords([{ type: 'scene', text: 'INT. HALL - NIGHT' }, { type: 'action', text: 'A door.' }]);
    const none = B.spokenWords([{ type: 'action', text: '   ' }]);
    return { pass: speech === 'You kept it.\nAll these years.' && plain === 'INT. HALL - NIGHT\nA door.' && none === '', detail: { speech, plain, none } };
  });

  ok('B2 a speech balloon with those words where she dropped it, in her pen; nothing new on the stroke', () => {
    const s = B.balloonStroke('You kept it.', { x: 0.5, y: 0.6 }, PAGE, PEN, []);
    const mid = { x: (s.letter.a.x + s.letter.b.x) / 2, y: (s.letter.a.y + s.letter.b.y) / 2 };
    const known = new Set(['points', 'tip', 'nib', 'ink', 'size', 'hex', 'alpha', 'letter']);
    const extra = Object.keys(s).filter((k) => !known.has(k));
    const letterKeys = Object.keys(s.letter).sort().join();
    const pen = s.tip === 'marker' && s.hex === '#336699' && !s.ink && s.size === 7 && !!s.nib && !s.press;
    const inked = B.balloonStroke('Yes.', { x: 0.5, y: 0.6 }, PAGE, { tip: 'pen', nib: 'fine', ink: 'sea' }, []);
    return { pass: s.letter.kind === 'speech' && s.letter.text === 'You kept it.' && Math.abs(mid.x - 0.5) < 1e-9 && Math.abs(mid.y - 0.6) < 1e-9 && s.letter.size === 22 / 600 && !extra.length && letterKeys === 'a,b,kind,size,tail,text' && pen && inked.ink === 'sea' && !inked.hex && !('size' in inked) && inked.nib === 'fine', detail: { mid, extra, letterKeys, pen } };
  });

  ok('B3 dropped at a corner, the balloon and its tail stay on the sheet', () => {
    const corners = [[0, 0], [1, 0], [0, 1.5], [1, 1.5]].map(([x, y]) => B.balloonStroke('You kept it all these years, and never once said.', { x, y }, PAGE, PEN, []));
    return { pass: corners.every((s) => whole(s, SHEET) && s.letter.tail.y > s.letter.b.y), detail: corners.map((s) => [s.letter.a, s.letter.b, s.letter.tail].map((p) => [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100])) };
  });

  ok('B4 dropped on a panel, inside the smallest that holds the place, tail and all', () => {
    const big = frame(0.02, 0.02, 0.98, 0.98), small = frame(0.55, 0.05, 0.95, 0.45), strokes = [small, big];
    const R = { x0: 0.55, y0: 0.05, x1: 0.95, y1: 0.45 };
    const places = [[0.56, 0.06], [0.94, 0.44], [0.75, 0.25]].map(([x, y]) => B.balloonStroke('You kept it all these years, and never once said a word.', { x, y }, PAGE, PEN, strokes));
    const inBig = B.balloonStroke('Yes.', { x: 0.1, y: 0.97 }, PAGE, PEN, strokes);
    return { pass: places.every((s) => whole(s, R)) && whole(inBig, { x0: 0.02, y0: 0.02, x1: 0.98, y1: 0.98 }) && inBig.letter.a.y > 0.6, detail: places.map((s) => [s.letter.a, s.letter.b].map((p) => [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100])) };
  });

  ok('B5 her words stand at the lettering\'s own size: a line, and two hundred letters', () => {
    const long = 'I kept it because you asked me to, the night the last ferry went out, and because nobody else in that house would have. You do not remember asking. That is all right. I remember it for both of us now.';
    const got = ['You kept it.', long].map((words) => {
      const s = B.balloonStroke(words, { x: 0.5, y: 0.7 }, PAGE, PEN, []);
      const w = (s.letter.b.x - s.letter.a.x) * PAGE.w, h = (s.letter.b.y - s.letter.a.y) * PAGE.w;
      const lay = L.letterLayout(s.letter, w * 0.74, h * 0.74, 22, measure);
      return { at: lay.size, lines: lay.lines.length, w: Math.round(w), h: Math.round(h) };
    });
    return { pass: long.length >= 190 && got.every((g) => g.at === 22) && got[0].w < got[1].w && got[0].lines === 1, detail: got };
  });
  return results;
}

const checks = [...run(load(SRC || 'export {};', stubs))];
checks.push({ name: 'B6 a copy: her script is not read or written, nothing is saved or sent', pass: SRC.length > 0 && !/persistence|getJournal|saveJournal|localStorage|sessionStorage|indexedDB|fetch\(/.test(SRC.replace(/\/\/.*$/gm, '')), detail: '' });

const MUTANTS = [
  ['M1 the name goes with the words', 'B1', "said.length ? said : parts", 'parts'],
  ['M2 dropped by its corner', 'B2', 'const cx = hold(at.x, room.x0 + halfW, room.x1 - halfW)', 'const cx = hold(at.x + halfW, room.x0 + halfW, room.x1 - halfW)'],
  ['M3 no room kept for the tail', 'B3', 'room.y1 - halfH - hang', 'room.y1 - halfH'],
  ['M4 the panel not asked', 'B4', "s?.kind === 'frame'", "s?.kind === 'never'"],
  ['M5 a balloon too small for its words', 'B5', 'const h = between(lines * PX * LEAD / SHARE + 14', 'const h = between(lines * PX * 0.5'],
];
for (const [name, target, from, to] of MUTANTS) {
  if (SRC.split(from).length !== 2) { checks.push({ name: `${name}: its line is in the file once`, pass: false, detail: from }); continue; }
  const red = run(load(SRC.replace(from, () => to), stubs)).filter((c) => !c.pass).map((c) => c.name.split(' ')[0]);
  checks.push({ name: `${name} turns ${target} red`, pass: red.includes(target), detail: red.includes(target) ? '' : `red: ${red.join(' ') || 'none'}` });
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail && c.detail !== '""' ? `  [${c.detail}]` : ''}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-4-BALLOON-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
