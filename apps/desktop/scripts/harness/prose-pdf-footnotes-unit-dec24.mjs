// EXPORT: THE PDF'S FOOTNOTES STAND AT THE FOOT OF THE PAGE THAT CITES THEM (Fable, Dec 23, 11:56 pm: "as Word's and now Publish's do"). The real store/proseDoc.ts, prosePdf.ts and pdfWriter.ts
// are transpiled and run with the app's own font files; each page is read back as the writer lays it (its runs, their left, baseline and size, and its rules).
//   N1  a footnote stands at its page's foot, in 10 point, under a short rule, and not at its Section's end
//   N2  a note cited on page 2 stands on page 2
//   N3  a line and its note never part: where the note will not fit, the line goes to the next page with it
//   N4  no line of her words runs into a note
//   N5  a note longer than the room goes on at the next page's foot, every word once and in order
//   N6  numbers count on across Sections, a second citation repeats no note, endnotes follow the last words, a note cited nowhere is a paragraph (as the Word file has them)
//   N7  a note stands above a footer and the page number
//   N8  a file with no note is laid as it was
//   N9  a note cited in a figure's cell: the figure still moves whole, and its note goes with it
//   N10 a long table breaks before the row whose note would not fit, and says its column names again
//   N11 a tall picture whose caption cites a note stays with its caption, drawn a little smaller, above the note
//   N12 a note longer than its page under a caption: the picture stands clear of the note that runs on, never drawn over it and never shrunk to a sliver
//   N13 at double spacing a picture stays above the foot margin and above a page's notes, whatever its height
//   N14 behind a note that runs on, a heading stays with the line after it
// Run: node scripts/harness/prose-pdf-footnotes-unit-dec24.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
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
const NAMES = ['N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7', 'N8', 'N9', 'N10', 'N11', 'N12', 'N13', 'N14'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const done = () => {
  for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${JSON.stringify(c.detail).slice(0, 900)}]`}`);
  const passed = checks.filter((c) => c.pass).length;
  const all = checks.length === NAMES.length;
  console.log(passed === checks.length && all ? `\nPROSE-PDF-FOOTNOTES-UNIT VERIFY: PASS (${checks.length} checks)` : `\nPROSE-PDF-FOOTNOTES-UNIT VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
  process.exit(passed === checks.length && all ? 0 : 1);
};

let P, T, fonts;
try {
  const W = run(read('../../src/store/pdfWriter.ts'), {});
  const marks = run(read('../../src/store/markRuns.ts'), {});
  T = run(read('../../src/reorg/publishingText.ts'), {});
  const D = run(read('../../src/store/proseDoc.ts'), { './inkMarks': run(read('../../src/store/inkMarks.ts'), {}), './markRuns': marks, '../reorg/publishingText': T, './fontRoster': { faceForSlug: (s) => ({ name: s }) } });
  P = run(read('../../src/store/prosePdf.ts'), { './inkMarks': run(read('../../src/store/inkMarks.ts'), {}), './proseDoc': D, './pdfWriter': W });
  const face = async (name) => W.readWoff(new Uint8Array(fs.readFileSync(new URL(`../../node_modules/@fontsource/courier-prime/files/courier-prime-${name}.woff`, import.meta.url))));
  fonts = [];
  for (const style of ['400-normal', '700-normal', '400-italic', '700-italic']) for (const set of ['latin', 'latin-ext']) fonts.push(await face(`${set}-${style}`));
} catch (e) {
  for (const n of NAMES) ok(`${n}: the modules load`, false, String((e && e.stack) || e));
  done();
}

// normal margins: the first baseline at 711, a line every 12 at single spacing, the lowest at 72 or above; 65 characters a line
const TODAY = { margins: 'normal', lineSpacing: 1, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const note = (label, md, endnote = false) => ({ label, endnote, md, txt: md, html: md });
const ref = (l) => T.noteMarker(l);
const part = (id, name, md, notes = [], page = TODAY) => ({ id, name, level: 0, md, txt: md, src: md, html: '', page, ...(notes.length ? { notes } : {}) });
const paras = (n, from = 1) => Array.from({ length: n }, (_, i) => `Line ${from + i} of hers.`).join('\n\n');
const make = (parts, ids = null) => { const out = P.prosePdf(null, parts, ids, fonts); return out && !out.missing ? out : null; };
/** A page's lines, top to bottom: its baseline, its words and the size of its words. A raised number sits 4 above its line. */
const rows = (page) => {
  const by = new Map();
  for (const t of page.runs.slice().sort((a, b) => (b.size ?? 12) - (a.size ?? 12))) { const y = [...by.keys()].find((k) => Math.abs(k - t.y) <= 4.5) ?? t.y; if (!by.has(y)) by.set(y, []); by.get(y).push(t); }
  return [...by.entries()].sort((a, b) => b[0] - a[0]).map(([y, rs]) => ({ y, size: Math.max(...rs.map((r) => r.size ?? 12)), text: rs.sort((a, b) => a.x - b.x).map((r) => r.text).join('') }));
};
const words = (page) => rows(page).filter((r) => r.y >= 71).map((r) => r.text);   // the head, foot and number stand under the margin
/** The rule over a page's notes: two inches from the left margin. */
const sep = (page) => page.rules.filter((r) => Math.abs(r.x1 - 72) < 0.01 && Math.abs(r.x2 - r.x1 - 144) < 0.01);
/** On every page with notes: her words above the rule, the notes under it. */
const apart = (out) => out.pages.every((p) => { const r = sep(p)[0]; return !r || rows(p).filter((x) => x.y >= 71).every((x) => (x.size === 10 ? x.y < r.y : x.y > r.y + 3)); });
const all = [];

{
  const out = make([part('a', 'Morning', `The ferry is late.${ref('1')}\n\nShe waits.`, [note('1', 'Again.')]), part('b', 'Evening', 'Nobody comes.')]);
  const w = out ? words(out.pages[0]) : [];
  const r = out ? rows(out.pages[0]).filter((x) => x.y >= 71) : [];
  all.push(out);
  ok('N1 a footnote stands at its page\'s foot, in 10 point, under a short rule, and not at its Section\'s end', !!out && out.pages.length === 1 && JSON.stringify(w) === JSON.stringify(['Morning', 'The ferry is late.1', 'She waits.', 'Evening', 'Nobody comes.', '1 Again.'])
    && Math.abs(r.at(-1).y - 72) < 0.01 && r.at(-1).size === 10 && sep(out.pages[0]).length === 1 && sep(out.pages[0])[0].y > 72 && sep(out.pages[0])[0].y < r.at(-2).y, { w, last: r.at(-1), sep: out && sep(out.pages[0]) });
}
{
  const out = make([part('a', '', `${paras(30)}\n\nCited here.${ref('1')}\n\n${paras(30, 40)}`, [note('1', 'On the second page.')])]);
  const w = out ? out.pages.map(words) : [];
  all.push(out);
  ok('N2 a note cited on page 2 stands on page 2', !!out && out.pages.length === 3 && w[1].includes('Cited here.1') && w[1].at(-1) === '1 On the second page.' && !w[0].some((t) => t.includes('second page')) && !w[2].some((t) => t.includes('second page'))
    && sep(out.pages[0]).length === 0 && sep(out.pages[1]).length === 1 && sep(out.pages[2]).length === 0, { pages: w.map((p) => [p[0], p.at(-1), p.length]) });
}
{
  // 27 one-line paragraphs fill a page (711 down to 87): the 27th cites a note, and there is no room for it under that line
  const out = make([part('a', '', `${paras(26)}\n\nThe last line cites.${ref('1')}\n\nThen on.`, [note('1', 'Held together.')])]);
  const w = out ? out.pages.map(words) : [];
  all.push(out);
  ok('N3 a line and its note never part: the line goes to the next page with it', !!out && out.pages.length === 2 && w[0].length === 26 && w[0].at(-1) === 'Line 26 of hers.' && JSON.stringify(w[1]) === JSON.stringify(['The last line cites.1', 'Then on.', '1 Held together.']) && sep(out.pages[0]).length === 0, { w: w.map((p) => [p.length, p.at(-2), p.at(-1)]) });
}
{
  const long = Array.from({ length: 1400 }, (_, i) => `w${i}`).join(' ');   // more lines than a page holds
  const out = make([part('a', '', `Cited at once.${ref('1')}\n\n${paras(60)}`, [note('1', long)])]);
  const noteWords = out ? out.pages.flatMap((p) => rows(p).filter((r) => r.size === 10 && r.y >= 71).map((r) => r.text)).join(' ').replace(/^1 /, '').split(/\s+/) : [];
  // over a note that runs on, the rule is the whole measure
  const across = out ? out.pages.map((p) => p.rules.filter((r) => Math.abs(r.x1 - 72) < 0.01 && Math.abs(r.x2 - 540) < 0.01).length) : [];
  all.push(out);
  ok('N5 a note longer than the room goes on at the next page\'s foot, every word once and in order', !!out && JSON.stringify(noteWords) === JSON.stringify(long.split(' ')) && sep(out.pages[0]).length === 1 && across[1] === 1 && words(out.pages[0]).includes('Cited at once.1')
    && out.pages.every((p) => rows(p).every((r) => r.y > 30)) && out.pages.flatMap(words).includes('Line 60 of hers.'), { pages: out?.pages.length, across, n: noteWords.length });
}
{
  const out = make([
    part('a', 'One', `First.${ref('x')} An end.${ref('e')} Again.${ref('x')}`, [note('x', 'Note x.'), note('e', 'At the end.', true), note('u', 'Cited nowhere.')]),
    part('b', 'Two', `Second.${ref('y')}`, [note('y', 'Note y.')]),
  ]);
  const w = out ? words(out.pages[0]) : [];
  all.push(out);
  ok('N6 numbers count on, a second citation repeats no note, endnotes follow the last words, a note cited nowhere is a paragraph', JSON.stringify(w) === JSON.stringify(['One', 'First.1 An end.i Again.1', 'Cited nowhere.', 'Two', 'Second.2', 'i At the end.', '1 Note x.', '2 Note y.']), w);
}
ok('N4 no line of her words runs into a note', all.length === 5 && all.every((o) => !!o && apart(o)), all.map((o) => (o ? apart(o) : null)));
{
  const foot = { ...TODAY, footers: { on: true, text: 'The Salt Road' } };
  const out = make([part('a', '', `Cited.${ref('1')}\n\n${paras(5)}`, [note('1', 'Above the foot.')], foot)]);
  const r = out ? rows(out.pages[0]) : [];
  const n = r.findIndex((x) => x.text === '1 Above the foot.');
  ok('N7 a note stands above a footer and the page number', n > 0 && r.slice(n + 1).map((x) => x.text).join('|') === 'The Salt Road|1' && r[n].y >= 71, r.slice(-4));
}
{
  const out = make([part('a', 'Morning', paras(40))]);
  const w = out ? out.pages.map(words) : [];
  ok('N8 a file with no note is laid as it was', !!out && out.pages.length === 2 && w[0].length === 27 && w[0][0] === 'Morning' && w[0].at(-1) === 'Line 26 of hers.' && out.pages.every((p) => p.rules.length === 0), { w: w.map((p) => [p.length, p[0], p.at(-1)]) });
}
{
  // 23 paragraphs, then a table of three rows: it fits under them, but not with the three lines of the note its last row cites
  const table = { kind: 'table', above: [[{ t: 'Table 1. Tides' }]], below: [], head: ['Day', 'High'], rows: [['One', 'Two'], ['Three', 'Four'], ['Five', `Sixteen${ref('1')}`]], right: [false, false], part: 1, alt: '', words: { picture: 'Picture', missing: 'Missing' } };
  const p = { ...part('a', '', `${paras(23)}\n\nx${ref('1')}`, [note('1', 'A note long enough to take three lines of the foot of its page, so that the table above it would have no room left to stand in, and must go on to the next page whole.')]), src: `${paras(23)}\n\n\u00030\u0004`, figures: [table] };
  const out = make([p]);
  const w = out ? out.pages.map(words) : [];
  const onTwo = ['Table 1. Tides', 'Day', 'One', 'Three', 'FiveSixteen1'];   // the widest cell holds its raised number on its own line
  ok('N9 a note cited in a figure\'s cell: the figure still moves whole, and its note goes with it', !!out && out.pages.length === 2 && w[0].length === 23 && onTwo.every((t) => w[1].some((x) => x.startsWith(t))) && sep(out.pages[0]).length === 0 && sep(out.pages[1]).length === 1 && w[1].at(-3).startsWith('1 A note long'), { w: w.map((x) => [x.length, x.slice(-9)]) });
}
{
  // a table longer than a page: its 51st row cites a note, and there is room for the row but not for the note under it
  const table = { kind: 'table', above: [[{ t: 'Table 1. Long' }]], below: [], head: ['Day', 'High'], rows: Array.from({ length: 60 }, (_, i) => [`r${i}`, i === 50 ? `h${i}${ref('1')}` : `h${i}`]), right: [false, false], part: 1, alt: '', words: { picture: 'Picture', missing: 'Missing' } };
  const out = make([{ ...part('a', '', `x${ref('1')}`, [note('1', 'Low water.')]), src: '\u00030\u0004', figures: [table] }]);
  const w = out ? out.pages.map(words) : [];
  ok('N10 a long table breaks before the row whose note would not fit, and says its column names again', !!out && out.pages.length === 2 && w[0].at(-1).startsWith('r49') && w[1][0].startsWith('Day') && w[1][1].startsWith('r50') && w[1].at(-1) === '1 Low water.' && sep(out.pages[0]).length === 0 && sep(out.pages[1]).length === 1, { w: w.map((x) => [x.length, x.slice(0, 3), x.slice(-3)]) });
}
{
  // a portrait picture at the full measure would be taller than its page; its caption cites a note of two lines, which takes the foot
  const picture = { kind: 'picture', above: [], below: [], head: [], rows: [], right: [], art: { jpeg: new Uint8Array([255, 216, 255, 217]), w: 600, h: 1200 }, part: 1, alt: '', words: { picture: 'Picture', missing: 'Missing' } };
  const out = make([{ ...part('a', '', `x${ref('1')}`, [note('1', 'Taken from the water on the morning the ferry did not run, by the keeper of the landing.')]), src: '\u00030\u0004', figures: [{ ...picture, above: [[{ t: `Figure 1. The landing${ref('1')}`, i: true }]] }] }]);
  const p = out?.pages[0], image = p?.images?.[0], rule = p && sep(p)[0];
  ok('N11 a tall picture whose caption cites a note stays with its caption, drawn a little smaller, above the note', !!out && out.pages.length === 1 && !!image && !!rule && image.y > rule.y && image.h > 400 && Math.abs(image.w / image.h - 0.5) < 0.01 && words(p)[0].startsWith('Figure 1. The landing') && words(p).at(-1) === 'the landing.', { pages: out?.pages.length, image: image && { y: image.y, h: image.h, w: image.w }, rule, w: p && words(p) });
}
{
  // the caption cites a note of 700 words: it takes its page and runs on, and the picture must wait for room clear of it
  const long = Array.from({ length: 700 }, (_, i) => `w${i}`).join(' ');
  const picture = { kind: 'picture', above: [[{ t: `Figure 1. The harbour${ref('1')}`, i: true }]], below: [], head: [], rows: [], right: [], art: { jpeg: new Uint8Array([255, 216, 255, 217]), w: 600, h: 900 }, part: 1, alt: '', words: { picture: 'Picture', missing: 'Missing' } };
  const out = make([{ ...part('a', '', `x${ref('1')}`, [note('1', long)]), src: '\u00030\u0004', figures: [picture] }]);
  const held = out ? out.pages.map((p) => ({ images: p.images ?? [], rules: p.rules })) : [];
  const images = held.flatMap((h) => h.images.map((im) => ({ im, rules: h.rules })));
  const noteWords = out ? out.pages.flatMap((p) => rows(p).filter((r) => r.size === 10 && r.y >= 71).map((r) => r.text)).join(' ').replace(/^1 /, '').split(/\s+/) : [];
  ok('N12 a note longer than its page under a caption: the picture stands clear of the note that runs on', !!out && images.length === 1 && images.every(({ im, rules }) => rules.every((r) => im.y >= r.y + 3) && im.h > 400 && im.y >= 72) && JSON.stringify(noteWords) === JSON.stringify(long.split(' ')),
    { pages: out?.pages.length, images: images.map(({ im, rules }) => ({ y: im.y, h: im.h, rules: rules.map((r) => r.y) })), n: noteWords.length });
}
{
  const twice = { ...TODAY, lineSpacing: 2 };
  const low = [];
  for (let h = 420; h <= 640; h += 1) {
    const picture = { kind: 'picture', above: [], below: [], head: [], rows: [], right: [], art: { jpeg: new Uint8Array([255, 216, 255, 217]), w: 468, h }, part: 1, alt: '', words: { picture: 'Picture', missing: 'Missing' } };
    for (const cited of [false, true]) {
      const out = make([{ ...part('a', '', cited ? `Cited.${ref('1')}` : 'Here.', cited ? [note('1', 'Low water.')] : [], twice), src: `${cited ? `Cited.${ref('1')}` : 'Here.'}\n\n\u00030\u0004`, figures: [picture] }]);
      for (const p of out ? out.pages : []) for (const im of p.images ?? []) if (im.y < 72 || p.rules.some((r) => im.y < r.y + 3 && im.y + im.h > r.y - 3)) low.push({ h, cited, y: +im.y.toFixed(1), rules: p.rules.map((r) => r.y) });
      if (!out) low.push({ h, cited, none: true });
    }
  }
  ok('N13 at double spacing a picture stays above the foot margin and above its page\'s notes', low.length === 0, { n: low.length, first: low.slice(0, 4) });
}
{
  const long = Array.from({ length: 2000 }, (_, i) => `w${i}`).join(' ');
  const out = make([part('a', '', `Cited.${ref('1')}\n\n## Part two\n\nIts first line.`, [note('1', long)])]);
  const w = out ? out.pages.map(words) : [];
  const at = w.findIndex((p) => p.includes('Part two'));
  ok('N14 behind a note that runs on, a heading stays with the line after it', at > 0 && w[at].includes('Its first line.'), { at, pages: w.map((p) => p.filter((t) => !/^w\d/.test(t)).slice(0, 4)) });
}
done();
