// PAPER, LETTER OR A4, FOR THE FILE (EXPORT, L123; Fable, Dec 25, 11:02 pm: "paper, Letter or A4, as a row of the group ('Paper'), for that file alone, in Word and the PDF, the count with it").
// The row lays `stock` into the file's setup (reorg/ExportFormat.tsx, reorg/docFormat.ts `setup`); nothing is written to a Page or kept. This check hands the writers her parts as `formatted` hands them.
//   PP1  Word, nothing picked: US Letter in every section, as before
//   PP2  Word, A4: A4 in every section, her margins as they were, the Contents' page numbers at A4's right edge
//   PP3  Word, Letter picked: the file is the one with nothing picked, to the letter
//   PP4  PDF, nothing picked: 612 x 792; A4: every page 595.28 x 841.89, and each page says its size to the window and the printer
//   PP5  PDF, A4: her words inside A4's margins, the first line under A4's top, the page number in A4's middle
//   PP6  the count is laid on A4: the frames' height and the measure's width are A4's
//   PP7  her Map turned fits A4's narrower words, in Word and in the PDF
//   PP8  the printer is told A4 for A4 pages, and the window draws them in A4's shape
// Run: node scripts/harness/export-paper-dec25.mjs  (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const done = () => { console.log(fails ? `\nEXPORT-PAPER-DEC25 VERIFY: FAIL - ${fails}/${count} failed` : `\nEXPORT-PAPER-DEC25 VERIFY: PASS (${count} checks)`); process.exit(fails ? 1 : 0); };

