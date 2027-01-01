#!/usr/bin/env node
// #13 step 10f, CLOSED as a check (Fable, Nov 5). Polish #10 item 4 (6a1b1caa, Oct 28) already made the one word counter
// (store/wordCount.ts, through withoutFontMarks); 10f has no split to make. This check records that and keeps it true. Browserless.
//
//   node apps/desktop/scripts/c13/c13-10f-wordcount.mjs
//
// (1) THE COUNTER: store/wordCount.ts exports wordCount and reads through withoutFontMarks; the seven surfaces that once kept
//     private copies (FirstRunGate, HomeFlow, ScriptEditor, Sliver, JournalEntry, PageEditor, QuickSprint) import it.
// (2) NO PRIVATE COPY: every word-splitting expression in apps/desktop/src (`.split(/\s+/)`, `.match(/\S+/g)`, `.split(' ')`) sits on
//     the list below, each with what it is and why it is not a word count of the page. A new one fails until it is listed or routed
//     through wordCount; a listed one that is gone fails too (the list cannot rot): a branch that deletes a listed file (step 11
//     HomeFlow, step 12a BeatWizard) removes its line here in the same commit.
// (3) LIVENESS: a private counter planted in a copy of PageEditor's text is caught; a list entry with no site is caught.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const SRC = path.join(ROOT, 'apps/desktop/src');
const read = (rel) => fs.readFileSync(path.join(SRC, rel), 'utf8').replace(/\r\n/g, '\n');
const SPLIT = /\.split\(\/\\s\+\/\)|\.match\(\/\\S\+\/g\)|\.split\(' '\)/;

