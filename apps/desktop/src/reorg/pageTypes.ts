import { readLead, readMarks } from '../store/markRuns';
import { markersIn, readNotes } from './footnotes';
import type { FamilyId } from './doors/doorData';
import type { LensId } from './backMenu/feedbackLenses';

// MENUS BY TYPE OF PAGE, THE TABLE (Nick ruled Dec 22, 12:06 pm: "M1-M4: Defaulted M5-6: yes"; Fable's review menus-by-page-type-dec22.md, sections 3, 5 and 6; her order of 12:15 pm). PURE: a Page's facts in; its type, its middle tab, the rows its Text tab
// hides, the questions its Feedback hides and the shelf its Plan presets open at, out. Nothing here reads or writes anything of hers, and no screen asks it yet: this is the table the screens will read. Browserless: scripts/harness/page-types-unit-dec22.mjs.
//
// THE TYPE is one of seven. Where it is KEPT: `docSettings.menuType`, never `projects.kind` (Fable, Dec 22, 12:45 pm; a Page with no Doc record keeps it in its `pageSettings`, as the style guide does). This file reads nothing: menusFor takes the type as a fact, `menuType`. A Page with no (valid) type keeps today's
// menus, whatever else is stored: a project's `kind` is never read here. A real script Page (pageType 'script') is a script by its structure; a Board is never typed.
export type PageType = 'blank' | 'story' | 'script' | 'poem' | 'paper' | 'work' | 'article';
export const PAGE_TYPES: readonly PageType[] = ['blank', 'story', 'script', 'poem', 'paper', 'work', 'article'];
/** The types she may choose for an ordinary Page: a script is not chosen, it is a different kind of Page (pageType 'script'). */
const CHOSEN: readonly PageType[] = ['blank', 'story', 'poem', 'paper', 'work', 'article'];

/** The middle tab of the Front menu: Ink today; Names and Figures are the ruled replacements; 'none' is a script's today (no Ink tab). */
export type MiddleTab = 'ink' | 'names' | 'figures' | 'none';
/** A tab that may be BUILT: Names is two jobs (a script's lists need nothing new; a story's need the People and Places Cards), so each is its own key. */
export type TabKey = 'ink' | 'names-script' | 'names-story' | 'figures';
export const BUILT_TODAY: ReadonlySet<TabKey> = new Set<TabKey>(['ink', 'names-script', 'names-story', 'figures']);   // FIGURES is built (INK, Dec 23, tip 1b: reorg/FiguresTab.tsx)

/** THE SWAPPED MIDDLE TAB (S1: Nick said yes, Dec 22, 3:53 pm; Fable's 3:56 pm). On an ordinary Page she may pick any built tab at the head of Sections; the Page remembers it, kept beside the type (`docSettings.menuType`; a Page with no Doc record keeps it in its `pageSettings`) and ABSENT when it is the type's own. This file reads and writes nothing: the facts say what she picked, and `middleTabToKeep` says what to store. A script has no tab to swap; a Board and an untyped Page keep today's. */
export type MiddleChoice = 'ink' | 'names' | 'figures';
const CHOICES: readonly MiddleChoice[] = ['ink', 'names', 'figures'];
/** Names on an ordinary Page is the story's (the script's lists need nothing new, and are a script's own). */
const keyOf = (c: MiddleChoice): TabKey => (c === 'names' ? 'names-story' : c);

/** TODAY'S WHOLE LIST of the Text tab's tools, one per button (the alignment trio is one tool: no type hides it). Each is, on every typed Page, out front, in More, or behind the eye: exactly one. */
export type Tool =
  | 'bold' | 'italic' | 'underline' | 'strike' | 'superscript' | 'subscript' | 'heading' | 'headingSteps' | 'spacing' | 'bullets' | 'numbers' | 'quote' | 'indent' | 'outdent' | 'align' | 'footnote' | 'endnote' | 'symbols' | 'font'
  // a type's own: line spacing (a Poem's), the style guide (a Paper's and an Article's), and a script's Elements and Tags
  | 'lineSpacing' | 'styleGuide' | 'elements' | 'tags';
