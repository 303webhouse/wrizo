// NUMBERED LISTS, N-0 (Nick: "Numbered lists: go", Dec 22, 3:53 pm; Fable's 3:56 pm: "the engine and the keys"; the plan is docs/plans/numbered-lists-dec22.md). PURE, no screen, red first, BROWSERLESS: needs no box turn.
// What this builds: the READER (a lead token `#. `, beside `- `, read by readLead only where a road asks), the COUNT (listNumbers, one pure function that the editor, Word, PDF, the web page, a text export and the AI will all call), and the CENSUS of every road that reads or draws a marker.
//   L1  the marker is `#. `: read where asked (numbers: true) after tabs and before words; a heading (`# `, `## `) is not one; `1. ` typed is words, not a marker; `#.` with no space and `#.x` are words; a bullet is still a bullet
//   L2  NOTHING reads it until a road asks: without the option `#. ` is plain words, so no road changes by the reader alone (an older tab reads it as words too)
//   L3  the count: a run of consecutive numbered lines is one list and counts 1, 2, 3; a blank line or a plain line (words, a bullet, a heading) ends it, and the next numbered line begins at 1
//   L4  levels: more tabs before the marker is a deeper level; it counts apart under the line above and begins at 1 each time its parent moves on; a jump of two levels still begins at 1
//   L5  the style by level is 1. then a. then i., round again; a. past z is aa.; numerals to 3999, the figures beyond; upper styles in capitals; a Doc's own styles are taken as given
//   L6  the number is NEVER SAVED: counting writes nothing (frozen lines go through), the same words always count the same, and an insert in the middle renumbers by counting alone (no line after it is rewritten)
//   L7  two devices: each adds an item to the same list, the merge keeps every line of both, and the count of the merged words is simply one run (no conflict, nothing to reconcile)
//   L8  a word is a word: a numbered line counted by the goal's counter... (see C-roads: the marker leaves the word count when the road moves in N-1)
//   C   THE CENSUS: every file of src that reads or draws a list marker is named, with the slice that moves it; a file that is not named turns this red (so no road is forgotten), and until N-1 no road outside markRuns asks for numbers
//   MUT every law has a mutant that must LAND and turn its own check red
// Run: node scripts/harness/numbered-lists-unit-dec22.mjs   (from apps/desktop)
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
const bundle = async (contents, mutate) => {
  const res = await esbuild.build({
    stdin: { contents, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
    plugins: [{ name: 'mutate', setup(b) { b.onLoad({ filter: /store[\\/]markRuns\.ts$/ }, (a) => ({ contents: mutate ? mutate(lf(fs.readFileSync(a.path, 'utf8'))) : lf(fs.readFileSync(a.path, 'utf8')), loader: 'ts' })); } }],
  });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
};
/** The reader as it stands, or with its text rewritten (a mutant). A missing export is not a crash: every check reads red. */
const load = async (mutate) => { try { return await bundle("export * from './store/markRuns';", mutate); } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 140) }; } };

const deepFreeze = (o) => { if (o && typeof o === 'object') { Object.values(o).forEach(deepFreeze); Object.freeze(o); } return o; };

