// GUIDES, BROWSERLESS (INK, Dec 24; next-wave-4-brief-dec24.md, section 2): store/inkGuides.ts (the geometry), components/ink/guideTool.ts (what lies on the open Sheet) and, as source, the roads they take.
// Each check goes red first (its mutant is a line of the source made wrong).
//   R  RULER        a stroke that starts near the ruler runs along it; one that starts away from it is free
//   P  PERSPECTIVE  a stroke that sets off toward a point (within ten degrees, either way) runs on the ray to it; the better of two wins
//   G  GRID         with Snap, a stroke that starts on a grid line and sets off along it stays on it; corners stand on crossings, on all four grids
//   D  DRAWN        the grids cover the Sheet, their lines through the crossings
//   M  MIRROR       the twin across the middle, its pressure and brush kept; lettering has none
//   S  STATE        nothing on any Sheet until she asks; the guides are one Sheet's alone and go when she leaves it
//   W  ROADS        the drawing asks them as she draws and puts the twin in the same step; nothing that prints or exports knows of them
// Run: node scripts/harness/ink-guides-unit-dec24.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..'), SRC = path.join(ROOT, 'src');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const read = (p) => lf(fs.readFileSync(path.join(SRC, p), 'utf8'));
const SRCS = { geo: read('store/inkGuides.ts'), tool: read('components/ink/guideTool.ts'), cap: read('components/ink/inkCapture.ts') };
let n = 0, total = 0, failed = 0;

async function load(over) {
  try {
    const res = await esbuild.build({ stdin: { contents: "export * as geo from './store/inkGuides'; export * as tool from './components/ink/guideTool';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent',
      plugins: [{ name: 'over', setup(b) { b.onLoad({ filter: /store[\\/]inkGuides\.ts$/ }, () => ({ contents: over.geo ?? SRCS.geo, loader: 'ts' })); b.onLoad({ filter: /ink[\\/]guideTool\.ts$/ }, () => ({ contents: over.tool ?? SRCS.tool, loader: 'ts' })); } }] });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 160) }; }
}
const mut = (k, from, to) => { if (!SRCS[k].includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 70)); return { [k]: SRCS[k].split(from).join(to) }; };
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
const same = (p, q, e) => !!p && near(p.x, q.x, e) && near(p.y, q.y, e);
const rad = (d) => (d * Math.PI) / 180;

