// WHAT A PRESET'S SECTIONS ASK, AND WHICH OF THEIR NAMES ARE FOR HER ALONE (Fable, Dec 26). A Cover Letter from its Preset opened on a blank Page with nothing that said what goes there, and its file printed "Why This Role" over
// her first paragraph. PURE: the names of a Page's Sections and its type in; the question an empty one shows, and the names its files leave out, out.
//
// NOTHING IS KEPT ABOUT WHICH PRESET A PAGE WAS MADE FROM (Nick, Nov 30, 7:51 pm): it is read off the names each time. So a Section she has renamed is hers: it asks nothing, and its name prints. Too few names left, or two
// presets that fit alike, and nothing is said at all: a wrong question is worse than none.
//
// THE QUESTIONS are the PRESETS team's (claude/presets: the family files and pass 2, Nov 23; the second wave, Nov 30), word for word: each one she can answer in her own words, never an instruction. None stands on front or back
// matter, a form or a record, finished or borrowed text, or a poem, ever. Two are Fable's (Dec 26), where a Page would open on nothing: a Memo's Header, a Novel's Front Matter.
import type { PageType } from './pageTypes';
import { PRESET_TYPE } from './pageTypes';
import { PRESETS, specialOf } from './docKinds';

type Asks = Readonly<Record<string, string>>;
const RESEARCH: Asks = {
  Abstract: 'What was the problem? What did you do? What did you find? Why does it matter?',
  Introduction: 'What is known, what isn’t, and what will this paper do about it?',
  Methods: 'What did you do, in what order, so that someone could repeat it?',
  Results: 'What did you find, before you say what it means?',
  Discussion: 'What do the results mean, and what can’t they tell us?',
  Conclusion: 'What should a reader take away, and what comes next?',
};
const ACT = 'What happens, told in the present tense?';
/** By preset, by Section name (a numbered run by its name without the number). */
export const SECTION_ASKS: Readonly<Record<string, Asks>> = {
  // Academic
  'academic-research': RESEARCH,
  'argumentative-essay': { Introduction: 'What is the question, and where do you stand?', Background: 'What does a reader need to know before the argument starts?', 'Claim and Evidence': 'What is one reason you’re right, and what shows it?', Counterargument: 'What would a fair-minded opponent say?', Rebuttal: 'Why does your position still hold?', Conclusion: 'What should the reader now believe or do?' },
  'literature-review': { Introduction: 'What question organizes this review?', Theme: 'Who says what on this theme, and where do they agree or part ways?', Gaps: 'What has nobody answered yet?', Conclusion: 'What does the field know, and what does your own work add?' },
  'class-essay': { Introduction: 'What is your answer to the question you were set?', Body: 'What is one reason, and what example shows it?', Conclusion: 'What do your reasons add up to?' },
  'thesis-or-dissertation': { Abstract: RESEARCH.Abstract!, Chapter: 'What does this chapter prove that the thesis needs?' },
  'lab-report': { Aim: 'What were you trying to find out?', Method: RESEARCH.Methods!, Results: RESEARCH.Results!, Discussion: RESEARCH.Discussion! },
  'research-proposal': { 'The Question': 'What one question will this answer?', Background: 'What do we already know, and where does it stop?', Method: 'How will you find out?', Timeline: 'What happens in which month, and what could slip?', 'What It Will Add': 'Who will be able to do or know something new?' },
  'lesson-plan': { Goal: 'What will they be able to do at the end that they can’t do now?', 'What They Already Know': 'What can you build on?', Activity: 'What will they actually do, and for how long?', Check: 'How will you know?', 'Next Time': 'What does this lesson set up?' },
  // Business
  memo: { Header: 'Who is it to, who is it from, and what is it about?', Purpose: 'What do you need from the reader, in one sentence?', Discussion: 'What do they need to know to say yes?', 'Action Needed': 'Who does what, by when?' },
  'meeting-minutes': { 'The Meeting': 'Which group met, when and where, who led it, and who is writing this?' },
  report: { 'Executive Summary': 'If they read only this, what must they know and decide?', Introduction: 'Why was this report asked for?', Findings: 'What did you find, and what shows it?', Recommendations: 'What should happen next, most important first?' },
  proposal: { Summary: 'What are you proposing, for whom, at what cost?', 'The Problem': 'What is it costing them now?', 'The Approach': 'What will you do, step by step?', Timeline: 'What happens when, and what depends on what?', Budget: 'What does it cost, and what does each part buy?', Team: 'Why you?', 'Next Steps': 'What do they do to say yes?' },
  'grant-application': { 'The Request': 'Which organization is asking, for how much, and for what?', Summary: 'Who are you, what will you do, for whom, and what will it cost?', Need: 'What is the problem, who has it, and how do you know?', 'Goals and Outcomes': 'What will be different, for whom, by when?', Activities: 'What will you actually do, in what order?', Evaluation: 'How will anyone know it worked?', 'Budget Narrative': 'What does each line buy, and why is it needed?', 'About the Organization': 'Why are you the ones to do this?' },
  'one-pager': { 'The Point': 'What is the one thing they should walk away knowing?', 'Why It Matters': 'Why should this reader care, today?', 'The Evidence': 'What two or three facts carry it?', 'The Ask': 'What do you want, exactly?' },
  'decision-memo': { Header: 'Who is it to, who is it from, and what is it about?', 'Decision Needed': 'What must be decided, by whom, by when?', Options: 'What are the real choices?', 'Trade-Offs': 'What does each choice cost?', Recommendation: 'Which would you choose, and why?', 'What Happens Next': 'If they say yes, who does what first?' },
  'product-spec': { 'The Problem': 'What can’t someone do today?', 'Who It’s For': 'Who has this problem, and what are they doing about it today?', 'What We’ll Build': 'What will someone be able to do when it ships?', 'What We Won’t': 'What will people assume is included, that isn’t?', 'How We’ll Know It Worked': 'What will be different, and how will you measure it?', 'Open Questions': 'What is still undecided, and who decides?' },
  'status-update': { Done: 'What is finished since last time?', Next: 'What happens before the next update?', Blocked: 'What is stuck, and who can unstick it?', 'Decisions Needed': 'What do you need someone to decide?' },
  'case-study': { 'The Client': 'Who are they, and what do they do?', 'The Challenge': 'What were they stuck on?', 'What We Did': 'What did you do, in the order you did it?', 'The Result': 'What changed for them, in numbers if you have them?', 'In Their Words': 'What did they say about it?' },
  'cover-letter': { Addresses: 'Your address, the date, and who it goes to, at what address?', 'Why This Role': 'What about this job, at this place, do you actually want?', 'Why Me': 'What have you done that shows you can do this?', 'The Ask': 'What do you want to happen next?' },
  bio: { Short: 'Who are you, in two sentences a stranger could repeat?', Long: 'What would you add if you had a paragraph?' },
  'project-brief': { Goal: 'What does done look like?', Audience: 'Who is this for?', Scope: 'What is in, and what is out?', Deliverables: 'What will exist at the end?', Timeline: 'What is due when?', 'Who Decides': 'Whose yes is needed at each step?' },
  'press-release': { 'For Immediate Release': 'Which city, and what date may this be printed?', Headline: 'What happened, in under ten words?', 'Dateline and Lead': 'Who did what, when, where, and why does it matter today?', Body: 'What else does a reporter need, most important first?', Quote: 'Who said what, that adds something the facts don’t?', About: 'Who are you, in three sentences?', Contact: 'Who can a reporter call or write, and will you end with ###?' },
  faq: { Question: 'What do people actually ask, in their words?' },
  // Web and journalism
  'blog-post': { Headline: 'What would make you stop and read this?', Introduction: 'What will the reader get, and why should they trust you?', Section: 'What is this section’s one point?', Takeaway: 'What should they do or think differently now?' },
  newsletter: { 'Name and Date': 'What is your newsletter called, and what is this issue’s date?', Opening: 'What is on your mind this issue, said as if to one reader?', 'Main Story': 'What is the one thing worth their time?', 'Quick Hits': 'What else is worth a line each?', 'Sign-Off': 'How do you leave them?' },
  'news-story': { Headline: 'What happened, in under ten words?', Lede: 'Who did what, when and where, and why does it matter?', 'Nut Graf': 'Why is this a story now?', Body: 'What comes next in importance?', Background: 'What does a reader new to this need to catch up?' },
  feature: { Headline: 'What would make someone stop and read?', 'Opening Scene': 'Where do we begin, and who do we meet?', 'Nut Graf': 'What is this story really about, and why now?', Body: 'What does the reader need, in what order, to understand it?', Kicker: 'What image or line do you leave them with?' },
  'op-ed': { 'The Claim': 'What do you think, said so someone could disagree?', 'Why Now': 'Why does this matter this week?', 'The Evidence': 'What facts carry the claim?', 'The Other Side': 'What is the best argument against you?', 'What Should Happen': 'What do you want done, and by whom?' },
  profile: { Headline: 'Who is this, and why read about them, in under ten words?', 'The Scene': 'Where do we first see them, doing what?', 'Who They Are': 'What does a reader need to know about them?', 'Why Now': 'Why write about them at this moment?', 'The Complication': 'What doesn’t fit the easy version of them?', 'Where It Leaves Them': 'Where are they at the end, and what is unresolved?' },
  explainer: { Headline: 'What question does this answer, in under ten words?', 'The Question': 'What is the question people are actually asking?', 'The Short Answer': 'What would you tell a friend in two sentences?', 'How It Works': 'What happens, step by step?', 'What’s Disputed': 'Where do informed people disagree?', 'What Happens Next': 'What should the reader watch for?' },
  investigation: { Headline: 'What did you find, in under ten words?', 'The Finding': 'What did you find, in one sentence you could defend in court?', 'How We Know': 'What documents and people support each claim?', 'The Response': 'What did the people named say when you put it to them?', 'Why It Matters': 'Who is affected, and what could change?', 'How We Reported This': 'What did you do to find out, and what couldn’t you confirm?' },
  column: { Headline: 'What would make someone stop and read?', 'The Hook': 'What got you thinking about this?', 'The Point': 'What do you think?', 'The Turn': 'Where does it go somewhere the reader didn’t expect?', 'The Landing': 'What do you leave them with?' },
  // Creative
  'short-story': { 'Part 1': 'Where does this begin, and who is there?', 'Part 2': 'What happens next that couldn’t be left out?', 'Part 3': 'Where do you want to leave the reader?' },
  'flash-fiction': { Story: 'What is the one moment this story can’t do without?' },
  novel: { 'Front Matter': 'What should a reader meet before Chapter 1?', Chapter: 'Whose chapter is this, and what do they want before it ends?' },
  novella: { 'Part One': 'What has to be true by the end of this part?', 'Part Two': 'What has to be true by the end of this part?', 'Part Three': 'What has to be true by the end of this part?' },
  'linked-stories': { Story: 'What does this story know that the others don’t?' },
  'personal-essay': { Opening: 'What happened, or what did you notice, that you can’t put down?', Turn: 'What changed in how you saw it?', Reflection: 'What do you understand now that you didn’t then?' },
  'lyric-essay': { Section: 'Which image or sound holds this section together?' },
  'collage-essay': { Fragment: 'What does the white space before this fragment let the reader do?' },
  'memoir-in-essays': { Essay: 'What does this essay circle that the others only pass?' },
  'nonfiction-book': { Introduction: 'What will this book let the reader do or understand, and why are you the one to say it?', Chapter: 'What is the one idea of this chapter, and what story or evidence carries it?', Conclusion: 'What should the reader carry out of the book?' },
  'nonfiction-book-proposal': { Overview: 'What is the book, and why does it need to exist now?', 'The Reader': 'Who will buy it, and what are they already reading?', 'Comparable Books': 'Which books sit beside yours on the shelf, and what does yours do differently?', 'About the Author': 'Why are you the one to write this?', 'Chapter Outline': 'What does each chapter do, in two or three sentences?' },
  'how-to-guide': { 'What You’ll Be Able to Do': 'What will the reader be able to do at the end?', 'What You Need': 'What must they have or know before they start?', Steps: 'What does someone do first, and how do they know it worked?', 'If It Goes Wrong': 'What are the two or three mistakes everyone makes?', 'What Next': 'Where do they go from here?' },
  treatment: { Logline: 'Who wants what, against what, and what happens if they fail?', 'The World': 'What are the rules here that the audience needs early?', Characters: 'Who are they, and what does each want from the others?', 'Act One': ACT, 'Act Two': ACT, 'Act Three': ACT, Tone: 'What should it feel like to watch?' },
  'series-bible': { Logline: 'Who wants what, against what, and what happens if they fail?', 'The World': 'What are the rules here that the audience needs early?', Characters: 'Who are they, and what does each want from the others?', 'The Pilot': 'What happens in the first episode, and what does it promise?', 'Season One': 'Where does everyone start and end the season?', 'Future Seasons': 'What keeps this going after the first question is answered?', 'Why Now': 'Why does this story belong to this moment, and to you?' },
  'podcast-episode': { 'Cold Open': 'What moment or question will make someone keep listening?', Intro: 'Who are you, and what will this episode give them?', Segment: 'What is the one thing this segment is for?', Outro: 'What should they remember, or do, when it ends?' },
  // THE EVERYDAY TEN (Dec 26; slice B, the load sheet word for word)
  speech: { Opening: 'What will make the room look up?', 'The Point': 'What is the one thing they should remember tomorrow?', 'The Story': 'What happened, and to whom, that shows it?', 'The Ask': 'What do you want them to do when they leave?', 'The Close': 'What line do you want to end on?' },
  toast: { 'Who You Are': 'How do you know them?', 'The Story': 'What is one story about them that only you can tell?', 'The Wish': 'What do you wish for them?' },
  eulogy: { 'Who They Were': 'Who were they, to the people who knew them best?', 'A Story': 'What is one small thing they did that was entirely them?', 'What They Leave': 'What will you still do because of them?', Goodbye: 'What would you say to them now?' },
  letter: { Letter: 'Who is it to, and what should they know when they put it down?' },
  recipe: { 'Yield and Time': 'How many does it feed, and how long does it take?', 'About It': 'Whose dish is it, and when do you make it?', Ingredients: 'What goes in, in the order you use it?', Steps: 'What does someone do first, and how do they know it worked?', Tips: 'What do you know about it that isn’t in the steps?' },
  song: {},   // the poet's rule: no questions, and known by its names still
  resume: { 'Name and Contact': 'What is your name, and how can they reach you?', Experience: 'What did you do there that wouldn’t have happened without you?', Education: 'What did you study, and where?', Skills: 'What can you do on your first day?' },
  'personal-statement': { Opening: 'What moment would you start with if you had only one?', 'What Happened': 'What did you do, in the order it happened?', 'What It Changed': 'What do you do differently because of it?', 'Why Here': 'Why this place, and why now?' },
  'book-review': { 'The Book': 'Which book (title, author, publisher, pages), and what is it about without giving away the end?', 'What It Tries to Do': 'What is the writer trying to do?', 'Does It Work': 'Where does it work, where doesn’t it, and which line shows it?', 'Who It’s For': 'Who should read it, and who shouldn’t?' },
  'fan-fiction': { 'Author’s Note': 'What does a reader need to know before they start?', Chapter: 'What does this chapter do that the original never did?' },
  // the seven we lacked (Dec 26)
  obituary: { 'The Announcement': 'Who has died, how old were they, and when and where?', 'Their Life': 'Where did they grow up, what did they do, and what did they love?', 'Those They Leave': 'Who survives them, and who went before them?', 'The Service': 'When and where will people gather, and where can gifts go?' },
  'business-plan': { Summary: 'What is the business, who is it for, and why will it work?', 'The Business': 'Who owns it and runs it, and where is it?', 'The Market': 'Who will buy, how many are there, and who else sells to them?', 'Products and Services': 'What do you sell, for how much, and what does it cost you?', 'Marketing and Sales': 'How will your first hundred customers hear of you?', Operations: 'What has to happen each day, and who does it?', Money: 'What does it cost to start, and when does it pay for itself?' },
  monologue: { Monologue: 'Who is speaking, to whom, and why now?' },
  sermon: { 'The Reading': 'Which passage is it, and what are its words?', 'The Way In': 'What will make them want to hear this today?', 'What It Meant': 'What is happening in the passage, and what did it mean then?', 'What It Asks of Us': 'What does it ask of these people this week?', 'To Carry Home': 'What is the one thing they should take home?' },
  'picture-book': { 'Opening Spreads': 'Who is it about, and what is an ordinary day for them?', 'The Want': 'What do they want, and what stands in the way?', 'Three Tries': 'What do they try, and how does each try go wrong?', 'The Turn': 'What do they do at last that only they would do?', 'The Last Page': 'Which page will a child ask to hear again?' },
  'wedding-vows': { 'How It Began': 'When did you first know it was them?', 'What I Love in You': 'What do they do on an ordinary day that you would miss most?', 'My Promises': 'What will you do for them, in words you can keep?' },
  'annotated-bibliography': { Source: 'What is its citation, what does it argue, and how will you use it?' },
};

