// SCRIPT, Figures tip 7: her tables, charts and pictures in every file that goes out (figures-build-brief-dec23.md, sections 1, 3 and 4; Fable, Dec 23, 7:35 pm). The real store/figures.ts, figureCaptions.ts,
// chartDraw.ts, figureOut.ts, proseDoc.ts, proseDocx.ts and prosePdf.ts are transpiled and run; the Word file is unzipped by this file's own reader and the PDF is read by its laid pages.
//   O1  a figure is lifted out to a marker line of its own; numbers run through the whole piece; words with no figure come back untouched
//   O2  Markdown and plain text: the caption by the guide, a real table, a column of numbers to the right
//   O3  the web page: a real table with her marks read and nothing unescaped, a chart as its own drawing with words for it, the figure rules only on a page that has one
//   O4  Word: a real table whose column names repeat, its caption and note round it, a note cited in a cell a real footnote, and a paragraph after a table that ends the file
//   O5  the PDF: the cells of a row on one baseline, a column of numbers ending on one edge, a rule above and below the column names and at the foot
//   O6  a figure that does not fit a page's foot moves whole; a table longer than a page says its column names again
//   O7  (control) a piece with no figure makes the same Word file and the same PDF pages as before
//   O8  a picture: named in Markdown, an image in the web page, Word and the PDF at the width she set, with its Description; one that is not on this device is a line; a chart with its image prints no table
// Run: node scripts/harness/figures-out-unit-dec23.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const read = (rel) => lf(fs.readFileSync(new URL(rel, import.meta.url), 'utf8'));
const run = (src, mods = {}) => {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', out)((p) => { if (p in mods) return mods[p]; throw new Error('unstubbed import ' + p); }, module.exports, module);
  return module.exports;
};
const load = (rel, mods) => run(read(rel), mods);
const checks = [];
const NAMES = ['O1', 'O2', 'O3', 'O4', 'O5', 'O6', 'O7', 'O8'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });

const marks = load('../../src/store/markRuns.ts');
const T = load('../../src/reorg/publishingText.ts');
const geometry = load('../../src/store/pageGeometry.ts');
const zip = load('../../src/store/zipStore.ts');
const roster = { faceForSlug: (s) => ({ name: s }) };
const doc = load('../../src/store/proseDoc.ts', { './inkMarks': load('../../src/store/inkMarks.ts', {}), './markRuns': marks, '../reorg/publishingText': T, './fontRoster': roster });
const word = load('../../src/store/proseDocx.ts', { './inkMarks': load('../../src/store/inkMarks.ts', {}), './zipStore': zip, './pageGeometry': geometry, './markRuns': marks, './proseDoc': doc });
const writer = load('../../src/store/pdfWriter.ts');
const pdf = load('../../src/store/prosePdf.ts', { './inkMarks': load('../../src/store/inkMarks.ts', {}), './proseDoc': doc, './pdfWriter': writer });

const CHARS = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('') + '—–…•’‘“”−↩';
const font = (seed) => ({ sfnt: Uint8Array.from({ length: 64 }, (_, i) => (i * seed) & 255), glyphs: new Map([...CHARS].map((c, i) => [c.codePointAt(0), i + 3])), bbox: [-10, -200, 600, 800], ascent: 800, descent: -200, capHeight: 600, italicAngle: 0, flags: 32, stemV: 80, name: 'F' + seed });
const FONTS = [3, 5, 7, 9, 11, 13, 17, 19].map(font);

/** A stored zip's files, by name. */
function unzip(bytes) {
  const b = Buffer.from(bytes), out = {};
  for (let at = 0; b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    const name = b.slice(at + 30, at + 30 + n).toString();
    out[name] = b.slice(at + 30 + n + x, at + 30 + n + x + size).toString('utf8');
    at += 30 + n + x + size;
  }
  return out;
}
/** Every tag closed by its own name. */
const balanced = (xml) => {
  const open = [];
  for (const m of xml.matchAll(/<(\/?)([A-Za-z][\w:.-]*)[^>]*?(\/?)>/g)) {
    if (m[3]) continue;
    if (!m[1]) open.push(m[2]); else if (open.pop() !== m[2]) return false;
  }
  return open.length === 0;
};