/** TODAY'S WHOLE LIST, with the two the review adds to every ordinary type: Numbers (a tool of its own beside Bullets: having used one never brings back the other) and the Font box. */
export const TOOLS: readonly Tool[] = ['bold', 'italic', 'underline', 'strike', 'superscript', 'subscript', 'heading', 'headingSteps', 'spacing', 'bullets', 'numbers', 'quote', 'indent', 'outdent', 'align', 'footnote', 'endnote', 'symbols', 'font'];
/** Every action the formatter knows (store/draftFormat.ts FormatAction), as the tool it is: the check reads the union and fails on an action with no tool here. The symbols are a picker: its one action is the ⁂, a scene break put on a line of its own (EXPORT, Dec 25). */
export const TOOL_OF_ACTION: Readonly<Record<string, Tool>> = {
  bold: 'bold', italic: 'italic', underline: 'underline', strike: 'strike', sup: 'superscript', sub: 'subscript', heading: 'heading', 'heading-up': 'headingSteps', 'heading-down': 'headingSteps', spacing: 'spacing',
  para: 'heading', h1: 'heading', h2: 'heading', h3: 'heading', bullet: 'bullets', 'bullet-circle': 'bullets', 'bullet-square': 'bullets', 'bullet-dash': 'bullets', 'bullet-arrow': 'bullets', 'bullet-tick': 'bullets',
  number: 'numbers', 'number-paren': 'numbers', 'number-lower-alpha': 'numbers', 'number-upper-alpha': 'numbers', 'number-lower-roman': 'numbers', 'number-upper-roman': 'numbers', 'number-outline': 'numbers', 'list-start-up': 'numbers', 'list-start-down': 'numbers', 'list-carry': 'numbers', quote: 'quote', indent: 'indent', outdent: 'outdent',
  'block-indent': 'indent', 'block-outdent': 'outdent', 'align-left': 'align', 'align-center': 'align', 'align-right': 'align', footnote: 'footnote', endnote: 'endnote', 'scene-break': 'symbols',
  clear: 'bold',   // Clear Formatting stands wherever Bold does (Nick, Dec 30: what else a writer reaches for in the Text menu)
};
/** WHAT IS OUT FRONT AND WHAT IS IN MORE, TYPE BY TYPE (Fable's round 2, Dec 22, 4:21 pm, section 3: "out front, in this order"). Out front is a list of GROUPS, in order (a row of buttons breaks between groups, never inside one); More is a list; what a type HIDES is its rows (below); every tool of the type is in exactly one of the three. Paragraph (the box) and H1 H2 H3 are the one `heading` tool: its look is the type's (`headingLook`). A kept tool (one she has used on the Page) stands out front in a group of its own at the end. */
export interface Layout { front: readonly (readonly Tool[])[]; more: readonly Tool[]; headingLook: 'box' | 'buttons' }
export const LAYOUT: Readonly<Record<PageType, Layout>> = {
  // not given in round 2: today's menus, with Numbers beside Bullets and the Font box first
  blank: { front: [['font'], ['heading'], ['bold', 'italic', 'underline'], ['bullets'], ['numbers'], ['quote'], ['indent', 'outdent'], ['align'], ['superscript'], ['subscript'], ['footnote']], more: ['strike', 'spacing', 'headingSteps', 'endnote', 'symbols'], headingLook: 'box' },
  story: { front: [['font'], ['heading'], ['bold', 'italic', 'underline'], ['quote'], ['align'], ['indent', 'outdent']], more: ['strike', 'spacing', 'headingSteps', 'symbols'], headingLook: 'box' },
  script: { front: [['elements'], ['tags']], more: [], headingLook: 'box' },
  poem: { front: [['align'], ['indent', 'outdent'], ['lineSpacing'], ['font'], ['bold', 'italic', 'underline']], more: ['strike', 'quote', 'spacing', 'headingSteps', 'symbols'], headingLook: 'box' },
  paper: { front: [['styleGuide'], ['footnote'], ['endnote'], ['bold', 'italic', 'underline'], ['quote'], ['superscript'], ['subscript'], ['heading'], ['bullets'], ['numbers'], ['indent', 'outdent'], ['align'], ['font']], more: ['spacing', 'headingSteps', 'symbols'], headingLook: 'box' },
  work: { front: [['bullets'], ['numbers'], ['indent', 'outdent'], ['heading'], ['bold', 'italic', 'underline', 'strike'], ['quote'], ['align'], ['superscript'], ['subscript'], ['footnote'], ['font']], more: ['endnote', 'spacing', 'headingSteps', 'symbols'], headingLook: 'buttons' },
  article: { front: [['styleGuide'], ['heading'], ['quote'], ['bold', 'italic', 'underline', 'strike'], ['bullets'], ['numbers'], ['align'], ['font']], more: ['footnote', 'endnote', 'spacing', 'headingSteps', 'symbols'], headingLook: 'buttons' },
};

