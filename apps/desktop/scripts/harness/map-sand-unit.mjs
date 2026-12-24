// map-sand-unit.mjs - NOMAD'S MAP LOOK (NOMAD; Fable, Dec 23; studio/map/looks/sand.ts on MAPS's ground.ts). Browser-free: rolled lands in, a picture's bytes out.
//   S1  the same land gives the same picture, byte for byte, and another land another
//   S2  there is no sheet and no box: the picture is clear along all four edges and in the corners, and solid in the middle
//   S3  only the five colours it is handed are in it: every point lies between the darkest and the brightest of them, a little dust over
//   S4  raised, the ranges have a lit side and a dark side; as lines (2D) a range is ridges, far apart on low ground, and a plain is bare
//   S5  the light comes from the upper left: a slope that faces it is brighter than one that turns away
//   S6  the shore shows, and lies where every look draws it: within 9 units of the ground's own
//   S7  it asks nothing of a screen or of the clock: no document, window, canvas, Math.random or Date in the file
//   MUT light from the other side turns S5 red; a full sheet turns S2 red
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json')), { buildSync } = createRequire(require.resolve('vite'))('esbuild');
const load = async (swap = (s) => s) => {
  const out = buildSync({ stdin: { contents: "export * from './src/studio/land/land'; export * from './src/studio/map/ground'; export { sandPicture } from './src/studio/map/looks/sand';", resolveDir: DESKTOP, loader: 'ts' }, bundle: true, format: 'esm', write: false, logLevel: 'error' });
  return import('data:text/javascript;base64,' + Buffer.from(swap(out.outputFiles[0].text) + '\n// ' + load.n++).toString('base64'));
};
load.n = 0;
const checks = [], ok = (name, pass, detail = '') => checks.push([name, !!pass, detail]);
const NIGHT = { lo: [25, 8, 9], mid: [52, 20, 19], hi: [140, 58, 45], top: [216, 115, 90], sea: [36, 13, 14] }, w = 640, h = 400;
const M = await load(), relief = new Map();
const at = (mod, shape, seed) => { const land = mod.roll(shape, seed), key = shape + seed; if (!relief.has(key)) relief.set(key, mod.reliefOf(land)); return mod.groundOf(land, mod.windowOf(w, h), { relief: relief.get(key) }); };
const g = at(M, 'coast', 5), raised = M.sandPicture(g, { night: true, raised: true, sand: NIGHT }), lines = M.sandPicture(g, { night: true, raised: false, sand: NIGHT });
const lum = (px, k) => 0.3 * px[k * 4] + 0.6 * px[k * 4 + 1] + 0.1 * px[k * 4 + 2], mean = (f, list) => list.reduce((s, k) => s + f(k), 0) / Math.max(1, list.length);
const clear = (px) => { let edge = 0; for (let x = 0; x < w; x += 1) edge = Math.max(edge, px[x * 4 + 3], px[((h - 1) * w + x) * 4 + 3]); for (let y = 0; y < h; y += 1) edge = Math.max(edge, px[y * w * 4 + 3], px[(y * w + w - 1) * 4 + 3]); return { edge, middle: px[((h >> 1) * w + (w >> 1)) * 4 + 3] }; };
const again = M.sandPicture(g, { night: true, raised: true, sand: NIGHT }), other = M.sandPicture(at(M, 'island', 9), { night: true, raised: true, sand: NIGHT });
ok('S1 the same land, the same picture; another land, another', Buffer.compare(Buffer.from(raised), Buffer.from(again)) === 0 && Buffer.compare(Buffer.from(raised), Buffer.from(other)) !== 0);
const c3 = clear(raised), c2 = clear(lines);
ok('S2 clear at every edge, solid in the middle', c3.edge <= 6 && c2.edge <= 6 && c3.middle > 240 && c2.middle > 240, JSON.stringify([c3, c2]));
let out = 0, seen = 0; for (let k = 0; k < w * h; k += 1) { if (raised[k * 4 + 3] < 200) continue; seen += 1; for (let c = 0; c < 3; c += 1) if (raised[k * 4 + c] > NIGHT.top[c] * 1.18 + 14 || raised[k * 4 + c] < NIGHT.lo[c] * 0.6 - 14) { out += 1; break; } }
ok('S3 nothing outside the five colours', seen > 60000 && out / seen < 0.002, `${out} of ${seen}`);
const inside = []; for (let y = 60; y < h - 60; y += 1) for (let x = 90; x < w - 90; x += 1) inside.push(y * w + x);
// flat ground away from any water: a river's banks and a hill's foot are neither range nor plain
const wet = new Uint8Array(w * h); for (const r of g.rivers) for (let i = 0; i + 3 < r.at.length; i += 2) for (let q = 0; q <= 8; q += 1) { const x = Math.round(r.at[i] + ((r.at[i + 2] - r.at[i]) * q) / 8), y = Math.round(r.at[i + 1] + ((r.at[i + 3] - r.at[i + 1]) * q) / 8); for (let dy = -9; dy <= 9; dy += 1) for (let dx = -9; dx <= 9; dx += 1) if (x + dx >= 0 && y + dy >= 0 && x + dx < w && y + dy < h) wet[(y + dy) * w + x + dx] = 1; }
const high = inside.filter((k) => g.height[k] > 45), plain = inside.filter((k) => g.height[k] < 20 && g.sea[k] < -16 && g.mere[k] > 14 && !wet[k] && Math.abs(g.height[k + 6] - g.height[k - 6]) + Math.abs(g.height[k + 6 * w] - g.height[k - 6 * w]) < 1.2), spread = (px, list) => { const m = mean((k) => lum(px, k), list); return Math.sqrt(mean((k) => (lum(px, k) - m) ** 2, list)); };
const s = { raisedHigh: spread(raised, high), raisedPlain: spread(raised, plain), linesHigh: spread(lines, high), linesPlain: spread(lines, plain) };
ok('S4 a range is lit and dark, a plain is calm, both ways', high.length > 400 && plain.length > 400 && s.raisedHigh > 2.2 * s.raisedPlain && s.linesHigh > 1.6 * s.linesPlain, JSON.stringify(s, (k, v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : v)) + ` ${high.length} high, ${plain.length} plain`);
const facing = (px) => { const toward = [], away = []; for (const k of high) { const gx = g.height[k + 2] - g.height[k - 2], gy = g.height[k + 2 * w] - g.height[k - 2 * w], t = gx * 0.62 + gy * 0.72; if (t > 2) toward.push(k); else if (t < -2) away.push(k); } return { away: mean((k) => lum(px, k), away), toward: mean((k) => lum(px, k), toward), n: [toward.length, away.length] }; };   // rising to the right and downward: it faces the upper left
const f = facing(raised);
ok('S5 the side toward the upper left is the bright one', f.n[0] > 100 && f.n[1] > 100 && f.toward > f.away + 12, JSON.stringify([Math.round(f.toward), Math.round(f.away), f.n]));
const shore = inside.filter((k) => Math.abs(g.sea[k]) < 9 * g.u), off = inside.filter((k) => g.sea[k] > 60 * g.u);
ok('S6 the shore shows where the ground has it', shore.length > 300 && spread(raised, shore) > 1.8 * spread(raised, off), JSON.stringify([spread(raised, shore), spread(raised, off)].map((v) => Math.round(v * 10) / 10)));
const src = fs.readFileSync(path.join(DESKTOP, 'src', 'studio', 'map', 'looks', 'sand.ts'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
ok('S7 it asks nothing of a screen or the clock', !/\b(document|window|canvas|localStorage|performance|Date)\b|Math\.random/.test(src), (src.match(/\b(document|window|canvas|localStorage|performance|Date)\b|Math\.random/) || [''])[0]);
const flip = await load((t) => { const n = t.replace('* 0.62 + (Z[d] - Z[u]) / 2 * 0.72', '* -0.62 - (Z[d] - Z[u]) / 2 * 0.72'); if (n === t) throw new Error('MUT1 did not land'); return n; }).catch((e) => e);
const m1 = flip instanceof Error ? null : facing(flip.sandPicture(g, { night: true, raised: true, sand: NIGHT }));
ok('MUT1 light from the other side turns S5 red', !!m1 && !(m1.toward > m1.away + 12), m1 ? JSON.stringify([Math.round(m1.toward), Math.round(m1.away)]) : String(flip.message).slice(0, 80));
const sheet = Uint8ClampedArray.from(raised); for (let k = 0; k < w * h; k += 1) sheet[k * 4 + 3] = 255;
ok('MUT2 a full sheet turns S2 red', clear(sheet).edge > 6);
for (const [n, p, d] of checks) console.log(`${p ? 'ok  ' : 'FAIL'} ${n}${d ? '  ' + d : ''}`);
const failed = checks.filter((c) => !c[1]).length;
console.log(failed ? `MAP-SAND VERIFY: FAIL (${failed} of ${checks.length})` : `MAP-SAND VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
