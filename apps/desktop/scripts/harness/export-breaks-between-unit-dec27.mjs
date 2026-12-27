// SECTIONS THAT RUN INTO EACH OTHER (EXPORT, L130; Fable, Dec 27, 4:21 am: "Sections whose names stay hers and whose breaks are the form run into each other (Lyric Essay, Collage Essay, and the Parts of a Short
// Story): between them one empty line more, and her own break mark if she chose one in More (Breaks). Not in a news story or a letter: those Sections are one running text.")
//   BB1   Web Page: one break between Part 1 and Part 2 and one between 2 and 3; none before the first or after the last
//   BB2   Plain Text: one empty line more than between her paragraphs; Markdown: a line of its own between the Parts
//   BB3   Word: one empty paragraph between the Parts, none between her paragraphs
//   BB4   PDF: the gap between two Parts is a line more than between her paragraphs
//   BB5   her mark (More, Breaks): # and * * * stand between the Parts in Word, the PDF and the Web Page
//   BB6   a Lyric Essay and a Collage Essay the same
//   BB7   a News Story and a Cover Letter: nothing between
//   BB8   names she asked for print and nothing more stands between; each Section a new page: nothing more
//   BB9   the Breaks row stands for a Short Story with no break typed, and not for a News Story
//   BB10  a submission is as it was: one # between the Parts, not two
//   BB11  her own Word file comes back with her words and no break line added
//   BB12  where her own break already ends a Part, hers alone stands there
// Run: node scripts/harness/export-breaks-between-unit-dec27.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const EXPECTED = 12;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const done = () => { console.log(fails || count !== EXPECTED ? `\nEXPORT-BREAKS-BETWEEN-UNIT-DEC27 VERIFY: FAIL - ${fails} failed of ${count} (${EXPECTED} expected)` : `\nEXPORT-BREAKS-BETWEEN-UNIT-DEC27 VERIFY: PASS (${count} checks)`); process.exit(fails || count !== EXPECTED ? 1 : 0); };
const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));

