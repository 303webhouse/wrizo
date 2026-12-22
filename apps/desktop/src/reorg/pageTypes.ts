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
export const BUILT_TODAY: ReadonlySet<TabKey> = new Set<TabKey>(['ink']);

/** THE SWAPPED MIDDLE TAB (S1: Nick said yes, Dec 22, 3:53 pm; Fable's 3:56 pm). On an ordinary Page she may pick any built tab at the head of Sections; the Page remembers it, kept beside the type (`docSettings.menuType`; a Page with no Doc record keeps it in its `pageSettings`) and ABSENT when it is the type's own. This file reads and writes nothing: the facts say what she picked, and `middleTabToKeep` says what to store. A script has no tab to swap; a Board and an untyped Page keep today's. */
export type MiddleChoice = 'ink' | 'names' | 'figures';
const CHOICES: readonly MiddleChoice[] = ['ink', 'names', 'figures'];
/** Names on an ordinary Page is the story's (the script's lists need nothing new, and are a script's own). */
const keyOf = (c: MiddleChoice): TabKey => (c === 'names' ? 'names-story' : c);

/** TODAY'S WHOLE LIST of the Text tab's tools, one per button (the alignment trio is one tool: no type hides it). Each is, on every typed Page, out front, in More, or behind the eye: exactly one. */
export type Tool =
  | 'bold' | 'italic' | 'underline' | 'strike' | 'superscript' | 'subscript' | 'heading' | 'headingSteps' | 'spacing' | 'bullets' | 'quote' | 'indent' | 'outdent' | 'align' | 'footnote' | 'endnote' | 'symbols';
export const TOOLS: readonly Tool[] = ['bold', 'italic', 'underline', 'strike', 'superscript', 'subscript', 'heading', 'headingSteps', 'spacing', 'bullets', 'quote', 'indent', 'outdent', 'align', 'footnote', 'endnote', 'symbols'];
/** Every action the formatter knows (store/draftFormat.ts FormatAction), as the tool it is: the check reads the union and fails on an action with no tool here. The symbols are a picker, not an action: they are in TOOLS and in no action. */
export const TOOL_OF_ACTION: Readonly<Record<string, Tool>> = {
  bold: 'bold', italic: 'italic', underline: 'underline', strike: 'strike', sup: 'superscript', sub: 'subscript', heading: 'heading', 'heading-up': 'headingSteps', 'heading-down': 'headingSteps', spacing: 'spacing',
  para: 'heading', h1: 'heading', h2: 'heading', h3: 'heading', bullet: 'bullets', 'bullet-circle': 'bullets', 'bullet-square': 'bullets', quote: 'quote', indent: 'indent', outdent: 'outdent',
  'block-indent': 'indent', 'block-outdent': 'outdent', 'align-left': 'align', 'align-center': 'align', 'align-right': 'align', footnote: 'footnote', endnote: 'endnote',
};
/** In More on every type that does not hide it (Fable, Dec 22, 12:45 pm, 4: "a tool that isn't out front and isn't hidden sits in More"; 1:35 pm: strikethrough is a row a type CAN hide, and sits in More wherever none does: today none does). */
const MORE_ALWAYS: readonly Tool[] = ['strike', 'spacing', 'endnote', 'symbols', 'headingSteps'];

/** The rows a type may hide, as the unit the words can show she has used; each brings back the buttons it names (Footnote brings Endnote, Indent brings Outdent: the eye counts BUTTONS). */
export type HideRow = 'bullets' | 'heading' | 'indent' | 'strike' | 'superscript' | 'subscript' | 'footnote';
const BUTTONS: Readonly<Record<HideRow, readonly Tool[]>> = {
  bullets: ['bullets'], heading: ['heading'], indent: ['indent', 'outdent'], strike: ['strike'], superscript: ['superscript'], subscript: ['subscript'], footnote: ['footnote', 'endnote'],
};

