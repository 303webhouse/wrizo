import type { GuideTermId } from '../presetGuide';
import type { DeskTermId } from '../../store/lexicon/terms';

// THE PROJECT TYPES (Nick approved the list, Nov 30, 2:44 pm; fable-orders/project-presets.md section 3 and its appendix; Fable ordered the first 14, then the second wave's 14). A type is a short recipe: at most three Pages and three Boards, and
// sometimes Plan cards. It is a fixed table: NOTHING about a type is saved, and once a Project has arrived it is an ordinary Project (Nick, 2:49 pm: "a Project does not remember its type").
// Every piece is in the app or written here: a Page from a Pages preset (docKinds.ts), or blank with a name, or with the appendix's Section names; a Board from a deck (decks/library), empty with a name, or one of the
// two small boards this file adds (projectCards.ts). The appendix's grey questions are NOT here: a Section cannot carry one yet (build item 11), and no field is added for them.

export type ProjectCards = 'series-arc' | 'series-arc-books' | 'story-ideas' | 'tabletop-threads' | 'tabletop-prep';
export interface ProjectPage {
  /** the Page's name; absent: its preset's own label */
  name?: GuideTermId;
  preset?: string;
  /** the appendix's Section names, for a piece that is not a Pages preset yet */
  sections?: readonly string[];
  /** a Title Page ahead of the preset's Sections: a term paper's first page, where its style's own first page is made (Fable, Dec 26) */
  titlePage?: true;
}
export interface ProjectBoard { name: GuideTermId; deck?: string; cards?: ProjectCards; kinds?: 'people' | 'places'; /** one Card of the deal alone, with this gray question */ one?: DeskTermId }
/** The Plan cards: they hang from `page` (the bible's Page where there is one). `board`: the arriving Board that IS that Page's Plan Board; `structure`: a Plan loaded onto it. */
export interface ProjectPlan { page: number; board?: number; structure?: string }
export interface ProjectType {
  id: string;
  word: GuideTermId;
  /** the "?" line */
  why: GuideTermId;
  pages: readonly ProjectPage[];
  boards: readonly ProjectBoard[];
  plan?: ProjectPlan;
  /** a type whose work starts on a Board opens on its first one; the rest open on their first Page */
  opens?: 'board';
  /** a Page whose preset one more question picks (TV Series: "Half-Hour or Hour?" picks the pilot's): the Page at `page` takes the chosen one of `options`, else its own preset */
  pilot?: { page: number; options: readonly string[] };
  /** what the Project room says AT ARRIVAL only (reorg/room/ProjectRoom.tsx): the line beside the type's word, one line a card in the order above, and a foot (a note, and a tip whose {name} is Session to Story) */
  /** The lines for Research Paper, Serial, Novel and Screenplay are PROPOSED (VISUAL-B, Dec 10; Fable, 7:31 am) */
  room?: { line: GuideTermId; pages: readonly GuideTermId[]; boards: readonly GuideTermId[]; foot?: GuideTermId; tip?: GuideTermId };
}

const WORLD_BIBLE = ['The World', 'Rules', 'Peoples and Factions', 'Places', 'History', 'Open Questions'] as const;
const STORY_BIBLE = ['Premise', 'World', 'Cast', 'Timeline', 'Open Threads'] as const;
const STATEMENT = ['What I Make', 'Why', 'How', 'This Collection'] as const;

