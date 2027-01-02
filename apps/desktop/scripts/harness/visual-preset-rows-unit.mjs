// PRESETS-B - A BOARD'S FOUR VISUAL PRESETS: THE ROWS, BROWSERLESS (Fable, Dec 4, 12:19 am: "PRESETS-B owns the heading, rows, press, \"It Makes\", \"?\", search words and every word"; 12:53 am: the three defaults, yes).
// The words are the load sheet's (F:\wrizo-work\fable-orders\load-sheet-visual.md) as ruled; what each preset lays out is VISUAL-B's store/visualPresets.ts (its own unit: visual-presets-unit.mjs). No browser, no box:
// decks/visual.ts, the deck library, reorg/searchWords.ts and the lexicon are bundled with esbuild against a fake browser; each law is given a mutant (a text rewrite of a source file) that must LAND and turn its own check red.
//   WORDS   the heading, the four names, "It Makes", "?" (in a line, what it does, the line it must say, the example), the question, its answers and the three grey prompts, word for word
//   LIST    four rows in the sheet's order; Thumbnail Sheet and Comic Pages ask "How many pages?" with their three answers, Storyboard and Map ask nothing; none deals a card through the deck engine
//   APART   beside the deck library, never in it: 28 decks, none of them a Visual one, and the Forms groups name none
//   ARRIVE  a row's answer and grey prompt reach VISUAL-B's function: the counts, the prompt on the cards, Comic with none, only NEW pieces back
//   SEARCH  the sheet's search words, kept and attached to no search
//   ONE     every new word that names a Page, Board or Card has its row in the one set of words, the same in every theme
// VERIFY: the verdict line at the foot (VISUAL-PRESET-ROWS-UNIT VERIFY).
// Run: node scripts/harness/visual-preset-rows-unit.mjs   (from apps/desktop; browserless)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { srcText, bundleText } from '../global-css.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const noCR = (t) => t.replace(/\r\n?/g, '\n');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// THE SHEET, as data (load-sheet-visual.md, with the Dec 4 rulings over it)
const WORDS = {
  visualHeading: 'Visual',
  visualThumbName: 'Thumbnail Sheet',
  visualComicName: 'Comic Pages',
  visualStoryName: 'Storyboard',
  visualMapName: 'Map',
  visualThumbMakes: 'Small page Sheets, eight to a row, each with a note.',
  visualComicMakes: 'Full-size page Sheets, four to a row, ready for panels.',
  visualStoryMakes: 'Twelve 16:9 frames, each with a note.',
  // PARKED (PRESETS-B, Dec 24, one Map: Visual's Map makes New Board's Map Board and stands first; Fable, next wave two 1a). The former line, verbatim:
  //>visualMapMakes: 'An open Board with a compass and a scale bar.',
  visualMapMakes: 'A Map Board, with Randomize Terrain and Draw Terrain waiting.',
  visualAskPages: 'How many pages?',
  visualCount4: 'Four',
  visualCount8: 'Eight',
  visualCount12: 'Twelve',
  visualCount16: 'Sixteen',
  visualCount24: 'Twenty-four',
  visualThumbPrompt: 'What is the one thing this page must show?',
  visualStoryPrompt: 'What does the camera see?',
  visualMapPrompt: 'How far does this line stand for?',
  visualThumbLine: 'A whole comic or picture book at a glance, one small page at a time.',
  visualThumbDoes: 'Each small Sheet stands for one page. You rough in where the panels and the big shapes go, and note what the page is for. Because they are small and side by side, you can see the pacing of the whole story before drawing any page properly.',
  visualThumbEg: 'A sixteen-page comic about a lost dog, with the dog found on page twelve.',
  visualComicLine: 'Blank comic pages to rough in, one Sheet for each page.',
  visualComicDoes: 'Each Sheet opens large to draw on. You add panels from Frames, rough the figures, and letter the dialogue with balloons and captions. The pages stay in order on the Board.',
  visualComicMust: 'These are for roughs. Take a page out with Export when you are ready to finish it in your art app.',
  visualComicEg: 'The first eight pages of a comic about a night ferry.',
  visualStoryLine: 'A film or animation planned shot by shot, one frame for each.',
  // SUPERSEDED (PRESETS-B, Dec 24: a Board plays; its "?" says a written time counts), verbatim:
  //> visualStoryDoes: 'Each frame is a Sheet in the shape of the screen. You sketch what the camera sees, and write the shot, the action, the dialogue and the time in the note under it. Drag a frame to change the order of the shots.',
  visualStoryDoes: 'Each frame is a Sheet in the shape of the screen. You sketch what the camera sees, and write the shot, the action, the dialogue and the time in the note under it. Drag a frame to change the order of the shots. A time written there, such as 4s, sets how long that frame stands when you press Play.',
  visualStoryEg: 'The opening of a short film: a kettle, a hand, a window, a face.',
  // PARKED (PRESETS-B, Dec 24, one Map: Visual's Map makes New Board's Map Board and stands first; Fable, next wave two 1a). The former line, verbatim:
  //>visualMapLine: 'An open Board to draw a place on, with a compass and a scale to start from.',
  visualMapLine: 'A Map Board: randomize a land or draw your own, and stand places on it.',
  // PARKED (PRESETS-B, Dec 24, one Map: Visual's Map makes New Board's Map Board and stands first; Fable, next wave two 1a). The former line, verbatim:
  //>visualMapDoes: 'You draw the coast, the roads and the rooms straight onto the Board. The compass and the scale bar are ordinary shapes: move them, change them or delete them. Add a text Card wherever a place needs a note.',
  visualMapDoes: 'Randomize Terrain makes you a land. Draw Terrain lets you draw your own coast, rivers and hills. See it flat or standing up, and stand your places on it.',
  // PARKED (PRESETS-B, Dec 24, one Map: Visual's Map makes New Board's Map Board and stands first; Fable, next wave two 1a). The former line, verbatim:
  //>visualMapEg: 'An island with one harbour, drawn for a story about a ferry that stops running.',
  visualMapEg: 'An island with one harbor, drawn for a story about a ferry that stops running.',
  // the four more (Fable, Dec 24, next wave two 1c)
  visualCharacterName: 'Character Sheet',
  visualCharacterMakes: 'Three upright Sheets, six frames for faces, and a note.',
  visualCharacterLine: 'One character from the front, side and back, with a row of faces.',
  visualCharacterDoes: 'Draw the front, side and back on the three Sheets, so the shape stays the same from every angle. Use the six frames for faces.',
  visualCharacterEg: 'A lighthouse keeper: the same coat from three sides, and six moods.',
  visualCharacterPrompt: 'What would you know them by in silhouette?',
  visualBeatsName: 'Beat Board',
  visualBeatsMakes: 'A frame for each row of your Plan, or twelve.',
  visualBeatsLine: 'Your Plan in pictures, one frame to a beat.',
  visualBeatsDoes: 'Each frame takes one row of your Plan and keeps its words under it. With no Plan you get twelve frames to fill.',
  visualBeatsEg: 'The beats of a heist, sketched before a word of the script.',
  visualBeatsPrompt: 'What is the single image of this beat?',
  visualDummyName: 'Book Dummy',
  visualDummyMakes: 'A cover and sixteen spreads, four to a row.',
  visualDummyLine: 'A picture book mocked up, spread by spread.',
  visualDummyDoes: 'Rough each spread as the book will open. Look at where the page turns fall and what waits on the far side.',
  visualDummyEg: 'A picture book about a fox who learns to wait.',
  visualDummyPrompt: 'What makes a reader turn this page?',
  visualSpreadName: 'Spread',
  visualSpreadMakes: 'One spread and a note.',
  visualSpreadLine: 'A single double page to work out.',
  visualSpreadDoes: 'Lay out two facing pages as one picture: where the eye starts, where the words sit, what crosses the fold.',
  visualSpreadEg: 'The middle of a comic, where the ship comes in.',
  // the four of wave three (Fable, Dec 24, 2:30 pm)
  visualEkonteName: 'E-konte (Anime Sheet)',
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note, so a notes Card is a Note). The old line:
  //> visualEkonteMakes: 'Four upright Sheets, five frames down the left of each, and a notes Card beside it.',
  visualEkonteMakes: 'Four upright Sheets, five frames down the left of each, and a Note beside it.',
  visualEkonteLine: 'An anime storyboard: the pictures in a column, the notes beside them.',
  visualEkonteDoes: 'Draw one shot in each small frame, top to bottom. Beside the Sheet, note the cut number, what happens, what is said and how long it lasts.',
  visualEkonteEg: 'A runner makes the last train: five cuts, four seconds.',
  visualEkontePrompt: 'What does the camera see? Cut, action, dialogue, time.',
  visualChartName: 'Chart Sketch',
  visualChartMakes: 'Four wide frames with a faint shape in each, and a note under each.',
  visualChartLine: 'Try a chart four ways before you build it.',
  visualChartDoes: 'Each frame has a faint shape to draw over: bars, a line, dots, or small ones side by side. Sketch your numbers into each and keep the one that reads fastest.',
  visualChartEg: 'Rents in five cities over ten years, drawn four ways.',
  visualChartPrompt: 'What should the reader see first?',
  visualGraphicName: 'Graphic Layout',
  visualGraphicMakes: 'One upright Sheet with five frames, and a note beside it.',
  visualGraphicLine: 'Lay out one graphic: headline, chart, notes, a second figure and the source.',
  visualGraphicDoes: 'The five frames hold the headline, the chart, its notes, a second figure and the source line. Draw each part in its frame. In Frames, a drag across one cuts it in two.',
  visualGraphicEg: 'Where a town’s water goes, told in one graphic.',
  visualGraphicPrompt: 'What is the one sentence this graphic proves?',
  visualLoopName: 'Loop Wall',
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note, and a lane a row). The old line:
  //> visualLoopMakes: 'Three lanes of Cards: every minute, every session, the whole game.',
  visualLoopMakes: 'Three rows of Notes: every minute, every session, the whole game.',
  visualLoopLine: 'See what your player does again and again.',
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note, and a lane a row). The old line:
  //> visualLoopDoes: 'Write one action on each Card in its lane: what happens every minute, what happens in a sitting, and what carries across the whole game. Add Cards as you go.',
  visualLoopDoes: 'Write one action on each Note in its row: what happens every minute, what happens in a sitting, and what carries across the whole game. Add Notes as you go.',
  visualLoopEg: 'A farming game: water and pick, then sell and build, then win back the valley.',
  visualLoopPrompt: 'What does the player do again and again?',
  visualLoopMinute: 'Every Minute',
  visualLoopSession: 'Every Session',
  visualLoopGame: 'The Whole Game',
  // the other page grids (Fable, Dec 24, wave four)
  visualSplashName: "Splash and Strips",
  visualSplashMakes: "Full-size page Sheets: one big panel over two strips.",
  visualSplashLine: "A big opening picture, then two rows of smaller ones.",
  visualSplashDoes: "Each Sheet has a wide panel at the top and two strips under it. Draw in the panels, or drag across one in Frames to cut it in two.",
  visualSplashEg: "The start of a chase: the harbor from above, then five quick looks.",
  visualMangaName: "Manga Five",
  visualMangaMakes: "Full-size page Sheets with five panels each, set out right to left.",
  visualMangaLine: "Five panels in a manga layout, read from the right.",
  visualMangaDoes: "Read each Sheet from its top right panel. The Sheets stand right to left on the Board too. In Frames, a drag across a panel cuts it in two.",
  visualMangaEg: "Two friends argue on a train, and the last panel is the window.",
  visualYonkomaName: "Yonkoma (Four Panels Down)",
  visualYonkomaMakes: "Full-size page Sheets with four equal panels down each, set out right to left.",
  visualYonkomaLine: "A four-panel strip: set it up, carry it on, turn it, land it.",
  visualYonkomaDoes: "Draw from the top down. The first two panels build the moment, the third turns it and the fourth lands it. The Sheets stand right to left on the Board.",
  visualYonkomaEg: "A cat, a full cup, a long look, a wet floor.",
  visualScrollName: "Scroll Strip",
  visualScrollMakes: "Tall panels with room between them, one Sheet under the next.",
  visualScrollLine: "A comic read by scrolling down, with the pauses drawn as space.",
  visualScrollDoes: "Draw down the column. The space between panels is time passing, so leave more where the reader should wait. A note stands beside each Sheet.",
  visualScrollEg: "A girl climbs a tower, one floor at a time.",
};
const ROWS = [
  // PARKED (PRESETS-B, Dec 24, one Map: Visual's Map makes New Board's Map Board and stands first; Fable, next wave two 1a). The former line, verbatim: it stood last
  { id: 'visual-map', preset: 'map', name: 'visualMapName', makes: 'visualMapMakes', prompt: 'visualMapPrompt', note: { line: 'visualMapLine', does: 'visualMapDoes', eg: 'visualMapEg' }, answers: [] },
  // ADDED (FIX, Jan 1: L138’s Interior Map, the seventeenth, beside the Map; its press makes the Board one)
  { id: 'visual-inside', preset: 'inside', name: 'insKind', makes: 'insMakes', prompt: null, note: { line: 'insKindSay', does: 'insDoes', eg: 'insEg' }, answers: [] },
  { id: 'visual-thumbnail', preset: 'thumbnail', name: 'visualThumbName', makes: 'visualThumbMakes', prompt: 'visualThumbPrompt', note: { line: 'visualThumbLine', does: 'visualThumbDoes', eg: 'visualThumbEg' }, answers: [['8', 'visualCount8'], ['16', 'visualCount16'], ['24', 'visualCount24']] },
  { id: 'visual-comic', preset: 'comic', name: 'visualComicName', makes: 'visualComicMakes', prompt: null, note: { line: 'visualComicLine', does: 'visualComicDoes', eg: 'visualComicEg', must: 'visualComicMust' }, answers: [['4', 'visualCount4'], ['8', 'visualCount8'], ['12', 'visualCount12']] },
  { id: 'visual-splash', preset: 'splash', name: 'visualSplashName', makes: 'visualSplashMakes', prompt: null, note: { line: 'visualSplashLine', does: 'visualSplashDoes', eg: 'visualSplashEg' }, answers: [['4', 'visualCount4'], ['8', 'visualCount8'], ['12', 'visualCount12']] },
  { id: 'visual-manga', preset: 'manga', name: 'visualMangaName', makes: 'visualMangaMakes', prompt: null, note: { line: 'visualMangaLine', does: 'visualMangaDoes', eg: 'visualMangaEg' }, answers: [['4', 'visualCount4'], ['8', 'visualCount8'], ['12', 'visualCount12']] },
  { id: 'visual-yonkoma', preset: 'yonkoma', name: 'visualYonkomaName', makes: 'visualYonkomaMakes', prompt: null, note: { line: 'visualYonkomaLine', does: 'visualYonkomaDoes', eg: 'visualYonkomaEg' }, answers: [['4', 'visualCount4'], ['8', 'visualCount8'], ['12', 'visualCount12']] },
  { id: 'visual-scroll', preset: 'scroll', name: 'visualScrollName', makes: 'visualScrollMakes', prompt: null, note: { line: 'visualScrollLine', does: 'visualScrollDoes', eg: 'visualScrollEg' }, answers: [['4', 'visualCount4'], ['8', 'visualCount8'], ['12', 'visualCount12']] },
  { id: 'visual-storyboard', preset: 'storyboard', name: 'visualStoryName', makes: 'visualStoryMakes', prompt: 'visualStoryPrompt', note: { line: 'visualStoryLine', does: 'visualStoryDoes', eg: 'visualStoryEg' }, answers: [] },
  { id: 'visual-character', preset: 'character', name: 'visualCharacterName', makes: 'visualCharacterMakes', prompt: 'visualCharacterPrompt', note: { line: 'visualCharacterLine', does: 'visualCharacterDoes', eg: 'visualCharacterEg' }, answers: [] },
  { id: 'visual-beats', preset: 'beats', name: 'visualBeatsName', makes: 'visualBeatsMakes', prompt: 'visualBeatsPrompt', note: { line: 'visualBeatsLine', does: 'visualBeatsDoes', eg: 'visualBeatsEg' }, answers: [] },
  { id: 'visual-dummy', preset: 'dummy', name: 'visualDummyName', makes: 'visualDummyMakes', prompt: 'visualDummyPrompt', note: { line: 'visualDummyLine', does: 'visualDummyDoes', eg: 'visualDummyEg' }, answers: [] },
  { id: 'visual-spread', preset: 'spread', name: 'visualSpreadName', makes: 'visualSpreadMakes', prompt: null, note: { line: 'visualSpreadLine', does: 'visualSpreadDoes', eg: 'visualSpreadEg' }, answers: [] },
  { id: 'visual-ekonte', preset: 'ekonte', name: 'visualEkonteName', makes: 'visualEkonteMakes', prompt: 'visualEkontePrompt', note: { line: 'visualEkonteLine', does: 'visualEkonteDoes', eg: 'visualEkonteEg' }, answers: [] },
  { id: 'visual-chart', preset: 'chart', name: 'visualChartName', makes: 'visualChartMakes', prompt: 'visualChartPrompt', note: { line: 'visualChartLine', does: 'visualChartDoes', eg: 'visualChartEg' }, answers: [] },
  { id: 'visual-graphic', preset: 'graphic', name: 'visualGraphicName', makes: 'visualGraphicMakes', prompt: 'visualGraphicPrompt', note: { line: 'visualGraphicLine', does: 'visualGraphicDoes', eg: 'visualGraphicEg' }, answers: [] },
  { id: 'visual-loop', preset: 'loop', name: 'visualLoopName', makes: 'visualLoopMakes', prompt: 'visualLoopPrompt', note: { line: 'visualLoopLine', does: 'visualLoopDoes', eg: 'visualLoopEg' }, answers: [] },
];
const SEARCH = {
  'visual-thumbnail': ['thumbnails', 'page roughs', 'page layouts', 'pacing'],
  // SUPERSEDED (PRESETS-B, Dec 26: Comic Pages answers "comics" and "comic book" too; Fable, 6:28 am). As it stood:
  //>  'visual-comic': ['comic', 'manga', 'graphic novel', 'panels'],
  'visual-comic': ['comic', 'manga', 'graphic novel', 'panels', 'comics', 'comic books'],
  'visual-storyboard': ['storyboards', 'shots', 'frames', 'shot list'],
  // SUCCESSOR (FIX, Jan 1: "floor plan" is the Interior Map’s now). The old line:
  //> 'visual-map': ['world map', 'places', 'geography', 'floor plan'],
  'visual-map': ['world map', 'places', 'geography'],
  'visual-inside': ['floor plan', 'interior', 'inside', 'dungeon', 'castle', 'spaceship', 'starship', 'ship', 'house', 'cave', 'rooms', 'blueprint'],
  'visual-character': ['model sheet', 'turnaround', 'expressions'],
  'visual-beats': ['beats'],
  'visual-dummy': ['dummy', 'picture book', 'page turns'],
  'visual-spread': ['double page'],
  'visual-ekonte': ['e-konte', 'ekonte', 'anime', 'storyboard', 'cuts'],
  'visual-chart': ['chart', 'graph', 'data visualization', 'sketch'],
  'visual-graphic': ['infographic', 'layout', 'figure', 'data journalism'],
  'visual-loop': ['game loop', 'core loop', 'game design', 'loops'],
  'visual-splash': ['splash', 'splash page', 'strips', 'panels'],
  'visual-manga': ['manga', 'right to left', 'japanese comic'],
  'visual-yonkoma': ['yonkoma', '4koma', 'four panel', 'gag strip'],
  'visual-scroll': ['webtoon', 'vertical comic', 'scroll', 'webcomic'],
};
// every word above that names a Page, a Board or a Card
const NAMING = Object.keys(WORDS).filter((k) => /\b(pages?|boards?|cards?)\b|-page\b/i.test(WORDS[k]));

