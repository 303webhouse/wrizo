// MARKS, TIP 1, THE PURE PARTS, BROWSERLESS (INK, Dec 23; Fable's brief of 8:53 am). The real store/markOps.ts (what her presses do to the list), store/markDraw.ts (how a mark is drawn into a row) and store/draftDecoration.ts's own line decorator are bundled and run.
//   O  PRESSES    a colour over new words makes a mark (and says it was an act); the same colour over a mark's own words takes a plain highlight off; another colour recolours it; a mark with her words on it is not taken off by a colour; the cap stops a NEW mark only;
//                 the stretch is trimmed of space at its ends; an Undo of each act (store/markActs.ts) puts it back by id
//   D  DRAWING    a mark across two lines is two pieces, one per row; a row with none is absent; where two marks share words the newer is drawn on them; the row's html wrapped in spans that never cross a tag (balanced, whatever bold or italic lies under), an entity is one
//                 character, and the words in order are the same with and without; the real decorator's lines (bold, italic, heading, bullet, number, tab, font, quotes) keep every character in order, so a place in the words is a place in the html
//   M  GROUNDS    her words on each mark's ground 4.5:1 or better and each line 3:1 or better against the paper, on the twelve papers of the four themes in both tones, read from the stylesheet itself (src/styles/59-marks.css)
//   P  SPEED      200 marks on a 50,000-word page: cutting them per line and painting the rows that hold them costs a few milliseconds, and a row with none costs nothing
// Run: node scripts/harness/marks-tip1-unit-dec23.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const esbuild = createRequire(createRequire(path.join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const J = JSON.stringify;
const rd = (rel) => lf(fs.readFileSync(path.join(SRC, rel), 'utf8'));
let n = 0;

