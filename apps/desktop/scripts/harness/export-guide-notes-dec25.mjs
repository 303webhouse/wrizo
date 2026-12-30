// HER FOOTNOTES AND ENDNOTES UNDER A PAPER GUIDE (EXPORT; Fable, Dec 25, 9:44 pm: "Chicago's first line in half an inch and one-spaced; APA's and MLA's lists on a page of their own, "Notes"").
//   NT1  MLA, Word: "Notes" on its own page before Works Cited; the endnotes there, double-spaced, begun half an inch in, numbered 1, 2
//   NT2  MLA, PDF: the same
//   NT3  APA: "Footnotes" after References
//   NT4  Chicago: footnotes and endnotes one-spaced with a blank line between; "Notes" before the Bibliography; both kinds together: the endnotes keep i, ii
//   NT5  her Word file comes back with her endnotes as endnotes and nothing of the file's among her words
//   NT6  with no guide the files are as they were
//   NT7  the count at the Page's foot gives the notes their page
// Run: node scripts/harness/export-guide-notes-dec25.mjs  (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 700)}]`}`); };
const done = () => { console.log(fails ? `\nEXPORT-GUIDE-NOTES-DEC25 VERIFY: FAIL - ${fails}/${count} failed` : `\nEXPORT-GUIDE-NOTES-DEC25 VERIFY: PASS (${count} checks)`); process.exit(fails ? 1 : 0); };