let nonce = 0;
async function load(over = {}) {
  nonce += 1;
  const lines = [
    `export const __n = ${nonce};`,
    "export { deskTerm } from './store/deskLexicon';",
    "export { ONE_WORD_ROWS } from './store/lexicon/overrides/oneWords';",
    "export { CANONICAL_DECKS } from './store/lexicon/canonical/decks';",
    "export { DECKS } from './decks/library';",
    "export { FORMS_GROUPS } from './decks/formCounts';",
    "export * as V from './decks/visual';",
    "export * as S from './reorg/searchWords';",
  ];
  const res = await build({
    stdin: { contents: lines.join('\n'), resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
    external: ['@fontsource/*', '@fontsource-variable/*'],
    plugins: [{ name: 'ov', setup(b) { b.onLoad({ filter: /\.ts$/ }, (args) => {
      const rel = path.relative(SRC, args.path).split('\\').join('/');
      const text = noCR(bundleText(SRC, rel));
      return { contents: over[rel] ? over[rel](text) : text, loader: 'ts' };
    }); } }],
  });
  const map = new Map();
  globalThis.CustomEvent = class { constructor(type, init) { this.type = type; this.detail = init && init.detail; } };
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, matchMedia: () => ({ matches: false }) };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128' }, configurable: true, writable: true });
  globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear() };
  return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
}
async function tryLoad(over) { try { return { M: await load(over) }; } catch (e) { return { err: String((e && e.message) || e).split('\n')[0].slice(0, 220) }; } }

