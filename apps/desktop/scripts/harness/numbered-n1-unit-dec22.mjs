// NUMBERED LISTS, N-1: THE KEYS, THE BUTTON AND THE PAGE'S DRAWING (docs/plans/numbered-lists-dec22.md; Fable's 4:21 and 8:11 pm: "the page, the box, the keys. Picture 10 at 2560 and 1366. Machina first"). PURE and BROWSERLESS: red first, and every law has a mutant that must LAND and turn its own check red.
// What this proves (the page's rects before and after, and the typing speed, are the live check's: numbered-n1-live-dec22.mjs, on GitHub's machines):
//   K1  "1." or "1)" and a space, at the start of a line, becomes the marker (and the caret stands after it); anywhere else, with no space, with a letter or with other leads in front, it stays words; a list that begins at 5 says so; under a numbered line it does not
//   K2  ONE Undo gives her typed characters back: the editor records what she typed as its own step, then the marker on top (the em dash's order); Free Write never rewrites her words (the trigger lives in the Draft branch only)
//   K3  Enter on a numbered line with words makes the next item (same level, same kind, never a start or a carry), and splits a bold run as it always did
//   K9  Enter carries a bullet (every kind and level) and Enter on an empty bullet ends the list (Fable, Dec 23, 1:45 am)
//   K4  Enter on an empty item ends the list (the tabs and the marker go); Enter with a selection, on a plain line, or in front of her words is not this key's
//   K5  Tab goes in a level (up to five), Shift Tab comes out; on a selection it moves each numbered line; a plain line is not touched; the caret stays on its character
//   K6  Start At and Carry On From Above rewrite the FIRST line of the list the caret is in (and only it)
//   A1  the button: the six kinds toggle on the lines (or the whole list the caret is in), a kind pressed again takes the numbers off, another kind changes the list and keeps its start and carry; one list, one mark: a bullet and a number replace each other; three more bullets
//   D1  the page draws the counted number from the count (never stored): a numbered line wears data-n, the marker is hidden and never revealed, a page with no list is drawn exactly as before
//   D2  a row's number (lineRows.numberLabelAt, which sees only the lines above it) is the count's own for every line of every fixture, carried lists included
//   R   the roads that moved in N-1 read the marker (every readLead and stripLine asks for lists); the roads of N-2 do not yet
// Run: node scripts/harness/numbered-n1-unit-dec22.mjs   (from apps/desktop)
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
let n = 0;
// the app's modules read the browser's storage and window at load: a bare stand-in is enough for a check that never draws a screen
const mem = new Map();
globalThis.localStorage ??= { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => void mem.set(k, String(v)), removeItem: (k) => void mem.delete(k), clear: () => mem.clear(), key: () => null, length: 0 };
globalThis.sessionStorage ??= globalThis.localStorage;
const ENTRY = "export * from './store/listKeys'; export * from './store/draftFormat'; export * from './store/markRuns'; export { decorateLineForCard, decorateMarkdownForCard } from './store/draftDecoration'; export { numberLabelAt } from './store/lineRows';";
const bundle = async (mutate) => {
  const res = await esbuild.build({
    stdin: { contents: ENTRY, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')], loader: { '.woff': 'empty', '.woff2': 'empty', '.ttf': 'empty', '.css': 'empty', '.png': 'empty', '.svg': 'empty', '.jpg': 'empty', '.webp': 'empty' },
    plugins: [{ name: 'mutate', setup(b) { b.onLoad({ filter: /store[\\/](listKeys|draftFormat|markRuns|draftDecoration|lineRows)\.ts$/ }, (a) => { const t = lf(fs.readFileSync(a.path, 'utf8')); return { contents: mutate ? mutate(t, path.basename(a.path)) : t, loader: 'ts' }; }); } }],
  });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
};
const load = async (mutate) => { try { return await bundle(mutate); } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 160) }; } };
const edOf = (r) => (r ? { t: r.text, s: r.start, e: r.end } : null);

