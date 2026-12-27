// CHAPTER NAMES (EXPORT, L123; Fable, Dec 26, 12:14 am: "Under None · Left · Centered, two more: Size (−, the number, +; from her words' size to 36) and Capitals; and, only where each Section
// begins a new page, A Third Down. A name in capitals stays in her letters in the Contents and in the e-book's list.")
//   CN1  Word, nothing picked: each name as it was, the heading's own size, no capitals, nothing above it
//   CN2  Word, a size: every Section's name at it; her words, the Contents and the file's title as they were
//   CN3  Word, a size under her words' own: the names are never smaller than her words
//   CN4  Word, Capitals: every name drawn in capitals, her letters kept; the Contents in her letters
//   CN5  Word, A Third Down, each Section on a new page: every name a third down its page, and nothing else is moved
//   CN6  Word, A Third Down without new pages: only the file's first page opens so
//   CN7  PDF, a size and Capitals: the names drawn in capitals at it; the Contents in her letters
//   CN8  PDF, A Third Down: every name that begins a page stands two thirds of the sheet up
//   CN9  Web page: each name at the size and in capitals by its own style, her letters kept; the title its own
//   CN10 E-book: the same, and its list of contents in her letters
//   CN11 the count of pages takes the size and the third down with it
//   CN12 the rows stand only where a name is printed; a submission is as it was
//   CN13 the app's own Word file comes back with her names as she typed them
// Run: node scripts/harness/export-chapter-names-unit-dec26.mjs  (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const done = () => { console.log(fails || count !== 13 ? `\nEXPORT-CHAPTER-NAMES-UNIT-DEC26 VERIFY: FAIL - ${fails} failed of ${count} (13 expected)` : `\nEXPORT-CHAPTER-NAMES-UNIT-DEC26 VERIFY: PASS (${count} checks)`); process.exit(fails || count !== 13 ? 1 : 0); };
const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));
const near = (a, b, by = 1) => Math.abs(a - b) <= by;

