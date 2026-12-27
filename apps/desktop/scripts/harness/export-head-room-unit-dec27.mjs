// A HEAD'S ROOM (EXPORT, L130; Fable, Dec 27, 3:45 am): "above a Section's name one and a half times what is under it, at the least: at 12 pt about 18 above and 6 below, line spacing not multiplied into the
// space under it; the first name on a sheet has nothing above; it never stands alone at the foot of a sheet (keep with next, two lines). Headings inside a Section the same way at their own size. MLA, APA,
// Chicago, screenplays, poems and As a Submission keep their own books' rules. Red first with measures out of the files, not the preview."
//   HR1  Word: a name takes one and a half times its size above and half below (360 and 120 twentieths at 12 pt), single, and what stands over it leaves no more than that
//   HR2  Word: a heading of hers the same at its own size; straight under a name it takes none of its own
//   HR3  Word: nothing above the first name on a sheet (each Section on a page of its own)
//   HR4  Word, double-spaced: a name stays single, so nothing is multiplied into the room under it
//   HR5  PDF: about 18 above and 6 below a 12 pt name, single- and double-spaced; 21 and 7 at the file's own 14
//   HR6  PDF: a heading of hers the same at its own size; nothing above the first name on a sheet
//   HR7  a name never stands alone at the foot of a sheet: two lines of its words go with it (PDF, over every length near a page's end); in Word it is kept with the next paragraph
//   HR8  Web Page: a head's margins one and a half and half its size, none over the first, its lines at 1.25, in the file's own style
//   HR9  E-book: the same in its style sheet, her title's page keeping its own room
//   HR10 a poem's name keeps its own room: in Word, the PDF, the Web Page and the e-book
//   HR11 MLA and As a Submission keep their own books' rules
//   HR12 the preview's sheet draws its heads the same way (58-export-window.css)
//   HR13 the count under her Page lays the same room, so its pages stay the files' (components/usePageBreaks.ts)
// Run: node scripts/harness/export-head-room-unit-dec27.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const EXPECTED = 13;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const done = () => { console.log(fails || count !== EXPECTED ? `\nEXPORT-HEAD-ROOM-UNIT-DEC27 VERIFY: FAIL - ${fails} failed of ${count} (${EXPECTED} expected)` : `\nEXPORT-HEAD-ROOM-UNIT-DEC27 VERIFY: PASS (${count} checks)`); process.exit(fails || count !== EXPECTED ? 1 : 0); };
const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));
const near = (a, b, by = 0.6) => Math.abs(a - b) <= by;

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
        "export { framesOf, framed } from './components/usePageBreaks';",
        "export { docRun, PT_PX } from './store/pageMeasure';",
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
  const LONG = 'The ferry was late again, and nobody on the quay would say why the tide had turned so early that week. The boats sat low in the harbour while the gulls walked the wet stones and waited with everyone else for some word from the far side.';
  const report = make('Report', [
    ['Summary', `${LONG}\n\nThe count was short by two.`],
    ['Findings', `## Method\n\n${LONG}\n\n## Results\n\nThree of them held.`],
    ['Next Steps', 'Ask the harbour office first.'],
  ]);
  const NAMES = ['Summary', 'Findings', 'Next Steps'];

  const partsOf = (bytes) => {
    const b = Buffer.from(bytes), out = {};
    for (let at = 0; at + 30 < b.length && b.readUInt32LE(at) === 0x04034b50;) {
      const size = b.readUInt32LE(at + 18), name = b.readUInt16LE(at + 26), extra = b.readUInt16LE(at + 28), from = at + 30 + name + extra;
      out[b.toString('utf8', at + 30, at + 30 + name)] = b.toString('utf8', from, from + size);
      at = from + size;
    }
    return out;
  };
  const textOf = (p) => p.replace(/<w:tab\/>/g, '\t').replace(/<[^>]+>/g, '');
  // the file's paragraphs, each with its own room as it says it (null where it says nothing)
  const word = (pub) => {
    const bytes = S.proseDocx(pub.title, pub.parts, null), zip = partsOf(bytes), xml = zip['word/document.xml'];
    parseXml(xml);   // (throws on a file that is not well formed)
    const paras = [...xml.matchAll(/(<w:p>.*?<\/w:p>|<w:p\/>)/gs)].map(([, p]) => {
      const sp = /<w:pPr>(?:(?!<\/w:pPr>).)*?<w:spacing ([^>]*)\/>/s.exec(p)?.[1] ?? '';
      const at = (k) => { const v = new RegExp(`w:${k}="(\\d+)"`).exec(sp)?.[1]; return v === undefined ? null : Number(v); };
      return { xml: p, text: textOf(p), before: at('before'), after: at('after'), line: at('line'), style: /<w:pStyle w:val="(\w+)"\/>/.exec(p)?.[1] ?? '' };
    });
    const by = (t) => paras.findIndex((p) => p.text === t);
    // what the paragraph over one leaves under itself: its own say, else Word's default in this file
    const usual = Number(/<w:pPrDefault>.*?w:after="(\d+)"/s.exec(zip['word/styles.xml'])?.[1] ?? 0);
    const under = (i) => (i > 0 ? paras[i - 1].after ?? usual : 0);
    return { paras, by, under, styles: zip['word/styles.xml'], room: (t) => { const i = by(t), p = paras[i] ?? {}; return { before: p.before, after: p.after, line: p.line, over: under(i) }; } };
  };
  const headRoom = (w, t, before, after) => { const r = w.room(t); return r.before === before && r.after === after && r.line === 240 && r.over <= before; };

  const twelve = S.formatted(report.pub(), { nameSize: 12 });
  const w12 = word(twelve), w14 = word(report.pub());
  ok('HR1 Word: a 12 pt name takes 18 pt above and 6 below, single; at the file\'s own 14 pt, 21 and 7; what stands over it leaves no more than that',
    NAMES.every((n) => headRoom(w12, n, 360, 120)) && NAMES.every((n) => headRoom(w14, n, 420, 140)), { at12: NAMES.map((n) => w12.room(n)), at14: NAMES.map((n) => w14.room(n)) });
  const method = w12.room('Method'), results = w12.room('Results');
  ok('HR2 Word: a heading of hers the same at its own 14 pt; straight under a name it takes no room of its own', method.before === 0 && method.after === 140 && method.line === 240 && results.before === 420 && results.after === 140 && results.line === 240, { method, results });
  const paged = word(S.formatted(report.pub(), { nameSize: 12, fresh: true }));
  ok('HR3 Word: nothing above the first name on a sheet (each Section on a page of its own)', ['Findings', 'Next Steps'].every((n) => paged.room(n).before === 0 && paged.room(n).after === 120 && /<w:pageBreakBefore\/>/.test(paged.paras[paged.by(n)].xml)), ['Findings', 'Next Steps'].map((n) => [n, paged.room(n)]));
  const doubled = S.formatted(report.pub(), { nameSize: 12, setup: { lineSpacing: 2 } });
  const w2 = word(doubled);
  ok('HR4 Word, double-spaced: a name stays single (her words double), so nothing is multiplied into the room under it', NAMES.every((n) => w2.room(n).line === 240 && w2.room(n).after === 120) && w2.paras.some((p) => p.line === 480), { names: NAMES.map((n) => w2.room(n)), lines: [...new Set(w2.paras.map((p) => p.line))] });

  // ---- PDF: the lines of each sheet, from the top
  const sheets = async (pub) => {
    const pdf = await S.publicationPrint(pub, null);
    return pdf.pages.map((pg) => {
      const rows = new Map();
      for (const r of pg.runs) { const k = Math.round(r.y * 100); if (!rows.has(k)) rows.set(k, []); rows.get(k).push(r); }
      // (the body's lines only: a page number at the foot is no line of hers)
      return [...rows.values()].filter((rs) => rs[0].y > 60).map((rs) => ({ y: rs[0].y, text: rs.sort((a, b) => a.x - b.x).map((r) => r.text).join('').replace(/\s+/g, ' ').trim(), size: Math.max(...rs.map((r) => r.size ?? 12)) })).sort((a, b) => b.y - a.y);
    });
  };
  // the room over and under a head, past the lines themselves: from the baseline above less one of her lines, and to the baseline below less one single line of the head's own
  const measure = (pages, head, pitch, headPitch) => {
    for (const rows of pages) {
      const i = rows.findIndex((r) => r.text === head);
      if (i < 0) continue;
      return { above: i > 0 ? Math.round((rows[i - 1].y - rows[i].y - pitch) * 100) / 100 : null, under: rows[i + 1] ? Math.round((rows[i].y - rows[i + 1].y - headPitch) * 100) / 100 : null, i, rows };
    }
    return null;
  };
  // her line's own height, from two lines of one of her paragraphs
  const pitchIn = (pages) => { for (const rows of pages) { const i = rows.findIndex((r) => r.text.startsWith('The ferry was late')); if (i >= 0 && rows[i + 1]) return rows[i].y - rows[i + 1].y; } return NaN; };
  const TIMES = 1.15;   // Word's single line in Times, against its size
  const p12 = await sheets(twelve), p14 = await sheets(report.pub()), p2 = await sheets(doubled);
  const m12 = NAMES.map((n) => measure(p12, n, pitchIn(p12), 12 * TIMES)), m14 = NAMES.map((n) => measure(p14, n, pitchIn(p14), 14 * TIMES)), m2 = NAMES.map((n) => measure(p2, n, pitchIn(p2), 12 * TIMES));
  // Summary stands under the file's title, whose own line is taller than hers: its room above is read in Word (HR1). Findings' room under is to her first heading, which takes none of its own
  const fits = (m, k, above, under) => !!m && near(m.under, under) && (k === 0 || near(m.above, above));
  ok('HR5 PDF: about 18 above and 6 below a 12 pt name, single and double-spaced alike; 21 and 7 at 14', m12.every((x, k) => fits(x, k, 18, 6)) && m14.every((x, k) => fits(x, k, 21, 7)) && m2.every((x, k) => fits(x, k, 18, 6)) && near(pitchIn(p2), 11 * 1.15 * 2),
    { at12: m12.map((x) => x && [x.above, x.under]), at14: m14.map((x) => x && [x.above, x.under]), double: m2.map((x) => x && [x.above, x.under]), pitch: [pitchIn(p12), pitchIn(p2)] });
  const inner = measure(p12, 'Results', pitchIn(p12), 14 * TIMES), pp = await sheets(S.formatted(report.pub(), { nameSize: 12, fresh: true }));
  const top = pp[0]?.[0]?.y, headTops = ['Findings', 'Next Steps'].map((n) => pp.map((rows) => rows.findIndex((r) => r.text === n) === 0 ? rows[0].y : null).find((y) => y !== null));
  ok('HR6 PDF: a heading of hers takes 21 above and 7 below at its 14 pt; a name at the head of a sheet has nothing above it', !!inner && near(inner.above, 21) && near(inner.under, 7) && headTops.every((y) => y !== undefined && near(y, top)), { inner: inner && [inner.above, inner.under], top, headTops });

  // ---- a name near the foot of a sheet
  const near_ = [];
  for (let n = 12; n <= 30; n += 1) {
    const d = make(`Fill ${n}`, [['First', Array.from({ length: n }, (_v, k) => `Line ${k + 1}.`).join('\n\n')], ['Last Name', `${LONG}\n\n${LONG}`]]);
    const pages = await sheets(S.formatted(d.pub(), { nameSize: 12 }));
    const at = pages.findIndex((rows) => rows.some((r) => r.text === 'Last Name'));
    const rows = pages[at] ?? [], i = rows.findIndex((r) => r.text === 'Last Name');
    near_.push({ n, at, after: rows.length - 1 - i });
  }
  const wfoot = word(report.pub());
  ok('HR7 a name never stands alone at the foot of a sheet: two lines of its words go with it (PDF, every length near a page\'s end); in Word it is kept with the next paragraph',
    near_.every((x) => x.after >= 2) && new Set(near_.map((x) => x.at)).size > 1 && /w:styleId="Heading2"><w:name[^>]*\/>(?:<w:basedOn[^>]*\/>)(?:<w:next[^>]*\/>)<w:qFormat\/><w:pPr><w:keepNext\/>/.test(wfoot.styles), near_.filter((x) => x.after < 2).concat([{ pages: [...new Set(near_.map((x) => x.at))] }]));

  // ---- the Web Page and the e-book: the rules as their files carry them
  const HEAD_RULE = /h1:not\(\[data-own-rules\]\)[^{}]*h6:not\(\[data-own-rules\]\)\{margin:1\.5em 0 \.5em[;}]/;
  const FIRST_RULE = /h1:first-child,h2:first-child,h3:first-child,h4:first-child,h5:first-child,h6:first-child\{margin-top:0\}/;
  const LINES_RULE = /h1,h2,h3,h4,h5,h6\{line-height:1\.25/;
  const html = S.publicationFile(report.pub(), 'html', null).content;
  const css = /<style>(.*?)<\/style>/s.exec(html)?.[1] ?? '';
  ok('HR8 Web Page: 1.5 and 0.5 of each head\'s size above and below, none over the first, its lines at 1.25', HEAD_RULE.test(css) && FIRST_RULE.test(css) && LINES_RULE.test(css) && /<h2>Summary<\/h2>/.test(html) && /<h2 data-sub="">Method<\/h2>/.test(html) && /h6\[data-sub\]\{margin-top:0\}/.test(css), { css: css.slice(0, 700), heads: html.match(/<h[1-6][^>]*>[^<]*/g) });
  const book = partsOf(await S.epubBytes(report.pub(), null, null, null, 'Report'));
  const sheet = book['EPUB/style.css'] ?? '';
  ok('HR9 E-book: the same in its style sheet, and a title page keeps its own room', HEAD_RULE.test(sheet) && FIRST_RULE.test(sheet) && LINES_RULE.test(sheet) && sheet.indexOf('h1.tp-mid{margin-top:40%}') > sheet.search(FIRST_RULE), { sheet: sheet.slice(-700) });

  // ---- a poem, a paper, a submission: their own books' rules
  const verse = make('Verses', [['Low Water', `${LONG}\n\nThe second stanza of it.`, { menuType: 'poem' }], ['High Water', 'One line.', { menuType: 'poem' }]]);
  const wv = word(verse.pub()), pv = await sheets(verse.pub()), hv = S.publicationFile(verse.pub(), 'html', null).content, ev = partsOf(await S.epubBytes(verse.pub(), null, null, null, 'Verses'));
  const lw = measure(pv, 'High Water', NaN, 14 * TIMES);
  ok('HR10 a poem\'s name keeps its own room: no room of a head\'s in Word; in the PDF the line and the room under it as before; marked its own in the Web Page and the e-book',
    ['Low Water', 'High Water'].every((n) => wv.room(n).before === null && wv.room(n).after === null) && !!lw && near(lw.under, 14 * 1.15 * 1.6 + 12 - 14 * 1.15, 0.5) && (hv.match(/<h2 data-own-rules="">/g) ?? []).length === 2 && Object.entries(ev).filter(([k]) => k.endsWith('.xhtml')).map(([, v]) => v).join('').split('data-own-rules=""').length === 3,
    { word: ['Low Water', 'High Water'].map((n) => wv.room(n)), pdfUnder: lw && lw.under, html: (hv.match(/<h2[^>]*>/g) ?? []) });
  const paper = make('Paper', [['Introduction', LONG, { styleGuide: 'mla' }], ['Method', 'By hand.', { styleGuide: 'mla' }]]);
  const wm = word(paper.pub());
  const sub = S.manuscript(report.pub().parts, null, { face: 'courier', author: 'A. Keeper', contact: [], words: 'About 100 words', title: 'Report', book: false });
  ok('HR11 MLA and As a Submission keep their own books\' rules: no head\'s room on their names or headings', ['Introduction', 'Method'].every((n) => wm.by(n) >= 0 && wm.room(n).before === null) && !!sub && sub.doc.blocks.length > 0 && sub.doc.blocks.every((b) => !b.headRoom), { mla: ['Introduction', 'Method'].map((n) => wm.room(n)), sub: sub && sub.doc.blocks.filter((b) => b.headRoom).length });

  // ---- the count under her Page (Findings' rows: her heading, a paragraph, her heading, a line), in points
  const run = S.docRun(report.ids[0]), texts = run.parts.map((p) => p.text), frames = S.framesOf(run.title, run.parts, texts);
  const lines = run.parts[1].text.split('\n');
  let base = 0;
  const rows = lines.map((t) => { const r = { h: 20, n: 1, starts: [0], base }; base += t.length + 1; return r; });
  const units = S.framed({ lines, units: rows }, frames[1]), pts = (v) => Math.round(((v ?? 0) / S.PT_PX) * 100) / 100;
  const got = units.map((u) => ({ before: pts(u.before), lead: pts(u.lead), h: pts(u.h) }));
  ok('HR13 the count under her Page lays the same room: a name takes its 14 pt line and 7 under it with 21 over, her headings 21 over and 7 under in one line of their own',
    units.length === 4 && near(got[0].before, 21) && near(got[0].lead, 14 * TIMES + 7) && near(got[0].h, 14 * TIMES) && near(got[1].before, 7) && near(got[2].before, 21) && near(got[2].h, 14 * TIMES) && near(got[3].before, 7), got);

  const preview = fs.readFileSync(path.join(SRC, 'styles', '58-export-window.css'), 'utf8');
  ok('HR12 the preview\'s sheet: its heads 1.5 and 0.5 of their size, none over the first; a title page\'s and a poem\'s as they were', /\.wz-export \.wz-export-word :is\(h1, h2, h3, h4\):not\(\[data-own-rules\]\):not\(\.tp-mid\)\{ margin:1\.5em 0 \.5em; line-height:1\.25; \}/.test(preview) && /\.wz-export \.wz-export-word :is\(h1, h2, h3, h4\):first-child:not\(\.tp-mid\)\{ margin-top:0; \}/.test(preview), {});
} catch (e) {
  fails += 1; console.log(`FAIL  the unit ran  [${String(e && e.stack || e).slice(0, 900)}]`);
}
done();
