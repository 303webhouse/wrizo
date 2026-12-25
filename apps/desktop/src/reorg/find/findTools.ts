// THE ONE LIST OF EVERY TOOL (TRUST; build brief, piece J, Dec 25): Find or Do offers these and nothing else, each with the word it goes by, where it lives, the everyday words for it, and what opening it does.
// A new tool is named here, or it cannot be found (a check will hold that). Nothing is saved.
import type { DeskTermId } from '../../store/lexicon/terms';

export type FindIcon = 'export' | 'lines' | 'note' | 'replace' | 'look' | 'gear' | 'people' | 'stack' | 'pen' | 'check' | 'trash' | 'shelf' | 'keys' | 'voice' | 'board' | 'page';
export type FindGo = 'export' | 'replace' | 'notes' | 'trash' | 'shelf' | 'shortcuts' | 'new';

export interface FindTool {
  id: string;
  word: DeskTermId;
  /** Where it lives, the outer place first. */
  home: readonly DeskTermId[];
  /** Words a writer might type for it, lower case. */
  everyday: readonly string[];
  icon: FindIcon;
  /** Pressed one after another to open its home. */
  press?: readonly string[];
  /** Lit once when the home stands open (else the last thing pressed). */
  light?: string;
  /** The door a `go` stands for, so the list can be held against the app's doors (find-or-do-unit-dec25 F2). */
  door?: string;
  go?: FindGo;
}

const rail = (id: string): string => `[data-reorg-rail] [data-category="${id}"]`;
const front = (tab: string): string => `#wz-sliver-tab-${tab}`;
const back = (tab: string): string => `#wz-tutor-tab-${tab}`;
const tool = (id: string, word: DeskTermId, home: readonly DeskTermId[], icon: FindIcon, everyday: readonly string[], more: Partial<FindTool> = {}): FindTool => ({ id, word, home, icon, everyday, ...more });

export const FIND_TOOLS: readonly FindTool[] = [
  tool('export', 'exportTitle', ['findTopRow'], 'export', ['download', 'word', 'pdf', 'save as', 'send', 'print', 'docx'], { go: 'export' }),
  tool('margins', 'findMargins', ['inkLetterText', 'findPageSettings'], 'lines', ['margin', 'page size', 'paper', 'indent the page'], { press: [front('text')] }),
  tool('footnote', 'reorgNoteFootnote', ['inkLetterText'], 'note', ['footnote', 'endnote', 'note at the bottom', 'cite'], { press: [front('text')], light: '[data-note-pick="footnote"]' }),
  tool('replace', 'findReplace', ['reorgSearch'], 'replace', ['replace', 'change every', 'rename'], { go: 'replace' }),
  tool('themes', 'stripChangeTheme', ['findLeftRail'], 'look', ['dark', 'night', 'light', 'color', 'look', 'theme', 'background', 'font of the app'], { press: [rail('theme')] }),
  tool('settings', 'stripSettings', ['findLeftRail'], 'gear', ['settings', 'preferences', 'spelling', 'sound', 'account'], { press: [rail('settings')] }),
  tool('shortcuts', 'keysTitle', ['stripSettings'], 'keys', ['keyboard', 'keys', 'shortcut', 'hotkey'], { go: 'shortcuts' }),
  tool('names', 'reorgMiddleNames', ['inkLetterText'], 'people', ['character', 'person', 'people', 'cast', 'who'], { press: [front('names')] }),
  tool('sections', 'sectionsHeading', ['inkLetterText'], 'stack', ['chapter', 'section', 'scene', 'part', 'contents', 'outline of the book'], { press: [front('parts')] }),
  tool('ink', 'railInk', ['inkLetterText'], 'pen', ['draw', 'drawing', 'pen', 'handwriting', 'sketch'], { press: [front('ink')] }),
  tool('plan', 'reorgBackPlan', ['findRightMenu'], 'check', ['plan', 'outline', 'beat', 'structure', 'checklist'], { press: [back('plan')] }),
  tool('listen', 'readAloud', ['findRightMenu'], 'voice', ['listen', 'read to me', 'voice', 'speak', 'hear'], { press: [back('tutor')], light: '[data-read-aloud]' }),
  tool('projects', 'findProjects', ['findLeftRail'], 'stack', ['project', 'projects', 'drawer', 'folder', 'series', 'book'], { press: [rail('reorg-projects')] }),
  tool('pages', 'findPages', ['findLeftRail'], 'page', ['pages', 'documents', 'docs', 'recent', 'my writing'], { press: [rail('reorg-docs')] }),
  tool('boards', 'stripPlan', ['findLeftRail'], 'board', ['boards', 'cards', 'corkboard', 'index cards'], { press: [rail('plan')] }),
  tool('unfiled', 'reorgUnfiled', ['findLeftRail'], 'shelf', ['unfiled', 'loose pages', 'no project'], { press: [rail('reorg-unfiled')] }),
  tool('figures', 'reorgMiddleFigures', ['inkLetterText'], 'board', ['figure', 'table', 'chart', 'picture', 'image'], { press: [front('figures')] }),
  tool('gathered', 'findPageNotes', ['findRightMenu'], 'note', ['source', 'sources', 'research', 'citation', 'link', 'story bible', 'assets'], { press: [back('links')] }),
  tool('feedback', 'findFeedback', ['findRightMenu'], 'check', ['feedback', 'ai', 'ask', 'critique', 'review', 'comments', 'continuity'], { press: [back('tutor')] }),
  tool('notes', 'drawerPlaceNotes', ['findLeftRail'], 'note', ['note', 'idea', 'jot', 'scrap'], { go: 'notes', door: rail('journal') }),
  tool('trash', 'drawerPlaceTrash', ['findLeftRail'], 'trash', ['deleted', 'delete', 'bin', 'recover', 'restore', 'get back', 'undo delete'], { go: 'trash', door: rail('trash') }),
  tool('shelf', 'drawerPlaceShelf', ['findLeftRail'], 'shelf', ['archive', 'put away', 'later'], { go: 'shelf' }),
  tool('family', 'findFamilyTree', ['findNewBoard'], 'board', ['family', 'family tree', 'genealogy', 'ancestors', 'relations'], { go: 'new' }),
  tool('timeline', 'findTimeline', ['findNewBoard'], 'board', ['timeline', 'dates', 'history', 'when'], { go: 'new' }),
  tool('map', 'findMap', ['findNewBoard'], 'board', ['map', 'land', 'places', 'world'], { go: 'new' }),
  tool('page', 'findNewPage', ['findLeftRail'], 'page', ['new page', 'new story', 'start', 'write something'], { go: 'new' }),
];