try {
  const res = await build({
    stdin: {
      contents: [
        "export * from './store/persistence';",
        "export { readPublication, publicationPrint, publicationFile } from './reorg/publishing';",
        "export { epubBytes } from './reorg/publishEpub';",
        "export { proseDocx } from './store/proseDocx';",
        "export { formatted, formattedRun, hasNames } from './reorg/docFormat';",
        "export { manuscript } from './store/submission';",
        "export { readDocx } from './store/importFile/docx';",
        "export { planImport } from './store/importFile/plan';",
        "export { docRun, PT_PX } from './store/pageMeasure';",
        "export { framesOf } from './components/usePageBreaks';",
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
  // (a canvas that measures 10 px a letter, for the count's long names)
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
  const { parseXml } = await import('../mini-xml.mjs');

  const make = (title, sections) => {
    const doc = S.createBinder(title);
    const ids = sections.map(([name, text], i) => {
      const page = S.createBinderPage(doc.id, 'manuscript');
      const e = S.getJournalEntry(page.id);
      S.saveJournalEntry({ ...e, text, orderIndex: i, pageSettings: { ...e.pageSettings, name } });
      return page.id;
    });
    return { doc, ids, pub: () => S.readPublication(ids[0]) };
  };
  // her Table of Contents is a Section with a name of its own, printed as the others are; its rows list the three after it
  const NAMES = ['The Fog', 'The Lamp', 'Low Water'], TOC = 'Table of Contents', SHOWN = [TOC, ...NAMES];
  const words = (n) => `Words of part ${n}, long enough to stand as a paragraph of their own.`;
  const story = make('Keeper', [[TOC, ''], [NAMES[0], words(1)], [NAMES[1], words(2)], [NAMES[2], words(3)]]);

  const partsOf = (bytes) => {
    const b = Buffer.from(bytes), out = {};
    for (let at = 0; at + 30 < b.length && b.readUInt32LE(at) === 0x04034b50;) {
      const size = b.readUInt32LE(at + 18), name = b.readUInt16LE(at + 26), extra = b.readUInt16LE(at + 28), from = at + 30 + name + extra;
      out[b.toString('utf8', at + 30, at + 30 + name)] = b.toString('utf8', from, from + size);
      at = from + size;
    }
    return out;
  };
  const word = (pub) => {
    const bytes = S.proseDocx(pub.title, pub.parts, null), parts = partsOf(bytes), xml = parts['word/document.xml'];
    const paras = [...xml.matchAll(/(<w:p>.*?<\/w:p>|<w:p\/>)/gs)].map(([, p]) => ({
      text: p.replace(/<w:br\/>/g, '\n').replace(/<w:tab\/>/g, '\t').replace(/<[^>]+>/g, ''), heading: Number(/<w:pStyle w:val="Heading(\d)"/.exec(p)?.[1] ?? 0),
      sizes: [...new Set([...p.matchAll(/<w:sz w:val="(\d+)"/g)].map((x) => Number(x[1])))], caps: /<w:caps\/>/.test(p), before: Number(/<w:spacing [^>]*w:before="(\d+)"/.exec(p)?.[1] ?? 0), noAfter: /<w:spacing [^>]*w:after="0"/.test(p), page: /<w:pageBreakBefore\/>/.test(p), toc: /w:leader="dot"/.test(p),
    }));
    return { bytes, paras };
  };
  const named = (w) => w.paras.filter((p) => p.heading && SHOWN.includes(p.text));
  const rest = (w) => w.paras.filter((p) => !(p.heading && SHOWN.includes(p.text)));
  const rows = (w) => w.paras.filter((p) => p.toc);
  const said = (w) => rows(w).map((p) => p.text.split('\t')[0]);

  const w0 = word(story.pub());
  // SUPERSEDED (EXPORT, Dec 27; Fable, 3:45 am: above a Section's name one and a half times what is under it: 21 pt over a 14 pt name, the first one under the title too; her Sections begin pages here, and a name at the head of a page has nothing over it). The line as it stood:
  //> ok('CN1 Word, nothing picked: each name the heading\'s own, no size of hers, no capitals, nothing above it', named(w0).length === 4 && named(w0).every((p) => !p.caps && !p.sizes.length && !p.before) && JSON.stringify(said(w0)) === JSON.stringify(NAMES), w0.paras);
  ok('CN1 Word, nothing picked: each name the heading\'s own, no size of hers, no capitals, a head\'s room over it (21 pt), none over one that begins a page', named(w0).length === 4 && named(w0)[0].before === 420 && named(w0).every((p) => !p.caps && !p.sizes.length && p.before === (p.page ? 0 : 420)) && JSON.stringify(said(w0)) === JSON.stringify(NAMES), w0.paras);

  const w1 = word(S.formatted(story.pub(), { nameSize: 30 }));
  ok('CN2 Word, a size: every name at 30 points; her words, the Contents\' rows and the title as they were', named(w1).length === 4 && named(w1).every((p) => JSON.stringify(p.sizes) === '[60]') && JSON.stringify(rest(w1)) === JSON.stringify(rest(w0)), { named: named(w1), before: rest(w0).map((p) => p.sizes), after: rest(w1).map((p) => p.sizes) });

  const w2 = word(S.formatted(story.pub(), { points: 20, nameSize: 14 }));
  ok('CN3 Word, names picked under her words\' size: never smaller than her words', named(w2).length === 4 && named(w2).every((p) => JSON.stringify(p.sizes) === '[40]'), named(w2));

  const w3 = word(S.formatted(story.pub(), { caps: true }));
  ok('CN4 Word, Capitals: every name drawn in capitals with her letters kept; the Contents in her letters', named(w3).length === 4 && named(w3).every((p) => p.caps) && rest(w3).every((p) => !p.caps) && JSON.stringify(said(w3)) === JSON.stringify(NAMES), w3.paras);

  const third = (paper, points = 16) => Math.round(paper / 3) - 1440 - points * 16;
  const w4 = word(S.formatted(story.pub(), { third: true, fresh: true }));
  const w4a4 = word(S.formatted(story.pub(), { third: true, fresh: true, setup: { stock: 'a4' } }));
  // SUPERSEDED (EXPORT, Dec 27; Fable, 3:45 am: above a Section's name one and a half times what is under it; the first name, straight under the title, has it too). The line as it stood:
  //> ok('CN5 Word, A Third Down with each Section on a new page: every name a third down its page (Letter and A4), the paragraph before it leaving no room for Word to take out of that', named(w4).length === 4 && named(w4).filter((p) => p.text !== TOC).every((p) => p.before === third(15840)) && named(w4).find((p) => p.text === TOC)?.before === 0 && named(w4a4).filter((p) => p.text !== TOC).every((p) => p.before === third(16838)) && rest(w4).every((p) => !p.before || p.heading) && w4.paras.every((p, i) => !w4.paras[i + 1]?.before || p.noAfter), w4.paras.map((p) => [p.text.slice(0, 12), p.before, p.noAfter]));
  ok('CN5 Word, A Third Down with each Section on a new page: every name a third down its page (Letter and A4), the paragraph before it leaving no room for Word to take out of that', named(w4).length === 4 && named(w4).filter((p) => p.text !== TOC).every((p) => p.before === third(15840)) && named(w4).find((p) => p.text === TOC)?.before === 420 && named(w4a4).filter((p) => p.text !== TOC).every((p) => p.before === third(16838)) && rest(w4).every((p) => !p.before || p.heading) && w4.paras.every((p, i) => !w4.paras[i + 1]?.before || w4.paras[i + 1].before === 420 || p.noAfter), w4.paras.map((p) => [p.text.slice(0, 12), p.before, p.noAfter]));
  const w5 = word(S.formatted(story.pub(), { third: true, fresh: false }));
  // SUPERSEDED (EXPORT, Dec 27; Fable, 3:45 am: above a Section's name one and a half times what is under it: the other names have their own room now). The line as it stood:
  //> ok('CN6 Word, A Third Down with no new pages: only the file\'s first page opens so', w5.paras.filter((p) => p.before).length === 1 && w5.paras.findIndex((p) => p.before) === 0, w5.paras.map((p) => [p.text.slice(0, 12), p.before]));
  ok('CN6 Word, A Third Down with no new pages: only the file\'s first page opens so', w5.paras.filter((p) => p.before > 420).length === 1 && w5.paras.findIndex((p) => p.before > 420) === 0 && w5.paras.every((p, i) => i === 0 || !p.before || p.before === 420), w5.paras.map((p) => [p.text.slice(0, 12), p.before]));

  // ---- PDF
  const runsOf = (d) => d.pages.flatMap((p, i) => p.runs.map((r) => ({ ...r, page: i })));
  const p1 = runsOf(await S.publicationPrint(S.formatted(story.pub(), { nameSize: 30, caps: true }), null));
  const shout = NAMES.map((n) => p1.find((r) => r.text === n.toUpperCase()));
  ok('CN7 PDF, a size and Capitals: the names drawn in capitals at 30 points; the Contents in her letters', shout.every((r) => !!r && r.size === 30) && NAMES.every((n) => p1.some((r) => r.text.startsWith(n + ' ..'))), { shout, texts: p1.map((r) => [r.text.slice(0, 20), r.size]) });

  const p2 = runsOf(await S.publicationPrint(S.formatted(story.pub(), { third: true, fresh: true }), null));
  const heads = NAMES.map((n) => p2.find((r) => r.text === n && r.fonts[0] === 2));
  const others = p2.filter((r) => /^Words of part/.test(r.text));
  ok('CN8 PDF, A Third Down: each name that begins a page stands two thirds of the sheet up, its words under it', heads.every((r) => !!r && near(r.y, 528, 1)) && others.every((r) => r.y < 528), { heads, others: others.map((r) => r.y) });

  // ---- the Web Page and the E-Book
  const html = S.publicationFile(S.formatted(story.pub(), { nameSize: 30, caps: true }), 'html', null).content.replace(/^[\s\S]*<body>/, '');
  const hs = html.match(/<h[1-6][^>]*>[^<]*<\/h[1-6]>/g) ?? [];
  const names = hs.filter((h) => NAMES.some((n) => h.includes(`>${n}<`))), title = hs.find((h) => h.includes('>Keeper<')) ?? '';
  ok('CN9 Web page: each name at 30 points and in capitals by its own style, her letters kept; the title its own', names.length === 3 && names.every((h) => /font-size:30pt/.test(h) && /text-transform:uppercase/.test(h)) && !!title && !/text-transform|font-size/.test(title), hs);

  const book = partsOf(await S.epubBytes(S.formatted(story.pub(), { nameSize: 30, caps: true }), null, null, null, 'Keeper'));
  const chapters = Object.entries(book).filter(([n]) => /\.xhtml$/.test(n) && !/nav/.test(n)).map(([, v]) => v).join('');
  const nav = book['OEBPS/nav.xhtml'] ?? Object.entries(book).find(([n]) => /nav\.xhtml$/.test(n))?.[1] ?? '';
  ok('CN10 E-book: each name so, and its list of contents in her letters', NAMES.every((n) => new RegExp(`font-size:30pt;text-transform:uppercase">${n}<`).test(chapters)) && NAMES.every((n) => nav.includes(`>${n}</a>`)) && !/uppercase/.test(nav), { nav: nav.slice(0, 600), heads: chapters.match(/<h\d[^>]*>[^<]*/g) });

  // ---- the count of pages in the window, the rows' own rule, a submission, the file coming back
  const run = S.docRun(story.ids[1]), asRead = story.ids.map((id) => run.parts.find((p) => p.id === id));
  const framesFor = (f) => { const list = S.formattedRun(asRead, f, 0); return S.framesOf(run.title, list, list.map((p) => p.text)); };
  const plain = framesFor({ fresh: true }), big = framesFor({ fresh: true, nameSize: 36 }), dropped = framesFor({ fresh: true, third: true });
  // SUPERSEDED (EXPORT, Dec 27; Fable, 3:45 am: above a Section's name one and a half times what is under it: the count lays that room too, so its plain lead is the head's now; a third down lands where it did). The line as it stood:
  //> ok('CN11 the count takes a larger name and the third down with it', plain.length === 4 && near(dropped[0].lead - plain[0].lead, (792 / 3 - 72) * S.PT_PX, 0.5) && plain.slice(1).every((f, i) => big[i + 1].lead > f.lead && near(dropped[i + 1].lead - f.lead, (792 / 3 - 72) * S.PT_PX, 0.5)), { plain: plain.map((f) => f.lead), big: big.map((f) => f.lead), dropped: dropped.map((f) => f.lead) });
  // (where a third down puts a name: the sheet's third, over the pitch the name had there: 14 pt at her 1.6 spacing and the paragraph's 12, the title's 16 pt line with them on the first page)
  const down = (792 / 3 - 72) * S.PT_PX, name14 = (14 * 1.15 * 1.6 + 12) * S.PT_PX, title16 = (16 * 1.15 * 1.6 + 12) * S.PT_PX;
  ok('CN11 the count takes a larger name and the third down with it', plain.length === 4 && near(dropped[0].lead, title16 + name14 + down, 0.5) && dropped.slice(1).every((f) => near(f.lead, name14 + down, 0.5)) && plain.slice(1).every((f, i) => big[i + 1].lead > f.lead && near(f.lead, 14 * (1.15 + 0.5) * S.PT_PX, 0.5)), { plain: plain.map((f) => f.lead), big: big.map((f) => f.lead), dropped: dropped.map((f) => f.lead) });

  const none = make('Plain', [['', 'No name stands over these words.']]);
  const sub = S.manuscript(S.formatted(story.pub(), { nameSize: 30, caps: true, third: true }).parts, null, { face: 'courier', author: 'A. Keeper', contact: [], words: 'About 40 words', title: 'Keeper', book: false });
  const sub0 = S.manuscript(story.pub().parts, null, { face: 'courier', author: 'A. Keeper', contact: [], words: 'About 40 words', title: 'Keeper', book: false });
  ok('CN12 the rows stand only where a name is printed; a submission is as it was', S.hasNames(story.pub(), null) === true && S.hasNames(none.pub(), null) === false && JSON.stringify(sub.doc.blocks) === JSON.stringify(sub0.doc.blocks), { a: S.hasNames(story.pub(), null), b: S.hasNames(none.pub(), null), sub: sub.doc.blocks.slice(0, 4) });

  const got = S.planImport(await S.readDocx(new Uint8Array(word(S.formatted(story.pub(), { nameSize: 30, caps: true, third: true, fresh: true })).bytes), { parse: parseXml }), 'x.docx').sections.map((s) => s.name);
  ok('CN13 the app\'s own Word file comes back with her names as she typed them', NAMES.every((n) => got.includes(n)) && !got.some((n) => NAMES.includes(n) === false && NAMES.map((x) => x.toUpperCase()).includes(n)), got);
} catch (e) { console.log(`THREW ${String((e && e.stack) || e).slice(0, 1600)}`); fails += 1; }
done();
