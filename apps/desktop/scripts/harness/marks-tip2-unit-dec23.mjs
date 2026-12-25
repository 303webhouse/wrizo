// MARKS, TIP 2, THE PURE PARTS, BROWSERLESS (INK, Dec 23; Fable's brief of 8:53 am: Comments). The real store/markOps.ts (her words on a mark, the numbers) and store/markActs.ts (the Undo step of a box) bundled by esbuild; the stylesheet read as text.
//   C  COMMENTS  her words put on a plain highlight make it a Comment (same id, same colour, same words); empty words make it plain again (the key absent, never ''); the words are cut at the engine's 500; a mark that is not there is left alone; the same words again change nothing
//   N  NUMBERS   a Comment has a number counted down the page from 1; a plain highlight has none; they recount as Comments come and go; a Comment whose words are gone has none and stays in the list; a stamp is not counted; two Comments on one line count in the order of their words
//   B  THE BOX   what she did in the box (words, colour) is ONE Undo step: the mark as it was and as it is; nothing at all when it is as it was; Undo and Redo of it by id put the words and the colour back
//   S  SIGNS     the number's digits on its ground 4.5:1 or better and its rim against the paper 3:1 or better, on the twelve papers of the four themes in both tones; the numbers' and the box's sizes are the brief's (17 | 24, 262 | 400, bar buttons 28 | 36)
// Run: node scripts/harness/marks-tip2-unit-dec23.mjs   (from apps/desktop; browserless: needs no box turn)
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

async function bundle(entry, over = {}) {
  const res = await esbuild.build({
    stdin: { contents: entry, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
    plugins: [{ name: 'x', setup(b) { b.onLoad({ filter: /\.ts$/ }, (a) => { const k = path.basename(a.path); return k in over ? { contents: over[k], loader: 'ts' } : undefined; }); } }],
  });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
}
const mut = (file, from, to) => { const s = rd(file); if (s.split(from).length !== 2) throw new Error(`mutant anchor must occur once in ${file}: ${from.slice(0, 50)}`); return s.replace(from, to); };
const T = (k) => `2026-12-23T10:00:${String(k).padStart(2, '0')}.000Z`;

// ---- colour arithmetic (WCAG)
const hex = (h) => { const s = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)); };
const lin = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = (rgb) => 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

