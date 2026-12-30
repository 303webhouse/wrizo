// BUILD ITEM 8, THE DOOR CARDS (PRESETS-B, Nov 28; Fable's brief presets-doors-brief-nov28.md, only what it marks APPROVED), BROWSERLESS. No browser, no box turn: the real doorData.ts, docKinds.ts, planPresets.ts and searchWords.ts are
// transpiled and run; the panel, the sheet and the words are read as text. Each law is given a mutant that must LAND and turn its own check red.
//   DOORS    six doors in the brief's order; Story, Script, Paper and Work each list the brief's five, by id, all live presets
//   HINTS    the hint under each door, word for word, in Machina (canonical), Arbor and Flux
//   CARDS    one geometry: 122 x 124 px cards, 2 columns, 12 px between columns and 10 px between rows
//   PANEL    New doc is the door cards: DocsPanel renders NewDoors and its old kinds list is gone
//   FAMILY   the eight families of the approved structure, by name and order (Fable, Nov 28, 12:11); every preset, structure and deck is in one; an empty one (Game and Interactive today) is not shown; Machina leads with Academic and Business
//   SEARCH   one search over presets, structures and decks, by name and search word; it reads nothing of hers
//   TICKS    Questions, Plan, Board; on, on, off until she chooses; saved as one fact; greyed for what a preset does not bring; the row is HIDDEN until a preset can use one (Fable, 12:11)
//   NOHOLE   a "?" is drawn only where a note exists, and nothing stands in its place
//   HAND     Arbor's "Which Door?" is Nick's own drawing, byte for byte, used as a mask in #FFF3DC; no rule under it; the words stay for screen readers (arbor-lettering-brief.md section 3)
//   SHEETS   matched to the Wrizors' full sheets: Flux's card names itself under its picture too; Machina has two corner ticks, not four
//   LIGHT    the light versions (presets-look-part2-brief-nov28.md section D): Machina's light room, Flux's light page; Arbor's alcove stays olive by day
// Run: node scripts/harness/reorg-doors-unit.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const rd = (p) => { try { return lf(fs.readFileSync(new URL('../../src/' + p, import.meta.url), 'utf8')); } catch { return ''; } };
const J = (v) => JSON.stringify(v);
const NEWLINE = String.fromCharCode(10);
const noComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
function load(src, stubs = {}) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const SRC = {
  data: rd('reorg/doors/doorData.ts'), arrival: rd('reorg/PresetArrival.tsx'), arriveCss: rd('styles/27-preset-arrival.css'), marks: rd('reorg/doors/shapeMarks.tsx'), panel: rd('reorg/panels/DocsPanel.tsx'), doors: rd('reorg/doors/NewDoors.tsx'), memory: rd('reorg/doors/doorMemory.ts'),
  css: rd('styles/26-new-doors.css'), kinds: rd('reorg/docKinds.ts'), plans: rd('reorg/backMenu/planPresets.ts'), words: rd('reorg/searchWords.ts'),
  chrome: rd('store/lexicon/canonical/chrome.ts'), arbor: rd('store/lexicon/overrides/arborReorg.ts'), flux: rd('store/lexicon/overrides/fluxReorg.ts'),
  plain: rd('store/plainQuotes.ts'),
};
const DOORS = ['blank', 'story', 'script', 'paper', 'work', 'guide'];
const LISTS = {
  // SUPERSEDED (PRESETS-B, Dec 26: the everyday ten; Fable, Dec 26, slice B). As it stood:
  //> story: ['short-story', 'novel', 'personal-essay', 'poem', 'memoir'],
  story: ['short-story', 'novel', 'personal-essay', 'poem', 'memoir', 'fan-fiction'],
  script: ['screenplay-feature', 'tv-half-hour', 'tv-hour', 'short-film', 'treatment'],
  // SUPERSEDED (PRESETS-B, Dec 26: the everyday ten; Fable, Dec 26, slice B). As it stood:
  //> paper: ['class-essay', 'argumentative-essay', 'academic-research', 'literature-review', 'thesis-or-dissertation'],
  paper: ['class-essay', 'argumentative-essay', 'academic-research', 'literature-review', 'thesis-or-dissertation', 'personal-statement'],
  // SUPERSEDED (PRESETS-B, Dec 26: the everyday ten; Fable, Dec 26, slice B). As it stood:
  //> work: ['memo', 'report', 'proposal', 'blog-post', 'grant-application'],
  // SUPERSEDED (PRESETS-B, Dec 27: Cover Letter joins Work's short list; Fable, 12:00 am). As it stood:
  //> work: ['memo', 'report', 'proposal', 'blog-post', 'grant-application', 'resume'],
  work: ['memo', 'report', 'proposal', 'blog-post', 'grant-application', 'resume', 'cover-letter'],
};
const HINTS = {
  chrome: { Blank: 'An empty Doc, at once', Story: 'Stories, essays, memoir, poems', Script: 'Film, TV and the stage', Paper: 'Essays and research for school', Work: 'Memos, reports, proposals, posts', Guide: 'Three questions, then a door' },
  arbor: { Blank: 'an empty page, at once', Story: 'the short, the long, the true', Script: 'for screen and for stage', Paper: 'for school and for scholars', Work: 'memos, reports and proposals', Guide: 'three questions, then a door' },
  flux: { Blank: 'ONE PRESS', Story: '05 PRESETS', Script: '05 PRESETS', Paper: '05 PRESETS', Work: '05 PRESETS', Guide: '3 QUESTIONS' },
};
const DECK_IDS = ['three-act', 'worldbuilding', 'feature-screenplay', 'thesis', 'grant', 'feature-story', 'character-study', 'hero-journey', 'story-circle', 'scene-sequel', 'argument-essay', 'research-paper', 'business-proposal', 'from-my-pages',
  'relationship-map', 'timeline', 'literature-map', 'narrow-my-question', 'pitch-story', 'logic-model', 'interview-notes', 'memory-map',
  // PARKED (PRESETS-B, Dec 1, the second wave: six decks join the 22; Fable, Dec 1 8:52 pm); the six join the list the library lends
  'source-map', 'fact-check-ledger', 'collection-order', 'image-bank', 'comparable-books', 'stakeholder-map'];

