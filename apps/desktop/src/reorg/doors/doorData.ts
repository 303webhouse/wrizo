import { PRESETS, presetHere, presetParts } from '../docKinds';
import { PLAN_PRESETS } from '../backMenu/planPresets';
import { searchWordsOf, type SearchKind } from '../searchWords';
import type { DeskTermId } from '../../store/lexicon/terms';
import { nameRead } from '../../store/plainQuotes';

// THE DOOR CARDS, THEIR PURE HALF (PRESETS-B, build item 8; Fable's brief presets-doors-brief-nov28.md, only what it marks APPROVED). No React, no store: the six doors, each door's five presets, the families of More, one search over the library and
// what the three ticks may ask for. It reads nothing of hers. Browserless: scripts/harness/reorg-doors-unit.mjs.

export type DoorId = 'blank' | 'story' | 'script' | 'paper' | 'work' | 'guide';
export const DOORS: readonly DoorId[] = ['blank', 'story', 'script', 'paper', 'work', 'guide'];
export type ListedDoor = 'story' | 'script' | 'paper' | 'work';
/** Each door's five, by the preset's id (the brief's section 3). */
export const DOOR_LISTS: Readonly<Record<ListedDoor, readonly string[]>> = {
  story: ['short-story', 'novel', 'personal-essay', 'poem', 'memoir', 'fan-fiction'],
  script: ['screenplay-feature', 'tv-half-hour', 'tv-hour', 'short-film', 'treatment'],
  paper: ['class-essay', 'argumentative-essay', 'academic-research', 'literature-review', 'thesis-or-dissertation', 'personal-statement'],
  work: ['memo', 'report', 'proposal', 'blog-post', 'grant-application', 'resume', 'cover-letter'],   // (Cover Letter: Fable, Dec 27: people under a deadline come for it)
};
export const isListed = (d: DoorId): d is ListedDoor => d in DOOR_LISTS;

// THE EIGHT FAMILIES of the approved structure, by name and order (Fable, Nov 28, 12:11): Fiction, Screen and Stage, Poetry, Nonfiction and Memoir, Academic, Business and Grants, Journalism and Web, Game and Interactive. Which item sits in which is the tables below.
// A family with nothing in it is not shown (NewDoors): nothing of Game and Interactive is in the app yet, and it appears by itself when something is.
export const FAMILIES = ['fiction', 'script', 'poetry', 'nonfiction', 'academic', 'business', 'journalism', 'everyday', 'game'] as const;
export type FamilyId = (typeof FAMILIES)[number];
/** "More Stories..." opens More at this family. */
export const DOOR_FAMILY: Readonly<Record<ListedDoor, FamilyId>> = { story: 'fiction', script: 'script', paper: 'academic', work: 'business' };
/** Arbor and Flux lead with Fiction, Machina with Academic and Business; the rest keep the approved order. */
export function familyOrder(theme: string): readonly FamilyId[] {
  return theme === 'machina' ? ['academic', 'business', ...FAMILIES.filter((f) => f !== 'academic' && f !== 'business')] : FAMILIES;
}

