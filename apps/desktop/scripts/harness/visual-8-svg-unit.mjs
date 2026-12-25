// VISUAL 8.4, A DRAWING THAT STAYS SHARP (Fable, Dec 24, next wave three, part 3): Export's SVG. The real store files, without a browser; the picture itself against the PNG is visual-2-export.mjs E10 and E11.
//   G1  a freehand stroke is one path in its color and width; a pencil keeps its grain and see-through; a marker multiplies, square-ended
//   G2  a line, a box, a circle and a frame go in as those shapes; an arrow as its path
//   G3  lettering goes in as letters, her words escaped, its balloon filled with the paper
//   G4  an erase takes away what was drawn before it, not what was drawn after
//   G5  the paper asked for: a color, or none; the box asked for is the file's own
//   G6  a pen's pressure is a filled shape, see-through once
//   G7  every file is well formed
//   M*  each mutant turns its own check red
// Run: node scripts/harness/visual-8-svg-unit.mjs   (from apps/desktop; browserless)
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
const M = load(read('../../src/store/mapLines.ts'));
const I = load(read('../../src/store/ink.ts'), { './mapLines': M });
const Sh = load(read('../../src/store/inkShape.ts'), { './ink': I });
const L = load(read('../../src/store/inkLetter.ts'), { './ink': I, './inkShape': Sh, './markRuns': { readLead: () => ({ tokens: [], length: 0 }), stripLine: (s) => s } });
const SRC = read('../../src/store/inkSvg.ts');

const W = 600, BOX = { x0: 10, y0: 20, w: 300, h: 200 };
const LOOK = { paper: '#f3ede1', color: '#1a1206', dark: null, letter: { paper: '#ffffff', family: 'Caveat, cursive' }, measure: (text, font) => text.length * Number(/([\d.]+)px/.exec(font)?.[1] ?? 10) * 0.5 };
const line = (x0, y0, x1, y1, extra = {}) => ({ points: [{ x: x0, y: y0 }, { x: x1, y: y1 }], ...extra });
const free = (extra = {}) => ({ points: [{ x: 0.1, y: 0.1 }, { x: 0.15, y: 0.14 }, { x: 0.2, y: 0.1 }, { x: 0.25, y: 0.13 }], ...extra });
const shape = (kind, extra = {}) => Sh.shapeStroke({ points: [], ...extra }, { kind, a: { x: 0.1, y: 0.2 }, b: { x: 0.3, y: 0.3 } }, W);
const count = (s, t) => s.split(t).length - 1;