const KEYS = ['WORDS', 'LIST', 'APART', 'ARRIVE', 'SEARCH', 'ONE'];
function suite(M) {
  const r = {};
  const keep = (k, pass, detail = '') => { r[k] = { pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) }; };
  const guard = (k, fn) => { try { fn(); } catch (e) { keep(k, false, 'threw: ' + String(e && e.message).slice(0, 160)); } };
  const rows = M.V.VISUAL_PRESETS || [];

  guard('WORDS', () => {
    // both readings: what the app says, and the base table under the one set of words (which would otherwise hide a wrong base word)
    const wrong = Object.entries(WORDS).filter(([k, v]) => M.deskTerm(k) !== v || M.CANONICAL_DECKS[k] !== v).map(([k]) => `${k}=${String(M.deskTerm(k)).slice(0, 40)} / ${String(M.CANONICAL_DECKS[k]).slice(0, 40)}`);
    keep('WORDS', wrong.length === 0, wrong.slice(0, 5));
  });
  guard('LIST', () => {
    const got = rows.map((v) => ({ id: v.id, preset: v.preset, name: v.nameTerm, makes: v.makesTerm, prompt: v.promptTerm ?? null, note: v.note, answers: v.questions.flatMap((q) => q.options.map((o) => [o.id, o.labelTerm])) }));
    const asks = rows.map((v) => v.questions.map((q) => `${q.id}:${q.promptTerm}:${q.kind ?? ''}`).join());
    const none = rows.every((v) => v.deal(v.questions.length ? { pages: v.questions[0].options[0].id } : {}).length === 0);
    const flat = (list) => list.map((x) => JSON.stringify([x.id, x.preset, x.name, x.makes, x.prompt, x.note.line, x.note.does, x.note.eg ?? null, x.note.must ?? null, x.answers]));
    // PARKED (PRESETS-B, Dec 24, one Map: Visual's Map makes New Board's Map Board and stands first; Fable, next wave two 1a). The former line, verbatim:
    //>keep('LIST', rows.length === 4 && same(flat(got), flat(ROWS)) && same(asks, ['pages:visualAskPages:', 'pages:visualAskPages:', '', '']) && none && M.V.visualRowOf('visual-map') === rows[3] && M.V.visualRowOf('three-act') === undefined, { got: got.map((g) => g.id), asks, none });
    // PARKED (PRESETS-B, Dec 24: four more presets under Visual, and a coast on the Map's card; Fable, next wave two 1c and 10:01 am). The former line, verbatim:
    //>keep('LIST', rows.length === 4 && same(flat(got), flat(ROWS)) && same(asks, ['', 'pages:visualAskPages:', 'pages:visualAskPages:', '']) && none && M.V.visualRowOf('visual-map') === rows[0] && M.V.visualRowOf('three-act') === undefined, { got: got.map((g) => g.id), asks, none });
    // PARKED (PRESETS-B, Dec 24: four more presets under Visual, wave three; Fable, 2:30 pm). The former line, verbatim:
    //>keep('LIST', rows.length === 8 && same(flat(got), flat(ROWS)) && same(asks, ['', 'pages:visualAskPages:', 'pages:visualAskPages:', '', '', '', '', '']) && none && M.V.visualRowOf('visual-map') === rows[0] && M.V.visualRowOf('three-act') === undefined, { got: got.map((g) => g.id), asks, none });
    // PARKED (PRESETS-B, Dec 24: four page grids beside Comic Pages; Fable, wave four 5.2). The former line, verbatim:
    //>keep('LIST', rows.length === 12 && same(flat(got), flat(ROWS)) && same(asks, ['', 'pages:visualAskPages:', 'pages:visualAskPages:', '', '', '', '', '', '', '', '', '']) && none && M.V.visualRowOf('visual-map') === rows[0] && M.V.visualRowOf('three-act') === undefined, { got: got.map((g) => g.id), asks, none });
    // SUCCESSOR (FIX, Jan 1: seventeen, the Interior Map second and asking nothing). The old line:
    //> keep('LIST', rows.length === 16 && same(flat(got), flat(ROWS)) && same(asks, ['', 'pages:visualAskPages:', 'pages:visualAskPages:', 'pages:visualAskPages:', 'pages:visualAskPages:', 'pages:visualAskPages:', 'pages:visualAskPages:', '', '', '', '', '', '', '', '', '']) && none && M.V.visualRowOf('visual-map') === rows[0] && M.V.visualRowOf('three-act') === undefined, { got: got.map((g) => g.id), asks, none });
    keep('LIST', rows.length === 17 && same(flat(got), flat(ROWS)) && same(asks, ['', '', 'pages:visualAskPages:', 'pages:visualAskPages:', 'pages:visualAskPages:', 'pages:visualAskPages:', 'pages:visualAskPages:', 'pages:visualAskPages:', '', '', '', '', '', '', '', '', '']) && none && M.V.visualRowOf('visual-map') === rows[0] && M.V.visualRowOf('three-act') === undefined, { got: got.map((g) => g.id), asks, none });
  });
  guard('APART', () => {
    const ids = M.DECKS.map((d) => d.id);
    const grouped = M.FORMS_GROUPS.flatMap((g) => g.decks);
    // PARKED (PRESETS-B, Dec 24: four more presets under Visual, and a coast on the Map's card; Fable, next wave two 1c and 10:01 am). The former line, verbatim:
    //>keep('APART', ids.length === 28 && rows.length === 4 && ids.every((id) => !id.startsWith('visual-')) && grouped.every((id) => !id.startsWith('visual-')), { decks: ids.length, rows: rows.length });
    // PARKED (PRESETS-B, Dec 24: four more presets under Visual, wave three; Fable, 2:30 pm). The former line, verbatim:
    //>keep('APART', ids.length === 28 && rows.length === 8 && ids.every((id) => !id.startsWith('visual-')) && grouped.every((id) => !id.startsWith('visual-')), { decks: ids.length, rows: rows.length });
    // PARKED (PRESETS-B, Dec 24: four page grids beside Comic Pages; Fable, wave four 5.2). The former line, verbatim:
    //>keep('APART', ids.length === 28 && rows.length === 12 && ids.every((id) => !id.startsWith('visual-')) && grouped.every((id) => !id.startsWith('visual-')), { decks: ids.length, rows: rows.length });
    // SUCCESSOR (FIX, Jan 1: seventeen). The old line:
    //> keep('APART', ids.length === 28 && rows.length === 16 && ids.every((id) => !id.startsWith('visual-')) && grouped.every((id) => !id.startsWith('visual-')), { decks: ids.length, rows: rows.length });
    keep('APART', ids.length === 28 && rows.length === 17 && ids.every((id) => !id.startsWith('visual-')) && grouped.every((id) => !id.startsWith('visual-')), { decks: ids.length, rows: rows.length });
  });
  guard('ARRIVE', () => {
    const hers = [{ id: 'hers', kind: 'text', x: 0.1, y: 0.2, w: 0.3, h: 0.1, z: 1, text: 'Hers' }];
    const kept = JSON.stringify(hers);
    const out = [];
    for (const [i, v] of rows.entries()) {
      for (const answer of (ROWS[i].answers.length ? ROWS[i].answers.map((a) => a[0]) : [null])) {
        let n = 0;
        const p = M.V.visualArrival(v, answer === null ? {} : { pages: answer }, hers, [], M.deskTerm, () => `n${++n}`);
        const sheets = p.boxes.filter((b) => b.sheet).length;
        const prompts = [...new Set(p.boxes.filter((b) => !b.sheet).map((b) => b.prompt ?? ''))];
        out.push([ROWS[i].preset, answer, sheets, prompts.join('|'), p.strokes.length, p.boxes.some((b) => b.id === 'hers'), p.boxes.every((b) => !b.sheet || b.y > 0.3)]);
      }
    }
    const t = WORDS.visualThumbPrompt, s = WORDS.visualStoryPrompt, m = WORDS.visualMapPrompt;
    // PARKED (PRESETS-B, Dec 24, one Map: Visual's Map makes New Board's Map Board and stands first; Fable, next wave two 1a). The former line, verbatim:
    //>const want = [['thumbnail', '8', 8, t, 0, false, true], ['thumbnail', '16', 16, t, 0, false, true], ['thumbnail', '24', 24, t, 0, false, true], ['comic', '4', 4, '', 0, false, true], ['comic', '8', 8, '', 0, false, true], ['comic', '12', 12, '', 0, false, true], ['storyboard', null, 12, s, 0, false, true], ['map', null, 0, m, 5, false, true]];
    // PARKED (PRESETS-B, Dec 24: four more presets under Visual, and a coast on the Map's card; Fable, next wave two 1c and 10:01 am). The former line, verbatim:
    //>const want = [['map', null, 0, m, 5, false, true], ['thumbnail', '8', 8, t, 0, false, true], ['thumbnail', '16', 16, t, 0, false, true], ['thumbnail', '24', 24, t, 0, false, true], ['comic', '4', 4, '', 0, false, true], ['comic', '8', 8, '', 0, false, true], ['comic', '12', 12, '', 0, false, true], ['storyboard', null, 12, s, 0, false, true]];
    // PARKED (PRESETS-B, Dec 24: four more presets under Visual, wave three; Fable, 2:30 pm). The former line, verbatim:
    //>const want = [['map', null, 0, m, 5, false, true], ['thumbnail', '8', 8, t, 0, false, true], ['thumbnail', '16', 16, t, 0, false, true], ['thumbnail', '24', 24, t, 0, false, true], ['comic', '4', 4, '', 0, false, true], ['comic', '8', 8, '', 0, false, true], ['comic', '12', 12, '', 0, false, true], ['storyboard', null, 12, s, 0, false, true], ['character', null, 9, WORDS.visualCharacterPrompt, 0, false, true], ['beats', null, 12, WORDS.visualBeatsPrompt, 0, false, true], ['dummy', null, 17, WORDS.visualDummyPrompt, 0, false, true], ['spread', null, 1, '', 0, false, true]];
    // PARKED (PRESETS-B, Dec 24: four page grids beside Comic Pages; Fable, wave four 5.2). The former line, verbatim:
    //>const want = [['map', null, 0, m, 5, false, true], ['thumbnail', '8', 8, t, 0, false, true], ['thumbnail', '16', 16, t, 0, false, true], ['thumbnail', '24', 24, t, 0, false, true], ['comic', '4', 4, '', 0, false, true], ['comic', '8', 8, '', 0, false, true], ['comic', '12', 12, '', 0, false, true], ['storyboard', null, 12, s, 0, false, true], ['character', null, 9, WORDS.visualCharacterPrompt, 0, false, true], ['beats', null, 12, WORDS.visualBeatsPrompt, 0, false, true], ['dummy', null, 17, WORDS.visualDummyPrompt, 0, false, true], ['spread', null, 1, '', 0, false, true], ['ekonte', null, 4, WORDS.visualEkontePrompt, 0, false, true], ['chart', null, 4, WORDS.visualChartPrompt, 0, false, true], ['graphic', null, 1, WORDS.visualGraphicPrompt, 0, false, true], ['loop', null, 0, `|${WORDS.visualLoopPrompt}`, 0, false, true]];
    // SUCCESSOR (FIX, Jan 1: the Interior Map arrives second, asking nothing). The old line:
    //> const want = [['map', null, 0, m, 5, false, true], ['thumbnail', '8', 8, t, 0, false, true], ['thumbnail', '16', 16, t, 0, false, true], ['thumbnail', '24', 24, t, 0, false, true], ['comic', '4', 4, '', 0, false, true], ['comic', '8', 8, '', 0, false, true], ['comic', '12', 12, '', 0, false, true], ['splash', '4', 4, '', 0, false, true], ['splash', '8', 8, '', 0, false, true], ['splash', '12', 12, '', 0, false, true], ['manga', '4', 4, '', 0, false, true], ['manga', '8', 8, '', 0, false, true], ['manga', '12', 12, '', 0, false, true], ['yonkoma', '4', 4, '', 0, false, true], ['yonkoma', '8', 8, '', 0, false, true], ['yonkoma', '12', 12, '', 0, false, true], ['scroll', '4', 4, '', 0, false, true], ['scroll', '8', 8, '', 0, false, true], ['scroll', '12', 12, '', 0, false, true], ['storyboard', null, 12, s, 0, false, true], ['character', null, 9, WORDS.visualCharacterPrompt, 0, false, true], ['beats', null, 12, WORDS.visualBeatsPrompt, 0, false, true], ['dummy', null, 17, WORDS.visualDummyPrompt, 0, false, true], ['spread', null, 1, '', 0, false, true], ['ekonte', null, 4, WORDS.visualEkontePrompt, 0, false, true], ['chart', null, 4, WORDS.visualChartPrompt, 0, false, true], ['graphic', null, 1, WORDS.visualGraphicPrompt, 0, false, true], ['loop', null, 0, `|${WORDS.visualLoopPrompt}`, 0, false, true]];
    const want = [['map', null, 0, m, 5, false, true], ['inside', null, 0, '', 0, false, true], ['thumbnail', '8', 8, t, 0, false, true], ['thumbnail', '16', 16, t, 0, false, true], ['thumbnail', '24', 24, t, 0, false, true], ['comic', '4', 4, '', 0, false, true], ['comic', '8', 8, '', 0, false, true], ['comic', '12', 12, '', 0, false, true], ['splash', '4', 4, '', 0, false, true], ['splash', '8', 8, '', 0, false, true], ['splash', '12', 12, '', 0, false, true], ['manga', '4', 4, '', 0, false, true], ['manga', '8', 8, '', 0, false, true], ['manga', '12', 12, '', 0, false, true], ['yonkoma', '4', 4, '', 0, false, true], ['yonkoma', '8', 8, '', 0, false, true], ['yonkoma', '12', 12, '', 0, false, true], ['scroll', '4', 4, '', 0, false, true], ['scroll', '8', 8, '', 0, false, true], ['scroll', '12', 12, '', 0, false, true], ['storyboard', null, 12, s, 0, false, true], ['character', null, 9, WORDS.visualCharacterPrompt, 0, false, true], ['beats', null, 12, WORDS.visualBeatsPrompt, 0, false, true], ['dummy', null, 17, WORDS.visualDummyPrompt, 0, false, true], ['spread', null, 1, '', 0, false, true], ['ekonte', null, 4, WORDS.visualEkontePrompt, 0, false, true], ['chart', null, 4, WORDS.visualChartPrompt, 0, false, true], ['graphic', null, 1, WORDS.visualGraphicPrompt, 0, false, true], ['loop', null, 0, `|${WORDS.visualLoopPrompt}`, 0, false, true]];
    keep('ARRIVE', same(out, want) && JSON.stringify(hers) === kept, out);
  });
  guard('SEARCH', () => {
    const got = M.S.VISUAL_SEARCH || {};
    const loose = Object.keys(SEARCH).every((id) => same(M.S.searchWordsOf('deck', id), []) && same(M.S.searchWordsOf('preset', id), []) && same(M.S.searchWordsOf('structure', id), []));
    keep('SEARCH', same(got, SEARCH) && loose, { got, loose });
  });
  guard('ONE', () => {
    const missing = NAMING.filter((k) => M.ONE_WORD_ROWS[k] !== WORDS[k]);
    keep('ONE', NAMING.length >= 10 && missing.length === 0, { naming: NAMING.length, missing });
  });
  for (const k of KEYS) if (!r[k]) keep(k, false, 'not run');
  return r;
}