function modules(src) {
  const kinds = load(src.kinds);
  const plans = load(src.plans);
  const words = load(src.words);
  const data = load(src.data, { '../docKinds': kinds, '../backMenu/planPresets': plans, '../searchWords': words, '../../store/plainQuotes': load(src.plain) });
// SUPERSEDED (PRESETS-B, Dec 26: the Library reads a name with its apostrophes left out, through store/plainQuotes). As it stood:
//> const data = load(src.data, { '../docKinds': kinds, '../backMenu/planPresets': plans, '../searchWords': words });
  return { kinds, plans, words, data };
}

function suite(src) {
  const R = {};
  const t = (name, fn) => { try { R[name] = fn(); } catch (e) { R[name] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 200) }; } };
  t('DOORS', () => {
    const { kinds, data } = modules(src);
    const live = new Set(kinds.PRESETS.map((p) => p.id));
    const lists = Object.fromEntries(Object.keys(LISTS).map((d) => [d, [...(data.DOOR_LISTS[d] ?? [])]]));
    const missing = Object.values(LISTS).flat().filter((id) => !live.has(id));
    return { pass: J([...data.DOORS]) === J(DOORS) && J(lists) === J(LISTS) && missing.length === 0 && Object.keys(data.DOOR_LISTS).length === 4, detail: J({ doors: data.DOORS, lists, missing }) };
  });
  t('HINTS', () => {
    const bad = [];
    for (const [theme, table] of Object.entries(HINTS)) {
      for (const [door, want] of Object.entries(table)) {
        if (!src[theme].includes(`doorHint${door}: '${want}'`)) bad.push(theme + ':' + door);
      }
    }
    return { pass: bad.length === 0, detail: J(bad) };
  });
  t('CARDS', () => {
    const css = noComments(src.css);
    const card = /\.wz-door\{[^}]*width:122px;[^}]*height:124px;/.test(css);
    const grid = /\.wz-doors-grid\{[^}]*grid-template-columns:122px 122px;[^}]*column-gap:12px;[^}]*row-gap:10px;/.test(css);
    return { pass: card && grid, detail: J({ card, grid }) };
  });
  t('PANEL', () => {
    const p = noComments(src.panel);
    return { pass: p.includes('<NewDoors') && !p.includes("id: 'research-paper'") && !/const kinds:/.test(p), detail: J({ doors: p.includes('<NewDoors') }) };
  });
  t('FAMILY', () => {
    const { kinds, plans, data } = modules(src);
    const families = [...data.FAMILIES];
    const items = [...kinds.PRESETS.map((p) => ['preset', p.id]), ...plans.PLAN_PRESETS.map((p) => ['structure', p.id]), ...DECK_IDS.map((id) => ['deck', id])];
    const unplaced = items.filter(([k, id]) => !families.includes(data.familyOf(k, id)));
    const used = new Set(items.map(([k, id]) => data.familyOf(k, id)));
    const machina = [...data.familyOrder('machina')];
    const arbor = [...data.familyOrder('plateau')];
    const flux = [...data.familyOrder('flux')];
    // SUPERSEDED (PRESETS-B, Dec 26: the everyday ten; Fable, Dec 26, slice B). As it stood:
    //> const want = ['fiction', 'script', 'poetry', 'nonfiction', 'academic', 'business', 'journalism', 'game'];
    const want = ['fiction', 'script', 'poetry', 'nonfiction', 'academic', 'business', 'journalism', 'everyday', 'game'];
    // SUPERSEDED (PRESETS-B, Dec 26: the everyday ten; Fable, Dec 26, slice B). As it stood:
    //> const names = { Fiction: 'Fiction', Script: 'Screen and Stage', Poetry: 'Poetry', Nonfiction: 'Nonfiction and Memoir', Academic: 'Academic', Business: 'Business and Grants', Journalism: 'Journalism and Web', Game: 'Game and Interactive' };
    const names = { Fiction: 'Fiction', Script: 'Screen and Stage', Poetry: 'Poetry', Nonfiction: 'Nonfiction and Memoir', Academic: 'Academic', Business: 'Business and Grants', Journalism: 'Journalism and Web', Game: 'Game and Interactive', Everyday: 'Everyday' };
    const unworded = Object.entries(names).filter(([k, v]) => !src.chrome.includes('doorFam' + k + ": '" + v + "'")).map(([k]) => k);
    // SUPERSEDED (PRESETS-B, Dec 26: the everyday ten; Fable, Dec 26, slice B). As it stood:
    //> const order = J(families) === J(want) && J(arbor) === J(want) && J(flux) === J(want) && J(machina) === J(['academic', 'business', 'fiction', 'script', 'poetry', 'nonfiction', 'journalism', 'game']);
    const order = J(families) === J(want) && J(arbor) === J(want) && J(flux) === J(want) && J(machina) === J(['academic', 'business', 'fiction', 'script', 'poetry', 'nonfiction', 'journalism', 'everyday', 'game']);
    const hidden = /if \(!here\.length\) return null;/.test(noComments(src.doors));
    // SUPERSEDED (PRESETS-B, Dec 26: the everyday ten; Fable, Dec 26, slice B). As it stood:
    //> return { pass: unplaced.length === 0 && used.size === 7 && !used.has('game') && order && unworded.length === 0 && hidden, detail: J({ unplaced: unplaced.slice(0, 5), used: [...used], machina, arbor, unworded, hidden }) };
    return { pass: unplaced.length === 0 && used.size === 8 && !used.has('game') && order && unworded.length === 0 && hidden, detail: J({ unplaced: unplaced.slice(0, 5), used: [...used], machina, arbor, unworded, hidden }) };
  });
  t('SEARCH', () => {
    const { data } = modules(src);
    const decks = DECK_IDS.map((id) => ({ id, nameTerm: 'deck:' + id }));
    const items = data.libraryItems((k) => (String(k).startsWith('deck:') ? String(k).slice(5).split('-').join(' ') : String(k)), decks);
    const find = (q) => data.searchLibrary(items, q).map((x) => x.kind + ':' + x.id);
    const kinds = new Set(find('research').map((x) => x.split(':')[0]));
    const bySearchWord = find('phd').includes('preset:thesis-or-dissertation');
    const byName = find('  MEMO ').includes('preset:memo');
    const none = find('zzzz').length === 0 && find('   ').length === 0;
    const reads = /persistence|getJournalEntr|localStorage|\.text\b/.test(noComments(src.data));
    // PARKED (PRESETS-B, Dec 1, the second wave: 16 presets join the 38, Fable, Dec 1 8:52 pm). The original, verbatim:
    //>return { pass: items.length === 38 + 15 + 22 && bySearchWord && byName && none && kinds.has('preset') && kinds.has('deck') && !reads, detail: J({ n: items.length, bySearchWord, byName, none, kinds: [...kinds], reads }) };
    // PARKED (PRESETS-B, Dec 1, the second wave: six decks join the 22; Fable, Dec 1 8:52 pm). The original, verbatim:
    //>return { pass: items.length === 54 + 15 + 22 && bySearchWord && byName && none && kinds.has('preset') && kinds.has('deck') && !reads, detail: J({ n: items.length, bySearchWord, byName, none, kinds: [...kinds], reads }) };
    // PARKED (Fable, Dec 24, the L119 join: SCRIPT's three plays join the 54). As it stood:
    //>return { pass: items.length === 54 + 15 + 28 && bySearchWord && byName && none && kinds.has('preset') && kinds.has('deck') && !reads, detail: J({ n: items.length, bySearchWord, byName, none, kinds: [...kinds], reads }) };
    // SUPERSEDED (PRESETS-B, Dec 26: the everyday ten; Fable, Dec 26, slice B). As it stood:
    //> return { pass: items.length === 57 + 15 + 28 && bySearchWord && byName && none && kinds.has('preset') && kinds.has('deck') && !reads, detail: J({ n: items.length, bySearchWord, byName, none, kinds: [...kinds], reads }) };
    // SUPERSEDED (PRESETS-B, Dec 26: the seven presets we lacked; Fable, Dec 26, 10:49 pm). As it stood:
    //> return { pass: items.length === 67 + 15 + 28 && bySearchWord && byName && none && kinds.has('preset') && kinds.has('deck') && !reads, detail: J({ n: items.length, bySearchWord, byName, none, kinds: [...kinds], reads }) };
    return { pass: items.length === 74 + 15 + 28 && bySearchWord && byName && none && kinds.has('preset') && kinds.has('deck') && !reads, detail: J({ n: items.length, bySearchWord, byName, none, kinds: [...kinds], reads }) };
  });
  t('TICKS', () => {
    const { kinds, data } = modules(src);
    const dflt = J(data.TICK_DEFAULT) === J({ questions: true, plan: true, board: false });
    const nothing = kinds.PRESETS.every((p) => J(data.presetBrings(p.id)) === J({ questions: false, plan: false, board: false }));
    const mem = noComments(src.memory);
    const saved = mem.includes("'newTicks'") && mem.includes('setPref(') && !/localStorage|sessionStorage/.test(mem);
    const d = noComments(src.doors);
    const grey = d.includes('aria-disabled') && d.includes('data-tick');
    // PARKED 2026-12-02 (POLISH, the Pages pop-out move: Page defaults and the Session are SETTINGS' now and "+ New Board" is the Boards pop-out's own door, Nick's yes Nov 30; Fable's Dec 2 12:56 pm entry). The line as it stood, verbatim; live successor below:
    // const idle = data.ticksHaveAJob() === false && d.includes('{ticksHaveAJob() && (');
    const idle = data.ticksHaveAJob() === false && d.includes('{!card && ticksHaveAJob() && <div className="wz-doors-foot"');   // the foot is drawn only when the ticks have a job
    return { pass: dflt && nothing && saved && grey && idle, detail: J({ dflt, nothing, saved, grey, idle }) };
  });
  // "IT MAKES" (part 2, section B2): resting on a preset opens that one row into a plate of the Doc's Parts
  t('PLATE', () => {
    const d = src.doors;
    const one = /const \[plate, setPlate\] = useState<string \| null>\(null\)/.test(d);
    // SUPERSEDED (PRESETS-B, Dec 27: a paper is born with its guide, and a guide picked brings its first page; Fable, Dec 27, 5:30). As it stood:
    //> const parts = /presetParts\(/.test(d) && /data-door-plate=\{id\}/.test(d) && /t\('doorItMakes'\)/.test(d) && /<ShapeMark name=\{mark\} theme=\{theme\} size=\{26\}/.test(d);
    const parts = /bornParts\(/.test(d) && /data-door-plate=\{id\}/.test(d) && /t\('doorItMakes'\)/.test(d) && /<ShapeMark name=\{mark\} theme=\{theme\} size=\{26\}/.test(d);
    const rest = /const REST_MS = \d{3};/.test(d) && /onPointerMove=\{\(e\) => \{ if \(e\.pointerType !== 'touch'\) rest\(id, e\.clientY\);/.test(d) && /className="wz-doors-list"[^\n]*onPointerLeave=\{[^\n]*unplate\(e\.currentTarget\)/.test(d) && !/className="wz-door-row"[^\n]*onPointerLeave/.test(d) && /held\.current = \{ id, y \}/.test(d);
    const keys = /matches\(':focus-visible'\)/.test(d) && /onBlur=/.test(d);
    const words = /doorItMakes: 'It Makes'/.test(src.chrome) && /doorItMakes: 'It makes'/.test(src.arbor);
    return { pass: one && parts && rest && keys && words, detail: J({ one, parts, rest, keys, words }) };
  });
  // THE "?" CARD (part 2, section B3): in the tab, in order, the live words, each part only where the note has it
  t('CARD3', () => {
    const d = src.doors;
    const parts = ['line', 'does', 'eg', 'names', 'must', 'credit'];
    const at = parts.map((p) => d.indexOf('data-note-part="' + p + '"'));
    const order = at.every((i, n) => i > 0 && (n === 0 || i > at[n - 1]));
    const holes = /\{n\.eg && /.test(d) && /\{n\.names && /.test(d) && /\{n\.must && /.test(d) && /\{n\.credit && /.test(d);
    const mark = /size=\{64\}/.test(d) && /className="wz-note-name"/.test(d);
    const words = /doorNoteDoes: 'What it does'/.test(src.chrome) && /doorNoteEg: 'An example'/.test(src.chrome) && /doorNoteFrom: 'Where it comes from'/.test(src.chrome);
    const face = /\.wz-note-eg\{[^}]*font-family:var\(--font-prose\)/.test(src.css) && /\.wz-note-eg\{[^}]*border-left:2px solid/.test(src.css);
    return { pass: order && holes && mark && words && face, detail: J({ at, holes, mark, words, face }) };
  });
  // THE MARKS ON THE ROWS (part 2, section B5; which preset wears which is read off the approved sheets)
  t('ROWMARK', () => {
    const m = src.marks, d = src.doors;
    const map = /'short-story': 'shortStory'/.test(m) && /novel: 'threeAct'/.test(m) && /'personal-essay': 'situation'/.test(m) && /poem: 'poem'/.test(m) && /memoir: 'thenNow'/.test(m);
    const left = /className="wz-row-mark"/.test(d) && /size=\{16\}/.test(d) && !/data-door-mark/.test(d);
    const none = /\{mark && <span className="wz-row-mark"/.test(d);
    return { pass: map && left && none, detail: J({ map, left, none }) };
  });
  // "IT MAKES" ON MORE'S PRESET ROWS (Fable, Nov 28, 6:58 pm): the same plate and rules, one in the whole tab, never by touch; the search box keeps its focus
  t('MOREPLATE', () => {
    const d = src.doors;
    const same = /\{open2 \? plateOf\(id\) : shown\}/.test(d) && /plateRow\(`m-/.test(d) && /data-plate-list/.test(d) && (d.match(/useState<string \| null>\(null\);\s*\/\/ the one preset/g) ?? []).length === 1;
    const touch = /onPointerMove: \(e[^)]*\) => \{ if \(e\.pointerType !== 'touch'\) rest\(key, e\.clientY\); \}/.test(d);
    const leave = /data-plate-list="" onPointerLeave=\{\(e\) => unplate\(e\.currentTarget\)\}/.test(d);
    const reset = /setQuery\(e\.target\.value\); setPlate\(null\)/.test(d);
    return { pass: same && touch && leave && reset, detail: J({ same, touch, leave, reset }) };
  });
  // THE SECOND AFTER SHE PRESSES (part 2, section B4): an overlay, once, by her press only; nothing under reduced motion, Distraction Free or Ambiance 0; a key ends it; no sound
  t('ARRIVAL', () => {
    const a = src.arrival, p = src.panel, css = src.arriveCss;
    const quiet = /if \(distraction \|\| effectiveAmbianceDial\(\) === 0 \|\| window\.matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches\) return;/.test(a);
    const life = /const LIFE_MS = 1100;/.test(a) && /window\.setTimeout\(clear, LIFE_MS\)/.test(a);
    const keys = /addEventListener\('keydown', stop, true\)/.test(a) && /addEventListener\('pointerdown', stop, true\)/.test(a);
    const hush = /aria-hidden="true"/.test(a) && /\.wz-arrive\{[^}]*pointer-events:none/.test(css) && !/Audio|\.play\(\)/.test(a);
    const press = (p.match(/playPresetArrival\(/g) ?? []).length === 1 && /if \(!guided && mark\) playPresetArrival\(/.test(p);
    return { pass: quiet && life && keys && hush && press, detail: J({ quiet, life, keys, hush, press }) };
  });
  t('NOHOLE', () => {
    const d = noComments(src.doors);
    const css = noComments(src.css);
    const only = /\{PRESET_NOTES\[id\] && \(?\s*<button/.test(d);
    return { pass: !d.includes('wz-door-why--none') && !css.includes('wz-door-why--none') && only, detail: J({ only }) };
  });
  t('HAND', () => {
    const css = noComments(src.css);
    const d = noComments(src.doors);
    let file = '';
    try { file = createHash('md5').update(fs.readFileSync(new URL('../../src/assets/arbor-hand-which-door.png', import.meta.url))).digest('hex'); } catch { /* not there yet */ }
    const mask = /\.wz-doors-hand\{[^}]*color:#FFF3DC;[^}]*background-color:currentColor;[^}]*mask:url\('\.\.\/assets\/arbor-hand-which-door\.png'\)/.test(css);
    const drawn = d.includes('className="wz-doors-hand"') && d.includes('className="wz-doors-sr"') && !d.includes('ScratchRule') && !css.includes('wz-doors-scratch');
    return { pass: file === 'd674bca2751bbc71b24b923978d81e6e' && mask && drawn, detail: J({ file, mask, drawn }) };
  });
  t('SHEETS', () => {
    const d = noComments(src.doors);
    const css = noComments(src.css);
    const fluxName = d.includes('className="wz-door-tag" aria-hidden="true"') && !/\{!flux && word\}/.test(d);
    const rule = /\[data-theme='machina'\] \.wz-door\{[^}]*background-image:([^;]*);/.exec(css);
    const ticks = rule ? rule[1].split('linear-gradient').length - 1 : 0;
    return { pass: fluxName && ticks === 4, detail: J({ fluxName, ticks }) };
  });
  t('LIGHT', () => {
    const css = noComments(src.css);
    const has = (sel, ...vals) => vals.every((v) => css.split(NEWLINE).some((line) => line.includes(sel) && line.toUpperCase().includes(v)));
    const M = "[data-machina2-room='light']", F = "[data-theme='flux'][data-page='light']";
    const machina = has(M, '#EDEFF1', '#7C848C') && has(M, '#3F6183') && has(M, '#5E666E') && has(M, '#23272B');
    // SUPERSEDED (PRESETS-B, Nov 30, Fable's mend for flux-v2 OR7: no orange on Flux's open door mark, so the dark-orange edge round it went too). The original, verbatim:
    // const flux = has(F, '#E3ECEC') && has(F, '#F7FAFA', '#55868C') && has(F, '#DCE8EA', '#006E91') && has(F, '#24505C') && has(F, '#17313A') && has(F, '#7A3B00');
    // [successor] the same light colours; the open mark is Flux's own accent (cyan: --choice by dark, #006E91 by light), and no Flux open mark is orange
    const MARK = " .wz-door[aria-expanded='true']::before{";
    const marks = css.split(NEWLINE).filter((line) => line.includes("[data-theme='flux']") && line.includes(MARK));
    const accent = has(F + MARK, 'BACKGROUND:#006E91') && has("[data-theme='flux']" + MARK, 'BACKGROUND:VAR(--CHOICE)') && marks.length === 2 && !marks.some((line) => /--orange|#ff9800|#7a3b00/i.test(line));
    const flux = has(F, '#E3ECEC') && has(F, '#F7FAFA', '#55868C') && has(F, '#DCE8EA', '#006E91') && has(F, '#24505C') && has(F, '#17313A') && accent;
    const arbor = !/\[data-arbor2-room='day'\][^{]*\.wz-door\{/.test(css) && /\[data-arbor2-room='day'\][^{]*\.wz-doors-foot\{[^}]*#A77F45/.test(css);
    return { pass: machina && flux && arbor, detail: J({ machina, flux, arbor }) };
  });
  return R;
}

const swap = (key, a, b) => (s) => ({ ...s, [key]: s[key].includes(a) ? s[key].replace(a, () => b) : null });
const MUTANTS = [
  ['Poem leaves the Story door', 'DOORS', swap('data', "'poem', 'memoir'", "'memoir'")],
  ['an Arbor hint is reworded', 'HINTS', swap('arbor', "doorHintStory: 'the short, the long, the true'", "doorHintStory: 'tales'")],
  ['a card grows', 'CARDS', swap('css', 'height:124px;', 'height:130px;')],
  ['the old list comes back', 'PANEL', swap('panel', '<NewDoors', '<OldDoors')],
  ['a deck loses its family', 'FAMILY', swap('data', "'memory-map': 'nonfiction'", "'memory-map-x': 'nonfiction'")],
  ['an empty family is shown', 'FAMILY', swap('doors', 'if (!here.length) return null;', '')],
  // PARKED 2026-12-02 (POLISH, the Pages pop-out move: Page defaults and the Session are SETTINGS' now and "+ New Board" is the Boards pop-out's own door, Nick's yes Nov 30; Fable's Dec 2 12:56 pm entry). The line as it stood, verbatim; live successor below:
  // ['the ticks row is shown with no job', 'TICKS', swap('doors', '{ticksHaveAJob() && (', '{true && (')],
  ['the ticks row is shown with no job', 'TICKS', swap('doors', '{!card && ticksHaveAJob() && <div', '{!card && <div')],
  ['a finger opens the plate', 'PLATE', swap('doors', "if (e.pointerType !== 'touch') rest(id, e.clientY);", 'rest(id, e.clientY);')],
  ['the rested preset is let jump', 'PLATE', swap('doors', 'held.current = { id, y };', 'held.current = null;')],
  ['the plate stays when she moves off', 'PLATE', swap('doors', 'unplate(e.currentTarget)', 'undefined')],
  ['an example heading stands with no example', 'CARD3', swap('doors', '{n.eg && ', '{true && ')],
  ['a mark box stands empty', 'ROWMARK', swap('doors', '{mark && <span className="wz-row-mark"', '{<span className="wz-row-mark"')],
  // SUPERSEDED (PRESETS-B, Nov 28, part 2 B5: the slot the mutant rewrote is gone.) The original, verbatim:
  // ['a placeholder stands where no note is', 'NOHOLE', swap('doors', 'data-door-mark=""', 'data-door-mark="" data-x="wz-door-why--none"')],
  ['a finger opens a More row', 'MOREPLATE', swap('doors', "if (e.pointerType !== 'touch') rest(key, e.clientY);", 'rest(key, e.clientY);')],
  ['it plays under reduced motion', 'ARRIVAL', swap('arrival', "window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;", 'false) return;')],
  ['typing does not end it', 'ARRIVAL', swap('arrival', "window.addEventListener('keydown', stop, true);", '')],
  ['a placeholder stands where no note is', 'NOHOLE', swap('doors', 'className="wz-door-why"', 'className="wz-door-why wz-door-why--none"')],   // [successor]
  ['search forgets the search words', 'SEARCH', swap('data', "searchWordsOf(kind, id)", '[]')],
  ['Board starts on', 'TICKS', swap('data', 'board: false }', 'board: true }')],
  ['the rule comes back under the drawing', 'HAND', swap('css', '.wz-doors-hand{', '.wz-doors-scratch{ opacity:.5; }' + NEWLINE + '.wz-doors-hand{')],
  ['the Flux card loses its name', 'SHEETS', swap('doors', 'className="wz-door-tag" aria-hidden="true"', 'className="wz-door-tag"')],
  ['the Machina light cards stay dark', 'LIGHT', (s) => ({ ...s, css: s.css.includes('#EDEFF1') ? s.css.split('#EDEFF1').join('#1A1D25') : null })],
  ['the orange comes back on the Flux light open mark', 'LIGHT', swap('css', "[data-page='light'] .wz-door[aria-expanded='true']::before{ background:#006E91; }", "[data-page='light'] .wz-door[aria-expanded='true']::before{ background:#FF9800; }")],
  ['the orange comes back on the Flux dark open mark', 'LIGHT', swap('css', ".wz-door[aria-expanded='true']::before{ background:var(--choice); }", ".wz-door[aria-expanded='true']::before{ background:var(--orange); }")],
];

const results = [];
const check = (name, pass, detail) => results.push({ name, pass: !!pass, detail });
for (const [name, v] of Object.entries(suite(SRC))) check(name, v.pass, v.detail);
for (const [label, expect, mut] of MUTANTS) {
  const m = mut(SRC);
  const landed = Object.values(m).every((x) => x !== null && x !== undefined);
  const R = landed ? suite(m) : {};
  const red = Object.entries(R).filter(([, v]) => !v.pass).map(([k]) => k);
  check('MUTANT: ' + label, landed && red.includes(expect), J({ landed, red }));
}
let fail = 0;
for (const c of results) { if (!c.pass) fail++; console.log((c.pass ? 'PASS  ' : 'FAIL  ') + c.name + (c.pass ? '' : '   ' + c.detail)); }
console.log(fail ? `\nREORG-DOORS-UNIT VERIFY: FAIL - ${fail}/${results.length} failed` : `\nREORG-DOORS-UNIT VERIFY: PASS (${results.length} checks)`);
process.exit(fail ? 1 : 0);