/** THE NAMES THAT ARE FOR HER WHILE SHE WORKS: no reader of a letter, an essay or a news story sees them as headings. 'all' is the whole preset but its list of sources; the rest are named. A report's, a proposal's or a paper's names are its headings and print as ever. */
export const HER_NAMES: Readonly<Record<string, 'all' | readonly string[]>> = {
  'argumentative-essay': 'all', 'class-essay': 'all', 'literature-review': ['Theme'],
  memo: ['Header'], 'meeting-minutes': ['The Meeting'], 'decision-memo': ['Header'], 'grant-application': ['The Request'], explainer: ['Headline'], faq: ['Question'], 'cover-letter': 'all', 'press-release': ['Headline', 'Dateline and Lead', 'Body', 'Quote'],
  'blog-post': 'all', newsletter: 'all', 'news-story': 'all', feature: 'all', 'op-ed': 'all', profile: 'all', investigation: 'all', column: 'all',
  novel: ['Front Matter'], 'flash-fiction': 'all', poem: 'all', 'personal-essay': 'all', 'lyric-essay': 'all', 'collage-essay': 'all',
  // the everyday ten
  // names that are only numbers are ours to count with, not hers to show (Fable, Dec 27, 4:21); "Chapter 1", "Part One" and "Verse 2" print as they are
  'short-story': ['Part'], 'podcast-episode': ['Segment'], 'linked-stories': ['Story'], 'memoir-in-essays': ['Essay'],
  speech: 'all', toast: 'all', eulogy: 'all', letter: 'all', recipe: ['About It', 'Yield and Time'], resume: ['Name and Contact'], 'personal-statement': 'all', 'book-review': 'all',
  // the seven we lacked: a business plan's names are its headings
  obituary: 'all', monologue: 'all', sermon: 'all', 'picture-book': 'all', 'wedding-vows': 'all', 'annotated-bibliography': 'all',
};