async function checks(over = {}) {
  const M = await load(over);
  const out = []; const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (M.error) { ok('R0 the module loads', false, M.error); return out; }
  const G = M.geo, T = M.tool, none = G.NO_GUIDES, cap = over.cap ?? SRCS.cap;
  const S = 0.1, NEAR = 0.02;
  // R
  const ruled = { ...none, ruler: { a: { x: 0.1, y: 0.2 }, b: { x: 0.9, y: 0.6 } } };
  const l = G.lineFor(ruled, 0, NEAR, { x: 0.3, y: 0.31 }, null), p = l && G.project({ x: 0.5, y: 0.9 }, l);
  ok('R1 a stroke that starts near the ruler runs along it (every point put onto it), from its first point; one that starts away from it is free', !!l && G.offLine(p, G.lineThrough(ruled.ruler.a, ruled.ruler.b)) < 1e-9 && G.offLine({ x: 0.3, y: 0.31 }, l) <= NEAR && G.lineFor(ruled, 0, NEAR, { x: 0.3, y: 0.6 }, null) === null && G.lineFor(ruled, 0, NEAR, { x: 0.3, y: 0.6 }, { x: 0.5, y: 0.6 }) === null, { l });
  // P
  const vp = { x: 0.5, y: 0.5 }, one = { ...none, points: [vp] }, from = { x: 0.2, y: 0.8 };
  const at = (deg, r = 0.1, o = from) => ({ x: o.x + Math.cos(rad(deg)) * r, y: o.y + Math.sin(rad(deg)) * r });
  const toward = G.lineFor(one, 0, NEAR, from, at(-45 + 7)), away = G.lineFor(one, 0, NEAR, from, at(135 - 7)), off = G.lineFor(one, 0, NEAR, from, at(-45 + 14));
  ok('P1 a stroke that sets off toward a point, or straight from it, within ten degrees, runs on the ray through its start to that point; further off it is free', !!toward && !!away && G.offLine(vp, toward) < 1e-9 && G.offLine(from, toward) < 1e-9 && G.offLine(vp, away) < 1e-9 && off === null && G.lineFor(one, 0, NEAR, from, null) === null && G.lineFor(one, 0, NEAR, { x: 0.505, y: 0.5 }, at(0, 0.1, { x: 0.505, y: 0.5 })) === null, { toward, off });
  const two = { ...none, points: [{ x: 0.9, y: 0.8 }, { x: 0.9, y: 0.7 }] }, picked = G.lineFor(two, 0, NEAR, from, at(-7));
  ok('P2 of two points near the way she set off, the one she is more nearly making for', !!picked && G.offLine(two.points[1], picked) < 1e-9, { picked });
  // G
  const sq = { ...none, grid: 'square', snap: true };
  const h = G.lineFor(sq, S, NEAR, { x: 0.33, y: 0.41 }, { x: 0.45, y: 0.42 }), v = G.lineFor(sq, S, NEAR, { x: 0.31, y: 0.45 }, { x: 0.32, y: 0.6 });
  ok('G1 with Snap, a stroke that starts near a grid line and sets off along it stays on that line; off the line, across it, or with Snap off, it is free', !!h && near(G.project({ x: 0.7, y: 0.9 }, h).y, 0.4) && !!v && near(G.project({ x: 0.7, y: 0.9 }, v).x, 0.3) && G.lineFor(sq, S, NEAR, { x: 0.35, y: 0.45 }, { x: 0.5, y: 0.45 }) === null && G.lineFor(sq, S, NEAR, { x: 0.33, y: 0.41 }, { x: 0.43, y: 0.51 }) === null && G.lineFor({ ...sq, snap: false }, S, NEAR, { x: 0.33, y: 0.41 }, { x: 0.45, y: 0.42 }) === null, { h, v });
  const onFamilies = (kind, q) => G.WAYS[kind].every((deg) => { const s = G.apart(kind, S), d = -q.x * Math.sin(rad(deg)) + q.y * Math.cos(rad(deg)); return Math.abs(d / s - Math.round(d / s)) < 1e-6; });
  const tries = []; for (let i = 0; i < 60; i++) tries.push({ x: (i * 0.137) % 1, y: (i * 0.291) % 1.4 });
  const nodesOk = ['square', 'dots', 'slanted', 'hex'].every((kind) => tries.every((q) => { const m = G.nearestNode(kind, S, q); return onFamilies(kind, m) && Math.hypot(m.x - q.x, m.y - q.y) <= S * 0.75; }));
  ok('G2 on all four grids a corner stands on a crossing of the grid\'s own lines, the nearest one', nodesOk && same(G.nearestNode('square', S, { x: 0.34, y: 0.36 }), { x: 0.3, y: 0.4 }) && same(G.nearestNode('slanted', S, { x: 0.001, y: 0.099 }), { x: 0, y: 0.1 }) && same(G.nearestNode('hex', S, { x: 0.099, y: 0.001 }), { x: 0.1, y: 0 }));
  const sl = G.lineFor({ ...none, grid: 'slanted', snap: true }, S, NEAR, { x: 0, y: 0.101 }, { x: 0.087, y: 0.151 });
  ok('G3 a slanted grid\'s own slant is followed', !!sl && near(sl.d.y / sl.d.x, Math.tan(rad(30)), 1e-9) && G.offLine({ x: 0, y: 0.1 }, sl) < 1e-9, { sl });
  ok('G4 a shape\'s corner: on the crossing with Snap; else on the ruler where it is near; else where she put it', same(G.cornerAt({ ...sq, ruler: ruled.ruler }, S, NEAR, { x: 0.34, y: 0.36 }), { x: 0.3, y: 0.4 }) && G.offLine(G.cornerAt(ruled, S, NEAR, { x: 0.5, y: 0.41 }), G.lineThrough(ruled.ruler.a, ruled.ruler.b)) < 1e-9 && same(G.cornerAt({ ...sq, snap: false }, S, NEAR, { x: 0.34, y: 0.36 }), { x: 0.34, y: 0.36 }));
  // D
  const vert = G.gridLines('square', 40, 90, 600, 900), flat = G.gridLines('square', 40, 0, 600, 900), diag = G.gridLines('slanted', 40, 30, 600, 900);
  const covers = (lines, deg, sp) => { const ds = lines.map(([a]) => -a.x * Math.sin(rad(deg)) + a.y * Math.cos(rad(deg))).sort((x, y) => x - y), cs = [0, 600, -0, 600].map((x, i) => -x * Math.sin(rad(deg)) + (i > 1 ? 900 : 0) * Math.cos(rad(deg))); return ds.every((d, i) => i === 0 || near(d - ds[i - 1], sp, 1e-6)) && ds[0] <= Math.min(...cs) + sp && ds[ds.length - 1] >= Math.max(...cs) - sp; };
  const hx = G.hexes(20, 600, 900), corners = hx.flat();
  ok('D1 the grids cover the Sheet: parallel lines one step apart from edge to edge; hexagons whose corners are crossings of the hex grid, over all of it', vert.length === 16 && flat.length === 23 && covers(vert, 90, 40) && covers(flat, 0, 40) && covers(diag, 30, (40 * Math.sqrt(3)) / 2) && diag.every(([a, b]) => Math.hypot(b.x - a.x, b.y - a.y) > 1000) && G.stepOf('hex', 40) === 20 && corners.every((q) => { const m = G.nearestNode('hex', 20, q); return Math.hypot(m.x - q.x, m.y - q.y) < 1e-6; }) && Math.max(...corners.map((q) => q.x)) >= 600 && Math.max(...corners.map((q) => q.y)) >= 900, { v: vert.length, f: flat.length, hex: hx.length });
  // M
  const st = { points: [{ x: 0.2, y: 0.3, p: 0.5 }], tip: 'charcoal', ink: 'sea', press: true, shape: { kind: 'box', a: { x: 0.1, y: 0.1 }, b: { x: 0.4, y: 0.2 } } }, tw = G.mirrored(st);
  ok('M1 the twin across the middle: points and a shape\'s corners mirrored, pressure and brush and ink kept, the first untouched; twice is the same again; lettering has no twin', !!tw && near(tw.points[0].x, 0.8) && near(tw.points[0].y, 0.3) && tw.points[0].p === 0.5 && tw.tip === 'charcoal' && tw.ink === 'sea' && near(tw.shape.a.x, 0.9) && near(tw.shape.b.x, 0.6) && st.points[0].x === 0.2 && near(G.mirrored(tw).points[0].x, 0.2) && G.mirrored({ points: [], letter: { kind: 'text', text: 'a', a: { x: 0, y: 0 }, b: { x: 1, y: 1 }, size: 0.03 } }) === null, { tw });
  ok('M2 one, two or three points to begin with (the far pair off the Sheet, the third below it), and the ruler across the middle', G.startPoints(1, 1.5).length === 1 && G.startPoints(2, 1.5).every((q) => q.x < 0 || q.x > 1) && G.startPoints(3, 1.5)[2].y > 1.5 && G.startPoints(0, 1.5).length === 0 && near(G.startRuler(1.5).a.y, 0.75) && G.anyGuide(none) === false && G.anyGuide({ ...none, snap: true }) === false && G.anyGuide({ ...none, ghost: true }) === true);
  // S
  const el = { offsetWidth: 600, offsetHeight: 900 }, other = { offsetWidth: 600, offsetHeight: 900 };
  T.setGuides({ mirror: true });
  const before = T.guidesOn(el), leave = T.holdSheet(el, false), bare = T.guidesOn(el);
  T.turnRuler(); T.turnPoints(2);
  const on = T.guidesOn(el), elsewhere = T.guidesOn(other);
  T.turnPoints(2); T.turnRuler();
  const bareAgain = T.guidesOn(el);
  T.setGuides({ grid: 'hex' }); leave();
  const gone = T.guidesOn(el); const again = T.holdSheet(el, true), fresh = T.guidesOn(el); T.setGuides({ mirror: true }); const late = T.holdSheet(other, false), carried = T.guidesOn(other); again(); T.setGuides({ mirror: true }); const kept = !!T.guidesOn(other); late();
  ok('S1 nothing guides any drawing until she asks; then the open Sheet\'s alone; a second press takes a guide away; leaving the Sheet takes them all, and the next opening is bare', before === null && bare === null && !!on && near(on.ruler.a.y, 0.75) && on.points.length === 2 && elsewhere === null && bareAgain === null && gone === null && fresh === null && carried === null && kept, { before, bare, bareAgain, gone, fresh });
  // W
  const exports = ['components/ink/inkExportRun.ts', 'store/inkSvg.ts', 'reorg/boardSheetsFiles.ts', 'store/ink.ts'].map((f) => read(f)).join('\n');
  ok('W1 the drawing asks the Sheet\'s guides as a stroke begins, grows and ends, mirrors the eraser too, puts the twin in the same step, and no cut is mirrored', /guide = guidesOn\(sheet\); rail = null; open = false;/.test(cap) && /stroke\.points\[0\] = onRail\(stroke\.points\[0\]\)/.test(cap) && /stroke\.points\.push\(onRail\(lifted\)\)/.test(cap) && /for \(const s of \[stroke, twinOf\(stroke\)\]\) if \(s\) renderStroke\(ctx, s, box\.width, inkColor\(\)\)/.test(cap) && /const twin = stroke && !cut \? twinOf\(stroke\) : null;/.test(cap) && /\[\.\.\.before, stroke, \.\.\.\(twin \? \[twin\] : \[\]\)\]/.test(cap));
  ok('W2 nothing that paints a file knows of a guide: they never print and never go into one', !/inkGuides|guideTool|SheetGuides/.test(exports));
  return out;
}