// [file, a substring of the line, what it is]
const KNOWN = [
  // (Dec 31, L137: a note's last line read as her tags, and the tags of it; neither counts a word)
  ['store/noteParts.ts', "const words = shownLine(line).shown.trim().split(/\\s+/)", "tagLine: whether a note's line is her tags and nothing else"],
  ['store/noteParts.ts', "shownLine(lines[end]).shown.trim().split(/\\s+/)", "noteParts: the tags of that line, one by one"],
  ['store/wordCount.ts', 's.split(/\\s+/).length', 'THE counter (through withoutFontMarks)'],
  // (VISUAL-B, Dec 23: a Shelf row's title, cut at a whole word where two lines will not hold it; it counts nothing)
  ['reorg/panels/TitleWords.tsx', 'text.split(/\\s+/)', "TitleWords: a row title's words, to end it at one; not a count of any page"],
  ['store/writingGoal.ts', 'removeMarkers(rest, readMarks(rest)).split(/\\s+/)', "countGoalWords: the goal's own definition (line tokens and lone marks are not words)"],
  ['components/tutor/assemble.ts', 'kept.trim().split(/\\s+/)', 'capSelection: the words of the slice actually SENT to the Tutor, not the page'],
  ['store/markRuns.ts', "for (const c of m[1].split(' ')) {", "readSpanClose: a font mark's class list ({.lora .size-14}), not words"],
  ['reorg/railData.ts', 'name.trim().split(/\\s+/)', "lettersOf: a Project's NAME split for its box's two letters (the reorg's rail), not a count of any page"],
  // (Nov 18, the Arbor train's local gate, via Chat 1: two Arbor reads of the Mood switch list - <html data-arbor2-off>, a space list of switch
  // names - classified; neither counts words)
  ['arbor2/folderTabs.ts', "(document.documentElement.getAttribute('data-arbor2-off') || '').split(' ')", "offTabs: the Mood switch list (<html data-arbor2-off>, switch names such as 'tabs'), not words"],
  ['arbor2/shoots.ts', "(r.getAttribute('data-arbor2-off') || '').split(/\\s+/)", "the Mood switch list (<html data-arbor2-off>, switch names such as 'variation'), not words"],
  // (Nov 20, train C's local gate, via Chat 1: the page-breaks measure copies the page column's chain; it splits each level's class attribute)
  ['store/pageMeasure.ts', "(e.getAttribute('class') || '').split(/\\s+/)", "liveChain: an element's class list (the measuring copy's classes), not words"],
  // (Dec 3, PRESETS-B's Import References: an author's NAME from a .bib or .ris file is split into family and given names, and the given names into their initials; neither counts words of any page)
  ['store/references.ts', "const words = s.split(' ');", "parseAuthor: an author's name split into family and given names, not words of a page"],
  ['store/references.ts', 'given.split(/\\s+/)', "initials: an author's given names, for APA's initials, not words of a page"],
  // (Dec 3, VISUAL 2.3: lettering on a drawing wraps her words to a balloon's width as it paints them; nothing is counted, and words in a drawing are not the page's words, ruled Dec 3, 7:08 am)
  ['store/ink.ts', "for (const word of line.split(' ')) {", "wrapped: a balloon's words laid in lines as they are painted, not a count"],
  ['store/chartDraw.ts', "const words = name.split(' ');", "wrap: a chart label's words laid in lines under a width, as they are drawn, not a count of any page"],
  // (Dec 24, PRESETS-B's Board that plays: her note and a Card's words laid in lines as they are drawn on the stage and in the video)
  ['components/animatic/paint.ts', 'for (const word of para.split(/\\s+/).filter(Boolean)) {', "wrap: words laid in lines under a width, as they are drawn, not a count of any page"],
  // (Dec 23, TRUST's Cite step 3: a cite with no author names the source by its title, cut to its first four words)
  ['store/citeForms.ts', "main(title).replace(/^(a|an|the)\\s+/i, '').split(/\\s+/)", "brief: a source's TITLE cut to four words for a cite with no name, not a count of any page"],
  ['store/fillSpace.ts', "f.label.split(' ')[0]", "figureLabel: the word before a figure's number ('Table 3', 'Figure 2'), not a count of any page"],
  ['store/firstNames.ts', ".split(' ').filter(Boolean)", "wordsOf: a Card's NAME split into the words to look for, not a count of any page"],
  ['store/submission.ts', "name.replace(/,/g, ' ').trim().split(/\\s+/)", "surname: an author's NAME split for a manuscript's running head, not words of a page"],
  ['store/submission.ts', 'title.trim().split(/\\s+/)', "headTitle: a TITLE cut to a word or two for a manuscript's running head, not a count of any page"],
  // (Dec 27, EXPORT: a title page's title typed all in capitals is offered as a title has its capitals; its words are taken one by one, none counted)
  ['store/importFile/titleName.ts', "const words = head.split(' ');", "titleAsName: a TITLE's words, to give each its capital; not a count of any page"],
  ['store/storyNames.ts', 'm[0].split(/\\s+/)', "the matched name's words, to check their capitals; not a count"],
  ['store/familyTree.ts', 'n.split(/\\s+/).map((w) => w.length)', "a box's width on her Family Tree, from the longest word of a Card's NAME; not a count of any page"],
  // (Dec 26, L126: a saved copy's stamp on this device, and the names a Characters page begins its lines with)
  ['store/persistence/core.ts', "before.split(' ')[0]", "a saved copy's stamp and size, as this device wrote them: the stamp is the first; no words of a page"],
  ['store/scriptWho.ts', 'words = head.split(/\\s+/)', "namesOnPage: a NAME at the head of a Characters line, to check its capitals; not a count of any page"],
  // (Fable, Dec 26: Nomad's three hundred constellations, each one line of figures; the words a constellation answers to are its own, not hers)
  ['nomad/sky/choose.ts', "for (const p of run.split(' ')) {", "readRow: a constellation's stars, four figures each, as the book keeps them; no words at all"],
  ['nomad/sky/choose.ts', "words: words.split(' ')", "readRow: the words a constellation answers to, out of the app's own book, not a count of any page"],
  // (PRESETS-B, Dec 27: Fable's trial join, 12:34 am)
  ['reorg/find/findPresets.ts', "x.name.toLowerCase().split(/\\s+/)", "toolWordsOf: a TOOL's name split into the words it goes by (\"script\" is New Script's), not a count of any page"],
  // (Dec 27, INK: The Cast, Together)
  ['studio/faces/castPicture.ts', 'name.split(/\\s+/)', "linesOf: a person's NAME broken over two lines under their feet, not a count of any page"],
  // (Dec 30, Fable: her profile's mark)
  ['profile/look.ts', "name.trim().split(/\\s+/)", "initials: her NAME's parts, for the two letters of her mark; not a count of any page"],
  // (Dec 30, MAPS: the new map's stage)
  ['studio/atlas/stage.ts', 'row.split(/\\s+/)', "wrap: a text box's words broken into lines on the map, not a count of any page"],
];
const SURFACES = ['components/FirstRunGate.tsx', 'components/HomeFlow.tsx', 'components/ScriptEditor.tsx', 'components/Sliver.tsx', 'pages/JournalEntry.tsx', 'pages/PageEditor.tsx', 'pages/QuickSprint.tsx'];

