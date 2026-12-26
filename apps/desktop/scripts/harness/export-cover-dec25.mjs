// A TITLE PAGE AND THE LIST OF SOURCES EACH STAND ON PAGES OF THEIR OWN, AND NO NAME IS PRINTED OVER A TITLE PAGE (EXPORT's student walk; Fable, Dec 25, 8:03 pm: "count and files together", "our own Word file
// must still come back in with its Sections: carry the name where a reader does not see it, and read it from there"). Browserless: the real store, publishing, writers, the Word reader and the importer, bundled.
//   CV1  publishing marks her Title Page and her list, and no other Section
//   CV2  Word: no "Title Page" and no file's title over the Title Page; the Section after it and the list each start a page
//   CV3  PDF: the Title Page alone on page 1, the list on a page of its own, and neither name printed over the Title Page
//   CV4  Markdown, plain text and the web page: no name over the Title Page
//   CV5  her Word file comes back as the same Sections, the Title Page a Title Page again under its own name (a long one, with letters past ASCII, too), and the file's title with it
//   CV6  the count: the same new pages, no line kept for a name that is not printed; endnotes do not stand on the list's page
//   CV7  with no Title Page the file's title still leads, and a list of sources as the only Section makes no blank page
//   CV8  her endnotes do not stand on the list's page
//   CV9  her Title Page's blank lines are kept: the title stands as far down its page as she put it, in both writers, and comes back so
//   CV10 a Title Page with nothing on it yet keeps its page (her Contents and the count give it one), with the file's title on it
// Run: node scripts/harness/export-cover-dec25.mjs  (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 700)}]`}`); };
const done = () => { console.log(fails ? `\nEXPORT-COVER-DEC25 VERIFY: FAIL - ${fails}/${count} failed` : `\nEXPORT-COVER-DEC25 VERIFY: PASS (${count} checks)`); process.exit(fails ? 1 : 0); };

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
        "export { docRun } from './store/pageMeasure';",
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

  const COVER = ['', '', '', '>< **Keeping the Light**', '>< ', '>< Ada Student', '>< Harbor College', '>< HIST 210', '>< Prof. Reyes', '>< December 25, 2026'].join('\n');
  const BODY = 'Lighthouse keepers in the nineteenth century were paid badly and watched closely, yet many of them stayed for decades.';
  const LIST = 'Bell, Ada. *The Keeper at Night*. Harbor Press, 1998.';
  const LONG = 'Cover Sheet — Keeping the Light, the keepers’ café edition';   // more than one bookmark's worth, and letters past ASCII
  const make = (sections, title = 'Keeping the Light') => {
    const doc = S.createBinder(title);
    const ids = sections.map((s, i) => {
      const page = S.createBinderPage(doc.id, 'manuscript');
      const e = S.getJournalEntry(page.id);
      S.saveJournalEntry({ ...e, text: s.text, orderIndex: i, pageSettings: { ...e.pageSettings, name: s.name, ...(s.template ? { template: s.template } : {}) } });
      return page.id;
    });
    return { doc, ids };
  };
  const paper = (coverName = 'Title Page') => make([
    { name: coverName, text: COVER, template: 'title' },
    { name: 'Why Keepers Stayed', text: BODY },
    { name: 'Conclusion', text: 'They stayed.' },
    { name: 'References', text: LIST, template: 'bibliography' },
  ]);

  const xmlOf = (bytes) => {
    const b = Buffer.from(bytes);
    for (let at = 0; at + 30 < b.length && b.readUInt32LE(at) === 0x04034b50;) {
      const size = b.readUInt32LE(at + 18), name = b.readUInt16LE(at + 26), extra = b.readUInt16LE(at + 28), from = at + 30 + name + extra;
      if (b.toString('utf8', at + 30, at + 30 + name) === 'word/document.xml') return b.toString('utf8', from, from + size);
      at = from + size;
    }
    return '';
  };
  const parasOf = (xml) => (xml.match(/<w:p>.*?<\/w:p>|<w:p\s.*?<\/w:p>|<w:p\/>/gs) ?? []).map((p) => ({ text: p.replace(/<[^>]+>/g, ''), breaks: /<w:pageBreakBefore\/>/.test(p) || /<w:br w:type="page"\/>/.test(p) }));
  const pagesOf = async (pub) => {
    const printed = await S.publicationPrint(pub, null);
    return (printed?.pages ?? []).map((pg) => pg.runs.map((r) => r.text).join(' ').replace(/\s+/g, ' ').trim());
  };
  const heads = (paras, words) => paras.filter((p) => p.text.trim() === words);

  const { ids } = paper();
  const pub = S.readPublication(ids[0]);
  const flags = pub.parts.map((p) => [p.titlePage ? 'title' : '', p.bare ? 'bare' : '', p.ownPage ? 'own' : '', p.endsPage ? 'ends' : ''].filter(Boolean).join('+'));
  ok('CV1 publishing marks her Title Page and her list, and no other Section', JSON.stringify(flags) === JSON.stringify(['title+bare+own+ends', '', '', 'own+ends']), flags);

  const bytes = S.proseDocx(pub.title, pub.parts, null);
  const paras = parasOf(xmlOf(bytes));
  const at = (words) => paras.findIndex((p) => p.text.includes(words));
  const first = paras.findIndex((p) => p.text.trim() !== '');
  ok('CV2 Word: nothing is printed over the Title Page: not its name, not the file\'s title as a heading', paras.length > 0 && heads(paras, 'Title Page').length === 0 && !!paras[first]?.text.includes('Ada Student') && heads(paras, 'Keeping the Light').length === 0 && paras.filter((p) => p.text.includes('Keeping the Light')).length === 1, paras.slice(0, 6).map((p) => p.text));
  const breaks = paras.filter((p) => p.breaks).map((p) => p.text.trim());
  ok('CV2b Word: the Section after the Title Page and the list each start a page, and nothing else does', JSON.stringify(breaks) === JSON.stringify(['Why Keepers Stayed', 'References']), { breaks });
  ok('CV2c Word: the list keeps its heading', heads(paras, 'References').length === 1 && at('Bell, Ada.') > at('References'), paras.slice(-4).map((p) => p.text));

  const pages = await pagesOf(pub);
  ok('CV3 PDF: the Title Page alone on page 1, the list on a page of its own', pages.length === 3 && pages[0].includes('Ada Student') && !pages[0].includes('Lighthouse') && pages[1].includes('Lighthouse') && pages[1].includes('They stayed.') && !pages[1].includes('Bell, Ada') && pages[2].includes('References') && pages[2].includes('Bell, Ada'), pages);
  ok('CV3b PDF: no name printed over the Title Page', !!pages[0] && !pages[0].includes('Title Page') && (pages[0].match(/Keeping the Light/g) ?? []).length === 1, pages[0]);

  const written = ['md', 'txt', 'html'].map((f) => S.publicationText(pub.title, pub.parts, f, null).content);
  ok('CV4 Markdown, plain text and the web page: no name over the Title Page', written.every((t) => t.includes('Ada Student') && !t.includes('Title Page') && (t.match(/Keeping the Light/g) ?? []).length === 1 && t.includes('References') && t.includes('Why Keepers Stayed')), written.map((t) => t.slice(0, 120)));

  const roundTrip = async (coverName) => {
    const made = paper(coverName);
    const it = S.readPublication(made.ids[0]);
    const read = await S.readDocx(new Uint8Array(S.proseDocx(it.title, it.parts, null)), { parse: parseXml });
    const plan = S.planImport(read, 'some-other-name.docx');
    const into = S.createBinder('Where it comes back');
    const got = await S.makeFile(plan, into.id, 'manuscript', async () => {});
    return { plan, entries: got.entryIds.map((id) => S.getJournalEntry(id)) };
  };
  const back = await roundTrip('Title Page');
  const names = back.entries.map((e) => e.pageSettings?.name ?? null);
  ok('CV5 her Word file comes back as the same four Sections, and with the file\'s title', JSON.stringify(names) === JSON.stringify(['Title Page', 'Why Keepers Stayed', 'Conclusion', 'References']) && back.plan.title === 'Keeping the Light', { names, title: back.plan.title });
  const cover = back.entries[0];
  ok('CV5b the Title Page is a Title Page again, with her lines centred as they were', cover?.pageSettings?.template === 'title' && cover.text.split('\n').filter((l) => l.trim()).every((l) => l.startsWith('>< ')) && cover.text.includes('>< Ada Student') && cover.text.includes('Keeping the Light') && !cover.text.includes('Title Page'), { template: cover?.pageSettings?.template, text: cover?.text });
  ok('CV5c no other Section is made a Title Page', back.entries.slice(1).every((e) => e.pageSettings?.template !== 'title'), back.entries.map((e) => e.pageSettings?.template ?? null));
  const long = await roundTrip(LONG);
  ok('CV5d a long name of her own, with letters past ASCII, comes back whole', long.entries[0]?.pageSettings?.name === LONG && long.entries[0]?.pageSettings?.template === 'title', long.entries[0]?.pageSettings);

  // CV9: her blank lines are where a Title Page puts things (store/titleTemplates.ts): the title some lines down, the name near the foot
  const linesOf = (xml) => (xml.match(/<w:p>.*?<\/w:p>|<w:p\s.*?<\/w:p>|<w:p\/>/gs) ?? []).flatMap((para) => para.split(/<w:br\/>/).map((x) => x.replace(/<[^>]+>/g, '')));
  const sheet = async (layout, fields) => {
    const made = make([{ name: 'Title Page', text: S.layoutText(layout, fields), template: 'title' }, { name: 'Why Keepers Stayed', text: BODY }]);
    const it = S.readPublication(made.ids[0]);
    const word = S.proseDocx(it.title, it.parts, null);
    const printed = await S.publicationPrint(it, null);
    const read = await S.readDocx(new Uint8Array(word), { parse: parseXml });
    const into = S.createBinder('Where it comes back');
    const got = await S.makeFile(S.planImport(read, 'some-other-name.docx'), into.id, 'manuscript', async () => {});
    return { lines: linesOf(xmlOf(word)), first: printed?.pages?.[0]?.runs ?? [], back: (S.getJournalEntry(got.entryIds[0])?.text ?? '').split('\n') };
  };
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:08 am: "the PDF's plain face is Times New Roman, as the Word file's is"), the line as it stood:
  //> const PITCH = 19.2, TOP_Y = 711;   // a new page's line spacing (1.6), and the first line of a one-inch margin
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:52 am: "the PDF takes her Page's own size and Word's heading sizes"): her Title Page stands at her 11 points, its blank lines too:
  //> const PITCH = 13.8 * 1.6, TOP_Y = 711;   // a new page's line in Times (13.8 pt at 12, times 1.6), and the first line of a one-inch margin
  const PITCH = 13.8 * 1.6 * 11 / 12, TOP_Y = 711;   // a new Page's line in Times at its 11 points, and the first line of a one-inch margin
  const yOf = (runs, words) => runs.find((r) => r.text.includes(words))?.y;
  const lineOf = (lines, words) => lines.findIndex((l) => l.includes(words));
  const apa = await sheet('apa-student', { title: 'Keeping the Light', author: 'Ada Student', affiliation: 'Harbor College', date: 'December 25, 2026' });
  ok('CV9 Word: an APA title stands three lines down, as her page has it', lineOf(apa.lines, 'Keeping the Light') === 3 && lineOf(apa.lines, 'Ada Student') === 5, apa.lines.slice(0, 9));
  ok('CV9b PDF: the same', Math.abs(yOf(apa.first, 'Keeping the Light') - (TOP_Y - 3 * PITCH)) < 1 && Math.abs(yOf(apa.first, 'Ada Student') - (TOP_Y - 5 * PITCH)) < 1, apa.first.map((r) => `${Math.round(r.y)} ${r.text}`));
  const chicago = await sheet('chicago', { title: 'Keeping the Light', name: 'Ada Student', course: 'HIST 210' });
  ok('CV9c Chicago: the title seven lines down and the name seven blank lines under it, in Word and in the PDF', lineOf(chicago.lines, 'Keeping the Light') === 7 && lineOf(chicago.lines, 'Ada Student') === 16 && Math.abs(yOf(chicago.first, 'Ada Student') - (TOP_Y - 16 * PITCH)) < 1, { lines: chicago.lines.slice(0, 20), pdf: chicago.first.map((r) => `${Math.round(r.y)} ${r.text}`) });
  ok('CV9d and her Word file gives the lines back where they were', lineOf(apa.back, 'Keeping the Light') === 3 && lineOf(chicago.back, 'Keeping the Light') === 7 && lineOf(chicago.back, 'Ada Student') === 16, { apa: apa.back, chicago: chicago.back });
  // CV10: a Title Page she has not filled yet is still the first page of her Doc (a new Poetry Collection, say)
  const bare = make([{ name: 'Title Page', text: '', template: 'title' }, { name: 'Why Keepers Stayed', text: BODY }]);
  const barePub = S.readPublication(bare.ids[0]);
  const barePages = await pagesOf(barePub);
  const bareParas = parasOf(xmlOf(S.proseDocx(barePub.title, barePub.parts, null)));
  ok('CV10 PDF: an empty Title Page keeps page 1, with the file\'s title on it and no name', barePages.length === 2 && barePages[0] === 'Keeping the Light' && barePages[1].includes('Why Keepers Stayed'), barePages);
  ok('CV10b Word: the same: one page break, before the Section after it', JSON.stringify(bareParas.filter((p) => p.breaks).map((p) => p.text.trim())) === JSON.stringify(['Why Keepers Stayed']) && heads(bareParas, 'Title Page').length === 0 && heads(bareParas, 'Keeping the Light').length === 1, bareParas.map((p) => `${p.breaks ? '/' : ''}${p.text}`));
  const bareRun = S.docRun(bare.ids[0]), bareTexts = bareRun.parts.map((p) => p.text);
  const bareFrames = S.framesOf(bareRun.title, bareRun.parts, bareTexts);
  ok('CV10c the count: it is a page', S.holds(bareRun.parts[0], '') && JSON.stringify(bareFrames.map((f) => f.newPage)) === JSON.stringify([false, true]), { holds: S.holds(bareRun.parts[0], ''), newPage: bareFrames.map((f) => f.newPage) });
  // (the walk of pages gives a page only to a part with a line: the empty sheet has one of no height)
  const oneRow = (t) => ({ lines: [t], units: [{ h: 20, n: 1, starts: [0], base: 0 }] });
  const walked = S.paginate(bareRun.parts.map((p, i) => ({ units: S.framed(oneRow(bareTexts[i] ? 'words' : ''), bareFrames[i]), H: bareFrames[i].H, newPage: bareFrames[i].newPage })));
  ok('CV10e the count walks two pages: her Section starts on the second', walked.total === 2 && walked.parts[1].before === 1, { total: walked.total, before: walked.parts.map((p) => p.before) });
  const bareBack = await (async () => { const read = await S.readDocx(new Uint8Array(S.proseDocx(barePub.title, barePub.parts, null)), { parse: parseXml }); const into = S.createBinder('Where it comes back'); const got = await S.makeFile(S.planImport(read, 'some-other-name.docx'), into.id, 'manuscript', async () => {}); return got.entryIds.map((id) => S.getJournalEntry(id)); })();
  ok('CV10d and it comes back: an empty Title Page, then the Section', JSON.stringify(bareBack.map((e) => [e.pageSettings?.name, e.pageSettings?.template ?? null, e.text])) === JSON.stringify([['Title Page', 'title', ''], ['Why Keepers Stayed', null, BODY]]), bareBack.map((e) => [e.pageSettings?.name, e.pageSettings?.template ?? null, e.text.slice(0, 40)]));
  const run = S.docRun(ids[0]);
  const texts = run.parts.map((p) => p.text);
  const frames = S.framesOf(run.title, run.parts, texts);
  const plain = S.framesOf(run.title, run.parts.map((p, i) => (i === 0 ? { ...p, titlePage: undefined, bare: undefined } : p)), texts);
  ok('CV6 the count: the same new pages', JSON.stringify(frames.map((f) => f.newPage)) === JSON.stringify([false, true, false, true]), frames.map((f) => f.newPage));
  ok('CV6b the count keeps no line on the Title Page for a name or a title that is not printed', frames[0].lead === 0 && plain[0].lead > 0, { lead: frames[0].lead, asNamed: plain[0].lead });
  const unit = [{ h: 10, n: 1, starts: [0], base: 0, hang: 0 }];
  const laid = (alone) => { const parts = [{ units: unit, H: 100, newPage: false }, { units: unit, H: 100, newPage: true }]; (S.notes.addEnds ?? (() => {}))(parts, 1, unit, alone); return S.paginate(parts).total; };
  ok('CV6c the count: endnotes do not stand on the list\'s page (and elsewhere follow the last words)', typeof S.notes.addEnds === 'function' && laid(true) === 3 && laid(false) === 2, { alone: laid(true), not: laid(false) });

  const noted = make([{ name: 'Why Keepers Stayed', text: `${BODY}[^e1]\n[^e1]: The logs are in the county archive.` }, { name: 'References', text: LIST, template: 'bibliography' }]);
  const notedPub = S.readPublication(noted.ids[0]);
  const plainPages = await pagesOf(notedPub);
  ok('CV7 with no Title Page the file\'s title still leads', plainPages[0]?.startsWith('Keeping the Light') && heads(parasOf(xmlOf(S.proseDocx(notedPub.title, notedPub.parts, null))), 'Keeping the Light').length === 1, plainPages);
  const endsAt = parasOf(xmlOf(S.proseDocx(notedPub.title, notedPub.parts, null)));
  ok('CV8 an endnote does not stand on the list\'s page: in the PDF it begins one, and in Word an empty paragraph begins the page its endnotes follow', plainPages.length === 3 && plainPages[2].includes('county archive') && !plainPages[1].includes('county archive') && endsAt[endsAt.length - 1]?.text === '' && !!endsAt[endsAt.length - 1]?.breaks, { plainPages, last: endsAt[endsAt.length - 1] });
  const alone = make([{ name: 'References', text: LIST, template: 'bibliography' }]);
  const alonePages = await pagesOf(S.readPublication(alone.ids[0]));
  ok('CV7b a list of sources as the only Section makes no blank page', alonePages.length === 1 && alonePages[0].includes('Bell, Ada'), alonePages);
} catch (e) {
  ok('the modules load and run', false, String((e && e.stack) || e).slice(0, 900));
}
done();