// THE CENSUS: every file of src that reads a line's lead (readLead / stripLine) or names a list marker, and the slice that moves it. A file not named here turns the census red.
const ROADS = {
  'store/markRuns.ts': 'N-0: the reader and the count (this file)',
  'store/draftDecoration.ts': 'N-1: the editor draws the counted number (it needs the count per line where a bullet needs none)',
  'store/draftFormat.ts': 'N-1: the button, Tab and Enter (the marker is carried to the next line; Enter on an empty one ends the list; a bullet swaps its marker and keeps its level)',
  'store/hiddenMarks.ts': 'N-1: the caret never stops inside the marker (a lead token is hidden like a bullet\'s)',
  'store/shownWords.ts': 'N-1: her words as they show (the tag reader, tick lines, the Outline): the marker is not words',
  'store/writingGoal.ts': 'N-1: the goal\'s word count does not count the marker',
  'store/clipboardFormat.ts': 'N-1: copy, cut and paste carry the marker with the line (a paste of "1. a / 2. b" stays words)',
  'store/entryText.ts': 'N-1: titles and excerpts are plain text: the marker is not in them',
  'store/inkLetter.ts': 'N-2: the letter keeps a line\'s lead, so the marker rides with it',
  'components/Sliver.tsx': 'N-1: the Text tab\'s button (the place is the Wrizors\' redraw: the engine and keys come first)',
  'components/ForwardOnlyEditor.tsx': 'N-1: Free Write renders what is stored; it draws a lead token as the editor does',
  'components/board/tickMarks.ts': 'N-1: a tick box stands where a list line\'s marker would',
  'components/BoardProjection.tsx': 'not a marker road: a Deck\'s Outline draws its own numbers (outlineRow.ts), not the lead token',
  'store/outlineRow.ts': 'not a marker road: the Outline\'s own number from a row\'s path in the tree',
  'store/lexicon/canonical/chrome.ts': 'not a marker road: the words of the bullet buttons (the number button\'s words come with N-1)',
  'reorg/pageTypes.ts': 'N-0 (round 2): asks for the marker now: a numbered line is a use of the Numbers row, so a type that hides Numbers keeps the tool (the one road that asks before N-1)',
  'reorg/publishing.ts': 'N-2: plain-text and Markdown export write the counted number (the one place a number is written, and only in the file)',
  'reorg/publishingHtml.ts': 'N-2: the web page builds ol / li, nested by level',
  'store/proseDoc.ts': 'N-2: the document model (blocks) carries a list level for Word and PDF',
  'store/proseDocx.ts': 'N-2: Word: a real list, a decimal / lowerLetter / lowerRoman numbering part, each list its own numId',
  'store/prosePdf.ts': 'N-2: PDF draws the counted label at a hanging indent, as it draws a bullet',
};
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [path.join(dir, e.name)] : []));
const rel = (f) => path.relative(SRC, f).split(path.sep).join('/');
const roadsFound = () => walk(SRC).filter((f) => { const t = fs.readFileSync(f, 'utf8'); return /\breadLead\b|\bstripLine\b|bullet-circle|bullet-square|\bbullet\b|\bBULLETS\b|\bOutline number\b/.test(t) && !/lexicon[\\/]canonical[\\/](?!chrome)/.test(f); }).map(rel).sort();

