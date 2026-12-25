// PEOPLE IN 3D, THE KEPT NUMBERS AND THE DATA (INK; Fable, Dec 24, 2:00 pm, people-3d-brief-dec24.md §2 and §4). Browserless: the real numbers.ts and the real data file.
//   N1  a person written and read back is the same person (three hundred of them)
//   N2  a person is one short list of whole numbers: no names, no words, no picture, no date
//   N3  the order of the list, and of every list a number picks from, is frozen: it only grows at its end (scripts/harness/person3d-frozen-dec24.json)
//   N4  an old, shorter list still opens; a newer one, with places and choices this copy does not have, opens too; what is not a list is nobody
//   N5  the sliders are the data's own, by name, group and way, in its order
//   N6  only grown people: the data holds no child to blend
//   N7  no bare torso: every patch of skin in the data is a head, a neck, an arm, a hand, a lower leg or a foot
//   M*  each mutant turns its own check red
// Run: node scripts/harness/person3d-unit-dec24.mjs [--freeze]   (from apps/desktop; browserless)
import fs from 'node:fs';
import zlib from 'node:zlib';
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
const SRC = read('../../src/studio/person3d/numbers.ts');
const FROZEN = new URL('./person3d-frozen-dec24.json', import.meta.url);
const seeded = (seed) => () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

// the data file: [4 bytes: the header's length][the header][padding][the shapes], gzipped
const data = (() => {
  try {
    const all = zlib.gunzipSync(fs.readFileSync(new URL('../../src/studio/person3d/person3d.bin', import.meta.url)));
    const n = all.readUInt32LE(0), H = JSON.parse(all.subarray(4, 4 + n).toString('utf8')), at = Math.ceil((4 + n) / 4) * 4;
    const buf = all.buffer.slice(all.byteOffset + at, all.byteOffset + all.length);
    const get = (name) => { const [o, c, t] = H[name]; const T = { '<i2': Int16Array, '|i1': Int8Array, '<u2': Uint16Array, '|u1': Uint8Array }[t]; return new T(buf, o, c); };
    return { H, get };
  } catch { return null; }
})();

const listsOf = (N) => ({ places: N.PLACES.map((p) => p.name), skins: N.SKINS, hairs: N.HAIRS, eyes: N.EYES, cloths: N.CLOTHS, styles: N.STYLES, beards: N.BEARDS, outfits: N.OUTFITS, horns: N.HORNS, stances: N.STANCES, looks: N.LOOKS, tops: N.TOPS, legs: N.LEGS, overs: N.OVERS, feet: N.FEET, backs: N.BACKS, heads: N.HEADS, hands: N.HANDS });
if (process.argv.includes('--freeze')) { fs.writeFileSync(FROZEN, JSON.stringify(listsOf(load(SRC)), null, 1) + '\n'); console.log('frozen'); process.exit(0); }
const frozen = (() => { try { return JSON.parse(fs.readFileSync(FROZEN, 'utf8')); } catch { return null; } })();

