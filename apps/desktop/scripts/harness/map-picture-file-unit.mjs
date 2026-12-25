// BROWSERLESS CHECK for HER MAP SAVED AS A PICTURE: the file (MAPS; Fable, Dec 24, 2:41 am: "the Map's own name and the day, nothing else"; 10 inches at 300 dots).
//   F1  the file is called for the Map and the day where she is; a name a file cannot have is made safe; a Map with no name is "Map"
//   F2  the PNG says 300 dots to the inch: the note goes after its head, any it had is replaced, every other chunk is left as it was
//   F3  nothing of it is loaded until she presses: the ways in are a plain `import()` in the Look strip and in Your World's Export window
// Run (from apps/desktop): node scripts/harness/map-picture-file-unit.mjs
import fs from 'node:fs';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const SRC = new URL('../../src/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).slice(0, 600)}]` : ''}`); if (!cond) fails += 1; };
const J = JSON.stringify;
const verdict = () => { console.log(fails === 0 ? `\nMAP-PICTURE-FILE-UNIT VERIFY: PASS (${checks} checks)` : `\nMAP-PICTURE-FILE-UNIT VERIFY: FAIL - ${fails}/${checks} failed`); process.exitCode = fails ? 1 : 0; };

const at = new URL('studio/map/looks/pictureFile.ts', SRC);
if (!fs.existsSync(at)) { ok(false, 'F0 the file exists: studio/map/looks/pictureFile.ts'); verdict(); process.exit(1); }
const m = { exports: {} };
new Function('module', 'exports', ts.transpileModule(lf(fs.readFileSync(at, 'utf8')), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(m, m.exports);
const { pictureName, atDpi } = m.exports;

// ---- F1: the name ----
{
  const day = new Date(2026, 0, 5, 23, 59);   // local: the day where she is, not the day in London
  const cases = [['Harbour Road', 'Harbour Road 2026-01-05.png'], ['', 'Map 2026-01-05.png'], ['   ', 'Map 2026-01-05.png'], ['The North: "Old" Coast?', 'The North Old Coast 2026-01-05.png'],
    ['a/b\\c|d*e<f>g', 'a b c d e f g 2026-01-05.png'], ['..', 'Map 2026-01-05.png'], ['.hidden.', 'hidden 2026-01-05.png'], ['Île\tdes\nMorts', 'Île des Morts 2026-01-05.png']];
  const got = cases.map(([name]) => pictureName(name, day));
  ok(cases.every(([, want], i) => got[i] === want), 'F1 the Map\'s own name and the day, made safe for a file', J(got));
  const long = pictureName(`${'wide '.repeat(40)}end`, day), emoji = pictureName('🗺️'.repeat(100), day);
  ok(long.length <= 80 + ' 2026-01-05.png'.length && !/ {2}| \.png| {2}2026/.test(long) && !/[\ud800-\udbff](?![\udc00-\udfff])/.test(emoji), 'F1 a very long name is cut, never inside a letter', J([long.length, [...emoji].length]));
}

// ---- F2: the dots to the inch ----
{
  const chunk = (kind, data = []) => { const body = Buffer.concat([Buffer.from(kind, 'ascii'), Buffer.from(data)]), len = Buffer.alloc(4), crc = Buffer.alloc(4); len.writeUInt32BE(data.length); crc.writeUInt32BE(zlib.crc32(body)); return Buffer.concat([len, body, crc]); };
  const head = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ihdr = chunk('IHDR', [0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0]), idat = chunk('IDAT', [120, 156, 99, 0, 1, 0, 0, 5, 0, 1]), iend = chunk('IEND');
  const old = chunk('pHYs', [0, 0, 0x0b, 0x13, 0, 0, 0x0b, 0x13, 1]), text = chunk('tEXt', [65, 0, 66]);
  const chunks = (png) => { const out = []; for (let i = 8; i + 12 <= png.length;) { const n = png.readUInt32BE(i), kind = png.toString('ascii', i + 4, i + 8), data = png.subarray(i + 8, i + 8 + n); out.push({ kind, data, good: png.readUInt32BE(i + 8 + n) === zlib.crc32(png.subarray(i + 4, i + 8 + n)) }); i += 12 + n; } return out; };
  for (const [label, parts, want] of [['one with no note', [ihdr, text, idat, iend], 'IHDR pHYs tEXt IDAT IEND'], ['one that had a note', [ihdr, old, idat, iend], 'IHDR pHYs IDAT IEND']]) {
    const png = Buffer.concat([head, ...parts]), out = Buffer.from(atDpi(new Uint8Array(png), 300)), got = chunks(out);
    const note = got.find((c) => c.kind === 'pHYs');
    ok(out.subarray(0, 8).equals(head) && got.map((c) => c.kind).join(' ') === want && got.every((c) => c.good) && note.data.readUInt32BE(0) === 11811 && note.data.readUInt32BE(4) === 11811 && note.data[8] === 1
      && got.filter((c) => c.kind !== 'pHYs').every((c, i) => c.data.equals(chunks(png).filter((x) => x.kind !== 'pHYs')[i].data)), `F2 ${label}: 11,811 dots to the metre (300 to the inch), the rest as it was`, J(got.map((c) => [c.kind, c.good])));
  }
}

// ---- F3: nothing loads until she presses ----
{
  const walk = (dir) => fs.readdirSync(new URL(dir, SRC), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}${e.name}/`) : /\.(ts|tsx)$/.test(e.name) ? [`${dir}${e.name}`] : []));
  const files = walk('');
  // (`import type` loads nothing: it is gone when the app is built)
  const plain = files.filter((f) => /^\s*(import|export)\b(?!\s+type\b)[^;(]*from\s+'[^']*\/savePicture'/m.test(lf(fs.readFileSync(new URL(f, SRC), 'utf8'))));
  const asked = files.filter((f) => /\bimport\('[^']*\/savePicture'\)/.test(lf(fs.readFileSync(new URL(f, SRC), 'utf8'))));
  // SUPERSEDED (Dec 24, EXPORT: Your World's Export window has Save as Picture too, the Look strip's own writer asked for the same way, when she presses), the old line verbatim:
  // ok(files.length > 200 && plain.length === 0 && asked.length === 1 && asked[0] === 'studio/map/looks/MapLooks.tsx', 'F3 the picture\'s code is asked for only when she presses, from the Look strip', J({ read: files.length, plain, asked }));
  // SUPERSEDED (Fable, Dec 24, L118: the 3D file's writer lays the same picture over the land, and is itself asked for only at the press), the old line verbatim:
  // ok(files.length > 200 && plain.length === 0 && asked.length === 2 && asked.includes('studio/map/looks/MapLooks.tsx') && asked.includes('reorg/ExportWorldPack.tsx'), 'F3 the picture\'s code is asked for only when she presses, from the Look strip and from Your World\'s Export window', J({ read: files.length, plain, asked }));
  const plain3d = files.filter((f) => /^\s*(import|export)\b(?!\s+type\b)[^;(]*from\s+'[^']*\/save3d'/m.test(lf(fs.readFileSync(new URL(f, SRC), 'utf8'))));
  // SUPERSEDED (Dec 24, MAPS: Stand Here lays the same picture over her ground, and is itself asked for only at the press of its mark), the old line verbatim:
  // ok(files.length > 200 && plain.every((f) => f === 'studio/map/looks/save3d.ts') && plain3d.length === 0 && asked.length === 2 && asked.includes('studio/map/looks/MapLooks.tsx') && asked.includes('reorg/ExportWorldPack.tsx'), 'F3 the picture\'s code is asked for only when she presses, from the Look strip and from Your World\'s Export window', J({ read: files.length, plain, plain3d, asked }));
  const stands = files.filter((f) => /^\s*(import|export)\b(?!\s+type\b)[^;(]*from\s+'[^']*\/StandHere'/m.test(lf(fs.readFileSync(new URL(f, SRC), 'utf8'))));
  ok(files.length > 200 && plain.every((f) => f === 'studio/map/looks/save3d.ts' || f === 'studio/map/stand/StandHere.tsx') && stands.length === 0 && plain3d.length === 0 && asked.length === 2 && asked.includes('studio/map/looks/MapLooks.tsx') && asked.includes('reorg/ExportWorldPack.tsx'), 'F3 the picture\'s code is asked for only when she presses, from the Look strip, from Your World\'s Export window, or with Stand Here', J({ read: files.length, plain, stands, plain3d, asked }));
}

verdict();