export const PROJECT_TYPES: readonly ProjectType[] = [
  { id: 'worldbuilding', word: 'guideProjWorldbuilding', why: 'guideProjWhyWorldbuilding', opens: 'board',
    pages: [{ name: 'guideProjPageWorldBible', sections: WORLD_BIBLE }],
    boards: [{ name: 'guideProjBoardWorldbuilding', deck: 'worldbuilding' }, { name: 'guideProjBoardCharacterStudy', deck: 'character-study' }, { name: 'guideProjBoardTimeline', deck: 'timeline', one: 'worldWhatHappened' }],
    room: { line: 'guideProjRoomWbLine', pages: ['guideProjRoomWbBible'], boards: ['guideProjRoomWbWorld', 'guideProjRoomNovCast', 'guideProjRoomWbTimeline'] } },
  { id: 'research', word: 'guideProjResearch', why: 'guideProjWhyResearch',
    pages: [{ name: 'guideProjPageNotes' }],
    boards: [{ name: 'guideProjBoardNarrow', deck: 'narrow-my-question' }, { name: 'guideProjBoardClippings' }],
    room: { line: 'guideProjRoomResLine', pages: ['guideProjRoomResNotes'], boards: ['guideProjRoomPapNarrow', 'guideProjRoomResClippings'] } },
  { id: 'research-paper', word: 'guideProjResearchPaper', why: 'guideProjWhyResearchPaper',
    pages: [{ preset: 'academic-research' }],
    boards: [{ name: 'guideProjBoardLiteratureMap', deck: 'literature-map' }, { name: 'guideProjBoardNarrow', deck: 'narrow-my-question' }],
    room: { line: 'guideProjRoomPapLine', pages: ['guideProjRoomPapPage'], boards: ['guideProjRoomPapLit', 'guideProjRoomPapNarrow'] } },
  { id: 'thesis', word: 'guideProjThesis', why: 'guideProjWhyThesis',
    pages: [{ preset: 'thesis-or-dissertation' }],
    boards: [{ name: 'guideProjBoardThesis', deck: 'thesis' }, { name: 'guideProjBoardLiteratureMap', deck: 'literature-map' }],
    room: { line: 'guideProjRoomTheLine', pages: ['guideProjRoomThePage'], boards: ['guideProjRoomTheBoard', 'guideProjRoomPapLit'] } },
  { id: 'blog', word: 'guideProjBlog', why: 'guideProjWhyBlog',
    pages: [{ name: 'guideProjPagePost', preset: 'blog-post' }],
    boards: [{ name: 'guideProjBoardStoryIdeas', cards: 'story-ideas' }],
    room: { line: 'guideProjRoomBlLine', pages: ['guideProjRoomBlPost'], boards: ['guideProjRoomBlIdeas'] } },
  { id: 'newsletter', word: 'guideProjNewsletter', why: 'guideProjWhyNewsletter',
    pages: [{ name: 'guideProjPageIssue', preset: 'newsletter' }],
    boards: [{ name: 'guideProjBoardStoryIdeas', cards: 'story-ideas' }],
    room: { line: 'guideProjRoomNlLine', pages: ['guideProjRoomNlIssue'], boards: ['guideProjRoomNlIdeas'] } },
  { id: 'class-assignments', word: 'guideProjClass', why: 'guideProjWhyClass',
    pages: [{ name: 'guideProjPageAssignment', preset: 'class-essay' }, { name: 'guideProjPageClassNotes' }],
    boards: [{ name: 'guideProjBoardHandouts' }],
    room: { line: 'guideProjRoomClsLine', pages: ['guideProjRoomClsAssignment', 'guideProjRoomClsNotes'], boards: ['guideProjRoomClsHandouts'] } },
  { id: 'serial', word: 'guideProjSerial', why: 'guideProjWhySerial',
    pages: [{ name: 'guideProjPageEpisode' }, { name: 'guideProjPageStoryBible', sections: STORY_BIBLE }],
    boards: [{ name: 'guideProjBoardSeriesArc', cards: 'series-arc' }, { name: 'guideProjBoardCharacterStudy', deck: 'character-study' }],
    plan: { page: 1, board: 0 },
    room: { line: 'guideProjRoomSerLine', pages: ['guideProjRoomSerEpisode', 'guideProjRoomSerBible'], boards: ['guideProjRoomSerArc', 'guideProjRoomSerCast'] } },
  { id: 'book-series', word: 'guideProjBookSeries', why: 'guideProjWhyBookSeries',
    pages: [{ name: 'guideProjPageStoryBible', sections: STORY_BIBLE }, { name: 'guideProjPageBookOne', preset: 'novel' }],
    boards: [{ name: 'guideProjBoardSeriesArc', cards: 'series-arc-books' }, { name: 'guideProjBoardCharacterStudy', deck: 'character-study' }],
    plan: { page: 0, board: 0 },
    room: { line: 'guideProjRoomBsLine', pages: ['guideProjRoomSerBible', 'guideProjRoomBsBookOne'], boards: ['guideProjRoomBsArc', 'guideProjRoomBsCast'] } },
  { id: 'art-collection', word: 'guideProjArtCollection', why: 'guideProjWhyArtCollection', opens: 'board',
    pages: [{ name: 'guideProjPageStatement', sections: STATEMENT }, { name: 'guideProjPageListOfWorks' }],
    boards: [{ name: 'guideProjBoardPieces' }, { name: 'guideProjBoardSketches' }],
    room: { line: 'guideProjRoomArtLine', pages: ['guideProjRoomArtStatement', 'guideProjRoomArtList'], boards: ['guideProjRoomArtPieces', 'guideProjRoomArtSketches'] } },
  { id: 'novel', word: 'guideProjNovel', why: 'guideProjWhyNovel',
    pages: [{ preset: 'novel' }],
    boards: [{ name: 'guideProjBoardCharacterStudy', deck: 'character-study' }],
    plan: { page: 0 },
    room: { line: 'guideProjRoomNovLine', pages: ['guideProjRoomNovPage'], boards: ['guideProjRoomNovCast'] } },
  { id: 'memoir', word: 'guideProjMemoir', why: 'guideProjWhyMemoir',
    pages: [{ preset: 'memoir' }],
    boards: [{ name: 'guideProjBoardTimeline', deck: 'timeline' }, { name: 'guideProjBoardMemoryMap', deck: 'memory-map' }],
    room: { line: 'guideProjRoomMemLine', pages: ['guideProjRoomMemPage'], boards: ['guideProjRoomWbTimeline', 'guideProjRoomMemMap'] } },
  { id: 'screenplay', word: 'guideProjScreenplay', why: 'guideProjWhyScreenplay',
    pages: [{ name: 'guideProjPageFeature', preset: 'screenplay-feature' }],
    boards: [{ name: 'guideProjBoardFifteenBeats' }, { name: 'guideProjBoardCharacterStudy', deck: 'character-study' }],
    plan: { page: 0, board: 0, structure: 'beats' },
    room: { line: 'guideProjRoomScrLine', pages: ['guideProjRoomScrPage'], boards: ['guideProjRoomScrBeats', 'guideProjRoomNovCast'] } },
  { id: 'grant', word: 'guideProjGrant', why: 'guideProjWhyGrant',
    pages: [{ preset: 'grant-application' }],
    boards: [{ name: 'guideProjBoardGrant', deck: 'grant' }, { name: 'guideProjBoardFunder' }],
    room: { line: 'guideProjRoomGrLine', pages: ['guideProjRoomGrPage'], boards: ['guideProjRoomGrBoard', 'guideProjRoomGrFunder'] } },
  // THE SECOND WAVE (Fable, Dec 1, 8:52 pm: "§5's Project types come in as their pieces land"; project-presets.md section 3, the fourteen the second wave's sixteen presets and six decks unlock)
  { id: 'investigation', word: 'guideProjInvestigation', why: 'guideProjWhyInvestigation',
    pages: [{ preset: 'investigation' }],
    boards: [{ name: 'guideProjBoardSourceMap', deck: 'source-map' }, { name: 'guideProjBoardTimeline', deck: 'timeline' }, { name: 'guideProjBoardFactCheck', deck: 'fact-check-ledger' }],
    room: { line: 'guideProjRoomInvLine', pages: ['guideProjRoomInvPage'], boards: ['guideProjRoomInvSources', 'guideProjRoomInvTimeline', 'guideProjRoomInvFacts'] } },
  { id: 'column', word: 'guideProjColumn', why: 'guideProjWhyColumn',
    pages: [{ name: 'guideProjPageColumn', preset: 'column' }],
    boards: [{ name: 'guideProjBoardStoryIdeas', cards: 'story-ideas' }],
    room: { line: 'guideProjRoomColLine', pages: ['guideProjRoomColPage'], boards: ['guideProjRoomColIdeas'] } },
  { id: 'course-i-teach', word: 'guideProjCourse', why: 'guideProjWhyCourse',
    pages: [{ name: 'guideProjPageSyllabus' }, { name: 'guideProjPageWeek', preset: 'lesson-plan' }],
    boards: [{ name: 'guideProjBoardHandouts' }],
    room: { line: 'guideProjRoomCrsLine', pages: ['guideProjRoomCrsSyllabus', 'guideProjRoomCrsWeek'], boards: ['guideProjRoomCrsHandouts'] } },
  { id: 'tv-series', word: 'guideProjTvSeries', why: 'guideProjWhyTvSeries',
    pages: [{ preset: 'series-bible' }, { name: 'guideProjPagePilot', preset: 'tv-half-hour' }],
    boards: [{ name: 'guideProjBoardSeriesArc', cards: 'series-arc' }],
    pilot: { page: 1, options: ['tv-half-hour', 'tv-hour'] },
    room: { line: 'guideProjRoomTvLine', pages: ['guideProjRoomTvBible', 'guideProjRoomTvPilot'], boards: ['guideProjRoomSerArc'] } },
  { id: 'show', word: 'guideProjShow', why: 'guideProjWhyShow',
    pages: [{ name: 'guideProjPageEpisode', preset: 'podcast-episode' }],
    boards: [{ name: 'guideProjBoardStoryIdeas', cards: 'story-ideas' }],
    room: { line: 'guideProjRoomShLine', pages: ['guideProjRoomShEpisode'], boards: ['guideProjRoomShIdeas'] } },
  { id: 'poetry-collection', word: 'guideProjPoetryCollection', why: 'guideProjWhyPoetryCollection',
    pages: [{ preset: 'poetry-collection' }],
    boards: [{ name: 'guideProjBoardCollectionOrder', deck: 'collection-order' }, { name: 'guideProjBoardImageBank', deck: 'image-bank' }],
    room: { line: 'guideProjRoomPoLine', pages: ['guideProjRoomPoPage'], boards: ['guideProjRoomPoOrder', 'guideProjRoomPoImages'] } },
  { id: 'story-collection', word: 'guideProjStoryCollection', why: 'guideProjWhyStoryCollection',
    pages: [{ preset: 'linked-stories' }],
    boards: [{ name: 'guideProjBoardFromMyPages', deck: 'from-my-pages' }],
    room: { line: 'guideProjRoomStoLine', pages: ['guideProjRoomStoPage'], boards: ['guideProjRoomStoOrder'] } },
  { id: 'essay-collection', word: 'guideProjEssayCollection', why: 'guideProjWhyEssayCollection',
    pages: [{ preset: 'memoir-in-essays' }],
    boards: [{ name: 'guideProjBoardFromMyPages', deck: 'from-my-pages' }],
    room: { line: 'guideProjRoomEsLine', pages: ['guideProjRoomEsPage'], boards: ['guideProjRoomEsOrder'] } },
  { id: 'nonfiction-book', word: 'guideProjNonfictionBook', why: 'guideProjWhyNonfictionBook',
    pages: [{ preset: 'nonfiction-book' }],
    boards: [{ name: 'guideProjBoardInterviewNotes', deck: 'interview-notes' }, { name: 'guideProjBoardClippings' }],
    room: { line: 'guideProjRoomNfLine', pages: ['guideProjRoomNfPage'], boards: ['guideProjRoomNfInterviews', 'guideProjRoomResClippings'] } },
  { id: 'business-proposal', word: 'guideProjBusinessProposal', why: 'guideProjWhyBusinessProposal',
    pages: [{ preset: 'proposal' }, { preset: 'case-study' }],
    boards: [{ name: 'guideProjBoardBusinessProposal', deck: 'business-proposal' }],
    room: { line: 'guideProjRoomBpLine', pages: ['guideProjRoomBpProposal', 'guideProjRoomBpCase'], boards: ['guideProjRoomBpBoard'] } },
  { id: 'book-proposal', word: 'guideProjBookProposal', why: 'guideProjWhyBookProposal',
    pages: [{ preset: 'nonfiction-book-proposal' }, { name: 'guideProjPageSampleChapter' }],
    boards: [{ name: 'guideProjBoardComparableBooks', deck: 'comparable-books' }],
    room: { line: 'guideProjRoomBkLine', pages: ['guideProjRoomBkProposal', 'guideProjRoomBkSample'], boards: ['guideProjRoomBkComparable'] } },
  { id: 'job-search', word: 'guideProjJobSearch', why: 'guideProjWhyJobSearch',
    pages: [{ preset: 'cover-letter' }, { preset: 'bio' }],
    boards: [],
    room: { line: 'guideProjRoomJobLine', pages: ['guideProjRoomJobLetter', 'guideProjRoomJobBio'], boards: [] } },
  { id: 'work-project', word: 'guideProjWorkProject', why: 'guideProjWhyWorkProject',
    pages: [{ preset: 'project-brief' }, { preset: 'status-update' }, { preset: 'meeting-minutes' }],
    boards: [{ name: 'guideProjBoardStakeholderMap', deck: 'stakeholder-map' }],
    room: { line: 'guideProjRoomWorkLine', pages: ['guideProjRoomWorkBrief', 'guideProjRoomWorkStatus', 'guideProjRoomWorkMinutes'], boards: ['guideProjRoomWorkStake'] } },
  { id: 'product-launch', word: 'guideProjProductLaunch', why: 'guideProjWhyProductLaunch',
    pages: [{ preset: 'product-spec' }, { preset: 'press-release' }, { preset: 'faq' }],
    boards: [],
    room: { line: 'guideProjRoomPlLine', pages: ['guideProjRoomPlSpec', 'guideProjRoomPlPress', 'guideProjRoomPlFaq'], boards: [] } },
  // THE TERM PAPER (PRESETS-B; Fable, Dec 26): under Research, "Term Paper" is a Class Essay's Sections behind a Title Page; the research paper with Methods and Results is "Research Study"
  { id: 'term-paper', word: 'guideProjAnsPaper', why: 'guideProjWhyTermPaper',
    pages: [{ name: 'guideProjAnsPaper', preset: 'class-essay', titlePage: true }],
    boards: [{ name: 'guideProjBoardNarrow', deck: 'narrow-my-question' }],
    room: { line: 'guideProjRoomPapLine', pages: ['guideProjRoomClsAssignment'], boards: ['guideProjRoomPapNarrow'] } },
];

