import { readLead, readMarks } from '../store/markRuns';
import { markersIn, readNotes } from './footnotes';
import type { FamilyId } from './doors/doorData';
import type { LensId } from './backMenu/feedbackLenses';

// MENUS BY TYPE OF PAGE, THE TABLE (Nick ruled Dec 22, 12:06 pm: "M1-M4: Defaulted M5-6: yes"; Fable's review menus-by-page-type-dec22.md, sections 3, 5 and 6; her order of 12:15 pm). PURE: a Page's facts in; its type, its middle tab, the rows its Text tab
// hides, the questions its Feedback hides and the shelf its Plan presets open at, out. Nothing here reads or writes anything of hers, and no screen asks it yet: this is the table the screens will read. Browserless: scripts/harness/page-types-unit-dec22.mjs.
//
// THE TYPE is one of seven. Where it is KEPT is not decided here (the plan in reports/INK.md Dec 22, 2:50 pm proposes `docSettings.menuType`, not `projects.kind`): menusFor takes the type as a fact, `menuType`. A Page with no (valid) type keeps today's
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

/** The rows of the Text tab that any type may hide. Emphasis (bold, italic, underline), fonts and sizes are never hidden by any type. */
export type TextRow = 'bullets' | 'heading' | 'quote' | 'indent' | 'align' | 'strike' | 'superscript' | 'subscript' | 'footnote';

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

interface Rule { tab: TabKey; rows: readonly TextRow[]; questions: readonly LensId[]; shelf: FamilyId | null }
// the review's section 5: "Hidden (the eye brings it back)" per type, and "Plan opens its presets at her type's own shelf" (the door's family). Greyed rows ("Set by APA") are the style guide's, not the type's: not here.
const RULES: Readonly<Record<PageType, Rule>> = {
  blank: { tab: 'ink', rows: [], questions: [], shelf: null },
  story: { tab: 'names-story', rows: ['bullets', 'footnote', 'subscript', 'superscript'], questions: ['citations'], shelf: 'fiction' },
  script: { tab: 'names-script', rows: [], questions: [], shelf: 'script' },
  poem: { tab: 'ink', rows: ['bullets', 'footnote', 'heading', 'subscript', 'superscript'], questions: ['citations', 'punctuation'], shelf: 'poetry' },
  paper: { tab: 'figures', rows: ['bullets', 'strike'], questions: [], shelf: 'academic' },
  work: { tab: 'figures', rows: [], questions: ['citations'], shelf: 'business' },
  article: { tab: 'figures', rows: ['indent', 'subscript', 'superscript'], questions: [], shelf: 'journalism' },
};

export interface PageFacts {
  /** the Page's structure (JournalEntry.pageType): 'script' makes a script, 'board' is never typed */
  pageType?: string | null;
  /** the type she chose (not read from anywhere here: the caller says it) */
  menuType?: string | null;
  /** the Page's words, as stored */
  text?: string;
  /** the Page carries ink (strokes) */
  hasInk?: boolean;
}

export interface PageMenus {
  type: PageType | null;
  middle: MiddleTab;
  /** the Text tab's rows that are hidden: the type's, less every one she has already used */
  hiddenRows: TextRow[];
  /** the Feedback questions that are hidden */
  hiddenQuestions: LensId[];
  /** the shelf of the Plan's presets the Plan opens at; null = today's */
  planShelf: FamilyId | null;
  /** rows the type would hide that stay because she has used them (PROMISE 1) */
  keptRows: TextRow[];
  /** ink is on the Page and the type would have swapped the Ink tab out: it stays (PROMISE 1) */
  keptInk: boolean;
  /** what the eye at the foot of the tab says: how many are hidden */
  hiddenCount: number;
}

/** The tab a Page has today, before any of this: Ink, and a real script has none. */
const todayMiddle = (type: PageType | null): MiddleTab => (type === 'script' ? 'none' : 'ink');
const shown = (tab: TabKey): MiddleTab => (tab === 'names-script' || tab === 'names-story' ? 'names' : tab);

function typeOf(facts: PageFacts): PageType | null {
  if (facts.pageType === 'board') return null;
  if (facts.pageType === 'script') return 'script';
  return CHOSEN.includes(facts.menuType as PageType) ? (facts.menuType as PageType) : null;
}

/** Every row of the Text tab that the words already use: read with the app's own readers (markRuns, footnotes), so a typed `*` or an escaped `^` is not a use. */
export function usedRows(text: string): Set<TextRow> {
  const used = new Set<TextRow>();
  const { body, notes } = readNotes(text);
  if (notes.length > 0 || markersIn(body).length > 0) used.add('footnote');
  for (const line of text.split('\n')) {
    for (const t of readLead(line).tokens) {
      if (t.kind === 'bullet' || t.kind === 'bullet-circle' || t.kind === 'bullet-square') used.add('bullets');
      else if (t.kind === 'heading') used.add('heading');
      else if (t.kind === 'quote') used.add('quote');
      else if (t.kind === 'tab' || t.kind === 'block') used.add('indent');
      else if (t.kind === 'align-center' || t.kind === 'align-right') used.add('align');
    }
    for (const r of readMarks(line)) {
      if (r.kind === 'strike') used.add('strike');
      else if (r.kind === 'sup') used.add('superscript');
      else if (r.kind === 'sub') used.add('subscript');
    }
  }
  return used;
}

/** The menus of a Page. `built` is the tabs that exist yet: a middle tab that is not built leaves today's where it is, so nobody loses a tab and finds an empty space. */
export function menusFor(facts: PageFacts, built: ReadonlySet<TabKey> = BUILT_TODAY): PageMenus {
  const type = typeOf(facts);
  if (!type) return { type: null, middle: 'ink', hiddenRows: [], hiddenQuestions: [], planShelf: null, keptRows: [], keptInk: false, hiddenCount: 0 };
  const rule = RULES[type];
  const used = usedRows(facts.text ?? '');
  const keepInk = facts.hasInk === true;
  const hiddenRows = rule.rows.filter((r) => !used.has(r));
  const keptRows = rule.rows.filter((r) => used.has(r));
  const target = rule.tab;
  const swapsInk = target !== 'ink' && type !== 'script';
  let middle: MiddleTab;
  if (swapsInk && keepInk) middle = 'ink';
  else middle = built.has(target) ? shown(target) : todayMiddle(type);
  return { type, middle, hiddenRows, hiddenQuestions: [...rule.questions], planShelf: rule.shelf, keptRows, keptInk: swapsInk && keepInk, hiddenCount: hiddenRows.length + rule.questions.length };
}
