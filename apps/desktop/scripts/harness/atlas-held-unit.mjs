// BROWSERLESS CHECK for the NEW MAP'S LAND (Fable, Dec 30, 2026; Nick, Dec 30, 5:27 am: the map builder made again). The pure half of apps/desktop/src/studio/atlas/: how a fine land is kept, how one kept before opens,
// and what each brush and the Eraser may change. The picture itself is worked out by the graphics chip and is looked at by eye.
//   A1  the keeping, the brushes and the signs are pure: no screen, no store, no network, no clock
//   A2  how large a land is as text: an open sea under 1 KB, a hand-drawn land under 20 KB, a random one under 56 KB
//   A3  a land read back is the land: every height within a hair, no place on the other side of the shore, woods and marsh within a sixteenth
//   A4  kept twice, the same text
//   A5  a text this copy cannot read is handed back as nothing, and never as a wrong land
//   A6  a land kept before (96 by 60) opens at full size: the same coast, the same high ground, her woods and marshes; and goes back to the older size as it was
//   A7  a place on the Board and the same place on the map go there and back
//   A8  the Eraser's Woods never moves a height; Mountains never drowns a place; Woods and Marsh never grow in the sea; Water takes the woods with the land
//   A9  a river rubbed in its middle stays as two; one that was not touched is the same line
//   A10 Draw Around does what lies inside the outline and nothing outside it
//   A11 every sign has a name of its own, and its drawing is only paths, circles and ellipses in the six inks
//   M*  each reading goes red on something spoiled on purpose
// Run (from apps/desktop): node scripts/harness/atlas-held-unit.mjs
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
const { holdFine, readFine, fromHeld, toHeld } = load('atlas/held'), { toAtlas, toBoard, GW, GH } = load('atlas/measure');
const { roll, blank } = load('atlas/roll'), { dab, area, cut, within } = load('atlas/brushes'), { SITES, SITE } = load('atlas/signs'), old = load('land/land'), cover = load('land/cover');

