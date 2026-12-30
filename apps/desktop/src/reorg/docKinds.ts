import type { StyleGuide } from '../types';

// THE DOC'S KIND MENU, ITS PURE HALF (Fable, Nov 20, 4:15 pm: "NICK APPROVED the Doc presets as drafted (claude/wrizors/kind-menu-presets-draft.md): Style Guide (None / MLA / APA / Chicago / AP: Page Setup and the sources Part's name),
// the presets (empty, named Parts; in a Doc with words they go after hers, nothing of hers moves), Special Parts in their right places, Page Setup moved in"). No store, no React: the words of the draft as data and the rules as functions,
// unit-checked in scripts/harness/reorg-kinds-unit.mjs. The acts that write them (applyStyleGuide, addSpecialPart, applyPreset) are reorg/docKindActs.ts, on the Parts layer and the Doc's own column.

/** The Doc's style guide: the four, or none (the key's absence in the Doc's record). */
export type DocStyle = 'none' | StyleGuide;
export const STYLES: readonly DocStyle[] = ['none', 'mla', 'apa', 'chicago', 'ap'];

// ---------------------------------------------------------------- what a style guide calls the sources Part

const SOURCES: Record<DocStyle, string | null> = { mla: 'Works Cited', apa: 'References', chicago: 'Bibliography', none: 'Sources', ap: null };
/** What the style guide calls the sources Part; null when it has none (AP attributes its sources in the text). */
export const sourcesName = (style: DocStyle): string | null => SOURCES[style];
const SOURCE_WORDS = Object.values(SOURCES).filter((w): w is string => !!w).map(w => w.toLowerCase());

/** A Part's name after a change of style guide: a Part that still wears one of the style guides' own sources words takes the new style's word; any other name is hers and stays. AP has no word, so the name stays. */
export function followStyle(name: string, style: DocStyle): string {
  const word = sourcesName(style);
  return word && SOURCE_WORDS.includes(name.trim().toLowerCase()) ? word : name;
}

// ---------------------------------------------------------------- the Page Setup a style guide sets (the draft's table)

export interface PageSetupPatch {
  margins: 'normal' | 'narrow' | 'wide';
  lineSpacing: number;
  size: number;
  pageNumbers: { on: boolean; placement: 'bottom-center' | 'bottom-right' | 'top-right' };
  headers: { on: boolean; text: string };
  footers: { on: boolean; text: string };
}
const OFF = { on: false, text: '' };
// MLA 9, APA 7 and Chicago 17: 1-inch margins (the app's 'normal'), double spaced, 12 pt, the page number at the top right. AP: news copy, single spaced, no page-number rule.
const SETUP: Record<StyleGuide, PageSetupPatch> = {
  mla: { margins: 'normal', lineSpacing: 2, size: 12, pageNumbers: { on: true, placement: 'top-right' }, headers: OFF, footers: OFF },
  apa: { margins: 'normal', lineSpacing: 2, size: 12, pageNumbers: { on: true, placement: 'top-right' }, headers: OFF, footers: OFF },
  chicago: { margins: 'normal', lineSpacing: 2, size: 12, pageNumbers: { on: true, placement: 'top-right' }, headers: OFF, footers: OFF },
  ap: { margins: 'normal', lineSpacing: 1, size: 12, pageNumbers: { on: false, placement: 'bottom-center' }, headers: OFF, footers: OFF },
};
/** The Page Setup a style guide sets, as a fresh copy; null for None (the Doc's own Page Setup, untouched). */
export function pageSetupFor(style: DocStyle): PageSetupPatch | null {
  return style === 'none' ? null : JSON.parse(JSON.stringify(SETUP[style])) as PageSetupPatch;
}

// ---------------------------------------------------------------- Special Parts, each in its right place

