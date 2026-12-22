// S0 (b) FOR THE PAGE NUMBERS (Fable, Dec 22, 7:05 am): what "single spacing" is, face by face. Reads each face's own metric tables, no browser.
//   word    - a Word single line as Windows lays it (win ascent + win descent + the external leading hhea's lineGap leaves), over the em
//   browser - Chrome's `line-height: normal` (the hhea figures, or the typo ones when the face sets USE_TYPO_METRICS), over the em
// The app's own line is `lineSpacing x font size`: a ratio of 1. Run: node scripts/page-numbers-metrics-s0.mjs (from apps/desktop). Measuring only; never merged.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KNOWN = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep'];

function woff2Tables(buf) {
  const numTables = buf.readUInt16BE(12);
  const compressed = buf.readUInt32BE(20);
  let p = 48;
  const num = () => { let v = 0; for (let i = 0; i < 5; i += 1) { const b = buf[p++]; v = v * 128 + (b & 127); if (!(b & 128)) return v; } throw new Error('bad UIntBase128'); };
  const list = [];
  for (let i = 0; i < numTables; i += 1) {
    const flags = buf[p++];
    const k = flags & 63, version = flags >> 6;
    const tag = k === 63 ? buf.toString('latin1', p, (p += 4)) : (KNOWN[k] ?? `#${k}`);
    const orig = num();
    const transformed = (tag === 'glyf' || tag === 'loca') ? version !== 3 : version !== 0;
    list.push({ tag, len: transformed ? num() : orig });
  }
  const data = zlib.brotliDecompressSync(buf.subarray(p, p + compressed));
  let at = 0;
  const out = {};
  for (const t of list) { out[t.tag] = data.subarray(at, at + t.len); at += t.len; }
  return out;
}

function sfntTables(buf) {
  const out = {};
  for (let i = 0, n = buf.readUInt16BE(4); i < n; i += 1) {
    const r = 12 + i * 16;
    out[buf.toString('latin1', r, r + 4)] = buf.subarray(buf.readUInt32BE(r + 8), buf.readUInt32BE(r + 8) + buf.readUInt32BE(r + 12));
  }
  return out;
}

function metrics(file) {
  const buf = fs.readFileSync(file);
  const t = buf.toString('latin1', 0, 4) === 'wOF2' ? woff2Tables(buf) : sfntTables(buf);
  const em = t.head.readUInt16BE(18);
  const asc = t.hhea.readInt16BE(4), desc = t.hhea.readInt16BE(6), gap = t.hhea.readInt16BE(8);
  const os = t['OS/2'];
  const winAsc = os.readUInt16BE(74), winDesc = os.readUInt16BE(76);
  const useTypo = !!(os.readUInt16BE(62) & 128);
  const typo = os.readInt16BE(68) - os.readInt16BE(70) + os.readInt16BE(72);
  const external = Math.max(0, gap - ((winAsc + winDesc) - (asc - desc)));
  return { em, word: (winAsc + winDesc + external) / em, browser: (useTypo ? typo : asc - desc + gap) / em, useTypo, hhea: [asc, desc, gap], win: [winAsc, winDesc] };
}

const npm = (p) => path.join(root, 'node_modules', p);
const variable = (slug) => npm(`@fontsource-variable/${slug}/files/${slug}-latin-wght-normal.woff2`);
const still = (slug) => npm(`@fontsource/${slug}/files/${slug}-latin-400-normal.woff2`);
const FACES = [
  ['Crimson Pro (the app default)', variable('crimson-pro')], ['Lora', variable('lora')], ['EB Garamond (Arbor)', variable('eb-garamond')],
  ['Source Serif 4', variable('source-serif-4')], ['Times New Roman (this PC\'s own file)', 'C:/Windows/Fonts/times.ttf'], ['Tinos (stands in for Times New Roman)', still('tinos')],
  ['Figtree', variable('figtree')], ['Source Sans 3 (Machina)', variable('source-sans-3')], ['Titillium Web (Flux)', still('titillium-web')],
  ['Atkinson Hyperlegible', still('atkinson-hyperlegible')], ['Arial (this PC\'s own file)', 'C:/Windows/Fonts/arial.ttf'], ['Arimo (stands in for Arial)', still('arimo')],
  ['Courier Prime', still('courier-prime')], ['Chakra Petch (Flux, sans voice)', still('chakra-petch')],
];
const r = (x) => x.toFixed(3);
console.log('face\tWord single (em)\tbrowser normal (em)\tem units\thhea asc/desc/gap\twin asc/desc\ttypo metrics');
for (const [name, file] of FACES) {
  if (!fs.existsSync(file)) { console.log(`${name}\t(no file here: ${path.basename(file)})`); continue; }
  const m = metrics(file);
  console.log([name, r(m.word), r(m.browser), m.em, m.hhea.join('/'), m.win.join('/'), m.useTypo ? 'yes' : 'no'].join('\t'));
}
