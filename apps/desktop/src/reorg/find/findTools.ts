// THE ONE LIST OF EVERY TOOL (TRUST; build brief, piece J, Dec 25): Find or Do offers these and nothing else, each with the word it goes by, where it lives, the everyday words for it, and what opening it does.
// A new tool is named here, or it cannot be found (a check will hold that). Nothing is saved.
import type { DeskTermId } from '../../store/lexicon/terms';

export type FindIcon = 'export' | 'lines' | 'note' | 'replace' | 'look' | 'gear' | 'people' | 'stack' | 'pen' | 'check' | 'trash' | 'shelf' | 'keys' | 'voice' | 'board' | 'page' | 'find';
export type FindGo = 'export' | 'replace' | 'notes' | 'trash' | 'shelf' | 'shortcuts' | 'new' | 'family' | 'timeline' | 'map' | 'import' | 'comment' | 'privacy' | 'full' | 'say' | 'find' | 'tags';
/** Where she must be for a tool to open (Fable, Dec 25, 2:23 am: "only what can be opened from where she is"): a Page of any kind, a Page of prose, a script, a Map, a Page with Names, a Page in a Project with a World. */
export type FindNeeds = 'page' | 'prose' | 'script' | 'map' | 'names' | 'menu' | 'out' | 'world';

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
  /** The way when that tab does not stand on this Page: Page Settings' Middle Tab, where she puts it there. */
  elsewhere?: Pick<FindTool, 'press' | 'light'>;
  /** Gone with No AI on. */
  ai?: true;
  /** A row of Themes stands only in the looks that have it; `old` only with Nomad as it was. */
  looks?: readonly string[];
  land?: 'old';
  /** A Settings switch only some accounts are shown: an invited Alpha writer's, or once the server says the totals switch is there. */
  when?: 'alpha' | 'totals';
  /** The door a `go` stands for, so the list can be held against the app's doors (find-or-do-unit-dec25 F2). */
  door?: string;
  go?: FindGo;
  needs?: FindNeeds;
}

const rail = (id: string): string => `[data-reorg-rail] [data-category="${id}"]`;
const front = (tab: string): string => `#wz-sliver-tab-${tab}`;
const back = (tab: string): string => `#wz-tutor-tab-${tab}`;
const SETUP = [front('text'), '[data-text-fold="pagesetup"]'];
const middle = (tab: string): Pick<FindTool, 'press' | 'light'> => ({ press: SETUP, light: `[data-middle-tab="${tab}"]` });
const SECTIONS_MORE = [front('parts'), '[data-doc-menu-item="special"]'];
const SETTING = [rail('settings')];
const ACCOUNT = [rail('settings'), '[data-account-fold]'];
const LOOK_ROW = [rail('theme'), '[data-tc-fold]'];
const tool = (id: string, word: DeskTermId, home: readonly DeskTermId[], icon: FindIcon, everyday: readonly string[], more: Partial<FindTool> = {}): FindTool => ({ id, word, home, icon, everyday, ...more });
// a switch of Settings, and a row of Themes (its name is its word): each opens its panel and is itself lit
const flip = (id: string, word: DeskTermId, everyday: readonly string[], light: string, more: Partial<FindTool> = {}): FindTool => tool(id, word, ['stripSettings'], 'gear', everyday, { press: SETTING, light, ...more });
const row = (id: string, word: DeskTermId, looks: readonly string[], everyday: readonly string[], light = `[data-tc-row="${id}"]`, more: Partial<FindTool> = {}): FindTool => tool(`look-${id}`, word, ['stripChangeTheme'], 'look', everyday, { press: LOOK_ROW, light, looks, ...more });

// what New holds, asked for as she would ask (Fable, Dec 25, 3:54 pm): "new board", "add a map", "make a story"
const making = (...things: string[]): string[] => things.flatMap((x) => ['new', 'add a', 'add', 'make a', 'make', 'start a', 'start'].map((v) => `${v} ${x}`));