function run(N) {
  const results = [];
  const ok = (name, fn) => {
    let pass = false, detail = '';
    try { const got = fn(); pass = !!got.pass; detail = JSON.stringify(got.detail ?? ''); } catch (e) { detail = String(e.message || e).slice(0, 160); }
    results.push({ name, pass, detail });
  };
  const crowd = () => { const r = seeded(11); return Array.from({ length: 300 }, () => N.anyone(r, N.LOOKS[Math.floor(r() * 3)])); };

  ok('N1 a person written and read back is the same person', () => {
    const bad = crowd().filter((s) => JSON.stringify(N.fromNumbers(N.toNumbers(s))) !== JSON.stringify(s) || JSON.stringify(N.toNumbers(N.fromNumbers(N.toNumbers(s)))) !== JSON.stringify(N.toNumbers(s)));
    const f = N.fresh(), back = N.fromNumbers(N.toNumbers(f));
    const freshSame = JSON.stringify(back) === JSON.stringify(f);
    const changed = { ...N.fresh(), sex: 0.9, hair: 'braid', cloth3: N.CLOTHS[11], grey: 0.4, horns: 'ram', picture: 'stone', d: { 5: -0.55, 43: 0.3 }, eth: [0.2, 0.9, 0.5] };
    const kept = JSON.stringify(N.fromNumbers(N.toNumbers(changed))) === JSON.stringify(changed);
    return { pass: !bad.length && freshSame && kept, detail: { bad: bad.length, freshSame, kept } };
  });
  ok('N2 one short list of whole numbers', () => {
    const n = N.toNumbers(crowd()[0]);
    return { pass: n.length <= 120 && n.length === N.PLACES.length && n.every((v) => Number.isInteger(v) && v >= -100 && v <= 999) && JSON.stringify(n).length < 500, detail: { length: n.length, bytes: JSON.stringify(n).length } };
  });
  ok('N3 the order of the list and of every choice is frozen; it only grows at its end', () => {
    if (!frozen) return { pass: false, detail: 'no frozen table' };
    const now = listsOf(N), moved = Object.keys(frozen).filter((k) => !now[k] || frozen[k].some((v, i) => now[k][i] !== v));
    return { pass: !moved.length, detail: { moved, places: now.places.length } };
  });
  ok('N4 an old list opens, a newer one opens, and what is not a list is nobody', () => {
    const whole = N.toNumbers({ ...N.fresh(), sex: 0.9, age: 0.8, hair: 'bun', outfit: 'robe' });
    const old = N.fromNumbers(whole.slice(0, 14));
    const oldOk = old.sex === 0.9 && old.age === 0.8 && old.hair === 'bun' && old.outfit === 'traveller' && old.picture === 'ink';
    const hairAt = N.PLACES.findIndex((p) => p.name === 'hair'), sexAt = 0;
    const odd = [...whole, 7, 8, 9]; odd[hairAt] = 90; odd[sexAt] = 5000;
    const newer = N.fromNumbers(odd);
    const newerOk = !!newer && newer.hair === 'loose' && newer.sex === 1 && newer.outfit === 'robe';
    const none = [null, undefined, 'x', {}, [], [1.5], ['1']].every((v) => N.fromNumbers(v) === null);
    return { pass: oldOk && newerOk && none, detail: { oldOk, newerOk, none } };
  });
  ok('N5 the sliders are the data\'s own, in its order', () => {
    const got = data.H.D.map((d) => `${d.n}|${d.g}|${!!d.neg}`), want = N.DETAILS.map(([n, g, both]) => `${n}|${g}|${both}`);
    return { pass: got.length === want.length && got.every((v, i) => v === want[i]), detail: { data: got.length, here: want.length, first: got.find((v, i) => v !== want[i]) ?? null } };
  });
  ok('N6 only grown people: the data holds no child', () => {
    const ages = [...new Set(data.H.mn.map((m) => m[2]))].sort();
    return { pass: JSON.stringify(ages) === '["o","y"]' && data.H.mn.length === 56, detail: { ages, shapes: data.H.mn.length } };
  });
  ok('N7 no bare torso: every patch of skin is a head, a neck, an arm, a hand, a lower leg or a foot', () => {
    const { H, get } = data, v = get('v'), wi = get('wi'), ww = get('ww'), skin = get('f_skin');
    const of = (re) => new Set(H.bones.map((b, i) => (re.test(b[0]) ? i : -1)).filter((i) => i >= 0));
    const arm = of(/^(upperarm|lowerarm|wrist|finger)/), leg = of(/^(lowerleg|foot)/), head = of(/^(neck|head|jaw|eye)/);
    const share = (i, set) => { let s = 0; for (let j = 0; j < 4; j++) if (set.has(wi[i * 4 + j])) s += ww[i * 4 + j] / 255; return s; };
    let bad = 0;
    for (let q = 0; q < skin.length; q += 4) {
      const f = [0, 1, 2, 3].map((j) => skin[q + j]), mean = (fn) => f.reduce((a, i) => a + fn(i), 0) / 4;
      const y = mean((i) => v[i * 3 + 1] / 3000), x = Math.abs(mean((i) => v[i * 3] / 3000)), z = mean((i) => v[i * 3 + 2] / 3000);
      if (!(mean((i) => share(i, arm)) > 0.5 || mean((i) => share(i, leg)) > 0.75 || mean((i) => share(i, head)) > 0.08 || y > 5.5 || (y > 4.97 && x < 1.3 && z > 0.15))) bad++;
    }
    const parts = Object.keys(H).filter((k) => k.startsWith('f_')).sort();
    return { pass: skin.length > 4000 && bad === 0 && JSON.stringify(parts) === JSON.stringify(['f_eyes', 'f_foot', 'f_hairvol', 'f_lashes', 'f_skin', 'f_skirt', 'f_tights']), detail: { quads: skin.length / 4, bad, parts } };
  });
  return results;
}

const checks = [...run(load(SRC || 'export {};'))];
const MUTANTS = [
  ['M1 a slider kept too coarsely', 'N1', "get: (s) => Math.round((s[key] as number) * 100),", "get: (s) => Math.round((s[key] as number) * 10) * 10,"],
  ['M2 a new place put in the middle', 'N3', "eth(0), eth(1), eth(2),", "eth(0), eth(1), eth(2), num('new', 'sex', 0, 1),"],
  ['M3 a short list refused', 'N4', 'if (!Array.isArray(n) || !n.length ||', 'if (!Array.isArray(n) || n.length < PLACES.length ||'],
  ['M4 two sliders swapped', 'N5', "['Jaw', 'Jaw', true], ['Chin Length', 'Jaw', true],", "['Chin Length', 'Jaw', true], ['Jaw', 'Jaw', true],"],
];
for (const [name, target, from, to] of MUTANTS) {
  if (SRC.split(from).length !== 2) { checks.push({ name: `${name}: its line is in the file once`, pass: false, detail: from }); continue; }
  const red = run(load(SRC.replace(from, () => to))).filter((c) => !c.pass).map((c) => c.name.split(' ')[0]);
  checks.push({ name: `${name} turns ${target} red`, pass: red.includes(target), detail: red.includes(target) ? '' : `red: ${red.join(' ') || 'none'}` });
}

// the data's own mutant: the clothes' shell, which has a torso, drawn as skin
{
  const was = data.H.f_skin;
  data.H.f_skin = data.H.f_tights;
  const red = run(load(SRC)).filter((c) => !c.pass).map((c) => c.name.split(' ')[0]);
  data.H.f_skin = was;
  checks.push({ name: 'M5 a torso drawn as skin turns N7 red', pass: red.includes('N7'), detail: red.includes('N7') ? '' : `red: ${red.join(' ') || 'none'}` });
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail && c.detail !== '""' ? `  [${c.detail}]` : ''}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(`\nPERSON3D-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
