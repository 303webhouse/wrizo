// BROWSERLESS CHECK for ARBOR'S LIVE PIECES (VISUAL-B; Fable, Dec 23, 8:04 pm: "Border, rose and title frame: yours, as live pieces, so they are sharp at every size and speak to a reader of the screen. The
// title is the Board's own name."). apps/desktop/src/studio/map/arbor/Frame.tsx and spots.ts are loaded through TypeScript and drawn to markup, on rolled lands.
//   F1  the title is the Board's own name, as words a reader hears; the border and the rose are hidden from a reader, and nothing says a number
//   F2  with no name there is no frame
//   F3  the rose stands where the picture's compass lines meet, and on open water
//   F4  the title's frame lies on blank ground: no coast under its panel, no high ground, clear of the rose, inside the margin
//   F5  a long name is cut short, and its frame keeps to about a third of the sheet
//   F6  the frame keeps off what she has set down
//   F7  it takes no press
//   M*  each of these goes red on a piece spoiled on purpose
// Run (from apps/desktop): node scripts/harness/map-arbor-frame-unit.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const lf = (s) => s.split('\r\n').join('\n');
const SRC = new URL('../../src/studio/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).slice(0, 600)}]` : ''}`); if (!cond) fails += 1; };
const verdict = () => { console.log(fails === 0 ? `\nMAP-ARBOR-FRAME-UNIT VERIFY: PASS (${checks} checks)` : `\nMAP-ARBOR-FRAME-UNIT VERIFY: FAIL - ${fails}/${checks} failed`); };
if (process.env.HARNESS_PARKED === '1') { console.log('MAP-ARBOR-FRAME-UNIT PARKED: PASS (0 records)'); process.exit(0); }

const FILES = ['map/arbor/Frame.tsx', 'map/arbor/spots.ts', 'map/arbor/colours.ts', 'map/looks/arbor.ts', 'map/ground.ts'];
const missing = FILES.filter((f) => !fs.existsSync(new URL(f, SRC)));
if (missing.length) { ok(false, `F0 the files exist: missing ${missing.join(', ')}`); verdict(); process.exit(1); }
/** the files run as they are; `spoil` swaps text in one of them first, and fails loudly if the text is not there */
const world = (spoil) => {
  const cache = {};
  const load = (name) => {
    if (cache[name]) return cache[name].exports;
    const file = fs.existsSync(new URL(`${name}.tsx`, SRC)) ? `${name}.tsx` : `${name}.ts`;
    let text = lf(fs.readFileSync(new URL(file, SRC), 'utf8'));
    if (spoil && spoil.file === name) {
      if (!text.includes(spoil.from)) throw new Error(`nothing to spoil in ${name}: ${spoil.from}`);
      text = text.split(spoil.from).join(spoil.to);
    }
    const out = ts.transpileModule(text, { fileName: file, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX } }).outputText;
    const m = (cache[name] = { exports: {} });
    const at = name.split('/').slice(0, -1);
    new Function('require', 'module', 'exports', out)((p) => {
      if (p === 'react' || p === 'react/jsx-runtime') return require(p);
      if (!p.startsWith('.')) throw new Error(`${name} imports ${p}`);
      const parts = [...at];
      for (const s of p.split('/')) { if (s === '..') parts.pop(); else if (s !== '.') parts.push(s); }
      return load(parts.join('/'));
    }, m, m.exports);
    return m.exports;
  };
  return { L: load('land/land'), T: load('land/lines'), G: load('map/ground'), S: load('map/arbor/spots'), F: load('map/arbor/Frame') };
};

const W = 1262, H = 788, U = (W / 1600) / 1.012, NAME = 'The Salt Road';
const LANDS = [['coast', 11], ['island', 5], ['inlandSea', 3], ['headland', 8]];
/** the markup with everything a reader is not told cut away */
const heard = (markup) => {
  let out = '', depth = 0;
  const tags = markup.split(/(<[^>]+>)/);
  for (const t of tags) {
    if (!t) continue;
    if (t.startsWith('<')) {
      const closes = t.startsWith('</'), alone = t.endsWith('/>');
      if (depth) { if (closes) depth -= 1; else if (!alone) depth += 1; } else if (!closes && !alone && /aria-hidden="true"/.test(t)) depth = 1;
      continue;
    }
    if (!depth) out += t;
  }
  return out;
};
const num = (s) => Number(s);
const measure = (w) => {
  const { L, T, G, S, F } = w;
  const draw = (land, props) => renderToStaticMarkup(React.createElement(F.ArborFrame, { land, width: W, height: H, view: '3d', ...props }));
  const seen = LANDS.map(([shape, seed]) => {
    const land = L.roll(shape, seed), lines = T.linesOf(land), win = G.windowOf(W, H), markup = draw(land, { name: NAME });
    const at = /<g transform="translate\(([\d.]+) ([\d.]+)\)">/.exec(markup), rose = S.arborRose(lines, win), g = G.groundOf(land, win);
    const inPicture = S.arborRose(g.lines, g.win), circle = /<circle cx="([\d.]+)" cy="([\d.]+)"/.exec(markup);
    const title = at ? { x: num(at[1]), y: num(at[2]) } : null;
    let coast = 0, high = 0, hitRose = 0, outside = 0;
    if (title) {
      const hw = 112 * U, hh = 27 * U;
      for (let y = Math.round(title.y - hh); y <= title.y + hh; y += 2) for (let x = Math.round(title.x - hw); x <= title.x + hw; x += 2) {
        if (x < 36 * U || y < 36 * U || x > W - 36 * U || y > H - 36 * U) { outside += 1; continue; }
        const k = y * W + x;
        if (Math.abs(g.sea[k]) < 2) coast += 1;
        if (g.height[k] > 30) high += 1;
        if ((x - rose.x) ** 2 + (y - rose.y) ** 2 < (62 * U) ** 2) hitRose += 1;
      }
    }
    return {
      markup, title, rose, coast, high, hitRose, outside,
      same: Math.abs(inPicture.x - rose.x) < 0.01 && Math.abs(inPicture.y - rose.y) < 0.01 && !!circle && Math.abs(num(circle[1]) - rose.x) < 0.1 && Math.abs(num(circle[2]) - rose.y) < 0.1,
      open: g.sea[Math.round(rose.y) * W + Math.round(rose.x)] / g.u,
    };
  });
  const land = L.roll('coast', 11);
  const long = draw(land, { name: 'The Salt Road and Everything Past the Marsh Where Nobody Goes After Dark Any More' });
  const bare = draw(land, {}), first = seen[0].title;
  const kept = first && draw(land, { name: NAME, keep: [{ x0: first.x - 150, y0: first.y - 60, x1: first.x + 150, y1: first.y + 60 }] });
  const moved = kept && /<g transform="translate\(([\d.]+) ([\d.]+)\)">/.exec(kept);
  const widest = Math.max(...[...long.matchAll(/<path d="M([-\d. L]+)Z?" fill="#DAB97E"/g)].flatMap((m) => m[1].split('L').map((p) => Math.abs(num(p.trim().split(' ')[0])))), 0);
  return { seen, long, bare, first, moved: moved && { x: num(moved[1]), y: num(moved[2]) }, widest };
};