export type SpecialKind = 'title' | 'copyright' | 'dedication' | 'epigraph' | 'abstract' | 'toc' | 'ack' | 'about' | 'sources' | 'appendix' | 'index';
/** The order the Special Parts keep: the front four, the body between, then the sources, then the Appendix last. */
const RANK: Record<SpecialKind, number> = { title: 0, abstract: 1, toc: 2, ack: 3, copyright: 0.2, dedication: 0.4, epigraph: 0.6, sources: 100, appendix: 101, index: 102, about: 104 };
// A STORY'S BOOK (Fable, Dec 26): Title Page, Copyright, Dedication, Epigraph, Contents in front; Acknowledgments and About the Author behind the last chapter
const BOOK_RANK: Record<SpecialKind, number> = { ...RANK, abstract: 0.8, ack: 103 };
const NAMES: Record<Exclude<SpecialKind, 'sources'>, string> = { title: 'Title Page', copyright: 'Copyright', dedication: 'Dedication', epigraph: 'Epigraph', abstract: 'Abstract', toc: 'Table of Contents', ack: 'Acknowledgments', about: 'About the Author', appendix: 'Appendix', index: 'Index' };
/** What a Special Part is called (the sources Part by the style guide; null where it has none). */
export const specialName = (kind: SpecialKind, style: DocStyle): string | null => (kind === 'sources' ? sourcesName(style) : NAMES[kind]);
/** Title Page and Bibliography are Machina's existing templates; the rest are empty named Parts. */
export const specialTemplate = (kind: SpecialKind): 'title' | 'bibliography' | null => (kind === 'title' ? 'title' : kind === 'sources' ? 'bibliography' : null);

export interface PlacePart { id: string; name: string; template: string | null }
/** Which Special Part a Part is: by its template, else by its name (no saved tag; a name she gave is her own word). */
export function specialOf(part: PlacePart): SpecialKind | null {
  if (part.template === 'title') return 'title';
  if (part.template === 'bibliography') return 'sources';
  const n = part.name.trim().toLowerCase();
  if (n === 'title page' || n === 'heading block') return 'title';   // MLA's first page is its heading block (Fable, Dec 26)
  if (n === 'abstract') return 'abstract';
  if (n === 'copyright') return 'copyright';
  if (n === 'dedication') return 'dedication';
  if (n === 'epigraph') return 'epigraph';
  if (n === 'about the author') return 'about';
  if (n === 'table of contents') return 'toc';
  if (n === 'acknowledgements' || n === 'acknowledgments') return 'ack';
  if (n === 'appendix') return 'appendix';
  if (n === 'index') return 'index';
  return SOURCE_WORDS.includes(n) ? 'sources' : null;
}

/** A page of a book that is laid as a book lays it (a story's alone; known by its name, so a rename makes it an ordinary Section). */
export type BookPage = 'copyright' | 'dedication' | 'epigraph' | 'about';
export function bookPageOf(name: string): BookPage | null {
  const kind = specialOf({ id: '', name, template: null });
  return kind === 'copyright' || kind === 'dedication' || kind === 'epigraph' || kind === 'about' ? kind : null;
}

/** Where a Special Part goes among a Doc's Parts: `afterId` is the Part it follows (null: first), `existing` the Part that already is one (found, never made twice). */
export function placeSpecial(parts: readonly PlacePart[], kind: SpecialKind, /** a story: its book's order */ book = false): { afterId: string | null; existing: string | null } {
  const rank = book ? BOOK_RANK : RANK;
  const there = parts.find(p => specialOf(p) === kind);
  if (there) return { afterId: null, existing: there.id };
  let afterId: string | null = null;
  // the Index is last of all: nothing else goes after it
  const before = parts.filter(p => kind === 'index' || specialOf(p) !== 'index');
  if (rank[kind] < 100) {
    // the front: after the leading run of front Special Parts that rank before it
    for (const p of parts) { const s = specialOf(p); if (s && rank[s] < 100 && rank[s] < rank[kind]) afterId = p.id; else break; }
  } else if (book && (kind === 'ack' || kind === 'about')) {
    // behind the last chapter: Acknowledgments before About the Author
    for (const p of parts) { const s = specialOf(p); if (!s || rank[s] < rank[kind]) afterId = p.id; }
  } else if (kind === 'sources') {
    // near the end: after everything but an Appendix
    for (const p of before) if (specialOf(p) !== 'appendix') afterId = p.id;
  } else if (before.length) afterId = before[before.length - 1].id;
  return { afterId, existing: null };
}

// ---------------------------------------------------------------- Quick Preset (PRESETS-B item 14, Nov 25; the words are PROPOSED)