const walk = (dir) => fs.readdirSync(path.join(SRC, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.posix.join(dir, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [path.posix.join(dir, e.name)] : []));
const files = walk('.').map((f) => f.replace(/^\.\//, ''));
const sitesIn = (texts) => [...texts].flatMap(([f, t]) => t.split('\n').map((l, i) => ({ f, line: i + 1, text: l.trim() })).filter((s) => SPLIT.test(s.text) && !/^\s*(\/\/|\*)/.test(s.text)));
const audit = (sites, known) => ({
  unlisted: sites.filter((s) => !known.some(([f, sub]) => f === s.f && s.text.includes(sub))),
  stale: known.filter(([f, sub]) => !sites.some((s) => s.f === f && s.text.includes(sub))),
});

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const texts = new Map(files.map((f) => [f, read(f)]));
const wc = texts.get('store/wordCount.ts') ?? '';
ok('THE COUNTER: store/wordCount.ts exports wordCount and reads the text through withoutFontMarks', /export function wordCount\(text: string\): number/.test(wc) && /withoutFontMarks\(text \?\? ''\)/.test(wc));
const importers = SURFACES.filter((f) => texts.has(f) && /import \{[^}]*\bwordCount\b[^}]*\} from '(\.\.\/)+store\/wordCount'|import \{[^}]*\bwordCount\b[^}]*\} from '\.\.\/store\/wordCount'/.test(texts.get(f)));
ok(`THE COUNTER: the seven surfaces that kept private copies import it (${importers.length}/${SURFACES.filter((f) => texts.has(f)).length} present)`,
  importers.length === SURFACES.filter((f) => texts.has(f)).length && importers.length > 0, SURFACES.filter((f) => !importers.includes(f)).join(', '));
const sites = sitesIn(texts);
const { unlisted, stale } = audit(sites, KNOWN);
ok(`NO PRIVATE COPY: every word-splitting expression in src (${sites.length} across ${files.length} files) is on the list`, unlisted.length === 0, unlisted.map((s) => `${s.f}:${s.line} ${s.text.slice(0, 80)}`).join(' | '));
ok('NO PRIVATE COPY: every list entry still has its site (the list cannot rot)', stale.length === 0, stale.map(([f, sub]) => `${f}: ${sub}`).join(' | '));
ok('COVERAGE: the census read the source (files and sites found)', files.length > 100 && sites.length >= KNOWN.length, `${files.length} files, ${sites.length} sites`);
const planted = new Map(texts); planted.set('pages/PageEditor.tsx', texts.get('pages/PageEditor.tsx') + '\nconst words = draft.trim().split(/\\s+/).length;\n');
ok('LIVENESS: a private counter planted in PageEditor is caught as unlisted', audit(sitesIn(planted), KNOWN).unlisted.some((s) => s.f === 'pages/PageEditor.tsx'));
ok('LIVENESS: a list entry with no site is caught as stale', audit(sites, [...KNOWN, ['pages/PageEditor.tsx', 'never.split(/\\s+/)', 'planted']]).stale.length === 1);

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail && !c.pass ? `  [${c.detail}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nC13-10F WORDCOUNT: PASS (${checks.length} checks; 10f closed: one counter, ${KNOWN.length - 1} named non-counters)` : `\nC13-10F WORDCOUNT: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