const low = (name: string): string => name.replace(/\s+/g, ' ').trim().toLowerCase();
// a preset's names are matched with either apostrophe: ours are curly now (Fable, Dec 27, 3:45), and a Page made before keeps its straight one
const same = (name: string): string => low(name).replace(/’/g, "'");
/** A numbered run by its name alone: "Body 2" is a Body. */
const run = (name: string): string => same(name).replace(/ \d+$/, '');
/** Front and back matter, and the list of sources: every kind of Page has them, so they say nothing about this one. (An Abstract does.) */
const matter = (name: string): boolean => { const kind = specialOf({ id: '', name, template: null }); return (!!kind && kind !== 'abstract') || ['notes', 'heading block', '{sources}'].includes(low(name)); };
/** Nor does a book's plain Chapter, Part, Section or Story. */
const PLAIN: ReadonlySet<string> = new Set(['chapter', 'part', 'section', 'story', 'poem', 'part one', 'part two', 'part three']);
/** The presets made of plain names alone are known only while the Page holds nothing else: all of them, or (these two) a run of any length. */
const RUNS: ReadonlySet<string> = new Set(['lyric-essay', 'linked-stories', 'short-story']);
// Fan Fiction is known only while the Page holds no more Sections than it made: a novel of hers with an Author's Note and its chapters is not to be asked what they do that "the original" never did
const AS_MADE: ReadonlySet<string> = new Set(['fan-fiction']);