/** Quick Preset: at most this many Parts at once (a list longer than a book's chapters is a paste gone wrong, and each Part is a saved page). */
export const QUICK_MAX = 40;
const QUICK_NAME_MAX = 120;   // the Part name's own limit (parts.ts PART_NAME_MAX)
/**
 * The Part names she typed into Quick Preset, as a list: one name per line; a lone line with commas in it is split at the commas (so "Intro, Middle, End" works too). Each name has its spaces gathered, is cut to the Part name limit
 * and loses any brace (a typed `{sources}` is a name, never the style guide's sources word); empty lines drop out. Order is hers; a repeated name stays (two Parts can share a name, as in "Interlude"). Nothing else is read or kept.
 */
export function parseQuickNames(text: string): string[] {
  const lines = text.split(/\r\n|\r|\n/).map(l => l.trim()).filter(Boolean);
  const raw = lines.length === 1 && lines[0].includes(',') ? lines[0].split(',') : lines;
  return raw.map(n => n.replace(/[{}]/g, '').replace(/\s+/g, ' ').trim().slice(0, QUICK_NAME_MAX)).filter(Boolean).slice(0, QUICK_MAX);
}
/** The throwaway preset Quick Preset makes of her names: a Standard or Screenplay Doc's, by the Doc it is added to. It is never stored, listed or given an id she could pick again. */
export function quickPreset(names: readonly string[], kind: 'standard' | 'screenplay'): Preset {
  return { id: 'quick', group: kind === 'screenplay' ? 'screenplay' : 'creative', label: 'Quick Preset', kind, parts: names };
}

// ---------------------------------------------------------------- the presets (the draft's list, as approved)

export type PresetGroup = 'academic' | 'business' | 'web' | 'creative' | 'stage' | 'screenplay' | 'everyday';
export interface Preset {
  id: string;
  group: PresetGroup;
  label: string;
  /** a Standard Doc's, or a Screenplay Doc's */
  kind: 'standard' | 'screenplay';
  /** the Parts, in order; `{sources}` takes the style guide's word for the sources Part (and is left out where the style has none) */
  parts: readonly string[];
  /** the whole list under a style guide that changes it (MLA's Academic Research) */
  variants?: Partial<Record<DocStyle, readonly string[]>>;
  /** the kind the preset gives the Doc it is applied to (Session Notes only: Nick, Dec 9); every other preset leaves the Doc's kind alone */
  docKind?: 'session-notes';
  /** a stage play's (Fable, Dec 24; the next-wave-2 brief): its script Sections are a play's pages; the names in `plain` are ordinary Sections ahead of them; `scenes` is how many empty scenes its script Section opens with (one) */
  play?: { plain: readonly string[]; scenes?: number };
}
const S = '{sources}';
const std = (id: string, group: PresetGroup, label: string, parts: readonly string[], variants?: Preset['variants']): Preset => ({ id, group, label, kind: 'standard', parts, ...(variants ? { variants } : {}) });
const scr = (id: string, label: string, parts: readonly string[]): Preset => ({ id, group: 'screenplay', label, kind: 'screenplay', parts });
export const LIVE_PRESETS: readonly Preset[] = [
  std('academic-research', 'academic', 'Academic Research', ['Title Page', 'Abstract', 'Introduction', 'Methods', 'Results', 'Discussion', 'Conclusion', S, 'Appendix'],
    { mla: ['Heading Block', 'Introduction', 'Methods', 'Results', 'Discussion', 'Conclusion', S, 'Appendix'] }),
  std('argumentative-essay', 'academic', 'Argumentative Essay', ['Introduction', 'Background', 'Claim and Evidence 1', 'Claim and Evidence 2', 'Claim and Evidence 3', 'Counterargument', 'Rebuttal', 'Conclusion', S],
    { mla: ['Heading Block', 'Introduction', 'Background', 'Claim and Evidence 1', 'Claim and Evidence 2', 'Claim and Evidence 3', 'Counterargument', 'Rebuttal', 'Conclusion', S] }),
  std('literature-review', 'academic', 'Literature Review', ['Introduction', 'Theme 1', 'Theme 2', 'Theme 3', 'Gaps', 'Conclusion', S],
    { apa: ['Title Page', 'Introduction', 'Theme 1', 'Theme 2', 'Theme 3', 'Gaps', 'Conclusion', S] }),
  std('memo', 'business', 'Memo', ['Header', 'Purpose', 'Discussion', 'Action Needed']),
  std('report', 'business', 'Report', ['Executive Summary', 'Introduction', 'Findings', 'Recommendations', 'Appendix']),
  std('proposal', 'business', 'Proposal', ['Summary', 'The Problem', 'The Approach', 'Timeline', 'Budget', 'Team', 'Next Steps']),
  std('meeting-minutes', 'business', 'Meeting Minutes', ['The Meeting', 'Attendees', 'Agenda', 'Decisions', 'Action Items']),
  std('blog-post', 'web', 'Blog Post', ['Headline', 'Introduction', 'Section 1', 'Section 2', 'Section 3', 'Takeaway']),
  std('newsletter', 'web', 'Newsletter', ['Name and Date', 'Opening', 'Main Story', 'Quick Hits', 'Sign-Off']),
  std('news-story', 'web', 'News Story', ['Headline', 'Lede', 'Nut Graf', 'Body', 'Background']),
  std('feature', 'web', 'Feature', ['Headline', 'Opening Scene', 'Nut Graf', 'Body', 'Kicker']),
  std('short-story', 'creative', 'Short Story', ['Part 1', 'Part 2', 'Part 3']),
  std('novel', 'creative', 'Novel', ['Front Matter', 'Chapter 1', 'Chapter 2', 'Chapter 3']),
  std('personal-essay', 'creative', 'Personal Essay', ['Opening', 'Turn', 'Reflection']),
  scr('screenplay-feature', 'Feature', ['Act One', 'Act Two A', 'Act Two B', 'Act Three']),
  scr('tv-half-hour', 'TV Half-Hour', ['Cold Open', 'Act One', 'Act Two', 'Tag']),
  scr('tv-hour', 'TV Hour', ['Teaser', 'Act One', 'Act Two', 'Act Three', 'Act Four', 'Act Five']),
  scr('short-film', 'Short Film', ['Beginning', 'Middle', 'End']),
];

