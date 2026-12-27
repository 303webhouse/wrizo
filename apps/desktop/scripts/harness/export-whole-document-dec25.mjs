// THE WHOLE DOCUMENT, FORMATTED IN THE EXPORT WINDOW (EXPORT; Nick, Dec 25, 10:12 pm: "the User should always have the ability in the Export window to format the entire merged document however they want."
// Fable's contract, 10:16 pm: each part of the PubDoc may carry `face`, `size`, `page`, `ownPage`, `bare` (as today) and `justify`, `firstLine`, `nameAt`; absent, the file is as today, to the letter; what she
// picks wins over a style guide). The window and reorg/docFormat.ts are Fable's; this check hands the writers parts dressed as `formatted(doc, format)` hands them, `picked` saying which of face, size and line
// spacing she chose.
//   WD1  Word, nothing picked: Times New Roman 12 in the file's own defaults, nothing justified, nothing indented (the file is as it was)
//   WD2  Word, her face and size: every run of her words, names, notes and the page number in that face and size; her own stretch of another face goes with the rest; headings no smaller than the words
//   WD3  Word, justified: her paragraphs justified, each of her lines its own paragraph (no line break inside a justified one), headings and the MLA heading block not
//   WD4  Word, first lines in: each of her lines a paragraph, half an inch in, no room between them; the Section's name not indented
//   WD5  Word, room between, even under MLA: no first line in and room between her paragraphs; the heading block and the Works Cited as before
//   WD6  Word, Section names centred (or at the left, even under APA)
//   WD7  Word, no names and each Section on its own page
//   WD8  Word: a formatted file comes back as the same Sections and the same words
//   WD9  Word with her changes shown: her face, size and guide stay
//   WD10 Word: a Contents takes its pages from the one count, laid as she set the file; both windows hand that over
//   WD11 with her changes shown and her paragraphs indented, a line she did not change is not marked: the window sets the words as kept as it sets hers
//   PD1  PDF, nothing picked: Times New Roman's widths at 12, as Word (a Page's born size does not move it); PD1b Word's lines; PD10 Courier picked: as it was
//   PD2  PDF, her face: picked, or set on each Page (two faces in one file), with its own letters embedded and drawn on screen; a letter's dress face stays out of it
//   PD3  PDF, a face from her own computer: Tinos stands in; the window can ask which faces a PDF can hold
//   PD4  PDF, her size: words, names, notes' numbers and the page number
//   PD5  PDF, justified: every full line of a paragraph ends at the right margin, its last line does not
//   PD6  PDF, first lines in, or room between (even under MLA); PD6c/d: no room above a Section's last paragraph, and room still between Sections
//   PD7  PDF, names centred; no names and each Section on its own page
//   PD8  PDF, her Index: its page numbers are the pages of the file as she formats it
//   PD9  PDF, a bigger size: the raised note numbers grow with the words, the notes at the foot keep theirs; a font on a few words of a note travels
//   WW1  Web page, nothing picked: as before (a Page's own face and size never go)
//   WW2  Web page, her face, size and line spacing, around all of it; the face's letters travel in the file
//   WW3  Web page, justified with first lines in: each of her lines its own paragraph; a quote justified, never indented
//   WW4  Web page, room between: no first line in, room between her lines
//   WW5  Web page, Section names centred; no names where bare; a page of its own each when printed
//   EB1  E-book: nothing picked, its style and words as before
//   EB2  E-book, her picks: the face's files in the book, size and spacing relative, the paragraphs as on the web page
// Run: node scripts/harness/export-whole-document-dec25.mjs  (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const done = () => { console.log(fails ? `\nEXPORT-WHOLE-DOCUMENT-DEC25 VERIFY: FAIL - ${fails}/${count} failed` : `\nEXPORT-WHOLE-DOCUMENT-DEC25 VERIFY: PASS (${count} checks)`); process.exit(fails ? 1 : 0); };

