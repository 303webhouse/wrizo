// THE TABLETOP CAMPAIGN TYPE, ITS TABLE (build step 3, slice T1; Fable, Dec 7, 8:46 am: "BUILD slice S1 now (T1, the type). It saves no new field and no new value. Content exactly as tabletop-build-brief-dec7.md T1 gives it:
// 4 Pages with their Sections, 5 Boards with their decks and starter Cards, Threads as the Bible's Plan Board. Behind ?plans=1: with the switch off the type is in no list and the guide's tabletop answer is as it is today.").
// BROWSERLESS: no browser, no box turn. The real files are transpiled and run (projectTypes.ts, projectTabletop.ts, projectCards.ts, projectGuide.ts, presetGuide.ts); the lexicon is read as text. Each law has a mutant that must LAND and turn it red.
//   TABLE    the type as the brief gives it: its word, four Pages in order with the Sections the brief names, five Boards in order with their decks or starter Cards, Threads the Bible's Plan Board; it opens on its first Page
//   GATE     the base table is the 28 types it was (the tabletop type is not in it); `projectType` does not know the type until the switch's file registers it, and registers it only when the switch is on
//   GUIDE    with the type unknown the Game answer is not drawn (as today); with it known, Game lands on Tabletop Campaign
//   LIMIT    "at most three Pages and three Boards" holds for every type in the base table; the tabletop type is the one that has four and five
//   CARDS    Threads' three Cards and Session Prep's four, in order, each `${title}\n` with its question where the brief gives one (Box.prompt), none where it does not
//   WORDS    every key the type names is a lexicon key with the brief's words; the "?" line is one the one set of words lays over every theme (an `oneWords` row, it names Boards)
//   WIRING   the arrival and the guide's views import the gate; nothing else registers the type
// Run: node scripts/harness/tabletop-type-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const rd = (p) => { try { return lf(fs.readFileSync(new URL('../../src/' + p, import.meta.url), 'utf8')); } catch { return ''; } };
const J = (v) => JSON.stringify(v);
function load(src, stubs = {}) {
  if (!src) throw new Error('the file is not there');
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const SRC = {
  types: rd('reorg/projects/projectTypes.ts'), tabletop: rd('reorg/projects/projectTabletop.ts'), cards: rd('reorg/projects/projectCards.ts'), guide: rd('reorg/projects/projectGuide.ts'),
  gate: rd('reorg/projects/projectTypesGate.ts'), acts: rd('reorg/projects/projectGuideActs.ts'), views: rd('reorg/projects/ProjectGuideViews.tsx'),
  storyGate: rd('reorg/story/storyGate.ts'),
  preset: rd('reorg/presetGuide.ts'), kinds: rd('reorg/docKinds.ts'), plans: rd('reorg/backMenu/planPresets.ts'),
  chrome: rd('store/lexicon/canonical/chrome.ts'), terms: rd('store/lexicon/terms.ts'), one: rd('store/lexicon/overrides/oneWords.ts'),
};
const word = (src, key) => { const m = new RegExp('\\n  ' + key + ": '((?:[^'\\\\]|\\\\.)*)',").exec(src.chrome) || new RegExp('\\n  ' + key + ': "((?:[^"\\\\]|\\\\.)*)",').exec(src.chrome); return m ? m[1].replace(/\\'/g, "'") : null; };

// the modules, built from a source set: `registered` runs the gate's act (the switch on) on a fresh copy of the table
const mods = (src, registered) => {
  const kinds = load(src.kinds), plans = load(src.plans);
  const preset = load(src.preset, { './docKinds': kinds, './backMenu/planPresets': plans });
  const types = load(src.types);
  const tabletop = src.tabletop ? load(src.tabletop) : null;
  if (registered && tabletop) types.addProjectTypes([tabletop.TABLETOP]);
  const guide = load(src.guide, { '../presetGuide': preset, './projectTypes': types });
  const cards = src.cards ? load(src.cards, { '../../decks/layout': { CARD_H: 0.1, colWidth: () => 0.4, colX: (c) => c * 0.5, rowY: (r) => r * 0.2 } }) : null;
  return { kinds, plans, preset, types, tabletop, guide, cards };
};

let n = 0, bad = 0;
function ok(label, pass, detail = '') { n += 1; if (!pass) bad += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}${detail ? '  [' + String(detail).slice(0, 700) + ']' : ''}`); }

const T = (k) => word(SRC, k);
const WANT = {
  id: 'tabletop-campaign', word: 'guideProjAnsTabletop', why: 'guideProjWhyTabletop',
  pages: [
    { name: 'guideProjPageCampaignBible', sections: ['The Pitch', 'Tone and Lines', 'The World in Brief', 'Powers and Factions', 'The Party', 'Open Questions'] },
    // PARKED (Dec 9, S2: Nick said yes to the kind; the Page is now made by the "Session Notes" preset, whose one Section is "Session 1": law SESSION below). The line, verbatim:
    //>{ name: 'guideProjPageSessionNotes', sections: ['Session 1'] },
    { name: 'guideProjPageSessionNotes', preset: 'session-notes' },
    { name: 'guideProjPageHouseRules', sections: ['Table Rules', 'Rulings So Far', 'Changes to the Game'] },
    // SUCCESSOR (POLISH, Dec 24; Fable, 1:29 pm: American spelling in every word she reads). As it stood, verbatim:
    //> { name: 'guideProjPagePlayerHandout', sections: ['What You Know', 'Where You Are', 'Who You Have Met', 'Rumours'] },
    { name: 'guideProjPagePlayerHandout', sections: ['What You Know', 'Where You Are', 'Who You Have Met', 'Rumors'] },
  ],
  boards: [
    { name: 'guideProjBoardTtWorld', deck: 'worldbuilding' }, { name: 'guideProjBoardTtPeople', deck: 'character-study' }, { name: 'guideProjBoardTtPlaces' },
    { name: 'guideProjBoardTtThreads', cards: 'tabletop-threads' }, { name: 'guideProjBoardTtSessionPrep', cards: 'tabletop-prep' },
  ],
  plan: { page: 0, board: 3 },
};
const WORDS = {
  guideProjAnsTabletop: 'Tabletop Campaign',
  guideProjWhyTabletop: 'For game masters: a campaign bible, notes for every session, and Boards for your world, people, places and open threads.',
  guideProjPageCampaignBible: 'Campaign Bible', guideProjPageSessionNotes: 'Session Notes', guideProjPageHouseRules: 'House Rules', guideProjPagePlayerHandout: 'Player Handout',
  guideProjBoardTtWorld: 'World', guideProjBoardTtPeople: 'People', guideProjBoardTtPlaces: 'Places', guideProjBoardTtThreads: 'Threads', guideProjBoardTtSessionPrep: 'Session Prep',
  guideProjCardTtPlots: 'Open Plots', guideProjCardTtPlotsQ: 'What is unresolved?', guideProjCardTtPromises: 'Promises Made', guideProjCardTtPromisesQ: 'What did you tell the players would matter?',
  guideProjCardTtClocks: 'Clocks Ticking', guideProjCardTtClocksQ: 'What happens if the party does nothing?',
  guideProjCardTtScenes: "Tonight’s Scenes", guideProjCardTtEncounters: 'Encounters', guideProjCardTtSecrets: 'Secrets and Clues', guideProjCardTtLoose: 'Loose Ends From Last Time',
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> guideProjCardTtScenes: "Tonight's Scenes", guideProjCardTtEncounters: 'Encounters', guideProjCardTtSecrets: 'Secrets and Clues', guideProjCardTtLoose: 'Loose Ends From Last Time',
};
const find = (m, id) => (m.types.projectType ? m.types.projectType(id) : undefined);
//>const shapeOf = (t) => t && { id: t.id, word: t.word, why: t.why, pages: t.pages.map((p) => ({ name: p.name, sections: p.sections })), boards: ...   (a Page named a preset only after S2)
const shapeOf = (t) => t && { id: t.id, word: t.word, why: t.why, pages: t.pages.map((p) => ({ name: p.name, sections: p.sections, ...(p.preset ? { preset: p.preset } : {}) })), boards: t.boards.map((b) => ({ name: b.name, ...(b.deck ? { deck: b.deck } : {}), ...(b.cards ? { cards: b.cards } : {}) })), plan: t.plan, opens: t.opens };

// ---------------------------------------------------------------- the laws: each takes a source set and answers [pass, detail]
const LAWS = {
  TABLE: (src) => { const m = mods(src, true); const t = find(m, 'tabletop-campaign'); const got = shapeOf(t); const want = { ...WANT, opens: undefined }; return [J(got) === J(want), J(got)]; },
  GATE: (src) => {
    const base = mods(src, false), on = mods(src, true);
    const baseIds = base.types.PROJECT_TYPES.map((t) => t.id);
    const registeredOnlyByGate = /if \(PLANS_GATE\) addProjectTypes\(\[TABLETOP\]\)/.test(src.gate) && /from '\.\.\/\.\.\/store\/plansGate'/.test(src.gate);
    // (Fable, Dec 26: PRESETS-B's Term Paper is the twenty-ninth.) The line before, verbatim:
    //>return [baseIds.length === 28 && !baseIds.includes('tabletop-campaign') && find(base, 'tabletop-campaign') === undefined && !!find(on, 'tabletop-campaign') && registeredOnlyByGate && find(on, 'worldbuilding')?.id === 'worldbuilding',
    return [baseIds.length === 29 && !baseIds.includes('tabletop-campaign') && find(base, 'tabletop-campaign') === undefined && !!find(on, 'tabletop-campaign') && registeredOnlyByGate && find(on, 'worldbuilding')?.id === 'worldbuilding',
      J({ baseN: baseIds.length, off: find(base, 'tabletop-campaign'), on: !!find(on, 'tabletop-campaign'), gate: registeredOnlyByGate })];
  },
  NOTE: (src) => {
    const block = (/if \(PLANS_GATE\) \{([\s\S]*?)\n\}/.exec(src.storyGate) || [])[1] || '';
    const words = [...((/\['session-notes'\] = \[([^\]]*)\]/.exec(block) || [])[1] || '').matchAll(/'([^']+)'/g)].map((m) => m[1]);
    const note = block.includes("PRESET_NOTES['session-notes'] = { line: 'guideProjRoomTtNotes', does: 'reorgKindNoteSessionNotesDoes' }");
    const fine = words.length >= 3 && words.every((w) => w === w.toLowerCase() && w !== 'session notes') && new Set(words).size === words.length;
    return [note && fine, J({ words, note })];
  },
  SESSION: (src) => {
    const k = load(src.kinds);
    const mine = k.SESSION_NOTES_PRESET;
    const before = k.PRESETS.some((p) => p.id === 'session-notes'), n0 = k.PRESETS.length;
    k.addPresets([mine]); k.addPresets([mine]);
    const gated = /if \(PLANS_GATE\) addPresets\(\[SESSION_NOTES_PRESET\]\)/.test(src.storyGate);
    return [!before && k.PRESETS.length === n0 + 1 && J(mine.parts) === J(['Session 1']) && mine.docKind === 'session-notes' && mine.kind === 'standard' && k.PRESETS.filter((p) => p.docKind).length === 1 && gated,
      J({ before, n0, n: k.PRESETS.length, mine, gated })];
  },
  GUIDE: (src) => {
    const game = (m) => { const tree = m.guide.projectTree(); const a = [...tree.answers, ...tree.more].find((x) => x.id === 'game'); return a ? (a.next.kind === 'landing' ? a.next.landing.project : 'question') : null; };
    const off = game(mods(src, false)), on = game(mods(src, true));
    return [off === null && on === 'tabletop-campaign', J({ off, on })];
  },
  LIMIT: (src) => { const m = mods(src, true); const all = m.types.PROJECT_TYPES.concat([m.tabletop.TABLETOP]); const big = all.filter((t) => t.pages.length > 3 || t.boards.length > 3).map((t) => t.id); const baseBig = m.types.PROJECT_TYPES.filter((t) => t.pages.length > 3 || t.boards.length > 3); return [J(big) === J(['tabletop-campaign']) && baseBig.length === 0, J(big)]; },
  CARDS: (src) => {
    const m = mods(src, true);
    const t = (k) => T(k) ?? '?' + k;
    let i = 0; const id = () => 'c' + (i += 1);
    const th = m.cards.projectCards('tabletop-threads', t, id), pr = m.cards.projectCards('tabletop-prep', t, id);
    const sh = (b) => ({ text: b.text, prompt: b.prompt });
    const want1 = [{ text: 'Open Plots\n', prompt: 'What is unresolved?' }, { text: 'Promises Made\n', prompt: 'What did you tell the players would matter?' }, { text: 'Clocks Ticking\n', prompt: 'What happens if the party does nothing?' }];
    const want2 = ["Tonight’s Scenes\n", 'Encounters\n', 'Secrets and Clues\n', 'Loose Ends From Last Time\n'].map((text) => ({ text }));
    // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
    //> const want2 = ["Tonight's Scenes\n", 'Encounters\n', 'Secrets and Clues\n', 'Loose Ends From Last Time\n'].map((text) => ({ text }));
    return [J(th.map(sh)) === J(want1) && J(pr.map(sh)) === J(want2) && th.every((b) => b.kind === 'text') && pr.every((b) => !('prompt' in b) || b.prompt === undefined), J({ th: th.map(sh), pr: pr.map(sh) })];
  },
  WORDS: (src) => {
    const missing = Object.entries(WORDS).filter(([k, w]) => word(src, k) !== w).map(([k]) => k);
    const inTerms = Object.keys(WORDS).filter((k) => !new RegExp("'" + k + "'").test(src.terms));
    const oneRow = new RegExp('\\n  guideProjWhyTabletop: ').test(src.one);
    return [missing.length === 0 && inTerms.length === 0 && oneRow, J({ missing, inTerms, oneRow })];
  },
  WIRING: (src) => {
    const acts = /import '\.\/projectTypesGate';/.test(src.acts), views = /import '\.\/projectTypesGate';/.test(src.views);
    const others = [src.guide, src.cards, src.types].filter((s) => /addProjectTypes\(/.test(s) && !/export function addProjectTypes/.test(s));
    return [acts && views && others.length === 0 && /export function addProjectTypes/.test(src.types), J({ acts, views, others: others.length })];
  },
};
const LAW_LABEL = {
  TABLE: 'the type as the brief gives it: Tabletop Campaign, four Pages in order with their Sections, five Boards in order with their decks or starter Cards, Threads the Bible\'s Plan Board (Page 0, Board 3)',
  //>GATE: 'the base table is still the 28 types (no tabletop in it), the type is unknown until the gate registers it, and the gate registers it only when the switch is on',
  GATE: 'the base table is the 29 types, the Term Paper with them (no tabletop in it), the type is unknown until the gate registers it, and the gate registers it only when the switch is on',
  NOTE: 'the Session Notes preset brings its search words (lower case, not its own name) and its "?" with it, only once the switch adds them',
  SESSION: 'the "Session Notes" preset is one Section, "Session 1", gives its Page the kind session-notes, is in the list only once the switch gate adds it, once, and no other preset sets a kind',
  GUIDE: 'with the type unknown the Game answer is not drawn (as today); with it known, Game lands on Tabletop Campaign',
  LIMIT: '"at most three Pages and three Boards" holds for every base type; the tabletop type is the one that has four and five',
  CARDS: 'Threads\' three Cards and Session Prep\'s four, in order, each its title and a line break, with the brief\'s question as the prompt where it gives one and none where it does not',
  WORDS: 'every key the type names is a lexicon key (terms and canonical) with the brief\'s words, and the "?" line has its one-set row',
  WIRING: 'the arrival and the guide\'s views import the gate, and nothing else registers the type',
};
for (const [law, run] of Object.entries(LAWS)) {
  let r;
  try { r = run(SRC); } catch (e) { r = [false, 'threw: ' + String(e && e.message).slice(0, 200)]; }
  ok(`${law} ${LAW_LABEL[law]}`, r[0], r[1]);
}

// ---------------------------------------------------------------- mutants: each must LAND and turn its own law red
const swap = (key, from, to) => ({ ...SRC, [key]: SRC[key].replace(from, to) });
const MUTANTS = [
  ['two Pages swapped', 'TABLE', () => swap('tabletop', "{ name: 'guideProjPageSessionNotes'", "{ name: 'guideProjPageHouseRules'") ],
  ['Threads is no longer the Plan Board', 'TABLE', () => swap('tabletop', 'plan: { page: 0, board: 3 }', 'plan: { page: 0 }')],
  ['a Section dropped', 'TABLE', () => swap('tabletop', "'The Pitch', ", '')],
  ['the type is put in the base table', 'GATE', () => swap('types', "export const projectType =", "PROJECT_TYPES.push({ id: 'tabletop-campaign', word: 'guideProjAnsTabletop', why: 'guideProjWhyTabletop', pages: [], boards: [] });\nexport const projectType =")],
  ['the gate registers without the switch', 'GATE', () => swap('gate', 'if (PLANS_GATE) addProjectTypes([TABLETOP])', 'addProjectTypes([TABLETOP])')],
  ['a second type goes over the limit', 'LIMIT', () => swap('types', "{ id: 'product-launch'", "{ id: 'too-many', word: 'guideProjAnsTabletop', why: 'guideProjWhyTabletop', pages: [{}, {}, {}, {}], boards: [] },\n  { id: 'product-launch'")],
  ['a starter Card loses its question', 'CARDS', () => swap('cards', "t('guideProjCardTtPlotsQ')", "''")],
  ['the "?" line loses its one-set row', 'WORDS', () => swap('one', '  guideProjWhyTabletop: ', '  guideProjWhyTabletopX: ')],
  ['the Session Notes preset stops setting the kind', 'SESSION', () => swap('kinds', "docKind: 'session-notes' };", '};')],
  ['the preset is added without the switch', 'SESSION', () => swap('storyGate', 'if (PLANS_GATE) addPresets', 'addPresets')],
  ['the words and the "?" arrive without the switch', 'NOTE', () => swap('storyGate', 'if (PLANS_GATE) {', 'if (true) {')],
  ['the arrival stops importing the gate', 'WIRING', () => swap('acts', "import './projectTypesGate';", '')],
];
for (const [label, law, make] of MUTANTS) {
  const m = make();
  const landed = J(m) !== J(SRC);
  let pass = true;
  try { [pass] = LAWS[law](m); } catch { pass = false; }
  ok(`MUTANT ${label}: ${law} goes red`, landed && !pass, landed ? '' : 'the mutant did not land');
}

console.log(bad === 0 ? `\nTABLETOP-TYPE-UNIT VERIFY: PASS (${n} checks)` : `\nTABLETOP-TYPE-UNIT VERIFY: FAIL - ${bad}/${n} failed`);
process.exit(bad === 0 ? 0 : 1);
