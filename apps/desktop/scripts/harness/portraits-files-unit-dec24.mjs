// EXPORT (Fable, Dec 24, 2:15 am: "Then the portraits"; TRUST's shape, 2:11: castEntries gives { card, text, portrait }, portraits on when any entry has one): Characters with portraits in her files. The
// picture stands beside the person's lines, its place empty where there is none; the words are the page's own, and no file carries a file's id. The real modules are transpiled and run; the Word file
// is unzipped by this file's own reader and the PDF is read by its laid pages.
//   P1  Markdown and plain text: the words alone, a person a blank line apart, nothing of a file
//   P2  the web page: a row each, the picture (its description the name) beside the words, the place empty for one without; the page takes the rows' style only when it has them
//   P3  Word: a row each that does not split, no lines round it, the picture 0.75 x 1 inch in its own cell, the place empty, the words beside; a blank line between two
//   P4  PDF: each picture at the left margin and the words to its right, level with it; a person whole on one page, nothing below the foot; no words or picture lost
//   P5  (control) with no portrait among them there is nothing new: castFigures gives null
// Run: node scripts/harness/portraits-files-unit-dec24.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const read = (rel) => lf(fs.readFileSync(new URL(rel, import.meta.url), 'utf8'));
const load = (rel, mods = {}) => {
  const out = ts.transpileModule(read(rel), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', out)((p) => { if (p in mods) return mods[p]; throw new Error('unstubbed import ' + p); }, module.exports, module);
  return module.exports;
};
const NAMES = ['P1', 'P2', 'P3', 'P4', 'P5'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = JSON.stringify;

const marks = load('../../src/store/markRuns.ts');
const T = load('../../src/reorg/publishingText.ts');
const web = load('../../src/reorg/publishingHtml.ts', { '../store/markRuns': marks });
const geometry = load('../../src/store/pageGeometry.ts');
const zip = load('../../src/store/zipStore.ts');
const roster = { faceForSlug: (s) => ({ name: s }) };
const doc = load('../../src/store/proseDoc.ts', { './inkMarks': load('../../src/store/inkMarks.ts', {}), './markRuns': marks, '../reorg/publishingText': T, './fontRoster': roster });
const word = load('../../src/store/proseDocx.ts', { './inkMarks': load('../../src/store/inkMarks.ts', {}), './zipStore': zip, './pageGeometry': geometry, './markRuns': marks, './proseDoc': doc });
const writer = load('../../src/store/pdfWriter.ts');
const pdf = load('../../src/store/prosePdf.ts', { './inkMarks': load('../../src/store/inkMarks.ts', {}), './proseDoc': doc, './pdfWriter': writer });
const figures = load('../../src/store/figures.ts');
const captions = load('../../src/store/figureCaptions.ts');
const charts = load('../../src/store/chartDraw.ts');
const O = load('../../src/store/figureOut.ts', { './figures': figures, './figureCaptions': captions, './chartDraw': charts, './markRuns': marks });
const CHARS = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('') + '—–…•’‘“”−↩';
const font = (seed) => ({ sfnt: Uint8Array.from({ length: 64 }, (_, i) => (i * seed) & 255), glyphs: new Map([...CHARS].map((c, i) => [c.codePointAt(0), i + 3])), bbox: [-10, -200, 600, 800], ascent: 800, descent: -200, capHeight: 600, italicAngle: 0, unitsPerEm: 1000, widths: new Map(), flags: 0, stemV: 80, name: `F${seed}` });
const FONTS = [3, 5, 7, 9, 11, 13, 17, 19].map(font);
function unzip(bytes) {
  const b = Buffer.from(bytes), out = {};
  for (let at = 0; b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out[b.slice(at + 30, at + 30 + n).toString()] = b.slice(at + 30 + n + x, at + 30 + n + x + size).toString('utf8');
    at += 30 + n + x + size;
  }
  return out;
}
const balanced = (xml) => {
  const open = [];
  for (const m of xml.matchAll(/<(\/?)([A-Za-z][\w:.-]*)[^>]*?(\/?)>/g)) { if (m[3]) continue; if (!m[1]) open.push(m[2]); else if (open.pop() !== m[2]) return false; }
  return open.length === 0;
};
const part = (id, src, more = {}) => ({ id, name: '', level: 0, md: src, txt: src, src, html: '', ...more });
const SAY = { picture: 'Picture', missing: 'not here' };

const PEOPLE = [
  { card: 'maren', text: '**Maren** *of the Quay*\nBorn 1712\nShe keeps the harbour tally.', portrait: 'file:ab12cd34ef' },
  { card: 'jory', text: '**Jory**', portrait: null },
  { card: 'tam', text: '**Tam**\nAlso called The Eel', portrait: 'file:ff00ff00ff' },
];
const art = { jpeg: Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 0xff, 0xd9]), w: 450, h: 600 };
const made = (people) => { const c = O.castFigures?.(people, SAY, (l) => marks.stripLine(l)) ?? null; if (c) c.figures.forEach((f) => { if (f.id) f.art = art; }); return c; };

const cast = made(PEOPLE);
const clean = (s) => !/file:|ab12cd34ef|ff00ff00ff|[\u0003\u0004]/.test(s);

const md = cast ? O.putFigures(cast.text, cast.figures, 'md', web.inlineHtml) : '';
const txt = cast ? O.putFigures(cast.text, cast.figures, 'txt', web.inlineHtml) : '';
ok('P1 Markdown and plain text carry the words alone, a person a blank line apart, and nothing of a file',
  !!cast && md === PEOPLE.map((p) => p.text).join('\n\n') && txt === 'Maren of the Quay\nBorn 1712\nShe keeps the harbour tally.\n\nJory\n\nTam\nAlso called The Eel' && clean(md) && clean(txt), { md, txt });