const MUTANTS = [
  ['a ruler takes every stroke', mut('geo', 'if (offLine(a, l) <= near) return l;', 'return l;'), /^R1\b/],
  ['a ruler takes none', mut('geo', 'if (offLine(a, l) <= near) return l;', ''), /^R1\b|^S1\b/],
  ['a point pulls from anywhere', mut('geo', 'const TOWARD = Math.cos((10 * Math.PI) / 180);', 'const TOWARD = 0;'), /^P1\b/],
  ['a stroke from a point is free', mut('geo', 'f = Math.abs(u.x * d.x + u.y * d.y);\n    if (f >= fit)', 'f = u.x * d.x + u.y * d.y;\n    if (f >= fit)'), /^P1\b/],
  ['the last point wins', mut('geo', 'if (f >= fit) { fit = f; best = { o: a, d }; }', 'if (f >= TOWARD && !best) { best = { o: a, d }; }'), /^P2\b/],
  ['Snap off still snaps a stroke', mut('geo', 'if (best || !g.grid || !g.snap) return best;', 'if (best || !g.grid) return best;'), /^G1\b/],
  ['a grid takes a stroke across it', mut('geo', 'const ALONG = Math.cos((25 * Math.PI) / 180);', 'const ALONG = 0;'), /^G1\b/],
  ['the slanted crossings are square', mut('geo', "if (kind === 'square' || kind === 'dots') return { x: Math.round(p.x / s) * s", "return { x: Math.round(p.x / s) * s"), /^G2\b/],
  ['slanted lines stand a whole step apart', mut('geo', "kind === 'square' || kind === 'dots' ? s : (s * Math.sqrt(3)) / 2", 's'), /^G2\b|^G3\b|^D1\b/],
  ['a corner ignores Snap', mut('geo', 'if (g.grid && g.snap) return nearestNode(g.grid, s, p);', ''), /^G4\b/],
  ['the grid stops short', mut('geo', 'to = Math.floor(Math.max(...at) / sp + 1e-9);', 'to = Math.floor(Math.max(...at) / sp / 2);'), /^D1\b/],
  ['hexagons of another side', mut('geo', 'const cx = i * 1.5 * s,', 'const cx = i * 1.6 * s,'), /^D1\b/],
  ['lettering is mirrored', mut('geo', 'return stroke.letter ? null : mapStroke', 'return mapStroke'), /^M1\b/],
  ['the twin is not mirrored', mut('geo', '({ x: 1 - p.x, y: p.y })', '({ x: p.x, y: p.y })'), /^M1\b/],
  ['guides follow her to another Sheet', mut('tool', 'if (held.on === on) put(NONE);', ''), /^S1\b/],
  ['a new Sheet keeps the old guides', mut('tool', 'put({ set: NO_GUIDES, on, before });', 'put({ set: held.set, on, before });'), /^S1\b/],
  ['guides are on every drawing', mut('tool', 'held.on === sheet && anyGuide(held.set)', 'anyGuide(held.set)'), /^S1\b/],
  ['a second press keeps the ruler', mut('tool', 'ruler: held.set.ruler ? null : startRuler(tall())', 'ruler: startRuler(tall())'), /^S1\b/],
  ['the twin is not kept', mut('cap', '[...before, stroke, ...(twin ? [twin] : [])]', '[...before, stroke]'), /^W1\b/],
  ['a cut is mirrored', mut('cap', 'const twin = stroke && !cut ? twinOf(stroke) : null;', 'const twin = stroke ? twinOf(stroke) : null;'), /^W1\b/],
];

const base = await checks();
for (const [name, pass, detail] of base) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  ' + JSON.stringify(detail ?? {}).slice(0, 700)}`); }
for (const [what, over, re] of MUTANTS) {
  const res = await checks(over).catch((e) => [['CRASH ' + String(e.message).slice(0, 60), false]]);
  const red = res.some(([name, pass]) => (re.test(name) || name.startsWith('CRASH')) && !pass);
  total += 1; if (!red) failed += 1;
  console.log(`${red ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}`);
}
console.log(`\nINK-GUIDES-UNIT-DEC24 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
