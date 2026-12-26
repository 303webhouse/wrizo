// EXPORT (Fable, Dec 24): a long table's column heads, in the PDF, where a single ROW is taller than a page (a cell with a great many words). SCRIPT's figures-out-unit holds the ordinary case (a break
// between rows says the heads again; O6) and Word's (O4: the head row is w:tblHeader, so Word says it again wherever it breaks, a tall row's own break included).
//   H1  every page the table stands on says the column names, a page that a row runs on to included, and no line of the row is lost or printed twice
//   H2  no line stands below the page's foot, and the heads stand above the row's lines
//   H3  (control) the same table with short rows is laid exactly as before: the heads once a page, the same pages
// Run: node scripts/harness/figure-heads-unit-dec24.mjs   (from apps/desktop; browserless)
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
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });

const marks = load('../../src/store/markRuns.ts');
const T = load('../../src/reorg/publishingText.ts');
const roster = { faceForSlug: (s) => ({ name: s }) };
const doc = load('../../src/store/proseDoc.ts', { './inkMarks': load('../../src/store/inkMarks.ts', {}), './markRuns': marks, '../reorg/publishingText': T, './fontRoster': roster });
const writer = load('../../src/store/pdfWriter.ts');
const pdf = load('../../src/store/prosePdf.ts', { './inkMarks': load('../../src/store/inkMarks.ts', {}), './proseDoc': doc, './pdfWriter': writer });
const figures = load('../../src/store/figures.ts');
const captions = load('../../src/store/figureCaptions.ts');
const charts = load('../../src/store/chartDraw.ts');
const O = load('../../src/store/figureOut.ts', { './figures': figures, './figureCaptions': captions, './chartDraw': charts });
const CHARS = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('') + '—–…•’‘“”−↩';
const font = (seed) => ({ sfnt: Uint8Array.from({ length: 64 }, (_, i) => (i * seed) & 255), glyphs: new Map([...CHARS].map((c, i) => [c.codePointAt(0), i + 3])), bbox: [-10, -200, 600, 800], ascent: 800, descent: -200, capHeight: 600, italicAngle: 0, flags: 32, stemV: 80, name: 'F' + seed });
const FONTS = [3, 5, 7, 9, 11, 13, 17, 19].map(font);
const SAY = { picture: 'Picture', missing: 'not here' };
const part = (id, src, more = {}) => ({ id, name: '', level: 0, md: src, txt: src, src, html: '', ...more });

const pagesOf = (rows) => {
  const lifted = O.liftFigures(figures.makeTable(['Name', 'Count'], rows, 'Boats'), 'APA', { figure: 0, table: 0 }, SAY);
  return pdf.prosePdf(null, [part('a', lifted.text, { figures: lifted.figures })], null, FONTS).pages;
};
// one row whose first cell runs to some 200 lines: each word "wNNN" is its own, so a lost or doubled line shows
const words = Array.from({ length: 1400 }, (_, i) => `w${String(i).padStart(4, '0')}`);
const tall = pagesOf([['first', '1'], [words.join(' '), '2'], ['last', '3']]);
const textOf = (p) => p.runs.map((r) => r.text).join(' ');
const has = (p, t) => p.runs.some((r) => r.text.trim() === t);
const holdsRow = (p) => /w\d{4}/.test(textOf(p));
const seen = tall.flatMap((p) => textOf(p).match(/w\d{4}/g) ?? []);
ok('H1 every page the table stands on says the column names, and the tall row loses and doubles nothing',
  tall.filter(holdsRow).length >= 3 && tall.filter(holdsRow).every((p) => has(p, 'Name') && has(p, 'Count')) && seen.length === 1400 && new Set(seen).size === 1400 && has(tall[tall.length - 1], 'last'),
  { pages: tall.length, heads: tall.map((p) => has(p, 'Name')), row: tall.map(holdsRow), words: seen.length });
ok('H2 no line stands below the foot, and the heads stand above the row\'s lines',
  tall.every((p) => p.runs.every((r) => r.y >= 72)) && tall.filter(holdsRow).every((p) => {
    const head = p.runs.find((r) => r.text.trim() === 'Name');
    return !!head && p.runs.filter((r) => /w\d{4}/.test(r.text)).every((r) => r.y < head.y);
  }),
  { lowest: Math.min(...tall.flatMap((p) => p.runs.map((r) => r.y))) });
const short = pagesOf(Array.from({ length: 90 }, (_, i) => [`row${i}`, String(i)]));
ok('H3 (control) with short rows each page says the names once',
  short.length >= 3 && short.every((p) => p.runs.filter((r) => r.text.trim() === 'Name').length === 1),
  { pages: short.length });

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  ' + JSON.stringify(c.detail).slice(0, 900)}`);
console.log(`FIGURE-HEADS-UNIT VERIFY: ${checks.every((c) => c.pass) && checks.length === 3 ? 'PASS' : 'FAIL'} (${checks.length} checks)`);
process.exit(checks.every((c) => c.pass) && checks.length === 3 ? 0 : 1);
