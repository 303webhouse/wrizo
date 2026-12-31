// FIND OR DO, BROWSERLESS (TRUST; build brief, piece J; Fable, Dec 25, 1:15 am: "build it as drawn. A line found in her Page starts at a word").
//   F1  every tool has its word and its home in the lexicon, and its own id
//   F2  every door the app has is on the one list: the rail's places and its foot, the Front menu's tabs and the Back menu's tabs (a new door is red here until a tool names it)
//   F3  everyday words find the tool: footnote, dark, family tree, delete, chapter, read to me
//   F4  a line found in her Page starts at a word and ends at a word
//   F5  the finds: her person first, then her words on a Page, then a Card; a few of each; nothing for one letter
// Run: node scripts/harness/find-or-do-unit-dec25.mjs (from apps/desktop; needs no box turn)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const DESKTOP = join(here, '..', '..');
const SRC = join(DESKTOP, 'src');
const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
let failed = 0, total = 0;
const EXPECTED = 15;
const ok = (name, pass, detail) => { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  ${JSON.stringify(detail).slice(0, 500)}`}`); };

// the store is a stand-in holding the rows handed to it
let ROWS = [];
const stubs = { name: 'stubs', setup(b) {
  b.onResolve({ filter: /store\/persistence$/ }, () => ({ path: 'p', namespace: 's' }));
  // it answers any name (a CommonJS stand-in): what the finds read reaches further into the store with each piece, and only these are called (Fable, Dec 30)
  b.onLoad({ filter: /.*/, namespace: 's' }, () => ({ contents: 'const rows = () => globalThis.__rows, one = (id) => (rows() || []).find((r) => r.id === id), project = (id) => (id === "T" ? { id: "T", title: "The Ninth Boat" } : null), none = () => null; module.exports = { getJournalEntries: rows, peekJournalEntries: rows, getJournalEntry: one, peekJournalEntry: one, getProject: project, peekProject: project, getSystemKind: (e) => e.system ?? null, isAutoSet: () => false, isPairedPlanBoard: () => false, getDrawers: () => [], generateId: () => "n", createDrawer: none, setProjectDrawer: none, saveJournalEntry: none, saveProject: none };', loader: 'js' }));
} };
const load = async (entry) => {
  const r = await build({ plugins: [stubs], stdin: { contents: entry, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' } });
  return import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
};
const read = (p) => readFileSync(join(SRC, p), 'utf8').replace(/\r\n/g, '\n');

try {
  const T = await load("export * from './reorg/find/findTools'; export { CANONICAL_CHROME } from './store/lexicon/canonical/chrome'; export { CANONICAL_SETTINGS } from './store/lexicon/canonical/settings'; export { CANONICAL_DECKS } from './store/lexicon/canonical/decks'; export { ONE_WORD_ROWS } from './store/lexicon/overrides/oneWords';");
  const words = { ...T.CANONICAL_CHROME, ...T.CANONICAL_DECKS, ...T.CANONICAL_SETTINGS };
  // the one set of words lies over the canonical ones on her screen ("Names on Icons")
  for (const [k, v] of Object.entries(T.ONE_WORD_ROWS)) if (typeof v === 'string') words[k] = v;
  const tools = T.FIND_TOOLS;
  const bad = tools.filter((x) => !words[x.word] || !x.home.length || x.home.some((h) => !words[h]) || !x.everyday.length).map((x) => x.id);
  ok('F1 every tool has its own id, its word and its home in the lexicon, and everyday words', bad.length === 0 && new Set(tools.map((x) => x.id)).size === tools.length, bad);

  // the doors, read from the app's own source
  const rail = [...new Set([...read('reorg/ReorgRail.tsx').matchAll(/\{ id: '([a-z-]+)', (?:label|term)\b/g)].map((m) => m[1]))];
  const front = [...read('reorg/frontTabs.ts').match(/export type FrontTab = ([^;]+);/)[1].matchAll(/'([a-z]+)'/g)].map((m) => m[1]);
  const back = ['plan', ...[...read('store/drawerSet.ts').match(/export const RIGHT_TABS = \[([^\]]+)\]/)[1].matchAll(/'([a-z]+)'/g)].map((m) => m[1])];
  const pressed = tools.flatMap((x) => [...(x.press ?? []), ...(x.door ? [x.door] : [])]);
  const missing = [
    ...rail.filter((id) => !pressed.some((s) => s.includes(`data-category="${id}"`))).map((id) => `rail:${id}`),
    ...front.filter((id) => !pressed.includes(`#wz-sliver-tab-${id}`)).map((id) => `front:${id}`),
    ...back.filter((id) => !pressed.includes(`#wz-tutor-tab-${id}`)).map((id) => `back:${id}`),
  ];
  ok(`F2 every door is on the list: ${rail.length} on the rail, ${front.length} in Front, ${back.length} in Back`, rail.length >= 8 && front.length === 5 && back.length === 3 && missing.length === 0, missing);

  // the keys ask before the list is here (reorg/find/FindHost.tsx): their own copy of Find in the Page says what the list says
  const hers = read('reorg/find/FindHost.tsx').match(/FIND_HERE = \{ id: '(\w+)', needs: '(\w+)' \}/), of = tools.find((x) => x.id === 'find');
  ok('F2b Ctrl + F asks for Find in the Page as the list has it', !!hers && !!of && hers[1] === of.id && hers[2] === of.needs, { hers: hers?.slice(1), of: of && [of.id, of.needs] });

  const found = (q) => tools.filter((x) => words[x.word].toLowerCase().includes(q) || x.everyday.some((w) => w.includes(q))).map((x) => x.id);
  const asked = { footnote: 'footnote', dark: 'themes', 'family tree': 'family', delete: 'trash', chapter: 'sections', 'read to me': 'listen' };
  const lost = Object.entries(asked).filter(([q, id]) => !found(q).includes(id));
  ok('F3 everyday words find the tool: footnote, dark, family tree, delete, chapter, read to me', lost.length === 0, lost);

  const W = await load("export { findInWork } from './reorg/find/findWork';");
  const long = 'The water had been in the kitchen before it was in the street. Maren Oake stood on the third stair and counted the pans floating by the door.';
  globalThis.__rows = ROWS = [
    { id: 's1', pageType: 'manuscript', projectId: 'T', text: long, updatedAt: '2026-01-03', pageSettings: { name: 'Low Water' } },
    { id: 'bd', pageType: 'board', text: 'Ideas', updatedAt: '2026-01-02', boxes: [{ id: 'c', kind: 'text', text: 'Margins of the map' }, { id: 'p', kind: 'text', cardKind: 'person', text: 'Maren Oake\nHarbormaster of Varn' }] },
  ];
  const line = W.findInWork('maren').find((f) => f.kind === 'page');
  const inner = line ? line.text.replace(/^…|…$/g, '') : '';
  const i = long.indexOf(inner), before = i > 0 ? long[i - 1] : ' ', after = long[i + inner.length] ?? ' ';
  ok('F4 a line found in her Page starts at a word and ends at a word, the found letters in it', !!line && i >= 0 && /\s/.test(before) && /[\s.,;:!?]/.test(after) && line.text.slice(line.at, line.at + line.len).toLowerCase() === 'maren', { line, before, after });
  const mar = W.findInWork('mar');
  ok('F5 her person first, then her words on a Page, then a Card; nothing for one letter', mar.map((f) => f.kind).join() === 'person,page,card' && mar[1].where === 'The Ninth Boat, Low Water' && W.findInWork('m').length === 0, mar.map((f) => [f.kind, f.text, f.where]));
  // Fable's list (Dec 25, 2:23 am): each is on it, and a tool that needs a script, a Map or a Page of prose says so
  const ids = new Set(tools.map((x) => x.id));
  const asked2 = ['track', 'comment', 'highlight', 'tableread', 'print', 'import', 'numbers', 'spacing', 'goal', 'rename', 'forge', 'silhouettes', 'terrain', 'dictate', 'analyze', 'said', 'continuity', 'index', 'contents', 'bibliography', 'phone', 'download', 'noai', 'full', 'minimal', 'privacy', 'signout'];
  const need = { tableread: 'script', terrain: 'map', track: 'prose', forge: 'names', print: 'page' };
  const off = [...asked2.filter((id) => !ids.has(id)), ...Object.entries(need).filter(([id, n]) => tools.find((x) => x.id === id)?.needs !== n).map(([id]) => `needs:${id}`)];
  const kinds = tools.filter((x) => ['family', 'timeline', 'map'].includes(x.id)).map((x) => x.go).join();
  ok('F6 every tool a writer types is on the list, says where she must be, and the three Board tools make their own kind', off.length === 0 && kinds === 'family,timeline,map', { off, kinds });
  // no press that does nothing (Fable, Dec 25, 3:47 am): a tool that opens a menu's tab is offered only where that menu is
  const H = await load("export { opensHere } from './reorg/find/findHere';");
  const by = (id) => tools.find((x) => x.id === id);
  const loose = tools.filter((x) => (x.press ?? []).some((sel) => /^#wz-(sliver|tutor)-tab-/.test(sel)) && !x.needs).map((x) => x.id);
  const board = { id: 'b', pageType: 'board', text: 'Ideas', boxes: [] }, notes = { ...board, system: 'notes' }, page = { id: 'p', pageType: 'manuscript', text: 'x' };
  const wrong = [['footnote', board], ['margins', null], ['names', board], ['ink', null], ['plan', notes], ['listen', board], ['feedback', notes], ['export', null]].filter(([id, e]) => H.opensHere(by(id), e)).map(([id]) => id);
  const shut = [['footnote', page], ['feedback', board], ['themes', null], ['trash', notes], ['settings', null]].filter(([id, e]) => !H.opensHere(by(id), e)).map(([id]) => id);
  // Export on a Board only where it holds a Sheet (Fable, Dec 25, 4:00 am): a plain Board has nothing to go out
  const sheeted = { ...board, boxes: [{ id: 's', kind: 'ink', sheet: 'page', strokes: [] }] };
  if (H.opensHere(by('export'), board)) wrong.push('export on a plain Board');
  if (!H.opensHere(by('export'), sheeted)) shut.push('export on a Board with a Sheet');
  ok('F7 a tool that opens a menu is offered only where that menu is, and no other is held back', loose.length === 0 && wrong.length === 0 && shut.length === 0, { loose, wrong, shut });
  // each new key stands in Keyboard Shortcuts (Fable, Dec 24, 8:35 pm)
  const K = await load("export { SHORTCUTS } from './store/shortcuts'; export { CANONICAL_SETTINGS } from './store/lexicon/canonical/settings';");
  const row = K.SHORTCUTS.find((r) => r.keys.includes('Mod+K'));
  ok('F8 Ctrl + K stands in Keyboard Shortcuts, with words for what it does and where', !!row && !!K.CANONICAL_SETTINGS[row.name] && !!K.CANONICAL_SETTINGS[row.where], row ?? null);
  // THE WORDS THAT FOUND NOTHING (Fable, Dec 25, 7:49 am): each finds something from a Page; and every preset is offered by its own name, from New's own list
  // New's list reaches further into the store than a stand-in can name, so those two modules answer any name here (nothing of theirs is called but the two below)
  const anyName = { name: 'loose', setup(b) {
    b.onResolve({ filter: /store\/(persistence|deskLexicon)$/ }, (a) => ({ path: /persistence$/.test(a.path) ? 'p' : 'd', namespace: 'l' }));
    b.onLoad({ filter: /.*/, namespace: 'l' }, (a) => ({ contents: a.path === 'd' ? 'module.exports = { deskTerm: (k) => k, useDeskLexicon: () => ({}) };' : 'module.exports = { getJournalEntries: () => [], getJournalEntry: () => null, getProject: () => null, getSystemKind: () => null };', loader: 'js' }));
  } };
  const P = await build({ plugins: [anyName], stdin: { contents: "export { newList } from './reorg/newWindow/newList'; export { presetFinds } from './reorg/find/findPresets';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' } })
    .then((r) => import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64')))
    .catch((e) => { console.log('NEW\'S LIST did not load:', String((e && e.message) || e).slice(0, 700)); return null; });
  const say = (k) => words[k] ?? k;
  const items = P ? P.newList(say) : [];
  const named = (q) => (P ? P.presetFinds(items, q).map((x) => x.name) : []);
  const hits = (q, e, world) => tools.filter((x) => (words[x.word] ?? '').toLowerCase().includes(q) || x.everyday.some((w) => w.includes(q))).filter((x) => H.opensHere(x, e, world)).map((x) => x.id);
  const map = { id: 'm', pageType: 'board', text: 'Map', boxes: [{ id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map' }] };
  const has = (list, ...ids) => ids.every((id) => list.includes(id));
  const silent = [
    ['font', has(hits('font', page), 'typeface', 'size')], ['split', has(hits('split', page), 'gathered')], ['beside', has(hits('beside', page), 'gathered')], ['beside a World', has(hits('beside', page, true), 'worldbeside')],
    ['star chart', has(hits('star chart', page), 'map')], ['star chart on a Map', hits('star chart', map)[0] === 'starchart'], ['town on a Map', hits('town', map)[0] === 'town'], ['no Star Chart off a Map', !hits('star chart', page).includes('starchart')],
    ['no World row without a World', !hits('beside', page).includes('worldbeside')], ['stage', named('stage').includes('Stage Play')], ['comic', named('comic').includes('Comic Pages')], ['novel', named('novel')[0] === 'Novel'], ['two letters', named('no').length === 0],
  ].filter(([, fine]) => !fine).map(([q]) => q);
  ok('F9 font, split, beside, star chart, stage, comic and novel each find something, and only what opens from there', silent.length === 0, silent);
  const unfound = items.filter((x) => x.name.length >= 3 && !P.presetFinds(items, x.name.toLowerCase()).some((y) => y.kind === x.kind && y.id === x.id)).map((x) => `${x.kind}:${x.name}`);
  ok(`F10 every preset in New's list is found by its own name (${items.length})`, items.length > 60 && unfound.length === 0, { n: items.length, unfound });
  // EVERY SWITCH AND ROW BY NAME (Fable, Dec 25, 9:09 am): each switch in Settings and each row in Themes is a tool, read from the panels' own source
  const themeSrc = read('components/settings/ThemeCustomize.tsx');
  const rowsOf = (fn) => { const a = themeSrc.indexOf(`function ${fn}(`); const b = themeSrc.indexOf('\nfunction ', a + 10); const body = themeSrc.slice(a, b < 0 ? themeSrc.indexOf('export function ThemeCustomize') : b);
    return [...body.matchAll(/<(?:Switch|CustomRow) id="(\w+)"|data-tc-row="(\w+)"/g)].map((m) => `[data-tc-row="${m[1] ?? m[2]}"]`).concat([...body.matchAll(/<ColourRow theme="\w+" k="(\w+)"/g)].map((m) => `[data-tc-colour="${m[1]}"]`)); };
  const rows = [['ArborRows', 'plateau'], ['FluxRows', 'flux'], ['MachinaRows', 'machina'], ['NomadRows', 'nomad']].flatMap(([fn, theme]) => rowsOf(fn).map((sel) => [theme, sel]));
  const unrowed = rows.filter(([theme, sel]) => !tools.some((x) => x.light === sel && (x.looks ?? []).includes(theme))).map(([theme, sel]) => `${theme} ${sel}`);
  // SUPERSEDED (Fable, Dec 30; Nick, 6:53 am: "Users should be able to turn on 'Floating Menu Text' in the Nomad settings"): a switch of Settings may stand in some looks only as well; a row of Themes is still held to Themes. Verbatim:
  //> const stray = tools.filter((x) => x.looks).flatMap((x) => x.looks.filter((theme) => !rows.some(([t2, sel]) => t2 === theme && sel === x.light)).map((theme) => `${x.id}:${theme}`));
  const stray = tools.filter((x) => x.looks && x.home[0] === 'stripChangeTheme').flatMap((x) => x.looks.filter((theme) => !rows.some(([t2, sel]) => t2 === theme && sel === x.light)).map((theme) => `${x.id}:${theme}`));
  ok(`F11 every row in Themes is a tool, offered in the look that has it (${rows.length})`, rows.length > 25 && unrowed.length === 0 && stray.length === 0, { unrowed, stray });
  const switched = ['components/cascade/SettingsPanel.tsx', 'reorg/panels/SettingsMore.tsx', 'components/FreePromptsSwitch.tsx'].flatMap((p) => [...read(p).matchAll(/role="switch"[\s\S]{0,800}?<span>\{t\('(\w+)'\)\}/g)].map((m) => m[1])).concat(['reorgProgressBars', 'findTurnSound']);
  const unswitched = switched.filter((term) => !tools.some((x) => x.word === term));
  const byName = tools.filter((x) => (words[x.word] ?? '').toLowerCase().includes('names on icons') || x.everyday.some((w) => w.includes('names on icons'))).map((x) => x.id);
  const inLook = ['machina', 'plateau', 'flux', 'nomad'].map((look) => tools.filter((x) => byName.includes(x.id) && (!x.looks || x.looks.includes(look))).map((x) => x.id).join());
  // SUPERSEDED (as above): Nomad's own switch stands in that place, so there are two by that name and one in each look. Verbatim:
  //> ok(`F12 every switch in Settings is a tool, and "names on icons" finds one (${switched.length})`, switched.length >= 10 && unswitched.length === 0 && byName.length === 1, { unswitched, byName });
  ok(`F12 every switch in Settings is a tool, and "names on icons" finds the one of that look (${switched.length})`, switched.length >= 10 && unswitched.length === 0 && inLook.join('|') === 'iconnames|iconnames|iconnames|floatingtext', { unswitched, inLook });
  // a menu is called by its name (Feedback, Plan, Notes), never by its side (Fable)
  const sided = tools.filter((x) => x.home.some((h) => /\b(right|left) menu\b/i.test(words[h] ?? ''))).map((x) => x.id);
  ok('F13 no tool says it lives in a "Right menu" or a "Left menu"', sided.length === 0, sided);
  // WHAT NEW HOLDS, ASKED AS A WRITER ASKS FOR IT (Fable, Dec 25, 3:54 pm): a first new, add, make or start is let go before looking
  const unmade = [['new board', 'board'], ['new page', 'page'], ['add a map', 'map'], ['make a story', 'page'], ['new timeline', 'timeline'], ['start a family tree', 'family']].filter(([q, id]) => !hits(q, page).includes(id)).map(([q]) => q);
  const byVerb = { novel: named('make a novel')[0], comic: named('new comic').includes('Comic Pages'), stage: named('add a stage play').includes('Stage Play'), bare: named('novel')[0] };
  ok('F14 "new board", "new page", "add a map", "make a story" find what New holds, and a preset asked for with a verb is found', unmade.length === 0 && byVerb.novel === 'Novel' && byVerb.bare === 'Novel' && byVerb.comic && byVerb.stage, { unmade, byVerb });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); failed += 1; }
console.log(failed === 0 && total === EXPECTED ? `\nFIND-OR-DO-UNIT-DEC25 VERIFY: PASS (${total} checks)` : `\nFIND-OR-DO-UNIT-DEC25 VERIFY: FAIL - ${failed}/${total} failed (of ${EXPECTED})`);
process.exitCode = failed === 0 && total === EXPECTED ? 0 : 1;
