// THE ONE LIST OF EVERY TOOL (TRUST; build brief, piece J, Dec 25): Find or Do offers these and nothing else, each with the word it goes by, where it lives, the everyday words for it, and what opening it does.
// A new tool is named here, or it cannot be found (a check will hold that). Nothing is saved.
import type { DeskTermId } from '../../store/lexicon/terms';
import { SILHOUETTES_DOOR } from '../../store/facesGate';

export type FindIcon = 'export' | 'lines' | 'note' | 'replace' | 'look' | 'gear' | 'people' | 'stack' | 'pen' | 'check' | 'trash' | 'shelf' | 'keys' | 'voice' | 'board' | 'page' | 'find' | 'card' | 'line' | 'picture' | 'graph';
export type FindGo = 'export' | 'replace' | 'notes' | 'trash' | 'shelf' | 'shortcuts' | 'new' | 'script' | 'family' | 'timeline' | 'map' | 'import' | 'comment' | 'privacy' | 'full' | 'say' | 'find' | 'tags' | 'copies' | 'curl' | 'chart' | 'faces';
/** Where she must be for a tool to open (Fable, Dec 25, 2:23 am: "only what can be opened from where she is"): a Page of any kind, a Page of prose, a script, a Map, a Page with Names, a Page in a Project with a World, a Board of any kind (a Map too), a Page with a Style Guide (a paper or an article), a paper. */
export type FindNeeds = 'page' | 'board' | 'prose' | 'script' | 'map' | 'names' | 'menu' | 'out' | 'world' | 'styled' | 'paper';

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
  /** Where the keyboard goes when that is not what is lit (Scenes: the scene she is in). */
  keys?: string;
  /** The way when that tab does not stand on this Page: Page Settings' Middle Tab, where she puts it there. */
  elsewhere?: Pick<FindTool, 'press' | 'light'>;
  /** Gone with No AI on. */
  ai?: true;
  /** A row of Themes, or a switch of Settings, stands only in the looks that have it; `old` only with Nomad as it was. */
  looks?: readonly string[];
  land?: 'old';
  /** Offered only where the button here says this tool's own word (a Board's canvas is "Cards", and "Map" where it holds a land). */
  says?: string;
  /** A Settings switch only some accounts are shown: an invited Alpha writer's, or once the server says the totals switch is there. */
  when?: 'alpha' | 'totals';
  /** The door a `go` stands for, so the list can be held against the app's doors (find-or-do-unit-dec25 F2). */
  door?: string;
  go?: FindGo;
  needs?: FindNeeds;
}