try {
  const res = await build({
    stdin: {
      contents: [
        "export * from './store/persistence';",
        "export { readPublication, publicationPrint, publicationFile } from './reorg/publishing';",
        "export { proseDocx } from './store/proseDocx';",
        "export { formatted, hasScenes } from './reorg/docFormat';",
        "export { manuscript } from './store/submission';",
        "export { readDocx } from './store/importFile/docx';",
        "export { planImport } from './store/importFile/plan';",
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

  const make = (title, type, sections) => {
    const doc = S.createBinder(title);
    const ids = sections.map(([name, text], i) => {
      const page = S.createBinderPage(doc.id, 'manuscript');
      const e = S.getJournalEntry(page.id);
      S.saveJournalEntry({ ...e, text, orderIndex: i, pageSettings: { ...e.pageSettings, name, ...(type ? { menuType: type } : {}) } });
      return page.id;
    });
    return { doc, ids, pub: () => S.readPublication(ids[0]) };
  };
  const A1 = 'The ferry left before the light came.', A2 = 'Nobody on deck spoke of the weather.', B = 'On the far shore a dog was waiting.', C = 'By noon the rope lay coiled again.';
  const three = (names) => [[names[0], `${A1}\n\n${A2}`], [names[1], B], [names[2], C]];
  const story = make('The Crossing', 'story', three(['Part 1', 'Part 2', 'Part 3']));
  const lyric = make('Salt Psalm', null, three(['Section 1', 'Section 2', 'Section 3']));
  const collage = make('Cut Paper', null, three(['Fragment 1', 'Fragment 2', 'Fragment 3']));
  const news = make('Harbour Closed', 'article', [['Headline', 'The harbour is closed'], ['Lede', `${A1}\n\n${A2}`], ['Nut Graf', B], ['Body', C]]);
  const cover = make('For the Post', 'work', [['Addresses', 'Dear Ms Orr,'], ['Why This Role', `${A1}\n\n${A2}`], ['Why Me', B], ['The Ask', C]]);
  const typed = make('The Crossing Twice', 'story', [['Part 1', `${A1}\n\n${A2}\n\n* * *`], ['Part 2', B]]);

  // a Word file's paragraphs, their words alone (a hidden name a file carries to come back with is not one of its words)
  const textOf = (p) => p.replace(/<w:r><w:rPr><w:vanish\/>[\s\S]*?<\/w:r>/g, '').replace(/<w:tab\/>/g, '\t').replace(/<[^>]+>/g, '');
  const bytesOf = (pub) => Buffer.from(S.proseDocx(pub.title, pub.parts, null));
  const word = (pub) => {
    const b = bytesOf(pub), zip = {};
    for (let at = 0; at + 30 < b.length && b.readUInt32LE(at) === 0x04034b50;) {
      const size = b.readUInt32LE(at + 18), name = b.readUInt16LE(at + 26), extra = b.readUInt16LE(at + 28), from = at + 30 + name + extra;
      zip[b.toString('utf8', at + 30, at + 30 + name)] = b.toString('utf8', from, from + size);
      at = from + size;
    }
    return [...zip['word/document.xml'].matchAll(/<w:p\/>|<w:p>.*?<\/w:p>/gs)].map(([p]) => textOf(p));
  };
  // what stands between two of her lines in a Word file
  const between = (paras, a, b) => { const i = paras.indexOf(a), j = paras.indexOf(b); return i < 0 || j < 0 ? null : paras.slice(i + 1, j); };
  const html = (pub) => S.publicationFile(pub, 'html', null).content.replace(/^[\s\S]*<body>/, '').replace(/<\/body>[\s\S]*$/, '');
  const marksBetween = (h, a, b) => (h.slice(h.indexOf(a), h.indexOf(b)).match(/class="wz-break"[^>]*>([^<]*)/g) ?? []).map((x) => x.replace(/^[^>]*>/, ''));
  const lines = (pub, f) => S.publicationFile(pub, f, null).content.split('\n');
  const gapLines = (ls, a, b) => ls.slice(ls.findIndex((l) => l.includes(a)) + 1, ls.findIndex((l) => l.includes(b)));
  const runsOf = async (pub) => (await S.publicationPrint(pub, null)).pages.flatMap((p) => p.runs);
  const yOf = (runs, a) => runs.find((r) => r.text.startsWith(a.slice(0, 12)))?.y;
  // the words drawn strictly between two lines of hers
  const drawnBetween = (runs, a, b) => { const top = yOf(runs, a), foot = yOf(runs, b); return runs.filter((r) => r.y < top - 1 && r.y > foot + 1).map((r) => r.text).join('').replace(/\s/g, ''); };
  const marked = async (made, as) => { const pub = S.formatted(made.pub(), { breaks: as }); const runs = await runsOf(pub), w = word(pub); return { w: [between(w, A2, B), between(w, B, C)], p: [drawnBetween(runs, A2, B), drawnBetween(runs, B, C)], h: [marksBetween(html(pub), A2, B), marksBetween(html(pub), B, C)] }; };

  const h1 = html(story.pub());
  ok('BB1 Web Page: one break between Part 1 and Part 2 and one between 2 and 3, none before the first or after the last', marksBetween(h1, A2, B).length === 1 && marksBetween(h1, B, C).length === 1 && (h1.match(/class="wz-break"/g) ?? []).length === 2, { n: (h1.match(/class="wz-break"/g) ?? []).length, h: h1.slice(0, 700) });
  const t2 = lines(story.pub(), 'txt'), m2 = lines(story.pub(), 'md');
  ok('BB2 Plain Text: one empty line more between the Parts than between her paragraphs; Markdown: a line of its own there', gapLines(t2, A1, A2).length === 1 && gapLines(t2, A2, B).join('') === '' && gapLines(t2, A2, B).length === 2
    && gapLines(m2, A2, B).includes('&nbsp;') && !gapLines(m2, A1, A2).includes('&nbsp;'), { txt: [gapLines(t2, A1, A2), gapLines(t2, A2, B)], md: gapLines(m2, A2, B) });
  const w3 = word(story.pub());
  ok('BB3 Word: one empty paragraph between the Parts, none between her paragraphs', JSON.stringify([between(w3, A1, A2), between(w3, A2, B), between(w3, B, C)]) === JSON.stringify([[], [''], ['']]), w3);
  const r4 = await runsOf(story.pub()), r7 = await runsOf(news.pub());
  const inside = yOf(r4, A1) - yOf(r4, A2), parts = [yOf(r4, A2) - yOf(r4, B), yOf(r4, B) - yOf(r4, C)];
  ok('BB4 PDF: the gap between two Parts is a line more than between her paragraphs', inside > 0 && parts.every((g) => g - inside > 10), { inside, parts });
  const hash = await marked(story, 'hash'), stars = await marked(story, 'stars');
  ok('BB5 her mark (More, Breaks): # and * * * stand between the Parts in Word, the PDF and the Web Page', JSON.stringify(hash) === JSON.stringify({ w: [['#'], ['#']], p: ['#', '#'], h: [['#'], ['#']] })
    && JSON.stringify(stars) === JSON.stringify({ w: [['* * *'], ['* * *']], p: ['***', '***'], h: [['* * *'], ['* * *']] }), { hash, stars });
  const six = [lyric, collage].map((made) => { const w = word(made.pub()), h = html(made.pub()); return { w: [between(w, A2, B), between(w, B, C)], h: [marksBetween(h, A2, B).length, marksBetween(h, B, C).length] }; });
  ok('BB6 a Lyric Essay and a Collage Essay the same', six.every((x) => JSON.stringify(x) === JSON.stringify({ w: [[''], ['']], h: [1, 1] })), six);
  const seven = [news, cover].map((made) => { const w = word(made.pub()), h = html(made.pub()), t = lines(made.pub(), 'txt'); return { w: [between(w, A2, B), between(w, B, C)], h: (h.match(/class="wz-break"/g) ?? []).length, t: gapLines(t, A2, B).length }; });
  ok('BB7 a News Story and a Cover Letter: nothing between', seven.every((x) => JSON.stringify(x) === JSON.stringify({ w: [[], []], h: 0, t: 1 })) && Math.abs((yOf(r7, A2) - yOf(r7, B)) - (yOf(r7, A1) - yOf(r7, A2))) < 3, { seven, pdf: [yOf(r7, A1) - yOf(r7, A2), yOf(r7, A2) - yOf(r7, B)] });
  const named = S.formatted(story.pub(), { names: 'center' }), apart = S.formatted(story.pub(), { fresh: true });
  const h8 = html(named), w8 = word(apart);
  ok('BB8 names she asked for print and nothing more stands between; each Section a new page: nothing more', h8.includes('>Part 2<') && !h8.includes('wz-break') && !word(named).includes('') && !(between(w8, A2, B) ?? ['?']).includes(''), { h: h8.slice(0, 400), named: word(named), apart: w8 });
  ok('BB9 the Breaks row stands for a Short Story with no break typed, and not for a News Story', S.hasScenes(story.pub(), null) === true && S.hasScenes(news.pub(), null) === false, { story: S.hasScenes(story.pub(), null), news: S.hasScenes(news.pub(), null) });
  const sub = S.manuscript(story.pub().parts, null, { face: 'courier', author: 'A. Keeper', contact: [], words: 'About 40 words', title: 'Crossing', book: false });
  const said = sub.doc.blocks.map((b) => b.lines.map((l) => l.map((s) => s.text).join('')).join(' '));
  ok('BB10 a submission is as it was: one # between the Parts, not two', JSON.stringify([between(said, A2, B), between(said, B, C)]) === JSON.stringify([['#'], ['#']]), said);
  const back = S.planImport(await S.readDocx(new Uint8Array(bytesOf(S.formatted(story.pub(), { breaks: 'stars' }))), { parse: parseXml }), 'Crossing.docx');
  const got = back.sections.flatMap((s) => s.text.split('\n')).map((x) => x.replace(/^[>\s]+/, '').trim()).filter(Boolean);
  ok('BB11 her own Word file comes back with her words and no break line added', JSON.stringify(got) === JSON.stringify([A1, A2, B, C]), { got, names: back.sections.map((s) => s.name) });
  const h12 = html(typed.pub()), w12 = word(typed.pub());
  ok('BB12 where her own break already ends a Part, hers alone stands there', JSON.stringify([marksBetween(h12, A2, B), between(w12, A2, B)]) === JSON.stringify([['* * *'], ['* * *']]), { h: marksBetween(h12, A2, B), w: between(w12, A2, B) });
} catch (e) {
  fails += 1; console.log(`FAIL  the unit ran  [${String(e && e.stack || e).slice(0, 900)}]`);
}
done();