export const FIND_TOOLS: readonly FindTool[] = [
  tool('export', 'exportTitle', ['findTopRow'], 'export', ['download', 'word', 'pdf', 'save as', 'send', 'print', 'docx'], { go: 'export', needs: 'out' }),
  tool('margins', 'findMargins', ['inkLetterText', 'findPageSettings'], 'lines', ['margin', 'page size', 'paper', 'indent the page'], { press: SETUP, needs: 'prose' }),
  tool('footnote', 'reorgNoteFootnote', ['inkLetterText'], 'note', ['footnote', 'endnote', 'note at the bottom', 'cite'], { press: [front('text')], light: '[data-note-pick="footnote"]', needs: 'prose' }),
  // the search panel itself: the finds lit in her Page one after another, This Page, the Project or Everything; and its Tags (Nothing is lost: the top row used to open it)
  tool('find', 'findInPage', ['reorgSearch'], 'find', ['find', 'search this page', 'find a word', 'step through'], { go: 'find', needs: 'menu' }),
  tool('tags', 'reorgSearchTags', ['reorgSearch'], 'check', ['tags', 'tag', 'rename a tag', 'merge tags'], { go: 'tags', needs: 'menu' }),
  tool('replace', 'findReplace', ['reorgSearch'], 'replace', ['replace', 'change every', 'rename'], { go: 'replace', needs: 'menu' }),
  tool('themes', 'stripChangeTheme', ['findLeftRail'], 'look', ['dark', 'night', 'light', 'color', 'look', 'theme', 'background', 'font of the app', 'arbor', 'machina', 'flux'], { press: [rail('theme')] }),
  tool('settings', 'stripSettings', ['findLeftRail'], 'gear', ['settings', 'preferences', 'spelling', 'sound', 'account'], { press: [rail('settings')] }),
  tool('shortcuts', 'keysTitle', ['stripSettings'], 'keys', ['keyboard', 'keys', 'shortcut', 'hotkey'], { go: 'shortcuts' }),
  tool('names', 'reorgMiddleNames', ['inkLetterText'], 'people', ['character', 'person', 'people', 'cast', 'who'], { press: [front('names')], elsewhere: middle('names'), needs: 'names' }),
  tool('sections', 'sectionsHeading', ['inkLetterText'], 'stack', ['chapter', 'section', 'scene', 'part', 'contents', 'outline of the book'], { press: [front('parts')], needs: 'page' }),
  tool('ink', 'railInk', ['inkLetterText'], 'pen', ['draw', 'drawing', 'pen', 'handwriting', 'sketch'], { press: [front('ink')], elsewhere: middle('ink'), needs: 'page' }),
  tool('plan', 'reorgBackPlan', ['reorgBackPlan'], 'check', ['plan', 'outline', 'beat', 'structure', 'checklist'], { press: [back('plan')], needs: 'page' }),
  tool('listen', 'readAloud', ['findFeedback'], 'voice', ['listen', 'read to me', 'voice', 'speak', 'hear'], { press: [back('tutor')], light: '[data-read-aloud]', needs: 'prose' }),
  tool('projects', 'findProjects', ['findLeftRail'], 'stack', ['project', 'projects', 'drawer', 'folder', 'series', 'book'], { press: [rail('reorg-projects')] }),
  tool('pages', 'findPages', ['findLeftRail'], 'page', ['pages', 'documents', 'docs', 'recent', 'my writing'], { press: [rail('reorg-docs')] }),
  tool('boards', 'stripPlan', ['findLeftRail'], 'board', ['boards', 'cards', 'corkboard', 'index cards'], { press: [rail('plan')] }),
  tool('unfiled', 'reorgUnfiled', ['findLeftRail'], 'shelf', ['unfiled', 'loose pages', 'no project'], { press: [rail('reorg-unfiled')] }),
  tool('figures', 'reorgMiddleFigures', ['inkLetterText'], 'board', ['figure', 'table', 'chart', 'picture', 'image'], { press: [front('figures')], elsewhere: middle('figures'), needs: 'prose' }),
  tool('gathered', 'findPageNotes', ['drawerPlaceNotes'], 'note', ['source', 'sources', 'research', 'citation', 'link', 'story bible', 'assets', 'split', 'beside', 'side by side'], { press: [back('links')], needs: 'menu' }),
  tool('feedback', 'findFeedback', ['findFeedback'], 'check', ['feedback', 'ai', 'ask', 'critique', 'review', 'comments', 'continuity'], { press: [back('tutor')], needs: 'menu' }),
  tool('notes', 'drawerPlaceNotes', ['findLeftRail'], 'note', ['note', 'idea', 'jot', 'scrap'], { go: 'notes', door: rail('journal') }),
  tool('trash', 'drawerPlaceTrash', ['findLeftRail'], 'trash', ['deleted', 'delete', 'bin', 'recover', 'restore', 'get back', 'undo delete'], { go: 'trash', door: rail('trash') }),
  tool('shelf', 'drawerPlaceShelf', ['findLeftRail'], 'shelf', ['archive', 'put away', 'later'], { go: 'shelf' }),
  // THE WORDS THAT FOUND NOTHING (Fable, Dec 25, 7:49 am)
  tool('typeface', 'typeFace', ['inkLetterText'], 'look', ['font', 'typeface', 'serif', 'lettering'], { press: [front('text')], light: '[data-font-line] .wz-type-face, .wz-sliver-type .wz-type-face', needs: 'prose' }),
  tool('size', 'typeSizeWord', ['inkLetterText'], 'look', ['font size', 'text size', 'type size', 'bigger', 'smaller', 'larger'], { press: [front('text')], light: '[data-font-line] .wz-type-num, .wz-sliver-type .wz-type-num', needs: 'prose' }),
  tool('worldbeside', 'findWorldBeside', ['drawerPlaceNotes'], 'board', ['split', 'beside', 'side by side', 'your world', 'world beside'], { press: [back('links')], light: '[data-world-beside]', needs: 'world' }),
  tool('starchart', 'terrainKindStars', ['findMap'], 'board', ['star chart', 'stars', 'constellation', 'sky'], { press: ['[data-map-tool="land"]', '[data-terrain-kind="stars"]'], needs: 'map' }),
  tool('town', 'terrainKindTown', ['findMap'], 'board', ['town', 'city', 'streets', 'village'], { press: ['[data-map-tool="land"]', '[data-terrain-kind="town"]'], needs: 'map' }),
  tool('family', 'findFamilyTree', ['findNewBoard'], 'board', ['family', 'family tree', 'genealogy', 'ancestors', 'relations', ...making('family', 'family tree')], { go: 'family' }),
  tool('timeline', 'findTimeline', ['findNewBoard'], 'board', ['timeline', 'dates', 'history', 'when', ...making('timeline')], { go: 'timeline' }),
  tool('map', 'findMap', ['findNewBoard'], 'board', ['map', 'land', 'places', 'world', 'star chart', 'town', ...making('map')], { go: 'map' }),
  tool('page', 'findNewPage', ['findLeftRail'], 'page', ['start', 'write something', ...making('page', 'story')], { go: 'new' }),
  tool('board', 'findNewBoard', ['findLeftRail'], 'board', making('board'), { go: 'new' }),
  // FABLE'S LIST (Dec 25, 2:23 am): each a thing a writer types
  tool('track', 'trackChanges', ['inkLetterText'], 'check', ['track changes', 'revisions', 'redline', 'suggestions'], { press: ['[data-mode-key="revise"]', front('text')], light: '[data-track-switch]', needs: 'prose' }),
  tool('comment', 'marksComment', ['findFeedback'], 'note', ['comment', 'note in the margin', 'annotate'], { go: 'comment', needs: 'prose' }),
  tool('highlight', 'findHighlight', ['findFeedback'], 'pen', ['highlight', 'mark the words', 'color the words'], { press: [back('tutor')], light: '[data-mark-colour]', needs: 'prose' }),
  tool('tableread', 'tableRead', ['findFeedback'], 'voice', ['table read', 'read the script', 'voices', 'listen'], { press: [back('tutor')], light: '[data-read-aloud]', needs: 'script' }),
  tool('print', 'exportPrint', ['exportTitle'], 'export', ['print', 'printer', 'paper copy'], { go: 'export', needs: 'page' }),
  tool('import', 'reorgImportDraft', ['findNewPage'], 'page', ['import', 'open a file', 'bring in', 'word file', 'scrivener', 'final draft'], { go: 'import' }),
  tool('numbers', 'pageSetupNumbers', ['inkLetterText', 'findPageSettings'], 'lines', ['page numbers', 'numbering'], { press: SETUP, needs: 'prose' }),
  tool('spacing', 'pageSetupLineSpacing', ['inkLetterText', 'findPageSettings'], 'lines', ['line spacing', 'double space', 'leading'], { press: SETUP, needs: 'prose' }),
  tool('goal', 'findWordGoal', ['stripSettings', 'findSession'], 'check', ['word goal', 'goal', 'timer', 'word count', 'sprint', 'progress'], { press: [rail('settings'), '[data-session-fold]'] }),
  tool('rename', 'scriptRename', ['reorgMiddleNames'], 'replace', ['rename', 'rename everywhere', 'change a name'], { press: [front('names')], elsewhere: middle('names'), needs: 'names' }),
  tool('forge', 'castForge', ['reorgMiddleNames'], 'people', ['name forge', 'name ideas', 'make up a name'], { press: [front('names')], elsewhere: middle('names'), needs: 'names' }),
  tool('silhouettes', 'diceSil', ['reorgMiddleNames'], 'people', ['silhouettes', 'portrait', 'figure of a person'], { press: [front('names')], elsewhere: middle('names'), needs: 'names' }),
  tool('terrain', 'terrainDoor', ['findMap'], 'board', ['terrain', 'randomize', 'land', 'mountains', 'coast'], { light: '[data-map-tool="land"]', needs: 'map' }),
  tool('dictate', 'dictate', ['findPageFoot'], 'voice', ['dictate', 'speak', 'voice typing', 'talk to type'], { light: '.wz-dictate', needs: 'page' }),
  tool('analyze', 'analyzeName', ['findFeedback'], 'check', ['analyze', 'analyse', 'my project', 'report'], { press: [back('tutor'), '.wz-fb-foot-head'], light: '[data-analyze-card]', needs: 'menu' }),
  tool('said', 'whereSaid', ['reorgMiddleNames'], 'find', ['where did i say', 'who said', 'mentions'], { press: [front('names')], elsewhere: middle('names'), needs: 'names' }),
  tool('continuity', 'ccName', ['findFeedback'], 'check', ['continuity', 'consistency', 'contradiction'], { press: [back('tutor'), '.wz-fb-foot-head'], light: '[data-cc-door]', needs: 'prose', ai: true }),
  tool('index', 'idxTitle', ['sectionsHeading'], 'stack', ['index', 'build index', 'back of the book'], { press: SECTIONS_MORE, light: '[data-special-pick="index"]', needs: 'prose' }),
  tool('contents', 'findContents', ['sectionsHeading'], 'stack', ['contents', 'table of contents', 'toc'], { press: SECTIONS_MORE, light: '[data-special-pick="toc"]', needs: 'prose' }),
  tool('bibliography', 'reorgSpecialBibliography', ['sectionsHeading'], 'stack', ['bibliography', 'works cited', 'references'], { press: SECTIONS_MORE, light: '[data-special-pick="sources"]', needs: 'prose' }),
  tool('phone', 'findShowPhone', ['findOnPhone'], 'page', ['phone', 'show on my phone', 'hand over', 'mobile'], { go: 'say' }),
  tool('download', 'settingsDownloadAll', ['stripSettings'], 'export', ['download everything', 'backup', 'export all', 'my data'], { press: [rail('settings'), '[data-account-fold]'], light: '[data-download-everything]' }),
  tool('noai', 'settingsNoAi', ['stripSettings'], 'gear', ['no ai', 'turn off ai', 'private'], { press: [rail('settings')], light: '[data-no-ai]' }),
  tool('full', 'reorgSplitFull', ['findTopRow'], 'look', ['full screen', 'fullscreen', 'maximize'], { go: 'full' }),
  tool('minimal', 'sessionQuiet', ['stripChangeTheme'], 'look', ['minimal', 'quiet', 'hide everything', 'distraction free'], { press: [rail('theme')], light: '[aria-labelledby="wz-tc-df"]' }),
  tool('privacy', 'findPrivacy', ['stripSettings'], 'gear', ['privacy', 'what you keep', 'terms'], { go: 'privacy' }),
  tool('signout', 'cascadeSettingsSignOut', ['stripSettings'], 'gear', ['sign out', 'log out', 'account'], { press: [rail('settings'), '[data-account-fold]'] }),
  // EVERY SWITCH IN SETTINGS (Fable, Dec 25, 9:09 am: "type 'names on icons' and nothing comes")
  flip('fademenus', 'settingsFadeMenus', ['fade the menus', 'fade menus', 'menus fade'], '[data-fade-menus]'),
  flip('iconnames', 'settingsRailNames', ['names on icons', 'icon names', 'rail names', 'labels'], '[data-rail-names-switch]'),
  flip('turnsound', 'findTurnSound', ['page turn sound', 'page-turn', 'turning sound'], '.wz-cascade-turnsound'),
  flip('offernames', 'settingsOfferNames', ['offer to connect', 'name i type', 'connect a name'], '[data-offer-names]'),
  flip('noerase', 'settingsNoErasing', ['no erasing', 'erasing', 'forward only', 'backspace'], '[data-no-erasing]'),
  flip('askdelete', 'settingsAskBeforeDelete', ['ask before deleting', 'confirm delete', "don't ask me again"], '[data-ask-delete]'),
  flip('freeprompts', 'settingsFreePrompts', ['prompts', 'writing prompts', 'sprint prompts'], '[data-sprint-use]', { ai: true }),
  flip('progressbars', 'reorgProgressBars', ['progress bar', 'progress bars'], '[data-reorg-default="progress"]', { press: [rail('settings'), '[data-defaults-fold]'], needs: 'menu' }),
  flip('sharedoors', 'settingsShareDoors', ['share which doors', 'alpha'], '[data-share-doors]', { press: ACCOUNT, when: 'alpha' }),
  flip('totals', 'settingsTotalsOut', ['leave me out', 'totals'], '[data-totals-out]', { press: ACCOUNT, when: 'totals' }),
  // EVERY ROW IN THEMES, in the looks that have it (components/settings/ThemeCustomize.tsx)
  row('shade', 'themesShade', ['machina'], ['shade', 'warm', 'cool']),
  row('runStrip', 'themesRunStrip', ['machina'], ['run strip']),
  row('pergola', 'themesPergola', ['plateau'], ['pergola']),
  row('pergolaShadow', 'themesPergolaShadow', ['plateau'], ['pergola shadow', 'shadow']),
  row('leaves', 'themesLeaves', ['plateau'], ['leaves', 'wind']),
  row('rhizome', 'themesRhizome', ['plateau'], ['rhizome', 'vines']),
  row('glitch', 'themesGlitch', ['flux'], ['glitch']),
  row('flicker', 'footMenuFlicker', ['flux'], ['flicker']),
  row('tears', 'sessionTears', ['flux'], ['screen tears', 'tears']),
  row('ground', 'themesGround', ['flux'], ['moving ground']),
  row('hologram', 'themesHologram', ['flux'], ['hologram', 'corridor']),
  row('grid', 'themesGrid', ['flux'], ['grid']),
  row('accent', 'themesAccent', ['machina', 'plateau'], ['accent color', 'accent'], '[data-tc-colour="accent"]'),
  row('pagecolor', 'themesPagePick', ['machina', 'plateau', 'flux'], ['page color', 'paper color'], '[data-tc-colour="page"]'),
  row('tabs', 'themesTabs', ['plateau'], ['tab colors'], '[data-tc-colour="tabs"]'),
  row('glow', 'themesGlow', ['flux'], ['glow'], '[data-tc-colour="glow"]'),
  row('sky', 'themesSky', ['nomad'], ['stars', 'stars and walk']),
  row('menusOnPage', 'themesMenusOnPage', ['nomad'], ['menus on the page'], undefined, { land: 'old' }),
  row('menusLaidOut', 'themesMenusLaidOut', ['nomad'], ['menus laid out'], undefined, { land: 'old' }),
  row('horizon', 'themesHorizon', ['nomad'], ['horizon', 'clock'], undefined, { land: 'old' }),
  row('ember', 'themesEmber', ['nomad'], ['ember'], undefined, { land: 'old' }),
  row('calm', 'themesCalm', ['nomad'], ['calm lifts'], undefined, { land: 'old' }),
  row('lookUp', 'themesLastGoal', ['nomad'], ['last finished goal', 'look up'], undefined, { land: 'old' }),
  row('clearEach', 'themesClearEach', ['nomad'], ['clear the sky at each goal'], undefined, { land: 'old' }),
  row('clear', 'themesClearSky', ['nomad'], ['clear the sky'], undefined, { land: 'old' }),
];
