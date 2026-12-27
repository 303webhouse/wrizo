// A BOOK'S COPYRIGHT STANDS AT THE FOOT OF ITS PAGE IN THE PDF (EXPORT; TRUST's BK4 red on L125, Dec 26: since her Page's size became the file's, a line may not stand at the very foot, so the copyright, placed
// there, was thrown to the top of the next sheet and left a blank one behind it). In the app: book-pages-dec26.mjs BK4; here, the PDF writer alone, its two-paragraph case too.
//   CF1  a copyright of one line is alone on its sheet, within a line of the bottom margin
//   CF2  a copyright of two paragraphs stands there whole, its last line within a line of the bottom margin
//   CF3  no sheet of any file is without a word
//   CF4  three short lines, a blank one between the second and the third (Fable, Dec 26, 11:55 am: the usual copyright page): all on one sheet, the last within a line of the bottom margin
// Run: node scripts/harness/export-copyright-foot-unit-dec26.mjs  (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const done = () => { const all = count === 4; console.log(fails || !all ? `\nEXPORT-COPYRIGHT-FOOT-UNIT-DEC26 VERIFY: FAIL - ${fails}/${count} failed` : `\nEXPORT-COPYRIGHT-FOOT-UNIT-DEC26 VERIFY: PASS (${count} checks)`); process.exit(fails || !all ? 1 : 0); };

const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));
try {
  const res = await build({
    stdin: {
      contents: ["export * from './store/persistence';", "export { readPublication, publicationPrint } from './reorg/publishing';"].join('\n'),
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
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, createElement: el, body: { appendChild() {} }, documentElement: { getAttribute: () => null } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
  globalThis.DOMParser = class { parseFromString(x) { return { body: { src: x.replace(/^<!DOCTYPE html><body>/, ''), querySelectorAll: () => [] } }; } };
  globalThis.XMLSerializer = class { serializeToString(b) { return `<body>${b.src}</body>`; } };
  globalThis.fetch = async (file) => ({ ok: true, arrayBuffer: async () => { const b = fs.readFileSync(file); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } });
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  const S = m.exports;

  // a story's book: its Dedication, its Copyright, a chapter; her Page at 11 and 1.6, as BK4's
  const made = async (copyright) => {
    const doc = S.createBinder('Salt');
    const ids = [['Dedication', 'For Maren.'], ['Copyright', copyright], ['Chapter 1', 'The tide came in under the door.']].map(([name, text], i) => {
      const page = S.createBinderPage(doc.id, 'manuscript');
      const e = S.getJournalEntry(page.id);
      S.saveJournalEntry({ ...e, text, orderIndex: i, pageSettings: { ...e.pageSettings, name, size: 11, lineSpacing: 1.6, menuType: 'story' } });
      return page.id;
    });
    const pdf = await S.publicationPrint(S.readPublication(ids[0]), null);
    return pdf.pages.map((p) => p.runs.filter((r) => String(r.text).trim()));
  };
  // (a PDF's y is from the foot; the bottom margin is one inch, 72)
  const at = (pages, text) => pages.map((p, pg) => p.filter((r) => String(r.text).includes(text)).map((r) => ({ pg, y: r.y, alone: p.every((q) => q.y <= r.y + 30) }))).flat();
  const atFoot = (y) => y >= 72 && y <= 84;

  const one = await made('Copyright 2026, N. Author');
  const c = at(one, 'Copyright 2026');
  ok('CF1 a copyright of one line is alone on its sheet, within a line of the bottom margin', c.length === 1 && atFoot(c[0].y) && c[0].alone, { c, sheets: one.map((p) => p.map((r) => [r.text.slice(0, 20), Math.round(r.y)])) });

  const two = await made('Copyright 2026, N. Author\n\nAll rights reserved.');
  const a = at(two, 'Copyright 2026'), b = at(two, 'All rights');
  ok('CF2 a copyright of two paragraphs stands there whole, its last line within a line of the bottom margin', a.length === 1 && b.length === 1 && a[0].pg === b[0].pg && atFoot(b[0].y) && a[0].y > b[0].y && a[0].y <= b[0].y + 40,
    { a, b, sheets: two.map((p) => p.map((r) => [r.text.slice(0, 20), Math.round(r.y)])) });

  const three = await made('Copyright 2026, N. Author\nFirst edition\n\nAll rights reserved.');
  const d = at(three, 'Copyright 2026'), e = at(three, 'First edition'), f = at(three, 'All rights');
  ok('CF4 three short lines with a blank one between: all on one sheet, in order, the last within a line of the bottom margin',
    d.length === 1 && e.length === 1 && f.length === 1 && d[0].pg === e[0].pg && e[0].pg === f[0].pg && atFoot(f[0].y) && d[0].y > e[0].y && e[0].y > f[0].y && d[0].y <= f[0].y + 60,
    { d, e, f, sheets: three.map((p) => p.map((r) => [r.text.slice(0, 20), Math.round(r.y)])) });

  ok('CF3 no sheet of any file is without a word', [one, two, three].every((file) => file.every((p) => p.length > 0)), { one: one.map((p) => p.length), two: two.map((p) => p.length), three: three.map((p) => p.length) });
} catch (e) {
  ok('the writer ran', false, String(e?.stack ?? e).slice(0, 700));
}
done();