// THE FIRST SLICE (PRESETS-B, Nov 23: the PRESETS load sheet, section 3; Fable: "Copy from it only; invent nothing"). Twenty more presets, Parts only: no Plan, no Board, no Part questions (build items 11 and 12). Each is a Standard Doc with the app's ordinary Page Setup:
// a preset never sets a Page Setup or chooses a Style Guide (the Style Guide menu does, as today). Light sets only (Memoir, Thesis or Dissertation). In the menu a group lists its live presets first, then these. The italic Special Parts of the sheet
// are the live ones: Title Page and Abstract by name, and `S`, the sources Part wearing the style guide's word. Lyric Essay, Collage Essay and the How-To Guide stand in for Braided Essay, Zuihitsu and the Game Design Document until their gates are passed.
const FIRST_SLICE_PRESETS: readonly Preset[] = [
  // Academic
  // under MLA it has a place for her name, her teacher, her class and the day, as Academic Research has (Fable, Dec 26, 8:08 am)
  std('class-essay', 'academic', 'Class Essay', ['Introduction', 'Body 1', 'Body 2', 'Body 3', 'Conclusion', S],
    { mla: ['Heading Block', 'Introduction', 'Body 1', 'Body 2', 'Body 3', 'Conclusion', S] }),
  std('thesis-or-dissertation', 'academic', 'Thesis or Dissertation', ['Title Page', 'Abstract', 'Table of Contents', 'Chapter 1', 'Chapter 2', 'Chapter 3', 'Chapter 4', 'Chapter 5', S]),
  std('lab-report', 'academic', 'Lab Report', ['Title Page', 'Aim', 'Method', 'Results', 'Discussion', S]),
  std('research-proposal', 'academic', 'Research Proposal', ['Title Page', 'The Question', 'Background', 'Method', 'Timeline', 'What It Will Add', S]),
  // Business
  std('grant-application', 'business', 'Grant Application', ['The Request', 'Summary', 'Need', 'Goals and Outcomes', 'Activities', 'Evaluation', 'Budget Narrative', 'About the Organization']),
  std('one-pager', 'business', 'One-Pager', ['The Point', 'Why It Matters', 'The Evidence', 'The Ask']),
  std('decision-memo', 'business', 'Decision Memo', ['Header', 'Decision Needed', 'Options', 'Trade-Offs', 'Recommendation', 'What Happens Next']),
  std('product-spec', 'business', 'Product Spec', ['The Problem', 'Who It’s For', 'What We’ll Build', 'What We Won’t', 'How We’ll Know It Worked', 'Open Questions']),
  std('status-update', 'business', 'Status Update', ['Done', 'Next', 'Blocked', 'Decisions Needed']),
  // Web and Journalism
  std('op-ed', 'web', 'Op-Ed', ['The Claim', 'Why Now', 'The Evidence', 'The Other Side', 'What Should Happen']),
  std('profile', 'web', 'Profile', ['Headline', 'The Scene', 'Who They Are', 'Why Now', 'The Complication', 'Where It Leaves Them']),
  std('explainer', 'web', 'Explainer', ['Headline', 'The Question', 'The Short Answer', 'How It Works', 'What’s Disputed', 'What Happens Next']),
  // Creative
  std('poem', 'creative', 'Poem', ['Poem']),
  std('memoir', 'creative', 'Memoir', ['Chapter 1', 'Chapter 2', 'Chapter 3']),
  std('flash-fiction', 'creative', 'Flash Fiction', ['Story']),
  std('novella', 'creative', 'Novella', ['Part One', 'Part Two', 'Part Three']),
  std('lyric-essay', 'creative', 'Lyric Essay', ['Section 1', 'Section 2', 'Section 3', 'Section 4', 'Section 5']),
  std('collage-essay', 'creative', 'Collage Essay', ['Fragment 1', 'Fragment 2', 'Fragment 3', 'Fragment 4', 'Fragment 5', 'Fragment 6', 'Fragment 7']),
  std('treatment', 'creative', 'Treatment', ['Logline', 'The World', 'Characters', 'Act One', 'Act Two', 'Act Three', 'Tone']),
  std('how-to-guide', 'creative', 'How-To Guide', ['What You’ll Be Able to Do', 'What You Need', 'Steps', 'If It Goes Wrong', 'What Next']),
];
// THE SECOND WAVE (PRESETS-B, Dec 1; the load sheet load-sheet-wave-2.md section 2, copied by script; Fable, Dec 1 8:52 pm: "build the second wave", W1 to W7 accepted). Sixteen more presets, Sections only: each makes a Standard Page,
// none a Screenplay Page, and none sets a Page Setup or chooses a Style Guide. A numbered Section ("Poem 1" to "Poem 5") is that many separate Sections. The Special Sections are the live ones (Title Page, Table of Contents,
// Acknowledgements by name, and `S`, the sources Section wearing the style guide's word). W8: the sheet's grey questions are NOT loaded (a Section carries no placeholder, and Nick ruled no preset field, Nov 30 7:51 pm); the Sections only.
// In the menu a group lists its live presets first, then the first slice, then these.
const SECOND_WAVE_PRESETS: readonly Preset[] = [
  std('investigation', 'web', 'Investigation', ['Headline', 'The Finding', 'How We Know', 'The Response', 'Why It Matters', 'How We Reported This']),
  std('column', 'web', 'Column', ['Headline', 'The Hook', 'The Point', 'The Turn', 'The Landing']),
  std('lesson-plan', 'academic', 'Lesson Plan', ['Goal', 'What They Already Know', 'Activity', 'Check', 'Next Time']),
  std('series-bible', 'creative', 'Series Bible', ['Logline', 'The World', 'Characters', 'The Pilot', 'Season One', 'Future Seasons', 'Why Now']),
  std('podcast-episode', 'creative', 'Podcast Episode', ['Cold Open', 'Intro', 'Segment 1', 'Segment 2', 'Segment 3', 'Outro']),
  std('poetry-collection', 'creative', 'Poetry Collection', ['Title Page', 'Table of Contents', 'Poem 1', 'Poem 2', 'Poem 3', 'Poem 4', 'Poem 5', 'Notes', 'Acknowledgments']),
  std('linked-stories', 'creative', 'Linked Stories', ['Title Page', 'Story 1', 'Story 2', 'Story 3', 'Story 4', 'Story 5', 'Acknowledgments']),
  std('memoir-in-essays', 'creative', 'Memoir in Essays', ['Essay 1', 'Essay 2', 'Essay 3', 'Essay 4', 'Essay 5', 'Essay 6']),
  std('nonfiction-book', 'creative', 'Nonfiction Book', ['Introduction', 'Chapter 1', 'Chapter 2', 'Chapter 3', 'Chapter 4', 'Chapter 5', 'Chapter 6', 'Chapter 7', 'Chapter 8', 'Conclusion', 'Notes', S]),
  std('case-study', 'business', 'Case Study', ['The Client', 'The Challenge', 'What We Did', 'The Result', 'In Their Words']),
  std('nonfiction-book-proposal', 'creative', 'Nonfiction Book Proposal', ['Overview', 'The Reader', 'Comparable Books', 'About the Author', 'Chapter Outline', 'Sample Chapter']),
  std('cover-letter', 'business', 'Cover Letter', ['Addresses', 'Why This Role', 'Why Me', 'The Ask']),
  std('bio', 'business', 'Bio', ['Short', 'Long']),
  std('project-brief', 'business', 'Project Brief', ['Goal', 'Audience', 'Scope', 'Deliverables', 'Timeline', 'Who Decides']),
  std('press-release', 'business', 'Press Release', ['For Immediate Release', 'Headline', 'Dateline and Lead', 'Body', 'Quote', 'About', 'Contact']),
  std('faq', 'business', 'FAQ', ['Question 1', 'Question 2', 'Question 3', 'Question 4', 'Question 5']),
];
// THE EVERYDAY TEN (PRESETS-B, Dec 26; Fable's brief "she asks for it by its everyday name", slice B; its load sheet copied by script): what an ordinary person asks for. Made as the second wave was made: Sections, a "?",
// search words; their grey questions are in sectionAsks.ts.
const EVERYDAY_PRESETS: readonly Preset[] = [
  std('speech', 'everyday', 'Speech', ['Opening', 'The Point', 'The Story', 'The Ask', 'The Close']),
  std('toast', 'everyday', 'Toast', ['Who You Are', 'The Story', 'The Wish']),
  std('eulogy', 'everyday', 'Eulogy', ['Who They Were', 'A Story', 'What They Leave', 'Goodbye']),
  std('letter', 'everyday', 'Letter', ['Letter']),
  std('recipe', 'everyday', 'Recipe', ['About It', 'Yield and Time', 'Ingredients', 'Steps', 'Tips']),
  std('song', 'creative', 'Song', ['Verse 1', 'Chorus', 'Verse 2', 'Bridge']),
  std('resume', 'business', 'Resume', ['Name and Contact', 'Experience', 'Education', 'Skills']),
  std('personal-statement', 'academic', 'Personal Statement', ['Opening', 'What Happened', 'What It Changed', 'Why Here']),
  std('book-review', 'web', 'Book Review', ['The Book', 'What It Tries to Do', 'Does It Work', 'Who It’s For']),
  std('fan-fiction', 'creative', 'Fan Fiction', ['Author’s Note', 'Chapter 1', 'Chapter 2']),
];
// THE SEVEN WE LACKED (PRESETS-B; Fable, Dec 26, 10:49 pm: "where we truly have nothing, make the preset"). Each with its note, its search words and one question in each empty Section.
const LACKED_PRESETS: readonly Preset[] = [
  std('obituary', 'everyday', 'Obituary', ['The Announcement', 'Their Life', 'Those They Leave', 'The Service']),
  std('business-plan', 'business', 'Business Plan', ['Summary', 'The Business', 'The Market', 'Products and Services', 'Marketing and Sales', 'Operations', 'Money']),
  std('monologue', 'creative', 'Monologue', ['Monologue']),
  std('sermon', 'everyday', 'Sermon', ['The Reading', 'The Way In', 'What It Meant', 'What It Asks of Us', 'To Carry Home']),
  std('picture-book', 'creative', 'Picture Book', ['Opening Spreads', 'The Want', 'Three Tries', 'The Turn', 'The Last Page']),
  std('wedding-vows', 'everyday', 'Wedding Vows', ['How It Began', 'What I Love in You', 'My Promises']),
  std('annotated-bibliography', 'academic', 'Annotated Bibliography', ['Source 1', 'Source 2', 'Source 3', 'Source 4', 'Source 5'],
    { mla: ['Heading Block', 'Source 1', 'Source 2', 'Source 3', 'Source 4', 'Source 5'] }),
];
// THE STAGE PLAYS (SCRIPT; Fable, Dec 24, the next-wave-2 brief, section 4): the way she makes a play. Their questions stand on a play's Structure tab (backMenu/planPresets.ts STAGE_PLANS).
const play = (id: string, label: string, parts: readonly string[], scenes?: number): Preset => ({ id, group: 'stage', label, kind: 'screenplay', parts, play: { plain: ['Title Page', 'Characters', 'Setting'], ...(scenes ? { scenes } : {}) } });
const STAGE_PRESETS: readonly Preset[] = [
  play('stage-play', 'Stage Play', ['Title Page', 'Characters', 'Setting', 'Act One', 'Act Two']),
  play('one-act-play', 'One-Act Play', ['Title Page', 'Characters', 'Setting', 'The Play'], 3),
  play('ten-minute-play', 'Ten-Minute Play', ['Title Page', 'Characters', 'The Play']),
];
export const PRESETS: readonly Preset[] = [...LIVE_PRESETS, ...FIRST_SLICE_PRESETS, ...SECOND_WAVE_PRESETS, ...EVERYDAY_PRESETS, ...LACKED_PRESETS];

