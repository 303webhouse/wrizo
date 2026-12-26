// A PRINTED BOOK'S RUNNING HEADS (EXPORT, L124; Fable, Dec 26: "with one of the three book sizes and Headers on, two fields in place of one: Left Pages and
// Right Pages, standing at her Author's name and the document's name till she types over them. A chapter's first page has none").
//   RH1  PDF 6 x 9: a left-hand page wears her Author, a right-hand one the document's name; the Page's own header text goes to neither
//   RH2  the first page and a chapter's first page wear none
//   RH3  what she types stands instead; a field she empties leaves its side bare, the other as it was
//   RH4  Letter as before: the Page's own header text, on every page
//   RH5  Word 6 x 9: left and right pages each have a head of their own (and the foot on both); a chapter's first page has neither line
//   RH6  Word Letter as before: nothing of the pairs
//   RH7  the pair takes the place of the Page's header text in the file's setup, so Sections that differ only there stay one; Headers off, no pair
//   RH8  only a book size takes a pair; a loose Page with no name of its own gives the right pages none
//   RH9  the count at the foot keeps the head's line when the Page's own header text is empty
// Run: node scripts/harness/export-running-heads-unit-dec26.mjs  (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const done = () => { console.log(fails || count !== 9 ? `\nEXPORT-RUNNING-HEADS-UNIT-DEC26 VERIFY: FAIL - ${fails} failed of ${count} (9 expected)` : `\nEXPORT-RUNNING-HEADS-UNIT-DEC26 VERIFY: PASS (${count} checks)`); process.exit(fails || count !== 9 ? 1 : 0); };
const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));
const H = 648, TOP = 54;   // 6 x 9 in points, the head's margin .75 in
const AUTHOR = 'Ada Lovell', TITLE = 'Keeping the Light';