interface Known { id: string; type: PageType | undefined; full: ReadonlySet<string>; runs: ReadonlySet<string>; telling: ReadonlySet<string> }
const knownOf = (p: (typeof PRESETS)[number]): Known => {
  const names = [...new Set([...p.parts, ...Object.values(p.variants ?? {}).flat()])].filter((n) => !matter(n));
  return { id: p.id, type: PRESET_TYPE[p.id], full: new Set(names.map(same)), runs: new Set(names.map(run)), telling: new Set(names.map(run).filter((n) => !PLAIN.has(n))) };
};
let known: Known[] | null = null;
const presets = (): Known[] => (known ??= PRESETS.filter((p) => p.kind === 'standard' && (SECTION_ASKS[p.id] || HER_NAMES[p.id])).map(knownOf));

/** The preset whose Sections these are, by their names; null when too few are left to tell, or two fit alike. `type` is the Page's own (null: none chosen yet). */
export function presetOfNames(names: readonly string[], type: PageType | null): string | null {
  return fitOf(names, type, presets());
}

// the screen's kinds: television's acts and a film's share words ("Act One"), so they are told apart by the same fit
const FILMS: ReadonlySet<string> = new Set(['screenplay-feature', 'short-film']), EPISODES: ReadonlySet<string> = new Set(['tv-half-hour', 'tv-hour']);
let screen: Known[] | null = null;
/** Are these a film's Sections, by their names? A film's script runs on, with no new sheet at a Section (Fable, Dec 27); television keeps a sheet at each act. Too few to tell, or two that fit alike: no. */
export function isFilmByNames(names: readonly string[]): boolean {
  const id = screenKind(names);
  return !!id && FILMS.has(id);
}
/** A television episode's Sections, told the same way: each says its own name at its head and END OF it at its foot. */
export function isEpisodeByNames(names: readonly string[]): boolean {
  const id = screenKind(names);
  return !!id && EPISODES.has(id);
}
const screenKind = (names: readonly string[]): string | null => fitOf(names, null, (screen ??= PRESETS.filter((p) => FILMS.has(p.id) || EPISODES.has(p.id)).map(knownOf)));