const part = (id, src, more = {}) => ({ id, name: '', level: 0, md: src, txt: src, src, html: '', ...more });
const PLAIN = 'The quay at first light.\n\nShe counted **three** boats, and then a fourth.';
const sample = () => [part('a', PLAIN, { name: 'One' }), part('b', '> A quoted line.\n\n- a point')];

// O7 first: the writers on a piece with no figure, against what they made before this change (the two sums below were written by the old files)
const WAS = { word: 'bdd59c471680f55a1619999e973610b7ed328f6e29aa6f2ef7e109fe4b9b8e83', pdf: 'ab56b16f335cea223f383f174347a37c300c461ba7914cc956d186c5f1dc082e' };
try {
  // the files inside, not the zip's own bytes: a zip is stamped with the moment it was written
  const w = crypto.createHash('sha256').update(JSON.stringify(unzip(word.proseDocx('A Title', sample(), null)))).digest('hex');
  const p = crypto.createHash('sha256').update(JSON.stringify(pdf.prosePdf('A Title', sample(), null, FONTS).pages)).digest('hex');
  // SUPERSEDED (EXPORT, Dec 24: a Word file now marks her Sections with hidden bookmarks, so it comes back as the same ones; nothing of them shows in Word). The line as it stood:
  //> ok('O7 (control): a piece with no figure makes the same Word file and the same PDF pages as before', w === WAS.word && p === WAS.pdf, { w, p });
  const files = unzip(word.proseDocx('A Title', sample(), null)), bare = Object.fromEntries(Object.entries(files).map(([n, v]) => [n, v.replace(/<w:bookmarkStart w:id="9\d+" w:name="_Wz\w+"\/><w:bookmarkEnd w:id="9\d+"\/>/g, '')]));
  const u = crypto.createHash('sha256').update(JSON.stringify(bare)).digest('hex');
  // SUPERSEDED (EXPORT, Dec 26; Fable, 4:08 am: the last line of a list leaves the room any paragraph leaves). The style sheet's list line is Word's own contextualSpacing now: the one difference in the Word parts,
  // and the line is put back here before the sum. The line as it stood:
  //> ok('O7 (control): a piece with no figure makes the same Word file and the same PDF pages as before, but for the hidden marks of its Sections', u === WAS.word && w !== u && p === WAS.pdf, { w, u, p });
  const LIST = '<w:pPr><w:contextualSpacing/></w:pPr></w:style>', styled = bare['word/styles.xml'] ?? '';
  // SUCCESSOR (FIX; EXPORT's ruling of L130 (Fable, Dec 27): a head has its own room over and under. The old PDF sum comes out of the tree just before that rule (8c82f67ab~1); this one out of the tree just after it (cd9b0605f) and out of today's). The old line, verbatim:
  //> const asWas = crypto.createHash('sha256').update(JSON.stringify({ ...bare, 'word/styles.xml': styled.replace(LIST, '<w:pPr><w:spacing w:after="0"/></w:pPr></w:style>') })).digest('hex');
  const HEADROOM = /(<w:pStyle w:val="Heading\d"\/>(?:<w:[a-zA-Z]+\/>)*)<w:spacing w:before="\d+" w:after="\d+" w:line="240" w:lineRule="auto"\/>/g;
  const asWas = crypto.createHash('sha256').update(JSON.stringify({ ...bare, 'word/document.xml': (bare['word/document.xml'] ?? '').replace(HEADROOM, '$1<w:spacing w:line="384" w:lineRule="auto"/>'), 'word/styles.xml': styled.replace(LIST, '<w:pPr><w:spacing w:after="0"/></w:pPr></w:style>') })).digest('hex');
  // SUCCESSOR (FIX; EXPORT's ruling of L130 (Fable, Dec 27): a head has its own room over and under. The old PDF sum comes out of the tree just before that rule (8c82f67ab~1); this one out of the tree just after it (cd9b0605f) and out of today's). The old line, verbatim:
  //> ok('O7 (control): a piece with no figure makes the same Word file and the same PDF pages as before, but for the hidden marks of its Sections and the list style\'s own line', asWas === WAS.word && styled.split(LIST).length === 2 && w !== u && p === WAS.pdf, { w, u, asWas, p });
  ok('O7 (control): a piece with no figure makes the same Word file and the same PDF pages as before, but for the hidden marks of its Sections the list style\'s own line and a head\'s own room', asWas === WAS.word && styled.split(LIST).length === 2 && w !== u && p === '934223dd65306c0c01bf74064f9a65b0bbc9801847f651768bfc099926af614c', { w, u, asWas, p });
} catch (e) { ok('O7 (control): a piece with no figure makes the same Word file and the same PDF pages as before', false, String(e)); }

