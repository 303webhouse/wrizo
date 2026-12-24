// sand-lines-unit.mjs - HER RIVERS, ROADS AND BORDERS, EACH LOOK IN ITS OWN HAND; NOMAD'S IN THE SAND (NOMAD; Fable, Dec 24, 1:26 am; store/mapLines.ts, studio/map/looks/lines.ts and sandLines.ts). Browser-free: a pen
// that writes down what it is asked to do.
//   N1  a look that lends no hand, and no look at all: the plain lines, as they were
//   N2  a lent hand draws its own look's lines and no other's; the pen is given back as it was; whoever waits is told once a hand arrives, and no more after it has let go
//   N3  the light is the land's, from the upper left: what is dug (a river, a road) is dark up and to the left and lit down and to the right; what stands (a border's stones) the other way round
//   N4  the three are told apart by their shape: a river is whole and widens, a road is broken into tracks, a border is stones, large and small in turn, evenly set
//   N5  the same line is the same line, and a small map's lines are not thinner than can be seen
//   N6  a Page loads none of it: only the map's pictures (door.ts) bring the hands, and nothing outside studio/map names them
//   MUT the light from the other side turns N3 red
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json')), { buildSync } = createRequire(require.resolve('vite'))('esbuild');
let loads = 0;
const load = async (swap = (s) => s) => { const out = buildSync({ stdin: { contents: "export * from './src/store/mapLines'; export * from './src/studio/map/looks/sandLines';", resolveDir: DESKTOP, loader: 'ts' }, bundle: true, format: 'esm', write: false, logLevel: 'silent' }); return import('data:text/javascript;base64,' + Buffer.from(swap(out.outputFiles[0].text) + '\n// ' + (loads += 1)).toString('base64')); };
const checks = [], ok = (name, pass, detail = '') => checks.push([name, !!pass, detail]);
/** a pen: every stroke and fill with the ink, the width, the dash and the points it had */
const pen = () => {
  const did = [], held = []; let path_ = [], st = { strokeStyle: '#000', fillStyle: '#000', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', dash: [] };
  const p = { did, depth: () => held.length, now: () => JSON.stringify(st), save: () => held.push({ ...st }), restore: () => { st = held.pop() ?? st; }, beginPath: () => { path_ = []; }, moveTo: (x, y) => path_.push(['m', x, y]), lineTo: (x, y) => path_.push(['l', x, y]), arc: (x, y, r) => path_.push(['a', x, y, r]),
    setLineDash: (d) => { st.dash = [...d]; }, stroke: () => did.push({ how: 'stroke', ink: st.strokeStyle, wide: st.lineWidth, dash: st.dash, cap: st.lineCap, at: path_ }), fill: () => did.push({ how: 'fill', ink: st.fillStyle, at: path_ }) };
  for (const k of ['strokeStyle', 'fillStyle', 'lineWidth', 'lineCap', 'lineJoin']) Object.defineProperty(p, k, { get: () => st[k], set: (v) => { st[k] = v; } });
  return p;
};
const M = await load(), LINE = Array.from({ length: 41 }, (_, i) => ({ x: 100 + i * 10, y: 300 - i * 4 })), SAND = { lo: 'lo', mid: 'mid', hi: 'hi', top: 'top' };
const draw = (mod, line, W = 1600, P = LINE) => { const p = pen(); mod.drawInSand(p, line, P, W, SAND); return p.did; };

const plain = (look) => ['river', 'road', 'border'].map((l) => { const p = pen(); M.paintMapLine(p, l, LINE, 1600, '#123456', true, look); return p.did; });
const before = plain(undefined), strange = plain('hex');
ok('N1 with no hand, the plain lines', JSON.stringify(before) === JSON.stringify(strange) && before[0].every((d) => d.ink === '#5F8CAE') && before[0].length === 40 && before[1][0].dash.join() === '10,7' && before[2][0].dash.join() === '12,5,2,5' && before[1][0].ink === '#123456', JSON.stringify(before.map((d) => [d.length, d[0].ink, d[0].dash])));

let told = 0; const off = M.whenLent(() => { told += 1; }), asked = [];
M.lendHand('sand', (ctx, line, P, W, night) => { ctx.strokeStyle = 'mine'; ctx.setLineDash([1]); asked.push([line, P.length, W, night]); }); off(); M.lendHand('other', () => {});
const p2 = pen(), was = p2.now(); M.paintMapLine(p2, 'road', LINE, 1600, '#123456', false, 'sand');
const still = plain('ink');
ok('N2 the look’s own hand and no other’s; the pen comes back; told once', asked.length === 1 && asked[0].join() === 'road,41,1600,false' && p2.did.length === 0 && p2.now() === was && p2.depth() === 0 && told === 1 && JSON.stringify(still) === JSON.stringify(before), JSON.stringify([asked, told]));

/** how far a pass lies from the line itself, down and to the right */
const mean = (d) => { const pts = d.flatMap((k) => k.at.map((q) => q[1] + q[2])); return pts.reduce((a, b) => a + b, 0) / pts.length; };
const middle = (line) => (line === 'border' ? M.stones(LINE, 11) : LINE), shift = (did, ink, line) => { const own = did.filter((d) => d.ink === ink); const base = middle(line).reduce((s, q) => s + q.x + q.y, 0) / middle(line).length; return mean(own.map((d) => ({ at: d.at.filter((q) => q[0] !== 'm' || line !== 'border') }))) - base; };
const lit = (mod) => { const road = draw(mod, 'road'), river = draw(mod, 'river'); const one = (l, ink) => shift(draw(mod, l), ink, l); return { road: [one('road', 'top'), one('road', 'lo')], border: [one('border', 'top'), one('border', 'lo')], river: [river.find((d) => d.ink === 'top').at[0][1] - LINE[0].x, river[16].at[0][1] - LINE[0].x], n: road.length }; };
// a river's passes: the dark rim, the lit lip, the dark lip, the bed; eight reaches each, so the dark lip begins at the seventeenth
const light = (r) => r.road[0] > 0.5 && r.road[1] < -0.5 && r.river[0] > 0.5 && r.river[1] < -0.3 && r.border[0] < -0.3 && r.border[1] > 0.5, right = lit(M);
ok('N3 the light comes from the upper left', light(right), JSON.stringify(right));

const river = draw(M, 'river'), road = draw(M, 'road'), border = draw(M, 'border'), bed = river.filter((d) => d.ink === 'mid').map((d) => d.wide), row = border[1].at.filter((q) => q[0] === 'a'), gaps = row.slice(1).map((q, i) => Math.hypot(q[1] - row[i][1], q[2] - row[i][2]));
ok('N4 whole and widening; tracks; stones in turn', river.every((d) => d.how === 'stroke' && d.dash.length === 0) && bed.length === 8 && bed.every((v, i) => !i || v > bed[i - 1]) && road.every((d) => d.dash.length === 2 && d.dash[1] > 4) && border.every((d) => d.how === 'fill') && row.length > 30 && Math.max(...gaps) - Math.min(...gaps) < 0.01 && row.every((q, i) => (i % 2 ? q[3] < row[0][3] : q[3] === row[0][3])), JSON.stringify({ bed: bed.map((v) => Math.round(v * 10) / 10), stones: row.length }));

const small = ['river', 'road'].map((l) => Math.min(...draw(M, l, 700).filter((d) => d.ink === 'mid').map((d) => d.wide))), short = draw(M, 'river', 1600, LINE.slice(0, 2));
ok('N5 the same each time; seen on a small map; two points are enough', ['river', 'road', 'border'].every((l) => JSON.stringify(draw(M, l)) === JSON.stringify(draw(M, l))) && small.every((v) => v >= 2) && short.length === 4 && short.every((d) => d.at.length === 2), JSON.stringify(small));

const src = path.join(DESKTOP, 'src'), files = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(d, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : [])), all = files(src).map((f) => [path.relative(src, f).replace(/\\/g, '/'), fs.readFileSync(f, 'utf8')]);
const names = (re) => all.filter(([, t]) => re.test(t)).map(([f]) => f);
const hands = names(/from '\.[^']*\/sandLines'|import '\.[^']*sandLines'/), bring = names(/(import|from) '\.\/lines'/).filter((f) => f.startsWith('studio/map/'));   // studio/land has a lines.ts of its own
ok('N6 the hands come with the map’s pictures and by no other way', hands.join() === 'studio/map/looks/lines.ts' && bring.join() === 'studio/map/looks/door.ts' && names(/looks\/lines'/).length === 0 && !/sand/i.test(all.find(([f]) => f === 'store/mapLines.ts')[1].split('\n').filter((l) => !l.trim().startsWith('//')).join('\n')), JSON.stringify({ hands, bring }));

const turned = await load((s) => s.replace(/\[sand\.top, 1\.4, 3\.2\], \[sand\.lo, -1, 3\.6\]/, '[sand.top, -1.4, 3.2], [sand.lo, 1, 3.6]'));
ok('MUT the light from the other side is seen', !light(lit(turned)), JSON.stringify(lit(turned).road));

for (const [n, p, d] of checks) console.log(`${p ? 'ok  ' : 'FAIL'} ${n}  ${d}`);
const bad = checks.filter(([, p]) => !p).length + (checks.length === 7 ? 0 : 1);
console.log(bad ? `SAND-LINES-UNIT VERIFY: FAIL (${bad} of ${checks.length})` : `SAND-LINES-UNIT VERIFY: PASS (${checks.length} checks)`);
process.exitCode = bad ? 1 : 0;
