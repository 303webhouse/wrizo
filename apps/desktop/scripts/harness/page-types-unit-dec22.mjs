// MENUS BY TYPE OF PAGE, THE TABLE (Nick ruled Dec 22, 12:06 pm: "M1-M4: Defaulted M5-6: yes"; Fable's order of 12:15 pm and 12:17 pm: "the types' table, pure, no screen, red first"). Fable's review
// (fable-orders/menus-by-page-dec22/menus-by-page-type-dec22.md, sections 3, 5 and 6) is the spec; this file is the review as numbers. In: a Page's facts. Out: its type, its middle tab, the rows its Text tab hides, the questions
// its Feedback hides, and the shelf its Plan presets open at. src/reorg/pageTypes.ts, pure: no store, no DOM, nothing of hers is read or written. BROWSERLESS: needs no box turn.
//   P1  the 55 presets are sorted by id into the review's seven types: 54 live presets and Session Notes, none missing, none extra; the counts are the review's (As today 3, Poem 2, Script 4, Story 11, Paper 9, Work 17, Article 9)
//   P2  each type's menus, word for word from the review and Fable's 12:45 pm (middle tab, hidden tools, hidden questions, Plan shelf, and each eye's number: Text counts the buttons that come back, Feedback the questions)
//   P3  a middle tab that is not built leaves today's where it is (Ink; a script has none today); each is read per tab, so Names for scripts can be built without Names for stories
//   P4  a Page with no type keeps today's menus whatever else is stored (a project's `kind`, a label-only screenplay, a Board); a real script Page is a script by its structure
//   P5  PROMISE 1: nothing she has used is ever hidden: a bullet, a heading, a quote, an indent, a strike, a superscript, a subscript, a footnote and ink already on the Page keep their tool, and only their own
//   P6  PROMISE 2: changing the type changes no word: the facts are never written to (frozen facts through all seven types)
//   P7  the words are the app's own: every question is a real lens, every shelf a real family of the doors, and each type's shelf is its door's family
//   P8  NONE IS MISSING (Fable, 12:45 pm, 4): today's whole list of Text tools, on each type, is out front, in More, or behind the eye: exactly one, and every action the formatter knows is a tool
//   P10 THE SWAPPED MIDDLE TAB (S1: Nick said yes, Dec 22, 3:53 pm; Fable's 3:56 pm): a Page remembers the middle tab she picked at the head of Sections, kept beside the type and absent when it is the type's own. The table reads it, and nothing else moves with it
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
const loadWorld = async () => ({ ...(await bundle("export { PRESETS, SESSION_NOTES_PRESET } from './reorg/docKinds'; export { FAMILIES, DOOR_FAMILY } from './reorg/doors/doorData'; export { LENS_PROMPTS } from './reorg/backMenu/feedbackLenses';")), formatActionSrc: lf(fs.readFileSync(path.join(SRC, 'store', 'draftFormat.ts'), 'utf8')) });

const deepFreeze = (o) => { if (o && typeof o === 'object') { Object.values(o).forEach(deepFreeze); Object.freeze(o); } return o; };
const sorted = (a) => [...(a ?? [])].sort();
const EXPECT = {
  // type: [middle (everything built), hidden tools, hidden questions, Plan shelf, Text eye]  (the review's section 5; Fable's 12:45 pm: the number is how many BUTTONS come back, so Footnote brings Endnote and Indent brings Outdent; Paper's strikethrough is in More on every type)
  blank: ['ink', [], [], null, 0],
  story: ['names', ['bullets', 'endnote', 'footnote', 'numbers', 'subscript', 'superscript'], ['citations'], 'fiction', 6],
  script: ['names', [], [], 'script', 0],
  poem: ['ink', ['bullets', 'endnote', 'footnote', 'heading', 'numbers', 'subscript', 'superscript'], ['citations', 'punctuation'], 'poetry', 7],
  paper: ['figures', ['strike'], [], 'academic', 1],   // round 2 (Nick: bullets stay on a Paper): a Paper hides strikethrough and keeps its bullets
  work: ['figures', [], ['citations'], 'business', 0],
  article: ['figures', ['indent', 'outdent', 'subscript', 'superscript'], [], 'journalism', 4],
};
// SUPERSEDED (PRESETS-B, Dec 26: the everyday ten; Fable, Dec 26, slice B). As it stood:
//> const COUNTS = { blank: 3, poem: 2, script: 4, story: 11, paper: 9, work: 17, article: 9 };
const COUNTS = { blank: 9, poem: 3, script: 4, story: 12, paper: 9, work: 18, article: 10 };
const ALL_BUILT = new Set(['ink', 'names-script', 'names-story', 'figures']);
const facts = (over = {}) => ({ pageType: 'page', menuType: null, texts: [''], hasInk: false, ...over });
const SEVEN = ['blank', 'story', 'script', 'poem', 'paper', 'work', 'article'];