try {
  const res = await build({
    stdin: {
      contents: [
        "export * from './store/persistence';",
        "export { readPublication, publicationPrint } from './reorg/publishing';",
        "export { proseDocx } from './store/proseDocx';",
        "export * as fmt from './reorg/docFormat';",
        "export { pageSetupOf, sameSetup } from './store/proseDoc';",
        "export { pageBody, standsAt } from './store/pageGeometry';",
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
  const S = m.exports, F = S.fmt;

  // ---- two chapters with a header text of their own and a number at the head's corner
  const P = 'The record shows that the work gave a household, a fuel allowance, and a standing in the town that wages alone did not, which mattered more in a small harbour than in a city.';
  const make = (title, names, paragraphs, extra = {}) => {
    const doc = S.createBinder(title);
    const ids = names.map((name, i) => {
      const page = S.createBinderPage(doc.id, 'manuscript');
      const e = S.getJournalEntry(page.id);
      S.saveJournalEntry({ ...e, text: Array.from({ length: paragraphs }, (_, k) => `Day ${k + 1} began. ${P}`).join('\n\n'), orderIndex: i, pageSettings: { ...e.pageSettings, name, headers: { on: true, text: `OWN ${name}` }, pageNumbers: { on: true, placement: 'top-right' }, ...extra } });
      return page.id;
    });
    return S.readPublication(ids[0]);
  };
  const pub = make(TITLE, ['Introduction', 'Keepers'], 14);
  // as the window hands them to the writers: her picks, then a book's pair laid over them
  const set = (p, f, author = AUTHOR) => F.formatted(p, F.withHeads ? F.withHeads(f, author, F.headName(p)) : f);
  const book = (extra = {}) => ({ fresh: true, setup: { stock: '6x9' }, ...extra });
  const head = (p) => p.runs.filter((r) => r.y > H - TOP && !/^\d+$/.test(r.text)).map((r) => r.text).join('').trim();
  const keepersAt = (d) => d.pages.findIndex((p) => p.runs.some((r) => r.text.trim() === 'Keepers'));

  const d = await S.publicationPrint(set(pub, book()), null);
  const heads = d.pages.map(head), k = keepersAt(d);
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:52 am: "the PDF takes her Page's own size and Word's heading sizes"): at her Page's 11 points five pages hold what six held:
  //> ok('RH1 PDF 6 x 9: her Author on the left-hand pages, the document\'s name on the right, the Page\'s own text on neither',
  //>   d.pages.length >= 6 && heads.every((h, i) => i === 0 || i === k || h === (i % 2 ? AUTHOR : TITLE)) && !heads.some((h) => h.includes('OWN')), { n: d.pages.length, k, heads });
  ok('RH1 PDF 6 x 9: her Author on the left-hand pages, the document\'s name on the right, the Page\'s own text on neither',
    d.pages.length >= 5 && heads.includes(AUTHOR) && heads.includes(TITLE) && heads.every((h, i) => i === 0 || i === k || h === (i % 2 ? AUTHOR : TITLE)) && !heads.some((h) => h.includes('OWN')), { n: d.pages.length, k, heads });
  ok('RH2 the first page and a chapter\'s first page wear none', k > 1 && heads[0] === '' && heads[k] === '', { k, heads });

  const typed = await S.publicationPrint(set(pub, book({ heads: { left: 'On the Sea', right: 'A. L.' } })), null);
  const emptied = await S.publicationPrint(set(pub, book({ heads: { left: '' } })), null);
  const tk = keepersAt(typed), ek = keepersAt(emptied);
  ok('RH3 what she types stands instead; an emptied side is bare and the other as it was',
    typed.pages.map(head).every((h, i) => i === 0 || i === tk || h === (i % 2 ? 'On the Sea' : 'A. L.')) && emptied.pages.map(head).every((h, i) => i === 0 || i === ek || h === (i % 2 ? '' : TITLE)), { typed: typed.pages.map(head), emptied: emptied.pages.map(head) });

  const plain = await S.publicationPrint(set(pub, { setup: { stock: 'letter' } }), null);
  const tall = plain.pages.map((p) => p.runs.filter((r) => r.y > 792 - 72 && !/^\d+$/.test(r.text)).map((r) => r.text).join('').trim());
  ok('RH4 Letter as before: the Page\'s own header text on every page', plain.pages.length >= 2 && tall.every((h) => h === 'OWN Introduction' || h === 'OWN Keepers') && !tall.some((h) => h.includes(AUTHOR)), tall);

  // ---- Word
  const partOf = (bytes, want) => {
    const b = Buffer.from(bytes);
    for (let at = 0; at + 30 < b.length && b.readUInt32LE(at) === 0x04034b50;) {
      const size = b.readUInt32LE(at + 18), name = b.readUInt16LE(at + 26), extra = b.readUInt16LE(at + 28), from = at + 30 + name + extra;
      if (b.subarray(at + 30, at + 30 + name).toString() === want) return b.subarray(from, from + size).toString('utf8');
      at = from + size;
    }
    return null;
  };
  const word = (p) => S.proseDocx(p.title, p.parts, null, null, null, [], undefined, null, null, 0);
  const sects = (x) => x.match(/<w:sectPr>.*?<\/w:sectPr>/g) ?? [];
  const inside = (bytes) => {
    const x = partOf(bytes, 'word/document.xml'), rels = partOf(bytes, 'word/_rels/document.xml.rels'), types = partOf(bytes, '[Content_Types].xml');
    const file = (s, kind, type) => { const rid = new RegExp(`<w:${kind}Reference w:type="${type}" r:id="(rId\\d+)"/>`).exec(s)?.[1]; const at = rid && new RegExp(`Id="${rid}"[^>]*Target="([^"]+)"`).exec(rels)?.[1]; return at ? { at, text: partOf(bytes, `word/${at}`), listed: types.includes(`/word/${at}"`) } : null; };
    return sects(x).map((s) => ({ odd: file(s, 'header', 'default'), even: file(s, 'header', 'even'), first: file(s, 'header', 'first'), foot: file(s, 'footer', 'default'), evenFoot: file(s, 'footer', 'even') }));
  };
  const words = (part) => (part ? [...part.text.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((w) => w[1]).join('') : null);
  const bytes = word(set(pub, book())), settings = partOf(bytes, 'word/settings.xml'), each = inside(bytes);
  ok('RH5 Word 6 x 9: left and right pages have heads of their own (the right the name, the left her Author), the foot on both, a chapter\'s first page neither line',
    !!settings && settings.includes('<w:mirrorMargins/><w:evenAndOddHeaders/>') && each.length === 2 && each.every((s) => words(s.odd)?.startsWith(TITLE) && words(s.even)?.startsWith(AUTHOR) && !words(s.first)?.includes(AUTHOR) && !words(s.first)?.includes(TITLE)
      && s.odd.listed && s.even.listed && s.odd.at !== s.even.at && (s.foot ? !!s.evenFoot && s.evenFoot.text === s.foot.text && s.evenFoot.listed && s.evenFoot.at !== s.foot.at : !s.evenFoot)),
    { settings, each: each.map((s) => ({ odd: words(s.odd), even: words(s.even), first: words(s.first), foot: s.foot?.at, evenFoot: s.evenFoot?.at })) });

  const lb = word(set(pub, { setup: { stock: 'letter' } })), ls = partOf(lb, 'word/settings.xml'), lx = partOf(lb, 'word/document.xml');
  ok('RH6 Word Letter as before', (ls === null || !ls.includes('evenAndOddHeaders')) && !lx.includes('w:type="even"') && lx.includes('headerReference'), { ls });

  const run = { left: AUTHOR, right: TITLE };
  const a = S.pageSetupOf({ headers: { on: true, text: 'one' }, running: run }), b = S.pageSetupOf({ headers: { on: true, text: 'two' }, running: run }), off = S.pageSetupOf({ headers: { on: false, text: 'one' }, running: run });
  ok('RH7 the pair takes the place of the header text, so Sections that differ only there stay one; Headers off, no pair', S.sameSetup(a, b) && a.running?.left === AUTHOR && a.headers.text === '' && off.running === undefined && off.headers.on === false, { a, b, off });

  const lonely = S.createBinder('Loose Ends');
  const only = S.createBinderPage(lonely.id, 'manuscript');
  S.saveJournalEntry({ ...S.getJournalEntry(only.id), text: 'A first line that is far too long to stand at the head of a page, and no name.' });
  const unnamed = { docId: null, title: null, name: 'A first line that is far too long to stand at the head of a page, and no name.', parts: [{ id: only.id, name: '' }] };
  ok('RH8 only a book size takes a pair; a loose Page with no name of its own gives the right pages none',
    !!F.withHeads && F.withHeads({ setup: { stock: '6x9' } }, AUTHOR, TITLE).setup.running?.right === TITLE && F.withHeads({ setup: { stock: 'a4' } }, AUTHOR, TITLE).setup.running === undefined && F.withHeads({}, AUTHOR, TITLE).setup === undefined && F.headName(unnamed) === '' && F.headName({ ...unnamed, docId: 'x', title: TITLE }) === TITLE && F.headName({ ...unnamed, title: 'Unnamed' }) === '' && F.headName({ ...unnamed, parts: [{ id: only.id, name: 'Named' }] }) === 'Named', { has: !!F.withHeads });

  const bare = S.pageSetupOf({ headers: { on: true, text: '' }, running: run }), texted = S.pageSetupOf({ headers: { on: true, text: 'x' } });
  ok('RH9 the count keeps the head\'s line when the Page\'s own header text is empty', S.pageBody(bare).top === S.pageBody(texted).top && S.standsAt(bare).head === true, { bare: S.pageBody(bare), texted: S.pageBody(texted), at: S.standsAt(bare) });
} catch (e) { console.log(`THREW ${String((e && e.stack) || e).slice(0, 1600)}`); fails += 1; }
done();
