// MLA, APA AND CHICAGO TO THE LETTER (EXPORT; Fable, Dec 25, 8:03 pm, on Nick's ruling of Nov 20: "MLA: her last name and the page number at top right; the heading block at the top of page 1; title centred;
// no title page. APA: the page number at top right on every page; a Title Page. Chicago: the page number at top right; a Title Page"; "the title is centred and not bold in MLA; a first line stands half an inch
// in; MLA's header is her surname and the number"; "with a guide chosen the PDF is set in a serif near Times, 12 pt ... without a guide it stays as ruled Dec 2").
//   GD1  MLA, Word: the heading block first and unnamed, her title under it centred and not bold, each paragraph half an inch in with no space after, "Works Cited" centred, "Student" and the number at top right
//   GD2  MLA, PDF: the same, in the Times face, double spaced as Word sets it
//   GD3  APA, Word and PDF: the Title Page as she filled it, the title bold over the first page of text, "Abstract" and "References" centred, the abstract not indented
//   GD4  Chicago: no number on the Title Page, the numbers running on after it
//   GD5  with no guide the files are as they were: the PDF in Times New Roman since Dec 26, no indent, the file's title as a heading
//   GD6  her Word file comes back as the same Sections, her single new lines still single
//   GD7  Header typed: it stands for the surname
// Run: node scripts/harness/export-guides-dec25.mjs  (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 700)}]`}`); };
const done = () => { console.log(fails ? `\nEXPORT-GUIDES-DEC25 VERIFY: FAIL - ${fails}/${count} failed` : `\nEXPORT-GUIDES-DEC25 VERIFY: PASS (${count} checks)`); process.exit(fails ? 1 : 0); };