/** THE SIX PLACES AND THE WORD EACH TYPE GIVES THEM (round 2, section 2). The places never move and keep their jobs; only the word changes. T1 to T4 are WITH NICK: build with these as keys, and turn them on with his answer (`TAB_WORDS_RULED`). A tab whose new inside is not built keeps what it holds today under the new word. */
export interface TabWords { text: string; middle: string; parts: string; plan: string; gathered: string; feedback: string }
export const TAB_WORDS_RULED = true;   // Nick, Dec 22, 8:25 pm: "T2-T6: Default", and the Back menu's tabs for a script; Fable's 8:26 pm: turn the words on
/** THE WORDS THAT ARE BUILT (Fable, Dec 22, 8:26 pm): "A tab whose inside isn't built keeps what it holds, under the word of what it holds: a paper's middle tab says Ink until Figures stands, a story's says Ink until Names does." A word is shown only when the tab behind it holds what the word promises. Scenes and Structure are the same Sections and the same Plan under the script's own word, so they stand; the rest wait for the lane that builds their inside, and each lane flips ITS word here in its own tip: Names (TUTOR-B), Figures (INK, Marks and Figures), Elements (TUTOR-B; the word also waits for Nick: he has asked whether it is the trade's own), Style (POLISH), Story Bible (PRESETS-B), Sources (TRUST). */
// STYLE IS ON (Fable, Dec 22, 11:02 pm: the typed tab is built, so a Paper's and an Article's first tab says it)
// STORY BIBLE IS BUILT (reorg/StoryBible.tsx; PRESETS-B, Dec 23): a script's second Back tab says it
// NAMES IS BUILT for both (reorg/ScriptNamesTab.tsx, reorg/StoryNamesTab.tsx; PRESETS-B, Dec 23)
// SOURCES IS BUILT (reorg/backMenu/CiteSources.tsx; TRUST, Dec 23): a paper's gathered tab says it
// FIGURES IS BUILT (reorg/FiguresTab.tsx; INK, Dec 23): a paper's, a work's and an article's middle tab says it
export const WORDS_BUILT: ReadonlySet<string> = new Set(['Elements', 'Names', 'Scenes', 'Structure', 'Style', 'Story Bible', 'Sources', 'Figures']);
const STD_WORDS: TabWords = { text: 'Text', middle: 'Ink', parts: 'Sections', plan: 'Plan', gathered: 'Notes', feedback: 'Feedback' };
export const TAB_WORDS: Readonly<Record<PageType, TabWords>> = {
  blank: STD_WORDS,
  poem: STD_WORDS,
  story: { ...STD_WORDS, middle: 'Names' },
  script: { text: 'Elements', middle: 'Names', parts: 'Scenes', plan: 'Structure', gathered: 'Story Bible', feedback: 'Feedback' },
  paper: { ...STD_WORDS, text: 'Style', middle: 'Figures', gathered: 'Sources' },
  work: { ...STD_WORDS, middle: 'Figures' },
  article: { ...STD_WORDS, text: 'Style', middle: 'Figures' },
};

/** The rows a type may hide, as the unit the words can show she has used; each brings back the buttons it names (Footnote brings Endnote, Indent brings Outdent: the eye counts BUTTONS). */
export type HideRow = 'bullets' | 'numbers' | 'heading' | 'indent' | 'strike' | 'superscript' | 'subscript' | 'footnote';
const BUTTONS: Readonly<Record<HideRow, readonly Tool[]>> = {
  bullets: ['bullets'], numbers: ['numbers'], heading: ['heading'], indent: ['indent', 'outdent'], strike: ['strike'], superscript: ['superscript'], subscript: ['subscript'], footnote: ['footnote', 'endnote'],
};