const STUBS = {
  './fontRoster': 'export const ensureFaceLoaded = () => {}; export const faceForSlug = () => null; export const faceStack = () => "";',
  '../reorg/flag': 'export const reorgFor = () => false; export const REORG = false;',
  './theme': 'export const getTheme = () => "machina";',
  './persistence': 'export const getJournalEntry = () => null; export const peekJournalEntry = () => null; export const saveJournalEntry = () => {};',
  '../reorg/footnotes': 'export const isNoteLine = () => false; export const CITE_FORM = String.raw`\\[@([\\w-]+)\\]`;',
};
async function bundle(entry, over = {}) {
  const res = await esbuild.build({
    stdin: { contents: entry, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
    plugins: [{
      name: 'x', setup(b) {
        b.onResolve({ filter: /^(\.\/fontRoster|\.\.\/reorg\/flag|\.\/theme|\.\.\/reorg\/footnotes|\.\/persistence)$/ }, (a) => ({ path: a.path, namespace: 'stub' }));
        b.onLoad({ filter: /.*/, namespace: 'stub' }, (a) => ({ contents: STUBS[a.path], loader: 'js' }));
        b.onLoad({ filter: /\.ts$/ }, (a) => { const k = path.basename(a.path); return k in over ? { contents: over[k], loader: 'ts' } : undefined; });
      },
    }],
  });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
}
const mut = (file, from, to) => { const s = rd(file); if (s.split(from).length !== 2) throw new Error(`mutant anchor must occur once in ${file}: ${from.slice(0, 50)}`); return s.replace(from, to); };
const T = (k) => `2026-12-23T10:00:${String(k).padStart(2, '0')}.000Z`;

// a small HTML balance reader: every open tag closes, in order
function balanced(html) {
  const stack = [];
  for (const m of html.matchAll(/<(\/?)([a-zA-Z0-9]+)[^>]*>/g)) {
    if (m[1] === '/') { if (stack.pop() !== m[2]) return false; } else if (!/\/>$/.test(m[0])) stack.push(m[2]);
  }
  return stack.length === 0;
}

async function checks(over = {}) {
  const R = [];
  const ok = (name, pass, detail) => R.push([name, !!pass, detail]);
  let X;
  try { X = await bundle("export * from './store/markOps'; export * from './store/markDraw'; export * from './store/markActs'; export { decorateLineForCard } from './store/draftDecoration'; export { locate, MARK_CAP } from './store/marks';", over); }
  catch (e) { return [['the real files load: ' + String(e.message).split('\n')[0].slice(0, 200), false]]; }
  const { afterReplace, restoreAfterReplace, paint, recolour, bin, runOrder, trimmed, piecesOf, runsOf, paintRow, textOfHtml, applyMarkStep, stepFor, decorateLineForCard, locate, MARK_CAP } = X;

  const TEXT = 'The quick brown fox jumps over the lazy dog.\nA second line with words to mark.';
  const at = (s) => { const i = TEXT.indexOf(s); return [i, i + s.length]; };

  // ---- O: her presses
  {
    const [a, b] = at('quick brown');
    const r1 = paint(TEXT, [], {}, a, b, 1, 'm1', T(1));
    ok('O1 a colour over new words makes a mark of those words, in that colour, and says it was an act', r1.marks.length === 1 && r1.marks[0].q === 'quick brown' && r1.marks[0].c === 1 && r1.act?.id === 'm1' && r1.act.before === null && r1.act.after?.q === 'quick brown' && r1.placed.m1.start === a && !r1.refused, r1);
    const r2 = paint(TEXT, r1.marks, r1.placed, a, b, 1, 'm2', T(2));
    ok('O2 the same colour over a plain highlight\'s own words takes it off (a delete stamp), as an act', r2.marks.length === 1 && r2.marks[0].gone === true && r2.marks[0].id === 'm1' && r2.act?.before?.q === 'quick brown' && r2.act.after?.gone === true, r2);
    const r3 = paint(TEXT, r1.marks, r1.placed, a, b, 2, 'm3', T(3));
    ok('O3 another colour over its own words recolours it: still one mark, the same id, the new colour, as an act', r3.marks.length === 1 && r3.marks[0].c === 2 && r3.marks[0].id === 'm1' && r3.act?.before?.c === 1 && r3.act.after?.c === 2, r3);
    const noted = r1.marks.map((m) => ({ ...m, note: 'her comment' }));
    const r4 = paint(TEXT, noted, r1.placed, a, b, 1, 'm4', T(4));
    ok('O4 the same colour over a mark with her words on it takes nothing off: it says a comment stands there (the box opens in tip 2)', r4.refused === 'comment' && r4.id === 'm1' && r4.marks === noted && r4.act === null, r4);
    const r5 = paint(TEXT, r1.marks, r1.placed, a + 2, b - 2, 1, 'm5', T(5));
    ok('O5 words inside a mark (not its stretch) make a NEW mark: two marks overlap, both stay', r5.marks.length === 2 && r5.marks[1].id === 'm5' && r5.marks[1].q === 'ick bro', r5);
    const [c, d] = at('second line');
    ok('O6 the stretch is trimmed of space and line breaks at its two ends', J(trimmed(TEXT, c - 1, d + 1)) === J({ start: c, end: d }) && trimmed(TEXT, 0, 0) === null && trimmed('   \n ', 0, 5) === null && J(trimmed(TEXT, a - 1, a)) === 'null', [trimmed(TEXT, c - 1, d + 1)]);
    const sp = paint(TEXT, [], {}, 3, 4, 1, 'x', T(1));
    ok('O7 an all-space selection makes nothing and says so', sp.refused === 'empty' && sp.marks.length === 0 && sp.act === null, sp);
    const full = Array.from({ length: MARK_CAP }, (_, i) => ({ id: 'f' + i, q: 'w', pre: '', post: '', c: 1, at: T(1) }));
    const rc = paint(TEXT, full, {}, a, b, 1, 'new', T(9));
    ok('O8 at the cap (200) a NEW mark is refused', rc.refused === 'cap' && rc.marks.length === MARK_CAP && rc.act === null, rc.refused);
    const placedFull = { f0: { start: a, end: b } };
    const rrc = recolour(TEXT, full, 'f0', 3, T(9)), rbn = bin(TEXT, full, 'f1', T(9));
    ok('O9 at the cap a recolour and a bin still work (the cap stops a new mark, never one she has)', rrc.marks[0].c === 3 && rrc.act?.after?.c === 3 && rbn.marks[1].gone === true && rbn.act?.after?.gone === true, [rrc.act, rbn.act]);
    void placedFull;
    ok('O10 nothing to recolour or bin for an id that is not there: no act', recolour(TEXT, r1.marks, 'zz', 2, T(9)).act === null && bin(TEXT, r1.marks, 'zz', T(9)).act === null && recolour(TEXT, r1.marks, 'm1', 1, T(9)).act === null);
    // Undo of each, by id (the stack hands back a step; the list is changed in one place)
    const back = (r, k) => (r.act ? applyMarkStep(r.marks, stepFor(r.act, 'undo'), T(k)) : [{ gone: 'no act' }]);
    const undoneMake = back(r1, 20), undoneBin = back(r2, 21), undoneColour = back(r3, 22);
    ok('O11 Ctrl Z of each press goes back by id: a made mark becomes a delete, a bin puts the highlight back, a recolour puts the colour back',
      undoneMake[0].gone === true && !undoneBin[0].gone && undoneBin[0].q === 'quick brown' && undoneColour[0].c === 1 && undoneColour[0].at === T(22), [undoneMake, undoneBin, undoneColour]);
    // order down the page
    const lo = { id: 'lo', q: 'x', pre: '', post: '', c: 1, at: T(5) }, hi = { id: 'hi', q: 'y', pre: '', post: '', c: 2, at: T(1) }, lost = { id: 'lost', q: 'z', pre: '', post: '', c: 3, at: T(2) };
    const order = runOrder([lo, hi, lost, { id: 'del', at: T(9), gone: true }], { lo: { start: 30, end: 31 }, hi: { start: 4, end: 5 } }).map((m) => m.id).join();
    ok('O12 the list runs down the page in order; a mark whose words are gone is last; a delete is not listed', order === 'hi,lo,lost', order);
  }

  // ---- D: drawing
  {
    const lines = TEXT.split('\n'), starts = [0, lines[0].length + 1], lengths = lines.map((l) => l.length);
    const across = { id: 'ac', q: 'x', c: 2, at: T(3), pre: '', post: '' }, one = { id: 'one', q: 'x', c: 1, at: T(1), pre: '', post: '' };
    const [qa] = at('quick');
    const placed = { ac: { start: TEXT.indexOf('dog.'), end: TEXT.indexOf('A second') + 'A second'.length }, one: { start: qa, end: qa + 5 } };
    const pcs = piecesOf([across, one], placed, starts, lengths);
    ok('D1 a mark across two lines is two pieces, one in each row, line-relative; a row with no mark is absent', pcs.size === 2 && pcs.get(0).length === 2 && pcs.get(1).length === 1 && pcs.get(1)[0].start === 0 && pcs.get(1)[0].end === 'A second'.length && pcs.get(0)[0].start === 4 && pcs.get(0)[0].end === 9 && pcs.get(0)[1].end === lengths[0], [...pcs]);
    ok('D2 no marks, or none placed: nothing is cut', piecesOf([], {}, starts, lengths).size === 0 && piecesOf([one], {}, starts, lengths).size === 0);
    const runs = runsOf([{ start: 0, end: 10, c: 1, id: 'old', at: T(1) }, { start: 4, end: 7, c: 2, id: 'new', at: T(2) }]);
    ok('D3 where two marks share words the NEWER is drawn on them; the older keeps the rest, in runs that do not overlap', J(runs.map((r) => [r.id, r.start, r.end])) === J([['old', 0, 4], ['new', 4, 7], ['old', 7, 10]]), runs);
    const plain = 'The quick brown fox';
    const h1 = paintRow(plain, [{ start: 4, end: 9, c: 1, id: 'one', at: T(1) }]);
    ok('D4 plain html: the span wraps exactly the marked words, wears its colour and its id, and the words in order are the same', h1 === 'The <span class="wz-mk wz-mk-1" data-mk="one">quick</span> brown fox' && textOfHtml(h1) === plain, h1);
    const bold = '<span class="md-bold"><span class="md-mark md-mark-hidden">**</span>he<em>llo wor</em>ld<span class="md-mark md-mark-hidden">**</span></span> there';
    const plainBold = textOfHtml(bold);
    const h2 = paintRow(bold, [{ start: 0, end: plainBold.length - 3, c: 3, id: 'b', at: T(1) }]);
    ok('D5 over bold and italic: the span closes before every tag and opens after it, the nesting stays valid, and every character stands in order', balanced(h2) && textOfHtml(h2) === plainBold && (h2.match(/wz-mk-3/g) ?? []).length >= 4, h2);
    const ent = 'a &amp; b &lt;c&gt;';
    const h3 = paintRow(ent, [{ start: 2, end: 5, c: 2, id: 'e', at: T(1) }]);
    ok('D6 an entity is one character: marking "& b" wraps the whole of &amp;, and a place is a place in the words', textOfHtml(h3) === 'a & b <c>' && h3.includes('<span class="wz-mk wz-mk-2" data-mk="e">&amp; b</span>'), h3);
    ok('D7 no pieces: the same html back, byte for byte', paintRow(plain, []) === plain && paintRow(bold, []) === bold);
    ok('D8 two runs side by side are two spans; a run that ends where the row does is closed', paintRow('abcd', [{ start: 0, end: 2, c: 1, id: 'a', at: T(1) }, { start: 2, end: 4, c: 2, id: 'b', at: T(1) }]) === '<span class="wz-mk wz-mk-1" data-mk="a">ab</span><span class="wz-mk wz-mk-2" data-mk="b">cd</span>');
    // a numbered line carries its number as an attribute of the line's own span (the L107 train): a mark on its words keeps it, and the html without the mark is what it was
    {
      const lineN = decorateLineForCard('#. gamma words here', null, '2');
      const at = lineN.indexOf('gamma') - lineN.slice(0, lineN.indexOf('gamma')).replace(/<[^>]*>/g, '').length;   // tags are not characters
      const txt = lineN.replace(/<[^>]*>/g, '');
      const k = txt.indexOf('gamma');
      const painted = paintRow(lineN, [{ start: k, end: k + 5, c: 1, id: 'n', at: T(1) }]);
      ok('D9b a mark on a numbered line keeps the line\'s number (data-n) and draws over its words only', /data-n="2"/.test(painted) && />gamma<\/span>/.test(painted) && textOfHtml(painted) === textOfHtml(lineN) && at >= 0, painted.slice(0, 240));
    }
    // the real decorator
    const LINES = ['Plain words here.', '**bold** and *italic* and __under__ and ~~strike~~', '# A heading with **bold**', '- a bullet with words', '1. numbered words here', '\t\tindented with tabs', 'He said "quote" & it\'s <fine>', '> a quote line', 'x **a *b* c** y', '[words]{font-x}', ''];
    let kept = 0;
    const bad = [];
    for (const ln of LINES) {
      const html = decorateLineForCard(ln, null);
      const same = textOfHtml(html) === ln;
      const pc = ln.length > 4 ? [{ start: 1, end: ln.length - 1, c: 1, id: 'z', at: T(1) }] : [];
      const painted = paintRow(html, pc);
      if (same && balanced(painted) && textOfHtml(painted) === ln) kept += 1; else bad.push([ln, textOfHtml(html), painted]);
    }
    ok('D9 the real decorator\'s lines keep every character in order (a place in the words is a place in the html), and a mark over almost all of each stays balanced', kept === LINES.length, bad);
  }


  // ---- M: the grounds, measured on the stylesheet's own numbers
  {
    const css = over['59-marks.css'] ?? rd('styles/59-marks.css');
    const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; const [r, g, b] = c.map(f); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const cr = (a, b) => { let x = lum(a), y = lum(b); if (x < y) [x, y] = [y, x]; return (x + 0.05) / (y + 0.05); };
    const mixc = (a, b, p) => a.map((v, i) => Math.round(v * p + b[i] * (1 - p)));
    const grab = (block, name) => { const m = new RegExp(`${name}:\\s*(#[0-9A-Fa-f]{6})`).exec(block); return m ? m[1] : null; };
    const dark = /:root\{([^}]*)\}/.exec(css)?.[1] ?? '', light = /:root\[data-page='light'\]\{([^}]*)\}/.exec(css)?.[1] ?? '';
    const pct = (b) => { const m = /--wz-mk-p:\s*(\d+)%/.exec(b); return m ? +m[1] / 100 : NaN; };
    const tones = { dark: { block: dark, p: pct(dark) }, light: { block: light, p: pct(light) } };
    // the papers of the four themes in both tones, as the stylesheets declare them (--paper / --ink-on-paper pairs; read from the sources below so a theme that changes its paper changes this list)
    const PAPERS = [['machina night', '#16181F', '#E6E9F1'], ['machina day', '#F8F9FC', '#13161C'], ['machina neutral night', '#161616', '#E9E9E9'], ['machina neutral day', '#FAFAFA', '#141414'], ['machina2 night', '#1A1B1D', '#E8E8E5'], ['machina2 day', '#FBFBFA', '#1C1C1C'],
      ['arbor day', '#F3EDE1', '#2B2014'], ['arbor night', '#1A1510', '#EFE4CB'], ['flux night', '#0C1826', '#E8F6FA'], ['flux day', '#F4F7F8', '#042632'], ['nomad night', '#140708', '#F0E9D6'], ['nomad day', '#F5F4E6', '#1F2415']];
    const srcs = ['styles/04-flux.css', 'styles/05-machina.css', 'styles/machina-v2.css', 'styles/arbor-v2.css', 'styles/01-tokens.css', 'styles/nomad-v1.css'].map(rd).join('\n').toUpperCase();
    ok('M0 the twelve papers are the ones the stylesheets declare (a theme that changes its paper must change this list)', PAPERS.every(([, p, i]) => srcs.includes(p.toUpperCase()) && srcs.includes(i.toUpperCase())), PAPERS.filter(([, p, i]) => !(srcs.includes(p.toUpperCase()) && srcs.includes(i.toUpperCase()))));
    const rows = [];
    for (const [name, paper, ink] of PAPERS) {
      const tone = lum(hex(paper)) < 0.2 ? 'dark' : 'light';
      const { block, p } = tones[tone];
      for (const k of [1, 2, 3]) {
        const fill = grab(block, `--wz-mk-fill-${k}`), line = grab(block, `--wz-mk-line-${k}`);
        if (!fill || !line || !(p > 0)) { rows.push({ name, k, missing: true }); continue; }
        const ground = mixc(hex(fill), hex(paper), p);
        rows.push({ name, k, words: +cr(hex(ink), ground).toFixed(2), line: +cr(hex(line), hex(paper)).toFixed(2), ground: +cr(ground, hex(paper)).toFixed(2) });
      }
    }
    const worst = (f) => Math.min(...rows.map((r) => (r.missing ? 0 : r[f])));
    ok('M1 her words on each of the three grounds are 4.5:1 or better, on all twelve papers (worst below)', worst('words') >= 4.5, rows.filter((r) => r.missing || r.words < 4.5));
    ok('M2 each line under the words is 3:1 or better against the paper, on all twelve papers', worst('line') >= 3, rows.filter((r) => r.missing || r.line < 3));
    ok('M3 each ground stands off the paper by more than nothing (colour is a help, the line is the sign): 1.12:1 or more', worst('ground') >= 1.12, rows.filter((r) => r.missing || r.ground < 1.12));
    // PARKED (INK, Dec 26; her marks on a screenplay), the line as it stood, verbatim:
    //> ok('M4 the three lines differ: solid, double, dotted; Blue thicker than a 1 px underline and stood on the foot of the line\'s box (a bottom border), never a text-decoration or a ::highlight', /wz-mk-1\{[^}]*--wz-mk-style:solid/.test(css) && /wz-mk-2\{[^}]*--wz-mk-style:double/.test(css) && /wz-mk-3\{[^}]*--wz-mk-style:dotted/.test(css) && /border-bottom-width:calc\(2px \+ 1px \* var\(--wz-t/.test(css) && !/::highlight|text-decoration/.test(css.replace(/\/\*[\s\S]*?\*\//g, '')));
    // SUCCESSOR: a Page's marks as before; a screenplay's are drawn by ::highlight(wz-mk-...) rules of their own at the foot of the sheet, set aside here (script-marks-dec25 reads them).
    ok('M4 the three lines differ: solid, double, dotted; Blue thicker than a 1 px underline and stood on the foot of the line\'s box (a bottom border), never a text-decoration or a ::highlight', /wz-mk-1\{[^}]*--wz-mk-style:solid/.test(css) && /wz-mk-2\{[^}]*--wz-mk-style:double/.test(css) && /wz-mk-3\{[^}]*--wz-mk-style:dotted/.test(css) && /border-bottom-width:calc\(2px \+ 1px \* var\(--wz-t/.test(css) && !/::highlight|text-decoration/.test(css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/::highlight\(wz-mk-[^)]*\)\s*\{[^}]*\}/g, '')));
    if (!globalThis.__mLine) { globalThis.__mLine = true; const w = rows.filter((r) => !r.missing); console.log(`  [M] worst: words ${Math.min(...w.map((r) => r.words))}:1, line ${Math.min(...w.map((r) => r.line))}:1, ground ${Math.min(...w.map((r) => r.ground))}:1`); }
  }

  // ---- P: speed
  {
    const words = 'the quick brown fox jumps over the lazy dog and keeps running'.split(' ');
    const lines = Array.from({ length: 2500 }, (_, i) => Array.from({ length: 20 }, (_, k) => words[(i + k) % words.length]).join(' '));
    const starts = []; let p = 0; for (const l of lines) { starts.push(p); p += l.length + 1; }
    const lengths = lines.map((l) => l.length);
    const marks = Array.from({ length: 200 }, (_, i) => ({ id: 'k' + i, q: 'x', c: 1 + (i % 3), at: T(i % 59), pre: '', post: '' }));
    const placed = {}; marks.forEach((m, i) => { const ln = (i * 12) % lines.length; placed[m.id] = { start: starts[ln] + 4, end: starts[ln] + 30 }; });
    const t0 = performance.now();
    let sink = 0;
    for (let i = 0; i < 20; i += 1) { const pcs = piecesOf(marks, placed, starts, lengths); for (const [ln, arr] of pcs) sink += paintRow(decorateLineForCard(lines[ln], null), arr).length; }
    const ms = (performance.now() - t0) / 20;
    ok('P1 200 marks on 2,500 lines (50,000 words): cut per line and every marked row painted in under 25 ms (measured below), nothing else touched', ms < 25 && sink > 0, { ms: +ms.toFixed(2) });
    if (!globalThis.__pLine) { globalThis.__pLine = true; console.log(`  [P] 200 marks on 50,000 words: ${ms.toFixed(2)} ms to cut and paint every marked row`); }
  }
  // ---- R: Find and Replace writes words behind the editor (Fable's 9:41 am, tip 1 item 3)
  {
    const TXT = 'Odren stood at the slip. Odren looked at the boats. The tide went out.';
    const at2 = (s, k = 0) => { let i = -1; for (let j = 0; j <= k; j += 1) i = TXT.indexOf(s, i + 1); return [i, i + s.length]; };
    let marks = [], placed = {};
    for (const [q, k, c, id] of [['boats', 0, 1, 'b'], ['tide went out', 0, 2, 't'], ['slip', 0, 3, 's']]) { const [a, z] = at2(q, k); const r = paint(TXT, marks, placed, a, z, c, id, T(1 + marks.length)); marks = r.marks; placed = r.placed; }
    const hits = [0, 1].map((k) => { const [a] = at2('Odren', k); return { start: a, removed: 5, added: 'Oren' }; }).sort((x, y) => y.start - x.start);
    const r1 = afterReplace(TXT, marks, hits, T(20));
    const NEW = TXT.split('Odren').join('Oren');
    const pl1 = locate(NEW, r1.marks);
    ok('R1 a replace moves every mark with its words (two finds before them): each is where its own words are in the new text, none lost, none cut', r1.cut.length === 0 && ['b', 't', 's'].every((id) => { const m = r1.marks.find((x) => x.id === id); return m && !m.gone && pl1[id] && NEW.slice(pl1[id].start, pl1[id].end) === m.q; }), { cut: r1.cut.length, pl1 });
    const hit2 = [{ start: at2('boats')[0], removed: 5, added: 'ships' }];
    const r2 = afterReplace(TXT, marks, hit2, T(21));
    const b2 = r2.marks.find((x) => x.id === 'b');
    ok('R2 a replace that changes the words of a plain highlight takes it with them: a delete stamp (the others stand), handed back as `cut` for the replace\'s own Undo', b2?.gone === true && r2.cut.length === 1 && r2.cut[0].id === 'b' && r2.marks.filter((x) => !x.gone).length === 2, { b2, cut: r2.cut.length });
    const said = marks.map((m) => (m.id === 'b' ? { ...m, note: 'her words' } : m));
    const r3 = afterReplace(TXT, said, hit2, T(22));
    const b3 = r3.marks.find((x) => x.id === 'b');
    ok('R3 a Comment whose words a replace changed stays (live, with her words); only a plain highlight goes', b3 && !b3.gone && b3.note === 'her words' && r3.cut.length === 0, b3);
    const NEW2 = TXT.replace('boats', 'ships');
    const back = restoreAfterReplace(marks, r2.marks, T(23));
    const bb = back.find((x) => x.id === 'b');
    ok('R4 the replace\'s Undo (the old words back) puts her marks back as they were, the highlight under its own id once, and a mark she made since stands', bb && !bb.gone && back.filter((x) => x.id === 'b').length === 1 && locate(TXT, back).b && NEW2 !== TXT && restoreAfterReplace(marks, [...r2.marks, { id: 'later', q: 'dawn', pre: '', post: '', c: 1, at: T(30), h: 0 }], T(24)).some((x) => x.id === 'later'), bb);
    ok('R5 a replace that touches no marked words changes no mark', J(afterReplace(TXT, marks, [{ start: at2('Odren', 0)[0], removed: 5, added: 'Oren' }], T(24)).marks.map((m) => [m.id, !!m.gone, m.c])) === J(marks.map((m) => [m.id, false, m.c])), null);
    // K13v: the reads that run on every draw look at the stored row and never copy it (Fable, Dec 23 3:26 pm: Tutor's hasKept and liveEntry, and the marks' load and refresh)
    {
      const tut = over['Tutor.tsx'] ?? rd('components/Tutor.tsx'), ms = over['markState.ts'] ?? rd('store/markState.ts');
      ok('K13v the reads that run on every draw take a look at the stored row, not a copy of the whole Page: the Back menu\'s kept-feedback test and its live entry, and the marks\' load and refresh', /const hasKept = \(peekJournalEntry\(entry\.id\)/.test(tut) && /const liveEntry = panelVisible \? peekJournalEntry\(entry\.id\)/.test(tut) && /export function markLoad\(id: string, text: string\): Slot \{\n  const entry = peekJournalEntry\(id\)/.test(ms) && /export function markRefresh\(id: string, text: string\): boolean \{\n  const s = markLoad\(id, text\);\n  const entry = peekJournalEntry\(id\)/.test(ms), {});
    }
    // K13u: a KEY never rebuilds the list (the key-cost profile: a new snapshot per key made the list's "other Sections" line copy the whole entry on every key)
    {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const St = await bundle("export { markLoad, markTextChanged, markView, markPaint, markForget } from './store/markState';", over);
      const id = 'ku', t0 = 'alpha beta gamma delta';
      St.markLoad(id, t0);
      St.markPaint(id, t0, 6, 10, 1);
      const snap0 = St.markView(id);
      let tx = t0;
      for (const ch of ['x', 'y', 'z']) { tx = ch + tx; St.markTextChanged(id, tx); }
      const during = St.markView(id);
      await sleep(600);
      const after = St.markView(id);
      ok('K13u a key never rebuilds the list: the list keeps the snapshot it has while she types (the same object back after three keys), and takes the new places at her pause (the mark has moved three on)', during === snap0 && after !== snap0 && snap0.rows.length === 1 && after.rows.length === 1 && after.rows[0].start === snap0.rows[0].start + 3, J({ same: during === snap0, fresh: after !== snap0, s0: snap0.rows[0]?.start, s1: after.rows[0]?.start }));
      St.markForget(id);
    }
  }
  return R;
}

const MUTANTS = [
  ['the Back menu copies the whole Page on every draw again', { 'Tutor.tsx': mut('components/Tutor.tsx', 'const liveEntry = panelVisible ? peekJournalEntry(entry.id) : null;', 'const liveEntry = panelVisible ? getJournalEntry(entry.id) : null;') }, /^K13v\b/],
  ['the marks load copies the whole Page', { 'markState.ts': mut('store/markState.ts', 'export function markLoad(id: string, text: string): Slot {\n  const entry = peekJournalEntry(id);', 'export function markLoad(id: string, text: string): Slot {\n  const entry = getJournalEntry(id);') }, /^K13v\b/],
  // (INK, Dec 26: her marks on a screenplay added a second `typing.add` in markState.ts; the anchor is the Page's own, which K13u drives)
  ['every key makes the list anew', { 'markState.ts': mut('store/markState.ts', '  s.text = next;\n  s.marks = out.marks; s.placed = out.placed;\n  typing.add(id);\n', '  s.text = next;\n  s.marks = out.marks; s.placed = out.placed;\n') }, /^K13u\b/],
  ['a replace never moves the marks (the list comes back as it was)', { 'markOps.ts': mut('store/markOps.ts', 'list = r.marks; cut = [...cut, ...r.cut]; text = next;', 'text = next;') }, /^R1\b|^R2\b/],
  ['a replace keeps a plain highlight whose words it changed', { 'markOps.ts': mut('store/markOps.ts', 'list = r.marks; cut = [...cut, ...r.cut]; text = next;', 'list = marks as Stored[]; text = next;') }, /^R2\b/],
  ['the replace\'s Undo brings nothing back', { 'markOps.ts': mut('store/markOps.ts', 'return [...kept, ...put];', 'return [...kept];') }, /^R4\b/],
  ['the same colour recolours instead of taking the highlight off', { 'markOps.ts': mut('store/markOps.ts', "if (hit.c === c) {\n      if (typeof hit.note === 'string' && hit.note !== '') return { ...keep, refused: 'comment', id: hit.id };\n      return bin(text, marks, hit.id, at);\n    }", "if (hit.c === c) { return { ...keep, id: hit.id }; }") }, /^O2\b/],
  ['a colour over a comment takes it off', { 'markOps.ts': mut('store/markOps.ts', "if (typeof hit.note === 'string' && hit.note !== '') return { ...keep, refused: 'comment', id: hit.id };\n", '') }, /^O4\b/],
  ['the cap stops a recolour too', { 'markOps.ts': mut('store/markOps.ts', "const was = marks.find((m): m is Mark => m.id === id && isLive(m));\n  if (!was || was.c === c)", "if (atMarkCap(marks)) return { marks: marks as Stored[], placed: locate(text, marks), act: null, id };\n  const was = marks.find((m): m is Mark => m.id === id && isLive(m));\n  if (!was || was.c === c)") }, /^O9\b/],
  ['the cap is not checked', { 'markOps.ts': mut('store/markOps.ts', "if (atMarkCap(marks)) return { ...keep, refused: 'cap' };\n", '') }, /^O8\b/],
  ['the stretch keeps its edge spaces', { 'markOps.ts': mut('store/markOps.ts', 'while (a < b && /\\s/.test(text[a])) a += 1;', '') }, /^O6\b/],
  ['the dark pages\' ground is mixed to 95%: her words lose their ground', { '59-marks.css': mut('styles/59-marks.css', '--wz-mk-p:34%;', '--wz-mk-p:95%;') }, /^M1\b/],
  ['the light Blue line is pale', { '59-marks.css': mut('styles/59-marks.css', '--wz-mk-line-1:#2B5FA8;', '--wz-mk-line-1:#BBD0F0;') }, /^M2\b/],
  ['Blue\'s line is no thicker than an underline', { '59-marks.css': mut('styles/59-marks.css', 'border-bottom-width:calc(2px + 1px * var(--wz-t, 0)); border-bottom-color', 'border-bottom-width:1px; border-bottom-color') }, /^M4\b/],
  ['a bin drops the mark instead of stamping it', { 'markOps.ts': mut('store/markOps.ts', 'const stamp = clearMark(was, at);\n  const next = marks.map((m) => (m === was ? stamp : m));', 'const stamp = clearMark(was, at);\n  const next = marks.filter((m) => m !== was);') }, /^O2\b|^O9\b|^O11\b/],
  ['the newer mark loses the shared words', { 'markDraw.ts': mut('store/markDraw.ts', 'const newer = (a: Piece, b: Piece): boolean => (a.at !== b.at ? a.at > b.at : a.id > b.id);', 'const newer = (a: Piece, b: Piece): boolean => (a.at !== b.at ? a.at < b.at : a.id < b.id);') }, /^D3\b/],
  ['a mark across two lines is cut into the first row only', { 'markDraw.ts': mut('store/markDraw.ts', 'for (let i = lo; i < starts.length && starts[i] < sp.end; i += 1) {', 'for (let i = lo; i < lo + 1 && starts[i] < sp.end; i += 1) {') }, /^D1\b/],
  ['an entity counts as many characters', { 'markDraw.ts': mut('store/markDraw.ts', "if (m) len = m[0].length; }\n    while", "if (m) len = 1; }\n    while") }, /^D6\b/],
  ['the span is not closed before a tag', { 'markDraw.ts': mut('store/markDraw.ts', "      close();\n      out += html.slice(i, end);", "      out += html.slice(i, end);") }, /^D5\b|^D9\b/],
  ['a run that ends where the row ends is left open', { 'markDraw.ts': mut('store/markDraw.ts', "  close();\n  return out;\n}\n\n/** The stretch", "  return out;\n}\n\n/** The stretch").replace("if (open && k < runs.length && runs[k].end <= pos) { close(); k += 1; }", '') }, /^D8\b|^D4\b/],
];

const real = await checks();
let failed = 0, total = 0;
for (const [name, pass, detail] of real) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 600)}]`}`); }
for (const [what, over, expect] of MUTANTS) {
  total += 1;
  let red = false, landed = true;
  try { const out = await checks(over); red = out.some(([name, pass]) => !pass && expect.test(name)); } catch (e) { landed = false; }
  if (!(red && landed)) failed += 1;
  console.log(`${red && landed ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}${landed ? '' : '  [did not land]'}`);
}
console.log(`\nMARKS-TIP1-UNIT-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
