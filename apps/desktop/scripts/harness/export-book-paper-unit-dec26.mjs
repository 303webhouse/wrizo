// A BOOK'S OWN PAPER (EXPORT, L123; Fable, Dec 26, 12:14 am: "Letter · A4 · 5 × 8 · 5.5 × 8.5 · 6 × 9 (inches), Word and PDF. On the three book sizes the
// pages face each other: the inside edge is the wide one, by the count of pages... .625 in up to 150, .75 up to 300, .875 up to 500, 1 above; outside .6,
// head .75, foot .75. Where she picks margins herself, hers stand and only the inside is widened... a page number or a header at a corner goes to the
// outside corner... The first page is a right-hand page; a chapter's first page wears no header").
//   BK1  PDF 6 x 9: every page 432 x 648 points, and says so to the window
//   BK2  the inside edge on an odd page is on the left, on an even page on the right: .625 in and .6 in, from the pages' own coordinates
//   BK3  her words between the head and the foot's .75 in; a number at a corner at the outside corner on both sides
//   BK4  a chapter's first page wears no running head, every other page does (each Section on a page of its own)
//   BK5  past 150 pages the inside edge is .75 in
//   BK6  margins she picked stand: wide is wide all round, the inside no narrower than the rule
//   BK7  Word 6 x 9: its paper, mirrored margins with the inside as its gutter, a chapter a section of its own with a first page without her running head, the number framed outside
//   BK8  Word, a long book: the gutter widens with the count it is given
//   BK9  Letter and A4 as before: no facing pages, no first page of its own, no frame
//   BK10 the printer is told the book's size
// Run: node scripts/harness/export-book-paper-unit-dec26.mjs  (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const done = () => { console.log(fails || count !== 10 ? `\nEXPORT-BOOK-PAPER-UNIT-DEC26 VERIFY: FAIL - ${fails} failed of ${count} (10 expected)` : `\nEXPORT-BOOK-PAPER-UNIT-DEC26 VERIFY: PASS (${count} checks)`); process.exit(fails || count !== 10 ? 1 : 0); };
const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));
const near = (a, b, by = 0.05) => Math.abs(a - b) <= by;
// 6 x 9 in points: inside .625 in (45), outside .6 in (43.2), head and foot .75 in (54)
const W = 432, H = 648, IN = 45, OUT = 43.2, EDGE = 54;