/** Types added behind a switch (projectTypesGate.ts). Empty until the gate adds them, so with the switch off the table above is the whole list. */
const EXTRA: ProjectType[] = [];
let extraHere: () => boolean = () => true;
/** Where the added types are offered, asked at every lookup so it follows a change of theme (projectTypesGate.ts). */
export function setExtraTypesHere(here: () => boolean): void { extraHere = here; }
/** Add types to the lookup, once each. The table above is untouched: its "at most three Pages and three Boards" is about it alone. */
export function addProjectTypes(list: readonly ProjectType[]): void {
  for (const t of list) if (!PROJECT_TYPES.some((x) => x.id === t.id) && !EXTRA.some((x) => x.id === t.id)) EXTRA.push(t);
}

/** A Board a type gains in the same places (projectTypesGate.ts), with its line in the Project room. The table above keeps its own three. */
const MORE = new Map<string, { board: ProjectBoard; line: GuideTermId }[]>();
export function addProjectBoard(typeId: string, board: ProjectBoard, line: GuideTermId): void { MORE.set(typeId, [...(MORE.get(typeId) ?? []).filter((m) => m.board.name !== board.name), { board, line }]); }
const withMore = (type: ProjectType | undefined): ProjectType | undefined => {
  const more = type ? MORE.get(type.id) : undefined;
  if (!type || !more || !extraHere()) return type;
  return { ...type, boards: [...type.boards, ...more.map((m) => m.board)], ...(type.room ? { room: { ...type.room, boards: [...type.room.boards, ...more.map((m) => m.line)] } } : {}) };
};

/** Every type offered here, in the tables' order: the New Project gallery's list (reorg/newWindow/ProjectNew.tsx). */
export const allProjectTypes = (): ProjectType[] => [...PROJECT_TYPES, ...(extraHere() ? EXTRA : [])].map((t) => withMore(t)!);

export const projectType = (id: string | null | undefined): ProjectType | undefined => withMore(PROJECT_TYPES.find((t) => t.id === id) ?? (extraHere() ? EXTRA.find((t) => t.id === id) : undefined));