function checks(T) {
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (T.error) { ok('the code loads', false, T.error); return out; }
  const caretAt = (marked) => { const i = marked.indexOf('|'); return [marked.replace('|', ''), i]; };
  const start = (marked) => { const [t, c] = caretAt(marked); const r = T.startList(t, c); return r ? { t: r.text, s: r.start } : null; };

  // K1
  ok('K1: "1." and a space at the start of a line becomes the marker, the caret after it', J(start('1. |')) === J({ t: '#. ', s: 3 }) && J(start('1) |')) === J({ t: '#) ', s: 3 }), [start('1. |'), start('1) |')]);
  ok('K1: after tabs it keeps them (the level), and words after the caret are kept', J(start('\t\t1. |')) === J({ t: '\t\t#. ', s: 5 }) && J(start('1. |her words')) === J({ t: '#. her words', s: 3 }), [start('\t\t1. |'), start('1. |her words')]);
  ok('K1: a list that begins at 5 says so ("5." starts at 5); under a numbered line there is no start (only the first line is read)', J(start('5. |')) === J({ t: '#.=5 ', s: 5 }) && J(start('#. a\n2. |')) === J({ t: '#. a\n#. ', s: 8 }) && J(start('text\n1. |')) === J({ t: 'text\n#. ', s: 8 }), [start('5. |'), start('#. a\n2. |')]);
  const never = ['1.|', '1.x |', 'see 1. |', 'a. |', '> 1. |', '- 1. |', ' 1. |', '1.. |', '12345678. |', '1 |', '# 1. |', '1918. |', '100. |', '2026) |'];
  ok('K1: it stays words with no space, a letter or a word first, a letter for a number, another lead in front, a space first, or a year or any number of three digits or more ("1918. The war ended." is a sentence)', never.every((m) => start(m) === null), never.filter((m) => start(m) !== null));
  ok('K1: it is the typed space that starts it: a caret placed after "1. " on a line that already has words before the digit does nothing', start('words 1. |') === null);

  // K3 / K4
  const ent = (marked) => { const [t, c] = caretAt(marked); return edOf(T.enterInList(t, c, c)); };
  const ENT = (marked) => { const r = ent(marked); return r ? r.t.replace('\n', '⏎') + ' @' + r.s : null; };
  ok('K3: Enter at the end of an item with words makes the next item, same kind, caret after its marker', ent('#. one|')?.t === '#. one\n#. ' && ent('#. one|')?.s === 10 && ent('#a. one|')?.t === '#a. one\n#a. ' && ent('#) one|')?.t === '#) one\n#) ', [ENT('#. one|'), ENT('#a. one|')]);
  ok('K3: the next item is at the same level and carries no start and no carry (the first line of a list decides those)', ent('\t\t#I.=5 one|')?.t === '\t\t#I.=5 one\n\t\t#I. ' && ent('#.+ one|')?.t === '#.+ one\n#. ', [ENT('\t\t#I.=5 one|'), ENT('#.+ one|')]);
  ok('K3: Enter in the middle of her words splits them: the rest goes down to the new item', ent('#. on|e')?.t === '#. on\n#. e' && ent('#. on|e')?.s === 9, ENT('#. on|e'));
  ok('K3: a bold run the caret is in closes before the break and opens after it (the marker stays out of it)', ent('#. **bo|ld**')?.t === '#. **bo**\n#. **ld**', ENT('#. **bo|ld**'));
  ok('K4: Enter on an empty item ends the list: the marker and the tabs go, nothing else', ent('#. |')?.t === '' && ent('\t#. |')?.t === '' && ent('a\n#. |')?.t === 'a\n' && ent('#. one\n#. |\n#. three')?.t === '#. one\n\n#.+ three', [ENT('#. |'), ENT('#. one\n#. |\n#. three')]);
  ok('K4: and what else the line leads with stays (a quote)', ent('> #. |')?.t === '> ', ENT('> #. |'));
  const notMine = ['plain|', '|#. one', '|- one', '# Head|'];
  ok('K4: on a plain line, a bullet, a heading, or in the tabs ahead of the marker, Enter is not this key\'s (null: it does what it did)', notMine.every((m) => ent(m) === null), notMine.filter((m) => ent(m) !== null));
  ok('K4: with a selection it is not this key\'s either', T.enterInList('#. abc', 4, 6) === null);
  // K9 (Fable, Dec 23, 1:45 am): ENTER CARRIES A BULLET as it carries a number, and Enter on an empty bullet ends the list
  ok('K9: Enter at the end of a bullet with words makes the next bullet, same kind and level, caret after its marker (every kind)', ['- ', '-+ ', '-= ', '-_ ', '-} ', '-% '].every((m) => { const r = ent(m + 'one|'); return r?.t === m + 'one\n' + m && r.s === (m + 'one\n' + m).length; }) && ent('\t\t-_ one|')?.t === '\t\t-_ one\n\t\t-_ ', ENT('- one|'));
  ok('K9: Enter on an empty bullet ends the list (tabs and marker go; a quote stays); it is not made into another bullet', ent('- |')?.t === '' && ent('\t-+ |')?.t === '' && ent('> - |')?.t === '> ' && ent('- one\n- |\n- three')?.t === '- one\n\n- three', [ENT('- |'), ENT('> - |')]);
  ok('K9: in front of a bullet\'s words an empty bullet opens above, the caret stays before her words', ent('- |one')?.t === '- \n- one' && ent('- |one')?.s === 5, ENT('- |one'));

  // K5
  const sh = (marked, back, sel) => { const [t, c] = caretAt(marked); const r = T.shiftList(t, c, sel === undefined ? c : sel, back); return r ? { t: r.text, s: r.start, e: r.end } : null; };
  ok('K5: Tab puts a tab before the marker; the caret stays on its character', J(sh('#. on|e')) === J({ t: '\t#. one', s: 6, e: 6 }) && J(sh('#. |one')) === J({ t: '\t#. one', s: 4, e: 4 }), [sh('#. on|e'), sh('#. |one')]);
  ok('K5: Shift Tab takes one out; at the first level it does nothing but still belongs to the list (the key is hers)', J(sh('\t\t#. on|e', true)) === J({ t: '\t#. one', s: 6, e: 6 }) && J(sh('#. on|e', true)) === J({ t: '#. one', s: 5, e: 5 }), [sh('\t\t#. on|e', true), sh('#. on|e', true)]);
  ok('K5: the levels stop at five (the picture\'s sets go round: a deeper list is not a new look)', sh('\t\t\t\t\t#. a|')?.t === '\t\t\t\t\t#. a', sh('\t\t\t\t\t#. a|'));
  ok('K5: a plain line is not this key\'s (null); a bullet goes a level in and out like a numbered line (Fable, Dec 22, 10:34 pm: bullets and numbers alike), whatever its kind, caret on its character', sh('plain|') === null && sh('') === null && J(sh('- on|e')) === J({ t: '\t- one', s: 5, e: 5 }) && J(sh('\t-_ on|e', true)) === J({ t: '-_ one', s: 5, e: 5 }) && ['-+ a|', '-= a|', '-} a|', '-% a|', '#) a|'].every((m) => sh(m)?.t.startsWith('\t')), [sh('- on|e'), sh('\t-_ on|e', true)]);
  const many = '#. a\nplain\n#. b\n#. c';
  const r5 = T.shiftList(many, 2, many.length - 1, false);
  ok('K5: a selection moves each numbered line it touches and none that is not', r5 && r5.text === '\t#. a\nplain\n\t#. b\n\t#. c', r5);
  ok('K5: a selection that ends at the very start of a line has not touched that line', T.shiftList('#. a\n#. b', 0, 5, false)?.text === '\t#. a\n#. b', T.shiftList('#. a\n#. b', 0, 5, false));

  // K6
  const st = (marked, how) => { const [t, c] = caretAt(marked); const r = T.setListStart(t, c, how); return r ? r.text : null; };
  ok('K6: Start At and Carry On rewrite the FIRST line of the list the caret is in, whichever line it is on, and only that line', st('#. a\n#. b|\n#. c', { start: 5 }) === '#.=5 a\n#. b\n#. c' && st('#. a\n#. b\n#. c|', { carry: true }) === '#.+ a\n#. b\n#. c', [st('#. a\n#. b|\n#. c', { start: 5 }), st('#. a\n#. b\n#. c|', { carry: true })]);
  ok('K6: it keeps the kind, clears with null, and a plain line is not a list', st('#a.=5 a|', { start: null }) === '#a. a' && st('#A. a|', { start: 3 }) === '#A.=3 a' && st('plain|', { start: 3 }) === null, [st('#a.=5 a|', { start: null }), st('#A. a|', { start: 3 })]);

  // K7 (Fable's 9:10 pm 2): Enter in front of an item's words opens an empty item ABOVE it; the caret stays in front of her words
  ok('K7: "Salt, Bread, Rope" with the caret before Bread: an empty item opens above it, Bread is 3, and the caret stays in front of Bread', ent('#. Salt\n#. |Bread\n#. Rope')?.t === '#. Salt\n#. \n#. Bread\n#. Rope' && ent('#. Salt\n#. |Bread\n#. Rope')?.s === 15, [ENT('#. Salt\n#. |Bread\n#. Rope')]);
  ok('K7: at the FIRST item the new empty line takes the list\'s start and carry (the first line is the one read) and the old first line is plain, same level and kind', ent('#a.=3 |Salt\n#a. Bread')?.t === '#a.=3 \n#a. Salt\n#a. Bread' && ent('\t#.+ |Salt')?.t === '\t#.+ \n\t#. Salt' && ent('\t#.+ |Salt')?.s === 10, [ENT('#a.=3 |Salt\n#a. Bread'), ENT('\t#.+ |Salt')]);
  ok('K7: the count after it reads 1. 2. 3. 4. (Salt, empty, Bread, Rope) and a first line that starts at 3 reads 3. 4. 5.', J(T.listNumbers(ent('#. Salt\n#. |Bread\n#. Rope').t.split('\n')).map((c) => c && c.label)) === J(['1.', '2.', '3.', '4.']) && J(T.listNumbers(ent('#.=3 |Salt\n#. Bread').t.split('\n')).map((c) => c && c.label)) === J(['3.', '4.', '5.']));
  ok('K7: a caret inside the lead\'s own tabs is still not this key\'s', T.enterInList('\t#. a', 0, 0) === null);
  // K8 (Fable's 9:10 pm 3): only a number of one or two digits starts a list
  ok('K8: "99." starts a list (two digits); "100." and "1918." do not (they are a number in a sentence), with the start kept for two digits', J(start('99. |')) === J({ t: '#.=99 ', s: 6 }) && start('100. |') === null && start('1918. |') === null && start('\t12) |')?.t === '\t#).=12 '.replace('#).=12', T.numberToken('decimal-paren', { start: 12 }).trimEnd()), [start('99. |'), start('1918. |')]);
  // H1 (Fable's 9:10 pm 4): a number taken out of the middle must not start the rest again at 1
  const lbl = (t) => J(T.listNumbers(t.split('\n')).map((c) => c && c.label));
  const cut = '#. Salt\nBread\n#. Rope';
  ok('H1: with Bread\'s number taken off by any road, Rope carries on and stays 2 (the next numbered line takes the carry mark); the heal is the one step', T.healRuns('#. Salt\n#. Bread\n#. Rope', cut).text === '#. Salt\nBread\n#.+ Rope' && lbl(T.healRuns('#. Salt\n#. Bread\n#. Rope', cut).text) === J(['1.', null, '2.']) && lbl(cut) === J(['1.', null, '1.']), [T.healRuns('#. Salt\n#. Bread\n#. Rope', cut), lbl(cut)]);
  const actH = (marked, action) => { const [t, c] = caretAt(marked); return T.applyFormat(t, c, c, action).text; };
  ok('H1: a bullet put on that one line (the button) heals it, and the caret after it keeps its character', actH('#. Salt\n#. Bre|ad\n#. Rope', 'bullet') === '#. Salt\n- Bread\n#.+ Rope', actH('#. Salt\n#. Bre|ad\n#. Rope', 'bullet'));
  ok('H1: Enter on an empty item in the middle heals it too', ent('#. Salt\n#. |\n#. Rope')?.t === '#. Salt\n\n#.+ Rope', ENT('#. Salt\n#. |\n#. Rope'));
  ok('H1: it keeps the kind of the line it marks (a carry counts from the list above, so the start it had no longer matters); one that carries already is left alone', T.healRuns('#. a\n#. b\n#a.=3 c', '#. a\nb\n#a.=3 c').text === '#. a\nb\n#a.+ c' && T.healRuns('#. a\n#. b\n#.+ c', '#. a\nb\n#.+ c').edits.length === 0, [T.healRuns('#. a\n#. b\n#a.=3 c', '#. a\nb\n#a.=3 c').text]);
  ok('H1: nothing is added where nothing would break: the first line, the last line, a whole list taken off, an edit that changes the number of lines, a line with no list around it', ['#. a\n#. b\n#. c|#. a\n#. b\nc', '#. a\n#. b\n#. c|a\n#. b\n#. c', '#. a\n#. b|a\nb', '#. a\n#. b|#. a\n#. b\n', 'x\n#. b\ny|x\nb\ny'].every((c) => { const [b, a] = c.split('|'); return T.healRuns(b, a).edits.length === 0 && T.healRuns(b, a).text === a; }));
  ok('H1: a caret or a selection end that stands after the carry mark is moved past it', T.afterEdits(20, T.healRuns('#. a\n#. b\n#. c', '#. a\nb\n#. c').edits) === 21 && T.afterEdits(3, T.healRuns('#. a\n#. b\n#. c', '#. a\nb\n#. c').edits) === 3);
  // P (Fable's 9:10 pm 5): a long Page with one list asks only the lines that could be in it
  const lrs = readSrc('store/lineRows.ts');
  const alAt = lrs.indexOf('export function applyListNumbers');
  const alBody = lrs.slice(alAt, lrs.indexOf('\n}\n', alAt));
  ok('P: applyListNumbers visits the rows that have a number and the ones that had one last time, and never every row (no loop over all the rows)', alAt > 0 && !/R\.rows\.forEach|for \(const row of R\.rows\)|R\.rows\.map/.test(alBody) && /R\.numberedRows/.test(alBody), alBody.slice(0, 200));
  const mrs = readSrc('store/markRuns.ts');
  const lnAt = mrs.indexOf('export function listNumbers');
  ok('P: the count reads only the lines that carry a "#" (a numbered line always does); the rest are not read at all', lnAt > 0 && /line\.indexOf\('#'\) < 0 \? null : readLead/.test(mrs.slice(lnAt, lnAt + 900)));
  const he = readSrc('store/hiddenMarksEditing.ts');
  ok('H1: the keys that delete (Backspace and Delete) commit through the heal, in the same step', /const commit = [\s\S]{0,260}healRuns\(host\.plainNow\(\), r\.text\)[\s\S]{0,200}host\.commit\(/.test(he));

  // A1
  const act = (marked, action, sel) => { const [t, c] = caretAt(marked); const r = T.applyFormat(t, c, sel === undefined ? c : sel, action); return r.text; };
  ok('A1: Numbers on a plain line, after its tabs; pressed again it comes off', act('\tone|', 'number') === '\t#. one' && act('#. one|', 'number') === 'one', [act('\tone|', 'number'), act('#. one|', 'number')]);
  ok('A1: the six kinds, by the action that makes them', ['number', 'number-paren', 'number-lower-alpha', 'number-upper-alpha', 'number-lower-roman', 'number-upper-roman', 'number-outline'].map((a) => act('x|', a)).join('|') === '#. x|#) x|#a. x|#A. x|#i. x|#I. x|#.. x', ['number', 'number-paren', 'number-lower-alpha', 'number-upper-alpha', 'number-lower-roman', 'number-upper-roman', 'number-outline'].map((a) => act('x|', a)));
  ok('A1: with the caret in a list and no selection a kind acts on the WHOLE list (a kind belongs to a list), and not on a plain line beside it', act('p\n#. a\n#. b|\n#. c\nq', 'number-lower-alpha') === 'p\n#a. a\n#a. b\n#a. c\nq', act('p\n#. a\n#. b|\n#. c\nq', 'number-lower-alpha'));
  ok('A1: another kind keeps where the list starts and whether it carries on', act('#.=5 a|', 'number-upper-roman') === '#I.=5 a' && act('#.+ a|', 'number-paren') === '#).+ a'.replace('#).+', '#)+'), [act('#.=5 a|', 'number-upper-roman'), act('#.+ a|', 'number-paren')]);
  ok('A1: one list, one mark: a number takes a bullet\'s place and a bullet a number\'s, at the same level', act('\t- a|', 'number') === '\t#. a' && act('#. a|', 'bullet') === '- a' && act('#. a|', 'bullet-dash') === '-_ a' && act('x|', 'bullet-arrow') === '-} x' && act('x|', 'bullet-tick') === '-% x', [act('\t- a|', 'number'), act('#. a|', 'bullet'), act('#. a|', 'bullet-dash')]);
  ok('A1: pressing a bullet already there still takes it off (the three new ones too), and a selection of several lines numbers each', act('-_ a|', 'bullet-dash') === 'a' && T.applyFormat('a\nb\nc', 0, 3, 'number').text === '#. a\n#. b\nc', [act('-_ a|', 'bullet-dash'), T.applyFormat('a\nb\nc', 0, 3, 'number').text]);

  // D1
  const dec = (line, caret, label) => T.decorateLineForCard(line, caret, label);
  const html = dec('#. words', null, '3.');
  ok('D1: a numbered line wears its counted number (data-n) and its marker is hidden', /md-number" data-n="3\."/.test(html) && /md-mark md-mark-hidden">#\. </.test(html), html);
  ok('D1: the marker is never revealed, even with the caret on it (a number is not edited by hand)', !/md-revealed/.test(dec('#. words', 1, '1.')) && !/md-revealed/.test(dec('#. words', 3, '1.')) && /md-mark md-mark-hidden/.test(dec('#. words', 1, '1.')));
  ok('D1: without a label it draws no number (Free Write, until it is told)', !/data-n=/.test(dec('#. words', null, null)) && /md-number/.test(dec('#. words', null, null)));
  const page = '#. a\n#. b\n\nplain\n#I. c';
  const md = T.decorateMarkdownForCard(page, null);
  ok('D1: a page counts once from the whole text: 1. 2. then the next list begins again (here in capital numerals)', (md.match(/data-n="([^"]+)"/g) || []).join(',') === 'data-n="1.",data-n="2.",data-n="I."', md.match(/data-n="[^"]+"/g));
  ok('D1: every kind is found by the cheap look (a page whose only list is capital numerals, or sits after a quote, is counted)', ['#I. a', '#A. a', '#i. a', '#a. a', '#) a', '#.. a', '\t#. a', '> #. a', '>< #I. a'].every((l) => /data-n="[^"]+"/.test(T.decorateMarkdownForCard(l, null))), ['#I. a', '#A. a', '#i. a', '#a. a', '#) a', '#.. a', '\t#. a', '> #. a', '>< #I. a'].filter((l) => !/data-n=/.test(T.decorateMarkdownForCard(l, null))));
  const noList = 'plain words\n- a bullet\n> a quote\n# A heading\n1. typed numbers stay words';
  ok('D1: a page with no marker is drawn exactly as the bullets, quotes and headings always were (no data-n, no md-number)', !/data-n=|md-number/.test(T.decorateMarkdownForCard(noList, null)) && /md-bullet/.test(T.decorateMarkdownForCard(noList, null)));
  ok('D1: the three more bullets are drawn as bullets and their token is hidden', /md-bullet md-bullet-dash/.test(dec('-_ a', null)) && /md-bullet md-bullet-arrow/.test(dec('-} a', null)) && /md-bullet md-bullet-tick/.test(dec('-% a', null)) && !/md-revealed/.test(dec('-_ a', 1)));

  // D2
  const FIX = [['#. a', '#. b', 'x', '#. c'], ['#. a', '\t#. b', '\t#. c', '\t\t#. d', '#. e'], ['#a. a', '#a. b', 'gap', '#a.+ c', '#a.+ d'], ['#. a', '', '#.+ b', 'p', '#.+ c'], ['#.=5 a', '#. b', '#.. c', '\t#.. d'], ['plain', '- bullet', '#. one'], ['#. a', 'gap', '#.+ b', 'gap', '#.+ c', '#.+ d']];
  const lblAll = (lines) => T.listNumbers(lines).map((c) => (c ? c.label : null));
  const lblRow = (lines) => lines.map((_, i) => T.numberLabelAt(lines, i));
  ok('D2: a row\'s number, found from the lines above it alone, is the count\'s own for every line of every fixture (a list that carries on counts from the one above)', FIX.every((f) => J(lblAll(f)) === J(lblRow(f))), FIX.filter((f) => J(lblAll(f)) !== J(lblRow(f))).map((f) => [J(lblAll(f)), J(lblRow(f))]));
  ok('D2: a line that is not numbered has no number (and costs one look)', T.numberLabelAt(['plain'], 0) === null && T.numberLabelAt([''], 0) === null);
  return out;
}

let srcMut = null;   // a mutant of a file the checks READ (not bundle): { file, fn }
const readSrc = (f) => { const t = lf(fs.readFileSync(path.join(SRC, f), 'utf8')); return srcMut && srcMut.file === f ? srcMut.fn(t) : t; };
// THE ROADS (R): the files that moved in N-1 read the marker; the ones of N-2 do not yet.
const N1 = ['store/draftDecoration.ts', 'store/draftFormat.ts', 'store/hiddenMarks.ts', 'store/shownWords.ts', 'store/writingGoal.ts', 'store/clipboardFormat.ts', 'store/entryText.ts', 'store/listKeys.ts'];
const N2 = ['reorg/publishingHtml.ts', 'store/proseDoc.ts', 'store/inkLetter.ts', 'reorg/publishing.ts'];
const callsOf = (src) => { const out = []; const re = /\b(readLead|stripLine)\(/g; let m; while ((m = re.exec(src))) { let d = 1, i = m.index + m[0].length; while (i < src.length && d > 0) { if (src[i] === '(') d++; else if (src[i] === ')') d--; i++; } out.push({ fn: m[1], text: src.slice(m.index, i) }); } return out; };
function roadChecks() {
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  const bad = [];
  for (const f of N1) {
    const src = lf(fs.readFileSync(path.join(SRC, f), 'utf8'));
    for (const c of callsOf(src)) if (!/lists:\s*true/.test(c.text) && !/stripLine\(l,\s*\{/.test(c.text) && !/^readLead\(line,\s*L\)/.test(c.text) && !/\bL\b/.test(c.text.replace(/^[a-zA-Z]+\(/, ''))) bad.push(f + ': ' + c.text.slice(0, 70));
  }
  ok('R: every road that moved in N-1 asks for the marker in every readLead and stripLine it makes (a call that does not reads "#. " as words and draws a bare line)', bad.length === 0, bad);
  const notYet = N2.filter((f) => { const src = lf(fs.readFileSync(path.join(SRC, f), 'utf8')); return !/lists:\s*true/.test(src); });
  ok('R: the roads of N-2 (Word, PDF, the web page, the plain-text export, the ink letter) read the marker too: N-1 and N-2 go up in one release (Fable, 9:10 pm); their own check is numbered-n2-unit-dec22.mjs', notYet.length === 0, notYet);
  const fo = lf(fs.readFileSync(path.join(SRC, 'components/ForwardOnlyEditor.tsx'), 'utf8'));
  const inTrigger = fo.indexOf('const started = spaced ? startList(plain, caret) : null;');
  const rec = fo.slice(inTrigger, inTrigger + 700);
  // SUPERSEDED (Fable, Dec 26: the marker's step says it is the app's own, so an Undo of it leaves her caret after what she typed; headline-dec26 HL6 reads it on the Page), verbatim:
  //> ok('K2: the typed trigger records what she typed as its own step and the marker on top (so one Undo gives her "1. " back), in the Draft branch only', inTrigger > 0 && /undoStack\.record\(\{ text: plain, caret \}, 'boundary'\)[\s\S]*undoStack\.record\(\{ text: started\.text, caret: started\.start \}, 'atomic'\)/.test(rec) && fo.indexOf('if (freeEdit) {') > 0 && fo.indexOf('if (freeEdit) {') < inTrigger, rec.slice(0, 160));
  ok('K2 [successor]: the typed trigger records what she typed as its own step and the marker on top (so one Undo gives her "1. " back), in the Draft branch only', inTrigger > 0 && /undoStack\.record\(\{ text: plain, caret \}, 'boundary'\)[\s\S]*undoStack\.record\(\{ text: started\.text, caret: started\.start, own: true \}, 'atomic'\)/.test(rec) && fo.indexOf('if (freeEdit) {') > 0 && fo.indexOf('if (freeEdit) {') < inTrigger, rec.slice(0, 160));
  ok('K2: Free Write\'s forward-only path never calls the keys (the three keys are registered only in the Draft branch)', [...fo.matchAll(/\b(startList|enterInList|shiftList)\(/g)].length === 3 && [...fo.matchAll(/\b(startList|enterInList|shiftList)\(/g)].every((m) => m.index > fo.indexOf('if (freeEdit) {')) && fo.indexOf('onListKeyDraft') > fo.indexOf('if (freeEdit) {'), [...fo.matchAll(/\b(startList|enterInList|shiftList)\(/g)].length);
  return out;
}

const T0 = await load(null);
const real = [...checks(T0), ...roadChecks()];

const swap = (file, from, to) => (t, base) => { if (base !== file) return t; if (!t.includes(from)) throw new Error('mutant did not land: ' + from.slice(0, 60)); return t.replace(from, to); };
const MUTANTS = [
  ['the trigger fires without the space', swap('listKeys.ts', "(\\d{1,2})([.)]) $/", "(\\d{1,2})([.)]) ?$/"), /^K1/],
  ['the trigger fires after a word', swap('listKeys.ts', "/^(\\t*)(\\d{1,2})", "/^(\\t*|.*? )(\\d{1,2})"), /^K1/],
  ['a list that begins at 5 does not say so', swap('listKeys.ts', "numbered(prev) || n === 1 ? null : n", "null"), /^K1/],
  ['Enter carries the start into the next item', swap('listKeys.ts', "(isNum ? numberToken((tok.list as NumberMark).kind) : t.text)", "(isNum ? numberToken((tok.list as NumberMark).kind, { start: (tok.list as NumberMark).start }) : t.text)"), /^K3/],
  ['Enter on an empty item makes another item', swap('listKeys.ts', "if (col === lead.length && rest === '') {", "if (false) {"), /^K4/],
  ['Enter in front of her words is taken by the list', swap('listKeys.ts', "if (col < lead.length) return null;   // inside", "   // inside"), /^K7/],
  ['Enter in front of her words opens nothing above (the line is only moved down)', swap('listKeys.ts', "if (col === lead.length && rest !== '') {", "if (false) {"), /^K7/],
  ['the new first line does not take the list\'s start (the old first line keeps it)', swap('listKeys.ts', "const above = first ? lead.tokens.map((t) => t.text).join('') : plain;", "const above = plain;"), /^K7/],
  ['a year starts a list again (any number of digits)', swap('listKeys.ts', "(\\d{1,2})([.)]) $/", "(\\d{1,6})([.)]) $/"), /^K8/],
  ['a number taken out of the middle is not healed (the library)', swap('markRuns.ts', "if (!lost.some(Boolean)) return { text: after, edits: [] };", "return { text: after, edits: [] };"), /^H1/],
  ['the button does not heal', swap('draftFormat.ts', "const h = healRuns(text, r.text);", "const h = { edits: [], text: r.text };"), /^H1/],
  ['a heal is put in front of the first line too', swap('markRuns.ts', "if (i === 0 || j >= a.length || !numberedLine(a[i - 1])", "if (j >= a.length || (i > 0 && !numberedLine(a[i - 1]))"), /^H1/],
  ['Enter does not carry a bullet', swap('listKeys.ts', "t.kind === 'number' || t.kind.startsWith('bullet'));\n  if (at < 0) return null;\n  const tok = lead.tokens[at];\n  const isNum", "t.kind === 'number');\n  if (at < 0) return null;\n  const tok = lead.tokens[at];\n  const isNum"), /^K9/],
  ['Enter with a selection is taken by the list', swap('listKeys.ts', "if (s !== e) return null;", ""), /^K4/],
  ['Tab goes past the fifth level', swap('listKeys.ts', "else if (level < MAX_LEVEL)", "else if (true)"), /^K5/],
  ['Tab moves a plain line too', swap('listKeys.ts', "const mine = lines.filter((l) => listed(text.slice(l.ls, l.le)));", "const mine = lines;"), /^K5/],
  ['Shift Tab at the first level hands the key back', swap('listKeys.ts', "if (edits.length === 0) return { text, start: s, end: e };", "if (edits.length === 0) return null;"), /^K5/],
  ['Start At rewrites the line the caret is on, not the first', swap('listKeys.ts', "while (ls > 0) {", "while (false) {"), /^K6/],
  ['pressing a kind again does not take it off', swap('draftFormat.ts', "const removing = lines.length > 0 && has.every(Boolean);\n  return rewriteLeads(text, start, end, lines, (tokens) => {\n    if (removing) return tokens.filter(t => !isNumberToken(t));", "const removing = false;\n  return rewriteLeads(text, start, end, lines, (tokens) => {\n    if (removing) return tokens.filter(t => !isNumberToken(t));"), /^A1/],
  ['another kind forgets where the list starts', swap('draftFormat.ts', "numberToken(kind, { start: old?.start ?? null, carry: old?.carry ?? false })", "numberToken(kind)"), /^A1/],
  ['a bullet beside a number stays (two marks on a line)', swap('draftFormat.ts', "&& !(exclusive === BULLET_PREFIXES && isNumberToken(t))", ""), /^A1/],
  ['a number leaves the bullet in place', swap('draftFormat.ts', " && !(BULLET_PREFIXES as readonly string[]).includes(t)", ""), /^A1/],
  ['the whole-list rule is dropped (a kind acts on one line)', swap('draftFormat.ts', "if (start === end && lines.length === 1 && isNum(lines[0].ls)) {", "if (false) {"), /^A1/],
  ['the number is shown when the caret touches its marker', swap('draftDecoration.ts', "const isBullet = t.kind !== 'align-center'", "const isBullet = t.kind !== 'align-center' && t.kind !== 'number'"), /^D1/],
  ['the counted number is not drawn', swap('draftDecoration.ts', "${t.kind === 'number' && label ? ` data-n=\"${escHtml(label)}\"` : ''}", ""), /^D1/],
  ['the cheap look misses a capital numeral (so its list is never counted)', swap('draftDecoration.ts', "[aAiI]", "[aAi]"), /^D1/],
  ['a row reads only its own run and forgets the list above it', swap('lineRows.ts', "while (carries(lines[j])) {", "while (false) {"), /^D2/],
  ['a row counts only from its own line', swap('lineRows.ts', "let j = runStart(i);", "let j = i;"), /^D2/],
];
const STATIC = [
  ['every row is asked for its number again', { file: 'store/lineRows.ts', fn: (t) => { const f = 'nums.forEach((n, i) => { if (n) {'; if (!t.includes(f)) throw new Error('mutant did not land: rows'); return t.replace(f, 'R.rows.forEach((row0, i) => { const n = nums[i]; if (n) {'); } }, /^P/],
  ['every line is read for its number', { file: 'store/markRuns.ts', fn: (t) => { const f = "line.indexOf('#') < 0 ? null : readLead(line, { lists: true })"; if (!t.includes(f)) throw new Error('mutant did not land: lines'); return t.replace(f, "readLead(line, { lists: true })"); } }, /^P/],
  ['Backspace and Delete commit without the heal', { file: 'store/hiddenMarksEditing.ts', fn: (t) => { if (!t.includes('healRuns(host.plainNow(), r.text)')) throw new Error('mutant did not land: heal'); return t.replace('healRuns(host.plainNow(), r.text)', '{ edits: [], text: r.text }'); } }, /^H1/],
];
const results = real.map(([name, pass, detail]) => ({ name, pass, detail }));
const unlanded = [];
for (const [what, mutate, want] of MUTANTS) {
  let landed = true, T;
  try { T = await load(mutate); } catch (e) { landed = false; }
  if (T && T.error) { if (/did not land/.test(T.error)) landed = false; }
  if (!landed || (T && /did not land/.test(String(T.error || '')))) { unlanded.push(what); results.push({ name: `MUTANT did not land: ${what}`, pass: false, detail: T && T.error }); continue; }
  const red = [...checks(T), ...roadChecks()].filter(([, pass]) => !pass).map(([name]) => name);
  const hit = red.some((name) => want.test(name));
  results.push({ name: `MUTANT turns ${want.source.slice(1)} red: ${what}`, pass: hit, detail: hit ? '' : `red=${red.length}: ${red.slice(0, 3).join(' | ').slice(0, 200)}` });
}
for (const [what, mut, want] of STATIC) {
  srcMut = mut;
  let red = [];
  try { red = checks(T0).filter(([, pass]) => !pass).map(([name]) => name); } catch (e) { red = ['MUTANT did not land: ' + e.message]; }
  srcMut = null;
  const hit = red.some((name) => want.test(name));
  results.push({ name: `MUTANT turns ${want.source.slice(1)} red: ${what}`, pass: hit, detail: hit ? '' : `red=${red.length}` });
}
for (const r of results) console.log(`${r.pass ? 'ok  ' : 'FAIL'} ${r.name}${r.pass ? '' : '  ' + J(r.detail).slice(0, 400)}`);
const pass = results.every((r) => r.pass);
console.log(pass ? `\nNUMBERED-N1-UNIT-DEC22 VERIFY: PASS (${results.length} checks)` : `\nNUMBERED-N1-UNIT-DEC22 VERIFY: FAIL - ${results.filter((r) => !r.pass).length}/${results.length}`);
process.exit(pass ? 0 : 1);
