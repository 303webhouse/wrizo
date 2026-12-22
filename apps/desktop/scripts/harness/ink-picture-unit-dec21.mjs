// I3, A SWATCH FROM A PICTURE, BROWSERLESS (Fable, Dec 21, 3:35 and 3:48 pm: "make a swatch from an imported picture... click-to-sample plus five suggested dominant colours; the picture stays on her device, only the colour is kept").
// The real store/inkPicture.ts is transpiled and run on small pictures built here (RGBA arrays: no canvas, no browser); it imports nothing, so nothing is stubbed. Each law has a mutant (a text rewrite of the module) that must land and
// turn its own check red.
//   HEX     a colour as #RRGGBB, upper case; values are clamped to 0..255 and rounded
//   AT      the colour at a click: the average of the little square around it (edges stay inside the picture), clear pixels ignored; a click on nothing but clear pixels, or outside, gives null
//   TOP     the dominant colours: the most of the picture first; at most the number asked (5); a flat picture is ONE colour; clear (transparent) pixels are not a colour
//   APART   two shades of one colour are one suggestion, not two (a picture of a sky does not offer five blues that look the same); a dark and a light that differ stay two
//   STABLE  the same picture gives the same list every time, and the same colours whichever way it is turned (a mirror)
//   FEW     a picture with fewer colours than asked gives fewer, never padding; nothing at all gives an empty list
// Run: node scripts/harness/ink-picture-unit-dec21.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const SRC = (() => { try { return lf(fs.readFileSync(new URL('../../src/store/inkPicture.ts', import.meta.url), 'utf8')); } catch { return null; } })();
const J = (v) => JSON.stringify(v);

function load(src) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}

/** A picture as RGBA: `cells` is a list of rows, each row a list of [r,g,b,a?]; each cell is `scale` x `scale` pixels. */
function picture(cells, scale = 1) {
  const h = cells.length * scale, w = cells[0].length * scale, data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = cells[Math.floor(y / scale)][Math.floor(x / scale)];
    data.set([c[0], c[1], c[2], c[3] ?? 255], (y * w + x) * 4);
  }
  return { data, w, h };
}
const RED = [216, 58, 52], BLUE = [45, 127, 211], GREEN = [63, 155, 75], GOLD = [242, 194, 48], PLUM = [124, 77, 187], CLEAR = [0, 0, 0, 0];
const fill = (rows, cols, c) => Array.from({ length: rows }, () => Array.from({ length: cols }, () => c));
const hexOf = (c) => '#' + c.slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();