async function checks(over = {}) {
  const R = [];
  const ok = (name, pass, detail) => R.push([name, !!pass, detail]);
  let X;
  try { X = await bundle("export * from './store/markOps'; export * from './store/markActs'; export { locate } from './store/marks';", over); }
  catch (e) { return [['the real files load: ' + String(e.message).split('\n')[0].slice(0, 200), false]]; }
  const { paint, setNote, numbers, isComment, noteAct, applyMarkStep, stepFor, locate, NOTE_CAP } = X;
  const TEXT = 'The quick brown fox jumps over the lazy dog.\nA second line with words to mark.';
  const at = (s) => { const i = TEXT.indexOf(s); return [i, i + s.length]; };
  const make = (list) => { let marks = [], placed = {}; list.forEach(([q, c, id, k]) => { const [a, b] = at(q); const r = paint(TEXT, marks, placed, a, b, c, id, T(k)); marks = r.marks; placed = r.placed; }); return { marks, placed }; };

  // ---- C
  {
    const { marks, placed } = make([['quick brown', 1, 'm1', 1]]);
    const r = setNote(TEXT, marks, 'm1', 'Keep. Do not explain it later.', T(5));
    const m = r.marks.find((x) => x.id === 'm1');
    ok('C1 her words on a plain highlight make it a Comment: the same id, colour and words, her words kept, newer than before', r.marks.length === 1 && m.note === 'Keep. Do not explain it later.' && m.c === 1 && m.q === 'quick brown' && m.at === T(5) && isComment(m) && r.placed.m1, r);
    const back = setNote(TEXT, r.marks, 'm1', '', T(6)).marks.find((x) => x.id === 'm1');
    ok('C2 empty words make it a plain highlight again: the key is ABSENT (never an empty string), it is no Comment', !('note' in back) && !isComment(back), back);
    ok('C3 the same words again change nothing (the same list comes back, no newer stamp)', setNote(TEXT, r.marks, 'm1', 'Keep. Do not explain it later.', T(7)).marks === r.marks, null);
    const long = setNote(TEXT, marks, 'm1', 'x'.repeat(NOTE_CAP + 40), T(8)).marks.find((x) => x.id === 'm1');
    ok('C4 her words are cut at the engine\'s 500', NOTE_CAP === 500 && long.note.length === 500, long.note.length);
    ok('C5 words put on a mark that is not there (or was binned) leave the list alone', setNote(TEXT, marks, 'nope', 'hi', T(9)).marks === marks && setNote(TEXT, [{ id: 'm1', at: T(3), gone: true }], 'm1', 'hi', T(9)).marks.every((x) => x.gone), null);
    ok('C6 isComment: a plain mark, a stamp and a Comment', !isComment(marks[0]) && !isComment({ id: 'z', at: T(1), gone: true }) && isComment(r.marks[0]), null);
  }
  // ---- N
  {
    const { marks, placed } = make([['quick brown', 1, 'a', 1], ['lazy dog', 2, 'b', 2], ['second line', 3, 'c', 3], ['words to mark', 1, 'd', 4]]);
    const said = (id, w) => setNote(TEXT, marks, id, w, T(10)).marks;
    let list = marks;
    for (const [id, w] of [['d', 'last'], ['a', 'first'], ['c', 'third']]) list = list.map((m) => (m.id === id ? { ...m, note: w } : m));
    const nums = numbers(list, locate(TEXT, list));
    ok('N1 Comments are counted down the page from 1 (a: 1, c: 2, d: 3); a plain highlight (b) has none', J(nums) === J({ a: 1, c: 2, d: 3 }), nums);
    const cut = TEXT.replace('A second line with words to mark.', 'A line with nothing marked.');
    const after = numbers(list, locate(cut, list));
    ok('N2 a Comment whose words are gone has no number and the others recount (a: 1, d: gone, c: gone)', J(after) === J({ a: 1 }), after);
    const stamped = list.map((m) => (m.id === 'a' ? { id: 'a', at: T(20), gone: true } : m));
    ok('N3 a binned Comment (a stamp) is not counted: they recount (c: 1, d: 2)', J(numbers(stamped, locate(TEXT, stamped))) === J({ c: 1, d: 2 }), numbers(stamped, locate(TEXT, stamped)));
    const one = make([['quick brown', 1, 'p', 1], ['brown fox', 2, 'q', 2]]);
    const both = one.marks.map((m) => ({ ...m, note: 'x' }));
    const nn = numbers(both, locate(TEXT, both));
    ok('N4 two Comments on one line count in the order of their words (p: 1 starts first, then q: 2)', nn.p === 1 && nn.q === 2, nn);
    void said;
  }
  // ---- B
  {
    const { marks } = make([['quick brown', 1, 'm1', 1]]);
    const before = marks[0];
    const now = { ...before, note: 'her words', c: 2, at: T(9) };
    const act = noteAct('m1', before, now);
    ok('B1 what she did in the box is ONE step: the mark as it was and as it is (words and colour together)', !!act && act.id === 'm1' && act.before?.c === 1 && !act.before?.note && act.after?.c === 2 && act.after?.note === 'her words', act);
    ok('B2 a box that changed nothing is no step at all', noteAct('m1', before, { ...before }) === null, null);
    const step = stepFor(act, 'undo');
    const undone = applyMarkStep(marks.map((m) => (m.id === 'm1' ? now : m)), step, T(30));
    const m1 = undone.find((m) => m.id === 'm1');
    ok('B3 Undo of the box puts the words and the colour back as they were', m1 && !m1.note && m1.c === 1 && !m1.gone, undone);
    const redone = applyMarkStep(undone, stepFor(act, 'redo'), T(31)).find((m) => m.id === 'm1');
    ok('B4 Redo puts them again', redone && redone.note === 'her words' && redone.c === 2, redone);
  }
  // ---- S
  {
    const css = rd('styles/59-marks.css');
    const grab = (name) => { const m = css.match(new RegExp(name + ':(#[0-9A-Fa-f]{6})')); return m ? m[1] : null; };
    const ink = grab('--wz-mk-num-ink');
    const papers = [['#FFFFFF'], ['#FAFAF7'], ['#F2EFE6'], ['#1B1E22'], ['#16181C'], ['#0F1115'], ['#101820'], ['#0A0F1A'], ['#E9E4D8'], ['#201E1B'], ['#F6F2E9'], ['#262626']];
    const rows = [];
    for (const k of [1, 2, 3]) {
      const g = grab(`--wz-mk-num-${k}`);
      rows.push({ k, digits: g && ink ? +cr(hex(ink), hex(g)).toFixed(2) : 0 });
    }
    ok('S1 the number\'s digits on its ground are 4.5:1 or better, for each of the three colours (white on a solid ground)', rows.every((r) => r.digits >= 4.5), rows);
    const tones = { light: { block: css.match(/:root\[data-page='light'\]\{([^}]*)\}/)?.[1] ?? '' }, dark: { block: css.match(/:root\{([^}]*)\}/)?.[1] ?? '' } };
    const g2 = (block, k) => (block.match(new RegExp(`--wz-mk-line-${k}:(#[0-9A-Fa-f]{6})`)) || [])[1];
    const rims = [];
    for (const [paper] of papers) {
      const tone = lum(hex(paper)) < 0.2 ? 'dark' : 'light';
      for (const k of [1, 2, 3]) { const line = g2(tones[tone].block, k); const num = grab(`--wz-mk-num-${k}`); rims.push({ paper, k, rim: line ? +cr(hex(line), hex(paper)).toFixed(2) : 0, ground: +cr(hex(num), hex(paper)).toFixed(2) }); }
    }
    ok('S2 on every paper the number is told from it: its rim (the colour\'s own line) or its ground is 3:1 or better against the paper', rims.every((r) => r.rim >= 3 || r.ground >= 3), rims.filter((r) => !(r.rim >= 3 || r.ground >= 3)));
    ok('S3 the brief\'s sizes: the margin number 17 | 24, the box 262 | 400 wide, the bar\'s buttons 28 | 36 (a laptop value and the --wz-t step to the 2560 one)', /\.wz-marknum\{[^}]*width:calc\(17px \+ 7px \* var\(--wz-t/.test(css) && /\.wz-markbox\{[^}]*width:calc\(262px \+ 138px \* var\(--wz-t/.test(css) && /\.wz-marksbar button\{[^}]*width:calc\(28px \+ 8px \* var\(--wz-t/.test(css), null);
    ok('S8 the box is the Back menu\'s own zone (wz-tutor-zone, as the graft picker is): a key typed in it is not "the writer resumed writing", so the menu does not vanish and the page does not move under her words', /className="wz-markbox wz-tutor-zone"/.test(over['MarkBox.tsx'] ?? rd('components/MarkBox.tsx')) && /closest\?\.\('\.wz-tutor-zone'\)\) return;/.test(rd('components/Tutor.tsx')), {});
    ok('S4 the numbers\' layer takes no room and the box stands over the page: both position:fixed, never in the flow', /\.wz-marknums\{[^}]*position:fixed/.test(css) && /\.wz-marknum\{[^}]*position:fixed/.test(css) && /\.wz-markbox\{[^}]*position:fixed/.test(css), null);
    {
      const mn = over['MarkNumbers.tsx'] ?? rd('components/MarkNumbers.tsx');
      ok('S9 the numbers\' size takes its step from the width (sizeT(window.innerWidth), store/sizeAt.ts) and names no custom property: nothing is read from the page (page-size-s1 holds that no other file names --wz-t)', /sizeT\(window\.innerWidth\)/.test(mn) && !/['"`]--wz-t['"`]/.test(mn), {});
    }
    {
      const N = ":root[data-nomad][data-theme='nomad']";
      const has = (re) => re.test(css);
      ok('S10 Nomad: the numbers are circles (margin and list), Comment and the eye are words not glyphs, the open row has an orange dot and no line, the box has square corners; every other theme keeps the words hidden', has(new RegExp(N.replace(/[[\]'.]/g, '\\$&') + ' \\.wz-marknum, ' + N.replace(/[[\]'.]/g, '\\$&') + ' \\.wz-marks-num\\{ border-radius:50%')) && /\n\.wz-marks-word\{ display:none; \}/.test(css) && has(/data-nomad\]\[data-theme='nomad'\] \.wz-marks-eye \.wz-marks-word[^{]*\{ display:inline; \}/) && has(/\.wz-marks-row\[data-open='true'\] \.wz-marks-go\{ box-shadow:none;/) && has(/\.wz-marks-go::after\{[^}]*border-radius:50%; background:var\(--nomad-act/) && has(/\.wz-markbox, [^{]*\.wz-markbox-words\{ border-radius:0; \}/), {});
    }
    {
      const mn = over['MarkNumbers.tsx'] ?? rd('components/MarkNumbers.tsx');
      ok('S11 a number whose line cannot be seen is not drawn: the line must be inside the sheet cut by every clipping ancestor and the window (seenFrom), not the sheet alone', /export function seenFrom\(/.test(mn) && /getComputedStyle\(p\)\.overflowY/.test(mn) && /box\.bottom <= seen\.top \|\| box\.top >= seen\.bottom\) continue;/.test(mn), {});
    }
    // Fable's seven points of Dec 23, 12:53 pm (L109), read from the sheet
    const rule = (sel) => { const m = css.match(new RegExp('(?:^|\\n)' + sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\{([^}]*)\\}')); return m ? m[1] : ''; };
    const numW = rule('.wz-marks-num').match(/width:(calc\([^;]*\))/)?.[1], swW = rule('.wz-marks-swatch').match(/width:(calc\([^;]*\))/)?.[1];
    ok('S5 one column: the swatch of a highlight and the number of a Comment are the same width, so every row\'s words start on one edge (17 | 24)', !!numW && numW === swW && /flex:none/.test(rule('.wz-marks-swatch')), { numW, swW });
    ok('S6 her words are in the reading face (the Comment, the marked words under it, the box), the quiet line is the drawn quiet at the row\'s own size, the Comment two over it', /font-family:var\(--font-prose\)/.test(rule('.wz-marks-comment-words')) && /font-family:var\(--font-prose\)/.test(rule('.wz-markbox-words')) && /font-family:var\(--font-prose\)/.test(rule('.wz-marks-said .wz-marks-words')) && /color:var\(--drawn-quiet/.test(rule('.wz-marks-said .wz-marks-words')) && /font-size:var\(--sz-menu-row-words, 13px\)/.test(rule('.wz-marks-said .wz-marks-words')) && /\+ 2px/.test(rule('.wz-marks-comment-words')), { c: rule('.wz-marks-comment-words').slice(0, 120), q: rule('.wz-marks-said .wz-marks-words').slice(0, 120) });
    // PARKED, NOT DELETED (one rule everywhere, Fable, Dec 23, 2:28 pm). As it stood, verbatim:
    //>ok('S7 the x wakes under the pointer or on focus inside (hover:hover); the open Comment\'s row is lit with a fill and the line at its left; the box has no outline, a soft shadow, and the words a field of their own', /@media \(hover:hover\)\{[^}]*\.wz-marks-row \.wz-marks-bin\{ opacity:0/.test(css) && /\.wz-marks-row:hover \.wz-marks-bin, \.wz-marks-row:focus-within \.wz-marks-bin, \.wz-marks-bin:focus-visible\{ opacity:1/.test(css) && /\.wz-marks-row\[data-open='true'\] \.wz-marks-go\{[^}]*background:[^;]*;[^}]*box-shadow:inset 2px 0 0/.test(css) && /border:0; box-shadow:0 8px 26px/.test(rule('.wz-markbox')) && /background:var\(--drawn-fill/.test(rule('.wz-markbox-words')), {});
    ok('S7 the x wakes under the pointer or on focus everywhere but on a touch screen; the open Comment\'s row is lit with a fill and the line at its left; the box has no outline, a soft shadow, and the words a field of their own', /@media not all and \(hover:none\) and \(pointer:coarse\)\{[^}]*\.wz-marks-row \.wz-marks-bin\{ opacity:0/.test(css) && /\.wz-marks-row:hover \.wz-marks-bin, \.wz-marks-row:focus-within \.wz-marks-bin, \.wz-marks-bin:focus-visible\{ opacity:1/.test(css) && /\.wz-marks-row\[data-open='true'\] \.wz-marks-go\{[^}]*background:[^;]*;[^}]*box-shadow:inset 2px 0 0/.test(css) && /border:0; box-shadow:0 8px 26px/.test(rule('.wz-markbox')) && /background:var\(--drawn-fill/.test(rule('.wz-markbox-words')), {});
  }
  return R;
}

const MUTANTS = [
  ['a number is drawn for a line scrolled out of sight', { 'MarkNumbers.tsx': mut('components/MarkNumbers.tsx', 'box.bottom <= seen.top || box.top >= seen.bottom) continue;', 'box.bottom < sheet.top || box.top > sheet.bottom) continue;') }, /^S11\b/],
  ['Nomad\'s numbers are squares', { '59-marks.css': mut('styles/59-marks.css', ".wz-marks-num{ border-radius:50%; }", ".wz-marks-num{ border-radius:0; }") }, /^S10\b/],
  ['the words show in every theme', { '59-marks.css': mut('styles/59-marks.css', '\n.wz-marks-word{ display:none; }\n', '\n.wz-marks-word{ display:inline; }\n') }, /^S10\b/],
  ['the numbers read --wz-t from the page again', { 'MarkNumbers.tsx': mut('components/MarkNumbers.tsx', 'const wz = sizeT(window.innerWidth);', "const wz = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--wz-t')) || 0; void sizeT;") }, /^S9\b/],
  ['a Comment\'s words are kept when empty (the key becomes \'\')', { 'markOps.ts': mut('store/markOps.ts', "if (next === '') delete now.note; else now.note = next;", 'now.note = next;') }, /^C2\b/],
  ['her words are not cut', { 'markOps.ts': mut('store/markOps.ts', 'const typed = note.slice(0, NOTE_CAP);', 'const typed = note;') }, /^C4\b/],
  ['the same words write a newer stamp', { 'markOps.ts': mut('store/markOps.ts', "if (!was || (was.note ?? '') === next) return", 'if (!was) return') }, /^C3\b/],
  ['a plain highlight is numbered too', { 'markOps.ts': mut('store/markOps.ts', 'if (isComment(m) && placed[m.id]) out[m.id] = (n += 1);', 'if (placed[m.id]) out[m.id] = (n += 1);') }, /^N1\b|^N4\b/],
  ['a Comment with its words gone keeps its number', { 'markOps.ts': mut('store/markOps.ts', 'if (isComment(m) && placed[m.id]) out[m.id] = (n += 1);', 'if (isComment(m)) out[m.id] = (n += 1);') }, /^N2\b/],
  ['the numbers count in the order made, not the order of the words', { 'markOps.ts': mut('store/markOps.ts', 'for (const m of runOrder(marks, placed)) if (isComment', 'for (const m of [...marks].reverse()) if (isComment') }, /^N1\b|^N4\b/],
  ['the digits are dark on a dark ground', { '59-marks.css': mut('styles/59-marks.css', '--wz-mk-num-ink:#FFFFFF;', '--wz-mk-num-ink:#222222;') }, /^S1\b/],
  ['the numbers are drawn in the flow', { '59-marks.css': mut('styles/59-marks.css', '.wz-marknum{ position:fixed;', '.wz-marknum{ position:static;') }, /^S4\b/],
  ['the x is always on show', { '59-marks.css': mut('styles/59-marks.css', '.wz-marks-row .wz-marks-bin{ opacity:0; transition:opacity .12s; }', '.wz-marks-row .wz-marks-bin{ opacity:1; transition:opacity .12s; }') }, /^S7\b/],
  ['a swatch is narrower than a number', { '59-marks.css': mut('styles/59-marks.css', '.wz-marks-swatch{ flex:none; display:inline-block; width:calc(17px + 7px * var(--wz-t, 0));', '.wz-marks-swatch{ flex:none; display:inline-block; width:calc(14px + 4px * var(--wz-t, 0));') }, /^S5\b/],
  ['her Comment is in the menu\'s own face', { '59-marks.css': mut('styles/59-marks.css', '.wz-marks-comment-words{ color:var(--text-hi); font-family:var(--font-prose);', '.wz-marks-comment-words{ color:var(--text-hi); font-family:var(--font-ui);') }, /^S6\b/],
  ['the box has its line back', { '59-marks.css': mut('styles/59-marks.css', 'border:0; box-shadow:0 8px 26px', 'border:1px solid var(--ink-border-strong); box-shadow:0 8px 26px') }, /^S7\b/],
  ['the box is outside the Back menu\'s zone', { 'MarkBox.tsx': mut('components/MarkBox.tsx', 'className="wz-markbox wz-tutor-zone"', 'className="wz-markbox"') }, /^S8\b/],
  ['the box is 300 wide', { '59-marks.css': mut('styles/59-marks.css', 'width:calc(262px + 138px * var(--wz-t, 0))', 'width:calc(300px + 100px * var(--wz-t, 0))') }, /^S3\b/],
];

const real = await checks();
let failed = 0, total = 0;
for (const [name, pass, detail] of real) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 600)}]`}`); }
for (const [what, over, expect] of MUTANTS) {
  total += 1;
  let red = false, landed = true;
  try {
    if ('59-marks.css' in over) { const out = await cssChecks(over['59-marks.css']); red = out.some(([name, pass]) => !pass && expect.test(name)); }
    else { const out = await checks(over); red = out.some(([name, pass]) => !pass && expect.test(name)); }
  } catch (e) { landed = false; }
  if (!(red && landed)) failed += 1;
  console.log(`${red && landed ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}${landed ? '' : '  [did not land]'}`);
}
async function cssChecks(css) { const orig = rd; return checksWithCss(css); }
async function checksWithCss(css) {
  const real = fs.readFileSync;
  const file = path.join(SRC, 'styles/59-marks.css');
  fs.readFileSync = (p, ...a) => (path.resolve(String(p)) === file ? css : real(p, ...a));
  try { return await checks(); } finally { fs.readFileSync = real; }
}
console.log(`\nMARKS-TIP2-UNIT-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
