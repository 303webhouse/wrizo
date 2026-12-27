// THE TITLE ONCE (EXPORT, L130; Fable, Dec 27, 4:21 am: "Novel: the title stands twice on sheet 1 (the Page's name, and under it the title sheet's own). Where the first thing in the file is a Title Page or
// Front Matter with words in it, the Page's name is not printed above.")
//   TO1  Web Page, Markdown and Plain Text: her Front Matter's words first, the Page's name not printed above them
//   TO2  Word: the same
//   TO3  PDF: the first sheet has her title and not the Page's name
//   TO4  the count under her Page takes no line for a name the file does not print
//   TO5  a Front Matter with nothing in it: the Page's name is printed, as before
//   TO6  a Title Page with words, and an ordinary first Section, as before: not printed, printed
// Run: node scripts/harness/export-title-once-unit-dec27.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const EXPECTED = 6;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const done = () => { console.log(fails || count !== EXPECTED ? `\nEXPORT-TITLE-ONCE-UNIT-DEC27 VERIFY: FAIL - ${fails} failed of ${count} (${EXPECTED} expected)` : `\nEXPORT-TITLE-ONCE-UNIT-DEC27 VERIFY: PASS (${count} checks)`); process.exit(fails || count !== EXPECTED ? 1 : 0); };
const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));

try {
  const res = await build({
    stdin: {
      contents: [
        "export * from './store/persistence';",
        "export { readPublication, publicationPrint, publicationFile } from './reorg/publishing';",
        "export { proseDocx } from './store/proseDocx';",
        "export { framesOf } from './components/usePageBreaks';",
        "export { docRun } from './store/pageMeasure';",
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
  globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
  const el = () => ({ style: {}, setAttribute() {}, appendChild() {}, remove() {}, getBoundingClientRect: () => ({ height: 115, width: 0 }), getContext: () => ({ font: '', measureText: (t) => ({ width: [...t].length * 10 }) }) });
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

  const make = (title, sections) => {
    const doc = S.createBinder(title);
    const ids = sections.map(([name, text, extra], i) => {
      const page = S.createBinderPage(doc.id, 'manuscript');
      const e = S.getJournalEntry(page.id);
      S.saveJournalEntry({ ...e, text, orderIndex: i, pageSettings: { ...e.pageSettings, name, ...(extra ?? {}) } });
      return page.id;
    });
    return { doc, ids, pub: () => S.readPublication(ids[0]) };
  };
  // (the Page's name and the title she wrote are two different words, so that each can be told apart)
  const PAGE = 'Keeper of the Salt', HERS = 'The Salt Road', CHAPTER = 'The tide came in early that week.';
  const front = make(PAGE, [['Front Matter', `${HERS}\n\nby Ada Marsh`], ['Chapter 1', CHAPTER]]);
  const bareFront = make(PAGE, [['Front Matter', ''], ['Chapter 1', CHAPTER]]);
  const sheet = make(PAGE, [['Title Page', `${HERS}\n\nby Ada Marsh`, { template: 'title' }], ['Chapter 1', CHAPTER]]);
  const plain = make(PAGE, [['Chapter 1', CHAPTER], ['Chapter 2', 'And out again.']]);

  const textOf = (p) => p.replace(/<w:tab\/>/g, '\t').replace(/<[^>]+>/g, '');
  // a Word file's words, a paragraph each (the hidden title a covered file carries to come back with is not one of its words)
  const word = (pub) => {
    const b = Buffer.from(S.proseDocx(pub.title, pub.parts, null)), zip = {};
    for (let at = 0; at + 30 < b.length && b.readUInt32LE(at) === 0x04034b50;) {
      const size = b.readUInt32LE(at + 18), name = b.readUInt16LE(at + 26), extra = b.readUInt16LE(at + 28), from = at + 30 + name + extra;
      zip[b.toString('utf8', at + 30, at + 30 + name)] = b.toString('utf8', from, from + size);
      at = from + size;
    }
    return [...zip['word/document.xml'].matchAll(/(<w:p>.*?<\/w:p>)/gs)].map(([, p]) => textOf(p.replace(/<w:r><w:rPr><w:vanish\/>[\s\S]*?<\/w:r>/g, ''))).filter((t) => t.trim());
  };
  const files = (made) => Object.fromEntries(['html', 'md', 'txt'].map((f) => [f, S.publicationFile(made.pub(), f, null).content.replace(/^[\s\S]*<body>/, '')]));
  const first = async (made) => (await S.publicationPrint(made.pub(), null)).pages[0].runs.map((r) => r.text).join('');

  const f1 = files(front);
  ok('TO1 Web Page, Markdown and Plain Text: her Front Matter first, the Page\'s name not printed above it', Object.values(f1).every((t) => !t.includes(PAGE) && t.includes(HERS)), f1);
  const w1 = word(front.pub());
  ok('TO2 Word: the same', !w1.some((t) => t.includes(PAGE)) && w1.some((t) => t === HERS), w1.slice(0, 6));
  const p1 = await first(front);
  ok('TO3 PDF: the first sheet has her title and not the Page\'s name', p1.includes(HERS) && !p1.includes(PAGE), p1.slice(0, 300));
  const lead = (made) => { const run = S.docRun(made.ids[0]); return S.framesOf(run.title, run.parts, run.parts.map((p) => p.text))[0].lead; };
  // (two files alike but for the words in the Front Matter: the first prints no name over them, the second does)
  const l1 = lead(front), l2 = lead(bareFront), l3 = lead(sheet);
  ok('TO4 the count under her Page takes no line for a name the file does not print', Math.abs(l1 - l3) < 30 && l2 - l1 > 30, { front: l1, empty: l2, titlePage: l3 });
  const w2 = word(bareFront.pub()), f2 = files(bareFront);
  ok('TO5 a Front Matter with nothing in it: the Page\'s name is printed, as before', w2[0] === PAGE && f2.txt.includes(PAGE) && f2.html.includes(`>${PAGE}<`), { w2: w2.slice(0, 3), txt: f2.txt.slice(0, 200) });
  const w3 = word(sheet.pub()), w4 = word(plain.pub());
  ok('TO6 a Title Page with words, and an ordinary first Section, as before: not printed, printed', !w3.some((t) => t === PAGE) && w4[0] === PAGE, { w3: w3.slice(0, 4), w4: w4.slice(0, 3) });
} catch (e) {
  fails += 1; console.log(`FAIL  the unit ran  [${String(e && e.stack || e).slice(0, 900)}]`);
}
done();