{ // A1
  const banned = [/Math\.random\b/, /\bDate\b/, /performance\./, /\bdocument\b/, /\bwindow\b/, /localStorage/, /\bfetch\(/, /from 'react/, /store\//], bare = (f) => src(f).replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, ''), found = ['atlas/held.ts', 'atlas/brushes.ts', 'atlas/signs.ts', 'atlas/roll.ts'].flatMap((f) => banned.filter((b) => b.test(bare(f))).map((b) => `${f}: ${b}`));
  ok(found.length === 0, 'A1 the keeping, the brushes, the dice and the signs are pure', found.join(', '));
  ok(banned.some((b) => b.test('const a = window.innerWidth')), 'M1 the reading goes red on a file that looks at the screen');
}
const sea = blank().d, mine = blank().d;
for (let i = 0; i <= 30; i += 1) dab(mine, 'land', 0.4 + i * 0.025, 0.5 + 0.12 * Math.sin(i * 0.4), 0.09); for (let i = 0; i <= 12; i += 1) dab(mine, 'raise', 0.6 + i * 0.03, 0.52, 0.06, 0.8); for (let i = 0; i <= 8; i += 1) dab(mine, 'woods', 0.5 + i * 0.03, 0.46, 0.05);
const lands = [['an open sea', sea, 1], ['a hand-drawn land', mine, 20], ...['coast', 'island', 'islands', 'inland'].map((shape, i) => [`a random ${shape}`, roll(21 + i, { shape }).d, 56])];
const apart = (a, b) => { let far = 0, over = 0, grown = 0; for (let k = 0; k < a.length; k += 4) { const h = Math.max(-0.9, Math.min(0.96, a[k])); far = Math.max(far, Math.abs(h - b[k])); if ((a[k] > 0) !== (b[k] > 0)) over += 1; grown = Math.max(grown, Math.abs(a[k + 1] - b[k + 1]), Math.abs(a[k + 2] - b[k + 2])); } return { far, over, grown }; };
for (const [name, d, most] of lands) {
  const text = holdFine(d), again = readFine(text), kb = text.length / 1024; ok(kb < most, `A2 ${name} is ${kb.toFixed(1)} KB as text, under ${most}`);
  const { far, over, grown } = again ? apart(d, again) : { far: 9, over: 9, grown: 9 }; ok(far < 0.0026 && over === 0 && grown < 0.034, `A3 ${name} read back is the same land`, `height ${far.toFixed(4)}, over the shore ${over}, woods ${grown.toFixed(3)}`);
  ok(again && holdFine(again) === text, `A4 ${name} kept again is the same text`);
}
{ const spoiled = mine.slice(); spoiled[(100 * GW + 160) * 4] = -0.3; ok(apart(mine, spoiled).over === 1, 'M3 the reading goes red when one place is drowned'); }
{ // A5
  const t = holdFine(mine), wrong = [undefined, null, '', 'hello', 'f2:AAAA', 'f1:%%%', `f1:${'A'.repeat(20)}`].map((v) => { const r = readFine(v); return r === null || (v?.startsWith?.('f1:A') && r.length === GW * GH * 4); });
  ok(wrong.every(Boolean), 'A5 a text it cannot read gives nothing', wrong.join(' ')); ok(readFine(t) !== null, 'M5 and a good one gives a land');
}
{ // A6
  for (const [shape, seed] of [['coast', 4], ['islands', 9], ['headland', 12]]) {
    const land = old.roll(shape, seed), c = cover.grow(land), d = fromHeld(land, c), back = toHeld(d); let same = 0, high = 0, wood = 0, woods = 0;
    for (let k = 0; k < land.z.length; k += 1) { same += (land.z[k] > old.SEA) === (back.land.z[k] > old.SEA); high = Math.max(high, Math.abs(Math.max(...land.z) - Math.max(...back.land.z))); if (c[k] === cover.WOODS) { woods += 1; wood += back.cover[k] === cover.WOODS; } }
    const n = land.z.length; ok(same / n > 0.975 && high < 26 && (woods < 20 || wood / woods > 0.72), `A6 a ${shape} kept before opens, and goes back as it was`, `the same side of the shore ${(100 * same / n).toFixed(1)}%, the top within ${high}, her woods ${woods ? (100 * wood / woods).toFixed(0) : '-'}%`);
    ok(old.read(old.hold(back.land)) !== null, `A6 and an older copy can read it`);
  }
}
{ const L = [[0, 0], [1, 0.625], [0.3, 0.4]].map(([x, y]) => { const [a, b] = toBoard(...toAtlas(x, y)); return Math.abs(a - x) + Math.abs(b - y); }); ok(Math.max(...L) < 1e-9 && toAtlas(0, 0)[1] === 1, 'A7 places go there and back, and the top of the Board is the top of the map'); }
{ // A8
  const d = roll(21).d, was = d.slice(), H = (a) => a.filter((_, i) => i % 4 === 0), differ = (a, b) => a.some((v, i) => v !== b[i]);
  dab(d, 'clear', 0.8, 0.4, 0.2); ok(!differ(H(d), H(was)) && differ(d, was), 'A8 Woods in the Eraser takes the woods and never a height');
  const f = was.slice(); for (let i = 0; i < 6; i += 1) dab(f, 'flatten', 0.7, 0.45, 0.25); let drowned = 0, tall = 0; for (let k = 0; k < f.length; k += 4) { if (was[k] > 0 && f[k] <= 0) drowned += 1; tall += was[k] > f[k] + 0.05; } ok(drowned === 0 && tall > 500, 'A8 Mountains comes down and nothing drowns', `${tall} places lower`);
  const s = blank().d; dab(s, 'woods', 0.8, 0.5, 0.2); dab(s, 'marsh', 0.8, 0.5, 0.2); ok(!differ(s, blank().d), 'A8 nothing grows in the sea');
  const w = mine.slice(); dab(w, 'water', 0.62, 0.46, 0.1); const k = (Math.floor(0.46 * GH) * GW + Math.floor(0.62 / 1.6 * GW)) * 4; ok(w[k] < 0 && w[k + 1] < mine[k + 1] + 1e-9, 'A8 Water takes the land, and its woods with it');
}
{ // A9
  const river = { kind: 'river', pts: Array.from({ length: 41 }, (_, i) => [0.4 + i * 0.01, 0.5]) }, road = { kind: 'road', pts: [[0.1, 0.1], [0.2, 0.1], [0.3, 0.2], [0.3, 0.3]] }, L = [river, road], out = cut(L, (x) => x > 0.55 && x < 0.65);
  ok(out.length === 3 && out.filter((l) => l.kind === 'river').length === 2 && out.includes(road), 'A9 a river rubbed in its middle is two, and the road is untouched'); ok(cut(L, () => false) === L, 'A9 nothing rubbed, nothing new');
}
{ // A10
  const d = blank().d, ring = [[0.5, 0.3], [0.9, 0.3], [0.9, 0.7], [0.5, 0.7]]; area(d, 'land', ring); let inside = 0, out = 0, all = 0; for (let j = 0; j < GH; j += 1) for (let i = 0; i < GW; i += 1) { const x = (i + 0.5) / GW * 1.6, y = (j + 0.5) / GH, on = d[(j * GW + i) * 4] > 0; if (within(ring, x, y)) { all += 1; inside += on; } else out += on; }
  ok(inside / all > 0.96 && out === 0, 'A10 Draw Around fills what she outlined and nothing else', `${(100 * inside / all).toFixed(1)}% inside, ${out} outside`);
}
{ // A11
  const all = SITES.flatMap(([, L]) => L), names = all.map((s) => s[1]), inks = /class="(k|f|r|d|k dot|r leaf|eye|under)"/, odd = all.filter(([, , art]) => /<(?!\/?(path|circle|ellipse)\b)/.test(art) || (art.match(/class="[^"]*"/g) ?? []).some((c) => !inks.test(c))).map((s) => s[0]);
  ok(all.length >= 66 && new Set(names).size === names.length && new Set(all.map((s) => s[0])).size === all.length && Object.keys(SITE).length === all.length, `A11 ${all.length} signs, each with a name of its own`); ok(odd.length === 0, 'A11 drawn in the six inks and nothing else', odd.join(', '));
}
console.log(fails === 0 ? `\nATLAS-HELD-UNIT VERIFY: PASS (${checks} checks)` : `\nATLAS-HELD-UNIT VERIFY: FAIL - ${fails}/${checks} failed`);
process.exit(fails ? 1 : 0);