const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));
try {
  const res = await build({
    stdin: {
      contents: [
        "export * from './store/persistence';",
        "export { readPublication, publicationPrint } from './reorg/publishing';",
        "export { publicationText } from './reorg/publishingText';",
        "export { proseDocx } from './store/proseDocx';",
        "export { trackedDoc } from './store/trackedDoc';",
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
  // Two endnotes on the introduction, the second long enough to wrap; a list of sources after it
  const LONG_NOTE = 'A second note, long enough to run on to another line, so that the spacing between its own lines and between one note and the next can be seen on the page.';
  const WITH = `${P1}[^e1]\n${P2}[^e2]\n\n[^e1]: Board minutes, 1881.\n[^e2]: ${LONG_NOTE}`;
  const noted = (guide, list = 'Works Cited', text = WITH) => make(guide, [{ name: 'Introduction', text }, ...(list ? [{ name: list, text: LIST, template: 'bibliography' }] : [])]);
  const sects = (xml) => (xml.match(/<w:sectPr>.*?<\/w:sectPr>/gs) ?? []).length;
  const partOfFile = (bytes, name) => partOf(bytes, name);
  const paraXml = (xml, has) => (xml.match(/<w:p>.*?<\/w:p>|<w:p\s.*?<\/w:p>/gs) ?? []).find((p) => p.replace(/<[^>]+>/g, '').includes(has)) ?? '';
  const texts = (w) => w.paras.map((p) => p.text.trim()).filter(Boolean);

  const mn = noted('mla');
  const mw = word(S.readPublication(mn.ids[0]));
  const mw_ = texts(mw);
  const mHead = paraXml(mw.xml, 'Notes');
  ok('NT1 MLA Word: "Notes" centred on a page of its own after her text and before Works Cited', mw_.indexOf('Notes') > mw_.findIndex((t) => t.includes('record shows')) && mw_.indexOf('Notes') < mw_.indexOf('Works Cited') && /<w:jc w:val="center"\/>/.test(mHead) && /<w:pageBreakBefore\/>/.test(mHead) && /<w:b w:val="0"\/>/.test(mHead), { mw_, mHead });
  const mSettings = partOfFile(mw.bytes, 'word/settings.xml'), mEnds = partOfFile(mw.bytes, 'word/endnotes.xml'), mStyles = partOfFile(mw.bytes, 'word/styles.xml');
  ok('NT1b MLA Word: the section ends at "Notes" and the endnotes print at a section\'s end, numbered 1, 2', /<w:sectPr>/.test(mHead) && /<w:endnotePr>(?:(?!<\/w:endnotePr>).)*<w:pos w:val="sectEnd"\/>/.test(mSettings) && !/lowerRoman/.test(mw.xml) && /<w:numFmt w:val="decimal"\/>/.test(mw.xml), { mHead, mSettings, sects: sects(mw.xml) });
  const enStyle = (/<w:style [^>]*w:styleId="EndnoteText">.*?<\/w:style>/s.exec(mStyles) ?? [''])[0];
  ok('NT1c MLA Word: the notes double-spaced, 12 pt, each begun half an inch in', /w:line="480"/.test(enStyle) && /<w:sz w:val="24"\/>/.test(enStyle) && (mEnds.match(/<w:ind w:firstLine="720"\/>/g) ?? []).length === 2, enStyle);

  const mPages = await print(S.readPublication(mn.ids[0]));
  const nPage = mPages.find((p) => p.runs.some((r) => r.text === 'Notes'));
  const nIndex = mPages.indexOf(nPage);
  // (a line's place is its baseline: a raised number, set small, is no line of its own)
  const yRuns = (page) => [...new Set((page?.runs ?? []).filter((r) => !(r.size < 9) && r.y < TOP_Y + 1 && r.y > 60).map((r) => Math.round(r.y * 10) / 10))].sort((a, b) => b - a);
  const gapsOf = (ys) => ys.slice(1).map((y, i) => Math.round((ys[i] - y) * 10) / 10);
  const startX = (page, text) => { const r = run(page, text); return r && Math.min(...page.runs.filter((q) => Math.abs(q.y - r.y) < 5).map((q) => q.x)); };
  ok('NT2 MLA PDF: page 2 is the notes, "Notes" at its head, Works Cited after it', mPages.length === 3 && nIndex === 1 && Math.abs(yRuns(nPage)[0] - TOP_Y) < 1 && !!run(mPages[2], 'Works Cited'), mPages.map((p) => p.runs.slice(0, 3).map((r) => r.text)));
  ok('NT2b MLA PDF: double-spaced, each note begun half an inch in; the marks are 1 and 2', gapsOf(yRuns(nPage)).every((g) => Math.abs(g - WIDE) < 0.2) && Math.abs(startX(nPage, 'Board') - 108) < 0.6 && Math.abs(startX(nPage, 'second note') - 108) < 0.6 && mPages[0].runs.some((r) => r.text === '1') && mPages[0].runs.some((r) => r.text === '2') && !mPages[0].runs.some((r) => r.text === 'ii'), { gaps: gapsOf(yRuns(nPage)), x: [startX(nPage, 'Board'), startX(nPage, 'second note')] });

  const an = noted('apa', 'References');
  const aw2 = word(S.readPublication(an.ids[0])), aw2_ = texts(aw2);
  const aHead = paraXml(aw2.xml, 'Footnotes');
  const aPages2 = await print(S.readPublication(an.ids[0]));
  // SUPERSEDED (EXPORT, Dec 25, 11:02 pm; Fable: "Under APA the page of notes after the References is headed 'Footnotes' (APA 7, 2.13)"). As it stood:
  // ok('NT3 APA: "Notes", bold, after References, in Word and on the last page of the PDF', aw2_.indexOf('Notes') > aw2_.indexOf('References') && /<w:pStyle w:val="Heading/.test(aHead) && !/<w:b w:val="0"\/>/.test(aHead) && !!run(aPages2[aPages2.length - 1], 'Notes') && !run(aPages2[aPages2.length - 1], 'References') && !/sectEnd/.test(partOfFile(aw2.bytes, 'word/settings.xml')), { aw2_, last: aPages2[aPages2.length - 1]?.runs.slice(0, 3) });
  ok('NT3b APA: "Footnotes", bold, after References, in Word and on the last page of the PDF', aw2_.indexOf('Footnotes') > aw2_.indexOf('References') && !aw2_.includes('Notes') && /<w:pStyle w:val="Heading/.test(aHead) && !/<w:b w:val="0"\/>/.test(aHead) && !!run(aPages2[aPages2.length - 1], 'Footnotes') && !run(aPages2[aPages2.length - 1], 'References') && !/sectEnd/.test(partOfFile(aw2.bytes, 'word/settings.xml')), { aw2_, last: aPages2[aPages2.length - 1]?.runs.slice(0, 3) });
  // her face and size picked in the Export window (reorg/docFormat.ts gives every part both and says she picked them): the notes' own head wears them too
  const picked = S.readPublication(an.ids[0]), worn = { ...picked, parts: picked.parts.map((x) => ({ ...x, face: 'Lora', size: 14, picked: { face: true, size: true } })) };
  const w9 = word(worn), p9 = await print(worn), h9 = paraXml(w9.xml, 'Footnotes'), r9 = p9.length ? run(p9[p9.length - 1], 'Footnotes') : null;
  ok('NT9 her picked face and size head the notes too, in Word and the PDF', /w:ascii="Lora"/.test(h9) && !/w:sz w:val="24"/.test(h9) && r9?.family === 'wz-pdf-lora' && r9?.size === 14, { word: h9.slice(0, 300), pdf: r9 });

  const FOOT = `${P1}[^1]\n${P2}[^2]\n${P3}[^e1]\n\n[^1]: Board minutes, 1881.\n[^2]: Another minute.\n[^e1]: ${LONG_NOTE}`;
  const cn = noted('chicago', 'Bibliography', FOOT);
  const cw2 = word(S.readPublication(cn.ids[0])), cStyles = partOfFile(cw2.bytes, 'word/styles.xml');
  const fnStyle = (/<w:style [^>]*w:styleId="FootnoteText">.*?<\/w:style>/s.exec(cStyles) ?? [''])[0], cEnStyle = (/<w:style [^>]*w:styleId="EndnoteText">.*?<\/w:style>/s.exec(cStyles) ?? [''])[0];
  ok('NT4 Chicago Word: footnotes and endnotes one-spaced with a line between; "Notes" before the Bibliography', /w:before="240"/.test(fnStyle) && !/w:line="480"/.test(fnStyle) && /w:before="276"/.test(cEnStyle) && /w:line="240"/.test(cEnStyle) && texts(cw2).indexOf('Notes') < texts(cw2).indexOf('Bibliography') && texts(cw2).indexOf('Notes') > 0, { fnStyle, cEnStyle, t: texts(cw2) });
  const cPages2 = await print(S.readPublication(cn.ids[0]));
  const first = cPages2[0], fy = yRuns({ runs: first.runs.filter((r) => r.y < 200) }), cNotes = cPages2.find((p) => p.runs.some((r) => r.text === 'Notes'));
  ok('NT4b Chicago PDF: at a page\'s foot a blank line between footnotes; on the Notes page a note one-spaced, begun half an inch in', JSON.stringify(gapsOf(fy)) === JSON.stringify([24]) && gapsOf(yRuns(cNotes)).some((g) => Math.abs(g - 13.8) < 0.2) && Math.abs(startX(cNotes, 'second note') - 108) < 0.6, { fy, gaps: gapsOf(yRuns(cNotes)), page: first.runs.filter((r) => r.y < 200) });
  ok('NT4c footnotes and endnotes together: the endnotes keep i, ii', /lowerRoman/.test(cw2.xml) && !!run(cPages2[0], 'i') && !!cPages2[0].runs.some((r) => r.text === '1'), null);

  // her changes shown (Track Changes): the same page of notes, once
  const tn = noted('mla'), tp = S.readPublication(tn.ids[0]);
  const older = tp.parts.map((x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === 'string' && ['md', 'txt', 'src'].includes(k) ? v.replace('paid badly', 'paid well') : v])));
  const tb = S.proseDocx(tp.title, tp.parts, null, null, null, [], undefined, null, { parts: older, merge: S.trackedDoc });
  const tx = partOf(tb, 'word/document.xml'), tt = parasOf(tx).map((x) => x.text.trim());
  ok('NT8 with Changes Shown: her change is marked, "Notes" stands once before Works Cited, the endnotes are 1, 2 at a section\'s end', /<w:(ins|del) /.test(tx) && tt.filter((t) => t === 'Notes').length === 1 && tt.indexOf('Notes') < tt.indexOf('Works Cited') && /<w:numFmt w:val="decimal"\/>/.test(tx) && /sectEnd/.test(partOf(tb, 'word/settings.xml') ?? ''), { tt });

  const read2 = await S.readDocx(new Uint8Array(mw.bytes), { parse: parseXml });
  const into2 = S.createBinder('Notes back');
  const got2 = await S.makeFile(S.planImport(read2, 'notes.docx'), into2.id, 'manuscript', async () => {});
  const back2 = got2.entryIds.map((id) => S.getJournalEntry(id));
  ok('NT5 her MLA file comes back as the same two Sections, her notes as endnotes, no "Notes" among her words', JSON.stringify(back2.map((e) => e.pageSettings?.name)) === JSON.stringify(['Introduction', 'Works Cited']) && back2[0].text.includes('[^e1]: Board minutes, 1881.') && back2[0].text.includes(`[^e2]: ${LONG_NOTE}`) && !back2.some((e) => /\bNotes\b/.test(e.text)), back2.map((e) => [e.pageSettings?.name, e.text]));

  const pn = noted(null);
  const pw2 = word(S.readPublication(pn.ids[0]));
  const pPages2 = await print(S.readPublication(pn.ids[0]));
  ok('NT6 with no guide the endnotes are as they were: i, ii, no "Notes" head, at the end of the file', !texts(pw2).includes('Notes') && /lowerRoman/.test(pw2.xml) && !/sectEnd/.test(partOfFile(pw2.bytes, 'word/settings.xml')) && pPages2[0].runs.some((r) => r.text === 'ii') && !pPages2.some((p) => p.runs.some((r) => r.text === 'Notes')), texts(pw2));

  // the count at the foot: the notes' page stands where the file puts it
  const nRun = S.docRun(mn.ids[0]);
  const nFrames = S.framesOf(nRun.title, nRun.parts, nRun.parts.map((p) => p.text));
  const line = { h: 20, n: 1, starts: [0], base: 0 };
  const runs = nFrames.map((f) => ({ units: [{ ...line }], H: f.H, newPage: f.newPage }));
  const withPage = S.notes.notesPage(nRun.parts, runs, [{ ...line }, { ...line }]);
  const paged = S.paginate(withPage);
  ok('NT7 the count, MLA: a page for the notes between her text and her list, and the list counted after it', withPage.length === 3 && runs.length === 2 && paged.total === 3 && paged.parts.length === 2 && paged.parts[1].before === 2, { n: withPage.length, paged });

  done();
} catch (err) {
  ok('the run', false, String(err && err.stack || err).slice(0, 900));
  done();
}
