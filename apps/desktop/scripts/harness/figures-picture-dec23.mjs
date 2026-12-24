// FIGURES TIP 2, A PICTURE MADE AND CHANGED, BROWSERLESS (INK, Dec 23): store/figurePicture.ts, the pure half. The live half (the tab, the file, the drop and the paste) is figures-picture-live-dec23.
//   I  INSERT   a picture made at her caret stands on a line of its own with a blank line either side; mid-line she is not split (it goes after the line); on an empty line it takes its place; on or in a figure it goes after the whole of it; the caret is on the line after it
//   E  EDIT     its caption, Another Picture (caption and facts kept), its Description, Note and Width change that and nothing else; a word that would break the line is made safe; a table is refused
//   T  TRASH    taken whole with the blank line beside it; her words either side are as they were
//   M  MOVE     above the paragraph before it, below the one after it; null at the top and the foot; a figure above is jumped as a paragraph; every move round-trips (down then up is the same words)
//   R  ROUND    whatever is made reads back as ONE picture with the caption, facts and file that were put in, and the words around it are unchanged
// Run: node scripts/harness/figures-picture-dec23.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(path.resolve(here, '..', '..'), 'src');
const esbuild = createRequire(createRequire(path.join(path.resolve(here, '..', '..'), 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const J = JSON.stringify;
const REAL = lf(fs.readFileSync(path.join(SRC, 'store', 'figurePicture.ts'), 'utf8'));
let n = 0, total = 0, failed = 0;
async function load(src) {
  try {
    const res = await esbuild.build({ stdin: { contents: "export * from './store/figurePicture'; export * from './store/figures';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node',
      plugins: [{ name: 'src', setup(b) { b.onLoad({ filter: /store[\\/]figurePicture\.ts$/ }, () => ({ contents: src, loader: 'ts' })); } }] });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 140) }; }
}
const mut = (from, to) => { if (!REAL.includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 60)); return REAL.replace(from, to); };

async function checks(src) {
  const F = await load(src);
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (F.error) { ok('I: the module loads', false, F.error); return out; }
  const ID = 'ab12cd34ef', ID2 = 'zz99yy88xx';
  const PIC = F.makePicture(ID, 640, 480, '');
  const TAB = F.makeTable(['Port', 'Tonnes'], [['Salt', '12']], 'Cargo');
  const A = 'Opening words here.', B = 'Second paragraph.', C = 'Third one.';
  const text = `${A}\n\n${B}\n\n${C}`;
  const figs = (t) => F.readFigures(t);
  const one = (t) => { const f = figs(t); return f.length === 1 && f[0].kind === 'picture' ? f[0] : null; };
  const words = (t) => t.split('\n\n').filter((p) => !p.startsWith('![')).join('\n\n');

  // I
  const mid = F.pictureInsert(text, A.length - 5, ID, 640, 480);
  ok('I1 mid-line, the picture goes after that line on its own, blank lines either side, and the line is not split', !!mid && mid.text === `${A}\n\n${PIC}\n\n${B}\n\n${C}` && mid.start === A.length + 2, mid);
  ok('I2 the caret is on the line after the picture (the blank line below it)', !!mid && mid.text.slice(mid.caret - 1, mid.caret) === '\n' && mid.caret === mid.start + PIC.length + 1, mid && { caret: mid.caret });
  const end = F.pictureInsert(text, text.length, ID, 640, 480);
  ok('I3 at the end of the words the picture is last, with a line to type on below it', !!end && end.text === `${text}\n\n${PIC}\n\n` && end.caret === end.text.length - 1, end);
  const top = F.pictureInsert(`\n\n${B}`, 0, ID, 640, 480);
  ok('I4 on an empty first line the picture takes its place and the words follow after one blank line', !!top && top.text === `${PIC}\n\n${B}` && top.start === 0, top);
  const empty = F.pictureInsert('', 0, ID, 640, 480);
  ok('I5 on an empty page: the picture, then a line to type on', !!empty && empty.text === `${PIC}\n\n` && empty.caret === empty.text.length, empty);
  const withTab = `${A}\n\n${TAB}\n\n${B}`;
  const inTab = F.pictureInsert(withTab, A.length + 2 + 5, ID, 640, 480);
  ok('I6 a caret on or in a table puts the picture after the whole table, never inside it', !!inTab && figs(inTab.text).map((f) => f.kind).join() === 'table,picture' && inTab.text.startsWith(`${A}\n\n${TAB}\n\n${PIC}`), inTab && inTab.text);
  ok('I7 a bad file or size makes nothing', F.pictureInsert(text, 0, 'x', 640, 480) === null && F.pictureInsert(text, 0, ID, 0, 480) === null);

  // E
  const base = mid.text, st = mid.start;
  const cap = F.pictureCaption(base, st, 'A harbour at dawn');
  ok('E1 a caption is written in the picture\'s own line, and the words around it are as they were', !!cap && one(cap)?.caption === 'A harbour at dawn' && words(cap) === words(base), cap);
  const nasty = F.pictureCaption(base, st, 'He said ] and \\ and\nmore');
  ok('E2 a caption with a bracket, a backslash or a line break stays one picture and reads back (the break becomes a space)', !!nasty && one(nasty)?.caption === 'He said ] and \\ and more', nasty);
  const alt = F.pictureFacts(cap, st, { alt: 'A stone quay at low tide. Nine boats.' });
  const both = F.pictureFacts(alt, st, { note: 'Ada Penhale / Varn Harbour Trust', fit: 'two-thirds' });
  const f2 = one(both);
  ok('E3 Description, Note and Width are saved with the picture and read back, caption kept', !!f2 && f2.caption === 'A harbour at dawn' && J(Object.fromEntries(f2.attrs)) === J({ fit: 'two-thirds', alt: 'A stone quay at low tide. Nine boats.', note: 'Ada Penhale / Varn Harbour Trust' }), f2 && f2.attrs);
  const off = F.pictureFacts(both, st, { alt: '', fit: null });
  ok('E4 a Description emptied or a Width taken off leaves them off the line, the Note kept', !!off && J(one(off).attrs) === J([['note', 'Ada Penhale / Varn Harbour Trust']]), off && one(off)?.attrs);
  const later = F.pictureCaption(both, st, 'Changed after the facts');
  ok('E3b a caption changed after the facts were saved keeps every one of them', !!later && one(later)?.caption === 'Changed after the facts' && one(later).attrs.length === 3, later && one(later)?.attrs);
  const swapped = F.pictureFile(both, st, ID2, 800, 600);
  const fs2 = one(swapped);
  ok('E5 Another Picture is a different file and size in the same place, with the caption, the Description, the Note and the Width kept', !!fs2 && fs2.id === ID2 && fs2.w === 800 && fs2.h === 600 && fs2.caption === 'A harbour at dawn' && fs2.attrs.length === 3 && words(swapped) === words(base), fs2);
  const tab = withTab.indexOf('```');
  ok('E6 a table is refused every picture act', F.pictureCaption(withTab, tab, 'x') === null && F.pictureFile(withTab, tab, ID2, 1, 1) === null && F.pictureFacts(withTab, tab, { alt: 'x' }) === null);
  ok('E7 a place where no figure starts is refused', F.pictureCaption(text, 3, 'x') === null && F.pictureFacts(text, 3, { alt: 'x' }) === null);
  ok('E8 a width the engine does not know is refused', F.pictureFacts(base, st, { fit: 'huge' }) === null);

  // T
  const gone = F.figureTaken(base, st);
  ok('T1 the picture is taken with the blank line beside it: her words are exactly as before it was made', !!gone && gone.text === text && gone.caret === st, gone);
  const last = F.pictureInsert(text, text.length, ID, 640, 480);
  const goneLast = F.figureTaken(last.text.replace(/\n+$/, ''), last.start);
  ok('T2 the last figure, with nothing after it, is taken with the blank line before it', !!goneLast && goneLast.text === text, goneLast);
  const only = F.figureTaken(`${PIC}\n\n${B}`, 0);
  ok('T3 the first figure is taken with the blank line after it', !!only && only.text === B && only.caret === 0, only);
  ok('T4 a place with no figure takes nothing', F.figureTaken(text, 3) === null);

  // M
  const up = F.figureMoved(base, st, 'up');
  ok('M1 up: above the paragraph before it, blank lines kept', !!up && up.text === `${PIC}\n\n${A}\n\n${B}\n\n${C}` && up.start === 0, up);
  ok('M2 up at the top of the words is null', F.figureMoved(up.text, up.start, 'up') === null);
  const down = F.figureMoved(base, st, 'down');
  ok('M3 down: below the paragraph after it', !!down && down.text.startsWith(`${A}\n\n${B}\n\n${PIC}\n\n${C}`) && one(down.text) !== null, down && down.text);
  const foot = F.figureMoved(down.text, down.start, 'down');
  const tail = F.figureMoved(foot.text, foot.start, 'down');
  ok('M4 down to the foot, then null (nothing below the last paragraph)', !!foot && foot.text.startsWith(`${A}\n\n${B}\n\n${C}\n\n${PIC}`) && tail === null, foot && foot.text);
  const back = F.figureMoved(down.text, down.start, 'up');
  ok('M5 down then up is the same words, and so is up then down', !!back && back.text === base && F.figureMoved(up.text, up.start, 'down').text === base, back && back.text);
  const twoFig = `${A}\n\n${TAB}\n\n${PIC}\n\n${C}`;
  const jumped = F.figureMoved(twoFig, twoFig.indexOf('![')   , 'up');
  ok('M6 a figure above is jumped as one paragraph (its lines are never split)', !!jumped && figs(jumped.text).map((f) => f.kind).join() === 'picture,table' && jumped.text === `${A}\n\n${PIC}\n\n${TAB}\n\n${C}`, jumped && jumped.text);
  ok('M7 the caret after a move is the line after the picture', !!up && up.text.slice(up.caret - 1, up.caret) === '\n' && up.caret === up.start + PIC.length + 1, up && up.caret);

  // R
  const made = F.pictureFacts(F.pictureCaption(F.pictureFile(mid.text, mid.start, ID2, 1200, 800), mid.start, 'Later: "quoted" & <tagged>'), mid.start, { alt: 'Words, with: punctuation = and {braces}', note: '100% | 50%' });
  const rf = one(made);
  ok('R1 whatever is put in reads back as ONE picture: file, size, caption, Description and Note exactly, the words around it unchanged', !!rf && rf.id === ID2 && rf.w === 1200 && rf.caption === 'Later: "quoted" & <tagged>' && rf.attrs.find(([k]) => k === 'alt')?.[1] === 'Words, with: punctuation = and {braces}' && rf.attrs.find(([k]) => k === 'note')?.[1] === '100% | 50%' && words(made) === words(base), rf);
  return out;
}

const MUTANTS = [
  ['a picture is put inside the line she is on', mut("return place(text, lineEnd, lineEnd, line);", "return place(text, c, c, line);"), /^I1\b|^I2\b/],
  ['no blank line is put above it', mut("const headSep = (head: string): string => (head === '' || head.endsWith('\\n\\n') ? '' : head.endsWith('\\n') ? '\\n' : '\\n\\n');", "const headSep = (_head: string): string => '';"), /^I1\b|^I3\b/],
  ['the caret goes on the picture\'s own line', mut("caret: start + block.length + 1, start };", "caret: start, start };"), /^I2\b|^M7\b/],
  ['on a figure the picture goes in the middle of it', mut("const c = inside ? inside.end : snapOutOfFigure(text, c0);", "const c = c0;"), /^I6\b/],
  ['Another Picture drops the saved facts', mut("makePicture(id, w, h, f.caption, f.attrs)", "makePicture(id, w, h, f.caption)"), /^E5\b/],
  ['a caption change drops the saved facts', mut("makePicture(f.id as string, f.w as number, f.h as number, caption, f.attrs)", "makePicture(f.id as string, f.w as number, f.h as number, caption)"), /^E3b\b/],
  ['a table is let through to the facts', mut("  const f = figureAt(text, start);\n  if (!f || f.kind !== 'picture') return null;\n  return setFigureAttrs(", "  const f = figureAt(text, start);\n  if (!f) return null;\n  return setFigureAttrs("), /^E6\b/],
  ['the trash leaves the blank line', mut("if (after.startsWith('\\n\\n')) return { text: text.slice(0, f.start) + after.slice(2), at: f.start };", "if (after.startsWith('\\n\\n')) return { text: text.slice(0, f.start) + after, at: f.start };"), /^T1\b|^T3\b/],
  ['up goes to the top of everything', mut("return gap < 0 ? 0 : gap + 2;", "return 0;"), /^M1\b|^M6\b|^M3\b|^M5\b/],
  ['down at the foot is let through', mut("if (s >= t.length) return null;", "if (s > t.length) return null;"), /^M4\b/],
];
const base = await checks(REAL);
for (const [name, pass, detail] of base) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  ' + J(detail ?? {}).slice(0, 700)}`); }
for (const [what, src, re] of MUTANTS) {
  const res = await checks(src).catch((e) => [['CRASH ' + String(e.message).slice(0, 60), false]]);
  const red = res.some(([name, pass]) => (re.test(name) || name.startsWith('CRASH')) && !pass);
  total += 1; if (!red) failed += 1;
  console.log(`${red ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}`);
}
console.log(`\nFIGURES-PICTURE-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
