// MENUS BY TYPE OF PAGE, THE TABLE (Nick ruled Dec 22, 12:06 pm: "M1-M4: Defaulted M5-6: yes"; Fable's order of 12:15 pm and 12:17 pm: "the types' table, pure, no screen, red first"). Fable's review
// (fable-orders/menus-by-page-dec22/menus-by-page-type-dec22.md, sections 3, 5 and 6) is the spec; this file is the review as numbers. In: a Page's facts. Out: its type, its middle tab, the rows its Text tab hides, the questions
// its Feedback hides, and the shelf its Plan presets open at. src/reorg/pageTypes.ts, pure: no store, no DOM, nothing of hers is read or written. BROWSERLESS: needs no box turn.
//   P1  the 55 presets are sorted by id into the review's seven types: 54 live presets and Session Notes, none missing, none extra; the counts are the review's (As today 3, Poem 2, Script 4, Story 11, Paper 9, Work 17, Article 9)
//   P2  each type's menus, word for word from the review (middle tab, hidden rows, hidden questions, Plan shelf)
//   P3  a middle tab that is not built leaves today's where it is (Ink; a script has none today); each is read per tab, so Names for scripts can be built without Names for stories
//   P4  a Page with no type keeps today's menus whatever else is stored (a project's `kind`, a label-only screenplay, a Board); a real script Page is a script by its structure
//   P5  PROMISE 1: nothing she has used is ever hidden: a bullet, a heading, a quote, an indent, a strike, a superscript, a subscript, a footnote and ink already on the Page keep their tool, and only their own
//   P6  PROMISE 2: changing the type changes no word: the facts are never written to (frozen facts through all seven types)
//   P7  the words are the app's own: every question is a real lens, every shelf a real family of the doors, and each type's shelf is its door's family
//   MUT every law has a mutant that must LAND and turn its own check red
// Run: node scripts/harness/page-types-unit-dec22.mjs   (from apps/desktop)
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
    plugins: [{ name: 'mutate', setup(b) { b.onLoad({ filter: /reorg[\\/]pageTypes\.ts$/ }, (a) => ({ contents: mutate ? mutate(lf(fs.readFileSync(a.path, 'utf8'))) : lf(fs.readFileSync(a.path, 'utf8')), loader: 'ts' })); } }],
  });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
};
/** The table as it stands, or with its text rewritten (a mutant). A missing file or export is not a crash: every check reads red. */
const loadTable = async (mutate) => { try { return await bundle("export * from './reorg/pageTypes';", mutate); } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 140) }; } };
const loadWorld = async () => bundle("export { PRESETS, SESSION_NOTES_PRESET } from './reorg/docKinds'; export { FAMILIES, DOOR_FAMILY } from './reorg/doors/doorData'; export { LENS_PROMPTS } from './reorg/backMenu/feedbackLenses';");

const deepFreeze = (o) => { if (o && typeof o === 'object') { Object.values(o).forEach(deepFreeze); Object.freeze(o); } return o; };
const sorted = (a) => [...(a ?? [])].sort();
const EXPECT = {
  // type: [middle (everything built), hidden rows, hidden questions, Plan shelf]  (the review, section 5; the Plan shelf is the type's door family, section 5 "For every type")
  blank: ['ink', [], [], null],
  story: ['names', ['bullets', 'footnote', 'subscript', 'superscript'], ['citations'], 'fiction'],
  script: ['names', [], [], 'script'],
  poem: ['ink', ['bullets', 'footnote', 'heading', 'subscript', 'superscript'], ['citations', 'punctuation'], 'poetry'],
  paper: ['figures', ['bullets', 'strike'], [], 'academic'],
  work: ['figures', [], ['citations'], 'business'],
  article: ['figures', ['indent', 'subscript', 'superscript'], [], 'journalism'],
};
const COUNTS = { blank: 3, poem: 2, script: 4, story: 11, paper: 9, work: 17, article: 9 };
const ALL_BUILT = new Set(['ink', 'names-script', 'names-story', 'figures']);
const facts = (over = {}) => ({ pageType: 'page', menuType: null, text: '', hasInk: false, ...over });

