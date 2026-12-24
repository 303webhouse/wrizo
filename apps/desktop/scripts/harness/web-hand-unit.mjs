// web-hand-unit.mjs - A TIE'S FREE STRETCHES, AND NOMAD'S HAND FOR THE WEB (NOMAD; Fable, Dec 24, 1:51 am; studio/web/free.ts and nomad/webHand.ts). Browser-free.
//   W1  a line stops short of both its dots, of every name on its way, its own or another Card's, and of any dot it passes; what only lies beside it or past its end is nothing to it
//   W2  over many Webs laid at random: no stretch comes into a dot or a name, and none leaves its line
//   W3  by night one path of single lines; by day two, a foot to each side, the second half a step behind; every tie in it, and a tie whose Card is not there left out
//   W4  a kind is told by its shape: a Person is round at any size, a Place has four points, an Event is a diamond, a House has its ring; by day a cairn, a ring of stones, a slab, a pebble
//   W5  a dot grows with its ties and stops growing; the same Card is the same stone on every device; two Cards are two stones
//   W6  300 Cards and 600 ties are worked out in half a frame of 16 ms at most, the best of eight tries, so that a drag keeps the other half (13.5 ms as first written; about 4 on a quiet machine since)
//   W8  asked only about those squares, every tie of 40 Webs has the same free stretches as when it is asked about everything
//   W7  nothing is asked of a screen, a clock or chance itself
//   MUT names left out turn W1 and W2 red
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json')), { buildSync } = createRequire(require.resolve('vite'))('esbuild');
let loads = 0;
const load = async (swap = (s) => s) => { const out = buildSync({ stdin: { contents: "export * from './src/studio/web/free'; export * from './src/nomad/webHand';", resolveDir: DESKTOP, loader: 'ts' }, bundle: true, format: 'esm', write: false, logLevel: 'silent' }); return import('data:text/javascript;base64,' + Buffer.from(swap(out.outputFiles[0].text) + '\n// ' + (loads += 1)).toString('base64')); };
const checks = [], ok = (name, pass, detail = '') => checks.push([name, !!pass, detail]);
const M = await load(), J = JSON.stringify, A = { x: 0, y: 0 }, B = { x: 200, y: 0 }, D = [{ x: 0, y: 0, R: 10 }, { x: 200, y: 0, R: 10 }];
const one = (mod) => [mod.freeStretches(A, B, D, []), mod.freeStretches(A, B, D, [{ l: 80, r: 120, t: -5, b: 5 }]), mod.freeStretches(A, B, D, [{ l: 220, r: 280, t: -5, b: 5 }]), mod.freeStretches(A, B, D, [{ l: 80, r: 120, t: 10, b: 20 }]), mod.freeStretches(A, B, [...D, { x: 100, y: 0, R: 5 }], []), mod.freeStretches(A, { x: 0, y: 0 }, D, []), mod.freeStretches({ x: 0, y: 0 }, { x: 0, y: 200 }, [], [{ l: -20, r: 20, t: 90, b: 110 }])];
const WANT = [[[15, 185]], [[15, 75], [125, 185]], [[15, 185]], [[15, 185]], [[15, 90], [110, 185]], [], [[0, 88], [112, 200]]];
ok('W1 it stops at dots and at names, and at nothing else', J(one(M)) === J(WANT), J(one(M)));

let seed = 7; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 8) / 16777216; };
const KINDS = ['person', 'place', 'house', 'event', 'other'];
const webOf = (n, ties) => { const dots = new Map(), names = []; for (let i = 0; i < n; i += 1) { const d = { id: 'c' + i, x: 60 + rnd() * 1300, y: 60 + rnd() * 760, kind: KINDS[i % 5], ties: Math.floor(rnd() * 10), face: i % 7 === 0 }; dots.set(d.id, d); const w = 40 + rnd() * 110, y = d.y + M.dotReach(d, true) + 6; names.push({ l: d.x - w / 2, r: d.x + w / 2, t: y, b: y + 16 }); } return { dots, names, ties: Array.from({ length: ties }, () => ['c' + Math.floor(rnd() * n), 'c' + Math.floor(rnd() * n)]).filter(([p, q]) => p !== q) }; };
const hits = (mod) => { seed = 7; let bad = 0, seen = 0; for (let k = 0; k < 40; k += 1) { const w = webOf(24, 40), rounds = [...w.dots.values()].map((d) => ({ x: d.x, y: d.y, R: mod.dotReach(d, true) })); for (const [p, q] of w.ties) { const a = w.dots.get(p), b = w.dots.get(q), len = Math.hypot(b.x - a.x, b.y - a.y); for (const [s, e] of mod.freeStretches(a, b, rounds, w.names)) { seen += 1; if (s < 0 || e > len + 1e-6) bad += 1; for (let t = s + 0.01; t < e; t += 1.5) { const x = a.x + ((b.x - a.x) * t) / len, y = a.y + ((b.y - a.y) * t) / len; if (rounds.some((d) => Math.hypot(d.x - x, d.y - y) < d.R) || w.names.some((n) => x > n.l && x < n.r && y > n.t && y < n.b)) { bad += 1; break; } } } } } return { bad, seen }; };
const all = hits(M);
ok('W2 on 40 Webs no line enters a dot or a name, or leaves its two Cards', all.bad === 0 && all.seen > 1000, J(all));

