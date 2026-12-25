// THREE COLORS, THE ROLL (Fable, Dec 24, next wave three, part 3). The real store/inkColorRoll.ts and store/inkSwatches.ts, without a browser.
//   T1  five sets of three colors, each a real color, no two alike in a set
//   T2  each set runs dark to light, far enough apart to draw and light with (at least 3 to 1)
//   T3  the hues of a set stand as its way says
//   T4  a second roll is another five
//   T5  a set goes in as her own swatches: the ones she has are not doubled, and 24 stays 24
//   M*  each mutant turns its own check red
// Run: node scripts/harness/ink-three-colors-unit-dec24.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const read = (p) => { try { return fs.readFileSync(new URL(p, import.meta.url), 'utf8'); } catch { return ''; } };
function load(src) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const SRC = read('../../src/store/inkColorRoll.ts');
const W = load(read('../../src/store/inkSwatches.ts'));
const seeded = (seed) => () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lum = (h) => { const [r, g, b] = rgb(h).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const hue = (h) => { const [r, g, b] = rgb(h), max = Math.max(r, g, b), d = max - Math.min(r, g, b); if (!d) return 0; const x = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4; return ((x * 60) + 360) % 360; };
const apart = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };

function run(R) {
  const results = [];
  const ok = (name, fn) => {
    let pass = false, detail = '';
    try { const got = fn(); pass = !!got.pass; detail = JSON.stringify(got.detail ?? ''); } catch (e) { detail = String(e.message || e).slice(0, 160); }
    results.push({ name, pass, detail });
  };
  const rolls = () => { const r = seeded(5); return Array.from({ length: 200 }, () => R.rollColors(r)); };

  ok('T1 five sets of three real colors, no two alike in a set', () => {
    const bad = rolls().filter((sets) => sets.length !== 5 || sets.some((s) => s.length !== 3 || s.some((c) => !W.HEX.test(c)) || new Set(s).size !== 3));
    return { pass: !bad.length, detail: { bad: bad.length, one: rolls()[0] } };
  });
  ok('T2 each set runs dark to light, at least 3 to 1 from end to end', () => {
    let low = 99, order = 0;
    for (const sets of rolls()) for (const s of sets) { const l = s.map(lum); if (!(l[0] < l[2])) order++; low = Math.min(low, (l[2] + 0.05) / (l[0] + 0.05)); }
    return { pass: low >= 3 && order === 0, detail: { low: Math.round(low * 10) / 10, order } };
  });
  ok('T3 the hues of a set stand as its way says', () => {
    let bad = 0;
    for (const sets of rolls()) for (const s of sets) {
      const hs = s.map(hue);
      // some way, and some choice of first, puts the other two where it says (within the rounding of a color)
      const fits = R.WAYS.some(([a, b]) => hs.some((first, k) => { const others = hs.filter((_, j) => j !== k); const want = [first + a, first + b]; return (apart(others[0], want[0]) < 6 && apart(others[1], want[1]) < 6) || (apart(others[0], want[1]) < 6 && apart(others[1], want[0]) < 6); }));
      if (!fits) bad++;
    }
    const ways = new Set(rolls()[0].map((s) => { const h = s.map(hue); return Math.round(Math.max(apart(h[0], h[1]), apart(h[0], h[2]), apart(h[1], h[2])) / 30); }));
    return { pass: bad === 0 && ways.size >= 3, detail: { bad, ways: [...ways] } };
  });
  ok('T4 a second roll is another five', () => { const r = seeded(9); const a = JSON.stringify(R.rollColors(r)), b = JSON.stringify(R.rollColors(r)); return { pass: a !== b }; });
  ok('T5 a set goes in as her swatches: none doubled, 24 stays 24', () => {
    const set = R.rollColors(seeded(2))[0];
    const add = (list) => set.reduce((l, c, i) => W.addSwatch(l, c, `n${list.length}-${i}`, '2026-12-24T00:00:00Z'), list);
    const empty = add([]);
    const had = add(W.addSwatch([], set[1], 'h', '2026-12-23T00:00:00Z'));
    const nearly = add(Array.from({ length: 23 }, (_, i) => ({ id: `s${i}`, hex: `#0000${(10 + i).toString(16).padStart(2, '0')}`.toUpperCase(), at: 'x' })));
    return { pass: empty.length === 3 && had.length === 3 && nearly.length === 24, detail: [empty.length, had.length, nearly.length] };
  });
  return results;
}

const checks = [...run(load(SRC || 'export {};'))];
const MUTANTS = [
  ['M1 the light one as dark as the dark one', 'T2', '[0.52, 0.68, 0.35, 0.7]]', '[0.03, 0.065, 0.35, 0.7]]'],
  ['M2 the hues anywhere at all', 'T3', 'const hues = [hue, hue + second, hue + third];', 'const hues = [hue, hue + rnd() * 360, hue + rnd() * 360];'],
  ['M3 the same five every time', 'T4', 'export function rollColors(rnd: () => number = Math.random): string[][] {', 'export function rollColors(_r: () => number = Math.random): string[][] { let q = 0; const rnd = () => ((q += 0.37) % 1);'],
];
for (const [name, target, from, to] of MUTANTS) {
  if (SRC.split(from).length !== 2) { checks.push({ name: `${name}: its line is in the file once`, pass: false, detail: from }); continue; }
  const red = run(load(SRC.replace(from, () => to))).filter((c) => !c.pass).map((c) => c.name.split(' ')[0]);
  checks.push({ name: `${name} turns ${target} red`, pass: red.includes(target), detail: red.includes(target) ? '' : `red: ${red.join(' ') || 'none'}` });
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail && c.detail !== '""' ? `  [${c.detail}]` : ''}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(`\nINK-THREE-COLORS-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