/** SESSION NOTES (build step 3, slice S2): behind the Plan's switch, so it is not in the list above; reorg/story/storyGate.ts adds it. */
export const SESSION_NOTES_PRESET: Preset = { ...std('session-notes', 'creative', 'Session Notes', ['Session 1']), docKind: 'session-notes' };
/** Where an added preset is offered. One with no rule is offered everywhere; a rule is asked each time a list is drawn, so it follows a change of theme. The preset stays in PRESETS, so what was made from it still reads. */
const PRESET_HERE = new Map<string, () => boolean>();
export function setPresetHere(id: string, here: () => boolean): void { PRESET_HERE.set(id, here); }
export function presetHere(id: string): boolean { return PRESET_HERE.get(id)?.() ?? true; }
export function addPresets(more: readonly Preset[]): void {
  for (const p of more) if (!PRESETS.some((x) => x.id === p.id)) (PRESETS as Preset[]).push(p);
}
addPresets(STAGE_PRESETS);

/** The names of a preset's Parts under a style guide: the sources Part wears the style's word, and AP (which has none) leaves it out. */
/** A PAPER IS BORN WITH ITS GUIDE (Fable, Dec 27, 5:30; Nick ruled it for Research in November): the style its teacher expects, saved on her Page as any guide she picks, and changed where she changes it. Nothing about the preset is kept. */
export const BORN_GUIDE: Readonly<Record<string, StyleGuide>> = {
  'class-essay': 'mla', 'argumentative-essay': 'mla', 'annotated-bibliography': 'mla', 'academic-research': 'apa', 'literature-review': 'apa', 'lab-report': 'apa', 'research-proposal': 'apa', 'thesis-or-dissertation': 'chicago',
};
/** The Sections a preset makes on a Page with no guide of its own yet. */
export const bornParts = (preset: Preset): string[] => presetParts(preset, BORN_GUIDE[preset.id] ?? 'none');