// well formed: every tag closed, every attribute quoted, no loose < or &
function formed(svg) {
  const body = svg.replace(/^<\?xml[^>]*\?>\s*/, '').trim();
  const stack = [];
  let at = 0;
  const tag = /<(\/?)([a-zA-Z]+)((?:\s+[a-zA-Z0-9:-]+="[^"<]*")*)\s*(\/?)>/y;
  while (at < body.length) {
    if (body[at] === '<') {
      tag.lastIndex = at;
      const m = tag.exec(body);
      if (!m) return `bad tag at ${body.slice(at, at + 60)}`;
      if (m[1]) { if (stack.pop() !== m[2]) return `closed ${m[2]} out of turn`; } else if (!m[4]) stack.push(m[2]);
      at = tag.lastIndex;
    } else {
      const next = body.indexOf('<', at);
      const text = body.slice(at, next < 0 ? body.length : next);
      if (/&(?!amp;|lt;|gt;|quot;)/.test(text)) return `loose & in ${text.slice(0, 40)}`;
      at = next < 0 ? body.length : next;
    }
  }
  return stack.length ? `left open: ${stack.join()}` : '';
}

function run(S) {
  const results = [], made = [];
  const svg = (strokes, look = LOOK, box = BOX) => { const s = S.svgOfDrawing(strokes, W, box, look); made.push(s); return s; };
  const ok = (name, fn) => {
    let pass = false, detail = '';
    try { const got = fn(); pass = !!got.pass; detail = JSON.stringify(got.detail ?? ''); } catch (e) { detail = String(e.message || e).slice(0, 160); }
    results.push({ name, pass, detail });
  };

  ok('G1 a stroke is one path in its color and width; pencil keeps its grain; marker multiplies', () => {
    const pen = svg([free({ hex: '#336699', size: 4 })]);
    const pencil = svg([free({ tip: 'pencil', size: 3 })]);
    const marker = svg([free({ tip: 'marker', size: 8 })]);
    const one = count(pen, '<path') === 1 && pen.includes('stroke="#336699"') && pen.includes('stroke-width="4"') && pen.includes('stroke-linecap="round"') && pen.includes('Q') && !pen.includes('opacity=');
    const grain = count(pencil, '<path') === 2 && pencil.includes('stroke-dasharray="5.7 2.55"') && pencil.includes('opacity="0.62"');
    const flat = marker.includes('mix-blend-mode:multiply') && marker.includes('stroke-linecap="square"') && marker.includes('opacity="0.4"');
    return { pass: one && grain && flat, detail: { one, grain, flat } };
  });

  ok('G2 a line, a box, a circle and a frame as those shapes; an arrow as its path', () => {
    const all = svg([shape('line'), shape('box'), shape('circle'), shape('frame')]);
    const arrow = svg([shape('arrow')]);
    const got = all.includes('<line x1="60" y1="120" x2="180" y2="180"') && count(all, '<rect x="60" y="120" width="120" height="60"') === 2 && all.includes('<ellipse cx="120" cy="150" rx="60" ry="30"') && !all.includes('<path');
    const pencilBox = svg([shape('box', { tip: 'pencil' })]);
    return { pass: got && arrow.includes('<path') && !arrow.includes('<line') && pencilBox.includes('stroke-dasharray'), detail: { got } };
  });

  ok('G3 lettering as letters, her words escaped, its balloon filled with the paper', () => {
    const words = 'Who\'s <there> & "why"?';
    const balloon = L.letterStroke({ points: [] }, { ...L.newLetter('speech', { x: 0.05, y: 0.05 }, { x: 0.45, y: 0.25 }, W, false), text: words });
    const got = svg([balloon]);
    const text = [...got.matchAll(/<text [^>]*>([^<]*)<\/text>/g)].map((m) => m[1]).join(' ').replace(/\s+/g, ' ');
    const back = text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
    return { pass: back === words && got.includes('fill="#ffffff"') && got.includes('font-family="Caveat, cursive"') && got.includes('text-anchor="middle"'), detail: { back } };
  });

  ok('G4 an erase takes away what was drawn before it, not after', () => {
    const first = line(0.1, 0.1, 0.3, 0.1, { hex: '#111111' }), rub = line(0.2, 0.08, 0.2, 0.12, { eraser: true }), later = line(0.1, 0.2, 0.3, 0.2, { hex: '#222222' });
    const got = svg([first, rub, later]);
    const masked = /<g mask="url\(#rub1\)">(.*?)<\/g>/.exec(got)?.[1] ?? '';
    const none = svg([rub, later]);
    const two = svg([first, rub, later, rub, line(0.1, 0.3, 0.2, 0.3, { hex: '#333333' })]);
    return { pass: masked.includes('#111111') && !masked.includes('#222222') && got.indexOf('#222222') > got.indexOf('</g>') && /<mask id="rub1"[^>]*>.*stroke="#000000".*<\/mask>/.test(got) && !none.includes('<mask') && count(two, '<mask ') === 2 && /<g mask="url\(#rub2\)"><g mask="url\(#rub1\)">/.test(two), detail: { masked: masked.slice(0, 80) } };
  });

  ok('G5 the paper asked for, or none; the box asked for is the file\'s', () => {
    const on = svg([free()]), off = svg([free()], { ...LOOK, paper: null });
    const head = on.includes('width="300" height="200" viewBox="10 20 300 200"');
    return { pass: head && on.includes('<rect x="10" y="20" width="300" height="200" fill="#f3ede1"/>') && !off.includes('<rect') && on.includes('stroke="#1a1206"'), detail: { head } };
  });

  ok('G6 a pen\'s pressure is a filled shape, see-through once', () => {
    const got = svg([{ points: [{ x: 0.1, y: 0.1, p: 0.2 }, { x: 0.2, y: 0.12, p: 0.9 }, { x: 0.3, y: 0.1, p: 0.4 }], press: true, alpha: 0.5, size: 6 }]);
    return { pass: count(got, '<path') === 1 && got.includes('fill="#1a1206"') && !got.includes('stroke=') && got.includes('A') && got.includes('opacity="0.5"'), detail: { n: count(got, '<path') } };
  });

  ok('G7 every file is well formed', () => {
    const bad = made.map(formed).filter(Boolean);
    return { pass: made.length > 8 && !bad.length, detail: { n: made.length, bad: bad.slice(0, 2) } };
  });
  return results;
}

const S = () => load(SRC || 'export {};', { './ink': I });
const checks = [...run(S())];
const MUTANTS = [
  ['M1 the marker painted over', 'G1', "s.op === 'multiply' ? ' style=\"mix-blend-mode:multiply\"' : ''", "''"],
  ['M2 shapes left as paths', 'G2', 'if (!shape || shape.kind', 'if (true || !shape || shape.kind'],
  ['M3 her words not escaped', 'G3', '>${esc(text)}</text>', '>${text}</text>'],
  ['M4 an erase taking what came after', 'G4', "if (rub) rubs.push(element); else { settle(); drawn.push(element); }", 'if (rub) rubs.push(element); else drawn.push(element);'],
  ['M5 the paper always there', 'G5', 'const ground = look.paper ?', 'const ground = true ?'],
];
for (const [name, target, from, to] of MUTANTS) {
  if (SRC.split(from).length !== 2) { checks.push({ name: `${name}: its line is in the file once`, pass: false, detail: from }); continue; }
  const red = run(load(SRC.replace(from, () => to), { './ink': I })).filter((c) => !c.pass).map((c) => c.name.split(' ')[0]);
  checks.push({ name: `${name} turns ${target} red`, pass: red.includes(target), detail: red.includes(target) ? '' : `red: ${red.join(' ') || 'none'}` });
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail && c.detail !== '""' ? `  [${c.detail}]` : ''}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-8-SVG-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
