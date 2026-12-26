// HER COVER IN THE PDF (EXPORT, L123; Fable, Dec 26: "the picture alone on the first sheet, to its edges, no page number on it and none counted").
//   CP1  no cover: her pages as they were, numbered from 1 (the premise)
//   CP2  a cover: a first sheet of the picture alone, whole, centred and as large as the sheet lets it be; its own image in the file
//   CP3  every page after it is the file without a cover, to the number at its foot and the Contents' own
//   CP4  A4 takes it on A4's sheet, and a picture of the sheet's own shape reaches all four edges
// Run: node scripts/harness/export-cover-pdf-unit-dec26.mjs  (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const done = () => { console.log(fails || count !== 4 ? `\nEXPORT-COVER-PDF-UNIT-DEC26 VERIFY: FAIL - ${fails} failed of ${count} (4 expected)` : `\nEXPORT-COVER-PDF-UNIT-DEC26 VERIFY: PASS (${count} checks)`); process.exit(fails || count !== 4 ? 1 : 0); };
const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));
const near = (a, b, by = 0.05) => Math.abs(a - b) <= by;

try {
  const res = await build({
    stdin: { contents: ["export * from './store/persistence';", "export { readPublication, publicationPrint } from './reorg/publishing';", "export { formatted } from './reorg/docFormat';"].join('\n'), resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' }, jsx: 'automatic',
    plugins: [{ name: 'files', setup(b) {
      b.onResolve({ filter: /\?worker/ }, (a) => ({ path: a.path, namespace: 'worker' })); b.onLoad({ filter: /.*/, namespace: 'worker' }, () => ({ contents: 'module.exports = class {};', loader: 'js' }));
      b.onResolve({ filter: /\?url$/ }, (a) => ({ path: a.path, namespace: 'url' })); b.onLoad({ filter: /.*/, namespace: 'url' }, (a) => ({ contents: `module.exports = ${JSON.stringify(fontFile(a.path))};`, loader: 'js' }));
      b.onResolve({ filter: /^@fontsource.*\.css$/ }, (a) => ({ path: a.path, namespace: 'css' })); b.onLoad({ filter: /.*/, namespace: 'css' }, () => ({ contents: '', loader: 'js' }));
    } }],
  });
  const map = new Map();
  globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
  const el = () => ({ style: {}, setAttribute() {}, appendChild() {}, remove() {}, getBoundingClientRect: () => ({ height: 115, width: 0 }) });
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, setTimeout, clearTimeout, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, createElement: el, body: { appendChild() {} }, documentElement: { getAttribute: () => null } };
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
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 0xff, 0xd9]);
  const print = (cover, f) => S.publicationPrint(f ? S.formatted(listing, f) : listing, null, null, null, cover);
  const d0 = await print(null), d1 = await print({ jpeg, pw: 1600, ph: 2560 });
  const numbers = (out) => out.pages.map((p) => p.runs.filter((r) => r.y <= 72 && /^\d+$/.test(r.text.trim())).map((r) => r.text.trim()).join());
  ok('CP1 no cover: pages of 612 x 792, numbered from 1', d0.pages.length >= 2 && d0.pages.every((p) => !p.cover && !p.box) && numbers(d0)[0] === '1' && numbers(d0)[1] === '2', numbers(d0));

  const front = d1.pages[0], pic = front.images?.[0], raw = Buffer.from(d1.bytes).toString('latin1');
  const boxes = [...raw.matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)].length;
  ok('CP2 a cover: a first sheet of the picture alone, whole, centred, as large as the sheet lets it be; its image in the file', d1.pages.length === d0.pages.length + 1 && front.cover === true && front.runs.length === 0 && front.rules.length === 0 && front.images.length === 1
    && near(pic.h, 792) && near(pic.w, 495) && near(pic.x, 58.5) && near(pic.y, 0) && boxes === d1.pages.length && raw.includes('/Width 1600 /Height 2560') && raw.includes('/DCTDecode'), { n: [d0.pages.length, d1.pages.length], front, boxes });

  ok('CP3 every page after it is the file without a cover, to the numbers at their feet and the Contents\'', JSON.stringify(d1.pages.slice(1)) === JSON.stringify(d0.pages), { first: numbers(d1), without: numbers(d0) });

  const a4 = await print({ jpeg, pw: 1600, ph: 2560 }, { setup: { stock: 'a4' } }), own = await print({ jpeg, pw: 1700, ph: 2200 });
  const pa = a4.pages[0], ia = pa.images[0], io = own.pages[0].images[0];
  ok('CP4 A4 takes it on A4\'s sheet; a picture of the sheet\'s own shape reaches all four edges', !!pa.box && near(pa.box.w, 595.28) && near(ia.h, 841.89) && near(ia.w, 841.89 * 0.625) && near(ia.x, (595.28 - 841.89 * 0.625) / 2)
    && near(io.x, 0) && near(io.y, 0) && near(io.w, 612) && near(io.h, 792), { box: pa.box, ia, io });
} catch (e) { console.log(`THREW ${String((e && e.stack) || e).slice(0, 1600)}`); fails += 1; }
done();