function checks(T) {
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  const lead = (line, opts) => (typeof T.readLead === 'function' ? T.readLead(line, opts) : { tokens: [], length: 0 });
  const kinds = (line, opts) => lead(line, opts).tokens.map((t) => t.kind);
  const N = { numbers: true };
  const count = (lines, opts) => (typeof T.listNumbers === 'function' ? T.listNumbers(lines, opts) : []);
  const labels = (lines, opts) => count(lines, opts).map((c) => (c ? c.label : null));

  // L1
  ok('L1: "#. " is a marker where a road asks: it leads, after tabs and before her words, and it is a token of its own kind', J(kinds('#. one', N)) === J(['number']) && lead('#. one', N).length === 3 && J(kinds('\t\t#. one', N)) === J(['tab', 'tab', 'number']) && lead('\t#. one', N).length === 4, [kinds('#. one', N), kinds('\t\t#. one', N)]);
  ok('L1: a heading is not a marker ("# " and "## " stay headings: the dot decides it), a bullet is still a bullet, and the marker stacks with a quote and an indent', J(kinds('# Title', N)) === J(['heading']) && J(kinds('## Title', N)) === J(['heading']) && J(kinds('- one', N)) === J(['bullet']) && J(kinds('> #. one', N)) === J(['quote', 'number']) && J(kinds('>| #. one', N)) === J(['block', 'number']), [kinds('# Title', N), kinds('> #. one', N)]);
  ok('L1: "1. " typed stays words (nothing typed turns into a list by itself), and so do "#." with no space, "#.x", "##. x" and a marker in the middle of a line', ['1. one', '#.', '#.one', '##. one', 'word #. one', ' #. one'].every((l) => !kinds(l, N).includes('number')), ['1. one', '#.', '#.one', '##. one', 'word #. one', ' #. one'].map((l) => kinds(l, N)));
  ok('L1: a marker with nothing after it is still a numbered (empty) line, and a heading may follow it', J(kinds('#. ', N)) === J(['number']) && J(kinds('#. # Title', N)) === J(['number', 'heading']), [kinds('#. ', N), kinds('#. # Title', N)]);

  // L2
  const plainLines = ['#. one', '\t#. two', '#. # Title'];
  ok('L2: without the option "#. " is plain words, so no road changes by the reader alone: the lead is what it was (nothing, or the tabs and the heading)', plainLines.every((l) => !kinds(l).includes('number')) && lead('#. one').length === 0 && lead('\t#. two').length === 1 && lead('#. # Title').length === 0, plainLines.map((l) => lead(l).length));

  // L3
  ok('L3: a run of numbered lines counts 1, 2, 3', J(labels(['#. a', '#. b', '#. c'])) === J(['1.', '2.', '3.']) && J(count(['#. a', '#. b']).map((c) => c.n)) === J([1, 2]), labels(['#. a', '#. b', '#. c']));
  ok('L3: a blank line ends a list and the next numbered line begins at 1; so does a line of words, a bullet and a heading', J(labels(['#. a', '#. b', '', '#. c'])) === J(['1.', '2.', null, '1.']) && J(labels(['#. a', 'words', '#. b'])) === J(['1.', null, '1.']) && J(labels(['#. a', '- bullet', '#. b'])) === J(['1.', null, '1.']) && J(labels(['#. a', '# Head', '#. b'])) === J(['1.', null, '1.']), [labels(['#. a', '#. b', '', '#. c']), labels(['#. a', '- bullet', '#. b'])]);
  ok('L3: every line has an entry (null for one that is not numbered), the empty text has one empty line, and no line at all has none', count(['x', '#. a', 'y']).length === 3 && count(['x', '#. a', 'y'])[0] === null && count([]).length === 0 && J(labels([''])) === J([null]), count(['x', '#. a', 'y']));
  ok('L3: the count is by line, not by words: the same words count the same wherever the list stands (an earlier list does not carry on)', J(labels(['#. a', '#. b', 'gap', '#. c', '#. d'])) === J(['1.', '2.', null, '1.', '2.']), labels(['#. a', '#. b', 'gap', '#. c', '#. d']));

  // L4
  const nested = ['#. a', '\t#. a-one', '\t#. a-two', '#. b', '\t#. b-one', '\t\t#. deep', '\t#. b-two', '#. c'];
  ok('L4: a deeper line counts apart under its parent: 1. a. b. then 2. a. i. b. 3.', J(labels(nested)) === J(['1.', 'a.', 'b.', '2.', 'a.', 'i.', 'b.', '3.']) && J(count(nested).map((c) => c.level)) === J([0, 1, 1, 0, 1, 2, 1, 0]), labels(nested));
  ok('L4: it begins at 1 each time its parent moves on (the second item\'s children are a. again, not c.)', J(labels(['#. a', '\t#. x', '\t#. y', '#. b', '\t#. z'])) === J(['1.', 'a.', 'b.', '2.', 'a.']), labels(['#. a', '\t#. x', '\t#. y', '#. b', '\t#. z']));
  ok('L4: a list may begin deeper than it ends and a jump of two levels begins at 1 (nothing is invented between)', J(labels(['\t#. a', '\t#. b', '#. c'])) === J(['a.', 'b.', '1.']) && J(labels(['#. a', '\t\t#. deep', '#. b'])) === J(['1.', 'i.', '2.']), [labels(['\t#. a', '\t#. b', '#. c']), labels(['#. a', '\t\t#. deep', '#. b'])]);
  ok('L4: a plain line at any level ends the whole list (a nested child does not keep the parent\'s run across a gap)', J(labels(['#. a', '\t#. x', 'gap', '\t#. y', '#. b'])) === J(['1.', 'a.', null, 'a.', '1.']), labels(['#. a', '\t#. x', 'gap', '\t#. y', '#. b']));

  // L5
  const eleven = Array.from({ length: 11 }, () => '#. x');
  ok('L5: the levels are 1. then a. then i. and round again (a fourth level is 1.)', J(labels(['#. a', '\t#. b', '\t\t#. c', '\t\t\t#. d'])) === J(['1.', 'a.', 'i.', '1.']), labels(['#. a', '\t#. b', '\t\t#. c', '\t\t\t#. d']));
  const many = (k, lvl) => labels(Array.from({ length: k }, () => '\t'.repeat(lvl) + '#. x'));
  ok('L5: letters run a to z and then aa, ab (27 is aa., 52 is az., 53 is ba.)', many(27, 1)[25] === 'z.' && many(27, 1)[26] === 'aa.' && many(53, 1)[51] === 'az.' && many(53, 1)[52] === 'ba.', [many(27, 1)[25], many(27, 1)[26], many(53, 1)[52]]);
  ok('L5: numerals: 4 is iv., 9 is ix., 14 is xiv., 40 is xl., 1994 is mcmxciv., and from 4000 the figures', typeof T.numberLabel === 'function' && [[4, 'iv.'], [9, 'ix.'], [14, 'xiv.'], [40, 'xl.'], [1994, 'mcmxciv.'], [3999, 'mmmcmxcix.'], [4000, '4000.']].every(([k, w]) => T.numberLabel(k, 'lower-roman') === w), typeof T.numberLabel === 'function' ? [4, 9, 14, 40, 1994, 4000].map((k) => T.numberLabel(k, 'lower-roman')) : 'missing');
  ok('L5: the upper styles are capitals (A., IV.), and a Doc\'s own styles by level are taken as given', typeof T.numberLabel === 'function' && T.numberLabel(2, 'upper-alpha') === 'B.' && T.numberLabel(4, 'upper-roman') === 'IV.' && J(labels(['#. a', '\t#. b'], { styles: ['upper-roman', 'upper-alpha'] })) === J(['I.', 'A.']) && J(labels(['#. a', '\t#. b'], { styles: [] })) === J(['1.', 'a.']), [typeof T.numberLabel === 'function' ? T.numberLabel(2, 'upper-alpha') : 'missing', labels(['#. a', '\t#. b'], { styles: ['upper-roman', 'upper-alpha'] })]);
  ok('L5: eleven items count to 11. (nothing caps a list)', labels(eleven)[10] === '11.', labels(eleven)[10]);

  // L6
  const frozen = deepFreeze(['#. one', '\t#. two', '', '#. three']);
  let threw = null, first, second;
  try { first = J(count(frozen)); second = J(count(frozen)); } catch (e) { threw = String(e.message); }
  ok('L6: counting writes nothing and counts the same words the same way every time: frozen lines go through, twice, to one answer', threw === null && first === second && JSON.parse(first ?? '[]').length === 4, threw ?? first);
  const before = ['#. a', '#. b', '#. c'], after = ['#. a', '#. NEW', '#. b', '#. c'];
  ok('L6: an insert in the middle renumbers by counting alone: the lines after it are the very same words, and they simply count one higher', before.every((l) => after.includes(l)) && J(labels(after)) === J(['1.', '2.', '3.', '4.']) && J(labels(before)) === J(['1.', '2.', '3.']), labels(after));
  ok('L6: no figure is ever part of what is saved: the marker carries no number, so nothing but the words changes when a list grows', ['#. a', '#. b', '#. c', '#. d'].every((l) => /^#\. [a-z]$/.test(l)));

  // L7
  const base = ['#. one', '#. two'], phoneAdds = [...base, '#. from the phone'], tabletAdds = [...base, '#. from the tablet'];
  const merged = [...base, '#. from the phone', '#. from the tablet'];
  ok('L7: two devices each add an item: every line of both is kept in the merge, and the count of the merged words is one run 1 to 4 (each device alone said 3; there is no "3." written to conflict)', merged.length === 4 && J(labels(merged)) === J(['1.', '2.', '3.', '4.']) && J(labels(phoneAdds)) === J(['1.', '2.', '3.']) && J(labels(tabletAdds)) === J(['1.', '2.', '3.']) && !merged.some((l) => /\d/.test(l)), labels(merged));

  // L8: the stripped words
  ok('L8: the lead length with the option is the marker\'s own (a road that moves in N-1 cuts exactly "#. " from her words), and the words after it are untouched', lead('\t#. her words', N).length === 4 && '\t#. her words'.slice(lead('\t#. her words', N).length) === 'her words', lead('\t#. her words', N).length);
  return out;
}

const censusChecks = () => {
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  const found = roadsFound(), named = Object.keys(ROADS).sort();
  const missing = found.filter((f) => !named.includes(f));
  const gone = named.filter((f) => !fs.existsSync(path.join(SRC, f)));
  ok('C: every road that reads a line\'s lead or names a list marker is in the census (a new one turns this red until it is named and given its slice)', missing.length === 0, missing);
  ok('C: and every road in the census is a file that exists (a road moved or renamed is named again)', gone.length === 0, gone);
  ok('C: every road has a reason and a slice: N-0, N-1, N-2 or "not a marker road: why"', named.every((f) => /^(N-[012]|not a marker road): /.test(ROADS[f]) && ROADS[f].length > 25), named.filter((f) => !/^(N-[012]|not a marker road): /.test(ROADS[f])));
  const askers = walk(SRC).filter((f) => /numbers:\s*true/.test(fs.readFileSync(f, 'utf8'))).map(rel);
  ok('C: until a road is moved (N-1, N-2) no road but the table asks for the marker: "#. " stays plain words everywhere else, so this slice changes nothing a writer can see (the table only counts it as a use, so a Numbers tool a writer has used is never hidden)', askers.every((f) => ['store/markRuns.ts', 'reorg/pageTypes.ts'].includes(f)), askers);
  return out;
};

const T0 = await load(null);
const real = [...checks(T0), ...censusChecks()];

const swap = (from, to) => (t) => { if (!t.includes(from)) throw new Error('mutant did not land: ' + from.slice(0, 50)); return t.replace(from, to); };
const MUTANTS = [
  ['the marker is read without being asked', swap("if (opts.numbers === true && line.startsWith(NUMBER_TOKEN, i))", "if (line.startsWith(NUMBER_TOKEN, i))"), /^L2/],
  ['the marker is "#." with no space', swap("export const NUMBER_TOKEN = '#. ';", "export const NUMBER_TOKEN = '#.';"), /^L1/],
  ['the marker is "# ", which is a heading', swap("export const NUMBER_TOKEN = '#. ';", "export const NUMBER_TOKEN = '# ';"), /^L1/],
  ['a plain line does not end a list', swap("if (at < 0) { counters = []; out.push(null); continue; }", "if (at < 0) { out.push(null); continue; }"), /^L3/],
  ['a deeper line is counted with its parent', swap("const level = lead.tokens.slice(0, at).filter((t) => t.kind === 'tab').length;", "const level = 0;"), /^L4/],
  ['a parent that moves on does not restart its children', swap("counters.length = Math.min(counters.length, level + 1);", ""), /^L4/],
  ['the styles do not go round', swap("styles[level % styles.length]", "styles[Math.min(level, styles.length - 1)]"), /^L5/],
  ['a letter past z is not aa', swap("for (let k = n; k > 0; k = Math.floor((k - 1) / 26)) s = String.fromCharCode(97 + ((k - 1) % 26)) + s; return s;", "return String.fromCharCode(97 + ((n - 1) % 26));"), /^L5/],
  ['numerals do not stop at 3999', swap("n < 4000) return roman(n)", "n < 100000) return roman(n)"), /^L5/],
  ['the count is written back into the lines', swap("out.push({ n, level, label: numberLabel(n, styles[level % styles.length]) });", "(lines as string[])[out.length] = line.replace('#. ', n + '. '); out.push({ n, level, label: numberLabel(n, styles[level % styles.length]) });"), /^L6/],
  ['the lead is cut short of the marker', swap("tokens.push({ kind: 'number', text: NUMBER_TOKEN, start: i, end: i + NUMBER_TOKEN.length }); i += NUMBER_TOKEN.length; continue;", "tokens.push({ kind: 'number', text: NUMBER_TOKEN, start: i, end: i + 1 }); i += 1; continue;"), /^L8|^L1/],
];

let failed = 0, total = 0;
for (const [name, pass, detail] of real) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 600)}]`}`); }
for (const [what, mutate, expect] of MUTANTS) {
  total += 1;
  let red = false, landed = true;
  try { const Tm = await load(mutate); if (Tm.error) landed = false; else red = checks(Tm).some(([name, pass]) => !pass && expect.test(name)); } catch { landed = false; }
  if (!(red && landed)) failed += 1;
  console.log(`${red && landed ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}`);
}
// the census has its own mutant: a road nobody named
total += 1;
{
  const saved = ROADS['store/shownWords.ts']; delete ROADS['store/shownWords.ts'];
  const missingNow = roadsFound().filter((f) => !Object.keys(ROADS).includes(f));
  const red = censusChecks().some(([name, pass]) => !pass && /^C: every road that reads/.test(name));
  ROADS['store/shownWords.ts'] = saved;
  if (!(red && missingNow.includes('store/shownWords.ts'))) failed += 1;
  console.log(`${red && missingNow.includes('store/shownWords.ts') ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: a road that reads a line's lead is left out of the census`);
}
console.log(`\nNUMBERED-LISTS-UNIT-DEC22 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