const Q = {
  f1: (m) => m.seen.every((s) => heard(s.markup).trim() === NAME && !/\d/.test(heard(s.markup))),
  f2: (m) => !/<text/.test(m.bare) && /<circle/.test(m.bare),
  f3: (m) => m.seen.every((s) => s.same) && m.seen.every((s) => s.open > 72),
  f4: (m) => m.seen.every((s) => s.title && s.coast === 0 && s.high === 0 && s.hitRose === 0 && s.outside === 0),
  f5: (m) => /…<\/text>/.test(m.long) && m.widest > 100 && m.widest < W / 4,
  f6: (m) => m.moved && m.first && (Math.abs(m.moved.x - m.first.x) > 150 || Math.abs(m.moved.y - m.first.y) > 60),
  f7: (m) => m.seen.every((s) => /^<svg[^>]*pointer-events:none/.test(s.markup)),
};
const r = measure(world(null));
ok(Q.f1(r), 'F1 the title is the Board\'s own name, as words a reader hears; border and rose are hidden from a reader, and nothing says a number', r.seen.map((s) => heard(s.markup)).join(' | '));
ok(Q.f2(r), 'F2 with no name there is no frame', '');
ok(Q.f3(r), 'F3 the rose stands where the picture\'s compass lines meet, and on open water', r.seen.map((s) => `${s.same ? 'same' : 'APART'} ${s.open.toFixed(0)}u`).join(', '));
ok(Q.f4(r), 'F4 the title\'s frame lies on blank ground: no coast, no high ground, clear of the rose, inside the margin', r.seen.map((s) => `coast ${s.coast} high ${s.high} rose ${s.hitRose} out ${s.outside}`).join(' | '));
ok(Q.f5(r), 'F5 a long name is cut short and its frame keeps to about a third of the sheet', `half width ${r.widest.toFixed(0)} of ${W}`);
ok(Q.f6(r), 'F6 the frame keeps off what she has set down', r.moved && r.first ? `${r.first.x},${r.first.y} then ${r.moved.x},${r.moved.y}` : 'no frame');
ok(Q.f7(r), 'F7 the pieces take no press', '');

const FRAME = 'map/arbor/Frame', SPOTS = 'map/arbor/spots';
const mutants = [
  ['M1 the title hidden from a reader', 'f1', { file: FRAME, from: '<g transform={`translate(${f(cx)} ${f(cy)})`}>', to: '<g aria-hidden="true" transform={`translate(${f(cx)} ${f(cy)})`}>' }],
  ['M2 a frame with no name', 'f2', { file: FRAME, from: 'const title = shown ? ', to: "const title = (shown = shown || ' ') ? " }],
  ['M3 the rose put ashore', 'f3', { file: SPOTS, from: 'return { x, y };\n}\n\n/**', to: 'return { x: win.w / 3, y: win.h / 6 };\n}\n\n/**' }],
  ['M4 the frame laid on whatever is there', 'f4', { file: SPOTS, from: 'const score = -under * 1e6 + ', to: 'const score = under * 1e6 + ' }],
  ['M5 a long name left whole', 'f5', { file: FRAME, from: 'if (runs(shown, size) > room) shown', to: 'if (false) shown' }],
  ['M6 what she set down forgotten', 'f6', { file: SPOTS, from: 'else if (keep.some(', to: 'else if (keep.slice(0, 0).some(' }],
  ['M7 the pieces take the press', 'f7', { file: FRAME, from: "pointerEvents: 'none'", to: "pointerEvents: 'auto'" }],
];
for (const [name, key, spoil] of mutants) {
  let red = false, why = '';
  try { red = !Q[key](measure(world(spoil))); } catch (e) { why = e.message; }
  ok(red && !why, `${name} goes red (${key.toUpperCase()})`, why);
}
verdict();
process.exit(fails ? 1 : 0);