let O = null, figures = null, captions = null, chart = null, html = null;
try {
  figures = load('../../src/store/figures.ts');
  captions = load('../../src/store/figureCaptions.ts');
  chart = load('../../src/store/chartDraw.ts');
  html = load('../../src/reorg/publishingHtml.ts', { '../store/markRuns': marks });
  O = load('../../src/store/figureOut.ts', { './figures': figures, './figureCaptions': captions, './chartDraw': chart });
} catch (e) { for (const n of NAMES.filter((x) => x !== 'O7')) ok(`${n} (the files that carry a figure out)`, false, String(e)); }

if (O) {
  const SAY = { picture: 'Picture', missing: 'This picture isn’t on this device.' };
  const TABLE = figures.makeTable(['Month', 'Boats'], [['May', '12'], ['June', '**140**']], 'Boats counted');
  const counters = { figure: 0, table: 0 };
  const a = O.liftFigures(`Before it.\n${TABLE}\nAfter it.`, 'APA', counters, SAY);
  const b = O.liftFigures(TABLE, 'APA', counters, SAY);
  const none = O.liftFigures(PLAIN, 'APA', counters, SAY);
  ok('O1 lifted to its own marker line, numbered through the piece, words without one untouched',
    a.text === `Before it.\n\n${O.figureMarker(0)}\n\nAfter it.` && b.text === O.figureMarker(0) && a.figures[0].above[0][0].t === 'Table 1' && b.figures[0].above[0][0].t === 'Table 2' && none.text === PLAIN && none.figures.length === 0,
    { a: a.text, b: b.text, labels: [a.figures[0]?.above, b.figures[0]?.above] });

  const noted = O.liftFigures(figures.makeTable(['Month', 'Boats'], [['May', '12'], ['June', '140']], 'Boats counted', [['note', 'Counted by hand.']]), 'APA', { figure: 0, table: 0 }, SAY);
  const md = O.putFigures(noted.text, noted.figures, 'md', (s) => s), txt = O.putFigures(noted.text, noted.figures, 'txt', (s) => s);
  ok('O2 Markdown and plain text: the caption by the guide, a real table, the numbers to the right',
    md === '**Table 1**\n\n*Boats counted*\n\n| Month | Boats |\n| --- | ---: |\n| May | 12 |\n| June | 140 |\n\n*Note.* Counted by hand.'
    && txt === 'Table 1\nBoats counted\n\nMonth   Boats\nMay        12\nJune      140\n\nNote. Counted by hand.', { md, txt });

  const cells = O.liftFigures(figures.makeTable(['A <b>', 'B'], [['**x**', '1']], 'C & D'), 'MLA', { figure: 0, table: 0 }, SAY);
  const web = O.putFigures(html.markdownToHtml(cells.text), cells.figures, 'html', html.inlineHtml);
  const pie = O.liftFigures(figures.makeChart('bars', [{ label: 'May', value: 12 }, { label: 'June', value: 140 }], 'Boats'), 'APA', { figure: 0, table: 0 }, SAY);
  const drawn = O.putFigures(html.markdownToHtml(pie.text), pie.figures, 'html', html.inlineHtml);
  const page = O.withFigureStyle(T.wrapHtml('t', web)), bare = T.wrapHtml('t', '<p>x</p>');
  ok('O3 the web page: a real table, her marks read, a chart drawn and said, the figure rules only where there is one',
    web.includes('<table>') && web.includes('<th>A &lt;b&gt;</th>') && web.includes('<td><strong>x</strong></td>') && web.includes('<td class="num">1</td>') && web.includes('C &amp; D') && !web.includes('figure:') && !web.includes('\u0003') && !/<p>\s*<figure/.test(web)
    && drawn.includes('<svg') && /role="img" aria-label="[^"]+"/.test(drawn) && !drawn.includes('figure:chart') && page.includes('figure.wz-fig') && O.withFigureStyle(bare) === bare, { web, drawn: drawn.slice(0, 200) });

  const lifted = O.liftFigures(`Seen.\n\n${figures.makeTable(['Month', 'Boats'], [['May\u0001n\u0002', '12']], 'Boats counted', [['note', 'By hand.']])}`, 'APA', { figure: 0, table: 0 }, SAY);
  const noteds = [part('a', lifted.text, { md: O.putFigures(lifted.text, lifted.figures, 'md', (s) => s), figures: lifted.figures, notes: [{ label: 'n', endnote: false, md: 'Rain that day.', txt: 'Rain that day.', html: 'Rain that day.' }] })];
  const files = unzip(word.proseDocx(null, noteds, null));
  const x = files['word/document.xml'] ?? '';
  const onlyTable = O.liftFigures(figures.makeTable(['A'], [['1']], ''), 'AP', { figure: 0, table: 0 }, SAY);
  const last = unzip(word.proseDocx(null, [part('a', onlyTable.text, { figures: onlyTable.figures })], null))['word/document.xml'] ?? '';
  ok('O4 Word: a real table with repeating column names, caption and note, a footnote from a cell, a paragraph after a table that ends the file',
    balanced(x) && balanced(last) && (x.match(/<w:tbl>/g) ?? []).length === 1 && /<w:tr><w:trPr><w:cantSplit\/><w:tblHeader\/>/.test(x) && x.includes('Table 1') && x.includes('Boats counted') && x.includes('By hand.')
    && /<w:footnoteReference w:id="1"\/>/.test(x) && (files['word/footnotes.xml'] ?? '').includes('Rain that day.') && /<\/w:tbl><w:p\/><w:sectPr>/.test(last) && !x.includes('figure:'), { x: x.slice(x.indexOf('<w:body>'), x.indexOf('<w:body>') + 700), last: last.slice(-300) });

  const laid = pdf.prosePdf(null, [part('a', noted.text, { figures: noted.figures })], null, FONTS);
  const runs = laid.pages[0].runs, rules = laid.pages[0].rules;
  const at = (t) => runs.find((r) => r.text.trim() === t);
  const end = (r) => Math.round((r.x + [...r.text].length * 7.2) * 10) / 10;
  ok('O5 the PDF: a row on one baseline, numbers ending on one edge, three rules',
    at('May') && at('12') && at('May').y === at('12').y && at('June').y === at('140').y && at('Month').y === at('Boats').y && end(at('12')) === end(at('140')) && end(at('140')) === end(at('Boats')) && at('Boats').x > at('Month').x
    && rules.length === 3 && rules[0].y > at('Month').y && rules[1].y < at('Month').y && rules[1].y > at('May').y && rules[2].y < at('June').y && !runs.some((r) => r.text.includes('figure:')), { runs, rules });

  const fill = Array.from({ length: 16 }, (_, i) => `Line ${i + 1}.`).join('\n\n');
  const eight = O.liftFigures(figures.makeTable(['Name', 'Count'], Array.from({ length: 8 }, (_, i) => [`row${i}`, String(i)]), 'Eight'), 'APA', { figure: 0, table: 0 }, SAY);
  const moved = pdf.prosePdf(null, [part('a', `${fill}\n\n${eight.text}`, { figures: eight.figures })], null, FONTS).pages;
  const many = O.liftFigures(figures.makeTable(['Name', 'Count'], Array.from({ length: 90 }, (_, i) => [`row${i}`, String(i)]), 'Ninety'), 'APA', { figure: 0, table: 0 }, SAY);
  const long = pdf.prosePdf(null, [part('a', many.text, { figures: many.figures })], null, FONTS).pages;
  const has = (p, t) => p.runs.some((r) => r.text.trim() === t);
  ok('O6 a short figure moves whole; a long table says its column names again on each page',
    moved.length === 2 && !has(moved[0], 'Table 1') && !has(moved[0], 'row0') && has(moved[1], 'Table 1') && has(moved[1], 'row0') && has(moved[1], 'row7')
    && long.length >= 3 && long.every((p) => has(p, 'Name') && has(p, 'Count')) && has(long[long.length - 1], 'row89'),
    { moved: moved.map((p) => [has(p, 'Table 1'), has(p, 'row0'), has(p, 'row7')]), long: long.map((p) => has(p, 'Name')) });

  const shot = figures.makePicture('abcdefgh', 1200, 800, 'The quay', [['alt', 'A harbour at dawn'], ['fit', 'half']]);
  const lp = O.liftFigures(`Look.\n\n${shot}`, 'APA', { figure: 0, table: 0 }, SAY);
  const f = lp.figures[0];
  const shotMd = O.putFigures(lp.text, lp.figures, 'md', (s) => s);
  const framed = O.figureHtml(f, (s) => s);
  f.art = { jpeg: Uint8Array.from([0xff, 0xd8, 0xff, 0xd9]), w: 1200, h: 800 };
  const shown = O.figureHtml(f, (s) => s);
  const held = [part('a', lp.text, { md: shotMd, figures: lp.figures })];
  const z = unzip(word.proseDocx(null, held, null)), zx = z['word/document.xml'] ?? '';
  const laidPdf = pdf.prosePdf(null, held, null, FONTS), image = laidPdf.pages[0].images?.[0], raw = Buffer.from(laidPdf.bytes).toString('latin1');
  f.art = null;
  const goneWeb = O.figureHtml(f, (s) => s), goneWord = unzip(word.proseDocx(null, held, null))['word/document.xml'] ?? '', gonePdf = pdf.prosePdf(null, held, null, FONTS).pages[0];
  const plot = O.liftFigures(figures.makeChart('bars', [{ label: 'May', value: 12 }], 'Boats'), 'APA', { figure: 0, table: 0 }, SAY);
  const asTable = unzip(word.proseDocx(null, [part('a', plot.text, { figures: plot.figures })], null))['word/document.xml'] ?? '';
  plot.figures[0].art = { jpeg: Uint8Array.from([0xff, 0xd8, 0xff, 0xd9]), w: 1248, h: 720 };
  const asImage = unzip(word.proseDocx(null, [part('a', plot.text, { figures: plot.figures })], null))['word/document.xml'] ?? '';
  ok('O8 a picture and a chart image in each file, a missing picture a line',
    shotMd.includes('[Picture: A harbour at dawn]') && framed.includes('data-fig-file="abcdefgh"') && !framed.includes('src=')
    && shown.includes('src="data:image/jpeg;base64,/9j/2Q=="') && shown.includes('alt="A harbour at dawn"') && shown.includes('style="width:50%"')
    && 'word/media/image1.jpeg' in z && z['word/_rels/document.xml.rels'].includes('Id="rIdImg1"') && z['[Content_Types].xml'].includes('image/jpeg') && balanced(zx) && zx.includes('r:embed="rIdImg1"') && zx.includes('descr="A harbour at dawn"') && zx.includes('<wp:extent cx="2971800" cy="1981200"/>')
    && image && Math.round(image.w) === 234 && Math.round(image.h) === 156 && raw.includes('/Subtype /Image') && raw.includes('/Filter /DCTDecode') && raw.includes('/Im1 Do')
    && goneWeb.includes(SAY.missing) && !goneWeb.includes('<img') && goneWord.includes('This picture isn’t on this device.') && !goneWord.includes('<w:drawing>') && gonePdf.runs.some((r) => r.text.includes('isn’t on this')) && !gonePdf.images
    && asTable.includes('<w:tbl>') && !asTable.includes('<w:drawing>') && asImage.includes('<w:drawing>') && !asImage.includes('<w:tbl>'),
    { shotMd, framed, shown: shown.slice(0, 120), media: Object.keys(z), image: image && [image.w, image.h], goneWeb });
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${JSON.stringify(c.detail).slice(0, 900)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const all = checks.length === NAMES.length;
console.log(passed === checks.length && all ? `\nFIGURES-OUT-UNIT VERIFY: PASS (${checks.length} checks)` : `\nFIGURES-OUT-UNIT VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
process.exit(passed === checks.length && all ? 0 : 1);