const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));
try {
  const res = await build({
    stdin: {
      contents: [
        "export * from './store/persistence';",
        "export { readPublication, publicationPrint, publicationFile, webPage, downloadWord } from './reorg/publishing';",
        "export { epubBytes } from './reorg/publishEpub';",
        "export { proseDocx } from './store/proseDocx';",
        "export { trackedDoc } from './store/trackedDoc';",
        "export { readDocx } from './store/importFile/docx';",
        "export { planImport } from './store/importFile/plan';",
        "export { makeFile } from './store/importFile/make';",
        "export { applyStyleGuide } from './reorg/docKindActs';",
        "export { readWoff, measureText } from './store/pdfWriter';",
        "export * as faces from './store/pdfFaces';",
        "export { emptyIndex, addEntry } from './store/bookIndex';",
        "export { saveIndex } from './reorg/indexActs';",
      ].join('\n'),
      resolveDir: SRC, loader: 'ts',
    },
    bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' },
    plugins: [{ name: 'files', setup(b) {
      // the count lays its pages in a browser: here it only says what it was handed
      b.onResolve({ filter: /\/countDoc$/ }, () => ({ path: 'count', namespace: 'count' })); b.onLoad({ filter: /.*/, namespace: 'count' }, () => ({ loader: 'js', contents: 'export const countDoc = async (entryId, ids, stale, shape) => { globalThis.wzCounted = { ids, shape }; return { list: [], paged: { parts: [], total: 1 } }; }; export const startPages = () => new Map();' }));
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
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, setTimeout, clearTimeout };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, documentElement: { getAttribute: () => null } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
  globalThis.DOMParser = class { parseFromString(x) { return { body: { src: x.replace(/^<!DOCTYPE html><body>/, ''), querySelectorAll: () => [] } }; } };
  globalThis.XMLSerializer = class { serializeToString(b) { return `<body>${b.src}</body>`; } };
  globalThis.fetch = async (file) => ({ ok: true, arrayBuffer: async () => { const b = fs.readFileSync(file); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } });
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  const S = m.exports;
  const { parseXml } = await import('../mini-xml.mjs');

  const P1 = 'Lighthouse keepers in the nineteenth century were paid badly and watched closely, yet many of them stayed for decades at their posts, and some of them raised whole families there.';
  const P2 = 'The record shows that the work gave a household, a fuel allowance, and a standing in the town that wages alone did not, which mattered more in a small harbour than in a city.';
  const P3 = 'Few left of their [own]{.font-arial} accord.[^1]';
  const NOTE = '[^1]: The service records give the reasons for each discharge.';
  const BODY = `${P1}\n${P2}\n\n## A Smaller Matter\n${P3}\n\n${NOTE}`;
  const BLOCK = ['Ada Student', 'Professor Reyes', 'HIST 210', '25 December 2026'].join('\n');
  const LIST = 'Bell, Ada. *The Keeper at Night*. Harbor Press, 1998.';
  const make = (guide, sections, title = 'Keeping the Light') => {
    const doc = S.createBinder(title);
    const ids = sections.map((s, i) => {
      const page = S.createBinderPage(doc.id, 'manuscript');
      const e = S.getJournalEntry(page.id);
      S.saveJournalEntry({ ...e, text: s.text, orderIndex: i, pageSettings: { ...e.pageSettings, name: s.name, ...(s.template ? { template: s.template } : {}), ...(s.settings ?? {}) } });
      return page.id;
    });
    if (guide) S.applyStyleGuide(ids[0], guide);
    return { doc, ids };
  };
  const plain = () => make(null, [{ name: 'Introduction', text: BODY }, { name: 'Keepers', text: `${P2}\n${P1}` }]);
  const mla = () => make('mla', [{ name: 'Heading Block', text: BLOCK }, { name: 'Introduction', text: BODY }, { name: 'Works Cited', text: LIST, template: 'bibliography' }]);
  const apa = () => make('apa', [{ name: 'Introduction', text: `${P1}\n${P2}` }]);
  // what reorg/docFormat.ts formatted(doc, format) hands the writers: every part alike, `picked` saying which of face, size, line spacing and new pages she chose
  const dressed = (pub, f) => ({ ...pub, parts: pub.parts.map((p) => ({ ...p, ...f,
    ...(f.page ? { page: { ...p.page, ...f.page } } : {}),
    ...(f.face || f.size || f.page?.lineSpacing || f.ownPage ? { picked: { ...(f.face ? { face: true } : {}), ...(f.size ? { size: true } : {}), ...(f.page?.lineSpacing ? { lineSpacing: true } : {}), ...(f.ownPage ? { ownPage: true } : {}) } } : {}),
  })) });

  const partOf = (bytes, want) => {
    const b = Buffer.from(bytes);
    for (let at = 0; at + 30 < b.length && b.readUInt32LE(at) === 0x04034b50;) {
      const size = b.readUInt32LE(at + 18), name = b.readUInt16LE(at + 26), extra = b.readUInt16LE(at + 28), from = at + 30 + name + extra;
      if (b.toString('utf8', at + 30, at + 30 + name) === want) return b.toString('utf8', from, from + size);
      at = from + size;
    }
    return '';
  };
  const parasOf = (xml) => (xml.match(/<w:p>.*?<\/w:p>|<w:p\s.*?<\/w:p>|<w:p\/>/gs) ?? []).map((p) => ({
    text: p.replace(/<w:br\/>/g, '\n').replace(/<[^>]+>/g, ''), br: /<w:br\/>/.test(p), center: /<w:jc w:val="center"\/>/.test(p), both: /<w:jc w:val="both"\/>/.test(p), style: /<w:pStyle w:val="(\w+)"/.exec(p)?.[1] ?? '',
    indent: /<w:ind [^>]*w:firstLine="720"/.test(p), close: /<w:spacing [^>]*w:after="0"/.test(p), hang: /<w:ind [^>]*w:hanging="720"/.test(p), breaks: /<w:pageBreakBefore\/>/.test(p),
    runs: (p.match(/<w:r>.*?<\/w:r>/gs) ?? []).filter((r) => /<w:t[ >]/.test(r)).map((r) => ({ text: r.replace(/<[^>]+>/g, ''), font: /w:ascii="([^"]+)"/.exec(r)?.[1], sz: /<w:sz w:val="(\d+)"/.exec(r)?.[1] })),
  }));
  const word = (pub) => {
    const bytes = S.proseDocx(pub.title, pub.parts, null);
    return { bytes, paras: parasOf(partOf(bytes, 'word/document.xml')), styles: partOf(bytes, 'word/styles.xml'), notes: parasOf(partOf(bytes, 'word/footnotes.xml')), heads: [1, 2, 3].map((n) => partOf(bytes, `word/header${n}.xml`)).filter(Boolean) };
  };
  const para = (w, text) => w.paras.find((p) => p.text.trim() === text) ?? w.paras.find((p) => p.text.includes(text));
  const docDefault = (w) => /<w:rPrDefault>.*?<\/w:rPrDefault>/s.exec(w.styles)?.[0] ?? '';
  const styleSz = (w, id) => Number(new RegExp(`w:styleId="${id}".*?<w:sz w:val="(\\d+)"`, 's').exec(w.styles)?.[1] ?? 0);

  const p = plain(), pub = S.readPublication(p.ids[0]);
  const w0 = word(pub);
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:52 am: "the PDF takes her Page's own size and Word's heading sizes"): Word's Normal is her Page's size, as her words already were:
  //> ok('WD1 Word, nothing picked: Times New Roman 12 in the file\'s defaults, nothing justified, nothing indented', /Times New Roman/.test(docDefault(w0)) && /<w:sz w:val="24"/.test(docDefault(w0)) && !w0.paras.some((x) => x.both || x.indent) && !!para(w0, P1)?.br, { d: docDefault(w0).slice(0, 200), p: para(w0, P1) });
  ok('WD1 Word, nothing picked: Times New Roman at her Page\'s 11 in the file\'s defaults, nothing justified, nothing indented', /Times New Roman/.test(docDefault(w0)) && /<w:sz w:val="22"/.test(docDefault(w0)) && !w0.paras.some((x) => x.both || x.indent) && !!para(w0, P1)?.br, { d: docDefault(w0).slice(0, 200), p: para(w0, P1) });

  const w2 = word(dressed(pub, { face: 'Lora', size: 14 }));
  const runs = [...w2.paras, ...w2.notes].flatMap((x) => x.runs);
  const inHeading = (x) => w2.paras.some((q) => q.style.startsWith('Heading') && q.runs.includes(x));
  ok('WD2 Word, her face and size: the file\'s defaults are hers', /w:ascii="Lora"/.test(docDefault(w2)) && /<w:sz w:val="28"/.test(docDefault(w2)), docDefault(w2).slice(0, 220));
  ok('WD2b every run of her words and notes in her face; her own stretch of Arial with the rest', runs.length > 4 && runs.every((r) => r.font === 'Lora' || r.font === undefined) && runs.some((r) => r.text === 'own') && runs.find((r) => r.text === 'own').font === 'Lora', runs.filter((r) => r.font && r.font !== 'Lora'));
  ok('WD2c her words at 14 pt, and no heading smaller', w2.paras.filter((x) => !x.style.startsWith('Heading')).flatMap((x) => x.runs).every((r) => r.sz === '28' || r.sz === undefined) && w2.paras.filter((x) => x.style.startsWith('Heading')).every((x) => x.runs.every((r) => Number(r.sz ?? styleSz(w2, x.style)) >= 28)), w2.paras.filter((x) => x.style.startsWith('Heading')).map((x) => [x.text, x.style, x.runs.map((r) => r.sz)]));

  const w3 = word(dressed(pub, { justify: true }));
  const bodies = [P1, P2].map((x) => para(w3, x));
  ok('WD3 Word, justified: her paragraphs justified, each of her lines its own (no line break inside one), headings not', bodies.every((x) => x && x.both && !x.br && x.text.trim() === (x.text.includes('Lighthouse') ? P1 : P2)) && w3.paras.filter((x) => x.style.startsWith('Heading')).every((x) => !x.both), bodies.concat(w3.paras.filter((x) => x.style.startsWith('Heading'))));
  const m3 = word(dressed(S.readPublication(mla().ids[0]), { justify: true }));
  ok('WD3b under MLA: the heading block not justified, her paragraphs justified', !para(m3, 'Professor Reyes')?.both && !!para(m3, P1)?.both, [para(m3, 'Professor Reyes'), para(m3, P1)]);

  const w4 = word(dressed(pub, { firstLine: true }));
  const [a4, b4] = [P1, P2].map((x) => para(w4, x));
  // SUPERSEDED (EXPORT, Dec 26; Fable, 12:14 am: "With paragraphs set to Indent, the first paragraph after a break stands flush, as after a chapter's name"): the first paragraph after a Section's name is no longer set in. The line as it stood:
  //> ok('WD4 Word, first lines in: each line a paragraph half an inch in, no room between; the Section\'s last keeps its room', !!a4 && !!b4 && a4.indent && b4.indent && a4.close && !para(w4, P2)?.br && !para(w4, 'Introduction')?.indent, [a4, b4, para(w4, 'Introduction')]);
  ok('WD4 Word, first lines in: each line a paragraph, no room between, half an inch in but the first after a name; the Section\'s last keeps its room', !!a4 && !!b4 && !a4.indent && b4.indent && !w4.paras[w4.paras.findIndex((x) => x.text.trim() === 'Keepers') + 1]?.indent && !!w4.paras[w4.paras.findIndex((x) => x.text.trim() === 'Keepers') + 2]?.indent && a4.close && !para(w4, P2)?.br && !para(w4, 'Introduction')?.indent, [a4, b4, para(w4, 'Introduction')]);
  ok('WD4b the last paragraph of a Section keeps its room before the next name', !w4.paras[w4.paras.findIndex((x) => x.text.includes('accord')) ]?.close, w4.paras.map((x) => [x.text.slice(0, 20), x.close]));

  const mPub = S.readPublication(mla().ids[0]);
  const w5 = word(dressed(mPub, { firstLine: false }));
  const [a5, b5] = [P1, P2].map((x) => para(w5, x));
  ok('WD5 Word, room between, even under MLA: no first line in, room between her paragraphs', !!a5 && !!b5 && !a5.indent && !b5.indent && !a5.close && a5.text.trim() === P1 && b5.text.trim() === P2, [a5, b5]);
  ok('WD5b the heading block and the Works Cited as before', !!para(w5, 'Professor Reyes')?.close && !!para(w5, 'Keeper at Night')?.hang && !!para(w5, 'Keeper at Night')?.close, [para(w5, 'Professor Reyes'), para(w5, 'Keeper at Night')]);

  const w6 = word(dressed(pub, { nameAt: 'center' }));
  ok('WD6 Word, Section names centred', !!para(w6, 'Introduction')?.center && !!para(w6, 'Keepers')?.center && !para(w6, 'A Smaller Matter')?.center, [para(w6, 'Introduction'), para(w6, 'Keepers')]);
  const apub = S.readPublication(apa().ids[0]);
  const a0 = word(apub), a1 = word(dressed(apub, { nameAt: 'left' }));
  ok('WD6b names at the left, even under APA (which centres them)', !!para(a0, 'Introduction')?.center && !para(a1, 'Introduction')?.center, [para(a0, 'Introduction'), para(a1, 'Introduction')]);

  const w7 = word(dressed(pub, { bare: true, ownPage: true }));
  ok('WD7 Word, no names, each Section on its own page', !w7.paras.some((x) => x.text.trim() === 'Introduction' || x.text.trim() === 'Keepers') && !!w7.paras.find((x) => x.text.startsWith(P2) && x.breaks) && w7.paras.filter((x) => x.breaks).length === 1, w7.paras.map((x) => [x.text.slice(0, 24), x.breaks]));

  const w8 = word(dressed(pub, { justify: true, firstLine: true, face: 'Lora', size: 14 }));
  const read = await S.readDocx(new Uint8Array(w8.bytes), { parse: parseXml });
  const into = S.createBinder('Where it comes back');
  const plan = S.planImport(read, 'some-other-name.docx');
  const got = await S.makeFile(plan, into.id, 'manuscript', async () => {});
  const back = got.entryIds.map((id) => S.getJournalEntry(id));
  const words = (t) => String(t ?? '').replace(/\[\^\w+\]:?/g, '').replace(/\{\.[^}]*\}|\[|\]|#+ |\*/g, '').replace(/\n{2,}/g, '\n').trim();
  ok('WD8 a formatted Word file comes back as the same Sections and the same words', JSON.stringify(back.map((e) => e.pageSettings?.name ?? null)) === JSON.stringify(['Introduction', 'Keepers']) && words(back[0]?.text).startsWith(`${P1}\n${P2}`) && words(back[1]?.text) === `${P2}\n${P1}`, back.map((e) => e.text));
  // her words as Track Changes kept them, one sentence fewer
  const shown = { parts: dressed(pub, { face: 'Lora' }).parts.map((q) => ({ ...q, md: q.md.replace(P3.slice(0, 20), ''), src: (q.src ?? q.md).replace(P3.slice(0, 20), '') })), merge: S.trackedDoc };
  const w9 = S.proseDocx(pub.title, dressed(pub, { face: 'Lora' }).parts, null, null, null, [], undefined, null, shown);
  ok('WD9 with her changes shown, her face stays in the file\'s defaults', /<w:ins |<w:del /.test(partOf(w9, 'word/document.xml')) && /w:ascii="Lora"/.test(/<w:rPrDefault>.*?<\/w:rPrDefault>/s.exec(partOf(w9, 'word/styles.xml'))?.[0] ?? ''), partOf(w9, 'word/styles.xml').slice(0, 300));

  // her Contents in Word takes each Section's page from the one count (reorg/countDoc.ts), laid as she set the file
  const ten = plain(), tenPub = S.readPublication(ten.ids[0]);
  const listing = { ...tenPub, parts: tenPub.parts.map((q, i) => (i ? q : { ...q, toc: [{ id: ten.ids[1], name: 'Keepers', level: 0 }] })) };
  const asSet = (parts) => parts;
  await S.downloadWord(listing, null, null, null, 'Keeping the Light', null, asSet);
  const source = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
  // SUPERSEDED (EXPORT, Dec 26, L124: a printed book's running heads are part of what she set, so each window hands its format with them), the old lines verbatim:
  //   const hands = ['reorg/ExportWindow.tsx', 'reorg/ExportProject.tsx'].map((f) => /downloadWord\([^\n]*formattedRun\(parts, format,/.test(source(f)));
  //   ok('WD10 Word: her Contents is counted as she set the file, and both windows hand that over', globalThis.wzCounted?.shape === asSet && hands.every(Boolean), { handed: typeof globalThis.wzCounted?.shape, hands });
  // SUPERSEDED (EXPORT, Dec 27: her by-line rides with the heads, reorg/docFormat.ts withByline), the old lines verbatim:
  //   const hands = [['reorg/ExportWindow.tsx', 'headed'], ['reorg/ExportProject.tsx', 'picks']].map(([f, name]) => new RegExp('downloadWord\\([^\\n]*formattedRun\\(parts, ' + name + ',').test(source(f))
  //     && new RegExp('const ' + name + ' = useMemo\\(\\(\\) => withHeads\\(format,').test(source(f)));
  const hands = [['reorg/ExportWindow.tsx', 'headed'], ['reorg/ExportProject.tsx', 'picks']].map(([f, name]) => new RegExp('downloadWord\\([^\\n]*formattedRun\\(parts, ' + name + ',').test(source(f))
    && new RegExp('const ' + name + ' = useMemo\\(\\(\\) => withByline\\(withHeads\\(format,').test(source(f)));
  ok('WD10 Word: her Contents is counted as she set the file, running heads and all, and both windows hand that over', globalThis.wzCounted?.shape === asSet && hands.every(Boolean), { handed: typeof globalThis.wzCounted?.shape, hands });

  // her words as Track Changes kept them, with her paragraphs indented: set the same way as hers, only what she changed is marked
  const keptWords = { ...pub, parts: pub.parts.map((q) => ({ ...q, md: q.md.replace(P3.slice(0, 20), ''), src: (q.src ?? q.md).replace(P3.slice(0, 20), '') })) };
  const gone = (was) => partOf(S.proseDocx(pub.title, dressed(pub, { firstLine: true }).parts, null, null, null, [], undefined, null, { parts: was, merge: S.trackedDoc }), 'word/document.xml').match(/<w:del [\s\S]*?<\/w:del>/g) ?? [];
  const lineBreaks = (marks) => marks.filter((m) => /<w:br\/>/.test(m)).length;
  const loose = gone(keptWords.parts), set11 = gone(dressed(keptWords, { firstLine: true }).parts);
  const win = fs.readFileSync(path.join(SRC, 'reorg/ExportWindow.tsx'), 'utf8'), reads = win.match(/^.*keptDoc\(entryId,.*$/gm) ?? [];
  ok('WD11 with her changes shown and her paragraphs indented, a line she did not change is not marked, and the window sets the words as kept as it sets hers', lineBreaks(loose) > 0 && lineBreaks(set11) === 0 && set11.length > 0 && reads.length === 2 && reads.every((l) => /formatted\(/.test(l)), { premise: lineBreaks(loose), set: lineBreaks(set11), shown: set11.length, reads: reads.map((l) => l.trim().slice(0, 90)) });

  // ---- the PDF
  const fontsOf = async (family) => Promise.all(['latin-400-normal', 'latin-ext-400-normal'].map(async (s) => S.readWoff(new Uint8Array(fs.readFileSync(path.join(DESKTOP, 'node_modules/@fontsource', family, 'files', `${family}-${s}.woff`))), family === 'courier-prime' ? undefined : 'x')));
  const COURIER = await fontsOf('courier-prime'), TINOS = await fontsOf('tinos'), ARIMO = await fontsOf('arimo');
  // (a Section's name is drawn bold in the Times page: its width is read with the bold letters)
  const TINOS_BOLD = await Promise.all(['latin-700-normal', 'latin-ext-700-normal'].map(async (s) => S.readWoff(new Uint8Array(fs.readFileSync(path.join(DESKTOP, 'node_modules/@fontsource/tinos/files', `tinos-${s}.woff`))), 'x')));
  const printed = async (x) => S.publicationPrint(x, null);
  const runsOf = (out) => out.pages.flatMap((pg, i) => pg.runs.map((r) => ({ ...r, page: i, size: r.size ?? 12 })));
  const embedded = (out, name) => new RegExp(`/BaseFont /WRIZ[A-Z]+\\+${name}\\b`).test(Buffer.from(out.bytes).toString('latin1'));
  const linesOf = (out, fonts = COURIER) => {
    const rows = new Map();
    for (const r of runsOf(out)) { const k = `${r.page}:${r.y.toFixed(1)}`; rows.set(k, [...(rows.get(k) ?? []), r]); }
    return [...rows.values()].map((rs) => { const s = rs.slice().sort((a, b) => a.x - b.x); const last = s[s.length - 1]; return { page: s[0].page, y: s[0].y, x: s[0].x, right: last.x + S.measureText(fonts, last.text, last.size), text: s.map((r) => r.text).join(''), runs: s }; })
      .sort((a, b) => a.page - b.page || b.y - a.y);
  };
  const lineStart = (ls, t) => ls.find((l) => l.text.startsWith(t));

  const d0 = await printed(pub);
  const own0 = runsOf(d0).filter((r) => r.family);
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:08 am: "the PDF's plain face is Times New Roman, as the Word file's is"), the line as it stood:
  //> ok('PD1 PDF, nothing picked: Courier Prime at 12 as before (a Page born at 11 does not move it); only the word she set in Arial draws in its own', !d0.pages[0].family && runsOf(d0).every((r) => r.size <= 12) && runsOf(d0).some((r) => r.size === 12) && embedded(d0, 'CourierPrime') && !embedded(d0, 'Tinos') && own0.length === 1 && own0[0].text === 'own' && own0[0].family === 'wz-pdf-arial' && embedded(d0, 'Arimo'), own0.map((r) => [r.text, r.family]));
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:52 am: "the PDF takes her Page's own size and Word's heading sizes"):
  //> ok('PD1 PDF, nothing picked: Times New Roman\'s widths at 12, as Word (a Page born at 11 does not move it); only the word she set in Arial draws in its own', /Tinos/.test(d0.pages[0].family ?? '') && runsOf(d0).every((r) => r.size <= 12) && runsOf(d0).some((r) => r.size === 12) && embedded(d0, 'Tinos') && !embedded(d0, 'CourierPrime') && own0.length === 1 && own0[0].text === 'own' && own0[0].family === 'wz-pdf-arial' && embedded(d0, 'Arimo'), [d0.pages[0].family, own0.map((r) => [r.text, r.family])]);
  ok('PD1 PDF, nothing picked: Times New Roman\'s widths at her Page\'s 11, as Word (names 14, the title 16); only the word she set in Arial draws in its own', /Tinos/.test(d0.pages[0].family ?? '') && runsOf(d0).every((r) => r.size <= 16) && runsOf(d0).some((r) => r.size === 11) && !runsOf(d0).some((r) => r.size === 12) && embedded(d0, 'Tinos') && !embedded(d0, 'CourierPrime') && own0.length === 1 && own0[0].text === 'own' && own0[0].family === 'wz-pdf-arial' && embedded(d0, 'Arimo'), [d0.pages[0].family, own0.map((r) => [r.text, r.family])]);
  const l0 = linesOf(d0, TINOS), at0 = l0.findIndex((l) => l.text.startsWith('Lighthouse')), pitch0 = at0 >= 0 && l0[at0 + 1] ? l0[at0].y - l0[at0 + 1].y : 0;
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:52 am: "the PDF takes her Page's own size and Word's heading sizes"):
  //> ok('PD1b its lines stand at Word\'s single line in Times (13.8 pt at 12, times her spacing, 1.6 on a new Page), a line holding more than Courier\'s 65 letters', Math.abs(pitch0 - 13.8 * 1.6) < 0.05 && l0[at0].text.length > 70, [pitch0, l0[at0]?.text]);
  ok('PD1b its lines stand at Word\'s single line in Times (13.8 pt at 12, at her 11, times her spacing), a line holding more than Courier\'s 65 letters', Math.abs(pitch0 - 13.8 * 1.6 * 11 / 12) < 0.05 && l0[at0].text.length > 70, [pitch0, l0[at0]?.text]);
  const dC = await printed(dressed(pub, { face: 'Courier Prime' })), lC = linesOf(dC), atC = lC.findIndex((l) => l.text.startsWith('Lighthouse'));
  ok('PD10 Courier Prime picked for the whole file: set and counted as it was, 12 pt lines (times her spacing) of at most 65 letters, and no Times', embedded(dC, 'CourierPrime') && !embedded(dC, 'Tinos') && atC >= 0 && Math.abs(lC[atC].y - lC[atC + 1].y - 12 * 1.6) < 0.05 && lC.every((l) => l.text.length <= 66), [lC[atC]?.text, lC[atC] && lC[atC + 1] && lC[atC].y - lC[atC + 1].y]);
  ok('PD10b and the window draws those pages in Courier: no page or run of them asks for Times', !!dC && dC.pages.every((pg) => !/Tinos|Times/.test(pg.family ?? '')) && runsOf(dC).every((r) => !/Tinos|Times/.test(r.family ?? '')), dC && [dC.pages.map((pg) => pg.family ?? null), runsOf(dC).slice(0, 3).map((r) => [r.text.slice(0, 12), r.family ?? null])]);

  const d2 = await printed(dressed(pub, { face: 'Lora' }));
  ok('PD2 PDF, her face picked: its own letters embedded, drawn on screen in the same ones', !!d2 && !d2.missing && embedded(d2, 'Lora') && !embedded(d2, 'CourierPrime') && runsOf(d2).every((r) => /wz-pdf-lora/.test(r.family ?? '')) && /@font-face\{font-family:'wz-pdf-lora'/.test(d2.pages[0].faces ?? '') && /lora-latin-400-normal/.test(d2.pages[0].faces ?? ''), d2?.missing ?? runsOf(d2).slice(0, 4).map((r) => [r.text.slice(0, 16), r.family]));
  const two = make(null, [{ name: 'One', text: P1, settings: { face: { name: 'EB Garamond', generic: 'serif', source: 'bundled' } } }, { name: 'Two', text: P2, settings: { face: { name: 'Arial', generic: 'sans-serif', source: 'named', fallback: 'Arimo' } } }]);
  const d2b = await printed(S.readPublication(two.ids[0]));
  const at = (out, t) => runsOf(out).find((r) => r.text.includes(t));
  ok('PD2b PDF, the faces she set on two Pages, both in one file, nothing picked', embedded(d2b, 'EBGaramond') && embedded(d2b, 'Arimo') && /eb-garamond/.test(at(d2b, 'Lighthouse')?.family ?? '') && /arial/.test(at(d2b, 'record')?.family ?? ''), [at(d2b, 'Lighthouse')?.family, at(d2b, 'record')?.family]);
  const letter = make(null, [{ name: 'A Letter', text: '12 May\nDear Ada,\nThe light is lit.\nYours,\nBell', template: 'letter' }]);
  const lPub = S.readPublication(letter.ids[0]);
  const d2c = await printed(lPub);
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:08 am: "the PDF's plain face is Times New Roman, as the Word file's is"), the line as it stood:
  //> ok('PD2c PDF, a letter\'s own dress face stays out of it (Word wears it, as before)', lPub.parts[0].face === 'EB Garamond' && !embedded(d2c, 'EBGaramond') && embedded(d2c, 'CourierPrime') && /w:ascii="EB Garamond"/.test(partOf(S.proseDocx(lPub.title, lPub.parts, null), 'word/document.xml')), [lPub.parts[0].face, lPub.parts[0].dress]);
  ok('PD2c PDF, a letter\'s own dress face stays out of it (Word wears it, as before)', lPub.parts[0].face === 'EB Garamond' && !embedded(d2c, 'EBGaramond') && embedded(d2c, 'Tinos') && !embedded(d2c, 'CourierPrime') && /w:ascii="EB Garamond"/.test(partOf(S.proseDocx(lPub.title, lPub.parts, null), 'word/document.xml')), [lPub.parts[0].face, lPub.parts[0].dress]);

  const own = make(null, [{ name: 'One', text: P1, settings: { face: { name: 'Comic Sans MS', generic: 'serif', source: 'device' } } }]);
  const d3 = await printed(S.readPublication(own.ids[0]));
  ok('PD3 PDF, a face from her own computer: Tinos stands in, and the window can ask which faces it can hold', !!d3 && !d3.missing && embedded(d3, 'Tinos') && S.faces.pdfCanSet('Lora') && S.faces.pdfCanSet('Chakra Petch') && !S.faces.pdfCanSet('Comic Sans MS') && ['Crimson Pro', 'Lora', 'EB Garamond', 'Source Serif 4', 'Times New Roman', 'Figtree', 'Source Sans 3', 'Titillium Web', 'Atkinson Hyperlegible', 'Arial', 'Courier Prime', 'Chakra Petch'].every(S.faces.pdfCanSet), d3?.missing);
  const every = await Promise.all(['Crimson Pro', 'Lora', 'EB Garamond', 'Source Serif 4', 'Times New Roman', 'Figtree', 'Source Sans 3', 'Titillium Web', 'Atkinson Hyperlegible', 'Arial', 'Courier Prime', 'Chakra Petch'].map(async (face) => { const out = await printed(dressed(pub, { face })); return [face, !!out && !out.missing && !!out.bytes?.length, out?.missing]; }));
  ok('PD3b PDF: each of the twelve faces makes its file, with none of her letters missing', every.every(([, good]) => good), every.filter(([, good]) => !good));

  const d4 = await printed(dressed(pub, { size: 14 }));
  const sizes = runsOf(d4).filter((r) => !/^\d+$/.test(r.text.trim()) && r.size >= 12);
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:52 am: "the PDF takes her Page's own size and Word's heading sizes"):
  //> ok('PD4 PDF, her size: words and names at 14, the notes keep theirs', sizes.length > 6 && sizes.every((r) => r.size === 14) && runsOf(d4).some((r) => r.size === 10) && at(d4, 'Introduction')?.size === 14, sizes.filter((r) => r.size !== 14).map((r) => [r.text.slice(0, 20), r.size]));
  ok('PD4 PDF, her size: words and names at 14, the title at Word\'s 16, the notes keep theirs', sizes.length > 6 && sizes.every((r) => r.size === (r.text === 'Keeping the Light' ? 16 : 14)) && runsOf(d4).some((r) => r.size === 10) && at(d4, 'Introduction')?.size === 14, sizes.filter((r) => r.size !== 14).map((r) => [r.text.slice(0, 20), r.size]));

  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:08 am: "the PDF's plain face is Times New Roman, as the Word file's is"), the line as it stood:
  //> for (const [label, face, fonts] of [['Courier', undefined, COURIER], ['Arial', 'Arial', ARIMO]]) {
  for (const [label, face, fonts] of [['Times', undefined, TINOS], ['Arial', 'Arial', ARIMO]]) {
    const dj = await printed(dressed(pub, { justify: true, ...(face ? { face } : {}) }));
    const ls = linesOf(dj, fonts);
    const from = ls.findIndex((l) => l.text.startsWith('Lighthouse')), to = ls.findIndex((l, i) => i >= from && l.text.trimEnd().endsWith('there.'));
    const para = from >= 0 && to > from ? ls.slice(from, to + 1) : [];
    ok(`PD5 PDF, justified (${label}): every full line ends at the right margin, the paragraph's last does not`, para.length > 1 && para.slice(0, -1).every((l) => Math.abs(l.right - 540) < 0.6) && para[para.length - 1].right < 539, para.map((l) => [Math.round(l.right * 10) / 10, l.text.slice(0, 18)]));
  }
  const gapOf = (ls, a, b) => { const x = ls.findIndex((l) => l.text.startsWith(a)), y = ls.findIndex((l) => l.text.startsWith(b)); return { x: ls[x], y: ls[y], prev: ls[y - 1], pitch: ls[x] && ls[x + 1] ? ls[x].y - ls[x + 1].y : 0, step: ls[y - 1] && ls[y] ? ls[y - 1].y - ls[y].y : 0 }; };
  const d6 = await printed(dressed(pub, { firstLine: true }));
  const g6 = gapOf(linesOf(d6), 'Lighthouse', 'The record');
  // SUPERSEDED (EXPORT, Dec 26, the same): the line as it stood:
  //> ok('PD6 PDF, first lines in: each paragraph half an inch in, no room between', !!g6.x && !!g6.y && Math.abs(g6.x.x - 108) < 0.5 && Math.abs(g6.y.x - 108) < 0.5 && Math.abs(g6.step - g6.pitch) < 0.5, [g6.x?.x, g6.y?.x, g6.pitch, g6.step]);
  ok('PD6 PDF, first lines in: the first after a name flush, the next half an inch in, no room between', !!g6.x && !!g6.y && Math.abs(g6.x.x - 72) < 0.5 && Math.abs(g6.y.x - 108) < 0.5 && Math.abs(g6.step - g6.pitch) < 0.5, [g6.x?.x, g6.y?.x, g6.pitch, g6.step]);
  // (the second Section's two paragraphs: its last is kept close as the rest are, and what comes after it keeps its room, with its name printed or not)
  const lastOf = (out) => {
    const ls = linesOf(out), pitch = ls[1] && ls[2] ? ls.find((l, i) => l.text.startsWith('Lighthouse') && ls[i + 1]) : null, k = ls.findIndex((l) => l.text.startsWith('Keepers'));
    const step = (i) => ls[i - 1].y - ls[i].y, from = ls.findIndex((l) => l.text.startsWith('Lighthouse')), line = from >= 0 ? ls[from].y - ls[from + 1].y : 0;
    const second = k >= 0 ? k + 1 : ls.map((l) => l.text.startsWith('The record')).lastIndexOf(true), last = ls.findIndex((l, i) => i > second && l.text.startsWith('Lighthouse'));
    return { line, last: last > 0 ? step(last) : 0, between: second > 0 ? step(second) : 0, has: !!pitch && second > 0 && last > 0 };
  };
  const l6 = lastOf(d6), l6n = lastOf(await printed(dressed(pub, { firstLine: true, bare: true })));
  ok('PD6c PDF, first lines in: no room above a Section\'s last paragraph either', l6.has && Math.abs(l6.last - l6.line) < 0.5, l6);
  ok('PD6d PDF, first lines in, no names: a Section\'s last paragraph still keeps its room before the next', l6n.has && l6n.between > l6n.line + 6 && Math.abs(l6n.last - l6n.line) < 0.5, l6n);
  const d6b = await printed(dressed(S.readPublication(mla().ids[0]), { firstLine: false }));
  const g6b = gapOf(linesOf(d6b, TINOS), 'Lighthouse', 'The record');
  ok('PD6b PDF under MLA, room between: no first line in, and more room between her paragraphs than between their lines', !!g6b.x && !!g6b.y && Math.abs(g6b.x.x - 72) < 0.5 && Math.abs(g6b.y.x - 72) < 0.5 && g6b.step > g6b.pitch + 8, [g6b.x?.x, g6b.y?.x, g6b.pitch, g6b.step]);

  const d7 = await printed(dressed(pub, { nameAt: 'center' }));
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:08 am: "the PDF's plain face is Times New Roman, as the Word file's is"), the line as it stood:
  //> const name = linesOf(d7).find((l) => l.text === 'Introduction');
  const name = linesOf(d7, TINOS_BOLD).find((l) => l.text === 'Introduction');
  ok('PD7 PDF, Section names centred', !!name && Math.abs((name.x + name.right) / 2 - 306) < 1, [name?.x, name?.right]);
  const d7b = await printed(dressed(pub, { bare: true, ownPage: true }));
  ok('PD7b PDF, no names and each Section on its own page', d7b.pages.length === 2 && !runsOf(d7b).some((r) => r.text === 'Introduction' || r.text === 'Keepers') && d7b.pages[1].runs[0]?.text.startsWith('The record'), d7b.pages.map((pg) => pg.runs.slice(0, 2).map((r) => r.text.slice(0, 20))));
  const filler = Array.from({ length: 20 }, () => P1).join('\n');
  const indexed = make(null, [{ name: 'One', text: filler }, { name: 'Two', text: 'Herring went into the brine.' }, { name: 'Index', text: '' }]);
  S.saveIndex(indexed.doc.id, S.addEntry(S.emptyIndex(), 'herring', '2026-12-25T00:00:00.000Z', 'herring').index);
  const pagesSaid = async (format) => {
    const out = await printed(dressed(S.readPublication(indexed.ids[0]), format));
    const ls = linesOf(out), at = ls.find((l) => l.text.startsWith('Herring went'))?.page;
    const row = ls.find((l) => /^herring\b.*\d\s*$/.test(l.text));
    return { at: at === undefined ? null : at + 1, said: row ? Number(row.text.match(/(\d+)\s*$/)[1]) : null, row: row?.text };
  };
  const i0 = await pagesSaid({}), i8 = await pagesSaid({ size: 24 });
  const d9 = await printed(dressed(pub, { size: 24 }));
  const marks = runsOf(d9).filter((r) => r.text === '1').map((r) => r.size);
  const noteFont = make(null, [{ name: 'One', text: 'A lamp.[^1]\n\n[^1]: Said [once]{.font-arial}.' }]);
  const d9b = await printed(S.readPublication(noteFont.ids[0]));
  ok('PD9 PDF, a bigger size: the raised note number grows, the foot keeps its own; a font on a note\'s words travels', marks.includes(16) && marks.includes(8) && runsOf(d9).some((r) => r.size === 10) && embedded(d9b, 'Arimo'), [marks, runsOf(d9b).map((r) => [r.text, r.family])]);
  ok('PD8 PDF, her Index: its page numbers are those of the file as she formats it', i0.at === i0.said && i8.at === i8.said && i8.at > i0.at, [i0, i8]);
  // ---- the Web Page
  const QUOTE = 'First of the lines, long enough to fill a line of its own on a page and so to be justified.\nSecond of the lines.\n\n> A quoted line of hers.\n\nAfter it.';
  const webDoc = make(null, [{ name: 'Introduction', text: QUOTE, settings: { face: { name: 'EB Garamond', generic: 'serif', source: 'bundled' } } }, { name: 'Keepers', text: P2 }]);
  const webBody = (format) => S.publicationFile(dressed(S.readPublication(webDoc.ids[0]), format), 'html', null).content;
  const bodyOf = (s) => s.slice(s.indexOf('<body>'));
  const plainWeb = bodyOf(S.publicationFile(S.readPublication(webDoc.ids[0]), 'html', null).content);
  const h1x = bodyOf(webBody({}));
  ok('WW1 Web page, nothing picked: as before (her Page\'s face and born size never go)', h1x === plainWeb && !/font-family|font-size|text-align:justify|text-indent:\.5in|<div/.test(h1x), h1x.slice(0, 600));
  const h2x = await S.webPage(dressed(S.readPublication(webDoc.ids[0]), { face: 'Lora', size: 14, page: { lineSpacing: 2 } }), null);
  ok('WW2 Web page, her face, size and line spacing around all of it, and Lora\'s letters in the file', /<body>\n<div style="font-family:'Lora', 'Lora Variable', serif;font-size:14pt;line-height:2.3">/.test(h2x?.content ?? '') && /@font-face\{font-family:'Lora';font-weight:400;font-style:normal;src:url\(data:font\/woff;base64,d09GR/.test(h2x.content) && (h2x.content.match(/@font-face/g) ?? []).length === 8, (h2x?.content ?? '').slice(0, 300));
  const h3x = bodyOf(webBody({ justify: true, firstLine: true }));
  const indented = (t) => new RegExp(`<p style="text-align:justify;text-indent:\\.5in;margin:0">${t}`).test(h3x);
  // SUPERSEDED (EXPORT, Dec 26, the same): the line as it stood:
  //> ok('WW3 Web page, justified with first lines in: each of her lines its own paragraph; the quote justified, not indented; the last keeps its room', indented('First of the lines') && /<p style="text-align:justify;text-indent:\.5in;margin:0">Second of the lines\.<\/p>/.test(h3x) && /<blockquote><p style="text-align:justify">A quoted line/.test(h3x.replace(/\n/g, '')) && /<p style="text-align:justify;text-indent:\.5in;margin:0 0 1em">After it\./.test(h3x) && !/<br>/.test(h3x) && !/<h[1-6][^>]*justify/.test(h3x), h3x.slice(0, 900));
  ok('WW3 Web page, justified with first lines in: each of her lines its own paragraph, the first after the name flush; the quote justified, not indented; the last keeps its room', /<p style="text-align:justify;text-indent:0;margin:0">First of the lines/.test(h3x) && /<p style="text-align:justify;text-indent:\.5in;margin:0">Second of the lines\.<\/p>/.test(h3x) && /<blockquote><p style="text-align:justify">A quoted line/.test(h3x.replace(/\n/g, '')) && /<p style="text-align:justify;text-indent:\.5in;margin:0 0 1em">After it\./.test(h3x) && !/<br>/.test(h3x) && !/<h[1-6][^>]*justify/.test(h3x), h3x.slice(0, 900));
  const h4x = bodyOf(webBody({ firstLine: false }));
  ok('WW4 Web page, room between: no first line in, room between her lines', /<p style="text-indent:0;margin:0 0 1em">First of the lines/.test(h4x) && /<p style="text-indent:0;margin:0 0 1em">Second of the lines/.test(h4x) && !/text-indent:\.5in/.test(h4x), h4x.slice(0, 500));
  const h5x = bodyOf(webBody({ nameAt: 'center' }));
  const h5y = bodyOf(webBody({ bare: true, ownPage: true }));
  const collected = S.readPublication(webDoc.ids[0]);
  const h5z = bodyOf(S.publicationFile({ ...collected, parts:collected.parts.map((p) => ({ ...p, ownPage: true })) }, 'html', null).content);
  const breaks = /break-before:page/g;
  ok('WW5 Web page, names centred; bare: none; each Section on its own page when printed, only where she picked it', /<h2 style="text-align:center">Introduction<\/h2>/.test(h5x) && !/break-before/.test(h5x) && !/<h2/.test(h5y) && (h5y.match(breaks) ?? []).length === 1 && h5y.indexOf('break-before:page') > h5y.indexOf('After it') && h5y.indexOf('break-before:page') < h5y.indexOf('The record') && !/break-before/.test(h5z), [h5x.slice(0, 200), h5y.slice(0, 900), h5z.slice(0, 200)]);

  // ---- the E-Book
  const bookOf = async (format) => S.epubBytes(dressed(S.readPublication(webDoc.ids[0]), format), null, null, null, 'Keeping the Light');
  const inBook = (b, name) => partOf(b, name);
  const eb0 = await bookOf({}), ebp = await S.epubBytes(S.readPublication(webDoc.ids[0]), null, null, null, 'Keeping the Light');
  ok('EB1 E-book, nothing picked: its style and words as before', inBook(eb0, 'EPUB/style.css') === inBook(ebp, 'EPUB/style.css') && inBook(eb0, 'EPUB/s001.xhtml') === inBook(ebp, 'EPUB/s001.xhtml') && !/font-family/.test(inBook(eb0, 'EPUB/style.css') ?? '') && !inBook(eb0, 'EPUB/fonts/f1.woff'), inBook(eb0, 'EPUB/style.css'));
  const eb2 = await bookOf({ face: 'Lora', size: 14, page: { lineSpacing: 2 }, firstLine: true, nameAt: 'center' });
  const ebCss = inBook(eb2, 'EPUB/style.css') ?? '', ebS1 = inBook(eb2, 'EPUB/s001.xhtml') ?? '', ebOpf = inBook(eb2, 'EPUB/package.opf') ?? '';
  // SUPERSEDED (EXPORT, Dec 26, the same): the line as it stood:
  //> ok('EB2 E-book, her picks: the face\'s files in the book and its manifest, size and spacing relative, the paragraphs as on the web page', /body\{font-family:'Lora', 'Lora Variable', serif;font-size:1\.167em;line-height:2\.3\}/.test(ebCss) && /@font-face\{font-family:'Lora';font-weight:400;font-style:normal;src:url\(fonts\/f1\.woff\)/.test(ebCss) && /href="fonts\/f8\.woff" media-type="font\/woff"/.test(ebOpf) && !!inBook(eb2, 'EPUB/fonts/f1.woff') && /<h1 style="text-align:center">Introduction<\/h1>/.test(ebS1) && /<p style="text-indent:\.5in;margin:0">First of the lines/.test(ebS1), [ebCss.slice(0, 500), ebS1.slice(0, 600)]);
  ok('EB2 E-book, her picks: the face\'s files in the book and its manifest, size and spacing relative, the paragraphs as on the web page', /body\{font-family:'Lora', 'Lora Variable', serif;font-size:1\.167em;line-height:2\.3\}/.test(ebCss) && /@font-face\{font-family:'Lora';font-weight:400;font-style:normal;src:url\(fonts\/f1\.woff\)/.test(ebCss) && /href="fonts\/f8\.woff" media-type="font\/woff"/.test(ebOpf) && !!inBook(eb2, 'EPUB/fonts/f1.woff') && /<h1 style="text-align:center">Introduction<\/h1>/.test(ebS1) && /<p style="text-indent:0;margin:0">First of the lines/.test(ebS1) && /<p style="text-indent:\.5in;margin:0">Second of the lines/.test(ebS1), [ebCss.slice(0, 500), ebS1.slice(0, 600)]);
  done();
} catch (e) {
  ok('the check ran to its end', false, String((e && e.stack) || e));
  done();
}
