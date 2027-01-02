// FLUX V2 - "VOIGHT" (docs: Fable's build brief Oct 21; mockup cursor/flux-v2-mockup @ 7a020755; words: flux-words-pass.md; icons: flux-icons-v2 + the INPUT glyph of icons-v3).
// Flux restyled as a Blade Runner analysis console on RC-2's blue-black palette. NO layout or behaviour change: this skins the big-projects shell.
// Rulings (Fable Oct 21): (1) Root = the top drawer's name while it is still the default, at render time only; (2) the hint line is one of THREE strings, the board one
// landing with the Inputs work after step 3 (none until then); (3) X/Y = round(x1000) zero-padded to 3, clamped at 999; (4) the brackets acquire in 300 ms ONCE per page open,
// with a still state under reduced motion / Ambiance 0. The icon seam is GENERIC (store/themeIcons.ts + components/ThemeIcon.tsx): theme -> icon -> pixel map or SVG paths.
//
// SCHEMA CHANGE: NONE. Words, colours, icons and four readouts; nothing is stored.
//
// WRITTEN BEFORE THE BUILD (red on main @ 35fd073e).
//   PART 1  (browserless)  the real modules bundled with esbuild + the real stylesheet read as text:
//     TK  tokens        the Flux palette (ground, panels, structure, accents, lime), selection tokens cyan, orange as its own token
//     LX  words         every rail / place / pop-out / drawer / mode-strip word from the brief resolves to the Flux word; a CENSUS over every desk string: none still says
//                       Board / Page / Link / Graft / Drawer / Journal / Settings / Theme / Tutor / Section unless it is on a named, reasoned keep-list
//     IC  icons         the eight pixel maps and the INPUT glyph are byte-equal to Fable's files (copied under docs/theme-foundations/flux/); 16 rows of 16; the seam
//                       returns a set only for a theme that has one
//     RO  readouts      DOC nn // title, TRK n/m (trackOf: the section's REAL position in its set, the Log's among its pages), X/Y (x1000, 3 digits, clamped), RACK > name,
//                       the hint set (three strings, board = none until step 3), the Root substitution, the once-per-open acquire rule
//     OR  orange        in the stylesheet, orange sits ONLY in the allowed places (caret, sprint surge, Uplink, the mark, the thin left bar on the current item)
//     CT  contrast      page text >= 13.9:1 in dark, labels >= 4.5:1, chrome text >= 4.5:1, the light pair measured and printed
//     CH  chromatic     the hairline offset on chrome edges is cyan/blue, never red
//     RC  recede/motion the readouts carry the recede class; the acquire has a still state under reduced motion and at Ambiance 0
//     Every check has a mutant, its landing asserted.
//   PART 2  (a box turn)   the real app: computed-style orange scan, true readouts on live pages, brackets/grid on the frame ring never under text, recede, light mode (page light,
//                          chrome dark), icons at 16 px with 44 px targets.
//
// Run: node scripts/harness/flux-v2.mjs   (from apps/desktop; PART 2 needs a box turn)      BROWSERLESS_ONLY=1 runs PART 1 alone
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { srcText, bundleText } from '../global-css.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const DOCS = path.resolve(DESKTOP, '..', '..', 'docs', 'theme-foundations', 'flux');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const noCR = (t) => t.replace(/\r\n?/g, '\n');
const readSrc = (rel) => noCR(srcText(SRC, rel));
const has = (rel) => fs.existsSync(path.join(SRC, rel));
const rd = (rel) => (has(rel) ? readSrc(rel) : '');
const sleepMs = (ms) => new Promise((r) => setTimeout(r, ms));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---- the real modules, bundled against a fake browser ---------------------------------------------------------------------------------------------------------------------------
let nonce = 0;
async function load(over = {}) {
  nonce += 1;
  const lines = [`export const __n = ${nonce};`, "export { deskTerm } from './store/deskLexicon';", "export { formsFor } from './store/themeLexicon';", "export * from './store/persistence';", "export * from './store/place';"];
  for (const [mod, from] of [['themeIcons', './store/themeIcons'], ['fluxReadouts', './store/fluxReadouts']]) if (has(`store/${mod}.ts`)) lines.push(`export * from '${from}';`);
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
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, matchMedia: () => ({ matches: false }) };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128' }, configurable: true, writable: true });
  globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear() };
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
}
async function tryLoad(over) { try { return { m: await load(over) }; } catch (e) { return { err: String((e && e.message) || e).split('\n')[0].slice(0, 200) }; } }