const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));
try {
  const res = await build({
    stdin: {
      contents: [
        "export * from './store/persistence';",
        "export { readPublication, publicationPrint } from './reorg/publishing';",
        "export { publicationText } from './reorg/publishingText';",
        "export { proseDocx } from './store/proseDocx';",
        "export { readDocx } from './store/importFile/docx';",
        "export { planImport } from './store/importFile/plan';",
        "export { makeFile } from './store/importFile/make';",
        "export { framesOf, framed } from './components/usePageBreaks';",
        "export { paginate } from './store/pageBreaks';",
        "export * as notes from './store/pageNotes';",
        "export { docRun, dressFor } from './store/pageMeasure';",
        "export { applyStyleGuide } from './reorg/docKindActs';",
        "export { partsOfDoc } from './reorg/parts';",
        "export { softDeleteEntry } from './store/persistence';",
        "export { paragraphUnits } from './store/pageBreaks';",
        "export { layoutText } from './store/titleTemplates';",
        "export { holds } from './components/usePageBreaks';",
      ].join('\n'),
      resolveDir: SRC, loader: 'ts',
    },
    bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' },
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
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, setTimeout, clearTimeout };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, documentElement: { getAttribute: () => null } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
  globalThis.fetch = async (file) => ({ ok: true, arrayBuffer: async () => { const b = fs.readFileSync(file); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } });
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  const S = m.exports;
  const { parseXml } = await import('../mini-xml.mjs');

  const BLOCK = ['Ada Student', 'Professor Reyes', 'HIST 210', '25 December 2026'].join('\n');
  const P1 = 'Lighthouse keepers in the nineteenth century were paid badly and watched closely, yet many of them stayed for decades at their posts.';
  const P2 = 'The record shows that the work gave a household, a fuel allowance, and a standing in the town that wages alone did not.';
  const P3 = 'Few left of their own accord.';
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
    // (PRESETS-B, Dec 27: a guide picked brings its first page where there is none; these fixtures say their own pages, so it is taken away again)
    for (const extra of S.partsOfDoc(doc.id)) if (!ids.includes(extra.id)) S.softDeleteEntry(extra.id);
    return { doc, ids };
  };
  const mla = (extra = {}) => make('mla', [
    { name: 'Heading Block', text: BLOCK, ...extra },
    { name: 'Introduction', text: `${P1}\n${P2}\n\n${P3}`, ...extra },
    { name: 'Works Cited', text: LIST, template: 'bibliography', ...extra },
  ]);
  const apa = () => make('apa', [
    { name: 'Title Page', text: S.layoutText('apa-student', { title: 'Keeping the Light', author: 'Ada Student', affiliation: 'Harbor College', date: 'December 25, 2026' }), template: 'title' },
    { name: 'Abstract', text: P2 },
    { name: 'Introduction', text: P1 },
    { name: 'References', text: LIST, template: 'bibliography' },
  ]);
  const chicago = () => make('chicago', [
    { name: 'Title Page', text: S.layoutText('chicago', { title: 'Keeping the Light', name: 'Ada Student', course: 'HIST 210' }), template: 'title' },
    { name: 'Introduction', text: P1 },
    { name: 'Bibliography', text: LIST, template: 'bibliography' },
  ]);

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
    text: p.replace(/<w:br\/>/g, '\n').replace(/<[^>]+>/g, ''), center: /<w:jc w:val="center"\/>/.test(p), bold: /<w:b\/>/.test(p) || (/<w:pStyle w:val="Heading/.test(p) && !/<w:b w:val="0"\/>/.test(p)), heading: /<w:pStyle w:val="Heading/.test(p),
    indent: /<w:ind [^>]*w:firstLine="720"/.test(p), close: /<w:spacing [^>]*w:after="0"/.test(p), hang: /<w:ind [^>]*w:hanging="720"/.test(p), breaks: /<w:pageBreakBefore\/>/.test(p),
  }));
  const word = (pub) => { const bytes = S.proseDocx(pub.title, pub.parts, null); const xml = partOf(bytes, 'word/document.xml'); const heads = [...Buffer.from(bytes).toString('latin1').matchAll(/word\/header\d+\.xml/g)].length; return { bytes, paras: parasOf(xml), heads: [1, 2, 3].map((n) => partOf(bytes, `word/header${n}.xml`)).filter(Boolean), xml }; };
  const para = (w, text) => w.paras.find((p) => p.text.trim() === text) ?? w.paras.find((p) => p.text.includes(text));
  const at = (w, text) => w.paras.findIndex((p) => p.text.includes(text));
  const print = async (pub) => (await S.publicationPrint(pub, null))?.pages ?? [];
  const run = (page, text) => page?.runs.find((r) => r.text.includes(text));
  const TOP_Y = 711, WIDE = 27.6;   // the first line of a one-inch margin, and Word's double line in Times at 12 pt

  const ml = mla();
  const mPub = S.readPublication(ml.ids[0]);
  const w = word(mPub);
  ok('GD1 MLA Word: the heading block is first, with no "Heading Block" over it, and her title stands under it', !w.paras.some((p) => p.text.trim() === 'Heading Block') && at(w, 'Ada Student') >= 0 && at(w, 'Ada Student') < at(w, 'Keeping the Light') && at(w, 'Keeping the Light') < at(w, 'Lighthouse'), w.paras.slice(0, 6).map((p) => p.text));
  const t = para(w, 'Keeping the Light');
  ok('GD1b MLA Word: the title centred and not bold, not a heading', !!t && t.center && !t.bold && !t.heading, t);
  const body = [P1, P2, P3].map((x) => para(w, x));
  ok('GD1c MLA Word: each paragraph starts half an inch in, with no space after it; the heading block does not', body.every((p) => p && p.indent && p.close) && !para(w, 'Ada Student')?.indent && !para(w, 'Professor Reyes')?.indent, body.concat([para(w, 'Ada Student')]));
  const cited = para(w, 'Works Cited');
  ok('GD1d MLA Word: "Works Cited" centred and not bold, its entries hung and not indented', !!cited && cited.center && !cited.bold && !!para(w, 'Keeper at Night')?.hang && !para(w, 'Keeper at Night')?.indent, [cited, para(w, 'Keeper at Night')]);
  ok('GD1e MLA Word: "Student" and the page number, at the top right', w.heads.some((h) => /<w:jc w:val="right"\/>.*>Student <\/w:t>.*PAGE/s.test(h)), w.heads);

  const pages = await print(mPub);
  const p1 = pages[0];
  ok('GD2 MLA PDF: in the Times face', !!p1 && /Tinos|Times/.test(p1.family ?? ''), p1?.family);
  ok('GD2b MLA PDF: the header "Student 1" at the top right, on every page', !!run(p1, 'Student 1') && run(p1, 'Student 1').y > TOP_Y && run(p1, 'Student 1').x > 420 && pages.every((pg, i) => !!run(pg, `Student ${i + 1}`)), pages.map((pg) => pg.runs.slice(-2).map((r) => `${Math.round(r.x)},${Math.round(r.y)} ${r.text}`)));
  const nameRun = run(p1, 'Ada Student'), titleRun = run(p1, 'Keeping the Light'), first = run(p1, 'Lighthouse'), second = run(p1, 'keepers') ;
  const lines = p1?.runs.filter((r) => r.x === 72 || Math.abs(r.x - 108) < 0.5) ?? [];
  ok('GD2c MLA PDF: the heading block at the top, the title centred under it, double spaced', !!nameRun && !!titleRun && Math.abs(nameRun.y - TOP_Y) < 1 && Math.abs(nameRun.x - 72) < 0.5 && titleRun.y < nameRun.y - 3 * WIDE && titleRun.x > 200 && titleRun.fonts[0] === 0, [nameRun, titleRun]);
  ok('GD2d MLA PDF: a first line half an inch in, the next line at the margin', !!first && Math.abs(first.x - 108) < 0.5 && lines.some((r) => Math.abs(r.x - 72) < 0.5 && r.y === first.y - WIDE), lines.map((r) => `${Math.round(r.x)},${Math.round(r.y)} ${r.text.slice(0, 20)}`));

  const a = apa();
  const aPub = S.readPublication(a.ids[0]);
  const aw = word(aPub);
  const aTitle = aw.paras.flatMap((p) => p.text.split('\n').map((line) => ({ ...p, line }))).filter((p) => p.line.trim() === 'Keeping the Light');   // (a Title Page's lines share a paragraph)
  ok('GD3 APA Word: her Title Page as she filled it, then the title again, bold and centred, over the first page of text', aTitle.length === 2 && aTitle.every((p) => p.center && p.bold) && aTitle[1].breaks && at(aw, 'Abstract') > at(aw, 'December 25'), aTitle);
  ok('GD3b APA Word: "Abstract" and "References" centred and bold; the abstract not indented, the text indented', !!para(aw, 'Abstract')?.center && !!para(aw, 'References')?.center && para(aw, 'References')?.bold && !para(aw, P2)?.indent && !!para(aw, P1)?.indent, [para(aw, 'Abstract'), para(aw, 'References'), para(aw, P2), para(aw, P1)]);
  const aPages = await print(aPub);
  ok('GD3c APA PDF: in Times; page 1 her Title Page numbered 1; the abstract alone on page 2; page 3 opens with the title, then "Introduction"', /Tinos|Times/.test(aPages[0]?.family ?? '') && !!run(aPages[0], 'Ada Student') && !!aPages[0]?.runs.some((r) => r.text === '1') && !!run(aPages[1], 'Abstract') && !run(aPages[1], 'Lighthouse') && !run(aPages[1], 'Keeping the Light') && !!run(aPages[2], 'Keeping the Light') && Math.abs(run(aPages[2], 'Keeping the Light').y - TOP_Y) < 1 && run(aPages[2], 'Introduction').y < TOP_Y && aPages.length === 4, aPages.map((pg) => pg.runs.slice(0, 3).map((r) => `${Math.round(r.y)} ${r.text.slice(0, 20)}`)));

  const c = chicago();
  const cPub = S.readPublication(c.ids[0]);
  const cPages = await print(cPub);
  ok('GD4 Chicago PDF: no number on the Title Page, and the first page of text is 2', !cPages[0]?.runs.some((r) => r.text === '1') && !!cPages[1]?.runs.some((r) => r.text === '2'), cPages.map((pg) => pg.runs.slice(-2).map((r) => r.text)));
  const cw = word(cPub);
  ok('GD4b Chicago Word: the same: the Title Page\'s own head is empty', cw.heads.some((h) => !/PAGE/.test(h)) && cw.heads.some((h) => /PAGE/.test(h)), cw.heads);

  const plain = make(null, [{ name: 'Introduction', text: `${P1}\n\n${P3}` }]);
  const pPub = S.readPublication(plain.ids[0]);
  const pw = word(pPub);
  const pPages = await print(pPub);
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:08 am: "the PDF's plain face is Times New Roman, as the Word file's is"):
  //> ok('GD5 with no guide the files are as they were', !pPages[0]?.family && !para(pw, P1)?.indent && !para(pw, P1)?.close && !!para(pw, 'Keeping the Light')?.heading, [pPages[0]?.family ?? 'courier', para(pw, P1), para(pw, 'Keeping the Light')]);
  ok('GD5 with no guide the files are as they were, the PDF in Times New Roman', /Tinos/.test(pPages[0]?.family ?? '') && !para(pw, P1)?.indent && !para(pw, P1)?.close && !!para(pw, 'Keeping the Light')?.heading, [pPages[0]?.family ?? 'courier', para(pw, P1), para(pw, 'Keeping the Light')]);

  const read = await S.readDocx(new Uint8Array(w.bytes), { parse: parseXml });
  const into = S.createBinder('Where it comes back');
  const plan = S.planImport(read, 'some-other-name.docx');
  const got = await S.makeFile(plan, into.id, 'manuscript', async () => {});
  const back = got.entryIds.map((id) => S.getJournalEntry(id));
  ok('GD6 her Word file comes back as the same three Sections and the file\'s title', JSON.stringify(back.map((e) => e.pageSettings?.name ?? null)) === JSON.stringify(['Heading Block', 'Introduction', 'Works Cited']) && plan.title === 'Keeping the Light', { names: back.map((e) => e.pageSettings?.name), title: plan.title });
  ok('GD6b her heading block and her new lines as she had them', back[0]?.text === BLOCK && back[1]?.text === `${P1}\n${P2}\n\n${P3}`, [back[0]?.text, back[1]?.text]);

  const typed = mla({ settings: { headers: { on: true, text: 'Student-Reyes' } } });
  S.applyStyleGuide(typed.ids[0], 'mla');
  for (const id of typed.ids) { const e = S.getJournalEntry(id); S.saveJournalEntry({ ...e, pageSettings: { ...e.pageSettings, headers: { on: true, text: 'Student-Reyes' } } }); }
  const typedPub = S.readPublication(typed.ids[0]);
  const tPages = await print(typedPub);
  ok('GD7 a Header she typed stands for the surname', !!run(tPages[0], 'Student-Reyes 1') && !run(tPages[0], 'Student 1'), tPages[0]?.runs.slice(-3).map((r) => r.text));

  const junior = mla();
  S.saveJournalEntry({ ...S.getJournalEntry(junior.ids[0]), text: BLOCK.replace(BLOCK.split('\n')[0], 'Jordan Reyes, Jr.') });
  S.applyStyleGuide(junior.ids[0], 'mla');
  const jPages = await print(S.readPublication(junior.ids[0]));
  ok('GD7b her surname is the last name on the line, past Jr.', !!run(jPages[0], 'Reyes 1'), jPages[0]?.runs.slice(-3).map((r) => r.text));

  // GD10: a Page or Doc with no name of its own (title null) under MLA with a heading block: her words go out, with no title and no "null"
  S.saveJournalEntry({ id: 'alone', text: BLOCK + '\n\n' + P1, pageType: 'page', origin: 'loose', source: 'page', createdAt: '2026-12-25T00:00:00.000Z', updatedAt: '2026-12-25T00:00:00.000Z', pageSettings: { name: 'Heading Block' } });
  S.applyStyleGuide('alone', 'mla');
  const nPub = S.readPublication('alone');
  let nWord = null, nPdf = null, nErr = null;
  try { nWord = word(nPub); nPdf = await print(nPub); } catch (e) { nErr = String(e).slice(0, 200); }
  const nText = nPdf ? nPdf.flatMap((p) => p.runs.map((r) => r.text)).join(' ') : '';
  ok('GD10 an unnamed MLA Page with a heading block goes out: her words, no title, no "null"', !nErr && nPub.title === null && nText.includes('Lighthouse') && !nText.includes('null') && !nWord.xml.includes('>null<'), { nErr, title: nPub.title, nText: nText.slice(0, 200) });

  // GD8: a list of sources typed a line each: every entry hangs by itself in Word (one paragraph each), and comes back a line each
  const TWO = 'Bell, Ada. *The Keeper at Night*. Harbor Press, 1998.\nNorth, Ruth. *Lamps and Ledgers*. Coastal Press, 2003.';
  const listed = make('mla', [{ name: 'Introduction', text: P1 }, { name: 'Works Cited', text: TWO, template: 'bibliography' }]);
  S.saveJournalEntry({ ...S.getJournalEntry(listed.ids[1]), text: TWO });   // (as typed on the Page, a line each)
  const lw = word(S.readPublication(listed.ids[0]));
  const entries = ['Keeper at Night', 'Lamps and Ledgers'].map((x) => para(lw, x));
  const lread = await S.readDocx(new Uint8Array(lw.bytes), { parse: parseXml });
  const linto = S.createBinder('Listed again');
  const lgot = await S.makeFile(S.planImport(lread, 'listed.docx'), linto.id, 'manuscript', async () => {});
  const lback = lgot.entryIds.map((id) => S.getJournalEntry(id)).find((e) => e.pageSettings?.name === 'Works Cited');
  ok('GD8 two entries on two lines: two paragraphs, each hung; they come back as her two entries', entries[0] !== entries[1] && entries.every((e) => e && e.hang && !e.indent) && (lback?.text ?? "").split(/\n+/).join("\n") === TWO, [entries, lback?.text]);

  ok('GD8b Word: the book\'s title in an entry is italic', /<w:i\/>(?:(?!<\/w:r>).)*<w:t[^>]*>The Keeper at Night</.test(lw.xml), lw.xml.slice(lw.xml.indexOf('Bell, Ada') - 200, lw.xml.indexOf('Bell, Ada') + 300));

  const lhtml = S.readPublication(listed.ids[0]).parts[1].html;
  ok('GD8c and so is the web page (EPUB, HTML): the title italic, an entry to a paragraph', /<(em|i)>The Keeper at Night<\/\1>/.test(lhtml) && (lhtml.match(/<p>/g) ?? []).length === 2, lhtml);

  // GD11: Chicago's Bibliography is one-spaced, a blank line between its entries (Turabian), where her text is double; MLA's and APA's lists stay double
  const LONG = 'Bell, Ada. *The Keeper at Night: A Long Account of the Lighthouse Service on the Northern Coast from 1840 to 1900*. Harbor Press, 1998.\nNorth, Ruth. *Lamps and Ledgers*. Coastal Press, 2003.';
  const listOf = (guide, name) => make(guide, [{ name: 'Introduction', text: P1 }, { name, text: LONG, template: 'bibliography' }]);
  const chL = listOf('chicago', 'Bibliography'), mlL = listOf('mla', 'Works Cited');
  for (const d of [chL, mlL]) S.saveJournalEntry({ ...S.getJournalEntry(d.ids[1]), text: LONG });
  const chW = word(S.readPublication(chL.ids[0])), mlW = word(S.readPublication(mlL.ids[0]));
  const paraXml = (xml, has) => (xml.match(/<w:p>.*?<\/w:p>|<w:p\s.*?<\/w:p>/gs) ?? []).find((p) => p.replace(/<[^>]+>/g, '').includes(has)) ?? '';
  const spacingOf = (xml) => (/<w:spacing [^>]*\/>/.exec(xml) ?? [''])[0];
  const [c1, c2, cText, m1] = [paraXml(chW.xml, 'Bell, Ada'), paraXml(chW.xml, 'North, Ruth'), paraXml(chW.xml, 'Lighthouse'), paraXml(mlW.xml, 'Bell, Ada')].map(spacingOf);
  ok('GD11 Chicago Word: each entry one-spaced with a line above it; her text double; MLA\'s list double', [c1, c2].every((x) => /w:line="240"/.test(x) && /w:before="276"/.test(x) && /w:after="0"/.test(x)) && /w:line="480"/.test(cText) && /w:line="480"/.test(m1) && !/w:before=/.test(m1), { c1, c2, cText, m1 });
  const chPages = await print(S.readPublication(chL.ids[0]));
  const listPage = chPages[chPages.length - 1];
  const yOf = (page, has) => page.runs.find((r) => r.text.includes(has))?.y;
  const ys = [...new Set((listPage?.runs ?? []).filter((r) => r.y <= yOf(listPage, 'Bibliography') && r.y > 100).map((r) => Math.round(r.y * 10) / 10))].sort((a, b) => b - a);
  const gaps = ys.slice(1).map((y, i) => Math.round((ys[i] - y) * 10) / 10);
  ok('GD11b Chicago PDF: two blank lines under "Bibliography", a wrapped entry\'s lines one-spaced, a blank line before the next entry', JSON.stringify(gaps) === JSON.stringify([41.4, 13.8, 27.6]), { ys, gaps });
  const chRun = S.docRun(chL.ids[0]), chFrames = S.framesOf(chRun.title, chRun.parts, chRun.parts.map((p) => p.text));
  const units = S.framed({ lines: ['a', 'b'], units: [{ h: 18, n: 1, starts: [0], base: 0 }, { h: 18, n: 1, starts: [0], base: 2 }] }, chFrames[1]);
  const listDress = S.dressFor(chRun.parts[1]), textDress = S.dressFor(chRun.parts[0]);
  ok('GD11c the count: the list is measured one-spaced, with a blank line above each entry', listDress.lineHeight * 2 === textDress.lineHeight && units.length === 2 && Math.abs(units[1].before - listDress.lineHeight * listDress.sizePx) < 0.01 && Math.abs(units[0].lead - 3 * units[1].before) < 0.01 && units.every((u) => !u.hang), { listDress, textDress, units });

  const chRead = await S.readDocx(new Uint8Array(chW.bytes), { parse: parseXml });
  const chInto = S.createBinder('Chicago again');
  const chGot = await S.makeFile(S.planImport(chRead, 'again.docx'), chInto.id, 'manuscript', async () => {});
  const chBack = chGot.entryIds.map((id) => S.getJournalEntry(id)).find((e) => e.pageSettings?.name === 'Bibliography');
  ok('GD11d Chicago: her list comes back from Word an entry a line, as she had it', (chBack?.text ?? '').split(/\n+/).join('\n') === LONG, chBack?.text);

  // GD9: the count at the Page's foot follows the file (store/pageMeasure.ts, components/usePageBreaks.ts)
  const aRun = S.docRun(a.ids[0]), texts = aRun.parts.map((p) => p.text), frames = S.framesOf(aRun.title, aRun.parts, texts);
  const LINE = 2 * 1.15 * 12;
  const px = frames[2]?.lead ? frames[2].lead / LINE / 2 : 0;   // (the copy's px for a point)
  ok('GD9 the count, APA: a page each for her Title Page, the abstract, the text and the list; the title again and the heading are a line each', JSON.stringify(frames.map((f) => f.newPage)) === JSON.stringify([false, true, true, true]) && frames.every((f) => f.paper) && !!frames[2] && Math.abs(frames[2].lead - 2 * frames[3].lead) < 0.01 && px > 0, { newPage: frames.map((f) => f.newPage), lead: frames.map((f) => f.lead) });
  ok('GD9b her plain lines are indented in the count, not her Title Page, abstract or list', JSON.stringify(aRun.parts.map((p) => !!p.indent)) === JSON.stringify([false, false, true, false]), aRun.parts.map((p) => [p.name, !!p.indent, !!p.abstract, !!p.hang]));
  const mRun = S.docRun(ml.ids[0]), mFrames = S.framesOf(mRun.title, mRun.parts, mRun.parts.map((p) => p.text));
  ok('GD9c MLA: the heading block has no page of its own, and the title under it is one line', JSON.stringify(mFrames.map((f) => f.newPage)) === JSON.stringify([false, false, true]) && !!mRun.parts[0].blockHead && !mRun.parts[0].indent && Math.abs(mFrames[0].lead - mFrames[1].lead) < 0.01, { newPage: mFrames.map((f) => f.newPage), lead: mFrames.map((f) => f.lead) });
  const two = [{ h: 10, n: 1, starts: [0], base: 0 }, { h: 10, n: 1, starts: [0], base: 4 }];
  ok('GD9d each of her lines is a paragraph in the count, with no room between', S.paragraphUnits(['one', 'two'], two, 0, true).length === 2 && S.paragraphUnits(['one', 'two'], two, 12).length === 1, S.paragraphUnits(['one', 'two'], two, 0, true));
  const pRun = S.docRun(plain.ids[0]);
  ok('GD9e with no guide the count is as it was', pRun.parts.every((p) => !p.paper && !p.indent) && S.framesOf(pRun.title, pRun.parts, pRun.parts.map((p) => p.text)).every((f) => !f.paper), pRun.parts.map((p) => [p.paper, p.indent]));

  done();
} catch (err) {
  ok('the run', false, String(err && err.stack || err).slice(0, 900));
  done();
}
