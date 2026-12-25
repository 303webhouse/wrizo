// THE INK STUDIO 2.7, EXPORT, the parts with no browser (Fable, Dec 3, 4:22 am: "this sheet or the selection as a picture (PNG) or PDF, from Export at the tab's foot. Three papers: as shown · on white · no background").
// The real store/ink.ts and store/inkExport.ts.
//   X1  the picture's box takes her ink with its own width and a margin; an erase never grows it; no ink, no box
//   X2  with a selection only the taken strokes go; with none, all of them
//   X3  twice her size, but never over 4096 on a side or 16 million pixels
//   X4  the file's name: drawing-YYYY-MM-DD, by her own day
//   X5  the PDF is well formed: every object where the table says, the page the drawing's size, the picture's bytes as given
//   X6  a see-through picture carries its mask; a solid one carries none
//   X7  nothing here listens for a key, saves or sends
// Run: node scripts/harness/visual-2-export-unit.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
// the pen paints a map's river, road or border through store/mapLines.ts, which loads nothing: the real one, not a stand-in (NOMAD, Dec 24)
const mapLines = (() => { const m = { exports: {} }; new Function('module', 'exports', ts.transpileModule(fs.readFileSync(new URL('../../src/store/mapLines.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(m, m.exports); return m.exports; })();
const read = (p) => { try { return fs.readFileSync(new URL(p, import.meta.url), 'utf8'); } catch { return ''; } };
function load(src, stubs = {}) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (stubs[p]) return stubs[p]; if (/\/mapLines$/.test(p)) return mapLines; if (/\/inkAlong$/.test(p)) return { isAlong: () => false, onName: () => false, paintAlong: () => {} }; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, fn) => {
  let pass = false, detail = '';
  try { const got = fn(); pass = !!got.pass; detail = JSON.stringify(got.detail ?? ''); } catch (e) { detail = String(e.message || e).slice(0, 120); }
  checks.push({ name, pass });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail && detail !== '""' ? `  [${detail}]` : ''}`);
};

const I = load(read('../../src/store/ink.ts'));
const X = load(read('../../src/store/inkExport.ts') || 'export {};', { './ink': I });
const W = 1000;
const line = (x0, y0, x1, y1, extra = {}) => ({ points: [{ x: x0, y: y0 }, { x: x1, y: y1 }], ...extra });
const A = line(0.1, 0.2, 0.3, 0.2, { size: 10 }), B = line(0.5, 0.4, 0.6, 0.45), RUB = line(0.05, 0.05, 0.9, 0.9, { eraser: true });

ok('X1 the box takes her ink, its width and a margin; an erase never grows it', () => {
  const one = X.exportBox([A], W), both = X.exportBox([A, B, RUB], W), none = X.exportBox([RUB], W);
  const pad = X.EXPORT_PAD;
  return { pass: pad > 0 && one.x0 <= 100 - 5 - pad && one.x0 >= 100 - 10 - pad - 1 && one.x0 + one.w >= 300 + 5 + pad && one.y0 <= 200 - 5 - pad && one.h < 20 + 2 * pad + 4 && both.x0 === one.x0 && both.x0 + both.w < 600 + 20 + pad && both.y0 + both.h < 450 + 20 + pad && none === null && [both.x0, both.y0, both.w, both.h].every(Number.isInteger), detail: { one, both, none } };
});
ok('X2 a selection sends only the taken strokes', () => {
  const all = X.exportPick([A, B, RUB], []), some = X.exportPick([A, B, RUB], [2, 0]);
  return { pass: all.length === 3 && some.length === 2 && some[0] === A && some[1] === RUB, detail: { all: all.length, some: some.length } };
});
ok('X3 twice her size, within 4096 a side and 16 million pixels', () => {
  const small = X.exportScale(300, 200), wide = X.exportScale(5000, 400), big = X.exportScale(3000, 3000);
  return { pass: small === 2 && wide * 5000 <= 4096.5 && wide > 0 && big * 3000 * big * 3000 <= 16.1e6 && big * 3000 <= 4096.5, detail: { small, wide, big } };
});
ok('X4 the name is her own day', () => { const n = X.exportName('png', new Date(2026, 0, 5, 23, 59)), p = X.exportName('pdf', new Date(2026, 11, 3, 0, 1)); return { pass: n === 'drawing-2026-01-05.png' && p === 'drawing-2026-12-03.pdf', detail: { n, p } }; });

const rgb = Uint8Array.from({ length: 3 * 4 * 3 }, (_, i) => (i * 7) % 256), mask = Uint8Array.from({ length: 12 }, (_, i) => i * 20);
const pdfOf = (alpha) => X.pdfOfImage({ w: 4, h: 3, rgb: new Uint8Array(zlib.deflateSync(rgb)), alpha: alpha ? new Uint8Array(zlib.deflateSync(alpha)) : null }, 300, 150.5);
function parse(bytes) {
  const text = Buffer.from(bytes).toString('latin1');
  const start = Number(/startxref\n(\d+)\n%%EOF\n?$/.exec(text)?.[1]);
  const table = /^xref\n0 (\d+)\n((?:\d{10} \d{5} [nf] \n)+)/.exec(text.slice(start));
  const rows = table[2].trim().split('\n').map((r) => Number(r.slice(0, 10)));
  const placed = rows.slice(1).every((off, i) => text.slice(off).startsWith(`${i + 1} 0 obj`));
  const streams = [...text.matchAll(/<<([^>]*?\/Length (\d+)[^>]*?)>>\nstream\n/g)].map((m) => ({ dict: m[1], data: Buffer.from(bytes.slice(m.index + m[0].length, m.index + m[0].length + Number(m[2]))), after: text.slice(m.index + m[0].length + Number(m[2]), m.index + m[0].length + Number(m[2]) + 10) }));
  return { text, count: Number(table[1]), rows, placed, streams };
}
ok('X5 a PDF with every object where the table says, the page her size, the picture as given', () => {
  const p = parse(pdfOf(null));
  const image = p.streams.find((s) => s.dict.includes('/Image'));
  return { pass: p.text.startsWith('%PDF-1.') && p.placed && p.count === p.rows.length && /\/MediaBox \[0 0 300 150\.5\]/.test(p.text) && /\/Width 4 \/Height 3/.test(image.dict) && Buffer.compare(zlib.inflateSync(image.data), Buffer.from(rgb)) === 0 && p.streams.every((s) => s.after.startsWith('\nendstream')) && p.text.includes('300 0 0 150.5 0 0 cm'), detail: { placed: p.placed, count: p.count, streams: p.streams.length } };
});
ok('X6 a see-through picture carries its mask; a solid one none', () => {
  const clear = parse(pdfOf(mask)), solid = parse(pdfOf(null));
  const m = clear.streams.find((s) => s.dict.includes('/DeviceGray'));
  return { pass: clear.placed && clear.text.includes('/SMask') && !!m && Buffer.compare(zlib.inflateSync(m.data), Buffer.from(mask)) === 0 && !solid.text.includes('/SMask'), detail: { objects: [clear.count, solid.count] } };
});
ok('X7 no key, no save, nothing sent', () => {
  const src = [read('../../src/store/inkExport.ts'), read('../../src/components/ink/inkExportRun.ts')];
  const code = src.join('\n').replace(/\/\/.*$/gm, '');
  return { pass: src.every((s) => s.length > 0) && !/key(down|up|press)|localStorage|sessionStorage|indexedDB|fetch\(|saveJournalEntry|setPref/.test(code), detail: src.map((s) => s.length > 0) };
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-2-EXPORT-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