/** The 55 presets by id: the review's section 3, exactly. */
export const PRESET_TYPE: Readonly<Record<string, PageType>> = {
  'personal-essay': 'blank', 'lyric-essay': 'blank', 'collage-essay': 'blank',
  'poem': 'poem', 'poetry-collection': 'poem',
  'screenplay-feature': 'script', 'tv-half-hour': 'script', 'tv-hour': 'script', 'short-film': 'script',
  'short-story': 'story', 'novel': 'story', 'novella': 'story', 'flash-fiction': 'story', 'linked-stories': 'story', 'memoir': 'story', 'memoir-in-essays': 'story', 'treatment': 'story', 'series-bible': 'story',
  'podcast-episode': 'story', 'session-notes': 'story',
  'class-essay': 'paper', 'argumentative-essay': 'paper', 'academic-research': 'paper', 'literature-review': 'paper', 'thesis-or-dissertation': 'paper', 'lab-report': 'paper', 'research-proposal': 'paper',
  'lesson-plan': 'paper', 'nonfiction-book': 'paper',
  'memo': 'work', 'report': 'work', 'proposal': 'work', 'meeting-minutes': 'work', 'one-pager': 'work', 'decision-memo': 'work', 'product-spec': 'work', 'status-update': 'work', 'how-to-guide': 'work',
  'grant-application': 'work', 'case-study': 'work', 'cover-letter': 'work', 'bio': 'work', 'project-brief': 'work', 'press-release': 'work', 'faq': 'work', 'nonfiction-book-proposal': 'work',
  'blog-post': 'article', 'newsletter': 'article', 'news-story': 'article', 'feature': 'article', 'op-ed': 'article', 'profile': 'article', 'explainer': 'article', 'investigation': 'article', 'column': 'article',
};

export interface Rule { tab: TabKey; rows: readonly HideRow[]; questions: readonly LensId[]; shelf: FamilyId | null }
// the review's section 5, as Fable corrected it at 12:45 pm: strikethrough is in More on every type (so no type hides it), and the bullets stay hidden on a Paper in this line until Nick answers (the Wrizors keep them). Greyed rows ("Set by APA") are the style guide's.
export const RULES: Readonly<Record<PageType, Rule>> = {
  blank: { tab: 'ink', rows: [], questions: [], shelf: null },
  story: { tab: 'names-story', rows: ['bullets', 'footnote', 'subscript', 'superscript'], questions: ['citations'], shelf: 'fiction' },
  script: { tab: 'names-script', rows: [], questions: [], shelf: 'script' },
  poem: { tab: 'ink', rows: ['bullets', 'footnote', 'heading', 'subscript', 'superscript'], questions: ['citations', 'punctuation'], shelf: 'poetry' },
  // the Wrizors' drawing hides strikethrough and keeps the bullets: this line moves from bullets to strikethrough when Fable says Nick has answered
  paper: { tab: 'figures', rows: ['bullets'], questions: [], shelf: 'academic' },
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
}

/** The tab a Page has today, before any of this: Ink, and a real script has none. */
const todayMiddle = (type: PageType | null): MiddleTab => (type === 'script' ? 'none' : 'ink');
const shown = (tab: TabKey): MiddleTab => (tab === 'names-script' || tab === 'names-story' ? 'names' : tab);

function typeOf(facts: PageFacts): PageType | null {
  if (facts.pageType === 'board') return null;
  if (facts.pageType === 'script') return 'script';
  return CHOSEN.includes(facts.menuType as PageType) ? (facts.menuType as PageType) : null;
}

/** The tab she picked, when it is a real one, on an ordinary Page, and not the type's own (which is the same as none). */
function chosenTab(facts: PageFacts, type: PageType | null): MiddleChoice | null {
  const tab = facts.middleTab as MiddleChoice;
  if (type && type !== 'script' && CHOSEN.includes(type) && CHOICES.includes(tab) && tab !== shown(RULES[type].tab)) return tab;
  return null;
}