try {
  const res = await build({
    stdin: {
      contents: [
        "export * from './store/persistence';",
        "export { readPublication, publicationPrint } from './reorg/publishing';",
        "export { proseDocx } from './store/proseDocx';",
        "export { formatted } from './reorg/docFormat';",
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
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:08 am: "the PDF's plain face is Times New Roman, as the Word file's is"), the lines as they stood (Courier's widths):
  //> const courier = await Promise.all(['latin-400-normal', 'latin-ext-400-normal'].map(async (s) => S.readWoff(new Uint8Array(fs.readFileSync(path.join(DESKTOP, 'node_modules/@fontsource/courier-prime/files', `courier-prime-${s}.woff`))))));
  const tinos = await Promise.all(['latin-400-normal', 'latin-ext-400-normal'].map(async (s) => S.readWoff(new Uint8Array(fs.readFileSync(path.join(DESKTOP, 'node_modules/@fontsource/tinos/files', `tinos-${s}.woff`))), 'Tinos')));

  // ---- two Sections with a running head and a number at the head's corner
  const P = 'The record shows that the work gave a household, a fuel allowance, and a standing in the town that wages alone did not, which mattered more in a small harbour than in a city.';
  const make = (title, names, paragraphs, extra = {}) => {
    const doc = S.createBinder(title);
    const ids = names.map((name, i) => {
      const page = S.createBinderPage(doc.id, 'manuscript');
      const e = S.getJournalEntry(page.id);
      S.saveJournalEntry({ ...e, text: Array.from({ length: paragraphs }, (_, k) => `Day ${k + 1} began. ${P}`).join('\n\n'), orderIndex: i, pageSettings: { ...e.pageSettings, name, headers: { on: true, text: 'RUNHEAD' }, pageNumbers: { on: true, placement: 'top-right' }, ...extra } });
      return page.id;
    });
    return S.readPublication(ids[0]);
  };
  const pub = make('Keeping the Light', ['Introduction', 'Keepers'], 14);
  const book = (p, f = {}) => S.formatted(p, { fresh: true, setup: { stock: '6x9' }, ...f });
  const printed = async (p) => S.publicationPrint(p, null);
  const d = await printed(book(pub));
  const boxes = [...Buffer.from(d.bytes).toString('latin1').matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)].map((b) => [Number(b[1]), Number(b[2])]);
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:52 am: "the PDF takes her Page's own size and Word's heading sizes"): at her Page's 11 points five pages hold what six held:
  //> ok('BK1 PDF 6 x 9: every page 432 x 648, and says so to the window', d.pages.length >= 6 && boxes.length === d.pages.length && boxes.every(([w, h]) => w === W && h === H) && d.pages.every((p) => p.box && p.box.w === W && p.box.h === H), { n: d.pages.length, boxes: boxes.slice(0, 3) });
  ok('BK1 PDF 6 x 9: every page 432 x 648, and says so to the window', d.pages.length >= 5 && boxes.length === d.pages.length && boxes.every(([w, h]) => w === W && h === H) && d.pages.every((p) => p.box && p.box.w === W && p.box.h === H), { n: d.pages.length, boxes: boxes.slice(0, 3) });

  const isHead = (r) => r.text === 'RUNHEAD', isNum = (r) => /^\d+$/.test(r.text) && r.y > H - 60;   // (the number stands under the running head, both above the words)
  const body = (p) => p.runs.filter((r) => !isHead(r) && !isNum(r));
  const lefts = d.pages.map((p) => Math.min(...body(p).map((r) => r.x)));
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:08 am: "the PDF's plain face is Times New Roman, as the Word file's is"):
  //> const rights = d.pages.map((p) => Math.max(...body(p).map((r) => r.x + S.measureText(courier, r.text, r.size ?? 12))));
  const rights = d.pages.map((p) => Math.max(...body(p).map((r) => r.x + S.measureText(tinos, r.text, r.size ?? 12))));
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:52 am: "the PDF takes her Page's own size and Word's heading sizes"): at 11 points no line of this text comes within 15 points of the margin, so the measure is read from the word that did not fit:
  //> ok('BK2 the inside edge is on the left of an odd page and the right of an even one (.625 in; .6 in outside)',
  //>   lefts.every((x, i) => near(x, i % 2 ? OUT : IN, 0.2)) && rights.every((x, i) => x <= W - (i % 2 ? IN : OUT) + 0.2) && rights.some((x, i) => i % 2 === 0 && x > W - OUT - 15) && rights.some((x, i) => i % 2 === 1 && x > W - IN - 15), { lefts, rights });
  const lines11 = d.pages.map((p) => body(p).filter((r) => (r.size ?? 12) === 11).sort((a, b) => b.y - a.y));
  const turns = lines11.flatMap((ls) => ls.slice(1).map((r, k) => [ls[k], r]).filter(([, next]) => !next.text.startsWith('Day ')));   // (a line and the one it runs on into)
  ok('BK2 the inside edge is on the left of an odd page and the right of an even one (.625 in; .6 in outside)',
    lefts.every((x, i) => near(x, i % 2 ? OUT : IN, 0.2)) && rights.every((x, i) => x <= W - (i % 2 ? IN : OUT) + 0.2) && turns.length > 6 && turns.every(([a, b]) => S.measureText(tinos, `${a.text.trimEnd()} ${b.text.split(' ')[0]}`, 11) > W - IN - OUT - 0.2), { lefts, rights, turns: turns.length });

  const ys = d.pages.flatMap((p) => body(p).map((r) => r.y));
  const nums = d.pages.map((p) => p.runs.filter(isNum));
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:08 am: "the PDF's plain face is Times New Roman, as the Word file's is"):
  //> ok('BK3 her words between the head and the foot\'s .75 in; the number at the outside corner on both sides', ys.every((y) => y >= EDGE - 0.1 && y <= H - EDGE - 8) && nums.every((n, i) => n.length === 1 && n[0].text === String(i + 1) && (i % 2 ? near(n[0].x, OUT, 0.2) : near(n[0].x + S.measureText(courier, n[0].text, n[0].size ?? 12), W - OUT, 0.2))), { ys: [Math.min(...ys), Math.max(...ys)], nums: nums.map((n) => n.map((r) => [r.text, r.x])) });
  ok('BK3 her words between the head and the foot\'s .75 in; the number at the outside corner on both sides', ys.every((y) => y >= EDGE - 0.1 && y <= H - EDGE - 8) && nums.every((n, i) => n.length === 1 && n[0].text === String(i + 1) && (i % 2 ? near(n[0].x, OUT, 0.2) : near(n[0].x + S.measureText(tinos, n[0].text, n[0].size ?? 12), W - OUT, 0.2))), { ys: [Math.min(...ys), Math.max(...ys)], nums: nums.map((n) => n.map((r) => [r.text, r.x])) });

  const keepers = d.pages.findIndex((p) => p.runs.some((r) => r.text.trim() === 'Keepers'));
  const headless = d.pages.map((p, i) => (p.runs.some(isHead) ? -1 : i)).filter((i) => i >= 0);
  ok('BK4 a chapter\'s first page wears no running head, every other page does', keepers > 1 && JSON.stringify(headless) === JSON.stringify([0, keepers]), { keepers, headless });

  const long = make('A Long One', ['One'], 1100);
  const dl = await printed(book(long));
  ok('BK5 past 150 pages the inside edge is .75 in', dl.pages.length > 150 && dl.pages.length <= 300 && near(Math.min(...body(dl.pages[0]).map((r) => r.x)), 54, 0.2) && near(Math.min(...body(dl.pages[2]).map((r) => r.x)), 54, 0.2) && near(Math.min(...body(dl.pages[1]).map((r) => r.x)), OUT, 0.2), { n: dl.pages.length, x: [0, 1, 2].map((i) => Math.min(...body(dl.pages[i]).map((r) => r.x))) });

  const dw = await printed(book(pub, { setup: { stock: '6x9', margins: 'wide' } }));
  const wide = 2197 / 20;
  ok('BK6 margins she picked stand: wide all round, odd and even', dw.pages.length > d.pages.length && near(Math.min(...body(dw.pages[0]).map((r) => r.x)), wide, 0.2) && near(Math.min(...body(dw.pages[1]).map((r) => r.x)), wide, 0.2) && Math.max(...body(dw.pages[0]).map((r) => r.y)) <= H - wide, { n: [d.pages.length, dw.pages.length], x: [0, 1].map((i) => Math.min(...body(dw.pages[i]).map((r) => r.x))), y: Math.max(...body(dw.pages[0]).map((r) => r.y)), top: body(dw.pages[0]).filter((r) => r.y > H - wide) });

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
  const word = (p, pages = 0) => S.proseDocx(p.title, p.parts, null, null, null, [], undefined, null, null, pages);
  const sects = (x) => x.match(/<w:sectPr>.*?<\/w:sectPr>/g) ?? [];
  const bytes = word(book(pub)), x = partOf(bytes, 'word/document.xml'), rels = partOf(bytes, 'word/_rels/document.xml.rels'), settings = partOf(bytes, 'word/settings.xml'), types = partOf(bytes, '[Content_Types].xml');
  const target = (rid) => new RegExp(`Id="${rid}"[^>]*Target="([^"]+)"`).exec(rels)?.[1];
  const firsts = sects(x).map((s) => { const h = /<w:headerReference w:type="first" r:id="(rId\d+)"\/>/.exec(s)?.[1], d0 = /<w:headerReference w:type="default" r:id="(rId\d+)"\/>/.exec(s)?.[1]; return { first: h && partOf(bytes, `word/${target(h)}`), dflt: d0 && partOf(bytes, `word/${target(d0)}`), title: s.includes('<w:titlePg/>'), size: /<w:pgSz [^>]*\/>/.exec(s)?.[0], mar: /<w:pgMar [^>]*\/>/.exec(s)?.[0] }; });
  ok('BK7 Word 6 x 9: its paper, mirrored margins with the inside as its gutter, each chapter a section whose first page is without her running head, the number framed outside',
    !!settings && settings.includes('<w:mirrorMargins/>') && types.includes('/word/settings.xml') && rels.includes('settings.xml') && firsts.length === 2
      && firsts.every((f) => f.size === '<w:pgSz w:w="8640" w:h="12960"/>' && f.mar.includes('w:top="1080"') && f.mar.includes('w:bottom="1080"') && f.mar.includes('w:left="864"') && f.mar.includes('w:right="864"') && f.mar.includes('w:gutter="36"') && f.title
        && !!f.first && !f.first.includes('RUNHEAD') && f.first.includes('w:xAlign="outside"') && !!f.dflt && f.dflt.includes('RUNHEAD') && f.dflt.includes('<w:framePr w:wrap="around" w:vAnchor="text" w:hAnchor="margin" w:xAlign="outside" w:y="1"/>')),
    { settings, firsts: firsts.map((f) => ({ ...f, first: f.first?.slice(-300), dflt: f.dflt?.slice(-300) })) });

  const x2 = partOf(word(book(long), 200), 'word/document.xml');
  ok('BK8 Word, 200 pages: the gutter is .15 in (.75 in inside)', sects(x2).length >= 1 && sects(x2).every((s) => s.includes('w:gutter="216"') && s.includes('w:left="864"')), sects(x2).map((s) => /<w:pgMar [^>]*\/>/.exec(s)?.[0]));

  const plain = ['letter', 'a4'].map((stock) => { const b = word(book(pub, { setup: { stock } })); return { x: partOf(b, 'word/document.xml'), s: partOf(b, 'word/settings.xml') }; });
  ok('BK9 Letter and A4 as before: no facing pages, no first page of its own, no frame', plain.every((p) => !p.x.includes('<w:titlePg/>') && !p.x.includes('framePr') && (p.s === null || !p.s.includes('mirrorMargins')) && sects(p.x).every((s) => s.includes('w:gutter="0"'))), plain.map((p) => ({ s: p.s, sects: sects(p.x).length })));

  ok('BK10 the printer is told the book\'s size', /size:6in 9in/.test(S.sheets.printRules({ w: W, h: H })) && /width:6in; height:8\.99in/.test(S.sheets.printRules({ w: W, h: H })) && /size:letter/.test(S.sheets.printRules()) && /size:A4/.test(S.sheets.printRules({ w: 595.28, h: 841.89 })), S.sheets.printRules({ w: W, h: H }).slice(0, 200));
} catch (e) { console.log(`THREW ${String((e && e.stack) || e).slice(0, 1600)}`); fails += 1; }
done();
