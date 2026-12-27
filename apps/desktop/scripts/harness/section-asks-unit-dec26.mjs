// THE QUESTIONS IN EMPTY SECTIONS, AND THE NAMES THAT ARE FOR HER ALONE, BROWSERLESS (Fable, Dec 26; reorg/sectionAsks.ts). Nothing is kept about which preset a Page was made from (Nick, Nov 30): it is read off its Sections' names.
//   A1  every preset, as it makes a Page under every style guide, is known for itself; the ones that cannot be told from another are named here, and say nothing
//   A2  every Section of every preset has its question, or stands on the list of those that have none on purpose (front and back matter, forms and records, finished or borrowed text, a poem)
//   A3  no question for a name no preset has; each is one line that ends in a question mark; American spelling; no question on a poem, ever
//   A4  a Section she renamed is hers: no question, and its name is not among those left out; the others keep theirs
//   A5  a Page of her own that shares a name or two with a preset asks nothing and leaves nothing out; nor does a novel with plain chapters
//   A6  the names left out: a letter's, an essay's, a news story's, all of them; a report's, a proposal's and a paper's never; her Works Cited, never
//   A7  her Page's own type tells two alike apart, and a type that does not fit says nothing
//   A8  every preset with a Section called Headline is known to have one (her first words there are set as one: headline-dec26), and nothing else is a Headline: no other Section, no Section of that name on a Page of her own
// Run: node scripts/harness/section-asks-unit-dec26.mjs (from apps/desktop; needs no box turn)
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DESKTOP = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), SRC = join(DESKTOP, 'src');
const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
let failed = 0, total = 0;
// SUPERSEDED (PRESETS-B, Dec 26: A9 and A10 added). As it stood:
//> const EXPECTED = 8, ok = (name, pass, detail) => { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  ${JSON.stringify(detail).slice(0, 1500)}`}`); };
const EXPECTED = 10, ok = (name, pass, detail) => { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  ${JSON.stringify(detail).slice(0, 1500)}`}`); };

// made of names another preset has, or that a writer gives her own book: nothing is said
const UNKNOWN = ['memoir', 'poetry-collection', 'meeting-minutes', 'session-notes'];
// no question, on purpose
const NONE = ['Title Page', 'Heading Block', 'Table of Contents', 'Acknowledgments', 'Notes', 'Appendix', 'Works Cited', 'References', 'Bibliography', 'Sources', 'Contact', 'Sample Chapter'];