async function checks(T, W) {
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  const menus = (f, built = ALL_BUILT) => (typeof T.menusFor === 'function' ? T.menusFor(f, built) : null);
  const row = (f, built) => { const m = menus(f, built); return m ? { type: m.type, middle: m.middle, tools: sorted(m.hiddenTools), qs: sorted(m.hiddenQuestions), shelf: m.planShelf, eye: m.eye } : null; };
  const typed = (t, over = {}) => (t === 'script' ? facts({ pageType: 'script', ...over }) : facts({ menuType: t, ...over }));

  // P1
  const ids = [...W.PRESETS.map((p) => p.id), W.SESSION_NOTES_PRESET.id];
  const tbl = T.PRESET_TYPE ?? {};
  const missing = ids.filter((id) => !(id in tbl)), extra = Object.keys(tbl).filter((id) => !ids.includes(id));
  const counts = {}; for (const id of ids) counts[tbl[id]] = (counts[tbl[id]] ?? 0) + 1;
  // PARKED (Fable, Dec 24, the L119 join: SCRIPT's three plays are scripts, so 58 presets and seven of them Script). As they stood:
  //>ok('P1: all 55 presets (54 live and Session Notes) are sorted by id into the review\'s seven types, none missing and none extra', ids.length === 55 && missing.length === 0 && extra.length === 0, { error: T.error, missing, extra });
  //>ok('P1: the counts are the review\'s: As today (Blank) 3, Poem 2, Script 4, Story 11, Paper 9, Work 17, Article 9', Object.keys(counts).length === 7 && Object.entries(COUNTS).every(([k, v]) => counts[k] === v), counts);
  // SUPERSEDED (PRESETS-B, Dec 26: the everyday ten; Fable, Dec 26, slice B). As it stood:
  //> ok('P1: all 58 presets (57 live and Session Notes) are sorted by id into the review\'s seven types, none missing and none extra', ids.length === 58 && missing.length === 0 && extra.length === 0, { error: T.error, missing, extra });
  ok('P1: all 68 presets (67 live and Session Notes) are sorted by id into the review\'s seven types, none missing and none extra', ids.length === 68 && missing.length === 0 && extra.length === 0, { error: T.error, missing, extra });
  // SUPERSEDED (PRESETS-B, Dec 26: the everyday ten; Fable, Dec 26, slice B). As it stood:
  //> ok('P1: the counts are the review\'s: As today (Blank) 3, Poem 2, Script 7, Story 11, Paper 9, Work 17, Article 9', Object.keys(counts).length === 7 && Object.entries({ ...COUNTS, script: 7 }).every(([k, v]) => counts[k] === v), counts);
  ok('P1: the counts are the review\'s: As today (Blank) 9, Poem 3, Script 7, Story 12, Paper 9, Work 18, Article 10', Object.keys(counts).length === 7 && Object.entries({ ...COUNTS, script: 7 }).every(([k, v]) => counts[k] === v), counts);
  ok('P1: the review\'s own named presets: Personal Essay, Lyric Essay and Collage Essay are Blank; Treatment, Series Bible and Podcast Episode are Story; Nonfiction Book is Paper; Nonfiction Book Proposal and How-To Guide are Work; Feature is Article',
    ['personal-essay', 'lyric-essay', 'collage-essay'].every((i) => tbl[i] === 'blank') && ['treatment', 'series-bible', 'podcast-episode', 'session-notes'].every((i) => tbl[i] === 'story') && tbl['nonfiction-book'] === 'paper' && tbl['nonfiction-book-proposal'] === 'work' && tbl['how-to-guide'] === 'work' && tbl.feature === 'article', tbl);

  // P2
  for (const [type, [middle, tools, qs, shelf, eye]] of Object.entries(EXPECT)) {
    const got = row(typed(type));
    ok(`P2: ${type}: middle ${middle}, hides ${tools.join(', ') || 'nothing'}, questions hidden ${qs.join(', ') || 'none'}, Plan opens at ${shelf ?? 'today\'s shelf'}; the Text eye says ${eye}${eye === 0 ? ' (no eye)' : ''}, the Feedback eye ${qs.length}`,
      !!got && got.type === type && got.middle === middle && J(got.tools) === J(tools) && J(got.qs) === J(qs) && got.shelf === shelf && !!got.eye && got.eye.text === eye && got.eye.feedback === qs.length, got);
  }
  const mixed = menus(typed('poem'));
  ok('P2: each eye counts and opens its own tab: the two Poem questions never count on the Text tab, and the seven Text buttons never count in Feedback', !!mixed && mixed.eye?.text === 7 && mixed.eye?.feedback === 2 && (mixed.hiddenTools ?? []).every((x) => !['citations', 'punctuation'].includes(x)), mixed);

  // P3
  const inkOnly = new Set(['ink']);
  const today = ['story', 'poem', 'paper', 'work', 'article', 'blank'].map((t) => [t, row(facts({ menuType: t }), inkOnly)?.middle]);
  ok('P3: with only Ink built, every typed Page keeps Ink in the middle (nobody loses a tab and finds an empty space)', today.every(([, m]) => m === 'ink'), today);
  ok('P3: a real script has no middle tab today and keeps none until Names for scripts is built', row(facts({ pageType: 'script' }), inkOnly)?.middle === 'none' && row(facts({ pageType: 'script' }), new Set(['ink', 'names-script']))?.middle === 'names', row(facts({ pageType: 'script' }), inkOnly));
  const scriptOnly = new Set(['ink', 'names-script']);
  ok('P3: each tab is read on its own: Names built for scripts leaves a story on Ink (a story\'s Names needs the People and Places Cards), and Figures built leaves a story alone', row(facts({ menuType: 'story' }), scriptOnly)?.middle === 'ink' && row(facts({ menuType: 'story' }), new Set(['ink', 'names-script', 'figures']))?.middle === 'ink' && row(facts({ menuType: 'paper' }), new Set(['ink', 'names-script']))?.middle === 'ink' && row(facts({ menuType: 'paper' }), new Set(['ink', 'figures']))?.middle === 'figures');
  ok('P3: the hiding is the type\'s own and does not wait for a tab: with Ink alone built, a Story still hides its bullets', row(facts({ menuType: 'story' }), inkOnly)?.tools?.includes('bullets') === true);

  // P4
  const plain = { type: null, middle: 'ink', tools: [], qs: [], shelf: null, eye: { text: 0, feedback: 0 } };
  const untyped = [
    ['no type, a project kind of article stored beside it', facts({ kind: 'article', projectKind: 'article' })],
    ['no type, a label-only Screenplay Page Kind', facts({ pageSettings: { kind: 'screenplay' } })],
    ['no type, a book kind', facts({ kind: 'book' })],
    ['no type, a session-notes kind', facts({ kind: 'session-notes' })],
    ['no type at all (menuType absent)', { pageType: 'page', texts: ['x'] }],
  ];
  for (const [label, f] of untyped) ok(`P4: ${label}: today's menus`, J(row(f)) === J(plain), row(f));
  ok('P4: a real script Page (pageType script) is a script by its structure, with no type chosen', row({ pageType: 'script' })?.type === 'script' && row({ pageType: 'script', menuType: null })?.shelf === 'script');
  ok('P4: a Board keeps the whole Ink Studio, whatever type is stored with it', J(row(facts({ pageType: 'board', menuType: 'paper' }))) === J(plain), row(facts({ pageType: 'board', menuType: 'paper' })));
  ok('P4: a type that is not one of the seven is no type', J(row(facts({ menuType: 'screenplay' }))) === J(plain) && J(row(facts({ menuType: 'other' }))) === J(plain), row(facts({ menuType: 'screenplay' })));
  ok('P4: an untyped Page is not sorted into front and More either: it keeps today\'s menus as they are (no tool list at all)', menus(facts({ kind: 'article' }))?.tools === null, menus(facts({ kind: 'article' }))?.tools);

  // P5
  const USED = [
    ['bullets', 'story', '- one\n- two', ['bullets']], ['bullets', 'story', '-+ hollow', ['bullets']], ['heading', 'poem', '## Title\nline', ['heading']], ['superscript', 'story', 'E = mc^2^ here', ['superscript']], ['subscript', 'article', 'H~2~O', ['subscript']],
    ['numbers', 'story', '#. one\n#. two', ['numbers']], ['footnote', 'poem', 'a line[^1]\n\n[^1]: the note', ['footnote', 'endnote']], ['indent', 'article', '>| indented\nplain', ['indent', 'outdent']], ['indent', 'article', '\ttabbed', ['indent', 'outdent']],
  ];
  for (const [r, t, text, back] of USED) {
    const got = row(facts({ menuType: t, texts: [text] }));
    const also = sorted(EXPECT[t][1].filter((x) => !back.includes(x)));
    ok(`P5: ${t}: ${r} already on the Page keeps its tool (${J(text.slice(0, 22))}), and the rest of the type's hiding stands (${back.join(' and ')} come${back.length > 1 ? '' : 's'} back)`, !!got && back.every((b) => !got.tools.includes(b)) && J(got.tools) === J(also) && got.eye?.text === also.length, got);
  }
  ok('P5: "used" means anywhere in the Page, every Section of it: a bullet in the third Section keeps the tool in the first', J(row(facts({ menuType: 'story', texts: ['plain', 'plain', 'a\n- b'] }))?.tools) === J(sorted(EXPECT.story[1].filter((x) => x !== 'bullets'))));
  ok('P5: and Sections with no bullet anywhere hide it as the type says', J(row(facts({ menuType: 'story', texts: ['plain', 'also plain'] }))?.tools) === J(sorted(EXPECT.story[1])));
  const lit = row(facts({ menuType: 'story', texts: ['a typed \\^ and \\* and 2 * 3 and a [^ not a note'] }));
  ok('P5: a typed formatting character (escaped, or standing alone) is not a use: nothing is kept for it', !!lit && J(lit.tools) === J(sorted(EXPECT.story[1])), lit);
  const inked = menus(facts({ menuType: 'paper', hasInk: true }));
  ok('P5: ink already on a Page keeps Ink in the middle, even where its type would swap it for Figures, and says so', !!inked && inked.middle === 'ink' && inked.keptInk === true && menus(facts({ menuType: 'paper' }))?.keptInk === false && menus(facts({ menuType: 'paper', hasInk: false }))?.middle === 'figures', inked);
  const kept = menus(facts({ menuType: 'story', texts: ['- a\n^x^'] }));
  ok('P5: the Page says which tools it kept for her, apart from the eye\'s count (kept ones are not hidden, so they are not counted)', !!kept && J(sorted(kept.keptTools)) === J(['bullets', 'superscript']) && kept.eye?.text === sorted(kept.hiddenTools).length, kept);
  ok('P5: a script has nothing to hide, so nothing it uses is "kept"', J(menus(facts({ pageType: 'script', texts: ['- a\n^x^'] }))?.keptTools) === J([]));

  // P6
  const frozen = deepFreeze(facts({ menuType: 'story', texts: ['Her words.\n- one\n', 'More.'], hasInk: true }));
  let threw = null; const seen = [];
  try { for (const t of SEVEN) { const g = deepFreeze(facts({ menuType: t, texts: [...frozen.texts] })); menus(g); seen.push(J(g.texts)); } } catch (e) { threw = String(e.message); }
  ok('P6: changing the type changes no word: frozen facts go through all seven types untouched', threw === null && seen.length === 7 && seen.every((x) => x === J(frozen.texts)) && !!menus(frozen), threw ?? seen.length);

  // P7
  const lensIds = Object.keys(W.LENS_PROMPTS);
  const allQs = new Set(Object.values(EXPECT).flatMap((e) => e[2]));
  ok('P7: every hidden question is a real lens of the Feedback tab', [...allQs].every((q) => lensIds.includes(q)) && J(sorted([...allQs])) === J(['citations', 'punctuation']), [...allQs]);
  const shelves = Object.fromEntries(Object.entries(EXPECT).map(([k, e]) => [k, e[3]]));
  ok('P7: every Plan shelf is a real family of the doors, and Story, Script, Paper and Work open at their own door\'s family', Object.values(shelves).filter(Boolean).every((s) => W.FAMILIES.includes(s)) && shelves.story === W.DOOR_FAMILY.story && shelves.script === W.DOOR_FAMILY.script && shelves.paper === W.DOOR_FAMILY.paper && shelves.work === W.DOOR_FAMILY.work, shelves);

  // P8 (round 2: out front, in More and hidden are each type's own; every tool of the type is in exactly one)
  const TOOLS = T.TOOLS ?? [];
  const actions = [...(/export type FormatAction =([\s\S]*?);/.exec(W.formatActionSrc)?.[1] ?? '').matchAll(/'([a-z0-9-]+)'/g)].map((m) => m[1]);
  const unmapped = actions.filter((a) => !(T.TOOL_OF_ACTION ?? {})[a]);
  ok('P8: every action the formatter knows is a tool of the table (none missing): bold to align, footnote and endnote, the heading steps and spacing, and the symbols besides', actions.length >= 25 && unmapped.length === 0 && TOOLS.includes('symbols') && actions.every((a) => TOOLS.includes((T.TOOL_OF_ACTION ?? {})[a])), { actions: actions.length, unmapped });
  ok('P8: today\'s whole list, with Numbers and Font added, is nineteen tools', TOOLS.length === 19 && TOOLS.includes('numbers') && TOOLS.includes('font') && new Set(TOOLS).size === 19, TOOLS);
  const partitions = [];
  for (const t of SEVEN.filter((x) => x !== 'script')) {
    for (const variant of [{}, { texts: ['- a\n^x^\n~y~\n>| z\n## h\nn[^1]\n\n[^1]: q\n#. n\n~~s~~'] }]) {
      const m = menus(typed(t, variant));
      const all = [...(m?.front ?? []), ...(m?.more ?? []), ...(m?.hiddenTools ?? [])];
      const exactlyOnce = TOOLS.length > 0 && TOOLS.every((x) => all.filter((y) => y === x).length === 1) && all.every((x) => TOOLS.includes(x) || ['lineSpacing', 'styleGuide'].includes(x)) && new Set(all).size === all.length;
      partitions.push([t, Object.keys(variant).length ? 'used' : 'plain', exactlyOnce]);
    }
  }
  ok('P8: on each ordinary type, whether or not she has used the hidden tools, every tool is out front, in More, or behind the eye: exactly once (a Poem adds line spacing, a Paper and an Article the style guide)', partitions.length === 12 && partitions.every((p) => p[2]), partitions.filter((p) => !p[2]));
  const sm = menus(typed('script'));
  ok('P8: a script\'s tab is the eight Elements then Tags: no More, nothing hidden, no eye', !!sm && J(sm.front) === J(['elements', 'tags']) && sm.more.length === 0 && sm.hiddenTools.length === 0 && sm.eye?.text === 0, sm);
  ok('P8: Footnote brings Endnote, Indent brings Outdent: two buttons each (Poem\'s footnote and Article\'s indent), and Heading brings only itself', J(sorted(row(typed('poem'))?.tools.filter((x) => ['footnote', 'endnote'].includes(x)))) === J(['endnote', 'footnote']) && J(sorted(row(typed('article'))?.tools.filter((x) => ['indent', 'outdent'].includes(x)))) === J(['indent', 'outdent']) && J(row(typed('poem'))?.tools.filter((x) => x === 'heading' || x === 'headingSteps')) === J(['heading']));
  // P9: strikethrough (Nick: bullets stay on a Paper; the Wrizors hide strikethrough there)
  const pp = menus(typed('paper')), pu = menus(typed('paper', { texts: ['a ~~gone~~ word'] }));
  const once = (m) => !!m && TOOLS.every((x) => [...m.front, ...m.more, ...m.hiddenTools].filter((y) => y === x).length === 1);
  ok('P9: a Paper hides strikethrough (one button behind the eye, out of More) and keeps its bullets', !!pp && J(pp.hiddenTools) === J(['strike']) && !pp.more.includes('strike') && pp.front.includes('bullets') && pp.eye?.text === 1 && once(pp), pp);
  ok('P9: and a strike already on the Page keeps it, out front in a group of its own, the eye at none', !!pu && pu.hiddenTools.length === 0 && pu.keptTools.includes('strike') && pu.front.includes('strike') && J(pu.frontGroups.at(-1)) === J(['strike']) && pu.eye?.text === 0 && once(pu), pu);
  ok('P9: strikethrough is out front on Work and Article (with B I U) and in More on Story, Poem and Blank', ['work', 'article'].every((t) => menus(typed(t))?.front.includes('strike')) && ['story', 'poem', 'blank'].every((t) => menus(typed(t))?.more.includes('strike')), SEVEN.map((t) => [t, menus(typed(t))?.front.includes('strike')]));

  // P11 (round 2, sections 2 and 3): the order of each type's tools, the six words, and Numbers as a tool of its own
  const FRONT = {
    story: ['font', 'heading', 'bold', 'italic', 'underline', 'quote', 'align', 'indent', 'outdent'],
    poem: ['align', 'indent', 'outdent', 'lineSpacing', 'font', 'bold', 'italic', 'underline'],
    paper: ['styleGuide', 'footnote', 'endnote', 'bold', 'italic', 'underline', 'quote', 'superscript', 'subscript', 'heading', 'bullets', 'numbers', 'indent', 'outdent', 'align', 'font'],
    work: ['bullets', 'numbers', 'indent', 'outdent', 'heading', 'bold', 'italic', 'underline', 'strike', 'quote', 'align', 'superscript', 'subscript', 'footnote', 'font'],
    article: ['styleGuide', 'heading', 'quote', 'bold', 'italic', 'underline', 'strike', 'bullets', 'numbers', 'align', 'font'],
  };
  const MORE = {
    story: ['strike', 'spacing', 'headingSteps', 'symbols'], poem: ['strike', 'quote', 'spacing', 'headingSteps', 'symbols'], paper: ['spacing', 'headingSteps', 'symbols'],
    work: ['endnote', 'spacing', 'headingSteps', 'symbols'], article: ['footnote', 'endnote', 'spacing', 'headingSteps', 'symbols'],
  };
  for (const t of Object.keys(FRONT)) {
    const m = menus(typed(t));
    ok(`P11: ${t}: out front, in this order, and in More, as the builders' copy has them`, !!m && J(m.front) === J(FRONT[t]) && J(sorted(m.more)) === J(sorted(MORE[t])) && J(m.more) === J(MORE[t]), m && { front: m.front, more: m.more });
  }
  ok('P11: Work and Article draw the heading tool as H1 H2 H3 buttons and every other type as the Paragraph box (one tool, a look of the type\'s own)', ['work', 'article'].every((t) => menus(typed(t))?.headingLook === 'buttons') && ['story', 'poem', 'paper', 'blank'].every((t) => menus(typed(t))?.headingLook === 'box'), SEVEN.map((t) => [t, menus(typed(t))?.headingLook]));
  ok('P11: a row of buttons breaks between groups, never inside one: B I U is one group (with S on Work and Article), indent and outdent one, and the groups are the front, in order', ['story', 'poem', 'paper', 'work', 'article'].every((t) => { const m = menus(typed(t)); return !!m && J(m.frontGroups.flat()) === J(m.front) && m.frontGroups.some((g) => g.includes('bold') && g.includes('italic') && g.includes('underline')) && (!m.front.includes('indent') || m.frontGroups.some((g) => g.includes('indent') && g.includes('outdent'))); }), menus(typed('work'))?.frontGroups);
  const hasB = menus(typed('story', { texts: ['- a'] })), hasN = menus(typed('story', { texts: ['#. a'] }));
  ok('P11: Numbers is a tool of its own beside Bullets, in two rows: having used one never brings back the other', !!hasB && !!hasN && hasB.hiddenTools.includes('numbers') && !hasB.hiddenTools.includes('bullets') && hasN.hiddenTools.includes('bullets') && !hasN.hiddenTools.includes('numbers') && hasN.keptTools.includes('numbers') && !hasN.keptTools.includes('bullets'), { b: hasB?.hiddenTools, n: hasN?.hiddenTools });
  ok('P11: Numbers is out front beside Bullets on Paper, Work and Article, and hidden with them on Story and Poem', ['paper', 'work', 'article'].every((t) => { const f = menus(typed(t))?.front ?? []; return f.indexOf('numbers') === f.indexOf('bullets') + 1; }) && ['story', 'poem'].every((t) => menus(typed(t))?.hiddenTools.includes('numbers') && menus(typed(t))?.hiddenTools.includes('bullets')));
  const WORDS = {
    blank: ['Text', 'Ink', 'Sections', 'Plan', 'Notes', 'Feedback'], poem: ['Text', 'Ink', 'Sections', 'Plan', 'Notes', 'Feedback'],
    story: ['Text', 'Names', 'Sections', 'Plan', 'Notes', 'Feedback'], script: ['Elements', 'Names', 'Scenes', 'Structure', 'Story Bible', 'Feedback'],
    paper: ['Style', 'Figures', 'Sections', 'Plan', 'Sources', 'Feedback'], work: ['Text', 'Figures', 'Sections', 'Plan', 'Notes', 'Feedback'], article: ['Style', 'Figures', 'Sections', 'Plan', 'Notes', 'Feedback'],
  };
  const wordsOf = (m) => (m?.words ? [m.words.text, m.words.middle, m.words.parts, m.words.plan, m.words.gathered, m.words.feedback] : null);
  ok('P11: the six places\' words, type by type (round 2, section 2): Elements, Style, Scenes, Structure, Story Bible and Sources are the type\'s own; Feedback is every type\'s', SEVEN.every((t) => J(wordsOf(menus(typed(t)))) === J(WORDS[t])), SEVEN.map((t) => [t, wordsOf(menus(typed(t)))]));
  ok('P11: an untyped Page keeps today\'s menus: no words, no layout, and the words are ruled (Nick, Dec 22, 8:25 pm: T2 to T6 default, the script\'s Back tabs; Fable\'s 8:26 pm: turn them on)', menus(facts())?.words === null && menus(facts())?.frontGroups === null && T.TAB_WORDS_RULED === true, T.TAB_WORDS_RULED);
  // P12 (Fable, Dec 22, 8:26 pm): THE WORDS ARE ON, ONE FUNCTION. A tab reads its word through tabWordFor; a word is shown only where its inside is built; a Page with no type changes nothing.
  const place = ['text', 'middle', 'parts', 'plan', 'gathered', 'feedback'];
  const shown = (type, built) => place.map((pl) => (typeof T.tabWordFor === 'function' ? T.tabWordFor(type, pl, built) : 'no function'));
  const ALL = new Set(['Elements', 'Names', 'Scenes', 'Structure', 'Story Bible', 'Style', 'Figures', 'Sources']);
  // SUPERSEDED (Fable, Dec 22, 11:02 pm: "Style goes on with this tip" - the typed tab is built). As it stood: ok('P12: today only the words whose inside is built are shown: a script says Scenes and Structure and nothing else; every other tab keeps what it holds under its own word (a paper\'s middle tab says Ink until Figures stands, a story\'s until Names does)', J(shown('script')) === J([null, null, 'Scenes', 'Structure', null, null]) && ['story', 'paper', 'work', 'article', 'blank', 'poem'].every((t) => shown(t).every((w) => w === null)), SEVEN.map((t) => [t, shown(t)]));
  // SUCCESSOR (PRESETS-B, Dec 23: Story Bible is built, so a script's second Back tab says it). The former line, verbatim:
  //>ok('P12: today only the words whose inside is built are shown: a script says Elements, Scenes and Structure, a Paper and an Article say Style on their first tab, and nothing else changes (a paper\'s middle tab says Ink until Figures stands, a story\'s until Names does)', J(shown('script')) === J(['Elements', null, 'Scenes', 'Structure', null, null]) && ['paper', 'article'].every((t) => J(shown(t)) === J(['Style', null, null, null, null, null])) && ['story', 'work', 'blank', 'poem'].every((t) => shown(t).every((w) => w === null)), SEVEN.map((t) => [t, shown(t)]));
  // SUCCESSOR (PRESETS-B, Dec 23: Names stands for a story as for a script, so both middle tabs say it). The former line, verbatim:
  //>ok('P12: today only the words whose inside is built are shown: a script says Elements, Scenes, Structure and Story Bible, a Paper and an Article say Style on their first tab, and nothing else changes (a paper\'s middle tab says Ink until Figures stands, a story\'s until Names does)', J(shown('script')) === J(['Elements', null, 'Scenes', 'Structure', 'Story Bible', null]) && ['paper', 'article'].every((t) => J(shown(t)) === J(['Style', null, null, null, null, null])) && ['story', 'work', 'blank', 'poem'].every((t) => shown(t).every((w) => w === null)), SEVEN.map((t) => [t, shown(t)]));
  // SUCCESSOR (TRUST; Fable, Dec 23, 4:57 pm: "On a Paper the tab says Sources"). The former line, verbatim:
  //>ok('P12: today only the words whose inside is built are shown: a script says Elements, Names, Scenes, Structure and Story Bible, a story says Names, a Paper and an Article say Style on their first tab, and nothing else changes (a paper\'s middle tab says Ink until Figures stands)', J(shown('script')) === J(['Elements', 'Names', 'Scenes', 'Structure', 'Story Bible', null]) && J(shown('story')) === J([null, 'Names', null, null, null, null]) && ['paper', 'article'].every((t) => J(shown(t)) === J(['Style', null, null, null, null, null])) && ['work', 'blank', 'poem'].every((t) => shown(t).every((w) => w === null)), SEVEN.map((t) => [t, shown(t)]));
  // SUCCESSOR (INK, Dec 23, Figures tip 1b: a Paper's, a Work's and an Article's middle tab says Figures; joined with Sources above, Fable). The former line, verbatim:
  //>ok('P12: today only the words whose inside is built are shown: a script says Elements, Names, Scenes, Structure and Story Bible, a story says Names, a Paper and an Article say Style on their first tab, a Paper says Sources where its sources are gathered, and nothing else changes (a paper\'s middle tab says Ink until Figures stands)', J(shown('script')) === J(['Elements', 'Names', 'Scenes', 'Structure', 'Story Bible', null]) && J(shown('story')) === J([null, 'Names', null, null, null, null]) && J(shown('paper')) === J(['Style', null, null, null, 'Sources', null]) && J(shown('article')) === J(['Style', null, null, null, null, null]) && ['work', 'blank', 'poem'].every((t) => shown(t).every((w) => w === null)), SEVEN.map((t) => [t, shown(t)]));
  ok('P12: today only the words whose inside is built are shown: a script says Elements, Names, Scenes, Structure and Story Bible, a story says Names, a Paper and an Article say Style and Figures, a Paper says Sources where its sources are gathered, a Work says Figures, and nothing else changes', J(shown('script')) === J(['Elements', 'Names', 'Scenes', 'Structure', 'Story Bible', null]) && J(shown('story')) === J([null, 'Names', null, null, null, null]) && J(shown('paper')) === J(['Style', 'Figures', null, null, 'Sources', null]) && J(shown('article')) === J(['Style', 'Figures', null, null, null, null]) && J(shown('work')) === J([null, 'Figures', null, null, null, null]) && ['blank', 'poem'].every((t) => shown(t).every((w) => w === null)), SEVEN.map((t) => [t, shown(t)]));
  // Dec 23 (Fable): with Sources and Figures every word's inside is built, so the rule itself is asked with a word taken out: that tab keeps what it holds
  ok('P12: a word whose inside is not built is not shown: its tab keeps what it holds', J(shown('paper', new Set(['Style']))) === J(['Style', null, null, null, null, null]) && shown('article', new Set()).every((w) => w === null), [shown('paper', new Set(['Style'])), shown('article', new Set())]);
  ok('P12: with every inside built the words are the table\'s own, by type (the lanes flip their word in their own tip)', J(shown('script', ALL)) === J(['Elements', 'Names', 'Scenes', 'Structure', 'Story Bible', null]) && J(shown('paper', ALL)) === J(['Style', 'Figures', null, null, 'Sources', null]) && J(shown('article', ALL)) === J(['Style', 'Figures', null, null, null, null]) && J(shown('story', ALL)) === J([null, 'Names', null, null, null, null]) && J(shown('work', ALL)) === J([null, 'Figures', null, null, null, null]) && J(shown('blank', ALL)) === J(shown('poem', ALL)) && shown('poem', ALL).every((w) => w === null), SEVEN.map((t) => [t, shown(t, ALL)]));
  ok('P12: a Page with no type, or one the table does not know, changes nothing (null for every place), and no word it returns is the standard one', [null, undefined, '', 'novel', 'Script'].every((t) => shown(t, ALL).every((w) => w === null)) && SEVEN.every((t) => place.every((pl, k) => shown(t, ALL)[k] === null || shown(t, ALL)[k] !== T.TAB_WORDS.blank[pl])), [null, undefined, '', 'novel'].map((t) => shown(t, ALL)));
  // P13 (Fable, Dec 22, 8:58 pm): A SCRIPT MUST KNOW IT IS A SCRIPT. The reader of a Page's type (docSettings.menuTypeOf) is the table's own rule: a Page whose structure is a script is a script whatever its Doc keeps (a real screenplay stores no type), a Board has none.
  const kinds = (pageType, menuType) => (typeof T.typeOf === 'function' ? T.typeOf({ pageType, menuType }) : 'no function');
  // PARKED (TUTOR-B; Fable, Dec 22, 8:58 pm: Elements is built, "add Elements to WORDS_BUILT"), the old line verbatim:
  //   ok('P13: a Page whose structure is a script is a script, whether its Doc keeps no type, another type or a stale one; its tabs read Scenes and Structure', kinds('script', null) === 'script' && kinds('script', 'paper') === 'script' && kinds('script', 'story') === 'script' && kinds('script', undefined) === 'script' && J(shown(kinds('script', null))) === J([null, null, 'Scenes', 'Structure', null, null]), [kinds('script', null), kinds('script', 'paper')]);
  // SUCCESSOR (PRESETS-B, Dec 23: Story Bible is built, so a script's second Back tab says it). The former line, verbatim:
  //>ok('P13: a Page whose structure is a script is a script, whether its Doc keeps no type, another type or a stale one; its tabs read Elements, Scenes and Structure', kinds('script', null) === 'script' && kinds('script', 'paper') === 'script' && kinds('script', 'story') === 'script' && kinds('script', undefined) === 'script' && J(shown(kinds('script', null))) === J(['Elements', null, 'Scenes', 'Structure', null, null]), [kinds('script', null), kinds('script', 'paper')]);
  // SUCCESSOR (PRESETS-B, Dec 23: the word Names is built). The former line, verbatim:
  //>ok('P13: a Page whose structure is a script is a script, whether its Doc keeps no type, another type or a stale one; its tabs read Elements, Scenes, Structure and Story Bible', kinds('script', null) === 'script' && kinds('script', 'paper') === 'script' && kinds('script', 'story') === 'script' && kinds('script', undefined) === 'script' && J(shown(kinds('script', null))) === J(['Elements', null, 'Scenes', 'Structure', 'Story Bible', null]), [kinds('script', null), kinds('script', 'paper')]);
  ok('P13: a Page whose structure is a script is a script, whether its Doc keeps no type, another type or a stale one; its tabs read Elements, Names, Scenes, Structure and Story Bible', kinds('script', null) === 'script' && kinds('script', 'paper') === 'script' && kinds('script', 'story') === 'script' && kinds('script', undefined) === 'script' && J(shown(kinds('script', null))) === J(['Elements', 'Names', 'Scenes', 'Structure', 'Story Bible', null]), [kinds('script', null), kinds('script', 'paper')]);
  ok('P13: a Board has no type, whatever it keeps; an ordinary Page has the one she chose and a Page that chose none has none', kinds('board', 'paper') === null && kinds('board', null) === null && kinds('page', 'paper') === 'paper' && kinds(null, 'story') === 'story' && kinds('page', null) === null && kinds(null, null) === null && kinds('page', 'novel') === null, [kinds('board', 'paper'), kinds('page', null)]);
  const readerSrc = lf(fs.readFileSync(path.join(SRC, 'reorg', 'docSettings.ts'), 'utf8'));
  const readerAt = readerSrc.indexOf('export function menuTypeOf');
  const readerBody = readerAt < 0 ? '' : readerSrc.slice(readerAt, readerSrc.indexOf('\n}\n', readerAt));
  ok('P13: menuTypeOf is the table\'s own rule and no other: it reads the Page\'s structure and the stored type and hands both to typeOf (nothing of its own decides)', /typeFromFacts\(\{ pageType: e\.pageType,/.test(readerBody) && /from '\.\/pageTypes'/.test(readerSrc), readerBody.slice(0, 300));

  // P10 (S1): the swapped middle tab. In: the tab she picked (facts.middleTab). Out: that tab in the middle, and nothing else changed.
  const chosen = (t, tab, over = {}) => typed(t, { middleTab: tab, ...over });
  const mid = (f, built) => menus(f, built)?.middle;
  const own = { story: 'names', paper: 'figures', work: 'figures', article: 'figures', poem: 'ink', blank: 'ink' };
  ok('P10: a Page swaps its middle tab: a Story that picks Ink has Ink, a Paper that picks Names has Names, a Work that picks Ink has Ink, a Poem that picks Figures has Figures, and the menu says it is swapped',
    mid(chosen('story', 'ink')) === 'ink' && mid(chosen('paper', 'names')) === 'names' && mid(chosen('work', 'ink')) === 'ink' && mid(chosen('poem', 'figures')) === 'figures' && menus(chosen('story', 'ink'))?.swapped === true && menus(chosen('story', 'ink'))?.swapped !== undefined,
    ['story->ink', mid(chosen('story', 'ink')), 'paper->names', mid(chosen('paper', 'names')), 'work->ink', mid(chosen('work', 'ink')), 'poem->figures', mid(chosen('poem', 'figures'))]);
  ok('P10: the type\'s own tab, a tab that is no tab, and no choice at all are one and the same: the same menus, and nothing says swapped',
    Object.entries(own).every(([t, tab]) => J(menus(chosen(t, tab))) === J(menus(typed(t))) && menus(chosen(t, tab))?.swapped === false) && ['screenplay', '', 'INK', 7, null, undefined, {}].every((bad) => J(menus(chosen('story', bad))) === J(menus(typed('story')))),
    Object.entries(own).map(([t, tab]) => [t, menus(chosen(t, tab))?.swapped]));
  const inkAlone = new Set(['ink']);
  ok('P10: a tab that is not built is not given: a Paper that picks Names with only Ink built keeps today\'s (Ink), and a Poem that picks Figures with Figures not built keeps Ink; Names is the story\'s (names-story), so a script\'s Names alone does not build it',
    mid(chosen('paper', 'names'), inkAlone) === 'ink' && menus(chosen('paper', 'names'), inkAlone)?.swapped === false && mid(chosen('poem', 'figures'), inkAlone) === 'ink' && mid(chosen('paper', 'names'), new Set(['ink', 'names-script'])) === 'ink' && mid(chosen('paper', 'names'), new Set(['ink', 'names-story'])) === 'names',
    [mid(chosen('paper', 'names'), inkAlone), mid(chosen('paper', 'names'), new Set(['ink', 'names-script']))]);
  ok('P10: a script and a Board have no middle tab to swap, whatever is stored with them; a Page with no type has (Fable, Dec 26), and is given no type or tool list by it',
    // PARKED - SUPERSEDED (Fable, Dec 26: a Page with no type yet picks its middle tab too; a table was out of reach on every new Page), verbatim:
    //> mid(facts({ pageType: 'script', middleTab: 'figures' })) === 'names' && mid(facts({ pageType: 'board', middleTab: 'figures', menuType: 'paper' })) === 'ink' && menus(facts({ middleTab: 'figures' }))?.type === null && mid(facts({ middleTab: 'figures' })) === 'ink' && menus(facts({ pageType: 'script', middleTab: 'figures' }))?.swapped === false,
    mid(facts({ pageType: 'script', middleTab: 'figures' })) === 'names' && mid(facts({ pageType: 'board', middleTab: 'figures', menuType: 'paper' })) === 'ink' && menus(facts({ middleTab: 'figures' }))?.type === null && mid(facts({ middleTab: 'figures' })) === 'figures' && mid(facts({ middleTab: 'names' })) === 'names' && mid(facts({ middleTab: 'bogus' })) === 'ink' && menus(facts({ middleTab: 'figures' }))?.tools === null && menus(facts({ pageType: 'script', middleTab: 'figures' }))?.swapped === false,
    [mid(facts({ pageType: 'script', middleTab: 'figures' })), mid(facts({ middleTab: 'figures' }))]);
  const withInk = menus(chosen('story', 'figures', { hasInk: true }));
  // SUCCESSOR (Fable, Dec 23, 8:53 am: "she may pick Names on a Page with ink" - nothing is taken without her asking, and this is her asking). The former lines, verbatim:
  //>ok('P10: PROMISE 1 holds against a swap: ink already on the Page keeps Ink in the middle whatever tab she picked, and says so; picking Ink itself is a swap, not a kept tab',
  //>withInk?.middle === 'ink' && withInk?.keptInk === true && withInk?.swapped === false && menus(chosen('paper', 'ink', { hasInk: true }))?.middle === 'ink' && menus(chosen('paper', 'ink', { hasInk: true }))?.keptInk === false && menus(chosen('paper', 'ink', { hasInk: true }))?.swapped === true,
  //>[withInk?.middle, withInk?.keptInk, withInk?.swapped]);
  ok('P10: a pick of hers stands on a Page with ink, the type\'s own included; with no pick the ink still keeps Ink and says so',
    withInk?.middle === 'figures' && withInk?.keptInk === false && withInk?.swapped === true && mid(chosen('story', 'names', { hasInk: true })) === 'names' && menus(chosen('story', 'names', { hasInk: true }))?.swapped === false && mid(chosen('paper', 'ink', { hasInk: true })) === 'ink'
      && mid(typed('story', { hasInk: true })) === 'ink' && menus(typed('story', { hasInk: true }))?.keptInk === true && (typeof T.middleTabToKeep === 'function') && T.middleTabToKeep('story', 'names', true) === 'names' && T.middleTabToKeep('story', 'names') === null,
    [withInk?.middle, withInk?.keptInk, mid(chosen('story', 'names', { hasInk: true })), mid(typed('story', { hasInk: true }))]);
  const everyChoice = ['ink', 'names', 'figures'];
  ok('P10: a swap moves nothing but the middle tab: the hidden tools, the front and More, the questions, the Plan shelf and both eyes are the type\'s own, for every type and every tab',
    SEVEN.filter((t) => t !== 'script').every((t) => everyChoice.every((tab) => { const a = menus(chosen(t, tab)), b = menus(typed(t)); const strip = (m) => ({ ...m, middle: 0, swapped: 0, keptInk: 0 }); return !!a && !!b && J(strip(a)) === J(strip(b)); })),
    'a field moved with the tab');
  const keep = (t, tab) => (typeof T.middleTabToKeep === 'function' ? T.middleTabToKeep(t, tab) : 'MISSING');
  ok('P10: what is kept is absent when it is the type\'s own, a tab that is no tab, or a Page with no ordinary type: middleTabToKeep gives null, and otherwise the tab',
    keep('story', 'names') === null && keep('story', 'ink') === 'ink' && keep('paper', 'figures') === null && keep('paper', 'names') === 'names' && keep('story', 'bogus') === null && keep('script', 'ink') === null && keep(null, 'ink') === null && keep('blank', 'ink') === null && keep('blank', 'figures') === 'figures',
    [keep('story', 'names'), keep('story', 'ink'), keep('script', 'ink'), keep(null, 'ink')]);
  const offer = (t, b) => (typeof T.middleChoicesFor === 'function' ? T.middleChoicesFor(t, b) : null);
  // PARKED - SUPERSEDED (Fable, Dec 26: a Page with no type yet picks its middle tab too; a table was out of reach on every new Page), verbatim:
  //> ok('P10: the menu at the head of Sections offers each BUILT tab on an ordinary Page (Ink always), and nothing on a script or an untyped Page',
  ok('P10: Page Settings offers each BUILT tab on an ordinary Page, typed or not (Ink always), and nothing on a script',
    // PARKED - SUPERSEDED (Fable, Dec 26: a Page with no type yet picks its middle tab too; a table was out of reach on every new Page), verbatim:
    //> J(offer('story', ALL_BUILT)) === J(['ink', 'names', 'figures']) && J(offer('story', inkAlone)) === J(['ink']) && J(offer('paper', new Set(['ink', 'figures']))) === J(['ink', 'figures']) && J(offer('script', ALL_BUILT)) === J([]) && J(offer(null, ALL_BUILT)) === J([]),
    J(offer('story', ALL_BUILT)) === J(['ink', 'names', 'figures']) && J(offer('story', inkAlone)) === J(['ink']) && J(offer('paper', new Set(['ink', 'figures']))) === J(['ink', 'figures']) && J(offer('script', ALL_BUILT)) === J([]) && J(offer(null, ALL_BUILT)) === J(['ink', 'names', 'figures']) && keep(null, 'figures') === 'figures' && keep(null, 'bogus') === null,
    [offer('story', ALL_BUILT), offer('story', inkAlone), offer('script', ALL_BUILT)]);
  const fz = deepFreeze(facts({ menuType: 'paper', middleTab: 'names', texts: ['Her words.'] }));
  let threw2 = null; try { menus(fz); keep('paper', 'names'); } catch (e) { threw2 = String(e.message); }
  ok('P10: reading the swap writes nothing: frozen facts with a middle tab go through untouched', threw2 === null && menus(fz)?.middle === 'names', threw2);
  return out;
}

const W = await loadWorld();
const T0 = await loadTable(null);
const real = await checks(T0, W);

const swap = (from, to) => (t) => { if (!t.includes(from)) throw new Error('mutant did not land: ' + from.slice(0, 50)); return t.replace(from, to); };
const MUTANTS = [
  ['Promise 1 is dropped: a used tool is hidden anyway', swap('const hiddenRowList = rule.rows.filter((r) => !used.has(r));', 'const hiddenRowList = [...rule.rows];'), /^P5/],
  ['ink on the Page no longer keeps Ink', swap('const keepInk = facts.hasInk === true;', 'const keepInk = false;'), /^P5/],
  ['a script is given a middle tab that is not built', swap('else middle = built.has(target) ? shown(target) : todayMiddle(type);', 'else middle = shown(target);'), /^P3/],
  ['an untyped Page reads the project\'s kind', swap('const type = typeOf(facts);', 'const type = typeOf(facts) ?? ((facts as { kind?: string }).kind === "article" ? "article" : null);'), /^P4/],
  ['a Board is typed by what is stored with it', swap("if (facts.pageType === 'board') return null;", ''), /^P4/],
  ['a preset is left out of the table', swap("'podcast-episode': 'story',", ''), /^P1/],
  ['Story hides the Citations questions no more', swap("questions: ['citations'], shelf: 'fiction'", "questions: [], shelf: 'fiction'"), /^P2/],
  ['a Page\'s facts are written to', swap('const used = usedRows(facts.texts ?? []);', 'const used = usedRows(facts.texts ?? []); (facts as { texts?: readonly string[] }).texts = facts.texts;'), /^P6/],
  ['"used" is read in the first Section only', swap('const used = usedRows(facts.texts ?? []);', 'const used = usedRows((facts.texts ?? []).slice(0, 1));'), /^P5/],
  ['More is not kept: every tool not hidden is out front', swap('const more = [...layout.more];', 'const more: Tool[] = [];'), /^P8|^P11/],
  ['Footnote no longer brings Endnote (a button goes missing from the eye)', swap("footnote: ['footnote', 'endnote'],", "footnote: ['footnote'],"), /^P2/],
  ['a tool falls out of a type\'s layout (Story\'s More loses strikethrough)', swap("'strike', 'spacing', 'headingSteps', 'symbols'], headingLook: 'box' },", "'spacing', 'headingSteps', 'symbols'], headingLook: 'box' },"), /^P8|^P11/],
];

MUTANTS.push(['a strike on the Page is not read as a use', swap("if (r.kind === 'strike') used.add('strike');", "if (false) used.add('strike');"), /^P9/]);
MUTANTS.push(
  ['a numbered line is not a use of Numbers', swap("else if (t.kind === 'number') used.add('numbers');", ''), /^P5|^P11/],
  ['Bullets brings Numbers back (one row for both)', swap("bullets: ['bullets'], numbers: ['numbers'],", "bullets: ['bullets', 'numbers'], numbers: ['numbers'],"), /^P11|^P8|^P2/],
  ['a Paper hides its bullets again, not its strikethrough', swap("paper: { tab: 'figures', rows: ['strike']", "paper: { tab: 'figures', rows: ['bullets']"), /^P2|^P9/],
  ['a script\'s Plan is not Structure', swap("plan: 'Structure'", "plan: 'Plan'"), /^P11/],
  ['Work draws its headings as a box', swap("work: { front: [['bullets'], ['numbers'], ['indent', 'outdent'], ['heading'], ['bold', 'italic', 'underline', 'strike'], ['quote'], ['align'], ['superscript'], ['subscript'], ['footnote'], ['font']], more: ['endnote', 'spacing', 'headingSteps', 'symbols'], headingLook: 'buttons' }", "work: { front: [['bullets'], ['numbers'], ['indent', 'outdent'], ['heading'], ['bold', 'italic', 'underline', 'strike'], ['quote'], ['align'], ['superscript'], ['subscript'], ['footnote'], ['font']], more: ['endnote', 'spacing', 'headingSteps', 'symbols'], headingLook: 'box' }"), /^P11/],
  ['the words are turned off again', swap('export const TAB_WORDS_RULED = true;', 'export const TAB_WORDS_RULED = false;'), /^P1[12]/],
  ['a word is shown though its inside is not built', swap("word === STD_WORDS[place] || !built.has(word) ? null : word", "word === STD_WORDS[place] ? null : word"), /^P12/],
  ['a Page with no type is given a word', swap("if (!TAB_WORDS_RULED || !type || !(type in TAB_WORDS)) return null;", "if (!TAB_WORDS_RULED) return null; if (!type || !(type in TAB_WORDS)) type = 'script';"), /^P12/],
  ['the standard word is returned as if it were the type\'s', swap("word === STD_WORDS[place] || !built.has(word) ? null : word", "!built.has(word) && word !== STD_WORDS[place] ? null : word"), /^P12/],
  ['Poem\'s alignment moves to the back of the row', swap("poem: { front: [['align'], ['indent', 'outdent'], ['lineSpacing'], ['font'], ['bold', 'italic', 'underline']]", "poem: { front: [['indent', 'outdent'], ['lineSpacing'], ['font'], ['bold', 'italic', 'underline'], ['align']]"), /^P11/],
);

MUTANTS.push(
  ['the swap is ignored', swap('const picked = chosenTab(facts, type);', 'const picked = null as MiddleChoice | null;'), /^P10/],
  ['a script is typed only by what her Doc keeps', swap("if (facts.pageType === 'script') return 'script';", "if (facts.pageType === 'script' && !facts.menuType) return 'script';"), /^P13/],
  ['a Board takes the type her Doc keeps', swap("if (facts.pageType === 'board') return null;\n  if (facts.pageType === 'script')", "if (facts.pageType === 'script')"), /^P(4|13)/],
  // SUCCESSOR (PRESETS-B; Fable, Dec 23, 8:53 am: her pick stands on a Page with ink, so the lines these rewrite read otherwise). The former lines, verbatim:
  //>['a tab that is not built is given anyway', swap('const swapped = picked !== null && built.has(keyOf(picked));', 'const swapped = picked !== null;'), /^P10/],
  //>['ink on the Page no longer outranks the swap', swap("if (swapped && keepInk && picked !== 'ink') {", 'if (false) {'), /^P10/],
  //>['the type\'s own tab is stored', swap('  if (choice === shown(RULES[type].tab)) return null;\n', ''), /^P10/],
  //>['a swap changes the hidden tools too', swap('hiddenTools, front, more, hiddenQuestions', 'hiddenTools: swapped ? [] : hiddenTools, front, more, hiddenQuestions'), /^P10/],
  ['a tab that is not built is given anyway', swap('const taken = picked !== null && built.has(keyOf(picked));', 'const taken = picked !== null;'), /^P10/],
  // PARKED - SUPERSEDED (Fable, Dec 26: a Page with no type picks one too, so the line asks for a type first), verbatim:
  //> ['a script reads the swap', swap("if (type && type !== 'script' && CHOSEN.includes(type) && CHOICES", "if (type && CHOICES"), /^P10/],
  ['a script reads the swap', swap("if (type ? type !== 'script' && CHOSEN.includes(type) && CHOICES", "if (type ? CHOICES"), /^P10/],
  ['a Board reads the swap', swap(": facts.pageType !== 'board' && CHOICES.includes(tab)) return tab;", ": CHOICES.includes(tab)) return tab;"), /^P10/],
  ['ink on the Page outranks her pick again', swap('if (taken) middle = picked as MiddleTab;', "if (taken && !(keepInk && picked !== 'ink')) middle = picked as MiddleTab;"), /^P10/],
  ['the type\'s own tab is stored', swap('  if (choice === shown(RULES[type].tab) && !hasInk) return null;\n', ''), /^P10/],
  ['a swap changes the hidden tools too', swap('hiddenTools, front, more, hiddenQuestions', 'hiddenTools: taken ? [] : hiddenTools, front, more, hiddenQuestions'), /^P10/],
);

let failed = 0, total = 0;
for (const [name, pass, detail] of real) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 600)}]`}`); }
for (const [what, mutate, expect] of MUTANTS) {
  total += 1;
  let red = false, landed = true;
  try { const Tm = await loadTable(mutate); if (Tm.error) landed = false; else red = (await checks(Tm, W)).some(([name, pass]) => !pass && expect.test(name)); } catch (e) { landed = false; if (process.env.DBG) console.log(String(e).slice(0, 300)); }
  if (!(red && landed)) failed += 1;
  console.log(`${red && landed ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}`);
}
console.log(`\nPAGE-TYPES-UNIT-DEC22 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