async function checks(T, W) {
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  const has = (k) => typeof T[k] === 'function' || (T[k] && typeof T[k] === 'object');
  const menus = (f, built = ALL_BUILT) => (typeof T.menusFor === 'function' ? T.menusFor(f, built) : null);
  const row = (f, built) => { const m = menus(f, built); return m ? { type: m.type, middle: m.middle, rows: sorted(m.hiddenRows), qs: sorted(m.hiddenQuestions), shelf: m.planShelf } : null; };

  // P1
  const ids = [...W.PRESETS.map((p) => p.id), W.SESSION_NOTES_PRESET.id];
  const tbl = T.PRESET_TYPE ?? {};
  const missing = ids.filter((id) => !(id in tbl)), extra = Object.keys(tbl).filter((id) => !ids.includes(id));
  const counts = {}; for (const id of ids) counts[tbl[id]] = (counts[tbl[id]] ?? 0) + 1;
  ok('P1: all 55 presets (54 live and Session Notes) are sorted by id into the review\'s seven types, none missing and none extra', ids.length === 55 && missing.length === 0 && extra.length === 0, { error: T.error, missing, extra });
  ok('P1: the counts are the review\'s: As today (Blank) 3, Poem 2, Script 4, Story 11, Paper 9, Work 17, Article 9', J(counts) === J(Object.fromEntries(Object.keys(COUNTS).map((k) => [k, counts[k]]))) && Object.entries(COUNTS).every(([k, v]) => counts[k] === v), counts);
  ok('P1: the review\'s own named presets: Personal Essay, Lyric Essay and Collage Essay are Blank; Treatment, Series Bible and Podcast Episode are Story; Nonfiction Book is Paper; Nonfiction Book Proposal and How-To Guide are Work; Feature is Article',
    ['personal-essay', 'lyric-essay', 'collage-essay'].every((i) => tbl[i] === 'blank') && ['treatment', 'series-bible', 'podcast-episode', 'session-notes'].every((i) => tbl[i] === 'story') && tbl['nonfiction-book'] === 'paper' && tbl['nonfiction-book-proposal'] === 'work' && tbl['how-to-guide'] === 'work' && tbl.feature === 'article', tbl);

  // P2
  for (const [type, [middle, rows, qs, shelf]] of Object.entries(EXPECT)) {
    const f = type === 'script' ? facts({ pageType: 'script' }) : facts({ menuType: type === 'blank' ? 'blank' : type });
    const got = row(f);
    ok(`P2: ${type}: middle ${middle}, hides ${rows.join(', ') || 'nothing'}, questions hidden ${qs.join(', ') || 'none'}, Plan opens at ${shelf ?? 'today\'s shelf'}`, !!got && got.type === type && got.middle === middle && J(got.rows) === J(rows) && J(got.qs) === J(qs) && got.shelf === shelf, got);
  }

  // P3
  const inkOnly = new Set(['ink']);
  const today = ['story', 'poem', 'paper', 'work', 'article', 'blank'].map((t) => [t, row(facts({ menuType: t }), inkOnly)?.middle]);
  ok('P3: with only Ink built, every typed Page keeps Ink in the middle (nobody loses a tab and finds an empty space)', today.every(([, m]) => m === 'ink'), today);
  ok('P3: a real script has no middle tab today and keeps none until Names for scripts is built', row(facts({ pageType: 'script' }), inkOnly)?.middle === 'none' && row(facts({ pageType: 'script' }), new Set(['ink', 'names-script']))?.middle === 'names', row(facts({ pageType: 'script' }), inkOnly));
  const scriptOnly = new Set(['ink', 'names-script']);
  ok('P3: each tab is read on its own: Names built for scripts leaves a story on Ink (a story\'s Names needs the People and Places Cards), and Figures built leaves a story alone', row(facts({ menuType: 'story' }), scriptOnly)?.middle === 'ink' && row(facts({ menuType: 'story' }), new Set(['ink', 'names-script', 'figures']))?.middle === 'ink' && row(facts({ menuType: 'paper' }), new Set(['ink', 'names-script']))?.middle === 'ink' && row(facts({ menuType: 'paper' }), new Set(['ink', 'figures']))?.middle === 'figures');
  ok('P3: the hiding is the type\'s own and does not wait for a tab: with Ink alone built, a Story still hides its bullets', row(facts({ menuType: 'story' }), inkOnly)?.rows?.includes('bullets') === true);

  // P4
  const plain = { type: null, middle: 'ink', rows: [], qs: [], shelf: null };
  const untyped = [
    ['no type, a project kind of article stored beside it', facts({ kind: 'article', projectKind: 'article' })],
    ['no type, a label-only Screenplay Page Kind', facts({ pageSettings: { kind: 'screenplay' } })],
    ['no type, a book kind', facts({ kind: 'book' })],
    ['no type, a session-notes kind', facts({ kind: 'session-notes' })],
    ['no type at all (menuType absent)', { pageType: 'page', text: 'x' }],
  ];
  for (const [label, f] of untyped) ok(`P4: ${label}: today's menus`, J(row(f)) === J(plain), row(f));
  ok('P4: a real script Page (pageType script) is a script by its structure, with no type chosen', row({ pageType: 'script' })?.type === 'script' && row({ pageType: 'script', menuType: null })?.shelf === 'script');
  ok('P4: a Board keeps the whole Ink Studio, whatever type is stored with it', J(row(facts({ pageType: 'board', menuType: 'paper' }))) === J(plain), row(facts({ pageType: 'board', menuType: 'paper' })));
  ok('P4: a type that is not one of the seven is no type', J(row(facts({ menuType: 'screenplay' }))) === J(plain) && J(row(facts({ menuType: 'other' }))) === J(plain), row(facts({ menuType: 'screenplay' })));

  // P5
  const USED = [
    ['bullets', 'story', '- one\n- two'], ['bullets', 'story', '-+ hollow'], ['heading', 'poem', '## Title\nline'], ['superscript', 'story', 'E = mc^2^ here'], ['subscript', 'article', 'H~2~O'],
    ['footnote', 'poem', 'a line[^1]\n\n[^1]: the note'], ['strike', 'paper', 'it was ~~not~~ so'], ['indent', 'article', '>| indented\nplain'], ['indent', 'article', '\ttabbed'],
  ];
  for (const [r, t, text] of USED) {
    const got = row(facts({ menuType: t, text }));
    const also = sorted((EXPECT[t][1] ?? []).filter((x) => x !== r));
    ok(`P5: ${t}: ${r} already on the Page keeps its tool (${J(text.slice(0, 22))}), and the rest of the type's hiding stands`, !!got && !got.rows.includes(r) && J(got.rows) === J(also), got);
  }
  const lit = row(facts({ menuType: 'story', text: 'a typed \\^ and \\* and 2 * 3 and a [^ not a note' }));
  ok('P5: a typed formatting character (escaped, or standing alone) is not a use: nothing is kept for it', !!lit && J(lit.rows) === J(sorted(EXPECT.story[1])), lit);
  const inked = menus(facts({ menuType: 'paper', hasInk: true }));
  ok('P5: ink already on a Page keeps Ink in the middle, even where its type would swap it for Figures, and says so', !!inked && inked.middle === 'ink' && inked.keptInk === true && menus(facts({ menuType: 'paper' }))?.keptInk === false && menus(facts({ menuType: 'paper', hasInk: false }))?.middle === 'figures', inked);
  const kept = menus(facts({ menuType: 'story', text: '- a\n^x^' }));
  ok('P5: the Page says which tools it kept for her (the eye\'s own count: hidden rows and questions only; kept ones are listed apart)', !!kept && J(sorted(kept.keptRows)) === J(['bullets', 'superscript']) && kept.hiddenCount === sorted(kept.hiddenRows).length + sorted(kept.hiddenQuestions).length, kept);
  ok('P5: a script has nothing to hide, so nothing it uses is "kept"', J(menus(facts({ pageType: 'script', text: '- a\n^x^' }))?.keptRows) === J([]));

  // P6
  const frozen = deepFreeze(facts({ menuType: 'story', text: 'Her words.\n- one\n', hasInk: true }));
  let threw = null, texts = [];
  try { for (const t of ['blank', 'story', 'script', 'poem', 'paper', 'work', 'article']) { const g = deepFreeze(facts({ menuType: t, text: frozen.text })); menus(g); texts.push(g.text); } } catch (e) { threw = String(e.message); }
  ok('P6: changing the type changes no word: frozen facts go through all seven types untouched', threw === null && texts.length === 7 && texts.every((x) => x === frozen.text) && !!menus(frozen), threw ?? texts.length);

  // P7
  const lensIds = Object.keys(W.LENS_PROMPTS);
  const allQs = new Set(Object.values(EXPECT).flatMap((e) => e[2]));
  ok('P7: every hidden question is a real lens of the Feedback tab', [...allQs].every((q) => lensIds.includes(q)) && J(sorted([...allQs])) === J(['citations', 'punctuation']), [...allQs]);
  const shelves = Object.fromEntries(Object.entries(EXPECT).map(([k, e]) => [k, e[3]]));
  ok('P7: every Plan shelf is a real family of the doors, and Story, Script, Paper and Work open at their own door\'s family', Object.values(shelves).filter(Boolean).every((s) => W.FAMILIES.includes(s)) && shelves.story === W.DOOR_FAMILY.story && shelves.script === W.DOOR_FAMILY.script && shelves.paper === W.DOOR_FAMILY.paper && shelves.work === W.DOOR_FAMILY.work, shelves);
  return out;
}