function checks(src) {
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (src === null) { for (const id of ['HEX', 'AT1', 'AT2', 'AT3', 'TOP1', 'TOP2', 'TOP3', 'TOP4', 'APART1', 'APART2', 'STABLE1', 'STABLE2', 'FEW1', 'FEW2']) ok(`${id}: store/inkPicture.ts is not built yet`, false); return out; }
  let M;
  try { M = load(src); } catch (e) { for (const id of ['HEX', 'AT1', 'AT2', 'AT3', 'TOP1', 'TOP2', 'TOP3', 'TOP4', 'APART1', 'APART2', 'STABLE1', 'STABLE2', 'FEW1', 'FEW2']) ok(`${id}: store/inkPicture.ts does not load`, false, String(e.message).slice(0, 80)); return out; }
  const { rgbToHex, colourAt, dominantColours } = M;

  ok('HEX: #RRGGBB in upper case; a value is rounded and held to 0..255', rgbToHex(216, 58, 52) === '#D83A34' && rgbToHex(0, 0, 0) === '#000000' && rgbToHex(255.4, -3, 300) === '#FF00FF' && rgbToHex(15.6, 0.4, 1) === '#100001', [rgbToHex(255.4, -3, 300), rgbToHex(15.6, 0.4, 1)]);

  // AT: the click
  {
    const p = picture([[RED, RED, BLUE, BLUE], [RED, RED, BLUE, BLUE], [RED, RED, BLUE, BLUE], [RED, RED, BLUE, BLUE]]);
    ok('AT1: a click in the middle of a flat area is that colour', colourAt(p.data, p.w, p.h, 0, 1) === hexOf(RED) && colourAt(p.data, p.w, p.h, 3, 2) === hexOf(BLUE), [colourAt(p.data, p.w, p.h, 0, 1), colourAt(p.data, p.w, p.h, 3, 2)]);
    const edge = colourAt(p.data, p.w, p.h, 1, 1), corner = colourAt(p.data, p.w, p.h, 0, 0);
    ok('AT2: the little square is an average, and it stays inside the picture: on the red/blue edge a mix; in a corner (4 pixels of its square) still pure red', edge !== hexOf(RED) && edge !== hexOf(BLUE) && corner === hexOf(RED), { edge, corner });
    const clear = picture([[CLEAR, CLEAR], [CLEAR, [10, 20, 30, 255]]]);
    ok('AT3: a click on clear pixels takes the colours around that are there; on nothing but clear, or outside the picture, gives nothing', colourAt(clear.data, clear.w, clear.h, 0, 0, 1) === '#0A141E' && colourAt(clear.data, clear.w, clear.h, 0, 0, 0) === null && colourAt(p.data, p.w, p.h, -1, 0) === null && colourAt(p.data, p.w, p.h, 4, 0) === null, [colourAt(clear.data, clear.w, clear.h, 0, 0, 1), colourAt(clear.data, clear.w, clear.h, 0, 0, 0)]);
  }

  // TOP: the dominant colours
  {
    const rows = [...fill(6, 10, RED), ...fill(3, 10, BLUE), ...fill(1, 10, GOLD)];
    const p = picture(rows);
    const top = dominantColours(p.data, 5);
    ok('TOP1: the colour with the most of the picture comes first, then the next, in that order (60% red, 30% blue, 10% gold)', J(top) === J([hexOf(RED), hexOf(BLUE), hexOf(GOLD)]), top);
    const six = picture([[RED, BLUE, GREEN, GOLD, PLUM, [20, 20, 20]], [RED, BLUE, GREEN, GOLD, PLUM, [20, 20, 20]]]);
    ok('TOP2: at most the number asked (5 of 6 different colours)', dominantColours(six.data, 5).length === 5 && dominantColours(six.data, 3).length === 3 && dominantColours(six.data).length === 5);
    const flat = picture(fill(5, 5, GREEN));
    ok('TOP3: a flat picture is one colour', J(dominantColours(flat.data, 5)) === J([hexOf(GREEN)]));
    const half = picture([[RED, CLEAR], [RED, CLEAR]]);
    ok('TOP4: clear pixels are not a colour (half red and half clear is red, once)', J(dominantColours(half.data, 5)) === J([hexOf(RED)]));
  }

  // APART
  {
    const shades = picture([[[60, 120, 200], [62, 122, 204], [58, 118, 198], [64, 125, 207], [220, 40, 40]]]);
    const top = dominantColours(shades.data, 5);
    ok('APART1: four shades of one blue are one suggestion, and the red is the other', top.length === 2, top);
    const dl = picture([[[20, 20, 20], [20, 20, 20], [235, 235, 235], [235, 235, 235]]]);
    ok('APART2: a dark and a light that differ stay two', dominantColours(dl.data, 5).length === 2);
  }

  // STABLE
  {
    const cells = [[RED, BLUE, GREEN, GOLD], [PLUM, RED, BLUE, GREEN], [GOLD, PLUM, RED, BLUE]];
    const a = picture(cells), b = picture(cells.map((r) => r.slice().reverse()));
    ok('STABLE1: the same picture gives the same list every time', J(dominantColours(a.data, 5)) === J(dominantColours(a.data, 5)));
    ok('STABLE2: a mirror of the picture gives the same set of colours', J(dominantColours(a.data, 5).slice().sort()) === J(dominantColours(b.data, 5).slice().sort()));
  }

  // FEW
  {
    const two = picture([[RED, BLUE]]);
    ok('FEW1: fewer colours than asked gives fewer, never padding', dominantColours(two.data, 5).length === 2);
    ok('FEW2: nothing at all (an empty or all-clear picture) gives an empty list', dominantColours(new Uint8ClampedArray(0), 5).length === 0 && dominantColours(picture([[CLEAR, CLEAR]]).data, 5).length === 0);
  }
  return out;
}

const MUTANTS = SRC === null ? [] : [
  ['a colour not upper-cased', ".toString(16).padStart(2, '0')).join('').toUpperCase()", ".toString(16).padStart(2, '0')).join('')", /^HEX/],
  ['the click takes one pixel, not the square', 'x: number, y: number, radius = 1): string | null', 'x: number, y: number, radius = 0): string | null', /^AT2/],
  ['clear pixels counted in the click', 'if (data[i + 3] < ALPHA_MIN) continue; // the click', '// the click', /^AT3/],
  ['clear pixels counted in the picture', 'if (data[i + 3] < ALPHA_MIN) continue; // the picture', '// the picture', /^TOP4/],
  ['the least first', 'b.count - a.count || a.bin - b.bin', 'a.count - b.count || a.bin - b.bin', /^TOP1/],
  ['the number asked ignored', 'if (picked.length >= count) break;', '', /^TOP2/],
  ['near shades kept apart', 'if (picked.some((p) => distance(p, c) < APART)) continue;', '', /^APART1/],
];

let failed = 0, total = 0;
for (const [name, pass, detail] of checks(SRC)) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail)}]`}`); }
for (const [what, from, to, expect] of MUTANTS) {
  total += 1;
  const count = SRC.split(from).length - 1;
  let landed = count === 1, red = false;
  if (landed) { try { red = checks(SRC.replace(from, () => to)).some(([n, pass]) => !pass && expect.test(n)); } catch { red = true; } }
  const pass = landed && red;
  if (!pass) failed += 1;
  console.log(`${pass ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}${landed ? '' : '  [the text did not match exactly once]'}`);
}
console.log(`\nINK-PICTURE-UNIT-DEC21 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
