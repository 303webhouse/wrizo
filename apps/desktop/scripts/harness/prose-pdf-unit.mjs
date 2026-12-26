// SCRIPT, D7: THE PROSE PDF, from the same walk as Word, in ONE manuscript face (Courier Prime; Fable, Dec 2, 3:00 am). The real store/proseDoc.ts, prosePdf.ts and pdfWriter.ts are transpiled and run with
// the app's own font files; the PDF is read back by THIS file's own reader (objects, each font's ToUnicode map, text operators and drawn lines), none of it the product's.
//   F1  a PDF of US Letter pages with Courier Prime embedded
//   F2  her words, in the export's order: title, Plan, each Section under its name, notes, endnotes, attachments
//   F3  bold and italic are the face's own bold and italic; underline and strike are drawn under and through the words; superscript and subscript are small and raised or lowered
//   F4  inside one-inch margins, a page number centred at the foot of every page
//   F5  long writing runs over pages, a word longer than a line is broken, and a heading never stands alone at a page's foot
//   F6  a letter the face lacks: no file, and the letters are named
//   F7  the Sections she ticked only; none ticked makes no file; a part that is not prose keeps its characters
//   G   (control) the screenplay's PDF is written byte for byte as before the writer learned sizes, faces and lines
// Run: node scripts/harness/prose-pdf-unit.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const read = (rel) => lf(fs.readFileSync(new URL(rel, import.meta.url), 'utf8'));
const run = (src, mods) => {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', out)((p) => { if (mods && p in mods) return mods[p]; throw new Error('unstubbed import ' + p); }, module.exports, module);
  return module.exports;
};
const checks = [];
const NAMES = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'G'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const done = () => {
  for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${JSON.stringify(c.detail).slice(0, 900)}]`}`);
  const passed = checks.filter((c) => c.pass).length;
  const all = checks.length === NAMES.length;
  console.log(passed === checks.length && all ? `\nPROSE-PDF-UNIT VERIFY: PASS (${checks.length} checks)` : `\nPROSE-PDF-UNIT VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
  process.exit(passed === checks.length && all ? 0 : 1);
};

let W;
// G first: the writer alone, whatever else is there
try {
  W = run(read('../../src/store/pdfWriter.ts'), {});
  const font = (seed, chars) => ({ sfnt: Uint8Array.from({ length: 64 }, (_, i) => (i * seed) & 255), glyphs: new Map([...chars].map((c, i) => [c.codePointAt(0), i + 3])), bbox: [-10, -200, 600, 800], ascent: 750, descent: -250, capHeight: 600 });
  const fonts = [font(3, 'ABCDEFGHIJ klmnop.'), font(7, 'łžš ')];
  const pages = [[{ x: 108, y: 711, text: 'ABC klm.' }, { x: 115.2, y: 699, text: 'D łž E' }], [{ x: 108, y: 711, text: 'HIJ' }]];
  const sum = crypto.createHash('sha256').update(W.writePdf(pages, fonts)).digest('hex');
  ok('G (control): the screenplay\'s PDF is written byte for byte as before', sum === 'ed7cc9c3f0edd3c3c5b10dfeac000c1604542a61af67d4af7e167eabb4a11d39', { sum });
} catch (e) { ok('G (control): the writer runs', false, String(e && e.stack || e).slice(0, 500)); }

let D, P, T, fonts;
try {
  const marks = run(read('../../src/store/markRuns.ts'), {});
  T = run(read('../../src/reorg/publishingText.ts'), {});
  D = run(read('../../src/store/proseDoc.ts'), { './inkMarks': run(read('../../src/store/inkMarks.ts'), {}), './markRuns': marks, '../reorg/publishingText': T, './fontRoster': { faceForSlug: (s) => ({ name: s }) } });
  P = run(read('../../src/store/prosePdf.ts'), { './inkMarks': run(read('../../src/store/inkMarks.ts'), {}), './proseDoc': D, './pdfWriter': W });
  const face = async (name) => W.readWoff(new Uint8Array(fs.readFileSync(new URL(`../../node_modules/@fontsource/courier-prime/files/courier-prime-${name}.woff`, import.meta.url))));
  fonts = [];
  for (const style of ['400-normal', '700-normal', '400-italic', '700-italic']) for (const set of ['latin', 'latin-ext']) fonts.push(await face(`${set}-${style}`));
} catch (e) {
  for (const n of NAMES.filter((x) => x !== 'G')) ok(`${n}: the modules load`, false, String((e && e.message) || e));
  done();
}

// ---- this check's own PDF reader
const readPdf = (bytes) => {
  const s = Buffer.from(bytes).toString('latin1');
  const obj = {};
  for (const m of s.matchAll(/(?:^|\n)(\d+) 0 obj\n([\s\S]*?)\nendobj/g)) obj[m[1]] = m[2];
  const stream = (n) => { const b = obj[n] || ''; const at = b.indexOf('stream\n'); return at < 0 ? '' : b.slice(at + 7, b.lastIndexOf('\nendstream')); };
  const pagesTree = Object.values(obj).find((o) => /\/Type \/Pages/.test(o));
  const kids = [...(/\/Kids \[([^\]]*)\]/.exec(pagesTree) || ['', ''])[1].matchAll(/(\d+) 0 R/g)].map((m) => m[1]);
  const cmap = (fontId) => {
    const t = (obj[fontId] || '').match(/\/ToUnicode (\d+) 0 R/);
    const map = new Map();
    for (const block of stream(t ? t[1] : '').matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) for (const p of block[1].matchAll(/<([0-9A-F]{4})> <([0-9A-F]+)>/g)) map.set(p[1], String.fromCharCode(...p[2].match(/.{4}/g).map((h) => parseInt(h, 16))));
    return map;
  };
  return {
    header: s.slice(0, 8), raw: s,
    pages: kids.map((k) => {
      const page = obj[k];
      const fontRefs = [...(/\/Font << ([^>]*)>>/.exec(page) || ['', ''])[1].matchAll(/\/(F\d) (\d+) 0 R/g)];
      const maps = Object.fromEntries(fontRefs.map((m) => [m[1], cmap(m[2])]));
      const contents = (page.match(/\/Contents (\d+) 0 R/) || [])[1];
      const ops = stream(contents);
      const texts = [...ops.matchAll(/BT \/(F\d) ([\d.]+) Tf (-?[\d.]+) (-?[\d.]+) Td <([0-9A-F]*)> Tj ET/g)].map((m) => ({ font: m[1], size: +m[2], x: +m[3], y: +m[4], text: (m[5].match(/.{4}/g) || []).map((g) => maps[m[1]]?.get(g) ?? '?').join('') }));
      const lines = [...ops.matchAll(/(-?[\d.]+) (-?[\d.]+) m (-?[\d.]+) (-?[\d.]+) l S/g)].map((m) => ({ x1: +m[1], y: +m[2], x2: +m[3] }));
      return { box: (page.match(/\/MediaBox \[([^\]]*)\]/) || [])[1], texts, lines };
    }),
  };
};
const CH = 7.2;
// one page's visual lines, top to bottom, each its runs left to right; the page number's line is the one at the foot
const rows = (page) => {
  const by = new Map();
  // runs on one baseline are one line (a raised or lowered note sits within 5 pt of it)
  for (const t of page.texts.slice().sort((a, b) => b.size - a.size)) { const y = [...by.keys()].find((k) => Math.abs(k - t.y) <= 5) ?? t.y; if (!by.has(y)) by.set(y, []); by.get(y).push(t); }
  return [...by.entries()].sort((a, b) => b[0] - a[0]).map(([y, rs]) => ({ y, runs: rs.sort((a, b) => a.x - b.x), text: rs.sort((a, b) => a.x - b.x).map((r, i) => (i && r.x - (rs[i - 1].x + [...rs[i - 1].text].length * CH * rs[i - 1].size / 12) > 3 ? ' ' : '') + r.text).join('') }));
};
const bodyRows = (pdf) => pdf.pages.flatMap((p) => rows(p).filter((r) => r.y > 50));
const make = (title, parts, ids = null, plan = null, attach = null) => {
  const out = P.prosePdf(title, parts, ids, fonts, plan, attach);
  if (!out) return null;
  if (out.missing) return out;
  return readPdf(out.bytes);
};
// PARKED (SUPERSEDED, Dec 20, the export honours Page Setup): a Section with no setup of its own now takes the app's default (spacing 1.6, no number), so the file these checks read is no longer the file they were written about. The old line, verbatim:
// const part = (id, name, md, more = {}) => ({ id, name, level: 0, md, txt: more.txt ?? md, html: '', ...more });
// The successor gives every Section Page Setup the way the file always was (margins normal, spacing 1, a number at the foot's centre); prose-pdf-settings-unit.mjs reads what each setting does.
const TODAY = { margins: 'normal', lineSpacing: 1, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const part = (id, name, md, more = {}) => ({ id, name, level: 0, md, txt: more.txt ?? md, html: '', page: TODAY, ...more });

try {
  const note = (label, endnote, md) => ({ label, endnote, md, txt: md, html: md });
  const parts = [
    part('a', 'Morning', `The ferry is late.${T.noteMarker('1')} She waits.${T.noteMarker('e')}`, { txt: '', notes: [note('1', false, 'Again.'), note('e', true, 'The last note.')] }),
    part('b', 'Evening', 'Nobody comes.', { level: 1 }),
  ];
  const plan = { label: 'The Plan', rows: [{ number: '1', depth: 0, title: 'The wait' }, { number: '1.1', depth: 1, title: 'The boat' }] };
  const attach = { label: 'Assets', items: [{ title: 'Ferry notes', md: 'Salt and rope.', txt: 'Salt and rope.', html: '' }] };
  const all = make('The Long Day', parts, null, plan, attach);
  ok('F1: a PDF of US Letter pages with Courier Prime embedded', all?.header === '%PDF-1.7' && all.pages.length > 0 && all.pages.every((p) => p.box === '0 0 612 792') && /CourierPrime/.test(all.raw) && /\/FontFile2 /.test(all.raw), { header: all?.header, boxes: all?.pages?.map((p) => p.box) });
  const got = bodyRows(all).map((r) => r.text.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const want = ['The Long Day', 'The Plan', '1 The wait', '1.1 The boat', 'Morning', 'The ferry is late.1 She waits.i', '1 Again.', 'Evening', 'Nobody comes.', 'i The last note.', 'Assets', 'Ferry notes', 'Salt and rope.'];
  // PARKED (SUPERSEDED, Dec 24, Fable Dec 23 11:56 pm: the PDF's footnotes stand at the foot of the page that cites them, not at their Section's end). The old line, verbatim:
  // ok('F2: her words in the export\'s order', JSON.stringify(got) === JSON.stringify(want), { got });
  // The successor: the same words in the same order, footnote 1 at the foot of its page (prose-pdf-footnotes-unit-dec24.mjs reads where it stands)
  const wantFoot = [...want.filter((w) => w !== '1 Again.'), '1 Again.'];
  ok('F2: her words in the export\'s order, a footnote at its page\'s foot', JSON.stringify(got) === JSON.stringify(wantFoot), { got });

  const m = make(null, [part('m', '', 'plain **bold** *italic* ***both*** __under__ ~~gone~~ x^2^ H~2~O')]);
  const t = m.pages[0].texts, line = m.pages[0].lines;
  const of = (w) => t.find((r) => r.text.trim() === w);
  const at = (w) => { for (const r of t) { const i = r.text.indexOf(w); if (i >= 0) return { x: r.x + (i * CH * r.size) / 12, y: r.y }; } return null; };   // a word may share its run with the words beside it
  const under = at('under'), gone = at('gone'), sup = t.find((r) => r.text === '2' && r.y > of('plain').y), sub = t.find((r) => r.text === '2' && r.y < of('plain').y);
  const faces = { plain: of('plain')?.font, bold: of('bold')?.font, italic: of('italic')?.font, both: of('both')?.font };
  const under_ = under && line.find((l) => Math.abs(l.x1 - (under.x)) < 8 && l.y < under.y && l.x2 - l.x1 >= 5 * CH - 1);
  const strike = gone && line.find((l) => l.y > gone.y && l.y < gone.y + 8 && l.x2 - l.x1 >= 4 * CH - 1);
  ok('F3: bold and italic are the face\'s own, underline and strike are drawn, superscript and subscript are small, raised and lowered',
    faces.plain === 'F1' && faces.bold === 'F3' && faces.italic === 'F5' && faces.both === 'F7' && !!under_ && !!strike && !!sup && sup.size < 12 && !!sub && sub.size < 12,
    { faces, under, gone, line, sup, sub });

  const long = make('T', Array.from({ length: 4 }, (_, i) => part('p' + i, `Part ${i}`, Array.from({ length: 12 }, (_, k) => `Line ${i}.${k} ` + 'word '.repeat(30)).join('\n\n'))));
  const inside = long.pages.every((p) => p.texts.filter((r) => r.y > 50).every((r) => r.x >= 71.9 && r.x + [...r.text].length * CH * r.size / 12 <= 540.1 && r.y >= 71 && r.y <= 721));
  const numbers = long.pages.map((p, i) => { const r = p.texts.filter((x) => x.y <= 50); return r.length === 1 && r[0].text === String(i + 1) && Math.abs(r[0].x + String(i + 1).length * CH / 2 - 306) < 1; });
  ok('F4: inside one-inch margins, a page number centred at the foot of every page', inside && numbers.every(Boolean), { inside, numbers });
  const word = 'x'.repeat(200);
  const broke = make(null, [part('w', '', word)]);
  const pieces = bodyRows(broke).map((r) => r.text);
  const heads = long.pages.map((p) => rows(p).filter((r) => r.y > 50).at(-1)).filter((r) => r && /^Part \d$/.test(r.text.trim()));
  ok('F5: long writing runs over pages, a long word is broken, and no heading stands alone at a page\'s foot', long.pages.length > 2 && pieces.join('') === word && pieces.length === 4 && heads.length === 0, { pages: long.pages.length, pieces: pieces.map((x) => x.length), heads: heads.map((h) => h.text) });

  const lacks = make(null, [part('z', '', 'Chapter 一 and a rocket 🚀.')]);
  ok('F6: a letter the face lacks: no file, and the letters are named', !!lacks?.missing && lacks.missing.includes('一') && lacks.missing.includes('🚀') && !lacks.pages, lacks);

  const some = make('The Long Day', parts, ['b']);
  const none = P.prosePdf('The Long Day', parts, [], fonts, null, null);
  const board = make(null, [part('k', '', 'x', { txt: '**stars** # not a heading', plain: true })]);
  ok('F7: the ticked Sections only; none ticked makes no file; a part that is not prose keeps its characters',
    JSON.stringify(bodyRows(some).map((r) => r.text)) === JSON.stringify(['The Long Day', 'Evening', 'Nobody comes.']) && none === null && bodyRows(board).map((r) => r.text).join(' ') === '**stars** # not a heading' && board.pages[0].texts[0].font === 'F1',
    { some: bodyRows(some).map((r) => r.text), none: none === null, board: bodyRows(board).map((r) => r.text) });
} catch (e) {
  for (const name of NAMES) if (!checks.some((c) => c.name.startsWith(name))) ok(`${name}: it ran`, false, String((e && e.stack) || e).slice(0, 600));
}
done();