function fitOf(names: readonly string[], type: PageType | null, among: readonly Known[]): string | null {
  const hers = names.filter((n) => n.trim() && !matter(n)).map(same);
  if (!hers.length) return null;
  const plain = hers.map(run), said = new Set(plain);   // each of her names is read once, however many kinds of piece it is held against: a book of 480 lines asked 238,000 times as Export opened (fix-press-work W3)
  const fits: { id: string; hit: number; part: number }[] = [];
  for (const p of among) {
    if (type && type !== 'blank' && p.type !== type && p.type !== 'blank') continue;
    if (AS_MADE.has(p.id) && hers.length > p.full.size) continue;
    const inside = plain.filter((n) => p.runs.has(n)).length;
    if (p.telling.size) {
      // at least two of its own names (or its only one), half of them or more, and half of hers or more
      const hit = [...p.telling].filter((n) => said.has(n)).length, part = hit / p.telling.size;
      if ((hit > 1 || hit === p.telling.size) && part >= 0.5 && inside / hers.length >= 0.5) fits.push({ id: p.id, hit, part });
    } else if (inside === hers.length && (RUNS.has(p.id) ? hers.length > 1 && hers.every((n) => / \d+$/.test(n)) : hers.length === p.full.size && hers.every((n) => p.full.has(n)))) fits.push({ id: p.id, hit: inside, part: 1 });
  }
  fits.sort((a, b) => b.hit - a.hit || b.part - a.part);
  return fits.length && !(fits[1] && fits[1].hit === fits[0]!.hit && fits[1].part === fits[0]!.part) ? fits[0]!.id : null;
}