const VIS = 'decks/visual.ts';
const MUTANTS = [
  ['a name is reworded', 'WORDS', 'store/lexicon/canonical/decks.ts', (t) => t.replace("'Comic Pages'", () => "'Comics'").replace('"Comic Pages"', () => '"Comics"')],
  ['Storyboard is given a question', 'LIST', VIS, (t) => t.replace('VISUAL_ANSWERS[preset]', () => "(preset === 'storyboard' ? ['12'] : VISUAL_ANSWERS[preset])")],
  ['a row is put in the deck library', 'APART', 'decks/library/index.ts', (t) => t.replace(/export const DECKS([^=]*)=\s*\[/, (m) => `${m}{ id: 'visual-map', room: 'every', nameTerm: 'visualMapName', questions: [], deal: () => [] },`)],
  ['the answer never reaches the function', 'ARRIVE', VIS, (t) => t.replace('answers.pages ?? null', () => 'null')],
  ['the grey prompt is dropped', 'ARRIVE', VIS, (t) => t.replace('say(row.promptTerm)', () => "''")],
  ['the search words are attached to a search', 'SEARCH', 'reorg/searchWords.ts', (t) => t.replace('return TABLE[kind][id] ?? [];', () => 'return TABLE[kind][id] ?? VISUAL_SEARCH[id] ?? [];')],
  ['a one-set row is left out', 'ONE', 'store/lexicon/overrides/oneWords.ts', (t) => t.replace(/^\s*visualMapMakes:.*\n/m, () => '')],
];

const results = [];
const ok = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail });
const real = await tryLoad();
const S = real.M ? suite(real.M) : Object.fromEntries(KEYS.map((k) => [k, { pass: false, detail: 'does not load: ' + real.err }]));
for (const k of KEYS) ok(`${k} on the real sources`, S[k].pass, S[k].detail);
for (const [label, key, file, mutate] of MUTANTS) {
  let landed = false;
  try { const before = noCR(srcText(SRC, file)); landed = mutate(before) !== before; } catch { /* the file is not there yet: the mutant has not landed */ }
  const m = landed ? await tryLoad({ [file]: mutate }) : {};
  const red = !!m.M && !suite(m.M)[key].pass;
  ok(`MUTANT ${label}: it lands and turns ${key} red`, landed && S[key].pass && red, landed ? (red ? '' : 'stayed green or did not load: ' + (m.err || '')) : 'did not land');
}
for (const c of results) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${!c.pass && c.detail ? `  [${c.detail}]` : ''}`);
const bad = results.filter((c) => !c.pass).length;
console.log(`VISUAL-PRESET-ROWS-UNIT VERIFY: ${bad ? 'FAIL' : 'PASS'} (${results.length - bad}/${results.length})`);
process.exit(bad ? 1 : 0);