try {
  const r = await build({ stdin: { contents: "export * from './reorg/sectionAsks'; export { PRESETS, presetParts, STYLES } from './reorg/docKinds'; export { PRESET_TYPE } from './reorg/pageTypes';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [join(DESKTOP, 'node_modules')] });
  const T = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
  const prose = T.PRESETS.filter((p) => p.kind === 'standard'), typeOf = (id) => (T.PRESET_TYPE[id] === 'blank' ? null : T.PRESET_TYPE[id] ?? null);
  const made = prose.flatMap((p) => T.STYLES.map((style) => ({ id: p.id, style, names: T.presetParts(p, style) })));

  const wrong = made.filter((m) => T.presetOfNames(m.names, typeOf(m.id)) !== (UNKNOWN.includes(m.id) ? null : m.id)).map((m) => `${m.id}/${m.style}: ${T.presetOfNames(m.names, typeOf(m.id))}`);
  ok(`A1 each of ${prose.length} presets is known for itself under every style guide, by its Sections' names`, prose.length > 45 && wrong.length === 0, wrong);

  // SUPERSEDED (PRESETS-B, Dec 26: a Song asks nothing, as a Poem asks nothing: the poet's rule). As it stood:
  //> const bare = made.filter((m) => !UNKNOWN.includes(m.id) && m.id !== 'poem').flatMap((m) => m.names.filter((n) => !NONE.includes(n) && !T.askOf(m.names, typeOf(m.id), n)).map((n) => `${m.id}: ${n}`));
  const bare = made.filter((m) => !UNKNOWN.includes(m.id) && m.id !== 'poem' && m.id !== 'song').flatMap((m) => m.names.filter((n) => !NONE.includes(n) && !T.askOf(m.names, typeOf(m.id), n)).map((n) => `${m.id}: ${n}`));
  const said = made.flatMap((m) => m.names.filter((n) => NONE.includes(n) && T.askOf(m.names, typeOf(m.id), n)).map((n) => `${m.id}: ${n}`));
  ok('A2 every Section has its question, or is on the list of those with none on purpose', bare.length === 0 && said.length === 0, { bare: [...new Set(bare)], said });

  const all = Object.entries(T.SECTION_ASKS).flatMap(([id, asks]) => Object.entries(asks).map(([name, q]) => ({ id, name, q })));
  const lost = all.filter(({ id, name }) => { const p = prose.find((x) => x.id === id); return !p || !p.parts.some((n) => n === name || n.replace(/ \d+$/, '') === name); }).map((x) => `${x.id}: ${x.name}`);
  const bad = all.filter(({ q }) => !/\?$/.test(q) || q.length > 110 || /\n|organis|sceptic|colour|harbour|recognis/.test(q)).map((x) => x.q);
  const poem = made.filter((m) => /poem|poetry/.test(m.id)).flatMap((m) => m.names.map((n) => T.askOf(m.names, 'poem', n))).filter(Boolean);
  ok(`A3 ${all.length} questions: each for a Section its preset has, one line, a question; none on a poem`, all.length > 150 && !lost.length && !bad.length && !poem.length, { lost, bad, poem });

  const letter = ['Why This Role', 'What I did in Varn', 'The Ask'];
  ok('A4 a Section she renamed is hers: it asks nothing and its name prints; the others keep theirs', T.askOf(letter, 'work', 'What I did in Varn') === null && !!T.askOf(letter, 'work', 'The Ask') && T.herNames(letter, 'work').has('why this role') && !T.herNames(letter, 'work').has('what i did in varn'), [...T.herNames(letter, 'work')]);

  const own = [
    [['Low Water', 'The Bell', 'Salt'], 'story'], [['Introduction', 'The Tide', 'The Bell', 'The Boat', 'Conclusion'], 'paper'], [['Chapter 1', 'Chapter 2', 'Chapter 3', 'Chapter 4'], 'story'], [['Chapter 1', 'Chapter 2', 'Chapter 3'], 'story'],
    [['Part One', 'Chapter 1', 'Chapter 2', 'Part Two', 'Chapter 3'], 'story'], [['Title Page', 'Chapter 1', 'Chapter 2', 'Acknowledgments'], 'story'], [['', '', ''], null], [['Summary'], 'work'], [['Background', 'Low Water', 'The Bell', 'Salt'], null], [['Notes'], null],
  ].filter(([names, type]) => T.presetOfNames(names, type) !== null || names.some((n) => T.askOf(names, type, n)) || T.herNames(names, type).size).map(([names, type]) => `${names.join(', ')} (${type}): ${T.presetOfNames(names, type)}`);
  ok('A5 a Page of her own that shares a name or two with a preset asks nothing and leaves nothing out; nor does a book of plain chapters', own.length === 0, own);

  const out = (id, style = 'none') => { const p = prose.find((x) => x.id === id), names = T.presetParts(p, style); return { names, left: T.herNames(names, typeOf(id)) }; };
  const every = ['cover-letter', 'class-essay', 'argumentative-essay', 'news-story', 'feature', 'op-ed', 'profile', 'column', 'investigation', 'blog-post', 'newsletter', 'personal-essay', 'lyric-essay', 'collage-essay', 'poem', 'flash-fiction'];
  // SUPERSEDED (PRESETS-B, Dec 26: a Class Essay in MLA has a Heading Block (Fable, 8:08); like Works Cited it is no name of hers: the files print it unnamed, export-guides-dec25 GD1). As it stood:
  //> const some = every.filter((id) => { const o = out(id, 'mla'); return o.names.some((n) => n !== 'Works Cited' && !o.left.has(n.toLowerCase())) || o.left.has('works cited'); });
  const some = every.filter((id) => { const o = out(id, 'mla'); return o.names.some((n) => n !== 'Works Cited' && n !== 'Heading Block' && !o.left.has(n.toLowerCase())) || o.left.has('works cited'); });
  const never = ['report', 'proposal', 'academic-research', 'thesis-or-dissertation', 'lab-report', 'grant-application', 'product-spec', 'how-to-guide', 'treatment', 'series-bible', 'faq', 'nonfiction-book', 'short-story', 'novella', 'explainer', 'bio'].filter((id) => out(id).left.size);
  const few = [[...out('memo').left].join(), [...out('novel').left].join(), [...out('press-release').left].join(), [...out('literature-review').left].join()];
  ok('A6 the names a file leaves out: a letter\'s, an essay\'s, a story for the press\'s; never a report\'s, a paper\'s or her Works Cited', some.length === 0 && never.length === 0 && JSON.stringify(few) === JSON.stringify(['header', 'front matter', 'headline,dateline and lead,body,quote', 'theme 1,theme 2,theme 3']), { some, never, few });

  const intro = ['Introduction', 'Chapter 1', 'Chapter 2', 'Conclusion'];
  ok('A7 the Page\'s own type decides between two alike, and one that does not fit says nothing', T.presetOfNames(intro, 'paper') === 'nonfiction-book' && T.presetOfNames(['Why This Role', 'Why Me', 'The Ask'], 'story') === null && T.presetOfNames(['Why This Role', 'Why Me', 'The Ask'], null) === 'cover-letter', [T.presetOfNames(intro, 'paper'), T.presetOfNames(['Why This Role', 'Why Me', 'The Ask'], 'story')]);

  const heads = made.filter((m) => m.names.includes('Headline')), missed = heads.filter((m) => !T.isHeadline(m.names, typeOf(m.id), 'Headline')).map((m) => `${m.id}/${m.style}`);
  const others = made.flatMap((m) => m.names.filter((n) => n !== 'Headline' && T.isHeadline(m.names, typeOf(m.id), n)).map((n) => `${m.id}: ${n}`));
  ok(`A8 the ${new Set(heads.map((m) => m.id)).size} presets with a Headline have one, and nothing else is a Headline`, new Set(heads.map((m) => m.id)).size >= 4 && missed.length === 0 && others.length === 0 && !T.isHeadline(['Headline'], null, 'Headline') && !T.isHeadline(['Headline', 'What I Saw', 'Thursday'], 'work', 'Headline'), { ids: [...new Set(heads.map((m) => m.id))], missed, others });
  // THE EVERYDAY TEN (PRESETS-B, Dec 26; slice B): each is known as itself by its names, asks its own questions, and leaves out of a file the names the brief says are hers
  const TEN = {"speech": {"parts": ["Opening", "The Point", "The Story", "The Ask", "The Close"], "hers": "all", "asks": {"Opening": "What will make the room look up?", "The Point": "What is the one thing they should remember tomorrow?", "The Story": "What happened, and to whom, that shows it?", "The Ask": "What do you want them to do when they leave?", "The Close": "What line do you want to end on?"}, "type": "blank"}, "toast": {"parts": ["Who You Are", "The Story", "The Wish"], "hers": "all", "asks": {"Who You Are": "How do you know them?", "The Story": "What is one story about them that only you can tell?", "The Wish": "What do you wish for them?"}, "type": "blank"}, "eulogy": {"parts": ["Who They Were", "A Story", "What They Leave", "Goodbye"], "hers": "all", "asks": {"Who They Were": "Who were they, to the people who knew them best?", "A Story": "What is one small thing they did that was entirely them?", "What They Leave": "What will you still do because of them?", "Goodbye": "What would you say to them now?"}, "type": "blank"}, "letter": {"parts": ["Letter"], "hers": "all", "asks": {"Letter": "Who is it to, and what should they know when they put it down?"}, "type": "blank"}, "recipe": {"parts": ["About It", "Ingredients", "Steps", "Tips"], "hers": "About It", "asks": {"About It": "Whose dish is it, and when do you make it?", "Ingredients": "What goes in, in the order you use it?", "Steps": "What does someone do first, and how do they know it worked?", "Tips": "What do you know about it that isn’t in the steps?"}, "type": "blank"}, "song": {"parts": ["Verse 1", "Chorus", "Verse 2", "Bridge"], "hers": "none (a lyric sheet prints them)", "asks": {}, "type": "poem"}, "resume": {"parts": ["Name and Contact", "Experience", "Education", "Skills"], "hers": "Name and Contact", "asks": {"Name and Contact": "What is your name, and how can they reach you?", "Experience": "What did you do there that wouldn’t have happened without you?", "Education": "What did you study, and where?", "Skills": "What can you do on your first day?"}, "type": "work"}, "personal-statement": {"parts": ["Opening", "What Happened", "What It Changed", "Why Here"], "hers": "all", "asks": {"Opening": "What moment would you start with if you had only one?", "What Happened": "What did you do, in the order it happened?", "What It Changed": "What do you do differently because of it?", "Why Here": "Why this place, and why now?"}, "type": "blank"}, "book-review": {"parts": ["The Book", "What It Tries to Do", "Does It Work", "Who It's For"], "hers": "all", "asks": {"The Book": "What is it about, without giving away the end?", "What It Tries to Do": "What is the writer trying to do?", "Does It Work": "Where does it work, where doesn’t it, and which line shows it?", "Who It's For": "Who should read it, and who shouldn’t?"}, "type": "article"}, "fan-fiction": {"parts": ["Author's Note", "Chapter 1", "Chapter 2"], "hers": "none", "asks": {"Author's Note": "What does a reader need to know before they start?", "Chapter": "What does this chapter do that the original never did?"}, "type": "story"}};
  // SUPERSEDED (PRESETS-B, Dec 26: Fable, 4:40 pm: the words outside the lexicon are curly too). As it stood:
  //> const TEN = {"speech": {"parts": ["Opening", "The Point", "The Story", "The Ask", "The Close"], "hers": "all", "asks": {"Opening": "What will make the room look up?", "The Point": "What is the one thing they should remember tomorrow?", "The Story": "What happened, and to whom, that shows it?", "The Ask": "What do you want them to do when they leave?", "The Close": "What line do you want to end on?"}, "type": "blank"}, "toast": {"parts": ["Who You Are", "The Story", "The Wish"], "hers": "all", "asks": {"Who You Are": "How do you know them?", "The Story": "What is one story about them that only you can tell?", "The Wish": "What do you wish for them?"}, "type": "blank"}, "eulogy": {"parts": ["Who They Were", "A Story", "What They Leave", "Goodbye"], "hers": "all", "asks": {"Who They Were": "Who were they, to the people who knew them best?", "A Story": "What is one small thing they did that was entirely them?", "What They Leave": "What will you still do because of them?", "Goodbye": "What would you say to them now?"}, "type": "blank"}, "letter": {"parts": ["Letter"], "hers": "all", "asks": {"Letter": "Who is it to, and what should they know when they put it down?"}, "type": "blank"}, "recipe": {"parts": ["About It", "Ingredients", "Steps", "Tips"], "hers": "About It", "asks": {"About It": "Whose dish is it, and when do you make it?", "Ingredients": "What goes in, in the order you use it?", "Steps": "What does someone do first, and how do they know it worked?", "Tips": "What do you know about it that isn't in the steps?"}, "type": "blank"}, "song": {"parts": ["Verse 1", "Chorus", "Verse 2", "Bridge"], "hers": "none (a lyric sheet prints them)", "asks": {}, "type": "poem"}, "resume": {"parts": ["Name and Contact", "Experience", "Education", "Skills"], "hers": "Name and Contact", "asks": {"Name and Contact": "What is your name, and how can they reach you?", "Experience": "What did you do there that wouldn't have happened without you?", "Education": "What did you study, and where?", "Skills": "What can you do on your first day?"}, "type": "work"}, "personal-statement": {"parts": ["Opening", "What Happened", "What It Changed", "Why Here"], "hers": "all", "asks": {"Opening": "What moment would you start with if you had only one?", "What Happened": "What did you do, in the order it happened?", "What It Changed": "What do you do differently because of it?", "Why Here": "Why this place, and why now?"}, "type": "blank"}, "book-review": {"parts": ["The Book", "What It Tries to Do", "Does It Work", "Who It's For"], "hers": "all", "asks": {"The Book": "What is it about, without giving away the end?", "What It Tries to Do": "What is the writer trying to do?", "Does It Work": "Where does it work, where doesn't it, and which line shows it?", "Who It's For": "Who should read it, and who shouldn't?"}, "type": "article"}, "fan-fiction": {"parts": ["Author's Note", "Chapter 1", "Chapter 2"], "hers": "none", "asks": {"Author's Note": "What does a reader need to know before they start?", "Chapter": "What does this chapter do that the original never did?"}, "type": "story"}};
  const off = Object.entries(TEN).flatMap(([id, w]) => {
    const p = prose.find((x) => x.id === id); if (!p) return [`${id}: not there`];
    const type = w.type === 'blank' ? null : w.type, run = (n) => n.replace(/ \d+$/, ''), low = (n) => n.toLowerCase();
    const hers = w.hers === 'all' ? w.parts : w.hers.startsWith('none') ? [] : [w.hers];
    const got = [JSON.stringify(T.presetParts(p, 'none')) === JSON.stringify(w.parts), T.presetOfNames(w.parts, type) === id,
      w.parts.every((n) => (T.askOf(w.parts, type, n) ?? null) === (w.asks[n] ?? w.asks[run(n)] ?? null)),
      JSON.stringify([...T.herNames(w.parts, type)].sort()) === JSON.stringify(hers.map(low).sort())];
    return got.every(Boolean) ? [] : [`${id}: parts ${got[0]} known ${got[1]} asks ${got[2]} hers ${got[3]}`];
  });
  ok('A9 each of the everyday ten is known as itself, asks its own questions, and keeps her names out of the file', off.length === 0, off);
  const novel = ['Author\u2019s Note'.replace('\u2019', "'"), 'Chapter 1', 'Chapter 2', 'Chapter 3'];
  ok('A10 a book of hers with an Author\u2019s Note and more chapters than Fan Fiction makes is not taken for it', T.presetOfNames(novel, 'story') === null && !T.askOf(novel, 'story', 'Chapter 3'), { got: T.presetOfNames(novel, 'story') });
} catch (e) { failed += 1; console.log('HARNESS ERROR', String(e?.stack || e).slice(0, 900)); }
const pass = !failed && total === EXPECTED;
console.log(`\nSECTION-ASKS-UNIT-DEC26 VERIFY: ${pass ? `PASS (${total} checks)` : `FAIL - ${failed}/${total} failed (of ${EXPECTED})`}`);
process.exit(pass ? 0 : 1);