/** Every preset by id: the review's section 3 exactly, then the everyday ten as their brief sorts them. */
export const PRESET_TYPE: Readonly<Record<string, PageType>> = {
  'personal-essay': 'blank', 'lyric-essay': 'blank', 'collage-essay': 'blank',
  'poem': 'poem', 'poetry-collection': 'poem',
  'screenplay-feature': 'script', 'tv-half-hour': 'script', 'tv-hour': 'script', 'short-film': 'script', 'stage-play': 'script', 'one-act-play': 'script', 'ten-minute-play': 'script',
  'short-story': 'story', 'novel': 'story', 'novella': 'story', 'flash-fiction': 'story', 'linked-stories': 'story', 'memoir': 'story', 'memoir-in-essays': 'story', 'treatment': 'story', 'series-bible': 'story',
  'podcast-episode': 'story', 'session-notes': 'story',
  'class-essay': 'paper', 'argumentative-essay': 'paper', 'academic-research': 'paper', 'literature-review': 'paper', 'thesis-or-dissertation': 'paper', 'lab-report': 'paper', 'research-proposal': 'paper',
  'lesson-plan': 'paper', 'nonfiction-book': 'paper',
  'memo': 'work', 'report': 'work', 'proposal': 'work', 'meeting-minutes': 'work', 'one-pager': 'work', 'decision-memo': 'work', 'product-spec': 'work', 'status-update': 'work', 'how-to-guide': 'work',
  'grant-application': 'work', 'case-study': 'work', 'cover-letter': 'work', 'bio': 'work', 'project-brief': 'work', 'press-release': 'work', 'faq': 'work', 'nonfiction-book-proposal': 'work',
  'blog-post': 'article', 'newsletter': 'article', 'news-story': 'article', 'feature': 'article', 'op-ed': 'article', 'profile': 'article', 'explainer': 'article', 'investigation': 'article', 'column': 'article',
  // the everyday ten (Dec 26)
  'speech': 'blank', 'toast': 'blank', 'eulogy': 'blank', 'letter': 'blank', 'recipe': 'blank', 'song': 'poem', 'resume': 'work', 'personal-statement': 'blank', 'book-review': 'article', 'fan-fiction': 'story',
  'obituary': 'blank', 'business-plan': 'work', 'monologue': 'blank', 'sermon': 'blank', 'picture-book': 'story', 'wedding-vows': 'blank', 'annotated-bibliography': 'paper',
};

export interface Rule { tab: TabKey; rows: readonly HideRow[]; questions: readonly LensId[]; shelf: FamilyId | null }
// the review's section 5, as Fable corrected it at 12:45 pm: strikethrough is in More on every type (so no type hides it), and the bullets stay hidden on a Paper in this line until Nick answers (the Wrizors keep them). Greyed rows ("Set by APA") are the style guide's.
export const RULES: Readonly<Record<PageType, Rule>> = {
  blank: { tab: 'ink', rows: [], questions: [], shelf: null },
  story: { tab: 'names-story', rows: ['bullets', 'numbers', 'footnote', 'subscript', 'superscript'], questions: ['citations'], shelf: 'fiction' },
  script: { tab: 'names-script', rows: [], questions: [], shelf: 'script' },
  poem: { tab: 'ink', rows: ['bullets', 'numbers', 'footnote', 'heading', 'subscript', 'superscript'], questions: ['citations', 'punctuation'], shelf: 'poetry' },
  // round 2 (Nick: "Bullets stay on a Paper"): a Paper hides strikethrough and keeps its bullets
  paper: { tab: 'figures', rows: ['strike'], questions: [], shelf: 'academic' },
  work: { tab: 'figures', rows: [], questions: ['citations'], shelf: 'business' },
  article: { tab: 'figures', rows: ['indent', 'subscript', 'superscript'], questions: [], shelf: 'journalism' },
};

export interface PageFacts {
  /** the Page's structure (JournalEntry.pageType): 'script' makes a script, 'board' is never typed */
  pageType?: string | null;
  /** the type she chose (not read from anywhere here: the caller says it) */
  menuType?: string | null;
  /** the middle tab she swapped to (S1), as stored beside the type: absent when it is the type's own. Anything that is not one of the three tabs is no choice. */
  middleTab?: string | null;
  /** the words of EVERY Section of the Page (a Doc's Sections, in any order): "used" means anywhere in the Page. Read when the menu opens, never on a key. */
  texts?: readonly string[];
  /** the Page carries ink (strokes) in any Section */
  hasInk?: boolean;
}