/** The question an empty Section of this name shows in this Page, or none. */
export function askOf(names: readonly string[], type: PageType | null, name: string): string | null {
  const id = name.trim() ? presetOfNames(names, type) : null, asks = id ? SECTION_ASKS[id] : undefined;
  if (!asks) return null;
  const all = Object.keys(asks), hit = all.find((k) => same(k) === same(name)) ?? all.find((k) => same(k) === run(name));
  return hit ? asks[hit]! : null;
}

/** A Poetry Collection's own "Poem 1" to "Poem 5", and a "Poem": never the title of a poem (Fable, Dec 26, 11:52 am). Known by the name alone, since hers stand among them as soon as she has written two. */
export const POEM_N = /^poem(?: \d+)?$/i;
/** The names (in lower case) this Page's files leave out until she asks for them: a preset's working names, as it made them. */
export function herNames(names: readonly string[], type: PageType | null): ReadonlySet<string> {
  const id = presetOfNames(names, type), which = id ? HER_NAMES[id] : undefined, p = which ? presets().find((x) => x.id === id) : undefined;
  if (type === 'poem' && (!which || !p)) return new Set(names.map(low).filter((n) => POEM_N.test(n)));
  if (!which || !p) return new Set();
  const few = which === 'all' ? null : new Set(which.map(same));
  return new Set(names.map(low).filter((n) => n && !matter(n) && (few ? few.has(run(n)) : p.runs.has(run(n)))));
}

