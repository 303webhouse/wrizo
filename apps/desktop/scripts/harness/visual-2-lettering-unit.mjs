// THE INK STUDIO 2.3, LETTERING, the parts with no browser (data D2, Nick, Nov 23: "text boxes and balloons, saved as things she can still change tomorrow"; slice 2's line: "text box, speech and thought
// balloons, caption, sound effect, label, upright text"; Fable, Dec 3, 7:08 am: yes to the plan). The real store/ink.ts, store/inkShape.ts, store/inkLetter.ts and store/inkSelection.ts.
//   U1  the read understands the six kinds; anything else is plain ink
//   U2  a balloon's outline is a stroke's own points, with its tail; a thought's is a cloud; the rest are their rectangles
//   U3  her words wrap to the room they have and shrink when they are many; her line breaks stay
//   U4  a sound effect fills its place; upright text stands in columns, left to right
//   U5  move, resize and copy carry the corners, the tail and the size of the letters; a corner or the tail changes it
//   U6  a tap inside takes it, the topmost first
//   U7  painted: a balloon is filled with the paper and holds the words; a text box paints the words alone
//   U8  the words kept are the words typed, without the editor's bold and italic marks; a dash of hers stays
// Run: node scripts/harness/visual-2-lettering-unit.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
// the pen paints a map's river, road or border through store/mapLines.ts, which loads nothing: the real one, not a stand-in (NOMAD, Dec 24)
const mapLines = (() => { const m = { exports: {} }; new Function('module', 'exports', ts.transpileModule(fs.readFileSync(new URL('../../src/store/mapLines.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(m, m.exports); return m.exports; })();
const read = (p) => { try { return fs.readFileSync(new URL(p, import.meta.url), 'utf8'); } catch { return ''; } };
function load(src, stubs = {}) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (stubs[p]) return stubs[p]; if (/\/mapLines$/.test(p)) return mapLines; if (/\/inkAlong$/.test(p)) return { isAlong: () => false, onName: () => false, paintAlong: () => {} }; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, fn) => {
  let pass = false, detail = '';
  try { const got = fn(); pass = !!got.pass; detail = JSON.stringify(got.detail ?? ''); } catch (e) { detail = String(e.message || e).slice(0, 120); }
  checks.push({ name, pass });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail && detail !== '""' ? `  [${detail}]` : ''}`);
};

const any = new Proxy({}, { get: () => ({}) });
const Ink = load(read('../../src/store/ink.ts'));
const Shape = load(read('../../src/store/inkShape.ts'), { './ink': Ink });
const Marks = load(read('../../src/store/markRuns.ts'), any);
const L = load(read('../../src/store/inkLetter.ts') || 'export {};', { './ink': Ink, './inkShape': Shape, './markRuns': Marks });
const Sel = load(read('../../src/store/inkSelection.ts'), { './ink': Ink, './inkShape': Shape });
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const W = 600;
const KINDS = ['text', 'speech', 'thought', 'caption', 'sound', 'label'];
const make = (kind, more = {}) => L.letterStroke({ points: [], tip: 'pen', nib: 'regular', ink: 'walnut' }, { ...L.newLetter(kind, { x: 0.2, y: 0.2 }, { x: 0.6, y: 0.4 }, W, false), ...more });
const bounds = (s) => Ink.strokeBox(s);
// a canvas that records what is asked of it; a letter is 0.6 of its size wide
function recorder() {
  const log = [];
  let font = '10px x';
  const px = () => Number(/([\d.]+)px/.exec(font)?.[1] ?? 10);
  const ctx = new Proxy({}, {
    get: (t, k) => {
      if (k === 'log') return log;
      if (k === 'font') return font;
      if (k === 'canvas') return {};
      if (k === 'measureText') return (s) => ({ width: [...s].length * px() * 0.6 });
      if (k in t) return t[k];
      return (...args) => { log.push([k, ...args, t.fillStyle]); };
    },
    set: (t, k, v) => { if (k === 'font') font = v; else t[k] = v; return true; },
  });
  return ctx;
}
const measure = (s, size) => [...s].length * size * 0.6;

ok('U1 the six kinds are read; anything else is plain ink', () => {
  const yes = KINDS.map((k) => Ink.letterOf(make(k))?.kind);
  const no = [{ points: [] }, { points: [], letter: { kind: 'poem', a: { x: 0, y: 0 }, b: { x: 1, y: 1 }, text: '', size: 0.03 } }, { points: [], letter: { kind: 'text', a: { x: 0, y: 0 }, text: 'x', size: 0.03 } }, { points: [], letter: { kind: 'text', a: { x: 0, y: 0 }, b: { x: 1, y: 1 }, size: 0.03 } }].map((s) => Ink.letterOf(s));
  return { pass: yes.join() === KINDS.join() && L.LETTER_KINDS.join() === KINDS.join() && no.every((x) => x === null), detail: { yes, no } };
});
ok('U2 a speech balloon\'s points reach its tail; a thought is a cloud; the rest are rectangles', () => {
  const speech = make('speech'), thought = make('thought'), caption = make('caption');
  const tail = speech.letter.tail;
  const reaches = speech.points.some((p) => near(p.x, tail.x) && near(p.y, tail.y));
  const inPlace = thought.points.every((p) => p.x >= 0.2 - 1e-9 && p.x <= 0.6 + 1e-9 && p.y >= 0.2 - 1e-9 && p.y <= 0.4 + 1e-9);
  const b = bounds(thought), c = bounds(caption);   // its bounds reach the tail, where its bubbles go
  return { pass: reaches && tail.y > 0.4 && thought.points.length > 40 && !!thought.letter.tail && inPlace && near(b.y1, thought.letter.tail.y) && caption.points.length === 8 && !caption.letter.tail && near(c.x0, 0.2) && near(c.x1, 0.6) && ['text', 'sound', 'label'].every((k) => make(k).points.length === 8), detail: { reaches, tail, thought: thought.points.length, caption: caption.points.length } };
});
ok('U3 words wrap to their room, shrink when many; her breaks stay', () => {
  const short = L.letterLayout({ kind: 'text', text: 'one two', upright: false }, 200, 100, 20, measure);
  const wrapped = L.letterLayout({ kind: 'text', text: 'one two three four', upright: false }, 100, 200, 20, measure);
  const broke = L.letterLayout({ kind: 'text', text: 'a\n\nb', upright: false }, 200, 200, 20, measure);
  const many = L.letterLayout({ kind: 'text', text: 'word '.repeat(60).trim(), upright: false }, 150, 90, 20, measure);
  const fits = wrapped.lines.every((l) => measure(l, wrapped.size) <= 100);
  return { pass: short.lines.join('|') === 'one two' && short.size === 20 && wrapped.lines.length > 1 && wrapped.lines.join(' ') === 'one two three four' && fits && broke.lines.join('|') === 'a||b' && many.size < 20 && many.size >= 7 && many.lines.join(' ') === 'word '.repeat(60).trim(), detail: { short: short.lines, wrapped: wrapped.lines, broke: broke.lines, many: many.size } };
});
ok('U4 a sound effect fills its place; upright stands in columns', () => {
  const bang = L.letterLayout({ kind: 'sound', text: 'BANG', upright: false }, 480, 100, 56, measure);
  const small = L.letterLayout({ kind: 'sound', text: 'BANG', upright: false }, 120, 100, 56, measure);
  const up = L.letterLayout({ kind: 'text', text: 'KA\nBOOM', upright: true }, 200, 200, 20, measure);
  const tall = L.letterLayout({ kind: 'text', text: 'abcdefghij', upright: true }, 200, 90, 20, measure);
  return { pass: bang.size > 56 && measure('BANG', bang.size) <= 480 && bang.size * 1.1 <= 100 + 1e-6 && small.size < bang.size && measure('BANG', small.size) <= 120 + 1e-6 && up.columns.join('|') === 'KA|BOOM' && tall.columns.length > 1 && tall.columns.join('') === 'abcdefghij' && tall.columns.every((c) => c.length * tall.size * 1.1 <= 90 + 1e-6), detail: { bang: bang.size, small: small.size, up: up.columns, tall: tall.columns } };
});
ok('U5 move, resize and copy carry corners, tail and letter size; a corner or the tail changes it', () => {
  const s = make('speech', { text: 'Hi' });
  const moved = Ink.translateGroup([s], [0], 0.1, 0.05)[0];
  const sized = Sel.scaleSelection([s], [0], { x: 0.2, y: 0.2 }, 2)[0];
  const copy = Sel.copySelection([s], [0], W);
  const h = L.letterHandles(s.letter);
  const corner = L.withHandle(s, 2, { x: 0.8, y: 0.5 }, W), tail = L.withHandle(s, 4, { x: 0.7, y: 0.6 }, W);
  return { pass: near(moved.letter.a.x, 0.3) && near(moved.letter.tail.y, s.letter.tail.y + 0.05) && moved.letter.text === 'Hi' && near(sized.letter.size, s.letter.size * 2) && near(sized.letter.b.x, 1.0) && copy.next.length === 2 && copy.next[1].letter.a.x > s.letter.a.x && h.length === 5 && L.letterHandles(make('caption').letter).length === 4 && near(corner.letter.a.x, 0.2) && near(corner.letter.b.x, 0.8) && near(corner.letter.tail.x, s.letter.tail.x) && near(tail.letter.tail.x, 0.7) && near(tail.letter.b.x, 0.6) && tail.points.some((p) => near(p.x, 0.7) && near(p.y, 0.6)), detail: { size: [s.letter.size, sized.letter.size], handles: h.length } };
});
ok('U6 a tap inside takes it, the topmost first', () => {
  const under = make('caption'), over = make('text');
  const line = { points: [{ x: 0.1, y: 0.9 }, { x: 0.9, y: 0.9 }], tip: 'pen' };
  const got = [Sel.pickAt([under, over, line], 0.4, 0.3, W).join(), Sel.pickAt([under, line], 0.4, 0.3, W).join(), Sel.pickAt([under, over], 0.9, 0.7, W).join(), L.letterAt([under, over, line], 0.4, 0.3), L.letterAt([line], 0.4, 0.3)];
  return { pass: got[0] === '1' && got[1] === '0' && got[2] === '' && got[3] === 1 && got[4] === null, detail: got };
});
ok('U7 a balloon is filled with the paper and holds the words; a text box paints the words alone', () => {
  const paint = (kind, text) => { const ctx = recorder(); Ink.setLetterLook(ctx, { paper: '#FFEEDD', family: 'serif' }); Ink.renderStroke(ctx, make(kind, { text }), W, '#112233'); return ctx.log; };
  const speech = paint('speech', 'Hello'), text = paint('text', 'Hello'), thought = paint('thought', ''), label = paint('label', 'Here');
  const filled = (log) => log.some((e) => e[0] === 'fill' && e[e.length - 1] === '#FFEEDD');
  const words = (log) => log.filter((e) => e[0] === 'fillText').map((e) => e[1]).join('|');
  const stroked = (log) => log.some((e) => e[0] === 'stroke');
  return { pass: filled(speech) && stroked(speech) && words(speech) === 'Hello' && !filled(text) && !stroked(text) && words(text) === 'Hello' && filled(thought) && thought.filter((e) => e[0] === 'arc').length >= 3 && words(thought) === '' && filled(label) && !stroked(label), detail: { speech: words(speech), text: words(text), arcs: thought.filter((e) => e[0] === 'arc').length } };
});
ok('U8 the words as typed, without bold and italic marks; her dash stays', () => {
  const got = L.plainWords('- no, **wait**\n*run*  2 * 3');
  return { pass: got === '- no, wait\nrun  2 * 3', detail: got };
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-2-LETTERING-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