export interface PageMenus {
  type: PageType | null;
  middle: MiddleTab;
  /** the Text tab's tools that are hidden behind the eye: the type's, less every one she has already used; null for an untyped Page (today's menus, untouched) */
  hiddenTools: Tool[];
  /** out front, and in More: with hiddenTools, every tool exactly once; null for an untyped Page */
  front: Tool[] | null;
  more: Tool[] | null;
  /** the Feedback questions that are hidden (the eye of that tab) */
  hiddenQuestions: LensId[];
  /** the shelf of the Plan's presets the Plan opens at; null = today's */
  planShelf: FamilyId | null;
  /** tools the type would hide that stay because she has used them (PROMISE 1) */
  keptTools: Tool[];
  /** ink is on the Page and the type would have swapped the Ink tab out: it stays (PROMISE 1) */
  keptInk: boolean;
  /** each eye counts and opens its OWN tab: the Text eye is how many buttons come back (none = no eye), the Feedback eye how many questions */
  eye: { text: number; feedback: number };
  /** the tools list is null for an untyped Page: kept as one name so a screen reads one shape */
  tools: Tool[] | null;
  /** her swap is in force: the middle tab is the one she picked, not the type's own */
  swapped: boolean;
  /** `front` as the groups it breaks between (a row of buttons never breaks inside one); null for an untyped Page */
  frontGroups: Tool[][] | null;
  /** the one heading tool, drawn as the Paragraph box or as H1 H2 H3 buttons */
  headingLook: 'box' | 'buttons';
  /** the six places' words for the type (T1 to T4 are Nick's: a screen shows them only when TAB_WORDS_RULED); null for an untyped Page */
  words: TabWords | null;
}

/** The tab a Page has today, before any of this: Ink, and a real script has none. */
const todayMiddle = (type: PageType | null): MiddleTab => (type === 'script' ? 'none' : 'ink');
const shown = (tab: TabKey): MiddleTab => (tab === 'names-script' || tab === 'names-story' ? 'names' : tab);

/** The type a Page IS, by the table's own rule: a Page whose structure is a script is a script whatever its Doc keeps (a real screenplay stores no type), a Board has none, and any other has the one she chose. Exported: the one reader of it (docSettings.menuTypeOf) and the unit. */
export function typeOf(facts: PageFacts): PageType | null {
  if (facts.pageType === 'board') return null;
  if (facts.pageType === 'script') return 'script';
  return CHOSEN.includes(facts.menuType as PageType) ? (facts.menuType as PageType) : null;
}

/** The tab she picked, when it is a real one, on an ordinary Page. The type's own is kept only where ink would otherwise hold the middle (middleTabToKeep), and is a pick like any other. */
function chosenTab(facts: PageFacts, type: PageType | null): MiddleChoice | null {
  const tab = facts.middleTab as MiddleChoice;
  if (type ? type !== 'script' && CHOSEN.includes(type) && CHOICES.includes(tab) : facts.pageType !== 'board' && CHOICES.includes(tab)) return tab;   // (a Page with no type picks one too: Fable, Dec 26)
  return null;
}

/** What to keep when she picks a tab: null (absent) when it is no tab, a Page that has no ordinary type, or the type's own on a Page with no ink. On a Page with ink her pick of the type's own is kept too, or the ink would take the middle back. */
export function middleTabToKeep(type: PageType | null, choice: unknown, hasInk = false): MiddleChoice | null {
  if (type && (type === 'script' || !CHOSEN.includes(type))) return null;
  if (!CHOICES.includes(choice as MiddleChoice)) return null;
  if (!type) return choice === 'ink' ? null : (choice as MiddleChoice);   // a Page with no type has Ink for its own
  if (choice === shown(RULES[type].tab) && !hasInk) return null;
  return choice as MiddleChoice;
}

/** The tabs Page Settings offers on an ordinary Page: Ink always, and each tab that is built. Nothing on a script. A Page with no type yet is offered them too (Fable, Dec 26: a table or a picture was out of reach on every new Page). */
export function middleChoicesFor(type: PageType | null, built: ReadonlySet<TabKey> = BUILT_TODAY): MiddleChoice[] {
  if (type && (type === 'script' || !CHOSEN.includes(type))) return [];
  return CHOICES.filter((c) => c === 'ink' || built.has(keyOf(c)));
}