const W = await loadWorld();
const T0 = await loadTable(null);
const real = await checks(T0, W);

const swap = (from, to) => (t) => { if (!t.includes(from)) throw new Error('mutant did not land: ' + from.slice(0, 50)); return t.replace(from, to); };
const MUTANTS = [
  ['Promise 1 is dropped: a used tool is hidden anyway', swap('hiddenRows: rule.rows.filter((r) => !used.has(r))', 'hiddenRows: [...rule.rows]'), /^P5/],
  ['ink on the Page no longer keeps Ink', swap('const keepInk = facts.hasInk === true;', 'const keepInk = false;'), /^P5/],
  ['a script is given a middle tab that is not built', swap("return built.has(target) ? target : todayMiddle(type);", "return target;"), /^P3/],
  ['an untyped Page reads the project\'s kind', swap('const type = typeOf(facts);', 'const type = typeOf(facts) ?? (facts.kind === "article" ? "article" : null);'), /^P4/],
  ['a Board is typed by what is stored with it', swap("if (facts.pageType === 'board') return null;", ''), /^P4/],
  ['a preset is left out of the table', swap("'podcast-episode': 'story',", ''), /^P1/],
  ['Story hides the Citations questions no more', swap("story: { target: 'names', rows: ['bullets', 'footnote', 'subscript', 'superscript'], questions: ['citations']", "story: { target: 'names', rows: ['bullets', 'footnote', 'subscript', 'superscript'], questions: []"), /^P2/],
  ['a Page\'s facts are written to', swap('const used = usedRows(facts.text ?? \'\');', "const used = usedRows(facts.text ?? ''); (facts as { text?: string }).text = facts.text;"), /^P6/],
];

let failed = 0, total = 0;
for (const [name, pass, detail] of real) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 600)}]`}`); }
for (const [what, mutate, expect] of MUTANTS) {
  total += 1;
  let red = false, landed = true;
  try { const Tm = await loadTable(mutate); if (Tm.error) landed = false; else red = (await checks(Tm, W)).some(([name, pass]) => !pass && expect.test(name)); } catch { landed = false; }
  if (!(red && landed)) failed += 1;
  console.log(`${red && landed ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}`);
}
console.log(`\nPAGE-TYPES-UNIT-DEC22 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
