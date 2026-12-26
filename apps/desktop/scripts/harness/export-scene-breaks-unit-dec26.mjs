// SCENE BREAKS (EXPORT, L123; Fable, Dec 26, 12:14 am: "A row that stands only where her document has one (BREAK in store/submission.ts is the one reader): As Written · * * * · # · Space,
// centred whatever she wrote, in all four ways. "Space" is one empty line's room, and where that room falls at the foot or the head of a page the break is drawn as * * * there, or no reader
// would see it. With paragraphs set to Indent, the first paragraph after a break stands flush, as after a chapter's name").
//   SB1  Word, nothing picked: each of her break lines is a centred paragraph of its own, her characters, never a list
//   SB2  Word, * * * or #: every break reads so
//   SB3  Word, Space: each break an empty paragraph marked as one and kept with its neighbours; no mark in the words
//   SB4  Word, Indented: the first paragraph after a name and after a break stands flush, the next is set in; a tab she typed stays
//   SB5  Word, Space Between: nothing set in
//   SB6  PDF, nothing picked: the marks centred on the sheet
//   SB7  PDF, Space: mid-page the room alone, at a page's head or foot * * * drawn there; both happen
//   SB8  Web page: as typed, * * *, # or the room alone, centred and never set in
//   SB9  Web page, Indented: flush after a break, set in after that
//   SB10 E-book: the same as the web page
//   SB11 a poem keeps its dividers as she set them
//   SB12 a submission still prints # whatever the window's pick
//   SB13 the app's own Word file comes back with its breaks
//   SB14 the row stands only where her document has a break (never for a poem's alone)
// Run: node scripts/harness/export-scene-breaks-unit-dec26.mjs  (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const done = () => { console.log(fails || count !== 14 ? `\nEXPORT-SCENE-BREAKS-UNIT-DEC26 VERIFY: FAIL - ${fails} failed of ${count} (14 expected)` : `\nEXPORT-SCENE-BREAKS-UNIT-DEC26 VERIFY: PASS (${count} checks)`); process.exit(fails || count !== 14 ? 1 : 0); };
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
        "export { formatted, hasScenes } from './reorg/docFormat';",
        "export { setDocSetting } from './reorg/docSettings';",
        "export { manuscript } from './store/submission';",
        "export { readDocx } from './store/importFile/docx';",
        "export { planImport } from './store/importFile/plan';",
        "export { readWoff, measureText } from './store/pdfWriter';",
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
  const { parseXml } = await import('../mini-xml.mjs');
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:08 am: "the PDF's plain face is Times New Roman, as the Word file's is"), the lines as they stood (Courier's widths):
  //> const courier = await Promise.all(['latin-400-normal', 'latin-ext-400-normal'].map(async (s) => S.readWoff(new Uint8Array(fs.readFileSync(path.join(DESKTOP, 'node_modules/@fontsource/courier-prime/files', `courier-prime-${s}.woff`))))));
  const tinos = await Promise.all(['latin-400-normal', 'latin-ext-400-normal'].map(async (s) => S.readWoff(new Uint8Array(fs.readFileSync(path.join(DESKTOP, 'node_modules/@fontsource/tinos/files', `tinos-${s}.woff`))), 'Tinos')));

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
  const A1 = 'Day one on the rock, before the storm came in from the west.';
  const A2 = 'After the first break she wrote this.', A3 = 'And this, right after it.', A4 = 'After the second break.', TABBED = 'She indented this one herself after a break.';
  const B1 = 'The keepers changed in April.', B2 = 'Nobody saw them leave.';
  const ONE = [A1, '', '* * *', '', A2, A3, '', '#', '', A4, '', '~', '', `\t${TABBED}`].join('\n');
  const TWO = [B1, '- - -', B2].join('\n');
  const story = make('The Rock', [['Nights', ONE], ['April', TWO]]);
  const MARKS = ['* * *', '#', '~', '- - -'];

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
    const bytes = S.proseDocx(pub.title, pub.parts, null), xml = partsOf(bytes)['word/document.xml'];
    // (the app's hidden marks stand just before the paragraph they mark)
    const paras = [...xml.matchAll(/((?:<w:bookmark(?:Start|End) [^>]*\/>)*)(<w:p>.*?<\/w:p>|<w:p\/>)/gs)].map(([, marks, p]) => ({
      text: p.replace(/<w:br\/>/g, '\n').replace(/<[^>]+>/g, ''), center: /<w:jc w:val="center"\/>/.test(p), list: /<w:numPr>/.test(p),
      indent: Number(/<w:ind [^>]*w:firstLine="(\d+)"/.exec(p)?.[1] ?? 0), kept: /<w:keepNext\/>/.test(p), scene: /w:name="_WzScene_/.test(marks),
    }));
    return { bytes, paras };
  };
  const at = (w, text) => w.paras.findIndex((p) => p.text.trim() === text);

  // ---- Word
  const w0 = word(story.pub());
  const found = w0.paras.filter((p) => MARKS.includes(p.text.trim()));
  ok('SB1 Word, nothing picked: each break a centred paragraph of her own characters, never a list', JSON.stringify(found.map((p) => p.text)) === JSON.stringify(MARKS) && found.every((p) => p.center && !p.list && !p.indent), w0.paras.map((p) => [p.text.slice(0, 20), p.center, p.list]));

  const said = (mark) => word(S.formatted(story.pub(), { breaks: mark })).paras.filter((p) => p.scene).map((p) => p.text);
  ok('SB2 Word, * * * or #: every break reads so', JSON.stringify(said('stars')) === JSON.stringify(['* * *', '* * *', '* * *', '* * *']) && JSON.stringify(said('hash')) === JSON.stringify(['#', '#', '#', '#']), [said('stars'), said('hash')]);

  const ws = word(S.formatted(story.pub(), { breaks: 'space' }));
  const rooms = ws.paras.map((p, i) => [p, i]).filter(([p]) => p.scene);
  ok('SB3 Word, Space: each break an empty paragraph, marked and kept with its neighbours; no mark in the words', rooms.length === 4 && rooms.every(([p, i]) => p.text === '' && p.kept && ws.paras[i - 1]?.kept) && !ws.paras.some((p) => MARKS.includes(p.text.trim())), ws.paras.map((p) => [p.text.slice(0, 16), p.scene, p.kept]));

  const wi = word(S.formatted(story.pub(), { paras: 'indent' }));
  const dent = (t) => wi.paras[at(wi, t)]?.indent;
  ok('SB4 Word, Indented: flush after a name and after a break, the next set in; a tab she typed stays', [A1, A2, A4, B1, B2].every((t) => dent(t) === 0) && dent(A3) === 720 && wi.paras[wi.paras.findIndex((p) => p.text.includes(TABBED))]?.indent === 720, [A1, A2, A3, A4, B1, B2].map((t) => [t.slice(0, 14), dent(t)]));
  const wn = word(S.formatted(story.pub(), { paras: 'space' }));
  ok('SB5 Word, Space Between: no paragraph set in', [A1, A2, A4, B1].every((t) => wn.paras.filter((p) => p.text.includes(t)).every((p) => p.indent === 0)), wn.paras.map((p) => [p.text.slice(0, 16), p.indent]));

  // ---- PDF
  const runsOf = (d) => d.pages.flatMap((p, i) => p.runs.map((r) => ({ ...r, page: i })));
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:08 am: "the PDF's plain face is Times New Roman, as the Word file's is"):
  //> const mid = (r) => r.x + S.measureText(courier, r.text, r.size ?? 12) / 2;
  const mid = (r) => r.x + S.measureText(tinos, r.text, r.size ?? 12) / 2;
  const p0 = await S.publicationPrint(story.pub(), null);
  const marks = runsOf(p0).filter((r) => MARKS.includes(r.text.trim()));
  ok('SB6 PDF, nothing picked: the marks centred on the sheet', marks.length === 4 && marks.every((r) => near(mid(r), 306, 1.5)), marks.map((r) => [r.text, r.x, mid(r)]));

  const seen = { drawn: 0, room: 0, wrong: [] };
  const line = (k) => `Short line number ${k}.`;
  for (let k = 9; k <= 32; k += 1) {
    const one = make(`Edge ${k}`, [['One', [...Array.from({ length: k }, (_, i) => line(i + 1)), '* * *', ...Array.from({ length: 5 }, (_, i) => line(k + i + 1))].join('\n\n')]]);
    const d = await S.publicationPrint(S.formatted(one.pub(), { breaks: 'space' }), null);
    const all = runsOf(d), drawn = all.find((r) => r.text === '* * *');
    if (drawn) {
      const onPage = all.filter((r) => r.page === drawn.page && r.text !== '* * *');
      const top = onPage.every((r) => r.y < drawn.y), foot = onPage.every((r) => r.y > drawn.y);
      if (top || foot) seen.drawn += 1; else seen.wrong.push([k, 'drawn mid-page']);
    } else {
      const a = all.find((r) => r.text === line(k)), b = all.find((r) => r.text === line(k + 1)), c = all.find((r) => r.text === line(k - 1));
      if (a && b && a.page === b.page && a.y - b.y > (c && c.page === a.page ? c.y - a.y : 0) + 8) seen.room += 1; else seen.wrong.push([k, 'no room or split', a?.page, b?.page, a?.y, b?.y]);
    }
  }
  ok('SB7 PDF, Space: mid-page the room alone, at a page\'s head or foot * * * drawn there; both happen', seen.drawn > 0 && seen.room > 0 && seen.wrong.length === 0, seen);

  // ---- the Web Page and the E-Book
  const web = (f) => S.publicationFile(S.formatted(story.pub(), f), 'html', null).content.replace(/^[\s\S]*<body>/, '');
  const breakLines = (h) => h.match(/<p class="wz-break"[^>]*>[^<]*<\/p>|<hr class="wz-break"[^>]*>/g) ?? [];
  const centred = (h, want) => breakLines(h).length === 4 && breakLines(h).every((l, i) => /text-align:center;text-indent:0/.test(l) && l.replace(/<[^>]+>/g, '') === want[i]);
  const room = (h) => breakLines(h).length === 4 && breakLines(h).every((l) => /^<hr class="wz-break" style="border:0;/.test(l));
  ok('SB8 Web page: as typed, * * *, # or the room alone, centred and never set in', centred(web({}), MARKS) && centred(web({ breaks: 'stars' }), ['* * *', '* * *', '* * *', '* * *']) && centred(web({ breaks: 'hash' }), ['#', '#', '#', '#']) && room(web({ breaks: 'space' })), [breakLines(web({})), breakLines(web({ breaks: 'space' }))]);
  const hi = web({ paras: 'indent' });
  const styleOf = (h, t) => new RegExp(`<p style="([^"]*)">[^<]*${t.replace(/[.]/g, '\\.')}`).exec(h)?.[1] ?? '';
  ok('SB9 Web page, Indented: flush after a break, set in after that', /text-indent:0/.test(styleOf(hi, A2)) && /text-indent:\.5in/.test(styleOf(hi, A3)) && /text-indent:0/.test(styleOf(hi, A4)), [A2, A3, A4].map((t) => styleOf(hi, t)));

  const bytes = await S.epubBytes(S.formatted(story.pub(), { breaks: 'space', paras: 'indent' }), null, null, null, 'The Rock');
  const chapters = Object.entries(partsOf(bytes)).filter(([n]) => /\.xhtml$/.test(n) && !/nav|title|cover/.test(n)).map(([, v]) => v).join('');
  ok('SB10 E-book: the room alone and flush after it, as on the web page', room(chapters) && /text-indent:0/.test(styleOf(chapters, A2)) && /text-indent:\.5in/.test(styleOf(chapters, A3)), breakLines(chapters));

  // ---- a poem, a submission, the file coming back, the row
  const poem = make('A Poem', [['Low Water', 'The tide goes out.\n\n~\n\nThe bell is heard.']]);
  S.setDocSetting(poem.ids[0], { menuType: 'poem' });
  const pw = word(S.formatted(poem.pub(), { breaks: 'stars' }));
  const pdfPoem = await S.publicationPrint(S.formatted(poem.pub(), { breaks: 'stars' }), null);
  const tilde = runsOf(pdfPoem).find((r) => r.text === '~');
  ok('SB11 a poem keeps its dividers as she set them: her ~ at the left, in Word, the PDF and the web page', pw.paras.some((p) => p.text === '~' && !p.center && !p.scene) && !!tilde && near(tilde.x, 72, 1) && !/wz-break/.test(S.publicationFile(S.formatted(poem.pub(), { breaks: 'stars' }), 'html', null).content), { pw: pw.paras, tilde });

  const sub = S.manuscript(S.formatted(story.pub(), { breaks: 'space' }).parts, null, { face: 'courier', author: 'A. Keeper', contact: [], words: 'About 100 words', title: 'The Rock', book: false });
  const subLines = sub.doc.blocks.map((b) => (b.lines[0] ?? []).map((s) => s.text).join(''));
  ok('SB12 a submission still prints # whatever the window\'s pick', subLines.filter((t) => t === '#').length >= 4 && !sub.doc.blocks.some((b) => b.scene || b.mark === 'Scene'), subLines);

  const back = async (w) => S.planImport(await S.readDocx(new Uint8Array(w.bytes), { parse: parseXml }), 'x.docx').sections.map((s) => [s.name, s.text.split('\n').filter((l) => l.startsWith('>< '))]);
  const gotSpace = await back(ws), gotHash = await back(word(S.formatted(story.pub(), { breaks: 'hash' })));
  ok('SB13 the app\'s own Word file comes back with its breaks, its Sections as they were', JSON.stringify(gotSpace) === JSON.stringify([['Nights', ['>< * * *', '>< * * *', '>< * * *']], ['April', ['>< * * *']]]) && JSON.stringify(gotHash) === JSON.stringify([['Nights', ['>< #', '>< #', '>< #']], ['April', ['>< #']]]), [gotSpace, gotHash]);

  const none = make('Plain', [['One', 'No breaks here.\n\nNone at all.']]);
  ok('SB14 the row stands only where her document has a break (never for a poem\'s alone)', S.hasScenes(story.pub(), null) === true && S.hasScenes(story.pub(), [story.ids[1]]) === true && S.hasScenes(none.pub(), null) === false && S.hasScenes(poem.pub(), null) === false, [S.hasScenes(story.pub(), null), S.hasScenes(none.pub(), null), S.hasScenes(poem.pub(), null)]);
} catch (e) { console.log(`THREW ${String((e && e.stack) || e).slice(0, 1600)}`); fails += 1; }
done();
