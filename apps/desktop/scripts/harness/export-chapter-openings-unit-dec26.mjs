// CHAPTER OPENINGS (EXPORT, L124; Fable, Dec 26: "Chapter Openings: Plain · Drop Cap · Small Capitals. The first paragraph after a name that begins a page. Drop Cap: three lines deep, the text round it; a
// quotation mark that opens it goes down with its letter; never on a list, a quotation, a poem or a paragraph shorter than three lines. Small Capitals: the first few words, up to the first comma or six words.")
//   CO1  nothing picked: no frame, no small capitals, no drop class anywhere, in Word, the PDF, the Web Page or the e-book
//   CO2  Word, Drop Cap, each Section on a new page: a framed paragraph of each chapter's letter (its quotation mark with it), three of her lines deep, her paragraph going on from the next letter
//   CO3  Word, never on a quotation, a list, a short paragraph, one opening on a dash, a poem or an appendix
//   CO4  Word, no new pages: only the file's first chapter opens so
//   CO5  Word, Small Capitals: her first words up to the comma or six words, and no more
//   CO6  PDF, Drop Cap: her letter large, its foot on the third line's baseline, three lines set in beside it and the fourth at the margin, her words whole
//   CO7  PDF, never on a short paragraph, a quotation or a list
//   CO8  PDF, Small Capitals: her small letters drawn as capitals at three quarters, to the comma
//   CO9  Web Page: the class on each opening paragraph and its rule in the page; Small Capitals round her first words only; nothing of either when Plain
//   CO10 E-book: every chapter's first paragraph (each is a page there), the rule in its style sheet
//   CO11 the app's own Word file comes back with her paragraphs whole ("A ferry" keeps its space)
//   CO12 a submission is as it was
//   CO13 with no names printed (the row is gone) nothing opens so
//   CO14 This Project: a chapter under a Page's name opens so; the chapter that runs on does not
//   CO16 PDF, a first paragraph of two lines (Fable, Dec 26, 5:05 am): a cap two lines deep, its foot on the second, both lines set in; a paragraph of one line stays plain
//   CO17 Word, the same: a two-line frame at her size; one line none
//   CO18 the Web Page and the e-book, the same: a two-line class on it; one line none
//   CO19 Word: a hair of room at every cap's right, as the PDF has (a quarter of her size)
// Run: node scripts/harness/export-chapter-openings-unit-dec26.mjs  (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const done = () => { console.log(fails || count !== 19 ? `\nEXPORT-CHAPTER-OPENINGS-UNIT-DEC26 VERIFY: FAIL - ${fails} failed of ${count} (19 expected)` : `\nEXPORT-CHAPTER-OPENINGS-UNIT-DEC26 VERIFY: PASS (${count} checks)`); process.exit(fails || count !== 19 ? 1 : 0); };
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
        "export { formatted } from './reorg/docFormat';",
        "export { manuscript } from './store/submission';",
        "export { readDocx } from './store/importFile/docx';",
        "export { planImport } from './store/importFile/plan';",
        "export { readProject } from './reorg/publishProject';",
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
  const tinos = await Promise.all(['latin-400-normal', 'latin-ext-400-normal'].map(async (s) => S.readWoff(new Uint8Array(fs.readFileSync(path.join(DESKTOP, 'node_modules/@fontsource/tinos/files', `tinos-${s}.woff`))), 'Tinos')));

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
  const LONG = 'The ferry was late again, and nobody on the quay would say why the tide had turned so early that week. The boats sat low in the harbour while the gulls walked the wet stones and waited with everyone else for some word from the far side of the water. Nobody went home, and by dusk the whole quay smelled of wet rope and coffee.';
  const QUOTED = '“A light,” she said, and pointed past the breakwater to where the old lamp had burned every night for forty years and was burning still, though nobody had climbed its stairs since the winter the keeper went away and left the door unlocked behind him.';
  const AFERRY = 'A ferry horn sounded twice from the dark and the crowd on the quay turned together toward it, the way a field of grass leans when the wind comes over the hill, and stayed leaning there long after the sound had gone and the water had closed over its echo.';
  const story = make('Keeper', [
    ['The Fog', `${LONG}\n\nThe second paragraph of the fog, which opens as any other does.`],
    ['The Lamp', QUOTED],
    ['Low Water', AFERRY],
    ['Short Night', 'Too short to take one.'],
    ['Epigraph Night', `> ${AFERRY}\n\n${LONG}`],
    ['A List', `- ${AFERRY}\n\n${LONG}`],
    ['A Dash', `—${LONG}`],
    ['A Poem', `${AFERRY}`, { menuType: 'poem' }],
    ['Appendix', LONG],
  ]);
  const NAMES = ['The Fog', 'The Lamp', 'Low Water', 'Short Night', 'Epigraph Night', 'A List', 'A Dash', 'A Poem', 'Appendix'];

  const partsOf = (bytes) => {
    const b = Buffer.from(bytes), out = {};
    for (let at = 0; at + 30 < b.length && b.readUInt32LE(at) === 0x04034b50;) {
      const size = b.readUInt32LE(at + 18), name = b.readUInt16LE(at + 26), extra = b.readUInt16LE(at + 28), from = at + 30 + name + extra;
      out[b.toString('utf8', at + 30, at + 30 + name)] = b.toString('utf8', from, from + size);
      at = from + size;
    }
    return out;
  };
  const textOf = (p) => p.replace(/<w:br\/>/g, '\n').replace(/<w:tab\/>/g, '\t').replace(/<[^>]+>/g, '');
  const word = (pub) => {
    const bytes = S.proseDocx(pub.title, pub.parts, null), xml = partsOf(bytes)['word/document.xml'];
    parseXml(xml);   // (throws on a file that is not well formed)
    const paras = [...xml.matchAll(/(<w:p>.*?<\/w:p>|<w:p\/>)/gs)].map(([, p]) => ({
      xml: p, text: textOf(p), cap: /w:dropCap="drop"/.test(p), small: [...p.matchAll(/<w:r>(?:(?!<\/w:r>).)*<w:smallCaps\/>(?:(?!<\/w:r>).)*<\/w:r>/gs)].map((r) => textOf(r[0])).join(''),
    }));
    return { bytes, xml, paras };
  };
  // the paragraph after each chapter's name: its words as they stand in the file, and whether a framed letter stands before them
  const openings = (w) => Object.fromEntries(NAMES.map((n) => { const at = w.paras.findIndex((p) => p.text === n); const next = w.paras[at + 1] ?? {}; return [n, next.cap ? `${next.text}|${(w.paras[at + 2] ?? {}).text?.slice(0, 12)}` : next.text?.slice(0, 12)]; }));

  const plain = story.pub();
  const w0 = word(plain);
  const p0 = await S.publicationPrint(plain, null);
  const h0 = S.publicationFile(plain, 'html', null).content;
  const e0 = partsOf(await S.epubBytes(plain, null, null, null, 'Keeper'));
  const sizes = (d) => [...new Set(d.pages.flatMap((pg) => pg.runs.map((r) => r.size ?? 12)))].sort((a, b) => a - b);
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:52 am: "the PDF takes her Page's own size and Word's heading sizes"):
  //> ok('CO1 nothing picked: no frame, no small capitals, no drop class, in Word, the PDF, the Web Page or the e-book', !/framePr|smallCaps/.test(w0.xml) && sizes(p0).every((s) => s === 12 || s === 10 || s === 9) && !/wz-drop|small-caps/.test(h0) && !Object.values(e0).some((v) => /wz-drop|small-caps/.test(v)), { sizes: sizes(p0) });
  ok('CO1 nothing picked: no frame, no small capitals, no drop class, in Word, the PDF, the Web Page or the e-book', !/framePr|smallCaps/.test(w0.xml) && sizes(p0).every((s) => [9, 10, 11, 14, 16].includes(s)) && !/wz-drop|small-caps/.test(h0) && !Object.values(e0).some((v) => /wz-drop|small-caps/.test(v)), { sizes: sizes(p0) });

  // ---- Word
  const w1 = word(S.formatted(story.pub(), { opening: 'drop', fresh: true }));
  const o1 = openings(w1);
  const capXml = w1.paras.filter((p) => p.cap);
  const line = Number(/<w:spacing [^>]*w:line="(\d+)"/.exec(w1.paras[w1.paras.findIndex((p) => p.text === 'The Fog') + 2]?.xml ?? '')?.[1] ?? 240);
  const points = Number(/<w:sz w:val="(\d+)"/.exec(w1.paras[w1.paras.findIndex((p) => p.text === 'The Fog') + 2]?.xml ?? '')?.[1] ?? 24) / 2;   // her words' size (a Page's own, 11 here)
  const pitch = (1.15 * points * line) / 240;
  const frame = /w:lines="3" w:wrap="around" w:vAnchor="text" w:hAnchor="text"\/><w:spacing w:before="0" w:after="0" w:line="(\d+)" w:lineRule="exact"\/><w:textAlignment w:val="baseline"\/>/.exec(capXml[0]?.xml ?? '')?.[1];
  const capRun = /<w:position w:val="(-?\d+)"\/><w:sz w:val="(\d+)"\/>/.exec(capXml[0]?.xml ?? '');
  ok('CO2 Word, Drop Cap: each chapter\'s letter in its own framed paragraph, its quotation mark with it, three of her lines deep, her words going on from the next letter',
    o1['The Fog'] === `T|${LONG.slice(1, 13)}` && o1['The Lamp'] === `“A|${QUOTED.slice(2, 14)}` && o1['Low Water'] === `A|${AFERRY.slice(1, 13)}` && Number(frame) === Math.round(60 * pitch) && !!capRun && Number(capRun[2]) === Math.round(((2 * pitch) / 0.662 + points) * 2) && Number(capRun[1]) === Math.round((0.4 * pitch - 0.891 * points) * 2), { o1, frame, pitch, capRun: capRun?.slice(1) });
  ok('CO3 Word, never on a short paragraph, a quotation, a list, a dash, a poem or an appendix', capXml.length === 3 && ['Short Night', 'Epigraph Night', 'A List', 'A Dash', 'A Poem', 'Appendix'].every((n) => !String(o1[n]).includes('|')), { o1, caps: capXml.map((p) => p.text) });

  const w2 = word(S.formatted(story.pub(), { opening: 'drop', fresh: false }));
  ok('CO4 Word, no new pages: only the file\'s first chapter opens so', w2.paras.filter((p) => p.cap).map((p) => p.text).join() === 'T', w2.paras.filter((p) => p.cap).map((p) => p.text));

  const w3 = word(S.formatted(story.pub(), { opening: 'small', fresh: true }));
  const smalls = NAMES.map((n) => w3.paras[w3.paras.findIndex((p) => p.text === n) + 1]?.small ?? '');
  ok('CO5 Word, Small Capitals: her first words to the comma or six words, and no more', smalls[0] === 'The ferry was late again' && smalls[1] === '“A light' && smalls[2] === 'A ferry horn sounded twice from' && smalls[3] === 'Too short to take one.' && smalls[4] === '' && smalls[5] === '' && smalls[7] === '' && !w3.paras.some((p) => p.cap), smalls);

  // ---- PDF
  const d1 = await S.publicationPrint(S.formatted(story.pub(), { opening: 'drop', fresh: true }), null);
  const pageWith = (d, name) => d.pages.find((pg) => pg.runs.some((r) => r.text === name));
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:52 am: "the PDF takes her Page's own size and Word's heading sizes"): her words stand at her Page's 11 points, so her lines are the runs at 11:
  //> const linesOf = (pg, name) => pg.runs.filter((r) => r.y < pg.runs.find((q) => q.text === name).y && (r.size ?? 12) === 12 && !/^\d+$/.test(r.text)).sort((a, b) => b.y - a.y);
  const linesOf = (pg, name) => pg.runs.filter((r) => r.y < pg.runs.find((q) => q.text === name).y && (r.size ?? 12) === 11 && !/^\d+$/.test(r.text)).sort((a, b) => b.y - a.y);
  const chapter = (name) => { const pg = pageWith(d1, name); const cap = pg.runs.find((r) => (r.size ?? 12) > 20); return { cap, lines: linesOf(pg, name) }; };
  const c1 = chapter('The Fog'), c2 = chapter('The Lamp');
  const step = c1.lines[0] && c1.lines[1] ? c1.lines[0].y - c1.lines[1].y : 0;
  const notch = c1.lines[0] ? c1.lines[0].x - c1.lines[3].x : 0;
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:08 am: "the PDF's plain face is Times New Roman, as the Word file's is"), the lines as they stood (Courier's letter and widths):
  //> ok('CO6 PDF, Drop Cap: the letter large with its foot on the third line, three lines set in beside it and the fourth at the margin, her words whole',
  //>   c1.cap?.text === 'T' && c2.cap?.text === '“A' && near(c1.cap.y, c1.lines[2].y, 0.01) && near(c1.cap.size, (2 * step) / 0.58 + 12, 0.1) && near(notch, (7.2 * c1.cap.size) / 12 + 3, 0.1) && c1.lines.slice(0, 3).every((l) => near(l.x, c1.lines[0].x, 0.01)) && near(c1.cap.x, c1.lines[3].x, 0.01)
  //>   && `T${c1.lines.map((l) => l.text).join(' ')}`.replace(/\s+/g, ' ').startsWith(LONG.slice(0, 120)), { cap: c1.cap, c2: c2.cap, step, notch, lines: c1.lines.slice(0, 4) });
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:52 am: "the PDF takes her Page's own size and Word's heading sizes"): the letter's size and its room are reckoned from her 11:
  //> ok('CO6 PDF, Drop Cap: the letter large with its foot on the third line, three lines set in beside it and the fourth at the margin, her words whole',
  //>   c1.cap?.text === 'T' && c2.cap?.text === '“A' && near(c1.cap.y, c1.lines[2].y, 0.01) && near(c1.cap.size, (2000 * step) / tinos[0].capHeight + 12, 0.1) && near(notch, S.measureText(tinos, c1.cap.text, c1.cap.size) + 3, 0.1) && c1.lines.slice(0, 3).every((l) => near(l.x, c1.lines[0].x, 0.01)) && near(c1.cap.x, c1.lines[3].x, 0.01)
  //>   && `T${c1.lines.map((l) => l.text).join(' ')}`.replace(/\s+/g, ' ').startsWith(LONG.slice(0, 120)), { cap: c1.cap, c2: c2.cap, step, notch, lines: c1.lines.slice(0, 4) });
  ok('CO6 PDF, Drop Cap: the letter large with its foot on the third line, three lines set in beside it and the fourth at the margin, her words whole',
    c1.cap?.text === 'T' && c2.cap?.text === '“A' && near(c1.cap.y, c1.lines[2].y, 0.01) && near(c1.cap.size, (2000 * step) / tinos[0].capHeight + 11, 0.1) && near(notch, S.measureText(tinos, c1.cap.text, c1.cap.size) + 11 / 4, 0.1) && c1.lines.slice(0, 3).every((l) => near(l.x, c1.lines[0].x, 0.01)) && near(c1.cap.x, c1.lines[3].x, 0.01)
    && `T${c1.lines.map((l) => l.text).join(' ')}`.replace(/\s+/g, ' ').startsWith(LONG.slice(0, 120)), { cap: c1.cap, c2: c2.cap, step, notch, lines: c1.lines.slice(0, 4) });
  const bigOn = (name) => (pageWith(d1, name)?.runs ?? []).filter((r) => (r.size ?? 12) > 20).map((r) => r.text);
  ok('CO7 PDF, never on a short paragraph, a quotation, a list, a dash or a poem', ['Short Night', 'Epigraph Night', 'A List', 'A Dash', 'A Poem', 'Appendix'].every((n) => bigOn(n).length === 0), Object.fromEntries(NAMES.map((n) => [n, bigOn(n)])));

  const d2 = await S.publicationPrint(S.formatted(story.pub(), { opening: 'small', fresh: true }), null);
  const first = linesOf(pageWith(d2, 'The Fog'), 'The Fog');
  const top = pageWith(d2, 'The Fog').runs.filter((r) => r.y === (first[0]?.y ?? 0));
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:52 am: "the PDF takes her Page's own size and Word's heading sizes"): three quarters of 11 is 8.25:
  //> const upper = pageWith(d2, 'The Fog').runs.filter((r) => (r.size ?? 12) === 9).map((r) => r.text);
  const upper = pageWith(d2, 'The Fog').runs.filter((r) => Math.abs((r.size ?? 12) - 8.25) < 0.01).map((r) => r.text);
  ok('CO8 PDF, Small Capitals: her small letters drawn as capitals at three quarters, up to the comma', upper.join('') === 'HEFERRYWASLATEAGAIN' && pageWith(d2, 'The Fog').runs.some((r) => r.text.startsWith(', and nobody')), { upper, top: top.map((r) => [r.text, r.size]) });

  // ---- the Web Page and the E-Book
  const h1 = S.publicationFile(S.formatted(story.pub(), { opening: 'drop', fresh: true }), 'html', null).content;
  const h2 = S.publicationFile(S.formatted(story.pub(), { opening: 'small', fresh: true }), 'html', null).content;
  const drops = [...h1.matchAll(/<p class="wz-drop"[^>]*>([^<]{0,6})/g)].map((x) => x[1]);
  ok('CO9 Web Page: the class on each opening paragraph and its rule in the page; Small Capitals round her first words only', JSON.stringify(drops) === JSON.stringify(['The fe', '“A lig', 'A ferr']) && /p\.wz-drop::first-letter\{/.test(h1)
    && h2.includes('<span style="font-variant:small-caps">The ferry was late again</span>, and nobody') && !h2.includes('wz-drop') && !/wz-drop|small-caps/.test(h0), { drops, small: h2.match(/<p[^>]*><span[^<]*<\/span>/g) });

  const e1 = partsOf(await S.epubBytes(S.formatted(story.pub(), { opening: 'drop' }), null, null, null, 'Keeper'));
  const css = Object.entries(e1).find(([n]) => /style\.css$/.test(n))?.[1] ?? '';
  const inBook = Object.entries(e1).filter(([n]) => /\.xhtml$/.test(n) && !/nav/.test(n)).map(([, v]) => v).join('').match(/<p class="wz-drop"/g)?.length ?? 0;
  ok('CO10 E-book: every chapter\'s first paragraph, the rule in its style sheet', inBook === 3 && /p\.wz-drop::first-letter\{/.test(css), { inBook, css: css.slice(-300) });

  // ---- This Project: the Page's name begins the page, and the first Section's name under it opens as a chapter's; the Page's second Section runs on (no book: its names say no chapters)
  const drawer = S.createDrawer('The Keeper');
  const set = S.createBinder('The Long Watch', 'essay', drawer.id, 'academic');
  [['The Fog', LONG], ['The Lamp', AFERRY]].forEach(([name, text], i) => { const page = S.createBinderPage(set.id, 'manuscript'); const e = S.getJournalEntry(page.id); S.saveJournalEntry({ ...e, text, orderIndex: i, pageSettings: { ...e.pageSettings, name } }); });
  const project = S.formatted(S.readProject(drawer.id).doc, { opening: 'drop' });
  const pw = word(project), pd = await S.publicationPrint(project, null), ph = S.publicationFile(project, 'html', null).content;
  const capped = [pw.paras.filter((p) => p.cap).map((p) => p.text).join(), pd.pages.flatMap((pg) => pg.runs.filter((r) => (r.size ?? 12) > 20).map((r) => r.text)).join(), [...ph.matchAll(/<p class="wz-drop"[^>]*>([^<]{0,6})/g)].map((x) => x[1]).join()];
  ok('CO14 This Project: the first chapter under a Page\'s name opens so, in Word, the PDF and the Web Page; the chapter that runs on does not', JSON.stringify(capped) === JSON.stringify(['T', 'T', 'The fe']), { capped, names: pw.paras.slice(0, 6).map((p) => p.text.slice(0, 20)) });

  // ---- the file coming back, and a submission
  const back = S.planImport(await S.readDocx(new Uint8Array(w1.bytes), { parse: parseXml }), 'Keeper.docx');
  const said = back.sections.flatMap((s) => s.text.split(/\n+/));
  ok('CO11 the app\'s own Word file comes back with her paragraphs whole', [LONG, QUOTED, AFERRY].every((t) => said.includes(t)) && !said.some((t) => t.length <= 2), { said: said.map((t) => t.slice(0, 20)) });

  const sub = S.manuscript(S.formatted(story.pub().parts ? story.pub() : null, { opening: 'drop' }).parts, null, { face: 'courier', author: 'A. Keeper', contact: [], words: 'About 40 words', title: 'Keeper', book: false });
  const sub0 = S.manuscript(story.pub().parts, null, { face: 'courier', author: 'A. Keeper', contact: [], words: 'About 40 words', title: 'Keeper', book: false });
  ok('CO12 a submission is as it was', JSON.stringify(sub.doc.blocks) === JSON.stringify(sub0.doc.blocks), { a: sub.doc.blocks.length, b: sub0.doc.blocks.length });

  // (no names printed: the row leaves the window, so nothing may keep opening unseen under the title)
  const bare = S.formatted(story.pub(), { opening: 'drop', names: 'none', fresh: true });
  const h3 = S.publicationFile(bare, 'html', null).content;
  // SUPERSEDED (EXPORT, Dec 26; Fable, Dec 26, 4:52 am: "the PDF takes her Page's own size and Word's heading sizes"): the file's title stands at Word's 16:
  //> ok('CO13 with no names printed nothing opens so, in Word, the PDF or the Web Page', !/framePr/.test(word(bare).xml) && sizes(await S.publicationPrint(bare, null)).every((s) => s <= 12) && !/wz-drop/.test(h3), { cap: word(bare).paras.filter((p) => p.cap).map((p) => p.text) });
  ok('CO13 with no names printed nothing opens so, in Word, the PDF or the Web Page', !/framePr/.test(word(bare).xml) && sizes(await S.publicationPrint(bare, null)).every((s) => s <= 16) && !/wz-drop/.test(h3), { cap: word(bare).paras.filter((p) => p.cap).map((p) => p.text) });
  // (Fable, Dec 26, 3:44 am: the opening asks the part, not the pick: a name kept out of the file, as a preset's working name will be, takes no opening)
  const some = story.pub(), fq = S.formatted({ ...some, parts: some.parts.map((p) => (p.name === 'The Fog' ? { ...p, bare: true } : p)) }, { opening: 'drop', fresh: true });
  ok('CO15 a Section with no name printed takes no opening; the others keep theirs', fq.parts.find((p) => p.name === 'The Fog')?.opening === undefined && fq.parts.find((p) => p.name === 'The Lamp')?.opening === 'drop', fq.parts.map((p) => [p.name, !!p.bare, p.opening]));

  const TWO = 'The lamp was out when we came down to the quay, and no one there would say who had last been up the stair to trim it, or why the door stood open.';
  const ONE = 'The lamp was out when we came down.';
  const short = make('Two Lines', [['Two', TWO], ['One', ONE]]);
  const sd = await S.publicationPrint(S.formatted(short.pub(), { opening: 'drop', fresh: true }), null);
  const twoPg = pageWith(sd, 'Two'), twoCap = twoPg.runs.find((r) => (r.size ?? 12) > 20), twoLines = linesOf(twoPg, 'Two');
  const twoStep = twoLines[1] ? twoLines[0].y - twoLines[1].y : 0;
  ok('CO16 PDF, two lines: a cap two lines deep, its foot on the second, both lines set in; one line stays plain',
    twoLines.length === 2 && twoCap?.text === 'T' && near(twoCap.y, twoLines[1].y, 0.01) && near(twoCap.size, (1000 * twoStep) / tinos[0].capHeight + 11, 0.1) && twoLines.every((l) => near(l.x, twoCap.x + S.measureText(tinos, 'T', twoCap.size) + 11 / 4, 0.1))
    && `T${twoLines.map((l) => l.text).join(' ')}`.replace(/\s+/g, ' ') === TWO && !pageWith(sd, 'One').runs.some((r) => (r.size ?? 12) > 20), { twoCap, twoLines, one: pageWith(sd, 'One')?.runs.map((r) => [r.text.slice(0, 16), r.size]) });
  const sw = word(S.formatted(short.pub(), { opening: 'drop', fresh: true })), sFrames = sw.paras.filter((p) => p.cap);
  const framed = /<w:framePr w:dropCap="drop" (?:w:hSpace="\d+" )?w:lines="2"[^>]*\/><w:spacing w:before="0" w:after="0" w:line="(\d+)"/.exec(sFrames[0]?.xml ?? '');
  const twoRun = /<w:position w:val="(-?\d+)"\/><w:sz w:val="(\d+)"\/>/.exec(sFrames[0]?.xml ?? ''), twoPitch = (1.15 * 11 * 384) / 240;
  ok('CO17 Word, two lines: one frame, two lines deep, at her size; one line none', sFrames.length === 1 && sFrames[0].text === 'T' && Number(framed?.[1]) === Math.round(40 * twoPitch) && Number(twoRun?.[2]) === Math.round((twoPitch / 0.662 + 11) * 2) && Number(twoRun?.[1]) === Math.round((0.6 * twoPitch - 0.891 * 11) * 2), { frames: sFrames.map((p) => p.xml), framed: framed?.[1], run: twoRun?.slice(1) });
  const sh = S.publicationFile(S.formatted(short.pub(), { opening: 'drop', fresh: true }), 'html', null).content;
  const se = partsOf(await S.epubBytes(S.formatted(short.pub(), { opening: 'drop' }), null, null, null, 'Keeper'));
  const marked = (x) => [...x.matchAll(/<p class="wz-drop"( data-deep="2")?[^>]*>([^<]{0,8})/g)].map((m) => [m[1] ? 2 : 3, m[2]]);
  const bookMarks = marked(Object.entries(se).filter(([n]) => /\.xhtml$/.test(n) && !/nav/.test(n)).map(([, v]) => v).join(''));
  ok('CO18 the Web Page and the e-book, two lines: a two-line cap; one line none', JSON.stringify(marked(sh)) === JSON.stringify([[2, 'The lamp']]) && JSON.stringify(bookMarks) === JSON.stringify([[2, 'The lamp']]) && sh.includes('p.wz-drop[data-deep="2"]::first-letter{') && Object.values(se).some((v) => v.includes('p.wz-drop[data-deep="2"]::first-letter{')), { web: marked(sh), book: bookMarks });
  ok('CO19 Word, a hair of room at every cap\'s right: a quarter of her size', capXml.length === 3 && [...capXml, ...sFrames].every((p) => p.xml.includes('w:hSpace="55"')), { caps: capXml.map((p) => /<w:framePr[^>]*>/.exec(p.xml)?.[0]) });
} catch (e) {
  ok('the check ran to its end', false, String(e?.stack ?? e).slice(0, 900));
}
done();