/** Every hideable row the words of the Page already use, anywhere in it: read with the app's own readers (markRuns, footnotes), so a typed `*` or an escaped `^` is not a use. */
export function usedRows(texts: readonly string[]): Set<HideRow> {
  const known = READ.get(texts);
  if (known) return new Set(known);
  const used = new Set<HideRow>();
  for (const text of texts) {
    const { body, notes } = readNotes(text);
    if (notes.length > 0 || markersIn(body).length > 0) used.add('footnote');
    for (const line of text.split('\n')) {
      for (const t of readLead(line, { numbers: true }).tokens) {
        if (t.kind === 'bullet' || t.kind === 'bullet-circle' || t.kind === 'bullet-square') used.add('bullets');
        else if (t.kind === 'number') used.add('numbers');
        else if (t.kind === 'heading') used.add('heading');
        else if (t.kind === 'tab' || t.kind === 'block') used.add('indent');
      }
      for (const r of readMarks(line)) {
        if (r.kind === 'strike') used.add('strike');
        else if (r.kind === 'sup') used.add('superscript');
        else if (r.kind === 'sub') used.add('subscript');
      }
    }
  }
  READ.set(texts, used);
  return new Set(used);
}
/** What one reading of her words found, kept with that reading: the menus ask at every key, and her words are read again only when a new reading is handed in (reorg/TypedTextTab.tsx). */
const READ = new WeakMap<readonly string[], ReadonlySet<HideRow>>();

/** The menus of a Page. `built` is the tabs that exist yet: a middle tab that is not built leaves today's where it is, so nobody loses a tab and finds an empty space. */
export function menusFor(facts: PageFacts, built: ReadonlySet<TabKey> = BUILT_TODAY, rules: Readonly<Record<PageType, Rule>> = RULES): PageMenus {
  const type = typeOf(facts);
  const bare = type ? null : chosenTab(facts, null), stands = bare !== null && bare !== 'ink' && built.has(keyOf(bare));
  if (!type) return { type: null, middle: stands ? shown(keyOf(bare)) : 'ink', hiddenTools: [], front: null, more: null, hiddenQuestions: [], planShelf: null, keptTools: [], keptInk: false, eye: { text: 0, feedback: 0 }, tools: null, swapped: stands, frontGroups: null, headingLook: 'box', words: null };
  const rule = rules[type];
  const used = usedRows(facts.texts ?? []);
  const keepInk = facts.hasInk === true;
  const hiddenRowList = rule.rows.filter((r) => !used.has(r));
  const keptRowList = rule.rows.filter((r) => used.has(r));
  const hiddenTools = hiddenRowList.flatMap((r) => BUTTONS[r]);
  const keptTools = keptRowList.flatMap((r) => BUTTONS[r]);
  const layout = LAYOUT[type];
  // a tool she has used stays out front, in a group of its own at the end (it is not hidden, and the type does not put it out front or in More itself)
  const frontGroups: Tool[][] = [...layout.front.map((g) => [...g]), ...(keptTools.length ? [[...keptTools]] : [])];
  const front = frontGroups.flat();
  const more = [...layout.more];
  const target = rule.tab;
  const swapsInk = target !== 'ink' && type !== 'script';
  const picked = chosenTab(facts, type);
  const taken = picked !== null && built.has(keyOf(picked));
  let middle: MiddleTab;
  let kept = false;
  // HER PICK STANDS, ink or no ink (Fable, Dec 23, 8:53 am: PROMISE 1 is that nothing is taken from her without her asking, and this is her asking). With no pick, ink on the Page keeps Ink: that is where such a Page starts.
  if (taken) middle = picked as MiddleTab;
  else if (swapsInk && keepInk) { middle = 'ink'; kept = true; }
  else middle = built.has(target) ? shown(target) : todayMiddle(type);
  return { type, middle, hiddenTools, front, more, hiddenQuestions: [...rule.questions], planShelf: rule.shelf, keptTools, keptInk: kept, eye: { text: hiddenTools.length, feedback: rule.questions.length }, tools: [...front, ...more, ...hiddenTools], swapped: taken && picked !== shown(target), frontGroups, headingLook: layout.headingLook, words: TAB_WORDS[type] };
}

/** THE ONE FUNCTION a tab asks for its word (every host, and every line that NAMES a tab): the type's word for the place when the words are ruled, the word's inside is built and it is not the standard word; null otherwise, and the host keeps its own word (its theme's, its language's). A Page with no type changes nothing. */
export function tabWordFor(type: string | null | undefined, place: keyof TabWords, built: ReadonlySet<string> = WORDS_BUILT): string | null {
  if (!TAB_WORDS_RULED || !type || !(type in TAB_WORDS)) return null;
  const word = TAB_WORDS[type as PageType][place];
  return word === STD_WORDS[place] || !built.has(word) ? null : word;
}