/** A count of ours that takes HER title (a FAQ's "Question 1", Linked Stories' "Story 1", a Memoir in Essays' "Essay 1"): what she types first is its heading, and the list, the contents and the files call it by it (Fable, Dec 27, 4:05 and 4:21). */
const TITLED: Readonly<Record<string, string>> = { faq: 'question', 'linked-stories': 'story', 'memoir-in-essays': 'essay' };
export const takesHerTitle = (names: readonly string[], type: PageType | null, name: string): boolean => / \d+$/.test(low(name)) && TITLED[presetOfNames(names, type) ?? ''] === run(name);

/** Are this Page's Sections ones whose breaks are the form (a Short Story's Parts, a Lyric or Collage Essay)? Their names stay hers, so a file sets them apart instead (Fable, Dec 27, 4:21; the export reads this). */
const BROKEN: ReadonlySet<string> = new Set(['short-story', 'lyric-essay', 'collage-essay', 'podcast-episode']);   // (a podcast's Segments are only numbers too, and a host reads by them)
export const breaksBetween = (names: readonly string[], type: PageType | null): boolean => BROKEN.has(presetOfNames(names, type) ?? '');

/** AN ANNOTATED BIBLIOGRAPHY'S SOURCES, by the names the preset gave them (Fable, Dec 27, 5:30: "the source hanging, its note set in under it"): asked of one Section's name. Nothing is stored. */
export function sourcesOf(names: readonly string[], type: PageType | null): (name: string) => boolean {
  const on = presetOfNames(names, type) === 'annotated-bibliography';
  return (name) => on && run(name) === 'source';
}

/** Are her first words in this Section set as its heading? A Headline, a Resume's first Section (her name), and every Section that takes her title. */
export const isHeadline = (names: readonly string[], type: PageType | null, name: string): boolean => herNames(names, type).has(low(name))
  && (low(name) === 'headline' || takesHerTitle(names, type, name) || (low(name) === 'name and contact' && presetOfNames(names, type) === 'resume'));
