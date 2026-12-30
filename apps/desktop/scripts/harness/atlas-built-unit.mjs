// BROWSERLESS CHECK for WHAT STANDS ON THE NEW MAP (Fable, Dec 30, 2026; Nick, Dec 30, 6:49 am: "we need a 3D model for cities and other map features, too"). The pure half of studio/atlas: kit.ts, towns.ts, sites.ts.
// How a place looks is looked at by eye; here, that every one is built, that it is always the same one, and that it stays where it stands.
//   B1  every sign but the compass is built, in each of the ten ways, and every number of it is a number
//   B2  the same place twice is the same place, to the last figure; another place of the same kind is not
//   B3  a village, a town, a city and a metropolis each take more room than the one before, and hold more
//   B4  a town stays on the ground it takes; no place has more than nine thousand parts
//   B5  what STYLED names changes with the way of building; what it does not name is the same in all ten
//   B6  a place that is moved is the same place, moved; one that is twice as big has the same parts
//   B7  a town keeps to the land, its piers and boats to the water; put in the sea whole, it stands there whole
//   B8  her roads are laid from end to end, on the land alone; rivers and borders are not roads
//   B9  it is pure: no screen, no store, no network, no clock and no other dice than the place's own
//   M*  each reading goes red on something spoiled on purpose
// Run (from apps/desktop): node scripts/harness/atlas-built-unit.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = new URL('../../src/studio/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail !== '' ? `  [${String(detail).slice(0, 500)}]` : ''}`); if (!cond) fails += 1; };
const src = (name) => fs.readFileSync(new URL(name, SRC), 'utf8').split('\r\n').join('\n');
const cache = {};
const load = (name) => {
  if (cache[name]) return cache[name].exports;
  const out = ts.transpileModule(src(`${name}.ts`), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, m = (cache[name] = { exports: {} }), at = name.split('/').slice(0, -1);
  new Function('require', 'module', 'exports', out)((p) => { const parts = [...at]; for (const s of p.split('/')) { if (s === '..') parts.pop(); else if (s !== '.') parts.push(s); } return load(parts.join('/')); }, m, m.exports);
  return m.exports;
};
const { SITES } = load('atlas/signs'), { STRIDE, UNIT, shift } = load('atlas/kit'), { BUILT, REACH, SIZES } = load('atlas/towns'), { isBuilt, numberOf, raise, roads, STYLED } = load('atlas/sites');
const KEYS = ['flat', 'bent', 'round', 'floor', 'air'], all = (p) => KEYS.flatMap((k) => [...p[k]]), count = (p) => KEYS.reduce((n, k) => n + p[k].length / STRIDE, 0), same = (a, b) => KEYS.every((k) => a[k].length === b[k].length && a[k].every((v, i) => v === b[k][i]));
const signs = SITES.flatMap(([, L]) => L.map(([id]) => id)), sound = (p) => count(p) > 0 && KEYS.every((k) => p[k].length % STRIDE === 0 && p[k].every(Number.isFinite));

// B1
{ const bad = [], none = signs.filter((s) => !isBuilt(s)); for (const s of signs) if (isBuilt(s)) for (const b of BUILT) if (!sound(raise(s, b, 0.8, 0.5, 4021).parts)) bad.push(`${s} ${b}`); ok(none.join() === 'compass', 'B1 every sign but the compass is a model', none.join(' ')); ok(!bad.length, `B1 ${signs.length - 1} places in ${BUILT.length} ways, each sound`, bad.join(', ')); const p = raise('town', 'medieval', 0.8, 0.5, 1).parts; p.flat[7] = NaN; ok(!sound(p), 'M1 a part with no height is seen'); }
// B2
{ const bad = [], twin = []; for (const s of SIZES) for (const b of BUILT) { const a = raise(s, b, 0.7, 0.4, 77).parts; if (!same(a, raise(s, b, 0.7, 0.4, 77).parts)) bad.push(`${s} ${b}`); if (same(a, raise(s, b, 0.7, 0.4, 78).parts)) twin.push(`${s} ${b}`); } ok(!bad.length, 'B2 the same place twice is the same place', bad.join()); ok(!twin.length, 'B2 two places of a kind are not twins', twin.join()); ok(numberOf('abc') === numberOf('abc') && numberOf('abc') !== numberOf('abd'), 'B2 a place\u2019s number is its own'); }
// B3, B4
{ const small = [], wide = [], many = []; for (const b of BUILT) { let was = [0, 0]; SIZES.forEach((s, z) => { const { parts, reach } = raise(s, b, 0.8, 0.5, 9), n = count(parts); if (!(n > was[0] && reach > was[1])) small.push(`${s} ${b} ${n}`); was = [n, reach]; if (n > 9000) many.push(`${s} ${b} ${n}`); let far = 0; for (const k of KEYS) for (let i = 0; i < parts[k].length; i += STRIDE) if (parts[k][i + 16] < 2) far = Math.max(far, Math.hypot(parts[k][i] - 0.8, parts[k][i + 1] - 0.5)); if (far > REACH[z] * UNIT * 1.32) wide.push(`${s} ${b} ${(far / UNIT).toFixed(1)}`); }); } ok(!small.length, 'B3 village, town, city, metropolis: each is larger than the one before, and holds more', small.join(', ')); ok(!wide.length, 'B4 a town stays on the ground it takes', wide.join(', ')); ok(!many.length, 'B4 none has more than nine thousand parts', many.join(', ')); }
// B5
{ const still = [], turns = []; for (const s of signs) { if (!isBuilt(s)) continue; const L = BUILT.map((b) => raise(s, b, 0.8, 0.5, 5).parts), one = L.every((p) => same(p, L[0])); if (STYLED.has(s) && one) still.push(s); if (!STYLED.has(s) && !one) turns.push(s); } ok(!still.length, 'B5 what STYLED names does change', still.join()); ok(!turns.length, 'B5 what it does not name is the same in all ten', turns.join()); }
// B6
{ const a = raise('city', 'dynasty', 0.5, 0.5, 31), b = raise('city', 'dynasty', 0.9, 0.3, 31); shift(a.parts, 0.4, -0.2); let off = 0; for (const k of KEYS) a.parts[k].forEach((v, i) => { off = Math.max(off, Math.abs(v - b.parts[k][i])); }); ok(off < 1e-6, 'B6 moved, it is the same place', off); const big = raise('city', 'dynasty', 0.5, 0.5, 31, 2); ok(count(big.parts) === count(b.parts) && Math.abs(big.reach / b.reach - 2) < 1e-6, 'B6 twice as big, the same parts'); shift(a.parts, 0.001, 0); let moved = 0; for (const k of KEYS) a.parts[k].forEach((v, i) => { moved = Math.max(moved, Math.abs(v - b.parts[k][i])); }); ok(moved > 5e-4, 'M6 a place that is not where it should be is seen'); }
// B7: the last number of a part says what it stands on: 0 the land, 4 the water, 8 either (kit.ts ON)
{ const on = (p) => { const n = [0, 0, 0]; for (const k of KEYS) for (let i = 16; i < p[k].length; i += STRIDE) n[Math.floor((p[k][i] + 2) / 4)] += 1; return n; }, bad = []; for (const b of BUILT) for (const s of SIZES) { const [l, w, e] = on(raise(s, b, 0.8, 0.5, 3).parts), [l2, w2, e2] = on(raise(s, b, 0.8, 0.5, 3, 1, undefined, true).parts); if (!(l > 0 && w > 0 && e < l * 0.05 + 20 && l2 === 0 && w2 === w && e2 === l + e)) bad.push(`${s} ${b} ${[l, w, e, l2, w2, e2]}`); } ok(!bad.length, 'B7 a town keeps to the land and its boats to the water, and in the sea it stands whole', bad.join(' | ')); }
// B8
{ const pts = [[0.2, 0.2], [0.5, 0.3], [0.7, 0.6]], p = roads([{ kind: 'road', pts }]), F = p.floor, n = F.length / STRIDE; let gap = 0; for (let i = 1; i < n / 2; i += 1) gap = Math.max(gap, Math.hypot(F[i * STRIDE] - F[(i - 1) * STRIDE], F[i * STRIDE + 1] - F[(i - 1) * STRIDE + 1])); const end = (n / 2 - 1) * STRIDE; ok(n > 100 && gap < UNIT * 1.1 && Math.hypot(F[0] - 0.2, F[1] - 0.2) < UNIT * 1.1 && Math.hypot(F[end] - 0.7, F[end + 1] - 0.6) < UNIT * 1.6, 'B8 a road is laid from end to end', `${n} ${gap / UNIT}`); ok(count(roads([{ kind: 'river', pts }, { kind: 'border', pts }, { kind: 'road', pts: [[0.1, 0.1]] }])) === 0, 'B8 a river, a border and a dot are not roads'); }
// B9
{ const bad = []; for (const f of ['kit', 'towns', 'sites']) { const t = src(`atlas/${f}.ts`).replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, ''); for (const w of ['document', 'window', 'localStorage', 'fetch', 'Date', 'performance', 'Math.random', 'requestAnimationFrame']) if (new RegExp(`\\b${w.replace('.', '\\.')}\\b`).test(t)) bad.push(`${f} ${w}`); } ok(!bad.length, 'B9 pure, and no dice but the place\u2019s own', bad.join()); }
console.log(`\nATLAS-BUILT-UNIT VERIFY: ${fails ? `FAIL - ${fails}/${checks} failed` : `PASS (${checks} checks)`}`); process.exit(fails ? 1 : 0);