const flat = (s: string): string => ` ${s.toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;
/** HOW NEAR A TOOL IS TO WHAT SHE TYPED (Fable, Dec 26): 0 its name begins so, 1 its name holds it, 1.5 it is an everyday word for it, 2 one begins so, 3 one holds it; from 4, what she typed holds its name or one of its words whole ("dark mode", "how do I
 *  print this"), the longer the nearer. A line of more than six words is one of hers she is looking for, not an ask. Null: not this one. `word` in lower case. */
export function nearTool(name: string, everyday: readonly string[], word: string): number | null {
  const n = name.toLowerCase();
  if (n.includes(word)) return n.startsWith(word) ? 0 : 1;
  if (everyday.includes(word)) return 1.5;
  // an everyday word counts from the beginning of a word in it, never from the middle: "play" found New Script by "screenplay" and "lock" found Free Write by "writers block" (NOMAD, Dec 26)
  if (everyday.some((e) => ` ${e}`.includes(` ${word}`))) return everyday.some((e) => e.startsWith(word)) ? 2 : 3;
  const said = flat(word);
  if (/^ (?:\S+ ){7}/.test(said)) return null;
  const held = Math.max(0, ...[n, ...everyday].map(flat).map((e, i) => (e.length > 3 && said.includes(e) ? e.length + (i ? 0 : 0.5) : 0)));   // its own name a little before a word for it
  return held ? 4 + 1 / held : null;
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
// THE NEW MAP'S TRAY (FIX, Dec 30): the Land button gave way to the dice, and Star Chart and Town are two chips in what it opens
const newMap = (kind: 'stars' | 'town'): Pick<FindTool, 'press' | 'light'> => ({ press: ['[data-atlas-act="dice"]', `[data-terrain-kind="${kind}"]`] });
const tool = (id: string, word: DeskTermId, home: readonly DeskTermId[], icon: FindIcon, everyday: readonly string[], more: Partial<FindTool> = {}): FindTool => ({ id, word, home, icon, everyday, ...more });
// a switch of Settings, and a row of Themes (its name is its word): each opens its panel and is itself lit
const flip = (id: string, word: DeskTermId, everyday: readonly string[], light: string, more: Partial<FindTool> = {}): FindTool => tool(id, word, ['stripSettings'], 'gear', everyday, { press: SETTING, light, ...more });
const row = (id: string, word: DeskTermId, looks: readonly string[], everyday: readonly string[], light = `[data-tc-row="${id}"]`, more: Partial<FindTool> = {}): FindTool => tool(`look-${id}`, word, ['stripChangeTheme'], 'look', everyday, { press: LOOK_ROW, light, looks, ...more });

// a Board's own (Fable, Dec 26): what stands on its edge, lit for her to press, and its views, turned to at once (the ones not in the row are under More)
const edge = (id: string): string => `[data-board-edge="${id}"]`;
const onEdge = (id: string, word: DeskTermId, icon: FindIcon, everyday: readonly string[]): FindTool => tool(`board-${id}`, word, ['boardEdgeTools'], icon, everyday, { light: edge(id), needs: 'board' });
const view = (id: string, word: DeskTermId, icon: FindIcon, everyday: readonly string[], under = false): FindTool => tool(`view-${id}`, word, under ? ['findTopRow', 'boardViewMore'] : ['findTopRow'], icon, everyday,
  { press: under ? ['[data-board-more]', `.wz-view-menu [data-view="${id}"]`] : [`.wz-view-words > [data-view="${id}"]`], ...(under ? { light: '[data-board-more]' } : { says: `.wz-view-words > [data-view="${id}"]` }), needs: 'board' });

// what stands in the Text menu itself, lit there for her to press
const onText = (id: string, word: DeskTermId, light: string, everyday: readonly string[]): FindTool => tool(id, word, ['inkLetterText'], 'look', everyday, { press: [front('text')], light, needs: 'prose' });
// a screenplay's own (Fable, Dec 26): its front tabs are Elements, Names and Scenes, its back ones Structure and Story Bible, and each kind of line is lit in Elements
const element = (type: string, word: DeskTermId, everyday: readonly string[]): FindTool => tool(`el-${type}`, word, ['scriptElements'], 'lines', everyday, { press: [front('text')], light: `[data-script-element="${type}"]`, needs: 'script' });
// the five modes of a Page, turned to at once
const WRITES: ReadonlySet<string> = new Set(['draft', 'freewrite', 'revise']);
const mode = (key: string, word: DeskTermId, icon: FindIcon, everyday: readonly string[]): FindTool => tool(`mode-${key}`, word, ['findTopRow'], icon, everyday, { press: [`[data-mode-key="${key}"]`], needs: 'page', ...(WRITES.has(key) ? { keys: '.mode-pagecol .forward-only-editor, .script-el-active' } : {}) });   // (a mode she writes in: the keyboard goes to her words. From Publish it stayed on the tab, and Esc did not take it off: NOMAD, Dec 26)

// what New holds, asked for as she would ask (Fable, Dec 25, 3:54 pm): "new board", "add a map", "make a story"
const making = (...things: string[]): string[] => things.flatMap((x) => ['new', 'add a', 'add', 'make a', 'make', 'start a', 'start'].map((v) => `${v} ${x}`));

export const FIND_TOOLS: readonly FindTool[] = [
  mode('freewrite', 'modeFreeWrite', 'pen', ['free write', 'freewrite', 'sprint', 'typewriter', 'just write', 'stuck', 'writers block', 'block', 'unblock', 'inspire', 'inspiration', 'prompt', 'brainstorm', 'diary', 'morning pages']),
  mode('draft', 'modeDraft', 'pen', ['draft', 'write', 'compose']),
  mode('revise', 'modeRevise', 'check', ['revise', 'edit', 'proofread', 'track changes']),
  mode('workshop', 'modeWorkshop', 'people', ['workshop', 'readers', 'critique partners', 'share']),
  mode('publish', 'modePublish', 'export', ['publish', 'finish', 'submit']),
  onEdge('card', 'boardEdgeCard', 'card', ['card', 'new card', 'add a card']),
  onEdge('line', 'boardEdgeLine', 'line', ['line', 'arrow', 'connect', 'join two cards']),
  onEdge('draw', 'boardEdgeDraw', 'pen', ['draw', 'drawing', 'pen', 'ink', 'sketch']),
  onEdge('picture', 'boardEdgePicture', 'picture', ['picture', 'image', 'photo', 'photograph']),
  onEdge('page', 'boardEdgePage', 'page', ['a page', 'page on the board', 'bring a page']),
  onEdge('preset', 'boardEdgePreset', 'stack', ['preset', 'template', 'deal cards']),
  tool('board-bring', 'boardEdgeBring', ['boardEdgeAbout'], 'note', ['bring in', 'source', 'sources', 'research', 'connect page', 'connect a page'], { press: [edge('bring')], needs: 'board' }),
  view('open', 'boardViewCards', 'board', ['cards', 'corkboard', 'pinboard']),
  view('storyboard', 'boardViewStoryboard', 'board', ['storyboard', 'columns', 'side by side']),
  view('outline', 'boardViewOutline', 'lines', ['plan', 'outline', 'list'], true),
  view('walk', 'boardViewWalk', 'page', ['walk', 'one card at a time', 'present', 'slideshow'], true),
  tool('export', 'exportTitle', ['findTopRow'], 'export', ['download', 'word', 'pdf', 'save as', 'send', 'print', 'docx', 'epub', 'kindle', 'ebook', 'e-book', 'web page', 'html', 'markdown', 'submission', 'manuscript format', 'book cover', 'book size', 'fdx', 'fountain', 'final draft file', 'justify', 'justified', 'justified text'], { go: 'export', needs: 'out' }),
  tool('curlquotes', 'curlQuotes', ['inkLetterText'], 'replace', ['curly quotes', 'smart quotes', 'quote marks', 'apostrophes', 'curl quotes', 'straight quotes'], { go: 'curl', needs: 'prose' }),
  tool('margins', 'findMargins', ['inkLetterText', 'findPageSettings'], 'lines', ['margin', 'page size', 'paper', 'indent the page'], { press: SETUP, needs: 'prose' }),
  tool('footnote', 'reorgNoteFootnote', ['inkLetterText'], 'note', ['footnote', 'endnote', 'note at the bottom', 'cite'], { press: [front('text')], light: '[data-note-pick="footnote"]', needs: 'prose' }),
  // the search panel itself: the finds lit in her Page one after another, This Page, the Project or Everything; and its Tags (Nothing is lost: the top row used to open it)
  tool('find', 'findInPage', ['reorgSearch'], 'find', ['find', 'search this page', 'find a word', 'step through'], { go: 'find', needs: 'menu' }),
  tool('tags', 'reorgSearchTags', ['reorgSearch'], 'check', ['tags', 'tag', 'rename a tag', 'merge tags'], { go: 'tags', needs: 'menu' }),
  tool('replace', 'findReplace', ['reorgSearch'], 'replace', ['replace', 'change every', 'rename'], { go: 'replace', needs: 'menu' }),
  tool('themes', 'stripChangeTheme', ['findLeftRail'], 'look', ['dark', 'night', 'light', 'color', 'look', 'theme', 'background', 'font of the app', 'arbor', 'machina', 'flux'], { press: [rail('theme')] }),
  tool('settings', 'stripSettings', ['findLeftRail'], 'gear', ['settings', 'preferences', 'spelling', 'sound', 'account', 'spell check', 'grammar'], { press: [rail('settings')] }),
  tool('shortcuts', 'keysTitle', ['stripSettings'], 'keys', ['keyboard', 'keys', 'shortcut', 'hotkey', 'help', 'how to', 'undo', 'redo', 'copy', 'paste', 'zoom'], { go: 'shortcuts' }),
  tool('newsection', 'reorgPartsNew', ['sectionsHeading'], 'stack', ['new chapter', 'new section', 'new scene', 'next chapter', 'page break', 'start a chapter', 'add a chapter'], { press: [front('parts')], light: '[data-parts-new]', needs: 'prose' }),
  tool('titlepage', 'reorgSpecialTitle', ['sectionsHeading'], 'page', ['title page', 'title', 'byline'], { press: SECTIONS_MORE, light: '[data-special-pick="title"]', needs: 'page' }),
  onText('heading', 'draftHeading', '[data-para-pick="h1"]', ['heading', 'headline', 'subtitle', 'chapter title']),
  onText('bold', 'keysBold', '.wz-sliver-panel [data-tip^="Bold"]', ['bold', 'strong']),
  onText('italic', 'keysItalic', '.wz-sliver-panel [data-tip^="Italic"]', ['italic', 'italics', 'emphasis']),
  onText('underline', 'keysUnderline', '.wz-sliver-panel [data-tip^="Underline"]', ['underline']),
  onText('center', 'draftAlignCenter', '[data-format-glyph="align-center"]', ['center', 'centre', 'align', 'alignment', 'align right', 'right align', 'left align']),
  onText('quote', 'reorgAaQuote', '[data-format-glyph="quote"]', ['quote', 'block quote', 'quotation', 'epigraph']),
  onText('scenebreak', 'reorgSceneBreak', '[data-scene-break]', ['scene break', 'asterisks', 'divider']),
  onText('bullets', 'draftListBullets', '[data-lists-kind="bullets"]', ['bullets', 'bullet list', 'bullet points', 'list']),
  onText('numbered', 'draftListNumbers', '[data-lists-kind="numbers"]', ['numbered list', 'numbered', 'numbers']),
  onText('clearformat', 'reorgClearFormat', '[data-clear-format]', ['clear formatting', 'remove formatting', 'plain text', 'no formatting', 'unformat']),
  onText('strike', 'stylingStrike', '.wz-sliver-panel [data-tip="Strikethrough"]', ['strikethrough', 'cross out']),
  onText('endnote', 'reorgNoteEndnote', '[data-note-pick="endnote"]', ['endnote']),
  onText('cite', 'citeDo', '[data-text-cite]', ['cite', 'citation', 'quote a source']),
  onText('symbols', 'reorgTextSymbols', '[data-text-fold="symbols"]', ['symbol', 'special character', 'special characters', 'accents', 'em dash', 'copyright sign']),
  tool('headers', 'pageSetupHeaders', ['inkLetterText', 'findPageSettings'], 'lines', ['header', 'running head', 'top of the page'], { press: SETUP, light: '[data-switch="headers"]', needs: 'prose' }),
  tool('footers', 'pageSetupFooters', ['inkLetterText', 'findPageSettings'], 'lines', ['footer', 'foot of the page'], { press: SETUP, light: '[data-switch="footers"]', needs: 'prose' }),
  tool('scenes', 'scriptScenesCol', ['scriptElements'], 'stack', ['scene', 'scenes', 'scene list', 'section', 'sections', 'act', 'acts', 'reorder', 'rearrange', 'move a scene'], { press: [front('parts')], keys: '[data-scene-li][data-here] [data-scene]', needs: 'script' }),
  tool('newscene', 'scriptNewScene', ['scriptScenesCol'], 'stack', ['new scene', 'add a scene', 'next scene', 'start a scene'], { press: [front('parts')], light: '[data-scene-new]', needs: 'script' }),
  element('scene', 'scriptElScene', ['slugline', 'slug line', 'int', 'ext', 'heading']),
  element('action', 'scriptElAction', ['action', 'description', 'stage direction']),
  element('character', 'scriptElCharacter', ['cue', 'character name', 'who speaks']),
  element('paren', 'scriptElParen', ['parenthetical', 'wryly', 'how they say it']),
  element('dialogue', 'scriptElDialogue', ['dialogue', 'dialog', 'speech', 'line of dialogue']),
  element('transition', 'scriptElTransition', ['transition', 'cut to', 'fade out', 'dissolve']),
  element('shot', 'scriptElShot', ['shot', 'camera', 'close up', 'angle on']),
  tool('structure', 'scriptStructure', ['scriptStructure'], 'check', ['structure', 'plan', 'outline', 'beat', 'plot', 'synopsis', 'logline', 'checklist'], { press: [back('plan')], needs: 'script' }),
  tool('bible', 'guideProjPageStoryBible', ['guideProjPageStoryBible'], 'note', ['story bible', 'facts', 'research', 'source', 'sources', 'link', 'split screen', 'beside', 'side by side', 'compare'], { press: [back('links')], needs: 'script' }),
  tool('names', 'reorgMiddleNames', ['inkLetterText'], 'people', ['character', 'person', 'people', 'cast', 'who', 'location', 'villain', 'hero'], { press: [front('names')], elsewhere: middle('names'), needs: 'names' }),
  tool('sections', 'sectionsHeading', ['inkLetterText'], 'stack', ['chapter', 'section', 'scene', 'part', 'contents', 'outline of the book', 'split', 'merge', 'reorder', 'rearrange', 'move a chapter'], { press: [front('parts')], keys: '[data-part-row][aria-current="true"]', needs: 'prose' }),   // (the keyboard on her own row, as Scenes has it: Alt and an arrow moves it, Shift + F10 is its menu)
  tool('ink', 'railInk', ['inkLetterText'], 'pen', ['draw', 'drawing', 'pen', 'handwriting', 'sketch'], { press: [front('ink')], elsewhere: middle('ink'), needs: 'prose' }),   // (a screenplay has no drawing: Nick, Dec 22)
  tool('plan', 'reorgBackPlan', ['reorgBackPlan'], 'check', ['plan', 'outline', 'beat', 'structure', 'checklist', 'synopsis', 'logline', 'plot'], { press: [back('plan')], needs: 'prose' }),
  tool('listen', 'readAloud', ['findFeedback'], 'voice', ['listen', 'read to me', 'voice', 'speak', 'hear', 'out loud'], { press: [back('tutor')], light: '[data-read-aloud]', needs: 'prose' }),
  tool('projects', 'findProjects', ['findLeftRail'], 'stack', ['project', 'projects', 'drawer', 'folder', 'series', 'book'], { press: [rail('reorg-projects')] }),
  tool('pages', 'findPages', ['findLeftRail'], 'page', ['pages', 'documents', 'docs', 'recent', 'my writing', 'move a page', 'duplicate', 'copy this page'], { press: [rail('reorg-docs')] }),
  tool('boards', 'stripPlan', ['findLeftRail'], 'board', ['boards', 'cards', 'corkboard', 'index cards'], { press: [rail('plan')] }),
  tool('unfiled', 'reorgUnfiled', ['findLeftRail'], 'shelf', ['unfiled', 'loose pages', 'no project'], { press: [rail('reorg-unfiled')] }),
  tool('figures', 'reorgMiddleFigures', ['inkLetterText'], 'board', ['figure', 'table', 'chart', 'picture', 'image', 'photo', 'photograph'], { press: [front('figures')], elsewhere: middle('figures'), needs: 'prose' }),
  // A CHART IN ONE PRESS (Fable, Dec 26): an empty chart in her Page, the keyboard in its first box (first on the list for "chart")
  tool('chart', 'figuresChart', ['reorgMiddleFigures'], 'graph', ['chart', 'graph', 'pie chart', 'bar chart', 'line chart'], { go: 'chart', door: '[data-figure-make="chart"]', needs: 'prose' }),
  tool('gathered', 'findPageNotes', ['drawerPlaceNotes'], 'note', ['source', 'sources', 'research', 'citation', 'link', 'story bible', 'assets', 'split screen', 'beside', 'side by side', 'compare'], { press: [back('links')], needs: 'prose' }),
  tool('feedback', 'findFeedback', ['findFeedback'], 'check', ['feedback', 'ai', 'ask', 'critique', 'review', 'comments', 'continuity', 'reader', 'facts', 'slow', 'missing', 'file it', 'from my notes', 'interview'], { press: [back('tutor')], elsewhere: { press: ['[data-board-edge="feedback"]'] }, needs: 'menu' }),   // (a Board has it on its edge)
  tool('notes', 'drawerPlaceNotes', ['findLeftRail'], 'note', ['note', 'idea', 'jot', 'scrap'], { go: 'notes', door: rail('journal') }),
  tool('trash', 'drawerPlaceTrash', ['findLeftRail'], 'trash', ['deleted', 'delete', 'bin', 'recover', 'restore', 'get back', 'undo delete'], { go: 'trash', door: rail('trash') }),
  tool('shelf', 'drawerPlaceShelf', ['findLeftRail'], 'shelf', ['archive', 'put away', 'later'], { go: 'shelf' }),
  // THE WORDS THAT FOUND NOTHING (Fable, Dec 25, 7:49 am)
  tool('typeface', 'typeFace', ['inkLetterText'], 'look', ['font', 'typeface', 'serif', 'lettering', 'times', 'times new roman', 'arial', 'courier', 'garamond'], { press: [front('text')], light: '[data-font-line] .wz-type-face, .wz-sliver-type .wz-type-face', needs: 'prose' }),
  tool('size', 'typeSizeWord', ['inkLetterText'], 'look', ['font size', 'text size', 'type size', 'bigger', 'smaller', 'larger'], { press: [front('text')], light: '[data-font-line] .wz-type-num, .wz-sliver-type .wz-type-num', needs: 'prose' }),
  tool('worldroom', 'worldRoom', ['findLeftRail'], 'board', ['world', 'my world', 'people and places', 'story world'], { press: ['[data-world-door]'], needs: 'world' }),   // "world" offered it beside her Page and never the room itself (NOMAD, Dec 26)
  tool('worldbeside', 'findWorldBeside', ['drawerPlaceNotes'], 'board', ['split screen', 'beside', 'side by side', 'your world', 'world beside'], { press: [back('links')], light: '[data-world-beside]', needs: 'world' }),
  tool('starchart', 'terrainKindStars', ['findMap'], 'board', ['star chart', 'stars', 'constellation', 'sky'], { press: ['[data-map-tool="land"]', '[data-terrain-kind="stars"]'], elsewhere: newMap('stars'), needs: 'map' }),
  tool('town', 'terrainKindTown', ['findMap'], 'board', ['town', 'city', 'streets', 'village'], { press: ['[data-map-tool="land"]', '[data-terrain-kind="town"]'], elsewhere: newMap('town'), needs: 'map' }),
  tool('family', 'findFamilyTree', ['findNewBoard'], 'board', ['family', 'family tree', 'genealogy', 'ancestors', 'relations', ...making('family', 'family tree')], { go: 'family' }),
  tool('timeline', 'findTimeline', ['findNewBoard'], 'board', ['timeline', 'dates', 'history', 'when', ...making('timeline')], { go: 'timeline' }),
  tool('map', 'findMap', ['findNewBoard'], 'board', ['map', 'land', 'places', 'world', 'star chart', 'town', ...making('map')], { go: 'map' }),
  tool('page', 'findNewPage', ['findLeftRail'], 'page', ['start', 'write something', 'diary', 'journal entry', ...making('page', 'story')], { go: 'new' }),
  tool('board', 'findNewBoard', ['findLeftRail'], 'board', making('board'), { go: 'new' }),
  // forty pages from the keyboard (NOMAD, Dec 26): "script" and "new script" found nothing, and "screenplay" found a Board only. It makes one at once, as New's own tile does
  tool('script', 'findNewScript', ['findLeftRail'], 'page', ['screenplay', 'teleplay', ...making('script', 'screenplay')], { go: 'script' }),   // (a stage play is its own preset, with a play's page)
  // FABLE'S LIST (Dec 25, 2:23 am): each a thing a writer types
  tool('track', 'trackChanges', ['inkLetterText'], 'check', ['track changes', 'revisions', 'redline', 'suggestions', 'edits', 'what did i change', 'what changed'], { press: ['[data-mode-key="revise"]', front('text')], light: '[data-track-switch]', needs: 'prose' }),
  tool('comment', 'marksComment', ['findFeedback'], 'note', ['comment', 'note in the margin', 'annotate'], { go: 'comment', needs: 'prose' }),
  tool('highlight', 'findHighlight', ['findFeedback'], 'pen', ['highlight', 'mark the words', 'color the words'], { press: [back('tutor')], light: '[data-mark-colour]', needs: 'prose' }),
  tool('checkscript', 'scriptCheck', ['findFeedback'], 'check', ['check my script', 'script check', 'mistakes', 'errors', 'problems', 'proofread'], { press: [back('tutor'), '[data-fb-foot="checks"] .wz-fb-foot-head'], light: '[data-script-check-go]', needs: 'script' }),
  tool('tableread', 'tableRead', ['findFeedback'], 'voice', ['table read', 'read the script', 'voices', 'listen'], { press: [back('tutor')], light: '[data-read-aloud]', needs: 'script' }),
  tool('print', 'exportPrint', ['exportTitle'], 'export', ['print', 'printer', 'paper copy'], { go: 'export', needs: 'page' }),
  tool('import', 'reorgImportDraft', ['findNewPage'], 'page', ['import', 'open a file', 'bring in', 'word file', 'scrivener', 'final draft'], { go: 'import' }),
  tool('numbers', 'pageSetupNumbers', ['inkLetterText', 'findPageSettings'], 'lines', ['page numbers', 'numbering'], { press: SETUP, needs: 'prose' }),
  tool('spacing', 'pageSetupLineSpacing', ['inkLetterText', 'findPageSettings'], 'lines', ['line spacing', 'double space', 'double spaced', 'single spaced', 'one and a half', '1.5', 'leading'], { press: SETUP, needs: 'prose' }),
  tool('goal', 'findWordGoal', ['stripSettings', 'findSession'], 'check', ['word goal', 'goal', 'timer', 'word count', 'sprint', 'progress', 'stats', 'statistics', 'streak', 'how many words', 'pomodoro'], { press: [rail('settings'), '[data-session-fold]'], needs: 'page' }),   // (a Board has no Session)
  tool('rename', 'scriptRename', ['reorgMiddleNames'], 'replace', ['rename', 'rename everywhere', 'change a name'], { press: [front('names')], light: '[data-cast-rename]', elsewhere: middle('names'), needs: 'names' }),
  tool('forge', 'castForge', ['reorgMiddleNames'], 'people', ['name forge', 'name ideas', 'make up a name', 'name generator', 'random name', 'dice'], { press: [front('names')], elsewhere: middle('names'), needs: 'names' }),
  ...(SILHOUETTES_DOOR ? [tool('silhouettes', 'diceSil', ['reorgMiddleNames'], 'people', ['silhouettes', 'portrait', 'figure of a person'], { press: [front('names')], elsewhere: middle('names'), needs: 'names' })] : []),
  // FACES (INK; Fable, Dec 26): its own row, which opens its window from anywhere
  tool('faces', 'facesDoor', ['reorgMiddleNames'], 'people', ['faces', 'face', 'portrait', 'figure of a person', ...(SILHOUETTES_DOOR ? [] : ['silhouettes'])], { go: 'faces' }),
  tool('terrain', 'terrainDoor', ['findMap'], 'board', ['terrain', 'randomize', 'land', 'mountains', 'coast'], { light: '[data-map-tool="land"], [data-atlas-act="dice"]', needs: 'map' }),
  tool('dictate', 'dictate', ['findPageFoot'], 'voice', ['dictate', 'speak', 'voice typing', 'talk to type', 'dictation', 'microphone'], { light: '.wz-dictate', needs: 'page' }),
  tool('analyze', 'analyzeName', ['findFeedback'], 'check', ['analyze', 'analyse', 'my project', 'report'], { press: [back('tutor'), '.wz-fb-foot-head'], light: '[data-analyze-card]', needs: 'page' }),   // (a Board's Checks have it not)
  tool('said', 'whereSaid', ['reorgMiddleNames'], 'find', ['where did i say', 'who said', 'mentions'], { press: [front('names')], elsewhere: middle('names'), needs: 'names' }),
  tool('continuity', 'ccName', ['findFeedback'], 'check', ['continuity', 'consistency', 'contradiction'], { press: [back('tutor'), '.wz-fb-foot-head'], light: '[data-cc-door]', needs: 'prose', ai: true }),
  tool('index', 'idxTitle', ['sectionsHeading'], 'stack', ['index', 'build index', 'back of the book'], { press: SECTIONS_MORE, light: '[data-special-pick="index"]', needs: 'prose' }),
  tool('contents', 'findContents', ['sectionsHeading'], 'stack', ['contents', 'table of contents', 'toc'], { press: SECTIONS_MORE, light: '[data-special-pick="toc"]', needs: 'prose' }),
  tool('abstract', 'findAbstract', ['sectionsHeading'], 'page', ['abstract'], { press: SECTIONS_MORE, light: '[data-special-pick="abstract"]', needs: 'paper' }),
  // a paper's or an article's Style Guide, its fold open and one style lit for her to press: the one she named, else hers (findPapers.ts; FindOrDo.tsx)
  tool('styleguide', 'reorgDocStyleGuide', ['inkLetterText'], 'look', ['mla', 'apa', 'chicago', 'turabian', 'ap style', 'citation style', 'paper format', 'format my paper'], { press: [front('text'), '[data-text-fold="styleguide"]'], light: '[data-style-guide="none"]', needs: 'styled' }),
  tool('bibliography', 'reorgSpecialBibliography', ['sectionsHeading'], 'stack', ['bibliography', 'works cited', 'references'], { press: SECTIONS_MORE, light: '[data-special-pick="sources"]', needs: 'prose' }),
  tool('phone', 'findShowPhone', ['findOnPhone'], 'page', ['phone', 'show on my phone', 'hand over', 'mobile', 'tablet', 'ipad'], { go: 'say' }),
  tool('download', 'settingsDownloadAll', ['stripSettings'], 'export', ['download everything', 'backup', 'export all', 'my data', 'autosave', 'sync', 'save everything'], { press: [rail('settings'), '[data-account-fold]'], light: '[data-download-everything]' }),
  tool('saved-copies', 'savedCopies', ['inkLetterText'], 'lines', ['version', 'versions', 'snapshot', 'back up', 'backup', 'save as', 'save a copy', 'keep this draft', 'old draft', 'history', 'restore', 'go back'], { go: 'copies', needs: 'page' }),   // (after Download Everything and the Trash: "backup" is all her work, "restore" a thing she deleted; this one stands under them)
  tool('noai', 'settingsNoAi', ['stripSettings'], 'gear', ['no ai', 'turn off ai', 'private'], { press: [rail('settings')], light: '[data-no-ai]' }),
  tool('full', 'reorgSplitFull', ['findTopRow'], 'look', ['full screen', 'fullscreen', 'maximize'], { go: 'full' }),
  tool('minimal', 'sessionQuiet', ['stripChangeTheme'], 'look', ['minimal', 'quiet', 'hide everything', 'distraction free', 'focus', 'zen', 'hide the menus'], { press: [rail('theme')], light: '[aria-labelledby="wz-tc-df"]' }),
  tool('privacy', 'findPrivacy', ['stripSettings'], 'gear', ['privacy', 'what you keep', 'terms'], { go: 'privacy' }),
  tool('signout', 'cascadeSettingsSignOut', ['stripSettings'], 'gear', ['sign out', 'log out', 'account', 'email', 'password', 'delete account'], { press: [rail('settings'), '[data-account-fold]'] }),
  // EVERY SWITCH IN SETTINGS (Fable, Dec 25, 9:09 am: "type 'names on icons' and nothing comes")
  flip('fademenus', 'settingsFadeMenus', ['fade the menus', 'fade menus', 'menus fade'], '[data-fade-menus]'),
  flip('iconnames', 'settingsRailNames', ['names on icons', 'icon names', 'rail names', 'labels'], '[data-rail-names-switch]', { looks: ['machina', 'plateau', 'flux'] }),
  flip('floatingtext', 'settingsFloatingText', ['names on icons', 'icon names', 'rail names', 'labels', 'menu text', 'words beside the marks'], '[data-nomad-words-switch]', { looks: ['nomad'] }),   // Nomad's, in the same place of Settings (Nick, Dec 30)
  flip('turnsound', 'findTurnSound', ['page turn sound', 'page-turn', 'turning sound'], '.wz-cascade-turnsound'),
  flip('offernames', 'settingsOfferNames', ['offer to connect', 'name i type', 'connect a name'], '[data-offer-names]'),
  flip('sectionquestions', 'sectionQuestions', ['questions', 'gray question', 'hint', 'hints'], '[data-section-questions]'),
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
  row('transition', 'themesTransition', ['nomad'], ['transition', 'sunset', 'sunrise']),
  row('menusOnPage', 'themesMenusOnPage', ['nomad'], ['menus on the page'], undefined, { land: 'old' }),
  row('menusLaidOut', 'themesMenusLaidOut', ['nomad'], ['menus laid out'], undefined, { land: 'old' }),
  row('horizon', 'themesHorizon', ['nomad'], ['horizon', 'clock'], undefined, { land: 'old' }),
  row('ember', 'themesEmber', ['nomad'], ['ember'], undefined, { land: 'old' }),
  row('calm', 'themesCalm', ['nomad'], ['calm lifts'], undefined, { land: 'old' }),
  row('lookUp', 'themesLastGoal', ['nomad'], ['last finished goal', 'look up'], undefined, { land: 'old' }),
  row('clearEach', 'themesClearEach', ['nomad'], ['clear the sky at each goal'], undefined, { land: 'old' }),
  row('clear', 'themesClearSky', ['nomad'], ['clear the sky'], undefined, { land: 'old' }),
];