export function presetParts(preset: Preset, style: DocStyle): string[] {
  const list = preset.variants?.[style] ?? preset.parts;
  const word = sourcesName(style);
  return list.flatMap(n => (n === S ? (word ? [word] : []) : [n]));
}

export interface PlanPart { id: string; name: string; words: number; template: string | null }
export interface PresetPlan {
  /** an empty Doc: its one empty Part is the preset's first (renamed), not left blank beside it */
  reuse: string | null;
  /** the Parts to make, in order */
  add: string[];
  /** the name the reused Part takes */
  firstName: string | null;
  /** the Part the new ones follow (null: the front) */
  after: string | null;
}
/**
 * What choosing a preset does to a Doc (the draft: "in an empty Doc they become the Doc; in a Doc with words they go after hers, and nothing of hers moves"). A Doc is EMPTY when every Part is
 * unnamed, without words and not a template; then its first Part is the preset's first. Otherwise every Part is new and goes after the last one she has.
 */
export function planPreset(preset: Preset, style: DocStyle, parts: readonly PlanPart[]): PresetPlan {
  const names = presetParts(preset, style);
  const empty = parts.length > 0 && parts.every(p => p.words === 0 && !p.name.trim() && !p.template);
  if (empty && names.length) return { reuse: parts[0].id, add: names.slice(1), firstName: names[0], after: parts[0].id };
  return { reuse: null, add: names, firstName: null, after: parts.length ? parts[parts.length - 1].id : null };
}