const PRESET_FAMILY: Readonly<Record<string, FamilyId>> = {
  'short-story': 'fiction', novel: 'fiction', 'flash-fiction': 'fiction', novella: 'fiction',
  poem: 'poetry',
  'personal-essay': 'nonfiction', memoir: 'nonfiction', 'lyric-essay': 'nonfiction', 'collage-essay': 'nonfiction',
  'screenplay-feature': 'script', 'tv-half-hour': 'script', 'tv-hour': 'script', 'short-film': 'script', treatment: 'script', 'stage-play': 'script', 'one-act-play': 'script', 'ten-minute-play': 'script',
  'class-essay': 'academic', 'argumentative-essay': 'academic', 'academic-research': 'academic', 'literature-review': 'academic', 'thesis-or-dissertation': 'academic', 'lab-report': 'academic', 'research-proposal': 'academic',
  memo: 'business', report: 'business', proposal: 'business', 'meeting-minutes': 'business', 'one-pager': 'business', 'decision-memo': 'business', 'product-spec': 'business', 'status-update': 'business', 'how-to-guide': 'business',
  'grant-application': 'business',
  'blog-post': 'journalism', newsletter: 'journalism', 'news-story': 'journalism', feature: 'journalism', 'op-ed': 'journalism', profile: 'journalism', explainer: 'journalism',
  // THE SECOND WAVE (Dec 1): which family of More each of the sixteen sits in
  investigation: 'journalism', column: 'journalism', 'lesson-plan': 'academic', 'series-bible': 'script', 'podcast-episode': 'script', 'poetry-collection': 'poetry', 'linked-stories': 'fiction', 'memoir-in-essays': 'nonfiction', 'nonfiction-book': 'nonfiction', 'nonfiction-book-proposal': 'nonfiction', 'case-study': 'business', 'cover-letter': 'business', bio: 'business', 'project-brief': 'business', 'press-release': 'business', faq: 'business',
  // the everyday ten (Dec 26)
  speech: 'everyday', toast: 'everyday', eulogy: 'everyday', letter: 'everyday', recipe: 'everyday', song: 'poetry', resume: 'business', 'personal-statement': 'academic', 'book-review': 'journalism', 'fan-fiction': 'fiction',
  // the seven we lacked (Dec 26)
  obituary: 'everyday', 'business-plan': 'business', monologue: 'script', sermon: 'everyday', 'picture-book': 'fiction', 'wedding-vows': 'everyday', 'annotated-bibliography': 'academic',
};
const STRUCTURE_FAMILY: Readonly<Record<string, FamilyId>> = {
  three: 'fiction', hero: 'fiction', circle: 'fiction', seven: 'fiction', freytag: 'fiction', scene: 'fiction',
  beats: 'script',
  stasis: 'academic', toulmin: 'academic', rogerian: 'academic', oration: 'academic', cars: 'academic', imrad: 'academic',
  answer: 'business',
  inverted: 'journalism',
};
const DECK_FAMILY: Readonly<Record<string, FamilyId>> = {
  'three-act': 'fiction', 'hero-journey': 'fiction', 'story-circle': 'fiction', 'scene-sequel': 'fiction', 'character-study': 'fiction', worldbuilding: 'fiction', 'relationship-map': 'fiction', timeline: 'fiction', 'from-my-pages': 'fiction',
  'memory-map': 'nonfiction',
  'feature-screenplay': 'script',
  thesis: 'academic', 'argument-essay': 'academic', 'research-paper': 'academic', 'literature-map': 'academic', 'narrow-my-question': 'academic',
  'business-proposal': 'business', 'pitch-story': 'business',
  grant: 'business', 'logic-model': 'business',
  'feature-story': 'journalism', 'interview-notes': 'journalism',
  // THE SECOND WAVE (Dec 1): the six decks' families
  'source-map': 'journalism', 'fact-check-ledger': 'journalism', 'collection-order': 'poetry', 'image-bank': 'poetry', 'comparable-books': 'nonfiction', 'stakeholder-map': 'business',
};
const FAMILY_OF: Record<SearchKind, Readonly<Record<string, FamilyId>>> = { preset: PRESET_FAMILY, structure: STRUCTURE_FAMILY, deck: DECK_FAMILY };
export const familyOf = (kind: SearchKind, id: string): FamilyId | null => FAMILY_OF[kind][id] ?? null;

export interface LibraryItem {
  kind: SearchKind;
  id: string;
  name: string;
  family: FamilyId | null;
  words: readonly string[];
  /** Its search words alone, where `words` holds more (New reads a Visual preset's two lines too): what Find or Do matches. */
  asks?: readonly string[];
  /** The names people use for it that have this one answer (find/askedNames.ts); they are among `words` too. */
  asked?: readonly string[];
}
/** Presets, structures and decks together, each with its name, its family and its search words. `decks` is the library's own list (decks/library), lent by the caller. */
export function libraryItems(t: (k: DeskTermId) => string, decks: readonly { id: string; nameTerm: DeskTermId }[]): LibraryItem[] {
  const item = (kind: SearchKind, id: string, name: string): LibraryItem => ({ kind, id, name, family: familyOf(kind, id), words: searchWordsOf(kind, id) });
  return [
    ...PRESETS.filter((p) => presetHere(p.id)).map((p) => item('preset', p.id, p.label)),
    ...PLAN_PRESETS.map((p) => item('structure', p.id, t(p.name))),
    ...decks.map((d) => item('deck', d.id, t(d.nameTerm))),
  ];
}
const plain = (s: string): string => nameRead(s).replace(/\s+/g, ' ').trim();
/** The items whose name or one of whose search words holds what she typed; names first. It searches the library only, never her writing. */
export function searchLibrary(items: readonly LibraryItem[], query: string): LibraryItem[] {
  const q = plain(query);
  if (!q) return [];
  const byName = items.filter((x) => plain(x.name).includes(q));
  const byWord = items.filter((x) => !byName.includes(x) && x.words.some((w) => nameRead(w).includes(q)));
  return [...byName, ...byWord];
}

// ---------------------------------------------------------------- the ticks

export interface Ticks { questions: boolean; plan: boolean; board: boolean }
export const TICK_IDS: readonly (keyof Ticks)[] = ['questions', 'plan', 'board'];
export const TICK_DEFAULT: Ticks = { questions: true, plan: true, board: false };
/**
 * What a preset can bring beside its Parts. Part questions, a Plan and a Board per preset are build items 11 and 12, not built (reorg/docKinds.ts: "Parts only"), so every preset brings none of the three and each tick is greyed while she points at one.
 * When those items land, this is the one place that says which preset has what.
 */
export function presetBrings(_presetId: string): Ticks { return { questions: false, plan: false, board: false }; }

/** The ticks row is drawn only once some preset can use one (Fable, Nov 28, 12:11: three greyed ticks that do nothing are words with no job). It shows by itself when item 11 gives a preset its Questions, Plan or Board. */
export function ticksHaveAJob(): boolean { return PRESETS.some((p) => TICK_IDS.some((k) => presetBrings(p.id)[k])); }

/** How many Parts a preset makes in a new Doc (a new Doc has no style guide: the sources Part is "Sources"). */
export function partCount(presetId: string): number {
  const p = PRESETS.find((x) => x.id === presetId);
  return p ? presetParts(p, 'none').length : 0;
}