/** What to keep when she picks a tab: null (absent) when it is the type's own, no tab, or a Page that has no ordinary type. */
export function middleTabToKeep(type: PageType | null, choice: unknown): MiddleChoice | null {
  if (!type || type === 'script' || !CHOSEN.includes(type)) return null;
  if (!CHOICES.includes(choice as MiddleChoice)) return null;
  if (choice === shown(RULES[type].tab)) return null;
  return choice as MiddleChoice;
}

/** The tabs the menu at the head of Sections offers on an ordinary Page: Ink always, and each tab that is built. Nothing on a script or an untyped Page. */
export function middleChoicesFor(type: PageType | null, built: ReadonlySet<TabKey> = BUILT_TODAY): MiddleChoice[] {
  if (!type || type === 'script' || !CHOSEN.includes(type)) return [];
  return CHOICES.filter((c) => c === 'ink' || built.has(keyOf(c)));
}

/** Every hideable row the words of the Page already use, anywhere in it: read with the app's own readers (markRuns, footnotes), so a typed `*` or an escaped `^` is not a use. */
export function usedRows(texts: readonly string[]): Set<HideRow> {
  const used = new Set<HideRow>();
  for (const text of texts) {
    const { body, notes } = readNotes(text);
    if (notes.length > 0 || markersIn(body).length > 0) used.add('footnote');
    for (const line of text.split('\n')) {
      for (const t of readLead(line).tokens) {
        if (t.kind === 'bullet' || t.kind === 'bullet-circle' || t.kind === 'bullet-square') used.add('bullets');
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
  return used;
}

/** The menus of a Page. `built` is the tabs that exist yet: a middle tab that is not built leaves today's where it is, so nobody loses a tab and finds an empty space. */
export function menusFor(facts: PageFacts, built: ReadonlySet<TabKey> = BUILT_TODAY, rules: Readonly<Record<PageType, Rule>> = RULES): PageMenus {
  const type = typeOf(facts);
  if (!type) return { type: null, middle: 'ink', hiddenTools: [], front: null, more: null, hiddenQuestions: [], planShelf: null, keptTools: [], keptInk: false, eye: { text: 0, feedback: 0 }, tools: null, swapped: false };
  const rule = rules[type];
  const used = usedRows(facts.texts ?? []);
  const keepInk = facts.hasInk === true;
  const hiddenRowList = rule.rows.filter((r) => !used.has(r));
  const keptRowList = rule.rows.filter((r) => used.has(r));
  const hiddenTools = hiddenRowList.flatMap((r) => BUTTONS[r]);
  const keptTools = keptRowList.flatMap((r) => BUTTONS[r]);
  const rest = TOOLS.filter((t) => !hiddenTools.includes(t));
  const more = rest.filter((t) => MORE_ALWAYS.includes(t));
  const front = rest.filter((t) => !MORE_ALWAYS.includes(t));
  const target = rule.tab;
  const swapsInk = target !== 'ink' && type !== 'script';
  const picked = chosenTab(facts, type);
  const swapped = picked !== null && built.has(keyOf(picked));
  let middle: MiddleTab;
  let kept = false;
  if (swapped && keepInk && picked !== 'ink') { middle = 'ink'; kept = true; }   // PROMISE 1: ink on the Page outranks the tab she swapped to
  else if (swapped) middle = picked as MiddleTab;
  else if (swapsInk && keepInk) { middle = 'ink'; kept = true; }
  else middle = built.has(target) ? shown(target) : todayMiddle(type);
  return { type, middle, hiddenTools, front, more, hiddenQuestions: [...rule.questions], planShelf: rule.shelf, keptTools, keptInk: kept, eye: { text: hiddenTools.length, feedback: rule.questions.length }, tools: [...front, ...more, ...hiddenTools], swapped: swapped && middle === picked };
}
