// NUMBERED LISTS, N-0 (Nick: "Numbered lists: go", Dec 22, 3:53 pm; Fable's 3:56 pm: "the engine and the keys"; the plan is docs/plans/numbered-lists-dec22.md). PURE, no screen, red first, BROWSERLESS: needs no box turn.
// What this builds: the READER (a lead token `#. `, beside `- `, read by readLead only where a road asks), the COUNT (listNumbers, one pure function that the editor, Word, PDF, the web page, a text export and the AI will all call), and the CENSUS of every road that reads or draws a marker.
//   L1  the marker is `#. `: read where asked (lists: true) after tabs and before words; a heading (`# `, `## `) is not one; `1. ` and `1) ` typed are words; `#.` with no space, `#.x` and an unknown kind are words; a bullet is still a bullet
//   L2  NOTHING reads it until a road asks: without the option `#. ` is plain words, so no road changes by the reader alone (an older tab reads it as words too)
//   L3  the count: a run of consecutive numbered lines is one list and counts 1, 2, 3; a blank line or a plain line (words, a bullet, a heading) ends it, and the next numbered line begins at 1
//   L4  levels: more tabs before the marker is a deeper level; it counts apart under the line above and begins at 1 each time its parent moves on; a jump of two levels still begins at 1
//   L5  the six kinds (1. 1) a. A. i. I.) and the three sets of levels (1 a i · I A 1 · 1 / 1.1 / 1.1.1); a. past z is aa.; numerals to 3999, the figures beyond
//   L9  the marker names its own kind, and the FIRST line of the run is the one that is read (Fable, 4:21 pm), so deleting the first item changes nothing
//   L10 Start At (`=5`) and Carry On From Above (`+`), carried by every line of the list
//   L11 three more bullets by tokens nobody types: `-_ ` dash, `-} ` arrow, `-% ` tick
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
  'reorg/find/findTools.ts': 'not a marker road: Find or Do names the Text menu\'s two list buttons to light them for her (Fable, Dec 26); it reads no line and draws no marker',
  // (MOBILE-B, Dec 25: the tablet walk.) A line Find or Do and Search show is shown as the Page shows it, so a bold word stands without its asterisks
  'store/asShown.ts': 'not a marker road: a found line shows as plain reading (stripLine); it writes no number and draws no marker',
  // (TRUST, Dec 24: Track Changes.) It compares her words without their lead, shows a stretch and a Page's name plain, and writes no number and draws no marker
  'store/track.ts': 'not a marker road: the lead is left out of the words being compared',
  'reorg/TrackChanges.tsx': 'not a marker road: a row of the list shows a stretch of her words as plain reading (stripLine)',
  'store/trackCopies.ts': 'not a marker road: a kept copy takes its name from its first words as plain reading (stripLine)',
  'store/markRuns.ts': 'N-0: the reader and the count (this file)',
  'store/listKeys.ts': 'N-1: the keys (the typed "1. ", Enter, Tab and Shift Tab, Start At and Carry On): pure, and the one place the editor asks',
  'store/lineRows.ts': 'N-1: a row\'s counted number is found from the lines above it (numberLabelAt) and set after every write (applyListNumbers)',
  'store/draftDecoration.ts': 'N-1: the editor draws the counted number (it needs the count per line where a bullet needs none)',
  'store/draftFormat.ts': 'N-1: the button, Tab and Enter (the marker is carried to the next line; Enter on an empty one ends the list; a bullet swaps its marker and keeps its level)',
  'store/rowsVertical.ts': 'not a marker road: it asks whether a row holds the box a list, a quote or a centered line is drawn in (.md-line), which the browser\'s Up and Down cannot come out of',
  'store/hiddenMarksEditing.ts': 'N-1: words typed over whole lines land on a line of the same kind (hiddenMarks.ts says where): it reads no marker of its own',
  'store/hiddenMarks.ts': 'N-1: the caret never stops inside the marker (a lead token is hidden like a bullet\'s)',
  'store/inkPlace.ts': 'N-0: her drawing is laid by the first words of a paragraph, so a line\'s lead, the number\'s marker too, is left out of that key (INK; Fable, Dec 25)',
  'store/shownWords.ts': 'N-1: her words as they show (the tag reader, tick lines, the Outline): the marker is not words',
  'store/writingGoal.ts': 'N-1: the goal\'s word count does not count the marker',
  'store/lineEquivalents.ts': 'N-1: a goal in lines (Fable, Dec 30): a listed line is as much narrower as its hang, and its marker takes no room (line-goal-dec30)',
  'store/clipboardFormat.ts': 'N-1: copy, cut and paste carry the marker with the line (a paste of "1. a / 2. b" stays words)',
  'store/entryText.ts': 'N-1: titles and excerpts are plain text: the marker is not in them',
  'store/inkLetter.ts': 'N-2: the letter keeps a line\'s lead, so the marker rides with it',
  'components/Sliver.tsx': 'N-1: the Text tab\'s button (the place is the Wrizors\' redraw: the engine and keys come first)',
  'components/ForwardOnlyEditor.tsx': 'N-1: Free Write renders what is stored; it draws a lead token as the editor does',
  'components/board/tickMarks.ts': 'N-1: a tick box stands where a list line\'s marker would',
  'components/BoardProjection.tsx': 'not a marker road: a Deck\'s Outline draws its own numbers (outlineRow.ts), not the lead token',
  'store/outlineRow.ts': 'not a marker road: the Outline\'s own number from a row\'s path in the tree',
  'store/lexicon/canonical/chrome.ts': 'not a marker road: the words of the bullet buttons (the number button\'s words come with N-1)',
  'reorg/TypedTextTab.tsx': 'N-1: the typed Text tab draws the bullets tool where the table puts it (BulletControl, handed in by the Sliver); Numbers is not drawn until the lists\' box (INK)',
  'reorg/pageTypes.ts': 'N-0: round 2 asks for the marker now: a numbered line is a use of the Numbers row, so a type that hides Numbers keeps the tool (the one road that asks before N-1)',
  'reorg/publishing.ts': 'N-2: plain-text and Markdown export write the counted number (the one place a number is written, and only in the file)',
  'reorg/changesOut.ts': 'N-2: the Export window\'s small page with her changes shown: a numbered line says the label the walk counted, a bulleted one a plain dot',
  'reorg/publishingHtml.ts': 'N-2: the web page builds ol / li, nested by level',
  'store/verse.ts': 'not a marker road: turnOf asks whether a line of a poem begins with any mark at all, so that a list line, a heading or a line set to the middle is not hung (NOMAD, Dec 26)',
  // (FIX, Dec 26: Save a Copy.) A copy's name and its rows are plain reading, and the view shows her words as the Page does
  'store/savedCopies.ts': 'not a marker road: a copy takes its name from its first words as plain reading (stripLine); her words are kept as they are',
  'reorg/copies/copyActs.ts': 'not a marker road: the name offered for a copy is a first line as plain reading (stripLine)',
  'reorg/copies/CopyView.tsx': 'not a marker road: the head of a copy\'s Section is plain reading (stripLine); her words are drawn by the Page\'s own reader',
  'store/proseDoc.ts': 'N-2: the document model (blocks) carries a list level for Word and PDF',
  // (EXPORT, Dec 25: the count under MLA, APA or Chicago.)
  'store/pageMeasure.ts': 'not a marker road: it reads only a line\'s alignment, to know whether she set page 1 herself under a paper guide',
  'store/proseDocx.ts': 'N-2: Word: the counted label, a tab and the words, hung at the line\'s level (not Word\'s own count: Start At, Carry On and 1.2.3. are the page\'s)',
  'store/prosePdf.ts': 'N-2: PDF draws the counted label at a hanging indent, as it draws a bullet',
  // (EXPORT, Dec 24: As a Submission, her prose in the standard manuscript form.)
  'store/submission.ts': 'not a marker road: it reads only whether a block the walk made is a list line, so that it leaves those as they are when it sets her paragraphs',
  'store/submissionFiles.ts': 'N-2: the manuscript\'s Word file: the counted label through the prose Word writer\'s own paragraph and count',
  // Import a Draft opens a file (EXPORT, Dec 24): the readers hand the planner list items by kind and level, and the planner writes the lead tokens
  'store/importFile/types.ts': 'not a marker road: the names of the list kinds a file reader hands to the planner',
  'store/importFile/docx.ts': 'N-2: Word in: a list in her file (its own, or marks typed by hand) becomes a list item of its kind and level',
  'store/importFile/text.ts': 'N-2: Markdown and plain text in: typed list marks become list items of their kind and level',
  'store/importFile/html.ts': 'N-2: Web Page in: a list in her page (or Word\'s typed marks) becomes a list item of its kind and level',
  'store/importFile/odt.ts': 'N-2: OpenDocument in: a list in her file becomes a list item of its kind and level, its numbers as the file counts them',
  'store/importFile/rtf.ts': 'N-2: Rich Text in: a list in her file becomes a list item of its kind and level, counted as its own mark says',
  'store/importFile/plan.ts': 'N-2: a file in: writes the lead tokens (bullets, "#." with Start At) at a line\'s start, counted as the page counts them',
  'store/wordCount.ts': 'N-2: a list\'s marker (a bullet, a number, a letter at a line\'s head) is not one of her words: the page\'s count reads the lead through markRuns.withoutListMarkers (the server states the same grammar; marker-words-unit-dec23)',
  'store/listFile.ts': 'N-2: a file writes the counted number (.md, .txt, Copy My Words, the AI door): the one place a number is written, and only in the file',
  'store/scriptPdf.ts': 'N-2: a play\'s Characters and Setting ahead of its PDF: the counted number as the .txt writes it (listFile.listsForPlain), the other marks taken out (stripLine)',
  // (EXPORT, Dec 23: her Comments go into a Word file.)
  'store/commentAnchors.ts': 'not a marker road: it reads a line\'s lead only so that a Comment\'s two ends stay off it; it writes no number and draws no marker',
  // (the L114 join, Fable, Dec 24: her Timeline on her Page, and the phone's Page.)
  'store/worldTimeline.ts': 'not a marker road: an event stands on her Page by its Card\'s first line as it shows, and a marker is not words; it writes no number',
  // (EXPORT, Dec 24: her Index goes into Word as Word's own.)
  'store/wordIndex.ts': 'not a marker road: it reads a line\'s lead only so that one of Word\'s index marks stays off it; it writes no number and draws no marker',
  'store/boardSheets.ts': 'not a marker road: This Board\'s files read a line\'s lead to take its marks off and set a heading bold, as the Card shows it; no number is written',   // (EXPORT, Dec 24)
  'reorg/boardSheetsFiles.ts': 'not a marker road: the web page of This Board reads a line\'s lead to set a heading bold; no number is written and no marker drawn',
  'mobile/phoneMarks.ts': 'N-0: the phone finds a mark by the words that show: it leaves a line\'s lead out of them, the number too, since the phone\'s page draws a numbered list with numbers of its own (Fable, Dec 24, L116)',
  'reorg/readAloud/spoken.ts': 'N-0: Read Aloud says her words, so it leaves a line\'s lead out of what is said, the number\'s marker too (TRUST; Fable, Dec 24, L117)',
  'mobile/phonePage.ts': 'not a marker road: the phone takes a note\'s words as Publish does (stripLine); it writes no number and draws no marker',
  'mobile/PhoneAppend.tsx': 'not a marker road: the phone shows her last few lines plain over the pad she writes on; it writes no number and draws no marker',   // (Fable, Dec 24, L118)
  'reorg/TrackSigns.tsx': 'not a marker road: the box over a change says the words that were there, a list\'s dash left out; no number is written and no marker drawn',   // (Fable, Dec 24, L118)
  'store/track.ts': 'N-0: Track Changes compares her words, so it leaves a line\'s lead out of them, the number\'s marker too: a list renumbered is no change of hers (TRUST; Fable, Dec 24, L118)',
  'reorg/worldPackFiles.ts': 'not a marker road: the World Pack takes a line\'s plain words for its word count and for a picture\'s own words; its files are Word, PDF, a web page and notes, and each of those reads the lists itself',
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
  const L = { lists: true };
  const kindsOf = (line, opts = L) => kinds(line, opts);
  ok('L1: "#. " is a marker where a road asks: it leads, after tabs and before her words, and it is a token of its own kind', J(kindsOf('#. one')) === J(['number']) && lead('#. one', L).length === 3 && J(kindsOf('\t\t#. one')) === J(['tab', 'tab', 'number']) && lead('\t#. one', L).length === 4, [kindsOf('#. one'), kindsOf('\t\t#. one')]);
  ok('L1: a heading is not a marker ("# " and "## " stay headings: the dot decides it), a bullet is still a bullet, and the marker stacks with a quote and an indent', J(kindsOf('# Title')) === J(['heading']) && J(kindsOf('## Title')) === J(['heading']) && J(kindsOf('- one')) === J(['bullet']) && J(kindsOf('> #. one')) === J(['quote', 'number']) && J(kindsOf('>| #. one')) === J(['block', 'number']), [kindsOf('# Title'), kindsOf('> #. one')]);
  const WORDS_ONLY = ['1. one', '1) one', '#.', '#.one', '##. one', 'word #. one', ' #. one', '#b. one', '#a one', '#.= one', '#a.=0x one', '#.=5x one'];
  ok('L1: "1. " and "1) " typed stay words (nothing typed turns into a list by itself), and so do "#." with no space, "#.x", a marker in the middle of a line, an unknown kind ("#b. ") and a start that is not a number', WORDS_ONLY.every((l) => !kindsOf(l).includes('number')), WORDS_ONLY.map((l) => [l, kindsOf(l)]));
  ok('L1: a marker with nothing after it is still a numbered (empty) line, and a heading may follow it', J(kindsOf('#. ')) === J(['number']) && J(kindsOf('#. # Title')) === J(['number', 'heading']), [kindsOf('#. '), kindsOf('#. # Title')]);

  // L2
  const plainLines = ['#. one', '\t#. two', '#. # Title', '#a. x', '-_ d', '-} a', '-% t'];
  ok('L2: without the option nothing here is read: "#. ", the kinds and the three new bullets are plain words, so no road changes by the reader alone', plainLines.every((l) => !kinds(l).some((k) => k === 'number' || /^bullet-(dash|arrow|tick)$/.test(k))) && lead('#. one').length === 0 && lead('\t#. two').length === 1 && lead('-_ d').length === 0, plainLines.map((l) => lead(l).length));
  ok('L2: the old option (numbers: true) still asks for the same reading', J(kinds('#. one', { numbers: true })) === J(['number']));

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

  // L5: the kinds (picture 10): six kinds and three sets of levels
  const run = (m, k = 3) => labels(Array.from({ length: k }, () => m + 'x'));
  ok('L5: the six kinds, by their markers: 1. · 1) · a. · A. · i. · I.', J(run('#. ')) === J(['1.', '2.', '3.']) && J(run('#) ')) === J(['1)', '2)', '3)']) && J(run('#a. ')) === J(['a.', 'b.', 'c.']) && J(run('#A. ')) === J(['A.', 'B.', 'C.']) && J(run('#i. ')) === J(['i.', 'ii.', 'iii.']) && J(run('#I. ')) === J(['I.', 'II.', 'III.']), [run('#) '), run('#A. '), run('#I. ')]);
  const lv = (m) => labels([m + 'a', '\t' + m + 'b', '\t\t' + m + 'c']);
  ok('L5: the three sets of levels of the picture: 1. a. i. · I. A. 1. · 1 / 1.1 / 1.1.1', J(lv('#. ')) === J(['1.', 'a.', 'i.']) && J(lv('#I. ')) === J(['I.', 'A.', '1.']) && J(lv('#.. ')) === J(['1', '1.1', '1.1.1']) && J(lv('#) ')) === J(['1)', 'a)', 'i)']), [lv('#. '), lv('#I. '), lv('#.. ')]);
  ok('L5: the levels go round: a fourth level is 1. again', J(labels(['#. a', '\t#. b', '\t\t#. c', '\t\t\t#. d'])) === J(['1.', 'a.', 'i.', '1.']), labels(['#. a', '\t#. b', '\t\t#. c', '\t\t\t#. d']));
  ok('L5: the outline counts under its parents: 1, 1.1, 1.2, 2, 2.1', J(labels(['#.. a', '\t#.. b', '\t#.. c', '#.. d', '\t#.. e'])) === J(['1', '1.1', '1.2', '2', '2.1']), labels(['#.. a', '\t#.. b', '\t#.. c', '#.. d', '\t#.. e']));
  const many = (k, lvl) => labels(Array.from({ length: k }, () => '\t'.repeat(lvl) + '#. x'));
  ok('L5: letters run a to z and then aa, ab (27 is aa., 52 is az., 53 is ba.)', many(27, 1)[25] === 'z.' && many(27, 1)[26] === 'aa.' && many(53, 1)[51] === 'az.' && many(53, 1)[52] === 'ba.', [many(27, 1)[25], many(27, 1)[26], many(53, 1)[52]]);
  ok('L5: numerals: 4 is iv., 9 is ix., 14 is xiv., 40 is xl., 1994 is mcmxciv., and from 4000 the figures; capitals for the upper styles and a paren for a 1)', typeof T.numberLabel === 'function' && [[4, 'iv.'], [9, 'ix.'], [14, 'xiv.'], [40, 'xl.'], [1994, 'mcmxciv.'], [3999, 'mmmcmxcix.'], [4000, '4000.']].every(([k, w]) => T.numberLabel(k, 'lower-roman') === w) && T.numberLabel(4, 'upper-roman') === 'IV.' && T.numberLabel(2, 'upper-alpha') === 'B.' && T.numberLabel(3, 'decimal', ')') === '3)', typeof T.numberLabel === 'function' ? [4, 9, 14, 40, 1994, 4000].map((k) => T.numberLabel(k, 'lower-roman')) : 'missing');
  ok('L5: eleven items count to 11. (nothing caps a list)', labels(Array.from({ length: 11 }, () => '#. x'))[10] === '11.');

  // L9: the first line of the run is the one that is read
  ok('L9: the FIRST line of a run says which kind: later lines that say another are read as the first says (two devices can never show "a. b. 3.")', J(labels(['#a. x', '#. y', '#I. z'])) === J(['a.', 'b.', 'c.']) && J(count(['#A. x', '#. y']).map((c) => c.kind)) === J(['upper-alpha', 'upper-alpha']), labels(['#a. x', '#. y', '#I. z']));
  ok('L9: so deleting the first item changes nothing about the kind: every line carries it', J(labels(['#a. one', '#a. two', '#a. three'])) === J(['a.', 'b.', 'c.']) && J(labels(['#a. two', '#a. three'])) === J(['a.', 'b.']), labels(['#a. two', '#a. three']));
  ok('L9: a gap starts another list, with its own first line: "1. 2." then "a. b."', J(labels(['#. x', '#. y', 'gap', '#a. z', '#a. w'])) === J(['1.', '2.', null, 'a.', 'b.']), labels(['#. x', '#. y', 'gap', '#a. z', '#a. w']));

  // L10: Start At and Carry On From Above
  ok('L10: Start At: "#.=5 " begins the list at 5 (read from its first line, every line carrying it), and 1 is the same as none', J(labels(['#.=5 a', '#.=5 b', '#.=5 c'])) === J(['5.', '6.', '7.']) && J(labels(['#.=1 a', '#.=1 b'])) === J(['1.', '2.']) && J(labels(['#.=5 a', '#. b'])) === J(['5.', '6.']), labels(['#.=5 a', '#.=5 b', '#.=5 c']));
  ok('L10: Start At with a letter or a numeral: "#a.=3 " is c., "#I.=4 " is IV.', J(labels(['#a.=3 a', '#a.=3 b'])) === J(['c.', 'd.']) && J(labels(['#I.=4 a'])) === J(['IV.']), [labels(['#a.=3 a']), labels(['#I.=4 a'])]);
  ok('L10: its deeper lines begin at 1 whatever the list starts at', J(labels(['#.=5 a', '\t#.=5 b', '#.=5 c'])) === J(['5.', 'a.', '6.']), labels(['#.=5 a', '\t#.=5 b', '#.=5 c']));
  ok('L10: Carry On From Above: a list with "+" goes on from where the list above ended, across a paragraph in the middle', J(labels(['#. a', '#. b', 'a paragraph in the middle', '#.+ c', '#.+ d'])) === J(['1.', '2.', null, '3.', '4.']), labels(['#. a', '#. b', 'a paragraph in the middle', '#.+ c', '#.+ d']));
  ok('L10: a carry-on with nothing above it begins at 1, and a second carry-on goes on from the one before', J(labels(['#.+ a', '#.+ b'])) === J(['1.', '2.']) && J(labels(['#. a', 'gap', '#.+ b', 'gap', '#.+ c'])) === J(['1.', null, '2.', null, '3.']), labels(['#. a', 'gap', '#.+ b', 'gap', '#.+ c']));
  ok('L10: the marker\'s own words round-trip: numberToken writes each kind, a start and a carry, and parseNumberToken reads exactly that back', typeof T.numberToken === 'function' && typeof T.parseNumberToken === 'function' && [['decimal-dot', {}, '#. '], ['decimal-paren', {}, '#) '], ['lower-alpha', { start: 5 }, '#a.=5 '], ['upper-roman', { carry: true }, '#I.+ '], ['outline', {}, '#.. '], ['decimal-dot', { start: 1 }, '#. '], ['upper-alpha', { start: 2, carry: true }, '#A.+ ']].every(([k, o, w]) => T.numberToken(k, o) === w && T.parseNumberToken(w)?.length === w.length && T.parseNumberToken(w)?.mark.kind === k), typeof T.numberToken === 'function' ? T.numberToken('lower-alpha', { start: 5 }) : 'missing');

  // L11: three more bullets
  ok('L11: three more bullets by tokens nobody types: "-_ " dash, "-} " arrow, "-% " tick (read where asked, beside the round, hollow and square), and "--" is still her dialogue', J(kindsOf('-_ a')) === J(['bullet-dash']) && J(kindsOf('-} a')) === J(['bullet-arrow']) && J(kindsOf('-% a')) === J(['bullet-tick']) && J(kindsOf('-- she said')) === J([]) && J(kindsOf('-+ a')) === J(['bullet-circle']) && J(kindsOf('\t-_ a')) === J(['tab', 'bullet-dash']), [kindsOf('-_ a'), kindsOf('-- she said')]);
  ok('L11: a new bullet ends a numbered list, like any plain line', J(labels(['#. a', '-_ x', '#. b'])) === J(['1.', null, '1.']), labels(['#. a', '-_ x', '#. b']));

  // L6
  const frozen = deepFreeze(['#. one', '\t#. two', '', '#. three']);
  let threw = null, first, second;
  try { first = J(count(frozen)); second = J(count(frozen)); } catch (e) { threw = String(e.message); }
  ok('L6: counting writes nothing and counts the same words the same way every time: frozen lines go through, twice, to one answer', threw === null && first === second && JSON.parse(first ?? '[]').length === 4, threw ?? first);
  const before = ['#. a', '#. b', '#. c'], after = ['#. a', '#. NEW', '#. b', '#. c'];
  ok('L6: an insert in the middle renumbers by counting alone: the lines after it are the very same words, and they simply count one higher', before.every((l) => after.includes(l)) && J(labels(after)) === J(['1.', '2.', '3.', '4.']) && J(labels(before)) === J(['1.', '2.', '3.']), labels(after));
  ok('L6: no figure is ever part of what is saved but a start the writer chose: a counted list\'s lines carry no number', ['#. a', '#a. b', '#I. c', '#.. d'].every((l) => !/\d/.test(l.slice(0, l.indexOf(' ')))) && /\d/.test('#.=5 a'.slice(0, 5)));

  // L7
  const base = ['#. one', '#. two'], phoneAdds = [...base, '#. from the phone'], tabletAdds = [...base, '#. from the tablet'];
  const merged = [...base, '#. from the phone', '#. from the tablet'];
  ok('L7: two devices each add an item: every line of both is kept in the merge, and the count of the merged words is one run 1 to 4 (each device alone said 3; there is no "3." written to conflict)', merged.length === 4 && J(labels(merged)) === J(['1.', '2.', '3.', '4.']) && J(labels(phoneAdds)) === J(['1.', '2.', '3.']) && J(labels(tabletAdds)) === J(['1.', '2.', '3.']) && !merged.some((l) => /\d/.test(l)), labels(merged));

  // L8: the stripped words
  ok('L8: the lead length with the option is the marker\'s own (a road that moves in N-1 cuts exactly the marker from her words, whatever its kind), and the words after it are untouched', lead('\t#. her words', L).length === 4 && lead('#a.=5 her words', L).length === 6 && lead('#I.+ her words', L).length === 5 && '\t#. her words'.slice(lead('\t#. her words', L).length) === 'her words', [lead('\t#. her words', L).length, lead('#a.=5 her words', L).length]);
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
  // PARKED (Fable, Dec 24, L116: the phone's marks leave a line's number out of the words they look for; nothing she sees on the desk changes). The line as it stood:
  //> ok('C: until a road is moved (N-1, N-2) no road but the table asks for the marker: "#. " stays plain words everywhere else, so this slice changes nothing a writer can see (the table only counts it as a use, so a Numbers tool a writer has used is never hidden)', askers.every((f) => ['store/markRuns.ts', 'reorg/pageTypes.ts'].includes(f)), askers);
  //> parked (Fable, Dec 24, L117: Read Aloud): ok('C: until a road is moved (N-1, N-2) no road but the table (and the phone, to leave a number out of a mark) asks for the marker: "#. " stays plain words everywhere else, so this slice changes nothing a writer can see (the table only counts it as a use, so a Numbers tool a writer has used is never hidden)', askers.every((f) => ['store/markRuns.ts', 'reorg/pageTypes.ts', 'mobile/phoneMarks.ts'].includes(f)), askers);
  //> parked (Fable, Dec 24, L118: Track Changes): ok('C: until a road is moved (N-1, N-2) no road but the table (and the phone, to leave a number out of a mark, and Read Aloud, to leave it out of what is said) asks for the marker: "#. " stays plain words everywhere else, so this slice changes nothing a writer can see (the table only counts it as a use, so a Numbers tool a writer has used is never hidden)', askers.every((f) => ['store/markRuns.ts', 'reorg/pageTypes.ts', 'mobile/phoneMarks.ts', 'reorg/readAloud/spoken.ts'].includes(f)), askers);
  ok('C: until a road is moved (N-1, N-2) no road but the table (and the phone, to leave a number out of a mark, Read Aloud, to leave it out of what is said, and Track Changes, to leave it out of what is compared) asks for the marker: "#. " stays plain words everywhere else, so this slice changes nothing a writer can see (the table only counts it as a use, so a Numbers tool a writer has used is never hidden)', askers.every((f) => ['store/markRuns.ts', 'reorg/pageTypes.ts', 'mobile/phoneMarks.ts', 'reorg/readAloud/spoken.ts', 'store/track.ts'].includes(f)), askers);
  return out;
};