const page = cast ? O.putFigures(web.markdownToHtml(cast.text), cast.figures, 'html', web.inlineHtml) : '';
const rows = page.match(/<figure class="wz-fig wz-cast-entry">[\s\S]*?<\/figure>/g) ?? [];
const styled = O.withFigureStyle('<html><head><style>body{}</style></head><body>' + page + '</body></html>');
const unstyled = O.withFigureStyle('<html><head><style>body{}</style></head><body><p>x</p></body></html>');
const screen = cast ? O.putFigures(web.markdownToHtml(cast.text), O.castFigures(PEOPLE, SAY, (l) => marks.stripLine(l)).figures, 'html', web.inlineHtml) : '';   // no art yet: the window fills it
ok('P2 the web page: a row each, the picture beside the words, the place empty for one without, and the style only where there are rows',
  rows.length === 3 && /<div class="wz-cast-picture"><img src="data:image\/jpeg;base64,[^"]+" alt="Maren of the Quay" width="72" height="96"><\/div>/.test(rows[0]) && rows[0].includes('<strong>Maren</strong>') && rows[0].includes('She keeps the harbour tally.')
  && rows[1].includes('<div class="wz-cast-picture"></div>') && /<img [^>]*alt="Tam"/.test(rows[2]) && styled.includes('.wz-cast-entry') && !unstyled.includes('.wz-cast')
  && /<img data-fig-file="ab12cd34ef" data-fig-missing="" alt="Maren of the Quay" width="72" height="96">/.test(screen), { rows, screen: screen.slice(0, 300) });

const held = cast ? [part('a', cast.text, { figures: cast.figures })] : null;
const z = held ? unzip(word.proseDocx(null, held, null)) : {};
const x = z['word/document.xml'] ?? '';
const tables = x.match(/<w:tbl>[\s\S]*?<\/w:tbl>/g) ?? [];
ok('P3 Word: a row each that does not split, no lines round it, the picture 0.75 x 1 inch in its own cell, the place empty, and a blank line between',
  tables.length === 3 && tables.every((t) => t.includes('<w:cantSplit/>') && !/w:val="single"/.test(t) && (t.match(/<w:tc>/g) ?? []).length === 2)
  && tables[0].includes('<wp:extent cx="685800" cy="914400"/>') && tables[0].includes('descr="Maren of the Quay"') && !tables[1].includes('<w:drawing>') && tables[2].includes('<w:drawing>')
  && /<\/w:tbl><w:p\/><w:tbl>/.test(x) && tables[0].includes('<w:b/>') && tables[0].includes('harbour tally') && !!z['word/media/image1.jpeg'] && !!z['word/media/image2.jpeg'] && balanced(x), { n: tables.length, first: tables[0]?.slice(0, 500) });

const many = Array.from({ length: 30 }, (_, i) => ({ card: `c${i}`, text: `**Name${i}**\nBorn ${1700 + i}\nRows the Name${i}boat.`, portrait: i % 3 === 1 ? null : `file:aa${i}` }));
const big = made(many);
const pages = big ? pdf.prosePdf(null, [part('b', big.text, { figures: big.figures })], null, FONTS).pages : [];
const left = 72;   // the Normal margin
const where = many.map((p, i) => {
  const at = pages.flatMap((pg, k) => pg.runs.filter((r) => new RegExp(`Name${i}(boat)?\\b`).test(r.text) || r.text.trim() === `${1700 + i}`).map((r) => ({ k, r })));
  return { i, k: [...new Set(at.map((a) => a.k))], x: Math.min(...at.map((a) => a.r.x)), top: Math.max(...at.map((a) => a.r.y)), bottom: Math.min(...at.map((a) => a.r.y)) };
});
const pics = pages.flatMap((pg, k) => (pg.images ?? []).map((m) => ({ k, ...m })));
const faced = many.map((p, i) => [p, where[i]]).filter(([p]) => p.portrait);
const level = faced.every(([, w], n) => { const m = pics[n]; return !!m && w.k[0] === m.k && Math.abs(m.x - left) < 0.5 && m.w === 54 && m.h === 72 && w.x >= m.x + m.w + 10 && w.top <= m.y + m.h + 0.01 && w.bottom >= m.y - 0.01; });
const unfaced = many.map((p, i) => [p, where[i]]).filter(([p]) => !p.portrait).every(([, w]) => w.x >= left + 54 + 10);
ok('P4 PDF: each picture at the left margin with its words to the right and level with it, each person whole on one page, nothing below the foot',
  pages.length >= 3 && pics.length === faced.length && level && unfaced && where.every((w) => w.k.length === 1) && pages.every((pg) => pg.runs.every((r) => r.y >= 72) && (pg.images ?? []).every((m) => m.y >= 72 - 0.5)),
  { pages: pages.length, pics: pics.length, faced: faced.length, level, unfaced, split: where.filter((w) => w.k.length !== 1).slice(0, 3), sample: [pics[0], where[0]] });

ok('P5 (control) with no portrait among them there is nothing new', !!O.castFigures && O.castFigures([{ card: 'jory', text: '**Jory**', portrait: null }], SAY, (l) => l) === null);

let fails = 0;
for (const name of NAMES) {
  const c = checks.find((y) => y.name.startsWith(name));
  const pass = !!c?.pass;
  if (!pass) fails += 1;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${c?.name ?? name}${pass ? '' : '  ' + J(c?.detail).slice(0, 700)}`);
}
console.log(`PORTRAITS-FILES-UNIT VERIFY: ${fails === 0 ? 'PASS' : 'FAIL'} (${NAMES.length - fails}/${NAMES.length})`);
process.exitCode = fails === 0 ? 0 : 1;