const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));
const A4 = { w: 595.28, h: 841.89 }, near = (a, b, by = 0.05) => Math.abs(a - b) <= by;
try {
  const res = await build({
    stdin: {
      contents: [
        "export * from './store/persistence';",
        "export { readPublication, publicationPrint } from './reorg/publishing';",
        "export { proseDocx, figureXml } from './store/proseDocx';",
        "export { formatted, formattedRun } from './reorg/docFormat';",
        "export { pageBody } from './store/pageGeometry';",
        "export { dressFor, PT_PX } from './store/pageMeasure';",
        "export { readWoff, measureText } from './store/pdfWriter';",
        "export * as sheets from './reorg/printPages';",
      ].join('\n'),
      resolveDir: SRC, loader: 'ts',
    },
    bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' }, jsx: 'automatic',
    plugins: [{ name: 'files', setup(b) {
      b.onResolve({ filter: /\?worker/ }, (a) => ({ path: a.path, namespace: 'worker' })); b.onLoad({ filter: /.*/, namespace: 'worker' }, () => ({ contents: 'module.exports = class {};', loader: 'js' }));
      b.onResolve({ filter: /\?url$/ }, (a) => ({ path: a.path, namespace: 'url' })); b.onLoad({ filter: /.*/, namespace: 'url' }, (a) => ({ contents: `module.exports = ${JSON.stringify(fontFile(a.path))};`, loader: 'js' }));
      b.onResolve({ filter: /^@fontsource.*\.css$/ }, (a) => ({ path: a.path, namespace: 'css' })); b.onLoad({ filter: /.*/, namespace: 'css' }, () => ({ contents: '', loader: 'js' }));
    } }],
  });

  const map = new Map();
  globalThis.localStorage = {
    getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(),
    key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; },
  };
  const el = () => ({ style: {}, setAttribute() {}, appendChild() {}, remove() {}, getBoundingClientRect: () => ({ height: 115, width: 0 }) });
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, setTimeout, clearTimeout, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, createElement: el, body: { appendChild() {} }, documentElement: { getAttribute: () => null, dataset: {} } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
  globalThis.DOMParser = class { parseFromString(x) { return { body: { src: x.replace(/^<!DOCTYPE html><body>/, ''), querySelectorAll: () => [] } }; } };
  globalThis.XMLSerializer = class { serializeToString(b) { return `<body>${b.src}</body>`; } };
  globalThis.fetch = async (file) => ({ ok: true, arrayBuffer: async () => { const b = fs.readFileSync(file); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } });
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  const S = m.exports;

  const P = 'The record shows that the work gave a household, a fuel allowance, and a standing in the town that wages alone did not, which mattered more in a small harbour than in a city.';
  const doc = S.createBinder('Keeping the Light');
  const ids = ['Introduction', 'Keepers'].map((name, i) => {
    const page = S.createBinderPage(doc.id, 'manuscript');
    const e = S.getJournalEntry(page.id);
    S.saveJournalEntry({ ...e, text: Array.from({ length: 14 }, (_, k) => `${k + 1}. ${P}`).join('\n\n'), orderIndex: i, pageSettings: { ...e.pageSettings, name, pageNumbers: { on: true, placement: 'bottom-center' } } });
    return page.id;
  });
  const pub = S.readPublication(ids[0]);
  const listing = { ...pub, parts: pub.parts.map((q, i) => (i ? q : { ...q, toc: [{ id: ids[1], name: 'Keepers', level: 0 }] })) };
  const set = (f) => S.formatted(listing, f);
  const partOf = (bytes, want) => {
    const b = Buffer.from(bytes);
    for (let at = 0; at + 30 < b.length && b.readUInt32LE(at) === 0x04034b50;) {
      const size = b.readUInt32LE(at + 18), name = b.readUInt16LE(at + 26), extra = b.readUInt16LE(at + 28), from = at + 30 + name + extra;
      if (b.subarray(at + 30, at + 30 + name).toString() === want) return b.subarray(from, from + size).toString('utf8');
      at = from + size;
    }
    return null;
  };

  // ---- Word
  const word = (p) => partOf(S.proseDocx(p.title, p.parts, null), 'word/document.xml');
  const sizes = (x) => (x.match(/<w:pgSz [^>]*\/>/g) ?? []);
  const x0 = word(set({})), x4 = word(set({ setup: { stock: 'a4' } })), xl = word(set({ setup: { stock: 'letter' } }));
  ok('PP1 Word, nothing picked: US Letter in every section', sizes(x0).length > 0 && sizes(x0).every((s) => s === '<w:pgSz w:w="12240" w:h="15840"/>'), sizes(x0));
  ok('PP2 Word, A4: A4 in every section, her margins as they were, the Contents at A4\'s right edge', sizes(x4).length === sizes(x0).length && sizes(x4).every((s) => s === '<w:pgSz w:w="11906" w:h="16838"/>') && x4.includes('w:left="1440"') && x4.includes(`w:pos="${11906 - 2880}"`) && !x4.includes('w:pos="9360"'), { sizes: sizes(x4), tab: /w:val="right" w:leader="dot" w:pos="(\d+)"/.exec(x4)?.[1] });
  ok('PP3 Word, Letter picked: the file with nothing picked, to the letter', xl === x0, { same: xl === x0 });

  // ---- the PDF
  const printed = async (p) => S.publicationPrint(p, null);
  const boxes = (out) => [...Buffer.from(out.bytes).toString('latin1').matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)].map((b) => [Number(b[1]), Number(b[2])]);
  const d0 = await printed(set({})), d4 = await printed(set({ setup: { stock: 'a4' } }));
  ok('PP4 PDF: 612 x 792 with nothing picked; A4 on every page, each saying its size to the window', boxes(d0).every(([w, h]) => w === 612 && h === 792) && boxes(d0).length === d0.pages.length && boxes(d4).length === d4.pages.length && boxes(d4).every(([w, h]) => near(w, A4.w) && near(h, A4.h)) && d0.pages.every((p) => !p.box) && d4.pages.every((p) => p.box && near(p.box.w, A4.w) && near(p.box.h, A4.h)), { d0: boxes(d0)[0], d4: boxes(d4)[0], box: d4.pages[0]?.box });
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:08 am: "the PDF's plain face is Times New Roman, as the Word file's is"), the lines as they stood (Courier's widths):
  //> const courier = await Promise.all(['latin-400-normal', 'latin-ext-400-normal'].map(async (s) => S.readWoff(new Uint8Array(fs.readFileSync(path.join(DESKTOP, 'node_modules/@fontsource/courier-prime/files', `courier-prime-${s}.woff`))))));
  //> const runs = d4.pages.flatMap((p, i) => p.runs.map((r) => ({ ...r, page: i, width: S.measureText(courier, r.text, r.size ?? 12) })));
  const tinos = await Promise.all(['latin-400-normal', 'latin-ext-400-normal'].map(async (s) => S.readWoff(new Uint8Array(fs.readFileSync(path.join(DESKTOP, 'node_modules/@fontsource/tinos/files', `tinos-${s}.woff`))), 'Tinos')));
  const runs = d4.pages.flatMap((p, i) => p.runs.map((r) => ({ ...r, page: i, width: S.measureText(tinos, r.text, r.size ?? 12) })));
  const words = runs.filter((r) => r.y > 72 && r.y < A4.h - 72), numbers = runs.filter((r) => r.y <= 72 && /^\d+$/.test(r.text.trim()));
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:08 am: "the PDF's plain face is Times New Roman, as the Word file's is"), the line as it stood (in Courier her words made more than forty runs; in Times they make 33):
  //> ok('PP5 PDF, A4: her words inside A4\'s margins, the first line under A4\'s top, the page number in A4\'s middle', words.length > 40 && words.every((r) => r.x >= 71.9 && r.x + r.width <= A4.w - 71.9) && near(Math.max(...words.map((r) => r.y)), A4.h - 81, 0.1) && numbers.length === d4.pages.length && numbers.every((r) => near(r.x + r.width / 2, A4.w / 2, 0.1)), { right: Math.max(...words.map((r) => r.x + r.width)).toFixed(2), top: Math.max(...words.map((r) => r.y)), numbers: numbers.map((r) => (r.x + r.width / 2).toFixed(2)) });
  ok('PP5 PDF, A4: her words inside A4\'s margins, the first line under A4\'s top, the page number in A4\'s middle', words.length > 30 && words.every((r) => r.x >= 71.9 && r.x + r.width <= A4.w - 71.9) && near(Math.max(...words.map((r) => r.y)), A4.h - 81, 0.1) && numbers.length === d4.pages.length && numbers.every((r) => near(r.x + r.width / 2, A4.w / 2, 0.1)), { runs: words.length, left: Math.min(...words.map((r) => r.x)).toFixed(2), pages: d4.pages.length, right: Math.max(...words.map((r) => r.x + r.width)).toFixed(2), top: Math.max(...words.map((r) => r.y)), numbers: numbers.map((r) => (r.x + r.width / 2).toFixed(2)) });

  // ---- the count
  const run = S.formattedRun([{ id: ids[0], name: '', text: P, setup: { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } }, face: 'Times New Roman', points: 12, level: 0 }], { setup: { stock: 'a4' } }, 0);
  const body = S.pageBody(run[0].setup).body, wide = S.dressFor(run[0]).widthPx;
  ok('PP6 the count is laid on A4: its pages\' height and the measure\'s width are A4\'s', run[0].setup.stock === 'a4' && near(body, A4.h - 144, 0.1) && near(wide, (A4.w - 144) * S.PT_PX, 0.1), { stock: run[0].setup.stock, body, wide, px: S.PT_PX });

  // ---- her Map turned, on A4's narrower words
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
  const turned = { art: { jpeg, pw: 1300, ph: 800, part: 1, alt: 'Map' }, sheet: { w: 6.5, h: 4 }, above: [], below: [], head: [], rows: [], right: [] };
  const images = [], xml = S.figureXml(turned, 240, 11906 - 2880, images), cx = Number(/<wp:extent cx="(\d+)"/.exec(xml)?.[1]), cy = Number(/<wp:extent cx="\d+" cy="(\d+)"/.exec(xml)?.[1]);
  const mapPart = { ...listing.parts[1], src: '\u00030\u0004', md: '\u00030\u0004', txt: '', figures: [{ kind: 'map', id: 'm', above: [], below: [], head: [], rows: [], right: [], part: 1, alt: 'Map', words: { missing: '' }, sheet: { w: 6.5, h: 4 }, art: { jpeg, w: 1300, h: 800 } }] };
  const dm = await printed(S.formatted({ ...listing, parts: [mapPart] }, { setup: { stock: 'a4' } }));
  const pic = dm.pages.flatMap((p) => p.images ?? [])[0];
  ok('PP7 her Map turned fits A4\'s narrower words, in Word and in the PDF', cx > 0 && cx <= (11906 - 2880) * 635 + 1 && near(cy / cx, 4 / 6.5, 0.001) && !!pic && pic.x >= 71.9 && pic.x + pic.w <= A4.w - 71.9 && near(pic.h / pic.w, 4 / 6.5, 0.001), { word: [cx, cy, (11906 - 2880) * 635], pdf: pic && [pic.x, pic.w, pic.h] });

  // ---- the printer and the window's own sheet
  const shape = fs.readFileSync(path.join(SRC, 'reorg/exportShell.tsx'), 'utf8');
  ok('PP8 the printer is told A4 for A4 pages, and the window draws them in A4\'s shape', /size:A4/.test(S.sheets.printRules(A4)) && /size:letter/.test(S.sheets.printRules()) && /viewBox=\{`0 0 \$\{box\.w\} \$\{box\.h\}`\}/.test(shape), { a4: S.sheets.printRules(A4).slice(0, 60) });
  done();
} catch (e) {
  ok('the check ran to its end', false, String((e && e.stack) || e));
  done();
}