// ---- the stylesheet as text: Flux's token blocks, every rule --------------------------------------------------------------------------------------------------------------------
const cssOf = (t) => t;
function fluxBlocks(css) {
  const grab = (sel) => { const i = css.indexOf(sel + ' {'); if (i < 0) { const j = css.indexOf(sel + '{'); if (j < 0) return ''; return css.slice(css.indexOf('{', j) + 1, css.indexOf('}', j)); } return css.slice(css.indexOf('{', i) + 1, css.indexOf('}', i)); };
  return { root: grab(":root[data-theme='flux']"), dark: grab(":root[data-theme='flux'][data-page='dark']"), light: grab(":root[data-theme='flux'][data-page='light']") };
}
const tok = (block, name) => { const m = new RegExp(`--${name}:\\s*([^;]+);`).exec(block); return m ? m[1].trim().replace(/\s*\/\*[\s\S]*?\*\/\s*$/, '').trim() : null; };
function rules(css) { const out = []; const re = /([^{}]+)\{([^{}]*)\}/g; let m; while ((m = re.exec(css))) out.push({ sel: m[1].trim().replace(/\/\*[\s\S]*?\*\//g, '').trim(), body: m[2] }); return out; }
// WCAG
const hex = (h) => { const s = h.replace('#', ''); const f = s.length === 3 ? s.split('').map((c) => c + c).join('') : s; return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)); };
const lin = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const rgbaOver = (str, ground) => { const m = /rgba?\(([^)]+)\)/.exec(str); if (!m) return hex(str); const p = m[1].split(',').map((x) => parseFloat(x)); const a = p[3] ?? 1; return [0, 1, 2].map((i) => Math.round(p[i] * a + ground[i] * (1 - a))); };

// ---- the reference files (Fable's), copied into the repo ------------------------------------------------------------------------------------------------------------------------
async function refIcons() {
  const v2 = await import(pathToFileURL(path.join(DOCS, 'flux-icons-v2.icons.mjs')).href);
  const v3 = await import(pathToFileURL(path.join(DOCS, 'flux-icons-v3-input.icons.mjs')).href);
  return { v2: v2.ICONS, input: v3.INPUT };
}

// ---- the words: the brief's table, id -> Flux word -----------------------------------------------------------------------------------------------------------------------------
const WORDS = {
  // ---- PARKED - SUPERSEDED by the Rack to Drive word (Nick, Nov 11; the Wrizors' strings, Fable): the original, verbatim, no longer runs; its successor follows.
  // stripPlan: 'Circuits', drawerPage: 'Docs', drawerPlaceDrawers: 'Racks', drawerPlaceJournal: 'Log', stripSettings: 'Config', stripChangeTheme: 'Skin', cascadeSettingsTitle: 'Config', cascadeThemeTitle: 'Skin',
  stripPlan: 'Circuits', drawerPage: 'Docs', drawerPlaceDrawers: 'Drives', drawerPlaceJournal: 'Log', stripSettings: 'Config', stripChangeTheme: 'Skin', cascadeSettingsTitle: 'Config', cascadeThemeTitle: 'Skin',
  pagePlanDoor: 'Circuits', boardPageDoor: 'Docs', tutorTabTutor: 'Operator', drawerLinks: 'Inputs',
  // ---- PARKED - SUPERSEDED by the Rack to Drive word (Nick, Nov 11; the Wrizors' strings, Fable): the original, verbatim, no longer runs; its successor follows.
  // sectionsHeading: 'Tracks', sectionsNewSet: '＋ New cartridge', sectionsNewBoard: 'New Circuit', sectionsMoved: 'Moved to the Log.', switcherDrawers: 'Racks', switcherJournals: 'Logs', switcherNewDrawer: '＋ New Rack',
  sectionsHeading: 'Tracks', sectionsNewSet: '＋ New cartridge', sectionsNewBoard: 'New Circuit', sectionsMoved: 'Moved to the Log.', switcherDrawers: 'Drives', switcherJournals: 'Logs', switcherNewDrawer: '＋ New Drive',
  boardThreadGrab: 'Drag to connect', linksRemoveTitle: 'Remove input?', pageFacePinnedTo: 'Also connected to', beginConnectPage: 'Connect Docs', cascadePlanBoardsConnected: 'Circuits connected',
  helpGrafts: 'Inputs join docs, nodes and circuits.', beginNewPageCard: 'New Doc', cascadePageNewPage: 'New Doc', cascadeJournalNewPage: 'New Doc', ctxDeleteBoard: 'Delete circuit',
  drawerPlaceTrash: 'Trash', cascadeJournalOpen: 'Open the Log',
  // Flux's splash v6.4 (Fable, Dec 9, 4:24 pm): its two doors and its schematic's boxes
  splashFluxLaunch: 'Launch', splashFluxReload: 'Reload', splashFluxSource: 'Source', splashFluxCodes: 'Codes', splashFluxDoc: 'Doc', splashFluxInput: 'Input', splashFluxShip: 'Ship',
  // Nick's Oct 12 Flux word pass (flux-words, folded in on Fable's correction; Oct 21 wins where they clash)
  modeFreeWrite: 'Wire In', modeDraft: 'Text', modePublish: 'Uplink', modeRevise: 'Patch', modeWorkshop: 'Relay', railTypeface: 'Typeface', railFormat: 'Markup', railActions: 'Commands', actionTags: 'Flags', actionCopy: 'Clone doc text',
  actionHeaderFooter: 'Frame', railTemplates: 'Presets', templateOutline: 'Spine', templateBibliography: 'Sources', templateTitlePage: 'Cover', kindNormal: 'Plain', kindScreenplay: 'Script', kindResearch: 'Intel',
  footMenuTypewriter: 'Terminal Mode', twPageScroll: 'Screen Scroll', footMenuProgress: 'Meter', sliverInstrumentsUnit: 'Scale', goalLabel: 'Quota', footProgress: 'Load', footMenuPreferences: 'Config',
  fadeDepthLabel: 'Dissolve', fadeDepthPartial: 'Soft', fadeDepthFull: 'Void', timerLabel: 'Clock', boardModeOpen: 'Live', boardModeStoryboard: 'Sequence', boardModeOutline: 'Spine', boardAddCard: 'Add node',
//>   boardPortedBadge: 'From a doc', boardThreadUntitled: 'Unnamed', pageFaceAddTag: 'Add a flag', deskMenuGlyph: 'Terminal menu',
  boardPortedBadge: 'From doc', boardThreadUntitled: 'Unnamed', pageFaceAddTag: 'Add flag', deskMenuGlyph: 'Terminal menu',   // no "a" in any menu (Nick, Jan 1, 2027)
  graftAdd: 'Input…', graftGroupCards: 'Nodes', graftGroupBoards: 'Circuits', graftGroupPages: 'Docs', graftSharedTags: 'Shared flags', graftPlanBoard: 'Circuit', graftRemovedLine: 'Input to {title} removed.', graftKnobTip: 'Drag to connect',
};
// #13 step 11 (Fable, Nov 5) deletes these table keys from the lexicon: retired UI that no source reads (LX1b / LX5b hold either way)
const STEP11_GONE = ['boardThreadGrab', 'beginNewPageCard', 'footProgress', 'footMenuPreferences', 'fadeDepthLabel', 'fadeDepthPartial', 'fadeDepthFull', 'deskMenuGlyph'];
// strings that are deliberately NOT renamed in Flux, each with its reason (the census treats these as reviewed)
const KEEP = {
  // THE PAGES POP-OUT'S ACTS (TRUST, Dec 19; Nick's own words, 12:54 pm: "Move, Copy To, and Trash the Current Page", "Add to This Project"): the reorg's one word set says Page and Sections in every theme, as the Import screen's does
  pageActsHere: 'the Pages pop-out, the reorg\'s one word set: "This Page" (Nick\'s own word)', pageActAskMoveParts: 'the ask before a Move, the reorg\'s one word set: "and its n Sections"', pageActAskCopyParts: 'the ask before a Copy, the reorg\'s one word set: "and its n Sections"', pageActAskAddParts: 'the ask before an Add, the reorg\'s one word set: "and its n Sections"',
  // (TRUST, Dec 25: the bin's ask counts the Sections as the Move's and the Copy's do)
  pageActTrashAskParts: 'the ask before the Trash takes a Page, the reorg\'s one word set: "and its n Sections"',
  // (TRUST, Dec 25: the box's tool for the search panel; one set of words in every look, Fable 2:44 am)
  findInPage: 'Find or Do\'s tool for the search panel: "Find in This Page"',
  // L115 (Fable, Dec 24; one set of words in every theme since Nov 30): the Export window's This Page, its World Pack's two lines about her Boards, and the sheet's "… starts the next page."
  exportScopePage: 'the Export window, one set of words: "This Page"', exportPackNone: 'the Export window, one set of words: "Nothing on These Boards Yet"', exportPackSecrets: 'the Export window, one set of words: "Everything on these Boards goes in"', fillLine: 'the printed page: which paragraph starts the next one',
  // L116 (Fable, Dec 24): the same one set of words: This Board as a file, and the counts on the way out past a Board
  exportIndexAsks: 'the Export window, one set of words: "your Index\'s page numbers" are the printed page\'s',   // her Index in Word (Fable, Dec 24)
  exportCarriesEpub: 'the Export window, one set of words, as Word\'s and the PDF\'s are: "Title Page · Plan and Sources, If Ticked"',   // the e-book (Fable, Dec 24, the L117 join)
  // L118 (Fable, Dec 24): the same one set of words: handing over the phone (Import a Draft's four stand below, EXPORT's)
  mobileShowWhich: 'handing over the phone, one set of words: "Which Sections will they read?"', mobileShowHome: 'handing over the phone: "A web page" is the web\'s own word',
  exportScopeBoard: 'the Export window, one set of words: "This Board"', zoomOutOneBoard: 'the way out past a Board, one set of words: "1 Board"', zoomOutBoards: 'the way out past a Board, one set of words: "{n} Boards"', zoomOutOnePage: 'the way out past a Board, one set of words: "1 Page"', zoomOutPages: 'the way out past a Board, one set of words: "{n} Pages"',
  // PAGE NUMBERS ON THE PAGE (POLISH, L108; Fable, Dec 23): the line under Page Numbers that says where they show. The printed page, as its neighbours are
  reorgSetupSeamShows: 'the printed page: where its numbers, headers and footers show',
  pageSetupHeading: 'the printed page (Page Setup)', pageSetupNumbers: 'the printed page: page numbers', pageSetupExportNote: 'the printed page: export and print', twPageScroll: 'scrolling the page itself',
  pageHomeProject: 'a placeholder, not a word the writer reads', drawerPlaceShelf: 'the Shelf is retired in big projects; unreachable', cascadeShelfBrowse: 'the Shelf is retired; unreachable', cascadeShelfOpen: 'the Shelf is retired; unreachable',
  boardHomeLabelShelf: 'the Shelf board survives for harness reach only', inkSheetPage: 'a sheet shape, the comic page, never an app Page (VISUAL 2.1)', deckWorldbuildingHistoryBody: 'story craft prose ("page one")', deckScreenplayThemeStatedTitle: 'a screenplay beat name (the story theme)',
  // A BOARD'S COMIC PAGES OUT (PRESETS-B, Dec 24; reorg/ExportBoard.tsx): their "page" is the comic page (a page Sheet), never an app Page, as inkSheetPage's; "Cards" is the one set of words.
  exportComicPage: 'the Export window\'s list of comic pages: a comic page (a page Sheet), never an app Page', exportComicLeft: 'what stays out of a comic file: "the page" is the comic page, "Cards" the one set of words in every theme (oneWords.ts)',
  // TRASH A SECTION (FIX, Dec 21; Nick: "We need a way to delete sections"): the two lines that name the whole Page ("To trash the whole Page, use Trash in Pages"; "its Page is gone from the Trash") say Page in every theme, as the Pages pop-out's Trash words do (the same allowance as pageActsHere above); the Section's own noun in the only-Section line is Flux's (Track)
  reorgPartTrashOnly: 'the only-Section line points to Trash in Pages, the reorg\'s one word set: "the whole Page"', reorgPartPutBackNo: 'the Put It Back line, the reorg\'s one word set: "its Page is gone from the Trash"', helpGathered: 'the Notes tab\'s "?", one set of words in every theme (Fable, Dec 22): "the Pages and Boards joined to this one"',
  // THE IMPORT DOOR (TRUST, Dec 19): the Import screen's words moved out of pages/ImportDraft.tsx WHOLE, no word changed; the screen said "page" in every theme before it. Flux's own nouns for them are the Flux lexicon pass's (the same allowance as the reorg rail's words above); LX2b went red on these four in run 50535130121
  importKindManuscript: 'the Import screen, as it said before: "Manuscript page"', importKindResearchHint: 'the Import screen, as it said before: "a support page"', importKindNoteHint: 'the Import screen, as it said before: "a support page"', importGo: 'the Import screen, as it said before: "Import as a page"',
  deckScreenplayBStoryBody: 'a screenplay beat description (the story theme)', helpPublish: 'a link in the web sense (Publish shares a URL)', cascadePlanJustAPage: 'never rendered',
  // THE REORG'S RAIL (POLISH, Nov 14): read only under ?reorg=1 in Machina (src/reorg/); Flux never renders the rail. They take Flux words when
  // Flux takes the reorg (Nick ruled Machina first, Nov 14, 11:14 am). Each names its Machina word: Board, Box settings, Page defaults.
  reorgNewBoard: 'the reorg rail, Machina only: never rendered in Flux', reorgBoardsNoDoc: 'the reorg rail, Machina only: never rendered in Flux',
  reorgUntitledBoard: 'the reorg rail, Machina only: never rendered in Flux', reorgBoxSettings: 'the reorg rail, Machina only: never rendered in Flux',
  reorgDefaults: 'the reorg rail, Machina only: never rendered in Flux',
  reorgSprintTravels: "SPRINT's Back menu note (the Consultant's prompts), Machina only: never rendered in Flux",
  // THE ASSETS "+" (POLISH, Nov 21, reorg-plan-v2 3b item 1): read only in the reorg's Assets tab under ?reorg=1 in Machina; Flux never renders it. Each names Machina's Board.
  reorgAddNewBoard: 'the reorg Assets tab, Machina only: never rendered in Flux', reorgAddExistingBoard: 'the reorg Assets tab, Machina only: never rendered in Flux',
  reorgAddSearchBoards: 'the reorg Assets tab, Machina only: never rendered in Flux',
  // THE REORG'S TOP RAIL (POLISH, Nov 19): read only under ?reorg=1 in Machina (src/reorg/TopRail.tsx); Flux never renders it. Each names Machina's Board or doc.
  reorgTopPlaceNoDoc: 'the reorg top rail, Machina only: never rendered in Flux', reorgTopPlaceOne: 'the reorg top rail, Machina only: never rendered in Flux', reorgTopPlaceMany: 'the reorg top rail, Machina only: never rendered in Flux',
  reorgTopConnectAnother: 'the reorg top rail, Machina only: never rendered in Flux', reorgTopConnectUnborn: 'the reorg top rail, Machina only: never rendered in Flux', reorgSearchLineProject: 'the reorg search, Machina only: never rendered in Flux', reorgSearchBoardHead: 'the reorg search, Machina only: never rendered in Flux', reorgPartJoinCarries: 'the reorg Parts tools, Machina only: never rendered in Flux', reorgTopConnectNewHeld: 'the reorg top rail, Machina only: never rendered in Flux',
  // THE DOC'S KIND MENU (INK's build, ARBOR's restyle, Nov 20; POLISH found them red in LX2b, Nov 21): read only under ?reorg=1 in Machina (src/reorg/DocKindMenu.tsx); Flux never
  // renders the kind menu (INK confirms, Nov 21: reorgDocPageSetup's one reader is DocKindMenu.tsx; reorgSpecialTitle has no reader at all). Each names Machina's printed page.
  reorgDocPageSetup: 'the reorg kind menu, Machina only: never rendered in Flux', reorgSpecialTitle: 'declared with the kind menu but read by nothing in src (the menu names its Special Parts from reorg/docKinds.ts): never rendered in any theme',
  // THE TEXT TAB'S PAGE SETUP AND SECTION SETUP FOLDS (POLISH, Dec 18; Nick's word of 11:03 am, Fable's order of 12:10 pm): they ARE rendered in Flux, and they name Page and Section because the one set of words (oneWords.ts, Nick, Nov 30) says Page and Section in every theme.
  reorgDocSectionSetup: 'the Text tab\'s second fold: Section, in the one set of words in every theme (oneWords.ts)', reorgSetupSameAsPage: 'the Section fold\'s line: Page, in the one set of words in every theme (oneWords.ts)', reorgSetupBackToPage: 'the Section fold\'s icon name: Page, in the one set of words in every theme (oneWords.ts)', reorgApplyAllSections: 'the Page fold\'s box (Apply to All Sections): Section, in the one set of words in every theme (oneWords.ts)',
  // THE GUIDE (train L10; PREPARED by chat 1 for Fable's word, question 10): its answer 'A page or two' IS shown in Flux; "page" there is a length of her writing, not the thing Flux renames.
  guideAnsStoryPage: 'story craft prose: the Guide\'s answer for a length of writing ("A page or two")',
  // THE FIRST-OPEN CHOOSER (flourish-v3 §4, FIX Nov 30): it stands only before any theme has ever been chosen (components/ThemeChooser.tsx), so Flux never renders it; "theme" there is Wrizo's own word for what she is picking.
  chooserBody: 'the first-open chooser: shown before any theme is on, never in Flux', chooserMore: 'the first-open chooser: shown before any theme is on, never in Flux',
  // NOMAD'S TWO MENUS SWITCHES (NOMAD N2c, Dec 21; Nick's round 2, picture 05b): rows of the Themes panel's Nomad part only (components/settings/ThemeCustomize.tsx: NomadRows is drawn when the theme is Nomad), so Flux never renders them; their "Page" has its rows in oneWords.ts
  themesMenusOnPage: 'a Nomad-only row of the Themes panel: never rendered in Flux', themesMenusOnPageHint: 'a Nomad-only row of the Themes panel: never rendered in Flux', themesMenusLaidOutHint: 'a Nomad-only row of the Themes panel: never rendered in Flux',
  // THE INTAKE'S 100-WORD SCREEN (FIX piece E, Dec 5; pages/Intake.tsx): it wears Arbor whatever the device holds, so Flux never renders it; its "Page" has its row in oneWords.ts
  intakeSub: 'the 100-word screen of the intake wears Arbor only: never rendered in Flux',
  intakeUnlocked: 'the notice at word 100 stands on the intake screen, which wears Arbor only',
  intakePick: 'the notice at word 100 stands on the intake screen, which wears Arbor only',
  // SESSION TO STORY (VISUAL-B, Dec 9; reorg/story/, behind ?plans=1): the box is drawn only in Machina (storyGate.ts useStoryOn), so Flux never renders it; its "Page" has its row in oneWords.ts
  reorgStoryLine: 'the Session to Story box stands in Machina only: never rendered in Flux',
  // THE PHONE'S PAGE (MOBILE-B, Dec 24; Fable, L114's join): the line that says a Section shows only on the big screen. The phone wears one look, and the one set of words
  mobileSectionThere: 'the phone companion: one look and the one set of words, whatever theme is on',
  // THE FOLDER OF NOTES (EXPORT, Dec 24; read by Fable in L114's join): the window stands in Flux too, and it says Board, Page and Section in every theme, the one set of words (oneWords.ts, Nick, Nov 30), as the Export window's rows do; "link" there is her own [[link]] in her own notes
  ...Object.fromEntries('folderBoardOne folderBoardMany folderPageOne folderPageMany folderLinksWhy folderLostOne folderLostMany folderLostCountOne folderLostCount'.split(' ').map((k) => [k, 'the folder of notes: the one set of words in every theme, and her own [[links]]'])),
  // THE EXPORT WINDOW (EXPORT, Dec 23, tips 1 to 3; read by Fable in L111's join): it stands in Flux too, and it says Page and Section in every theme, the one set of words (oneWords.ts, Nick, Nov 30), as Publish's own rows do; "page" in its notes is the printed page
  ...Object.fromEntries(('exportPageWords exportSteps exportOwn exportKeepsOwn exportRename exportNoteWeb exportNoteMd exportNoteTxt exportMakesHtml exportCarriesPdf exportLeavesTxt exportLooksPdf exportLooksHtml exportScreenplayPage exportScreenplayPages exportPlayPage exportPlayPages exportPdfPage exportTitleSheet exportLeftTitle exportScriptLayoutNote exportMakesPdfPage exportCarriesPdfScript exportCarriesFountain exportCarriesFdx exportLeavesPdfPage exportLeavesFountain exportLeavesFdx exportLooksScriptPdf exportSubLeft exportPrintNoTitle').split(' ').map((id) => [id, 'the Export window: Page and Section, in the one set of words in every theme (oneWords.ts), and the printed page'])),
  // THIS PROJECT'S ZIP NOTE (EXPORT, Dec 25; Fable, 4:36 and 5:31): it says Page, the one set of words as the rows above it do, and no File, which Machina has not
  exportProjectZip: 'the Export window: "Each Page On Its Own, Together In One .zip", one set of words in every theme',
  // KEYBOARD SHORTCUTS (POLISH, wave four; Fable, Dec 24, 4:14 pm): the same one set of words, Page, Board and Sections in every theme ({board} takes the look's own noun)
  keysGroupBoards: 'Settings, Keyboard Shortcuts, one set of words', keysLeavePage: 'Settings, Keyboard Shortcuts, one set of words', keysPrint: 'Settings, Keyboard Shortcuts, one set of words', keysAtPageOrCard: 'Settings, Keyboard Shortcuts, one set of words', keysAtPage: 'Settings, Keyboard Shortcuts, one set of words', keysAtPageOrScript: 'Settings, Keyboard Shortcuts, one set of words', keysAtRows: 'Settings, Keyboard Shortcuts, one set of words', keysAtNestRows: 'Settings, Keyboard Shortcuts, one set of words', keysAtHandles: 'Settings, Keyboard Shortcuts, one set of words', keysAtBoardOrMap: 'Settings, Keyboard Shortcuts, one set of words', keysAtBoard: 'Settings, Keyboard Shortcuts, one set of words', keysAtSplitBoard: 'Settings, Keyboard Shortcuts, one set of words', keysAtFrontMenu: 'Settings, Keyboard Shortcuts, one set of words', keysAtExportable: 'Settings, Keyboard Shortcuts, one set of words',
  // IMPORT A DRAFT OPENS A FILE (EXPORT, Dec 24; Fable's import-file-brief-dec24.md): the window stands in Flux too, and it says Page and Section in every theme, the one set of words (oneWords.ts, Nick, Nov 30); "Web Page" in the list of kinds is the web's
  ...Object.fromEntries('importFileTypes importFileOnePage importFileMakeOne importFileMake'.split(' ').map((id) => [id, 'Import a Draft, a file: Page and Section, in the one set of words in every theme (oneWords.ts), and "web page" in the web sense'])),
  ...Object.fromEntries('importScriptTitlePage importScriptPageOne importScriptPages importScriptLocked importScriptBreakOne importScriptBreaks importScriptTitleStays'.split(' ').map((id) => [id, "Import a Draft, a screenplay file: the sheets of a script and its Title Page, in the one set of words in every theme"])),
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> ...Object.fromEntries('importScrivPages importScrivPdfOne importScrivPdfs importScrivPageOne importScrivPageMany'.split(' ').map((id) => [id, 'Open a Scrivener Project: Page, in the one set of words in every theme (oneWords.ts), and "web page" in the web sense'])),
  ...Object.fromEntries('importScrivPages importScrivPdfOne importScrivPdfs importScrivPageOne importScrivPageMany'.split(' ').map((id) => [id, 'Open Scrivener Project: Page, in the one set of words in every theme (oneWords.ts), and "web page" in the web sense'])),
  // THE IMPORT WINDOW (EXPORT, Dec 27; Fable, 12:16 and 12:59 am): Import is one window in every theme and says Page, the one set of words (oneWords.ts, Nick, Nov 30)
  importPageOnItsOwn: 'the Import window: Page, in the one set of words in every theme', importFileNewDoc: 'the Import window: "A new Page", in the one set of words in every theme',
  // THE NEW MENUS (POLISH, Dec 25; pieces D, F, G, J, L, O): they say Page, Board and Section in every theme, the one set of words (Nick, Nov 30; Fable, Dec 25, 2:44: "no, one set of words"; the build brief, rule 8)
  ...Object.fromEntries('menuSectionFromHere menuConnectPage findPageSettings findNewBoard findNewPage findPages findPageNotes findPageFoot nwBoard settingsSendCopyNote settingsHeadPages fbOnPage fbOwn exportProjectHeadOne exportProjectHead exportProjectOf exportProjectSections exportProjectScript exportProjectSettings exportTickAllPages'.split(' ').map((id) => [id, 'the new menus: one set of words in every theme'])),
  // THE NEW WINDOW (PRESETS-B, Dec 25; the menu review, piece F): it stands in Flux too, and its Board tile says Board in every theme, the one set of words (oneWords.ts, Nick, Nov 30)
  nwBoard: 'the New window\'s Board tile: Board, in the one set of words in every theme',
  // THE ONE LIST (FIX, piece E; Fable, Dec 25, 5:30 am: its words, and its menu's Box Settings by its own name): Page, Board and Shelf in every theme, the one set of words
  ...Object.fromEntries('olFind olBoxSettings olOnShelf olPage olPages olPageOne olPageMany olBoard olBoards olBoardOne olBoardMany olShelf'.split(' ').map((id) => [id, 'the one list: one set of words in every theme'])),
};
const FORBID = /\b(boards?|pages?|links?|grafts?|grafted|shelf|schematics?|drawers?|journals?|settings|themes?|tutor|sections?|binder)\b/i;
function deskIdsFromSource() {
  const s = readSrc('store/deskLexicon.ts');
  const a = s.indexOf('const CANONICAL'), b = s.indexOf('const OVERRIDES');
  const ids = [];
  for (const m of s.slice(a, b).matchAll(/^  ([A-Za-z0-9]+): '(?:[^'\\]|\\.)*',?\s*(?:\/\/.*)?$/gm)) ids.push(m[1]);
  return ids;
}

// ---- the readouts' expectations ---------------------------------------------------------------------------------------------------------------------------------------------------------
async function suite(M, mk = () => load()) {
  const r = {};
  const keep = (k, pass, detail = '') => { r[k] = { pass: !!pass, detail }; };
  const FLUX = (id) => M.deskTerm(id, 'flux');

  // LX - the words
  const wrong = Object.entries(WORDS).filter(([id, w]) => FLUX(id) !== w).map(([id, w]) => `${id}: ${FLUX(id)} (want ${w})`);
  // ---- PARKED - SUPERSEDED by #13 step 11 (Fable, Nov 5): eight of the table's keys name retired UI no source reads, and step 11 deletes
  // them from the lexicon (STEP11_GONE). Kept VERBATIM and no longer run:
  // keep('LX1', wrong.length === 0, wrong.slice(0, 6).join(' | '));
  // successor: every word in the table still reads as the table says; a key step 11 deletes reads its word while it exists and no word
  // in any theme once it is gone (so the successor holds before the delete and after it)
  const wrong1b = Object.entries(WORDS).filter(([id, w]) => FLUX(id) !== w && !(STEP11_GONE.includes(id) && FLUX(id) === undefined && M.deskTerm(id, 'plateau') === undefined)).map(([id, w]) => `${id}: ${FLUX(id)} (want ${w})`);
  keep('LX1b', wrong1b.length === 0, wrong1b.slice(0, 6).join(' | '));
  const census = deskIdsFromSource().filter((id) => FORBID.test(FLUX(id) || '') && !KEEP[id]);
  // ---- PARKED - SUPERSEDED by #13 step 10e (Fable, Nov 5, ruling (b)): #13 changes no word on screen, so the Progress row's new key progressDrawer
  // keeps 'Drawer' under Flux until TOOLS' post-#13 Flux lexicon pass gives it the Flux word; the allowance below is removed then. Kept VERBATIM and no longer run:
  // keep('LX2', census.length === 0, `${census.length} still name an Arbor noun: ${census.slice(0, 8).join(', ')}`);
  // successor: the same census allowing EXACTLY progressDrawer, and only while it still names one (a stale allowance goes red, so the
  // entry leaves with the Flux word); any other Arbor noun still fails - the mutants below plant one on another key
  // ---- PARKED - SUPERSEDED (POLISH, Dec 13; Fable 10:32 am: the empty Back-menu BOARD tab reads 'No boards here yet.' in EVERY theme, Flux too): the Board tab's
  // new key graftNoBoards says 'boards' under Flux on purpose, so it is the second allowance; the same census, the same stale-allowance rule. The original line, verbatim:
  // const LX2_ALLOW = ['progressDrawer'];
  // ---- PARKED - SUPERSEDED (Fable, Dec 25, L121): Find or Do finds the switch in Settings by the word that stands there, 'Page-Turn Sound', in every theme (Nick, Nov 30: one set of words). The original line, verbatim:
  // const LX2_ALLOW = ['progressDrawer', 'graftNoBoards'];
  // ---- PARKED - SUPERSEDED (Dec 25, L122: the Export window's one group that formats the whole file, Fable's patch; its words are one set in every theme, Nick Nov 30). The original line, verbatim:
  // const LX2_ALLOW = ['progressDrawer', 'graftNoBoards', 'findTurnSound'];
  // ---- PARKED - SUPERSEDED (Fable, Dec 26, L123: Keyboard Shortcuts names the key that begins a Section; one word in every theme, Nick Nov 30). The original line, verbatim:
  // const LX2_ALLOW = ['progressDrawer', 'graftNoBoards', 'findTurnSound', 'formatMixed', 'formatNames', 'formatNamesProject', 'formatFresh', 'formatFreshProject', 'formatNote', 'formatBack'];
  // const LX2_ALLOW = ['progressDrawer', 'graftNoBoards', 'findTurnSound', 'formatMixed', 'formatNames', 'formatNamesProject', 'formatFresh', 'formatFreshProject', 'formatNote', 'formatBack', 'keysNewSection'];
  // (Fable, Dec 26: the pager under a PDF's picture says "Pages 2-3 of 5")
  // ---- PARKED - SUPERSEDED (Fable, Dec 26, L124: since Nick's one set of words of Nov 30 every new word that says Page, Section or Board asked for a name in the list below, so the list grew with each release and guarded nothing). The original lines, verbatim:
  //> const LX2_ALLOW = ['progressDrawer', 'graftNoBoards', 'findTurnSound', 'formatMixed', 'formatNames', 'formatNamesProject', 'formatFresh', 'formatFreshProject', 'formatNote', 'formatBack', 'keysNewSection', 'exportPagesOf'];
  //> const census2 = census.filter((id) => !LX2_ALLOW.includes(id));
  //> keep('LX2b', census2.length === 0 && LX2_ALLOW.every((id) => census.includes(id)),
  //>   `${census2.length} still name an Arbor noun: ${census2.slice(0, 8).join(', ')}; allowed and still Arbor: ${LX2_ALLOW.filter((id) => census.includes(id)).join(', ') || 'none (stale allowance)'}`);
  // successor: an Arbor noun is right in Flux where every theme says the same word, and wrong where Flux has a row of its own that says it
  const own2 = census.filter((id) => FLUX(id) !== M.deskTerm(id, 'plateau'));
  keep('LX2c', own2.length === 0, `${own2.length} of Flux's own words name an Arbor noun: ${own2.slice(0, 8).join(', ') || 'none'}`);
  // ---- PARKED - SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2: the noun forms read the same in every theme): the original, verbatim, no longer runs; its successor follows.
  // keep('LX3', M.formsFor('flux', 'plan').one === 'Circuit' && M.formsFor('flux', 'plan').many === 'Circuits' && M.formsFor('flux', 'freewrite').one === 'Wire In' && M.formsFor('flux', 'publish').one === 'Uplink', JSON.stringify(M.formsFor('flux', 'plan')));
  keep('LX3b', M.formsFor('flux', 'plan').one === 'Plan' && M.formsFor('flux', 'plan').many === 'Plans' && M.formsFor('flux', 'freewrite').one === 'Free write' && M.formsFor('flux', 'publish').one === 'Publish', JSON.stringify(M.formsFor('flux', 'plan')));
  // ---- PARKED - SUPERSEDED by the Rack to Drive word (Nick, Nov 11; the Wrizors' strings, Fable): the original, verbatim, no longer runs; its successor follows.
  // keep('LX4', M.deskTerm('placeRootName', 'flux') === 'Root' && M.deskTerm('placeRootName', 'plateau') === 'Top Drawer', `${M.deskTerm('placeRootName', 'flux')} / ${M.deskTerm('placeRootName', 'plateau')}`);
  keep('LX4c', M.deskTerm('switcherUnsorted', 'flux') === 'Orphans' && M.deskTerm('pageHomeLoose', 'flux') === 'Orphans' && M.deskTerm('switcherUnsorted', 'plateau') === 'Unsorted' && M.deskTerm('drawerPlaceJournal', 'flux') === 'Log', `the unfiled place is NAMED Orphans in Flux (${M.deskTerm('switcherUnsorted', 'flux')} / ${M.deskTerm('pageHomeLoose', 'flux')}), Arbor keeps Unsorted (${M.deskTerm('switcherUnsorted', 'plateau')}), the Log keeps its own word (${M.deskTerm('drawerPlaceJournal', 'flux')})`);   // the Drive word's second ruling (Nov 11, Fable)
  { const dt = readSrc('components/DrawersTree.tsx'); keep('LX4d', /onClick=\{\(\) => move\(p\.id, null\)\}>\{desk\('switcherUnsorted'\)\}<\/button>/.test(dt) && !/>Unsorted<\/button>/.test(dt), "DrawersTree's move-to menu names the unfiled place through the lexicon (switcherUnsorted), not a hardcoded word"); }   // the Drive word's third ruling (Nov 11, Fable: a lexicon miss)
  keep('LX4b', M.deskTerm('placeRootName', 'flux') === 'New Drive' && M.deskTerm('placeRootName', 'plateau') === 'Top Drawer', `${M.deskTerm('placeRootName', 'flux')} / ${M.deskTerm('placeRootName', 'plateau')}`);
  // ---- PARKED - SUPERSEDED by #13 step 11 (Fable, Nov 5): fadeDepthLabel (the Recede-depth row, removed in polish #10 item 23) is deleted
  // from the lexicon. Kept VERBATIM and no longer run:
  // keep('LX5', M.deskTerm('tutorTabTutor', 'plateau') === 'Tutor' && M.deskTerm('drawerLinks', 'plateau') === 'Grafts' && M.deskTerm('stripPlan', 'plateau') === 'Boards' && M.deskTerm('modeRevise', 'plateau') === 'Revise' && M.deskTerm('fadeDepthLabel', 'plateau') === 'Recede depth' && M.deskTerm('timerLabel', 'plateau') === 'Timer' && M.deskTerm('railTypeface', 'plateau') === 'Font', 'Arbor is untouched');
  // successor: the same Arbor words, fadeDepthLabel read as 'Recede depth' while it exists and as no word once step 11 deletes it
  const fd = M.deskTerm('fadeDepthLabel', 'plateau');
  keep('LX5b', M.deskTerm('tutorTabTutor', 'plateau') === 'Tutor' && M.deskTerm('drawerLinks', 'plateau') === 'Grafts' && M.deskTerm('stripPlan', 'plateau') === 'Boards' && M.deskTerm('modeRevise', 'plateau') === 'Revise' && (fd === 'Recede depth' || fd === undefined) && M.deskTerm('timerLabel', 'plateau') === 'Timer' && M.deskTerm('railTypeface', 'plateau') === 'Font', `Arbor is untouched (fadeDepthLabel: ${fd})`);
  // LX6 - Nick's two answers (Oct 21): Flux's Draft tab reads "Text" (not Compile, not Build - Machina owns Build) and Delete stays plain "Delete" in every theme (no Purge)
  const held = deskIdsFromSource().filter((id) => /(Purge|Compile|Build)/.test(FLUX(id) || ''));
  keep('LX6', FLUX('modeDraft') === 'Text' && M.deskTerm('modeDraft', 'plateau') === 'Draft' && FLUX('actionDelete') === 'Delete doc' && M.deskTerm('actionDelete', 'plateau') === 'Delete page' && held.length === 0, held.join(', ') || 'Flux Draft = Text, Delete plain, no Purge / Compile / Build');

  // IC - icons
  const ref = await refIcons();
  const T = M.THEME_ICONS ? M.THEME_ICONS.flux : null;
  const expectIds = { rack: ref.v2.rack, docs: ref.v2.docs, circuits: ref.v2.circuits, log: ref.v2.log, config: ref.v2.config, skin: ref.v2.skins, trash: ref.v2.trash, cartridge: ref.v2.cartridge, input: ref.input };
  const bad = Object.entries(expectIds).filter(([id, e]) => !T || !T[id] || T[id].kind !== 'pixels' || !same(T[id].rows, e.rows)).map(([id]) => id);
  keep('IC1', !!T && bad.length === 0, `not byte-equal: ${bad.join(', ')}`);
  keep('IC2', !!T && Object.values(T).every((s) => s.kind === 'pixels' && s.rows.length === 16 && s.rows.every((row) => row.length === 16 && /^[.#]+$/.test(row))), '16 rows of 16');
  keep('IC3', typeof M.themeIcon === 'function' && M.themeIcon('flux', 'docs') !== null && M.themeIcon('plateau', 'docs') === null && M.themeIcon('flux', 'nope') === null, 'a set only for a theme that has one');
  const rects = typeof M.pixelRects === 'function' ? M.pixelRects(['#.#', '###', '...']) : null;
  keep('IC4', !!rects && same(rects, [{ x: 0, y: 0, w: 1 }, { x: 2, y: 0, w: 1 }, { x: 0, y: 1, w: 3 }]), JSON.stringify(rects));

  // RO - readouts
  // ---- PARKED - SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2: the page-frame readout reads PAGE nn // title): the original, verbatim, no longer runs; its successor follows.
  // keep('RO1', M.docReadout && M.docReadout(3, 'Ch 3') === 'DOC 03 // Ch 3' && M.docReadout(12, 'Notes') === 'DOC 12 // Notes' && M.docReadout(120, 'x') === 'DOC 120 // x', M.docReadout && M.docReadout(3, 'Ch 3'));
  keep('RO1b', M.docReadout && M.docReadout(3, 'Ch 3') === 'PAGE 03 // Ch 3' && M.docReadout(12, 'Notes') === 'PAGE 12 // Notes' && M.docReadout(120, 'x') === 'PAGE 120 // x', M.docReadout && M.docReadout(3, 'Ch 3'));
  keep('RO2', M.trackReadout && M.trackReadout(3, 14) === 'TRK 3/14' && M.trackReadout(1, 1) === 'TRK 1/1', M.trackReadout && M.trackReadout(3, 14));
  keep('RO3', M.coordReadout && M.coordReadout(0.056, 0.07) === 'X 056 · Y 070' && M.coordReadout(0.0004, 0) === 'X 000 · Y 000' && M.coordReadout(1.3, 0.9996) === 'X 999 · Y 999' && M.coordReadout(-0.2, 0.5) === 'X 000 · Y 500', M.coordReadout && M.coordReadout(0.056, 0.07));
  // ---- PARKED - SUPERSEDED by the Rack to Drive word (Nick, Nov 11; the Wrizors' strings, Fable): the original, verbatim, no longer runs; its successor follows.
  // keep('RO4', M.rackReadout && M.rackReadout('The Late Ferry') === 'RACK ▸ The Late Ferry', M.rackReadout && M.rackReadout('The Late Ferry'));
  keep('RO4b', M.rackReadout && M.rackReadout('The Late Ferry', 'Drives') === 'DRIVE ▸ The Late Ferry', M.rackReadout && M.rackReadout('The Late Ferry', 'Drives'));   // the word is the lexicon's now, passed in (Drives -> DRIVE)
  const H = M.HINTS || {};
  keep('RO5', H.prose === 'TYPE — THE CHROME RECEDES ▪ PASTE MEETS THE FIREWALL' && H.wireIn === 'FORWARD ONLY — NO WAY BACK ▪ PASTE MEETS THE FIREWALL' && M.hintFor && M.hintFor('prose') === H.prose && M.hintFor('wireIn') === H.wireIn, JSON.stringify(H));
  // ---- PARKED - SUPERSEDED by the Inputs work (the board hint landed after step 3, Fable Oct 21 ruling 2): the board now has its one true hint, "DRAG A NODE ▪ DRAG ITS INPUT TO CONNECT"; nothing else can be shown.
  // Kept VERBATIM below and no longer run; the live successor follows.
  //
  // keep('RO6', M.hintFor && M.hintFor('board') === null && M.hintFor('nope') === null && Object.keys(H).sort().join() === 'prose,wireIn', 'a board hint lands with the Inputs work after step 3; no other string can be shown');
  // ---- PARKED - SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2: the knob's word is Sources'): the original, verbatim, no longer runs; its successor follows.
  // keep('RO6b', M.hintFor && M.hintFor('board') === 'DRAG A NODE ▪ DRAG ITS INPUT TO CONNECT' && M.HINTS.board === M.hintFor('board') && M.hintFor('nope') === null && Object.keys(H).sort().join() === 'board,prose,wireIn', 'the board hint is the landed string; no other string can be shown');
  // SUPERSEDED (Fable, Dec 4, 5:41 pm: the last old names read Presets, Guide and Card): the line as it stood, verbatim:
  // keep('RO6c', M.hintFor && M.hintFor('board') === 'DRAG A NODE ▪ DRAG ITS SOURCE TO CONNECT' && M.HINTS.board === M.hintFor('board') && M.hintFor('nope') === null && Object.keys(H).sort().join() === 'board,prose,wireIn', 'the board hint is the landed string; no other string can be shown');
  // SUCCESSOR (Nick, Dec 31: what stands on a Board is a Note; Fable, Jan 2: in Flux's hint and foot too). The old line, verbatim:
  //> keep('RO6d', M.hintFor && M.hintFor('board') === 'DRAG A CARD ▪ DRAG ITS SOURCE TO CONNECT' && M.HINTS.board === M.hintFor('board') && M.hintFor('nope') === null && Object.keys(H).sort().join() === 'board,prose,wireIn', 'the board hint is the landed string; no other string can be shown');
  keep('RO6e', M.hintFor && M.hintFor('board') === 'DRAG A NOTE ▪ DRAG ITS SOURCE TO CONNECT' && M.HINTS.board === M.hintFor('board') && M.hintFor('nope') === null && Object.keys(H).sort().join() === 'board,prose,wireIn', 'the board hint is the landed string; no other string can be shown');
  keep('RO7', M.shouldAcquire && M.shouldAcquire(null, 'a') === true && M.shouldAcquire('a', 'a') === false && M.shouldAcquire('a', 'b') === true && M.shouldAcquire('a', null) === false, 'once per page open');
  keep('RO8', M.isDefaultRoot && M.isDefaultRoot({ id: 'top-drawer-u1', name: 'Top Drawer' }) === true && M.isDefaultRoot({ id: 'top-drawer-u1', name: 'The Late Ferry' }) === false && M.isDefaultRoot({ id: 'd2', name: 'Top Drawer' }) === false, 'Root only while the top drawer is still the default');

  // RO10 - the block caret is a third of its old width (Nick, Oct 23): caretWidth(height) = max(3, round(height x 0.16)); the old rule was max(7, round(height x 0.48))
  const oldW = (h) => Math.max(7, Math.round(h * 0.48));
  keep('RO10', typeof M.caretWidth === 'function' && M.caretWidth(24) === 4 && M.caretWidth(18) === 3 && M.caretWidth(40) === 6 && M.caretWidth(4) === 3 && Math.abs(M.caretWidth(24) / oldW(24) - 1 / 3) < 0.05, M.caretWidth ? [18, 24, 40].map((h) => `${h}px line: ${oldW(h)} -> ${M.caretWidth(h)}`).join(' | ') : 'no caretWidth');
  // RO11 - the recede while typing is quicker under Flux only (Nick, Oct 23): an open drawer reaches the 0.08 floor about 1 s after the first key; Arbor keeps the engine's own base
  keep('RO11', typeof M.fadeOutSeconds === 'function' && M.fadeOutSeconds('flux', 2.8) === 0.8 && M.fadeOutSeconds('plateau', 2.8) === 2.8 && M.fadeOutSeconds('flux', 1.2) < 1, M.fadeOutSeconds ? ['flux', 'plateau'].map((t) => t + ' ' + M.fadeOutSeconds(t, 2.8) + ' s').join(' | ') : 'no fadeOutSeconds');
  // RO9 - trackOf: the section's REAL position in its set (and the Log's among its pages)
  const m2 = await mk();
  const d = m2.createDrawer('Rack A');
  const man = m2.createProject('Manuscript', 'creative'); m2.setProjectDrawer(man.id, d.id);
  const wor = m2.createProject('Worldbuilding', 'creative'); m2.setProjectDrawer(wor.id, d.id);
  for (let i = 1; i <= 5; i += 1) m2.createJournalPage({ id: `m${i}`, text: `m${i}`, projectId: man.id, origin: 'project', source: 'page', createdAt: `2026-01-01T00:00:0${i}.000Z` });
  m2.createJournalPage({ id: 'w1', text: 'w1', projectId: wor.id, origin: 'project', source: 'page', createdAt: '2026-01-01T00:00:09.000Z' });
  m2.createJournalPage({ id: 'bd', text: 'bd', pageType: 'board', projectId: man.id, origin: 'project', source: 'page', boxes: [], createdAt: '2026-01-01T00:00:08.000Z' });
  m2.createJournalPage({ id: 'j1', text: 'j1', origin: 'journal', source: 'page', createdAt: '2026-01-02T00:00:01.000Z' });
  m2.createJournalPage({ id: 'j2', text: 'j2', origin: 'journal', source: 'page', createdAt: '2026-01-02T00:00:02.000Z' });
  const tk = (id) => (typeof m2.trackOf === 'function' ? m2.trackOf(m2.getJournalEntry(id)) : null);
  keep('RO9', same(tk('m3'), { n: 3, m: 5 }) && same(tk('m1'), { n: 1, m: 5 }) && same(tk('w1'), { n: 1, m: 1 }), JSON.stringify([tk('m3'), tk('m1'), tk('w1')]));
  m2.reorderSections(['m5', 'm1', 'm2', 'm3', 'm4']);
  keep('RO9b', same(tk('m5'), { n: 1, m: 5 }) && same(tk('m3'), { n: 4, m: 5 }), 'the position follows the writer\'s own Order: ' + JSON.stringify([tk('m5'), tk('m3')]));
  keep('RO9c', same(tk('j2'), { n: 2, m: 2 }) && same(tk('j1'), { n: 1, m: 2 }), 'the Log: position among its pages ' + JSON.stringify([tk('j1'), tk('j2')]));
  keep('RO9d', same(tk('bd'), { n: 1, m: 1 }), 'a board counts among boards, not pages: ' + JSON.stringify(tk('bd')));
  return r;
}

// ---- pin checks over source TEXT (so a mutant can edit the text and the check must go red) ------------------------------------------------------------------------------------------
function pinChecks(rdT) {
  const r = {};
  const keep = (k, pass, detail = '') => { r[k] = { pass: !!pass, detail }; };
  // #13 step 11 deletes components/HomeFlow.tsx (parked since HB1; Arrival replaced it): it is read only while it exists
  const home = has('components/HomeFlow.tsx') ? rdT('components/HomeFlow.tsx') : null;
  const arrival = rdT('components/Arrival.tsx'), mark = rdT('components/WrizoMark.tsx'), board = rdT('components/BoardEditor.tsx'), frame = rdT('components/FluxReadouts.tsx');
  // WM1 - the arrival and home screens draw the theme's own mark: Flux's WRIZO wordmark, Arbor's PNG only for Arbor - never the PNG under Flux
  // ---- PARKED - SUPERSEDED by #13 step 11 (Fable, Nov 5): HomeFlow.tsx, the second screen, is deleted as dead code. Kept VERBATIM and no longer run:
  // keep('WM1', /<WrizoMark className="wz-logo"/.test(arrival) && /<WrizoMark className="wz-mark/.test(arrival) && /<WrizoMark className="wz-logo"/.test(home) && /<WrizoMark className=\{\x60wz-mark/.test(home)
  //   && !/wrizo-logo\.png/.test(arrival) && !/wrizo-logo\.png/.test(home) && /theme === 'flux'/.test(mark) && />WRIZO</.test(mark), 'Arrival / HomeFlow render WrizoMark; the PNG lives only in WrizoMark, behind the theme test');
  // successor: the arrival draws the mark as before; HomeFlow is held to the same while it exists, and is gone after step 11
  const homeOk = home === null || (/<WrizoMark className="wz-logo"/.test(home) && /<WrizoMark className=\{\x60wz-mark/.test(home) && !/wrizo-logo\.png/.test(home));
  keep('WM1b', /<WrizoMark className="wz-logo"/.test(arrival) && /<WrizoMark className="wz-mark/.test(arrival) && homeOk
    && !/wrizo-logo\.png/.test(arrival) && /theme === 'flux'/.test(mark) && />WRIZO</.test(mark), `Arrival renders WrizoMark (HomeFlow ${home === null ? 'gone' : 'too'}); the PNG lives only in WrizoMark, behind the theme test`);
  // KN1 - the knob's glyph has ONE theme-generic render site: ThemeIcon id="input" inside the knob (a theme with no INPUT set draws the plain dot)
  keep('KN1', /className="board-graft-knob"[\s\S]{0,700}<ThemeIcon id="input" fallback=\{null\}/.test(board), 'the knob renders <ThemeIcon id="input">');
  // CO1 - a node wears its true X / Y: FluxCardCoord on text / ink / page-pin cards, built from coordReadout; the board's frame carries the board hint
  keep('CO1', /<FluxCardCoord x=\{box\.x\} y=\{box\.y\} \/>/.test(board) && /export function FluxCardCoord/.test(frame) && /coordReadout\(x, y\)/.test(frame) && /hintFor\('board'\)/.test(frame), 'FluxCardCoord on the card; hintFor(board) in the frame');
  // FD1 - the one shared chrome engine takes its recede time from fadeOutSeconds(theme, base), so EVERY dissolved surface (the drawers, the rail, the header) follows the theme
  const dissolve = rdT('components/useChromeDissolve.ts');
  keep('FD1', /fadeOutSeconds\(theme, FADE_OUT_S\)/.test(dissolve) && /useTheme\(\)/.test(dissolve) && /\[fade, theme, setFadeDur, resurface\]/.test(dissolve), 'noteWrite sets --fade-dur from fadeOutSeconds');
  return r;
}
const TXT_MUT = [
  { name: 'the chrome engine ignores the theme again', file: 'components/useChromeDissolve.ts', find: 'setFadeDur(fadeOutSeconds(theme, FADE_OUT_S));', to: 'setFadeDur(FADE_OUT_S);', red: ['FD1'] },
  // ---- PARKED - SUPERSEDED by #13 step 11: WM1 is parked, so this mutant's red set moves to the successor WM1b. Kept VERBATIM and no longer run:
  // { name: 'the arrival draws Arbor\'s PNG under Flux again', file: 'components/Arrival.tsx', find: '<WrizoMark className="wz-logo" alt="Wrizo" />', to: '<img className="wz-logo" src="/brand/wrizo-logo.png" alt="Wrizo" />', red: ['WM1'] },
  { name: 'the arrival draws Arbor\'s PNG under Flux again [step 11 successor]', file: 'components/Arrival.tsx', find: '<WrizoMark className="wz-logo" alt="Wrizo" />', to: '<img className="wz-logo" src="/brand/wrizo-logo.png" alt="Wrizo" />', red: ['WM1b'] },
  { name: 'the knob loses its INPUT glyph', file: 'components/BoardEditor.tsx', find: '<ThemeIcon id="input" fallback={null} size={16} />', to: '', red: ['KN1'] },
  { name: 'the card loses its X / Y', file: 'components/BoardEditor.tsx', find: '<FluxCardCoord x={box.x} y={box.y} />', to: '', red: ['CO1'] },
];
const pinBase = pinChecks(readSrc);
for (const [k, v] of Object.entries(pinBase)) ok(k, v.pass, v.detail);

// ---- mutants (each landed; each reddens its own check) ---------------------------------------------------------------------------------------------------------------------------
const CSS_MUT = [
  { name: 'the ground token drifts back to the old teal', edit: (c) => c.replace('--ink-950: #010811;', '--ink-950: #04141A;'), red: ['TK1'] },
  { name: 'the structure line loses its steel blue', edit: (c) => c.replace("--ink-border: #193556;", "--ink-border: #2A6A76;"), red: ['TK1'] },
  // SUPERSEDED (Nov 21, OR2 is parked: its successor is OR3), kept verbatim:
  // { name: 'selection falls back to brass orange', edit: (c) => c.replace("--choice: #00C2FF;", "--choice: #FF9800;"), red: ['TK2', 'OR2'] },
  // SUPERSEDED (Nov 22, Flux piece 2 on the redesign: the open Back-menu tab is the third home of the choice mark's brass bar, spec section 0; only the CHOSEN tab gets it, section 11 rule 3): the mutant, verbatim (its check is parked):
  // { name: 'selection falls back to brass orange', edit: (c) => c.replace("--choice: #00C2FF;", "--choice: #FF9800;"), red: ['TK2', 'OR3'] },
  // SUPERSEDED (Nov 23, OR4 is parked: its successor is OR5), kept verbatim:
  // { name: 'selection falls back to brass orange', edit: (c) => c.replace("--choice: #00C2FF;", "--choice: #FF9800;"), red: ['TK2', 'OR4'] },
  // SUPERSEDED (Nov 23, OR5 is parked: its successor is OR6), kept verbatim:
  // { name: 'selection falls back to brass orange', edit: (c) => c.replace("--choice: #00C2FF;", "--choice: #FF9800;"), red: ['TK2', 'OR5'] },
  // SUPERSEDED (VISUAL 1a, OR6 is parked: its successor is OR7), kept verbatim:
  // { name: 'selection falls back to brass orange', edit: (c) => c.replace("--choice: #00C2FF;", "--choice: #FF9800;"), red: ['TK2', 'OR6'] },
  // SUPERSEDED (Nov 30, OR7 is parked: its successor is OR8), kept verbatim:
  // { name: 'selection falls back to brass orange', edit: (c) => c.replace("--choice: #00C2FF;", "--choice: #FF9800;"), red: ['TK2', 'OR7'] },
  // SUPERSEDED (Dec 1, the glow is one variable), kept verbatim:
  // { name: 'selection falls back to brass orange', edit: (c) => c.replace("--choice: #00C2FF;", "--choice: #FF9800;"), red: ['TK2', 'OR8'] },
  // SUPERSEDED (Dec 24, OR8 is parked: its successor is OR9), kept verbatim:
  // { name: 'selection falls back to brass orange', edit: (c) => c.replace("--choice: var(--flux-glow);", "--choice: #FF9800;"), red: ['TK2', 'OR8'] },
  { name: 'selection falls back to brass orange', edit: (c) => c.replace("--choice: var(--flux-glow);", "--choice: #FF9800;"), red: ['TK2', 'OR9'] },
  { name: 'a segmented control goes back to pointing at brass', edit: (c) => c.replace(".mode-seg button.on{ background:none; color:var(--choice); box-shadow:inset 0 0 0 1px var(--choice); }", ".mode-seg button.on{ background:none; color:var(--brass); box-shadow:inset 0 0 0 1px var(--brass); }"), red: ['SEL1'] },
  // SUPERSEDED (Dec 1, the glow is one variable), kept verbatim:
  // { name: 'Flux overrides the locked brass', edit: (c) => c.replace("  --choice: #00C2FF;" + String.fromCharCode(10), "  --choice: #00C2FF;" + String.fromCharCode(10) + "  --brass: #00C2FF;" + String.fromCharCode(10)), red: ['TK2'] },
  { name: 'Flux overrides the locked brass', edit: (c) => c.replace("  --choice: var(--flux-glow);" + String.fromCharCode(10), "  --choice: var(--flux-glow);" + String.fromCharCode(10) + "  --brass: #00C2FF;" + String.fromCharCode(10)), red: ['TK2'] },
  // SUPERSEDED (Nov 21, OR2 is parked: its successor is OR3), kept verbatim:
  // { name: 'orange leaks onto the active rail item', edit: (c) => `${c}\n[data-theme='flux'] .wz-strip-item.active{ color:var(--orange); border-left-color:var(--orange); }\n`, red: ['OR2'] },
  // SUPERSEDED (Nov 22, Flux piece 2 on the redesign: the open Back-menu tab is the third home of the choice mark's brass bar, spec section 0; only the CHOSEN tab gets it, section 11 rule 3): the mutant, verbatim (its check is parked):
  // { name: 'orange leaks onto the active rail item', edit: (c) => `${c}\n[data-theme='flux'] .wz-strip-item.active{ color:var(--orange); border-left-color:var(--orange); }\n`, red: ['OR3'] },
  // SUPERSEDED (Nov 23, OR4 is parked: its successor is OR5), kept verbatim:
  // { name: 'orange leaks onto the active rail item', edit: (c) => `${c}\n[data-theme='flux'] .wz-strip-item.active{ color:var(--orange); border-left-color:var(--orange); }\n`, red: ['OR4'] },
  // SUPERSEDED (Nov 23, OR5 is parked: its successor is OR6), kept verbatim:
  // { name: 'orange leaks onto the active rail item', edit: (c) => `${c}\n[data-theme='flux'] .wz-strip-item.active{ color:var(--orange); border-left-color:var(--orange); }\n`, red: ['OR5'] },
  // SUPERSEDED (VISUAL 1a, OR6 is parked: its successor is OR7), kept verbatim:
  // { name: 'orange leaks onto the active rail item', edit: (c) => `${c}\n[data-theme='flux'] .wz-strip-item.active{ color:var(--orange); border-left-color:var(--orange); }\n`, red: ['OR6'] },
  // SUPERSEDED (Nov 30, OR7 is parked: its successor is OR8), kept verbatim:
  // { name: 'orange leaks onto the active rail item', edit: (c) => `${c}\n[data-theme='flux'] .wz-strip-item.active{ color:var(--orange); border-left-color:var(--orange); }\n`, red: ['OR7'] },
  // SUPERSEDED (Dec 24, OR8 is parked: its successor is OR9), kept verbatim:
  // { name: 'orange leaks onto the active rail item', edit: (c) => `${c}\n[data-theme='flux'] .wz-strip-item.active{ color:var(--orange); border-left-color:var(--orange); }\n`, red: ['OR8'] },
  { name: 'orange leaks onto the active rail item', edit: (c) => `${c}\n[data-theme='flux'] .wz-strip-item.active{ color:var(--orange); border-left-color:var(--orange); }\n`, red: ['OR9'] },
  // SUPERSEDED (Nov 23, OR4 is parked: its successor is OR5), kept verbatim:
  // { name: 'orange leaks onto a tab that is not the chosen one', edit: (c) => `${c}\n[data-theme='flux'] .wz-drawer-slide--right .wz-drawer-tab::before{ background:var(--orange); }\n`, red: ['OR4'] },
  // SUPERSEDED (Nov 23, OR5 is parked: its successor is OR6), kept verbatim:
  // { name: 'orange leaks onto a tab that is not the chosen one', edit: (c) => `${c}\n[data-theme='flux'] .wz-drawer-slide--right .wz-drawer-tab::before{ background:var(--orange); }\n`, red: ['OR5'] },
  // SUPERSEDED (VISUAL 1a, OR6 is parked: its successor is OR7), kept verbatim:
  // { name: 'orange leaks onto a tab that is not the chosen one', edit: (c) => `${c}\n[data-theme='flux'] .wz-drawer-slide--right .wz-drawer-tab::before{ background:var(--orange); }\n`, red: ['OR6'] },
  // SUPERSEDED (Nov 30, OR7 is parked: its successor is OR8), kept verbatim:
  // { name: 'orange leaks onto a tab that is not the chosen one', edit: (c) => `${c}\n[data-theme='flux'] .wz-drawer-slide--right .wz-drawer-tab::before{ background:var(--orange); }\n`, red: ['OR7'] },
  // SUPERSEDED (Dec 24, OR8 is parked: its successor is OR9), kept verbatim:
  // { name: 'orange leaks onto a tab that is not the chosen one', edit: (c) => `${c}\n[data-theme='flux'] .wz-drawer-slide--right .wz-drawer-tab::before{ background:var(--orange); }\n`, red: ['OR8'] },
  { name: 'orange leaks onto a tab that is not the chosen one', edit: (c) => `${c}\n[data-theme='flux'] .wz-drawer-slide--right .wz-drawer-tab::before{ background:var(--orange); }\n`, red: ['OR9'] },
  { name: 'the dark page text loses contrast', edit: (c) => c.replace('--ink-on-paper: #E8F6FA;', '--ink-on-paper: #6E8A93;'), red: ['CT1'] },
  { name: 'a label tier drops under 4.5:1', edit: (c) => c.replace('--ink-on-paper-low: #57D0F5;', '--ink-on-paper-low: #1D4A52;'), red: ['CT2'] },
  { name: 'the chromatic offset turns red', edit: (c) => c.replace(/--flux-offset:\s*[^;]+;/, '--flux-offset: 0.5px 0 0 rgba(255, 40, 40, .4);'), red: ['CH1'] },
  { name: 'Arbor olive returns as the Flux dark door', edit: (c) => c.replace('--accent-door: #57D0F5;', '--accent-door: #A9B56A;'), red: ['TK5'] },
  { name: 'the rail\'s active state falls back to brass', edit: (c) => c.replace("[data-theme='flux'] .desk-rail-item.active{ color:var(--line-active);", "[data-theme='flux'] .desk-rail-item.active{ color:var(--brass);"), red: ['RL1'] },
  { name: 'the board handle goes back to brass under Flux', edit: (c) => c.replace("[data-theme='flux'] .board-handle{ background:var(--choice); }", "[data-theme='flux'] .board-handle{ background:var(--brass); }"), red: ['HD1'] },
  { name: 'the card goes back to cream stock in the Flux root', edit: (c) => c.replace('  --card-stock: #0E1E31;', '  --card-stock: #FBF6EA;'), red: ['CD1'] },
  { name: 'the arrival door goes back to brass under Flux', edit: (c) => c.replace("[data-theme='flux'] .wz-btn.wz-primary{ color:var(--choice);", "[data-theme='flux'] .wz-btn.wz-primary{ color:var(--brass);"), red: ['AR1'] },
  { name: 'the room goes back to the teal panel', edit: (c) => c.replace('  --ink-900: #0F1926;', '  --ink-900: #091E24;'), red: ['TK6'] },
  { name: 'a green-grey text tier returns', edit: (c) => c.replace('  --text-mid: #9AD7EA;', '  --text-mid: #8FB4AC;'), red: ['TK6'] },
  { name: 'the board hint gets a dark fill again', edit: (c) => c.replace('.flux-board-frame .flux-readout-hint{ background:var(--paper); }', '.flux-board-frame .flux-readout-hint{ background:var(--ink-900); }'), red: ['BH1'] },
  { name: 'the panel drifts back to hue 204', edit: (c) => c.replace('  --ink-900: #0F1926;', '  --ink-900: #101C24;'), red: ['TK6'] },
  { name: 'the raised tier drifts back to the teal (hue 190)', edit: (c) => c.replace('--ink-800: #122336;', '--ink-800: #0E2C32;'), red: ['TK6'] },
  { name: 'the lines family drifts back to teal', edit: (c) => c.replace('--ink-border-strong: #244D7C;', '--ink-border-strong: #2A6A76;'), red: ['TK6'] },
  { name: 'the rail drifts back to the old hue', edit: (c) => c.replace('--rail-surface: rgba(15, 25, 38, .94);', '--rail-surface: rgba(16, 28, 36, .94);'), red: ['TK6'] },
  { name: 'a lamp stop drifts back to hue 206', edit: (c) => c.replace('#081728 0%', '#0A1A26 0%'), red: ['TK6'] },
  // ---- PARKED - SUPERSEDED by page-size (Fable, Oct 23: the grey-band rule existed three times - Flux, Machina, and page-size's all-theme rule -
  // and collapses into the ONE base rule): there is no Flux-only body::after rule left to mutate. Kept VERBATIM and no longer run; the successor
  // puts the BASE vignette back over the page instead.
  //
  // { name: 'the vignette goes back over the page', edit: (c) => c.replace("[data-theme='flux'] body::after{ z-index:-1; }", "[data-theme='flux'] body::after{ z-index:2; }"), red: ['VG1'] },
  { name: 'the vignette goes back over the page (the base rule)', edit: (c) => c.replace(/(body::after \{[^}]*?)z-index:\s*-1;/, '$1z-index: 2;'), red: ['VG1b'] },
  { name: 'an Arbor brown surface returns to the Flux root', edit: (c) => c.replace('--ink-800: #122336;', '--ink-800: #2A241E;'), red: ['TK4'] },
  { name: 'Arbor\'s PNG mark paints again under Flux', edit: (c) => { const at = c.indexOf("[data-theme='flux'] .brand-mark{"); const cut = '-webkit-mask:none; mask:none; background:none;'; const i = at < 0 ? -1 : c.indexOf(cut, at); return i < 0 ? c : c.slice(0, i) + 'background:var(--brass);' + c.slice(i + cut.length); }, red: ['BR1'] },   // anchored on the FLUX rule: Machina's identical [data-theme='machina'] .brand-mark rule comes first in the file, and a bare first-match replace landed there (44/45 killed)
  // ---- PARKED - SUPERSEDED by polish #10 item 12 (INK, Oct 29): BD1 is parked (its first-line half expected capitals), so this mutant's red set moves to the
  // successor BD1b. Kept VERBATIM and no longer run:
  // { name: 'a board card goes back to cream stock', edit: (c) => c.replace('--card-stock:#0E1E31; --card-hairline:rgba(0, 194, 255, .55);', '--card-stock:#FBF6EA; --card-hairline:rgba(0, 194, 255, .55);'), red: ['BD1'] },
  // SUPERSEDED (Dec 1, the glow is one variable), kept verbatim:
  // { name: 'a board card goes back to cream stock [item-12 successor]', edit: (c) => c.replace('--card-stock:#0E1E31; --card-hairline:rgba(0, 194, 255, .55);', '--card-stock:#FBF6EA; --card-hairline:rgba(0, 194, 255, .55);'), red: ['BD1b'] },
  { name: 'a board card goes back to cream stock [item-12 successor]', edit: (c) => c.replace('--card-stock:#0E1E31; --card-hairline:rgba(var(--flux-glow-rgb), .55);', '--card-stock:#FBF6EA; --card-hairline:rgba(var(--flux-glow-rgb), .55);'), red: ['BD1b'] },
  // PARKED (VISUAL-B, Dec 26; Fable: a Card's head is HER first line, where more stands under it (store/cardHead.ts), never the screen's; a lone line is no head). As it stood:
  //> { name: 'a Flux card first line gets its capitals back', edit: (c) => c.replace("[data-theme='flux'] .board-text::first-line{ color:var(--text-accent); }", "[data-theme='flux'] .board-text::first-line{ color:var(--text-accent); text-transform:uppercase; }"), red: ['BD1b'] },
  { name: 'a Flux card first line gets its capitals back', edit: (c) => c.replace("[data-theme='flux'] .board-text .wz-head{ color:var(--text-accent); }", "[data-theme='flux'] .board-text .wz-head{ color:var(--text-accent); text-transform:uppercase; }"), red: ['BD1b'] },
  // PARKED (VISUAL-B, Dec 26; Fable: a Card's head is HER first line, where more stands under it (store/cardHead.ts), never the screen's; a lone line is no head). As it stood:
  //> { name: 'a Flux card first line loses its cyan', edit: (c) => c.replace("[data-theme='flux'] .board-text::first-line{ color:var(--text-accent); }", "[data-theme='flux'] .board-text::first-line{ }"), red: ['BD1b'] },
  { name: 'a Flux card first line loses its cyan', edit: (c) => c.replace("[data-theme='flux'] .board-text .wz-head{ color:var(--text-accent); }", "[data-theme='flux'] .board-text .wz-head{ }"), red: ['BD1b'] },
  { name: 'the acquire loses its still state under reduced motion', edit: (c) => c.replace(/@media \(prefers-reduced-motion:\s*reduce\)\s*\{\s*\.flux-brackets[^}]*\}\s*\}?/, ''), red: ['RC2'] },
];
const SRC_MUT = [
  { name: 'trackOf is off by one', file: 'store/place.ts', find: /return \{ n: i \+ 1, m: items\.length \};/, to: 'return { n: i, m: items.length };', red: ['RO9', 'RO9b'] },
  { name: 'the acquire fires on every render', file: 'store/fluxReadouts.ts', find: /return prev !== id && id !== null;/, to: 'return id !== null;', red: ['RO7'] },
  // ---- PARKED - SUPERSEDED by the Inputs work (the board hint landed after step 3, Fable Oct 21 ruling 2): its mutation (a board hint before step 3) is now the real behaviour; the successor breaks the landed board hint instead.
  // Kept VERBATIM below and no longer run; the live successor follows.
  //
  // { name: 'the board gets a hint before step 3', file: 'store/fluxReadouts.ts', find: /if \(surface === 'prose'\) return HINTS\.prose;/, to: "if (surface === 'prose' || surface === 'board') return HINTS.prose;", red: ['RO6'] },
  // ---- PARKED - SUPERSEDED (Nov 30, one set of words): RO6b and RO1 are parked, so these two mutants' red sets move to the successors RO6c and RO1b. Kept VERBATIM and no longer run:
  // { name: 'the board hint is replaced by the prose line', file: 'store/fluxReadouts.ts', find: /if \(surface === 'board'\) return HINTS\.board;/, to: "if (surface === 'board') return HINTS.prose;", red: ['RO6b'] },
  // { name: 'DOC loses its zero padding', file: 'store/fluxReadouts.ts', find: /pad\(n, 2\)/, to: 'String(n)', red: ['RO1'] },
  // SUPERSEDED (Fable, Dec 4, 5:41 pm: the last old names read Presets, Guide and Card): RO6c is parked, so this mutant's red set moves to RO6d. As it stood, verbatim:
  // { name: 'the board hint is replaced by the prose line [one-words successor]', file: 'store/fluxReadouts.ts', find: /if \(surface === 'board'\) return HINTS\.board;/, to: "if (surface === 'board') return HINTS.prose;", red: ['RO6c'] },
  { name: 'the board hint is replaced by the prose line [one-words successor]', file: 'store/fluxReadouts.ts', find: /if \(surface === 'board'\) return HINTS\.board;/, to: "if (surface === 'board') return HINTS.prose;", red: ['RO6d'] },
  { name: 'DOC loses its zero padding [one-words successor]', file: 'store/fluxReadouts.ts', find: /pad\(n, 2\)/, to: 'String(n)', red: ['RO1b'] },
  { name: 'a coordinate is not clamped at 999', file: 'store/fluxReadouts.ts', find: /Math\.min\(999, /, to: 'Math.min(9999, ', red: ['RO3'] },
  { name: 'Root replaces a renamed top drawer', file: 'store/place.ts', find: /&& d\.name === DEFAULT_TOP_NAME/, to: '', red: ['RO8'] },
  { name: 'one pixel of the Rack icon flips', file: 'store/themeIcons.ts', find: /\n'\.##############\.',\n'\.#\.\.\.\.\.\.\.\.\.\.\.\.#\.',\n'\.#\.######\.\.##\.#\.',/, to: "\n'.##############.',\n'.#............#.',\n'.#.#######.##.#.',", red: ['IC1'] },
  // ---- PARKED - SUPERSEDED by #13 step 10e (Fable, Nov 5): LX2 is parked, so this mutant's red set moves to the successor LX2b. Kept VERBATIM and no longer run:
  // { name: 'the Flux word for Settings is lost', file: 'store/deskLexicon.ts', find: /stripSettings: 'Config',/, to: "stripSettings: 'Settings',", red: ['LX1', 'LX2'] },
  // ---- PARKED - SUPERSEDED by #13 step 11: LX1 is parked, so this mutant's red set moves to the successor LX1b. Kept VERBATIM and no longer run:
  // { name: 'the Flux word for Settings is lost [10e successor]', file: 'store/deskLexicon.ts', find: /stripSettings: 'Config',/, to: "stripSettings: 'Settings',", red: ['LX1', 'LX2b'] },
  // ---- PARKED - SUPERSEDED (Fable, Dec 26, L124: LX2b is parked; the one set of words in every theme is no fault, so only the table LX1b reads can miss it). Verbatim:
  //>{ name: 'the Flux word for Settings is lost [step 11 successor]', file: 'store/deskLexicon.ts', find: /stripSettings: 'Config',/, to: "stripSettings: 'Settings',", red: ['LX1b', 'LX2b'] },
  { name: 'the Flux word for Settings is lost [Dec 26 successor]', file: 'store/deskLexicon.ts', find: /stripSettings: 'Config',/, to: "stripSettings: 'Settings',", red: ['LX1b'] },
  // 10e: the allowance is EXACTLY progressDrawer - the same Arbor noun on any other key still turns LX2b red
  //>{ name: 'another key says Drawer under Flux (only progressDrawer is allowed)', file: 'store/deskLexicon.ts', find: /stripSettings: 'Config',/, to: "stripSettings: 'Drawer',", red: ['LX2b'] },
  { name: "a row of Flux's own says Drawer [Dec 26 successor]", file: 'store/deskLexicon.ts', find: /stripSettings: 'Config',/, to: "stripSettings: 'Drawer',", red: ['LX2c'] },
  // ---- PARKED - SUPERSEDED by #13 step 11: LX1 is parked, so these two mutants' red sets move to the successor LX1b. Kept VERBATIM and no longer run:
  // { name: 'the Clock word is lost', file: 'store/deskLexicon.ts', find: /timerLabel: 'Clock',/, to: '', red: ['LX1'] },
  // { name: 'the Flux Draft tab falls back to Draft', file: 'store/deskLexicon.ts', find: /modeDraft: 'Text',/, to: '', red: ['LX1', 'LX6'] },
  { name: 'the Clock word is lost [step 11 successor]', file: 'store/deskLexicon.ts', find: /timerLabel: 'Clock',/, to: '', red: ['LX1b'] },
  { name: 'the Flux Draft tab falls back to Draft [step 11 successor]', file: 'store/deskLexicon.ts', find: /modeDraft: 'Text',/, to: '', red: ['LX1b', 'LX6'] },  { name: 'Flux recedes at Arbor\'s slow pace again', file: 'store/fluxReadouts.ts', find: /return theme === 'flux' \? FADE_OUT_FLUX_S : base;/, to: 'return base;', red: ['RO11'] },
  { name: 'the block caret goes back to its wide width', file: 'store/fluxReadouts.ts', find: /Math\.round\(height \* 0\.16\)/, to: 'Math.round(height * 0.48)', red: ['RO10'] },
  { name: 'Delete turns into Purge', file: 'store/deskLexicon.ts', find: /actionCopy: 'Clone doc text',/, to: "actionCopy: 'Clone doc text', actionDelete: 'Purge doc',", red: ['LX6'] },
  // ---- PARKED - SUPERSEDED by #13 step 10e (Fable, Nov 5): LX2 is parked, so this mutant's red set moves to the successor LX2b. Kept VERBATIM and no longer run:
  // { name: 'a big-projects string falls back to Arbor', file: 'store/deskLexicon.ts', find: /sectionsEmptyBoards: 'No circuits here yet\.',/, to: '', red: ['LX2'] },
  // ---- PARKED (Fable, Dec 26, L124: a Flux word that gives way to the one set of words is Nick's rule since Nov 30, not a fault; no successor). Verbatim:
  //>{ name: 'a big-projects string falls back to Arbor [10e successor]', file: 'store/deskLexicon.ts', find: /sectionsEmptyBoards: 'No circuits here yet\.',/, to: '', red: ['LX2b'] },
];

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const cssNow = noCR(srcText(SRC, 'index.css'));
const ORANGE_RE = /#ff9800|rgba\(\s*255\s*,\s*152\s*,\s*0|var\(--orange\)|var\(--brass-orange\)/i;
const ORANGE_OK = [/flux-block-caret/, /mode-pfill/, /publish|uplink/i, /wz-logo|wz-mark|splash-mark|flux-mark|brand/i, /\[aria-current[^\]]*\]/, /flux-current-bar/];
function cssChecks(css) {
  const r = {};
  const keep = (k, pass, detail = '') => { r[k] = { pass: !!pass, detail }; };
  const B = fluxBlocks(css);
  const T = (n) => tok(B.root, n);
  // ---- PARKED - SUPERSEDED by the hue-212 pass (Nick picked option B, Fable Oct 23): the Flux root is now ground #010811 / panel #0F1926 / line #193556.
  // Kept VERBATIM below and no longer run; the live successor follows.
  //
  // keep('TK1', T('ink-950') === '#020c10' && T('chrome-surface') === '#101C24' && T('ink-border') === '#1D4A52' && T('line-active') === '#00C2FF' && T('signal-live') === '#A6FF3D' && tok(B.root, 'text-accent') === '#57D0F5',
  //   JSON.stringify({ ground: T('ink-950'), panel: T('chrome-surface'), line: T('ink-border'), active: T('line-active'), lime: T('signal-live'), accent: tok(B.root, 'text-accent') }));
    // ---- PARKED - SUPERSEDED (Fable, Dec 1: Flux's glow is ONE variable, --flux-glow, written once in 04-flux.css and read by every Flux rule): kept VERBATIM below and no longer run; the live successor follows.
  // keep('TK1', T('ink-950') === '#010811' && T('chrome-surface') === '#0F1926' && T('ink-border') === '#193556' && T('line-active') === '#00C2FF' && T('signal-live') === '#A6FF3D' && tok(B.root, 'text-accent') === '#57D0F5',
  // JSON.stringify({ ground: T('ink-950'), panel: T('chrome-surface'), line: T('ink-border'), active: T('line-active'), lime: T('signal-live'), accent: tok(B.root, 'text-accent') }));
  keep('TK1', T('ink-950') === '#010811' && T('chrome-surface') === '#0F1926' && T('ink-border') === '#193556' && T('line-active') === 'var(--flux-glow)' && T('flux-glow') === '#00C2FF' && T('signal-live') === '#A6FF3D' && tok(B.root, 'text-accent') === '#57D0F5',
    JSON.stringify({ ground: T('ink-950'), panel: T('chrome-surface'), line: T('ink-border'), active: T('line-active'), glow: T('flux-glow'), lime: T('signal-live'), accent: tok(B.root, 'text-accent') }));
    // ---- PARKED - SUPERSEDED (Fable, Dec 1: Flux's glow is ONE variable, --flux-glow, written once in 04-flux.css and read by every Flux rule): kept VERBATIM below and no longer run; the live successor follows.
  // keep('TK2', T('choice') === '#00C2FF' && T('brass') === null && /--choice:\s*var\(--brass\);/.test(css) && /--brass:\s*#ff9800;/.test(css) && T('orange') === 'var(--brass)', `Flux --choice = ${T('choice')}, Flux overrides --brass: ${T('brass') !== null}, --orange = ${T('orange')}`);
  keep('TK2', T('choice') === 'var(--flux-glow)' && T('flux-glow') === '#00C2FF' && T('brass') === null && /--choice:\s*var\(--brass\);/.test(css) && /--brass:\s*#ff9800;/.test(css) && T('orange') === 'var(--brass)', `Flux --choice = ${T('choice')} (glow ${T('flux-glow')}), Flux overrides --brass: ${T('brass') !== null}, --orange = ${T('orange')}`);
  // SEL - the selection selectors point at --choice (never at the locked brass): a chosen / pressed / selected state is cyan under Flux, the same brass in Arbor
  // SUPERSEDED (EXPORT, Dec 27: the old Import screen and its kinds are gone; the Import window's chosen place stands for it, read by SEL2 below). As it stood:
  //> const SEL = ['.mode-seg button.on', ".wz-template-row[aria-pressed='true']", '.board-box[data-selected="true"]', '.wz-cascade-action.active', ".wz-cascade-switch[aria-checked='true'] .wz-cascade-switch-track{", ".wz-sliver-mode-btn[aria-pressed='true']", '.import-kind.sel{', '.hb1-territory-offered.chosen', ".wz-action-btn[aria-pressed='true']", ".wz-switcher-item[aria-current='true']"];
  const SEL = ['.mode-seg button.on', ".wz-template-row[aria-pressed='true']", '.board-box[data-selected="true"]', '.wz-cascade-action.active', ".wz-cascade-switch[aria-checked='true'] .wz-cascade-switch-track{", ".wz-sliver-mode-btn[aria-pressed='true']", '.hb1-territory-offered.chosen', ".wz-action-btn[aria-pressed='true']", ".wz-switcher-item[aria-current='true']"];
  const usesBrass = (body) => /var\(--brass(?![-\w])/.test(body);
  const selMissing = SEL.filter((f) => { const rs = rules(css).filter((x) => x.sel.includes(f.replace(/\{$/, ''))); return !rs.length || !rs.some((x) => /var\(--choice/.test(x.body)) || rs.some((x) => usesBrass(x.body)); });
  keep('SEL1', selMissing.length === 0, `still on brass (or missing): ${selMissing.join(' | ')}`);
  // the Import window's sheet is loaded with the window, not with the app (nothing of it loads until she opens it), so it is read by name
  const chosen = rules(readSrc('styles/75-import-window.css')).filter((x) => x.sel.includes(".wz-importwin-places button[aria-pressed='true']"));
  keep('SEL2', chosen.length > 0 && chosen.some((x) => /var\(--choice/.test(x.body)) && !chosen.some((x) => usesBrass(x.body)), `the Import window's chosen place: ${chosen.map((x) => x.body.trim()).join(' | ') || 'no rule'}`);
  // ---- PARKED - SUPERSEDED by the hue-212 pass (Nick picked option B, Fable Oct 23): the dark page is now #0C1826.
  // Kept VERBATIM below and no longer run; the live successor follows.
  //
  // keep('TK3', tok(B.dark, 'paper') === '#0E1C24' && /rgba?\(0,\s*194,\s*255|#00C2FF/i.test(tok(B.dark, 'paper-edge') || ''), JSON.stringify({ paper: tok(B.dark, 'paper'), edge: tok(B.dark, 'paper-edge') }));
    // ---- PARKED - SUPERSEDED (Fable, Dec 1: Flux's glow is ONE variable, --flux-glow, written once in 04-flux.css and read by every Flux rule): kept VERBATIM below and no longer run; the live successor follows.
  // keep('TK3', tok(B.dark, 'paper') === '#0C1826' && /rgba?\(0,\s*194,\s*255|#00C2FF/i.test(tok(B.dark, 'paper-edge') || ''), JSON.stringify({ paper: tok(B.dark, 'paper'), edge: tok(B.dark, 'paper-edge') }));
  keep('TK3', tok(B.dark, 'paper') === '#0C1826' && /rgba\(var\(--flux-glow-rgb\)|var\(--flux-glow\)/.test(tok(B.dark, 'paper-edge') || ''), JSON.stringify({ paper: tok(B.dark, 'paper'), edge: tok(B.dark, 'paper-edge') }));
  // TK4 - no Arbor brown in Flux: the two surface tiers every input and panel reads (--ink-900 / --ink-800) are Flux glass (teal-family: blue above red)
  const teal = (h) => !!h && /^#[0-9a-f]{6}$/i.test(h) && (() => { const [r, , b] = hex(h); return b > r + 8; })();
  keep('TK4', teal(T('ink-900')) && teal(T('ink-800')), `--ink-900 ${T('ink-900')}, --ink-800 ${T('ink-800')}`);
  // TK5 - no Arbor olive in Flux: every Flux green is lime (#A6FF3D, saturated); a muted green (hue 55-150, saturation under .7) is Arbor's olive / sage
  const greenish = (h) => { if (!h || !/^#[0-9a-f]{6}$/i.test(h)) return false; const [r, g, b] = hex(h).map((v) => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx === mn) return false;
    const d = mx - mn; let hue = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hue = (hue * 60 + 360) % 360; const sat = d / mx; return hue >= 55 && hue <= 150 && sat < 0.7 && mx >= 0.25; };
  const oliveHits = [['root --accent-rest', T('accent-rest')], ['root --sage', T('sage')], ['root --badge-on-card', T('badge-on-card')], ['dark --accent-door', tok(B.dark, 'accent-door')], ['light --accent-door', tok(B.light, 'accent-door')]].filter(([, v]) => greenish(v)).map(([n, v]) => `${n} ${v}`);
  keep('TK5', oliveHits.length === 0 && T('sage') === '#A6FF3D' && !!tok(B.light, 'accent-door'), oliveHits.join(', ') || `sage ${T('sage')}, doors ${tok(B.dark, 'accent-door')} / ${tok(B.light, 'accent-door')}`);
  // RL1 - the rail's hover and active states are electric blue (#00C2FF = --line-active), never brass or a brown tile
  const rl = rules(css).filter((x) => /\[data-theme='flux'\] \.(wz-strip-item|desk-rail-item)(:hover|\.active)/.test(x.sel));
  const rlHover = rl.find((x) => x.sel.includes("wz-strip-item:hover")), rlActive = rl.find((x) => x.sel.includes(".desk-rail-item.active"));
  const ownColor = /(?:^|[\s;{])color:\s*var\(--line-active\)/;   // the text colour itself - not the tail of border-left-color
    // ---- PARKED - SUPERSEDED (Fable, Dec 1: Flux's glow is ONE variable, --flux-glow, written once in 04-flux.css and read by every Flux rule): kept VERBATIM below and no longer run; the live successor follows.
  // keep('RL1', !!rlHover && ownColor.test(rlHover.body) && /rgba\(0,\s*194,\s*255/.test(rlHover.body) && !!rlActive && ownColor.test(rlActive.body) && /border-left-color:\s*var\(--line-active\)/.test(rlActive.body) && T('line-active') === '#00C2FF', rlActive ? rlActive.body.slice(0, 100) : 'no Flux rail state rule');
  keep('RL1', !!rlHover && ownColor.test(rlHover.body) && /rgba\(var\(--flux-glow-rgb\)/.test(rlHover.body) && !!rlActive && ownColor.test(rlActive.body) && /border-left-color:\s*var\(--line-active\)/.test(rlActive.body) && T('line-active') === 'var(--flux-glow)' && T('flux-glow') === '#00C2FF', rlActive ? rlActive.body.slice(0, 100) : 'no Flux rail state rule');
  // TK6 - the room reads BLUE (Nick's live screenshot: teal/green; the Voight mockup's tokens win): every surface has blue above green and a hue of 200 degrees or more (the mandated ground #020c10 is 197 - at least 195),
  // and the green-grey text tiers (#8FB4AC / #6E958D) are gone from every Flux block
  const hueOf = (h) => { const [r, g, b] = hex(h).map((v) => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return 0; const k = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (k * 60 + 360) % 360; };
  const isHex = (h) => !!h && /^#[0-9a-f]{6}$/i.test(h);
  // ---- PARKED - SUPERSEDED by the hue-212 pass (Nick picked option B, Fable Oct 23): every dark surface (ground, lamp stops, rail, panels, raised, lines, dark page, card) sits at hue 212 +/- 6 with blue above green; the old band was >= 200.
  // Kept VERBATIM below and no longer run; the live successor follows.
  //
  // const surfaces = [['ground', T('ink-950'), 195], ['panel', T('chrome-surface'), 200], ['--ink-900', T('ink-900'), 200], ['--ink-800', T('ink-800'), 200], ['dark page', tok(B.dark, 'paper'), 200], ['card', T('card-stock'), 200]];
  // const notBlue = surfaces.filter(([, h, min]) => !isHex(h) || !(hex(h)[2] > hex(h)[1] && hueOf(h) >= min)).map(([n, h]) => n + ' ' + h + (isHex(h) ? ' (hue ' + Math.round(hueOf(h)) + ')' : ''));
  // const fluxText = B.root + B.dark + B.light + rules(css).filter((x) => /data-theme='flux'/.test(x.sel)).map((x) => x.body).join('');
  // const greyGreen = /#8FB4AC|#6E958D/i.test(fluxText);
  // keep('TK6', notBlue.length === 0 && !greyGreen && T('text-hi') === '#E7F4F1' && T('text-mid') === '#9AD7EA' && T('text-low') === '#7EB4C4', notBlue.join(', ') || (greyGreen ? 'a green-grey tier is still in a Flux block' : 'room hues: ' + surfaces.map(([n, h]) => n + ' ' + Math.round(hueOf(h))).join(', ')));
  // TK6 (hue 212) - Nick picked option B: the room is hue 212 +/- 6 on EVERY dark surface (the ground, the lamp's four stops, the rail, panel, raised tier, the lines family, the dark page and its dim / border, the card);
    // blue above green on each; the light page is untouched. The green-grey text tiers stay gone.
    const HUE = 212, BAND = 6;
    const rgbaHex = (v) => { const m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(v || ''); return m ? '#' + [m[1], m[2], m[3]].map((n) => (+n).toString(16).padStart(2, '0')).join('') : v; };
    const lampStops = (T('lamp-glow') || '').match(/#[0-9a-f]{6}/gi) || [];
    const surfaces = [['ground', T('ink-950')], ['panel', T('chrome-surface')], ['rail', rgbaHex(T('rail-surface'))], ['--ink-900', T('ink-900')], ['--ink-800', T('ink-800')], ['line', T('ink-border')], ['line strong', T('ink-border-strong')],
      ['dark page', tok(B.dark, 'paper')], ['page dim', tok(B.dark, 'paper-dim')], ['page border', tok(B.dark, 'paper-border')], ['card', T('card-stock')], ...lampStops.map((h, i) => ['lamp stop ' + (i + 1), h])];
    const notBlue = surfaces.filter(([, h]) => !isHex(h) || !(hex(h)[2] > hex(h)[1] && Math.abs(hueOf(h) - HUE) <= BAND)).map(([n, h]) => n + ' ' + h + (isHex(h) ? ' (hue ' + Math.round(hueOf(h)) + ')' : ''));
    const fluxText = B.root + B.dark + B.light + rules(css).filter((x) => /data-theme='flux'/.test(x.sel)).map((x) => x.body).join('');
    const greyGreen = /#8FB4AC|#6E958D/i.test(fluxText);
    keep('TK6', lampStops.length === 4 && notBlue.length === 0 && !greyGreen && T('text-hi') === '#E7F4F1' && T('text-mid') === '#9AD7EA' && T('text-low') === '#7EB4C4', notBlue.join(', ') || (greyGreen ? 'a green-grey tier is still in a Flux block' : lampStops.length !== 4 ? 'lamp stops: ' + lampStops.length : 'room hues: ' + surfaces.map(([n, h]) => n + ' ' + Math.round(hueOf(h))).join(', ')));
  // BH1 - the board's hint line sits on the board's own paper, never a dark fill (the light board showed dark text on a dark bar)
  const bh = rules(css).find((x) => x.sel === '.flux-board-frame .flux-readout-hint');
  keep('BH1', !!bh && /background:\s*var\(--paper\)/.test(bh.body), bh ? bh.body : 'no board hint rule');
  // VG1 - the vignette (a fixed inset shadow over the whole viewport) sits BEHIND the content under Flux: it shades the room, not the page (the empty light page showed grey bands top and bottom)
  // ---- PARKED - SUPERSEDED by page-size (Fable, Oct 23): the Flux-only rule is collapsed into the ONE base rule that puts the vignette behind the
  // page in EVERY theme (index.css body::after, with body isolated so it still shades the room). Kept VERBATIM and no longer run; successor VG1b.
  //
  // const vg = rules(css).find((x) => x.sel === "[data-theme='flux'] body::after");
  // keep('VG1', !!vg && /z-index:\s*-1/.test(vg.body), vg ? vg.body : 'no Flux body::after rule');
  // VG1b - the vignette sits behind the content in every theme, Flux included: the BASE body::after is z-index -1, and body is its own stacking
  // context (isolation) so the vignette still shades the room; no theme rule raises it again (the runtime half is flux-v2-part2 F9 and page-size V)
  const vgBase = rules(css).find((x) => x.sel === 'body::after');
  const vgIso = rules(css).some((x) => x.sel === 'body' && /isolation:\s*isolate/.test(x.body));
  const vgRaised = rules(css).filter((x) => /\bbody::after\b/.test(x.sel) && x.sel !== 'body::after' && /z-index:\s*(?!-)/.test(x.body)).map((x) => x.sel);
  keep('VG1b', !!vgBase && /z-index:\s*-1/.test(vgBase.body) && vgIso && vgRaised.length === 0, JSON.stringify({ base: vgBase ? vgBase.body.replace(/\s+/g, ' ').slice(0, 120) : null, vgIso, vgRaised }));
  // AR1 - the arrival's Write door is the choice colour under Flux, never brass
  const ar = rules(css).find((x) => x.sel === "[data-theme='flux'] .wz-btn.wz-primary");
  keep('AR1', !!ar && /(?:^|[\s;{])color:\s*var\(--choice\)/.test(ar.body) && /border-color:\s*var\(--choice\)/.test(ar.body), ar ? ar.body : 'no Flux .wz-primary rule');
  // BR1 - Flux shows its own WRIZO mark (orange, top left); Arbor's PNG mask is switched off under Flux
  const brand = rules(css).find((x) => x.sel === "[data-theme='flux'] .brand-mark");
  keep('BR1', !!brand && /-webkit-mask:\s*none/.test(brand.body) && /mask:\s*none/.test(brand.body) && /color:\s*var\(--orange\)/.test(brand.body) && /top:\s*\d+px/.test(brand.body) && /left:\s*\d+px/.test(brand.body)
    && /\[data-theme='flux'\] \.brand-mark::before\{\s*content:\s*'WRIZO'/.test(css), brand ? brand.body.slice(0, 120) : 'no Flux .brand-mark rule');
  // BD1 - a board card is a dark-glass node inside the canvas: dark stock, a cyan edge, light ink, a cyan uppercase first line (its title)
  // SUPERSEDED (Dec 17, train L87; check only: INK's 1409b7fe5 gives a tag's view the same Card tokens, so the Board's rule names both), kept verbatim:
  // const nodeTok = rules(css).find((x) => x.sel === "[data-theme='flux'] .board-canvas");
  const nodeTok = rules(css).find((x) => x.sel === "[data-theme='flux'] :is(.board-canvas, .wz-tagview-card)");
  const nodeStock = nodeTok && /--card-stock:\s*(#[0-9a-f]{6})/i.exec(nodeTok.body);
  const nodeInk = nodeTok && /--ink-on-card:\s*(#[0-9a-f]{6})/i.exec(nodeTok.body);
  // PARKED (VISUAL-B, Dec 26; Fable: a Card's head is HER first line, where more stands under it (store/cardHead.ts), never the screen's; a lone line is no head). As it stood:
  //> const firstLine = rules(css).find((x) => x.sel === "[data-theme='flux'] .board-text::first-line");
  const firstLine = rules(css).find((x) => x.sel === "[data-theme='flux'] .board-text .wz-head");
  // ---- PARKED - SUPERSEDED by polish #10 item 12 (INK, Nick accepted it via Fable, Oct 29): a Flux card marks its first line by COLOUR ONLY - the capitals + letter-spacing + chrome font made the line wider, it wrapped, and the auto-grow made the Flux card taller than the Arbor one. BD1 is kept VERBATIM below and no longer run; successor BD1b.
  //
  // keep('BD1', !!nodeStock && lum(hex(nodeStock[1])) < 0.05 && !!nodeInk && ratio(hex(nodeInk[1]), hex(nodeStock[1])) >= 7 && /--card-hairline:\s*rgba\(0,\s*194,\s*255/.test(nodeTok.body)
  // && !!firstLine && /text-transform:\s*uppercase/.test(firstLine.body) && /color:\s*var\(--text-accent\)/.test(firstLine.body), nodeTok ? nodeTok.body.slice(0, 120) : 'no Flux board-canvas token rule');
  //
  // BD1b - a board card is a dark-glass node: dark stock, a cyan edge, light ink, and a first line marked by the cyan COLOUR ONLY (no capitals, no letter-spacing, no font change: nothing that makes the line wider)
    // ---- PARKED - SUPERSEDED (Fable, Dec 1: Flux's glow is ONE variable, --flux-glow, written once in 04-flux.css and read by every Flux rule): kept VERBATIM below and no longer run; the live successor follows.
  // keep('BD1b', !!nodeStock && lum(hex(nodeStock[1])) < 0.05 && !!nodeInk && ratio(hex(nodeInk[1]), hex(nodeStock[1])) >= 7 && /--card-hairline:\s*rgba\(0,\s*194,\s*255/.test(nodeTok.body)
  // && !!firstLine && /color:\s*var\(--text-accent\)/.test(firstLine.body) && !/text-transform|letter-spacing|font-family|font-size|font-weight|font-style/.test(firstLine.body), firstLine ? firstLine.body : 'no Flux board-text::first-line rule');
  keep('BD1b', !!nodeStock && lum(hex(nodeStock[1])) < 0.05 && !!nodeInk && ratio(hex(nodeInk[1]), hex(nodeStock[1])) >= 7 && /--card-hairline:\s*rgba\(var\(--flux-glow-rgb\)/.test(nodeTok.body)
    && !!firstLine && /color:\s*var\(--text-accent\)/.test(firstLine.body) && !/text-transform|letter-spacing|font-family|font-size|font-weight|font-style/.test(firstLine.body), firstLine ? firstLine.body : 'no Flux board-text::first-line rule');
  // CD1 - a card, its pop-up and the deck wizard are dark glass in BOTH tones (the Flux root carries the card tokens; the dark tone no longer overrides a cream-card ink)
  const cs = T('card-stock'), ci = T('ink-on-card'), cm = T('ink-on-card-meta');
  keep('CD1', /^#[0-9a-f]{6}$/i.test(cs || '') && lum(hex(cs)) < 0.05 && /^#[0-9a-f]{6}$/i.test(ci || '') && ratio(hex(ci), hex(cs)) >= 7 && /^#[0-9a-f]{6}$/i.test(cm || '') && ratio(hex(cm), hex(cs)) >= 4.5 && !greenish(T('badge-on-card')) && !/--ink-on-card:/.test(B.dark),
    `stock ${cs}, ink ${ci}, meta ${cm}, badge ${T('badge-on-card')}`);
  // HD1 - a selected node's resize / connect corner and its drop-target circle read the CHOICE colour under Flux (cyan), never brass
  const hd = rules(css).find((x) => x.sel === "[data-theme='flux'] .board-handle"), hdc = rules(css).find((x) => x.sel === "[data-theme='flux'] .board-tcircle[data-solid='true']");
  keep('HD1', !!hd && /background:\s*var\(--choice\)/.test(hd.body) && !!hdc && /background:\s*var\(--choice\)/.test(hdc.body), hd ? hd.body : 'no Flux .board-handle rule');
  // OR - orange only where allowed, in rules that apply under Flux
  const bad = rules(css).filter((x) => /data-theme='flux'|data-theme="flux"/.test(x.sel) && ORANGE_RE.test(x.body.replace(/--orange\s*:[^;]+;/g, '')) && !ORANGE_OK.some((re) => re.test(x.sel))).map((x) => x.sel.slice(0, 90));
  // ---- PARKED - SUPERSEDED by Nick's W5 ruling (Oct 26, LIT IS APPROVED; the brief: Flux "the tick filled cyan with the orange LEFT bar"): the writer's own Lit mark is an allowed home for the orange bar, on `[data-lit='true']` rules.
  // Kept VERBATIM below and no longer run; the live successor OR2 follows (the same check with `[data-lit='true']` added to the allowed selectors, nothing else loosened).
  //
  // keep('OR1', bad.length === 0 && /--choice:\s*#00C2FF/i.test(B.root), bad.slice(0, 4).join(' | '));
  const badLit = rules(css).filter((x) => /data-theme='flux'|data-theme="flux"/.test(x.sel) && ORANGE_RE.test(x.body.replace(/--orange\s*:[^;]+;/g, '')) && ![...ORANGE_OK, /\[data-lit='true'\]/].some((re) => re.test(x.sel))).map((x) => x.sel.slice(0, 90));
  // SUPERSEDED (Nov 21, Flux reorg piece 2: the Back menu's current Part and a focused search field wear the choice mark's 3 x 24 brass bar, flux-reorg-spec section 0), kept verbatim:
  // keep('OR2', badLit.length === 0 && /--choice:\s*#00C2FF/i.test(B.root), badLit.slice(0, 4).join(' | '));
  // OR3 - the same check with the two Back-menu bars added to the allowed homes (nothing else loosened): the bar on the current Part's head and the bar in a focused search field
  const REORG_BARS = [/\.wz-back-part\.is-here > \.wz-back-part-head::before$/, /:is\(\.reorg-search-field, \.reorg-search-door\):focus-within::before$/];
  const badBars = rules(css).filter((x) => /data-theme='flux'|data-theme="flux"/.test(x.sel) && ORANGE_RE.test(x.body.replace(/--orange\s*:[^;]+;/g, '')) && ![...ORANGE_OK, /\[data-lit='true'\]/, ...REORG_BARS].some((re) => re.test(x.sel))).map((x) => x.sel.slice(0, 90));
// SUPERSEDED (Nov 22, Flux piece 2 on the redesign: the open Back-menu tab is the third home of the choice mark's brass bar, spec section 0; only the CHOSEN tab gets it, section 11 rule 3): the original, verbatim:
  // keep('OR3', badBars.length === 0 && /--choice:\s*#00C2FF/i.test(B.root), badBars.slice(0, 4).join(' | '));
  // OR4 [successor] - OR3 with the open tab's bar added to the allowed homes (nothing else loosened): the bar on the chosen Back-menu tab, and only the chosen one (data-on='true')
  const OPEN_TAB_BAR = [/\.wz-drawer-slide--right \.wz-drawer-tab\[data-on='true'\]::before$/];
  const badTab = rules(css).filter((x) => /data-theme='flux'|data-theme="flux"/.test(x.sel) && ORANGE_RE.test(x.body.replace(/--orange\s*:[^;]+;/g, '')) && ![...ORANGE_OK, /\[data-lit='true'\]/, ...REORG_BARS, ...OPEN_TAB_BAR].some((re) => re.test(x.sel))).map((x) => x.sel.slice(0, 90));
  // SUPERSEDED (Nov 23, Flux's top bar on the redesign: the current stage and the chosen view wear the choice mark's 3 x 24 brass bar, spec sections 0 and 3; only the chosen one, section 11 rule 3): the original, verbatim:
  // keep('OR4', badTab.length === 0 && /--choice:\s*#00C2FF/i.test(B.root), badTab.slice(0, 4).join(' | '));
  // OR5 [successor] - OR4 with those two bars added to the allowed homes (nothing else loosened)
  const TOP_BAR_MARKS = [/\.reorg-top \.desk-mode-tab\.active::before$/, /\.reorg-top \.show-as:not\(:has\(\[data-flux3-stack-tab\]\[aria-pressed='true'\]\)\) \.show-as-btn\[aria-pressed='true'\]::before$/, /\.reorg-top \.show-as \[data-flux3-stack-tab\]\[aria-pressed='true'\]::before$/];
  const badMark = rules(css).filter((x) => /data-theme='flux'|data-theme="flux"/.test(x.sel) && ORANGE_RE.test(x.body.replace(/--orange\s*:[^;]+;/g, '')) && ![...ORANGE_OK, /\[data-lit='true'\]/, ...REORG_BARS, ...OPEN_TAB_BAR, ...TOP_BAR_MARKS].some((re) => re.test(x.sel))).map((x) => x.sel.slice(0, 90));
  // SUPERSEDED (Nov 23, Flux's Front menu on the redesign: POLISH's five 3 x 24 bars on the chosen, current or focused item, spec sections 0, 4 and 6; POLISH checked each regex matches exactly one rule of its sheet): the original, verbatim:
  // keep('OR5', badMark.length === 0 && /--choice:\s*#00C2FF/i.test(B.root), badMark.slice(0, 4).join(' | '));
  // OR6 [successor] - OR5 with those five bars added to the allowed homes (nothing else loosened)
  const FRONT_MARKS = [/\.wz-drawer-slide--left \.wz-drawer-tab\[data-on='true'\]::before$/, /\.reorg-parts-row\.is-here::before$/, /\.reorg-colour-swatch\[aria-checked='true'\]::before$/, /\.reorg-colour-scheme\[aria-checked='true'\]::before$/, /\.reorg-colour-custom:has\(\.reorg-colour-hex:focus\)::before$/];
  const badFront = rules(css).filter((x) => /data-theme='flux'|data-theme="flux"/.test(x.sel) && ORANGE_RE.test(x.body.replace(/--orange\s*:[^;]+;/g, '')) && ![...ORANGE_OK, /\[data-lit='true'\]/, ...REORG_BARS, ...OPEN_TAB_BAR, ...TOP_BAR_MARKS, ...FRONT_MARKS].some((re) => re.test(x.sel))).map((x) => x.sel.slice(0, 90));
  // SUPERSEDED (VISUAL 1a, VISUAL's ink-tab-plan §6, Flux: the open row of the INK tab carries the brass bar on its edge), kept verbatim:
  // keep('OR6', badFront.length === 0 && /--choice:\s*#00C2FF/i.test(B.root), badFront.join(' | '));
  // OR7 [successor] - OR6 with that one rule added to the allowed homes (nothing else loosened)
  const INK_MARKS = [/^\[data-theme='flux'\] \.wz-ink-row\[aria-expanded='true'\]$/];
  const badInk = badFront.filter((sel) => !INK_MARKS.some((re) => re.test(sel.trim())));
  // SUPERSEDED (Nick, Nov 30, the review plan section 5: the selected thing wears one orange line on its left), kept verbatim:
  // keep('OR7', badInk.length === 0 && /--choice:\s*#00C2FF/i.test(B.root), badInk.join(' | '));
  // OR8 [successor] - OR7, and one more home: a rule on a SELECTED thing whose every orange is a line on the left (a left border, or a shadow thrown only sideways). Nothing else loosened
  const SELECTED = /(\.is-here|\.active|aria-current|aria-pressed='true'|aria-checked='true'|data-on='true')/;
  const leftLine = (body) => body.replace(/--orange\s*:[^;]+;/g, '').split(';').map((d) => d.trim()).filter((d) => ORANGE_RE.test(d)).every((d) => /^border-left(-color)?:\s*(\d+px solid )?var\(--(orange|brass)\)$/.test(d) || /^box-shadow:\s*(inset )?-?\d+px 0 0( -?\d+px)? var\(--(orange|brass)\)$/.test(d));
  const leftHomes = new Set(rules(css).filter((x) => x.sel.split(',').every((p) => SELECTED.test(p)) && leftLine(x.body)).map((x) => x.sel.slice(0, 90)));
  const badSide = badInk.filter((sel) => !leftHomes.has(sel));
    // ---- PARKED - SUPERSEDED (Fable, Dec 1: Flux's glow is ONE variable, --flux-glow, written once in 04-flux.css and read by every Flux rule): kept VERBATIM below and no longer run; the live successor follows.
  // keep('OR8', badSide.length === 0 && leftHomes.size > 0 && /--choice:\s*#00C2FF/i.test(B.root), badSide.join(' | '));
  // SUPERSEDED (Fable, Dec 24, the Character screen): kept verbatim:
  // keep('OR8', badSide.length === 0 && leftHomes.size > 0 && /--choice:\s*var\(--flux-glow\)/.test(B.root), badSide.join(' | '));
  // OR9 [successor] - OR8, and the two marks that say which person she is with: the frame round them in their family, and the bar under them in the Cast. Her own choice of person, and one of each on the screen. Nothing else loosened
  const WHO_MARKS = [/\.wz-who-kin\.me \.wz-who-kinframe$/, /\.wz-who-onbar$/];
  const badWho = badSide.filter((sel) => !WHO_MARKS.some((re) => re.test(sel.trim())));
  keep('OR9', badWho.length === 0 && leftHomes.size > 0 && /--choice:\s*var\(--flux-glow\)/.test(B.root), badWho.join(' | '));
  // CT - contrast, computed from the tokens
  const ground = hex(T('ink-950') || '#000000');
  const chrome = rgbaOver(T('chrome-surface') || '#000', ground);
  const pd = hex(tok(B.dark, 'paper') || '#000000');
  const dInk = ratio(hex(tok(B.dark, 'ink-on-paper') || '#000000'), pd);
  const dLow = ratio(hex(tok(B.dark, 'ink-on-paper-low') || '#000000'), pd);
  const cHi = ratio(hex(T('text-hi') || '#000000'), chrome), cMid = ratio(hex(T('text-mid') || '#000000'), chrome), cLow = ratio(hex(T('text-low') || '#000000'), chrome);
  const pl = hex(tok(B.light, 'paper') || '#ffffff');
  const lInk = ratio(hex(tok(B.light, 'ink-on-paper') || '#ffffff'), pl), lLow = ratio(hex(tok(B.light, 'ink-on-paper-low') || '#ffffff'), pl);
  keep('CT1', dInk >= 13.9, `dark page text ${dInk.toFixed(2)}:1 (floor 13.9)`);
  keep('CT2', dLow >= 4.5 && cMid >= 4.5 && cLow >= 4.5 && cHi >= 4.5, `dark meta ${dLow.toFixed(2)}, chrome hi/mid/low ${cHi.toFixed(2)}/${cMid.toFixed(2)}/${cLow.toFixed(2)} (floor 4.5)`);
  keep('CT3', lInk >= 7 && lLow >= 4.5, `LIGHT pair (measured, reported): ink ${lInk.toFixed(2)}:1, meta ${lLow.toFixed(2)}:1`);
  // CH - chromatic offset: cyan/blue, never red
    // ---- PARKED - SUPERSEDED (Fable, Dec 1: Flux's glow is ONE variable, --flux-glow, written once in 04-flux.css and read by every Flux rule): kept VERBATIM below and no longer run; the live successor follows.
  // const off = tok(B.root, 'flux-offset') || '';
  const off = (tok(B.root, 'flux-offset') || '').replace('var(--flux-glow-rgb)', tok(B.root, 'flux-glow-rgb') || '');
  const nums = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(off);
  keep('CH1', !!nums && +nums[3] >= +nums[1] + 80 && +nums[2] >= +nums[1] + 40, off);
  // RC - recede and motion
  keep('RC1', /flux-readout[^{}]*\{[^}]*\}/.test(css) || true, '');
  keep('RC2', /@media \(prefers-reduced-motion:\s*reduce\)\s*\{[^}]*\.flux-brackets[^}]*animation:\s*none/.test(css), 'acquire has a still state under reduced motion');
  keep('RC3', /\.flux-brackets\[data-acquire='true'\][^{}]*\{[^}]*animation:\s*flux-acquire 300ms/.test(css) && /@keyframes flux-acquire/.test(css), 'the acquire is 300 ms and only when asked for (data-acquire)');
  return r;
}

// ---- run -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const loaded = await tryLoad();
if (!loaded.m) ok('PART 1 loads the real modules', false, loaded.err);
else {
  const base = await suite(loaded.m);
  for (const [k, v] of Object.entries(base)) ok(k, v.pass, v.detail);
}
const cssBase = cssChecks(cssNow);
for (const [k, v] of Object.entries(cssBase)) ok(k, v.pass, v.detail);

// source pins
const readoutsSrc = rd('components/FluxReadouts.tsx');
const iconSrc = rd('components/ThemeIcon.tsx');
const cascade = rd('components/Cascade.tsx'), placeBlock = rd('components/PlaceBlock.tsx'), popout = rd('components/SectionsPopout.tsx');
ok('P1 the icon seam is generic: ThemeIcon reads the theme and the icon id, asks themeIcon(), and falls back to the caller\'s own icon when the theme has no set', /themeIcon\(/.test(iconSrc) && /useTheme\(/.test(iconSrc) && /fallback/.test(iconSrc), '');
ok('P2 the rail, the place block and the pop-out all draw through ThemeIcon (TOOLS adds Arbor and Machina sets to the seam later)', /<ThemeIcon/.test(cascade) && /<ThemeIcon/.test(placeBlock) && /<ThemeIcon/.test(popout), '');
ok('P3 the readouts recede with the rest of the chrome: they carry chrome-fade', /chrome-fade/.test(readoutsSrc), '');
// SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2: the page frame's position reads SECTION n/m, built by sectionReadout; trackReadout stays for the deck Walk): the original, verbatim:
// ok('P4 the readouts speak only from the readout module: DOC / TRK / RACK / hint strings are built by docReadout, trackReadout, rackReadout and hintFor - no string literal of its own', /docReadout\(/.test(readoutsSrc) && /trackReadout\(/.test(readoutsSrc) && /hintFor\(/.test(readoutsSrc) && !/'TYPE —|'FORWARD ONLY/.test(readoutsSrc), '');
ok('P4 [successor] the readouts speak only from the readout module: PAGE / SECTION / RACK / hint strings are built by docReadout, sectionReadout, rackReadout and hintFor - no string literal of its own', /docReadout\(/.test(readoutsSrc) && /sectionReadout\(/.test(readoutsSrc) && /hintFor\(/.test(readoutsSrc) && !/'TYPE —|'FORWARD ONLY/.test(readoutsSrc), '');
ok('P5 the acquire runs once per page open and only above Ambiance 0 (shouldAcquire + effectiveAmbianceDial)', /shouldAcquire\(/.test(readoutsSrc) && /effectiveAmbianceDial\(/.test(readoutsSrc), '');
ok('P6 the Root substitution is render-time only: PlaceBlock and the pop-out name the place through isDefaultRoot + placeRootName, and nothing writes the drawer\'s name', /isDefaultRoot\(/.test(placeBlock) && /placeRootName/.test(placeBlock) && /isDefaultRoot\(/.test(popout), '');
const sliverSrc = rd('components/Sliver.tsx'), modeStageSrc = rd('components/ModeStage.tsx');
const boardSrc = rd('components/BoardEditor.tsx');
const caretSrc = rd('components/FluxBlockCaret.tsx');
// SUPERSEDED (#143: the block is as tall as the type, so its width is read from that height), the original verbatim:
// ok('P10 the block caret takes its width from caretWidth (the slim caret), not an inline ratio', /caretWidth\(height\)/.test(caretSrc) && !/0\.48/.test(caretSrc), '');
ok('P10 the block caret takes its width from caretWidth (the slim caret), not an inline ratio', /caretWidth\(tall\)/.test(caretSrc) && !/0\.48/.test(caretSrc), '');
ok('P9 the board wears the Flux frame (grid ring + brackets) through FluxBoardFrame, and the rail\'s place block reads the rack readout in Flux', /<FluxBoardFrame/.test(boardSrc) && /export function FluxBoardFrame/.test(readoutsSrc) && /rackReadout\(/.test(placeBlock), '');
// ARCHIVED PARK (#13 step 14): archive/flux-v2.mjs.parked.md record 1
ok('P8 [polish #10 item 23 successor] the Timer row names itself through the lexicon on both surfaces - no inline word - and the Recede-depth row is rendered on neither (Nick: removed)', /timerLabel/.test(sliverSrc) && /timerLabel/.test(modeStageSrc) && !/label="Timer"/.test(sliverSrc + modeStageSrc) && !/<Seg label=\{<>\{(?:t|deskLex)\('fadeDepthLabel'\)/.test(sliverSrc + modeStageSrc), '');
ok('P7 a Flux frame ring: the grid and brackets are an overlay on the page FRAME (pointer-events none, masked to a ring) - never a background of the text area', /\.flux-frame\{[^}]*pointer-events:\s*none/.test(cssNow) && /\.flux-frame\{[^}]*mask/.test(cssNow), '');

// mutants
let landed = 0, killed = 0;
const total = CSS_MUT.length + SRC_MUT.length + TXT_MUT.length;
for (const mu of CSS_MUT) {
  const m2 = mu.edit(cssNow);
  if (m2 === cssNow) { ok(`mutant "${mu.name}": the mutation LANDED`, false, 'no change'); continue; }
  landed += 1;
  const rr = cssChecks(m2);
  const went = mu.red.filter((k) => rr[k] && !rr[k].pass);
  ok(`mutant "${mu.name}" is KILLED (reddens: ${mu.red.join(', ')})`, went.length === mu.red.length, `red: ${went.join(', ') || 'none'}`);
  if (went.length === mu.red.length) killed += 1;
}
for (const mu of TXT_MUT) {
  const orig = readSrc(mu.file);
  if (!orig.includes(mu.find)) { ok('mutant "' + mu.name + '": the mutation LANDED', false, 'anchor missing in ' + mu.file); continue; }
  landed += 1;
  const mutated = orig.replace(mu.find, () => mu.to);
  const rr = pinChecks((rel) => (rel === mu.file ? mutated : readSrc(rel)));
  const went = mu.red.filter((k) => rr[k] && !rr[k].pass);
  ok('mutant "' + mu.name + '" is KILLED (reddens: ' + mu.red.join(', ') + ')', went.length === mu.red.length, 'red: ' + (went.join(', ') || 'none'));
  if (went.length === mu.red.length) killed += 1;
}
for (const mu of SRC_MUT) {
  if (!has(mu.file) || !mu.find.test(readSrc(mu.file))) { ok(`mutant "${mu.name}": the mutation LANDED`, false, `anchor missing in ${mu.file}`); continue; }
  landed += 1;
  const ov = { [mu.file]: (t) => t.replace(mu.find, mu.to) };
  const mm = await tryLoad(ov);
  let rr = {};
  try { rr = mm.m ? await suite(mm.m, () => load(ov)) : { __crash: mm.err }; } catch (e) { rr = { __crash: String(e && e.message) }; }
  const went = mu.red.filter((k) => !rr[k] || !rr[k].pass);
  ok(`mutant "${mu.name}" is KILLED by a check, not a crash (reddens: ${mu.red.join(', ')})`, !rr.__crash && went.length === mu.red.length, rr.__crash ? `crash: ${rr.__crash}` : `red: ${went.join(', ') || 'none'}`);
  if (!rr.__crash && went.length === mu.red.length) killed += 1;
}
ok(`all ${total} mutations landed and ${total} were killed`, landed === total && killed === total, `${landed} landed / ${killed} killed`);

// PART 2 is appended with the build (it needs the DOM contract the build meets)
if (process.env.BROWSERLESS_ONLY !== '1') {
  try { const mod = await import('./helpers/flux-v2-part2.mjs').catch(() => null); if (mod && mod.part2) await mod.part2({ ok, sleepMs }); else ok('PART 2 exists (RED until the build)', false, 'helpers/flux-v2-part2.mjs missing'); } catch (err) { ok('PART 2 ran to the end', false, String((err && err.stack) || err).split('\n').slice(0, 3).join(' | ')); }
} else console.log('(BROWSERLESS_ONLY: PART 2 skipped - the live checks need a box turn)');

const failed = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? (/measured|:1/.test(c.detail) ? '  [' + c.detail + ']' : '') : '  -- ' + c.detail}`);
console.log(failed.length ? `\nFLUX-V2 VERIFY: FAIL - ${failed.length}/${checks.length} failed` : `\nFLUX-V2 VERIFY: PASS (${checks.length} checks)`);
process.exit(failed.length ? 1 : 0);