const T0 = await load(null);
const real = [...checks(T0), ...censusChecks()];

const swap = (from, to) => (t) => { if (!t.includes(from)) throw new Error('mutant did not land: ' + from.slice(0, 50)); return t.replace(from, to); };
const MUTANTS = [
  ['the marker is read without being asked', swap("if (lists) {", "if (true) {"), /^L2/],
  ['the marker needs no space after it ("#.x" is a marker)', swap("if (text[k] !== ' ') continue;", ""), /^L1/],
  ['"# " (a heading) is read as a marker', swap("[['..', 'outline'],", "[['', 'decimal-dot'], ['..', 'outline'],"), /^L1/],
  ['a plain line does not end a list', swap("counters = []; list = null; out.push(null); continue; }", "out.push(null); continue; }"), /^L3/],
  ['a deeper line is counted with its parent', swap("const level = lead!.tokens.slice(0, at).filter((t) => t.kind === 'tab').length;", "const level = 0;"), /^L4/],
  ['a parent that moves on does not restart its children', swap("counters.length = Math.min(counters.length, level + 1);", ""), /^L4/],
  ['the levels do not go round', swap("styles[level % styles.length]", "styles[Math.min(level, styles.length - 1)]"), /^L5/],
  ['a letter past z is not aa', swap("for (let k = n; k > 0; k = Math.floor((k - 1) / 26)) s = String.fromCharCode(97 + ((k - 1) % 26)) + s; return s;", "return String.fromCharCode(97 + ((n - 1) % 26));"), /^L5/],
  ['numerals do not stop at 3999', swap("n < 4000) return roman(n)", "n < 100000) return roman(n)"), /^L5/],
  ['a 1) list is counted with a dot', swap("const close = kind === 'decimal-paren' ? ')' : '.';", "const close = '.';"), /^L5/],
  ['the outline counts without its parents', swap("Array.from({ length: level + 1 }, (_, k) => counters[k] ?? 1).join('.')", "String(n)"), /^L5/],
  ['the first line of the run is not the one read', swap("if (first) list = mine;", "list = mine;"), /^L9/],
  ['Start At is ignored', swap("(((list as NumberMark).start ?? 1) - 1)", "0"), /^L10/],
  ['Carry On is ignored', swap("(list as NumberMark).carry ? lastEnd :", "false ? lastEnd :"), /^L10/],
  ['counting writes into its input (a line is handed back changed)', swap("out.push({ n, level, label, kind });", "(lines as string[])[out.length] = line; out.push({ n, level, label, kind });"), /^L6/],
  ['the lead is cut short of the marker', swap("i += nm.length; continue;", "i += 1; continue;"), /^L8/],
  ['"-_ " is not read as a bullet', swap("{ kind: 'bullet-dash', text: '-_ ' }, ", ""), /^L11/],
  ['the dash bullet is "--", which is dialogue', swap("text: '-_ ' }", "text: '-- ' }"), /^L11/],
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