const dots = new Map([['a', { id: 'a', x: 0, y: 0, kind: 'person', ties: 1 }], ['b', { id: 'b', x: 300, y: 0, kind: 'place', ties: 1 }]]), night = M.tiePaths([['a', 'b'], ['a', 'gone']], dots, [], true), day = M.tiePaths([['a', 'b'], ['a', 'gone']], dots, [], false), num = (d) => d.match(/-?[\d.]+/g).map(Number), L = num(day.left), R = num(day.right);
ok('W3 one line by night; two feet by day, the second half a step behind', (night.left.match(/M/g) ?? []).length === 1 && night.right === '' && L[1] === -2.7 && R[1] === 2.7 && Math.abs(R[0] - L[0] - M.STEP / 2) < 0.11 && L[2] === R[2] && M.FOOT * 2 < M.STEP && Number(fs.readFileSync(path.join(DESKTOP, 'src/studio/web/hands.ts'), 'utf8').match(/FACE_R = (\d+)/)[1]) + 3 === M.dotReach({ kind: 'person', ties: 0, face: true }, true), J([night, day]));

const at = (kind, ties = 3) => ({ id: 'k', x: 100, y: 100, kind, ties }), star = (k, t) => M.starShape(at(k, t)), lines = (p) => (p.match(/L/g) ?? []).length;
ok('W4 a kind is told by its shape', [0, 3, 8, 20].every((t) => lines(star('person', t).path) === 0 && star('person', t).ring === 0) && lines(star('place').path) === 7 && star('place').path !== star('event').path && star('house').ring > 0 && lines(star('house').path) === 0 && M.stones(at('place')).length === 3 && M.stones(at('house')).length === 10 && M.stones(at('event')).length === 1 && M.stones(at('person')).length === 1, J(KINDS.map((k) => star(k).path.length)));

ok('W5 it grows with its ties, to a point; the same Card, the same stone', M.starR(1) < M.starR(5) && M.starR(8) === M.starR(40) && M.stoneR(1) < M.stoneR(5) && M.stoneR(8) === M.stoneR(40) && M.pebble('maren', 5, 5, 10) === M.pebble('maren', 5, 5, 10) && M.pebble('maren', 5, 5, 10) !== M.pebble('jory', 5, 5, 10) && M.pebble('maren', 5, 5, 10) === 'M13.3 2.2Q15 4.6 13.3 7.5Q11.6 10.3 7.8 11.5Q4 12.7 1 11.9Q-1.9 11.2 -3.5 7.7Q-5.1 4.2 -4.1 1.6Q-3.1 -1 1 -2.4Q5 -3.7 8.3 -2Q11.7 -0.3 13.3 2.2Z', M.pebble('maren', 5, 5, 10));

seed = 11; const big = webOf(300, 600), took = [true, false].map((n) => { M.tiePaths(big.ties, big.dots, big.names, n); return Math.round(Math.min(...Array.from({ length: 8 }, () => { const t = performance.now(); M.tiePaths(big.ties, big.dots, big.names, n); return performance.now() - t; })) * 10) / 10; });
ok('W6 300 Cards and 600 ties in half a frame', Math.max(...took) <= 8, J(took));
seed = 23; let same = 0, other = 0, asked = 0, whole = 0; for (let k = 0; k < 40; k += 1) { const w = webOf(60, 90), rounds = [...w.dots.values()].map((d) => ({ x: d.x - 700, y: d.y - 400, R: M.dotReach(d, k % 2 === 0) })), names = w.names.map((n) => ({ l: n.l - 700, r: n.r - 700, t: n.t - 400, b: n.b - 400 })), near = M.layDown(rounds, names); for (const [p, q] of w.ties) { const a = { x: w.dots.get(p).x - 700, y: w.dots.get(p).y - 400 }, b = { x: w.dots.get(q).x - 700, y: w.dots.get(q).y - 400 }, by = near(a, b); asked += by.dots.length + by.names.length; whole += rounds.length + names.length; if (J(M.freeStretches(a, b, by.dots, by.names)) === J(M.freeStretches(a, b, rounds, names))) same += 1; else other += 1; } }
ok('W8 the squares lose nothing', other === 0 && same > 3000 && asked < whole / 3, J({ same, other, asked: Math.round((100 * asked) / whole) + '%' }));

const bare = ['src/studio/web/free.ts', 'src/nomad/webHand.ts'].map((p) => fs.readFileSync(path.join(DESKTOP, p), 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\/\*)/.test(l)).join('\n')).join('\n');
ok('W7 it asks for no screen, clock or chance', !/document|window|Math\.random|Date\b|performance/.test(bare));

const blind = await load((s) => s.replace(/i < names\.length/, 'i < 0'));
ok('MUT names left out are seen', J(one(blind)) !== J(WANT) && hits(blind).bad > 0, J(hits(blind)));

for (const [n, p, d] of checks) console.log(`${p ? 'ok  ' : 'FAIL'} ${n}  ${d}`);
const bad = checks.filter(([, p]) => !p).length + (checks.length === 9 ? 0 : 1);
console.log(bad ? `WEB-HAND-UNIT VERIFY: FAIL (${bad} of ${checks.length})` : `WEB-HAND-UNIT VERIFY: PASS (${checks.length} checks)`);
process.exitCode = bad ? 1 : 0;
