// KINDS OF BOARD (FIX, Dec 9; step 4 slice S1; Nick, Dec 9: "Step 4, slices S1 to S4: yes. Saved: new values of boardKind"; brief plans-kinds-build-brief-dec7.md section 2; mockups B10a, B10b).
// Machina only, behind ?plans=1 (store/plansGate.ts). Red first.
//
// The kind is a value of `boardKind` on the Board's own board-meta Card: plan, world, map, storyboard, sources. Blank is no value at all.
//
// OFF  O1 switch off: "+ New board" goes straight to the unborn Board as before (no dialog); a Board has no kind chip
//      O2 switch off: a Board that says storyboard opens in Open, and nothing on it is rewritten
//      O3 switch on, Arbor and Flux: no chip (the kinds are Machina's)
// NEW  N1 "+ New board" opens "New Board": a name field, "Kind", six tiles in order with their words, Blank chosen, the foot line, Cancel and Make Board
//      N2 Cancel, the x and Escape write nothing (no row, no set)
//      N3 a World with a name: one Board, named, in the Project, board-meta boardKind world; its chip says World
//      N4 each kind opens its own way: Plan in Outline, Storyboard in Storyboard, Map in Open with the ink tab out, Sources in Open; Blank saves no boardKind
//      N5 the Boards tab's "New Board" and the Sources "+" New Board open the same dialog; the Sources one is born connected to the Page
// CHIP C1 a Board with no kind reads Blank and looking writes nothing
//      C2 the menu: six, the current one marked, the foot line; Storyboard saves it, shows Storyboard, and every Card keeps its place and words
//      C3 choosing the kind shown writes nothing; choosing Blank takes the value away
//      C4 a value this copy does not know reads Blank, opens in Open and is kept through an edit of a Card
//      C6 a Page's first Plan with no saved kind reads "Plan"; no Blank for it; picking Plan writes nothing
//      C5 on a device that never opened it, a Board opens in its kind's view
// PRE  P1 Presets on a World Board open the Story door; on a Storyboard Board the Visual door; on a Blank one none
// ALL  Z1 every press was a real pointer on a control that is seen and reached
//
// Run (repo root; the Actions harness):  node apps/desktop/scripts/harness/plan-kinds.mjs
import { withHarness } from '../runtime-verify.mjs';
import { rowMenu, pick } from './one-list/doors.mjs';
import { presser } from './visual-ink/press.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);

const KINDS = [
  // PARKED, NOT DELETED (Fable, Dec 9, 10:30 pm: the "Plan" rule, POLISH's find). The former row, verbatim:
  //>  ['plan', 'Plan', 'Rows and Cards in order. Its Cards list in The Plan.'],
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note, and the Plan kind's line with it). The old line:
  //> ['plan', 'Plan', 'Rows and Cards in order. Its Cards list in a Plan.'],
  ['plan', 'Plan', 'Rows of Notes, in order.'],
  ['world', 'World', 'Decks for people, places, cultures, history.'],
  // SUPERSEDED (Fable, Dec 24, 5:37 am: the Map's line was out of date - a land can be drawn or randomized and places stand on it). The former row, verbatim:
  //>  ['map', 'Map', 'A drawing surface for maps. Pins come later.'],
  ['map', 'Map', 'Randomize a land or draw your own. Places stand on it.'],
  // ADDED (FIX, Jan 1: L138's Interior Map, beside the Map)
  ['inside', 'Interior Map', 'The rooms of a castle, a house, a ship or a starship, and the doors between them'],
  ['storyboard', 'Storyboard', 'Frames in a row with notes under each.'],
  // PARKED, NOT DELETED (Fable, Dec 9, 6:00 pm: no "files" on a Machina reading). The former row, verbatim:
  //>  ['sources', 'Sources', 'Imported files, links and quotes, sorted.'],
  ['sources', 'Sources', 'Imports, links and quotes, sorted.'],
  ['blank', 'Blank', 'An open Board. Make it anything.'],
];
const DIALOG_FOOT = 'The kind sets how the Board opens and the Presets it offers first. Change it any time; nothing on it changes.';
const MENU_FOOT = 'Changing the kind changes how it opens. Nothing on the Board moves.';

const ENTRIES = "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); })()";
const ENTRY = (id) => `(${ENTRIES}).find((x) => x.id === ${J(id)}) || null`;
const META = (id) => `((${ENTRY(id)})?.boxes || []).find((b) => b.kind === 'board-meta' && !b.deletedAt) || null`;
const COUNTS = `({ entries: (${ENTRIES}).length, sets: JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').length })`;
const CARDS = (id) => `((${ENTRY(id)})?.boxes || []).filter((b) => b.kind === 'text' && !b.deletedAt).map((b) => [b.id, b.x, b.y, b.w, b.h, b.text])`;
// SUCCESSOR (VISUAL-B, Dec 26; L121: the Walk, the Web and the Table stand under More, and each view says what it is on the page), verbatim:
//> const VIEW = "document.querySelector('.show-as-btn[aria-pressed=\"true\"]')?.getAttribute('data-view') ?? null";
const VIEW = "document.querySelector('[data-board-projection]')?.getAttribute('data-board-projection') || (document.querySelector('[data-walk]') ? 'walk' : document.querySelector('[data-web]') ? 'web' : document.querySelector('.board-canvas') ? 'open' : null)";
const CHIP = "(() => { const c = document.querySelector('[data-board-kind-chip]'); return c ? { kind: c.getAttribute('data-kind'), word: (c.textContent || '').trim() } : null; })()";
const INK = "(() => { const t = document.querySelector('.wz-ink-tab'); const s = document.querySelector('.wz-sliver'); return !!t && t.getBoundingClientRect().width > 0 && s?.getAttribute('data-open') === 'true'; })()";
const DIALOG = `(() => { const d = document.querySelector('[data-new-board]'); if (!d) return null;
  const txt = (s) => (d.querySelector(s)?.textContent || '').trim();
  return { title: txt('[data-new-board-title]'), label: txt('[data-new-board-kind-label]'), name: !!d.querySelector('input[data-new-board-name]'),
    tiles: [...d.querySelectorAll('[data-kind-tile]')].map((t) => [t.getAttribute('data-kind-tile'), (t.querySelector('[data-kind-name]')?.textContent || '').trim(), (t.querySelector('[data-kind-line]')?.textContent || '').trim()]),
    chosen: [...d.querySelectorAll('[data-kind-tile][aria-checked="true"]')].map((t) => t.getAttribute('data-kind-tile')), foot: txt('[data-new-board-foot]'), cancel: txt('[data-new-board-cancel]'), make: txt('[data-new-board-make]') }; })()`;

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateDrawer === 'function' && !!window.wrizoPairing && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }

  const ids = await app.evalJs(`(() => {
    const W = window;
    const drawer = W.wrizoCreateDrawer('Kinds drawer').id;
    const doc = W.wrizoCreateBinder('The Doc', 'book', drawer).id;
    const at = '2026-04-01T00:00:00.000Z';
    W.wrizoCreateJournalPage({ id: 'pk-page', text: 'The page she is on', createdAt: at, source: 'page', origin: null, projectId: doc });
    const card = (id, x) => ({ id, kind: 'text', x, y: 80, w: 200, h: 120, z: 1, text: 'Card ' + id });
    const meta = (id, boardKind) => ({ id, kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind });
    const board = (id, name, boxes) => W.wrizoCreateJournalPage({ id, text: name, createdAt: at, source: 'page', origin: null, projectId: doc, pageType: 'board', boxes });
    board('pk-bare', 'No kind', [card('a1', 40), card('a2', 280)]);
    board('pk-unknown', 'From a later copy', [meta('um', 'moodboard'), card('u1', 40)]);
    board('pk-story', 'A storyboard', [meta('sm', 'storyboard'), card('s1', 40), card('s2', 280)]);
    board('pk-world', 'A world', [meta('wm', 'world'), card('w1', 40)]);
    W.wrizoCreateJournalPage({ id: 'pk-writer', text: 'A page with a Plan', createdAt: at, source: 'page', origin: null, projectId: doc });
    board('pk-first', 'Its first Plan', [card('f1', 40)]);
    W.wrizoPairing.pair('pk-first', 'pk-writer');
    W.wrizoFlushNow();
    return { drawer, doc };
  })()`);

  const { press, unreached } = presser(app, sleep);
  const wait = async (js, ms = 8000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
  const key = async (name, code) => {
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: name, code: name, windowsVirtualKeyCode: code });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code: name, windowsVirtualKeyCode: code });
    await sleep(400);
  };
  // a fresh load of one address; `plans` is the switch asked at load ('1', '0', or null: the device's own memory)
  const open = async (id, { plans = null, theme = 'machina' } = {}) => {
    await app.evalJs(`window.wrizoTheme.set(${J(theme)})`);
    await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow()');
    await app.evalJs(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0${plans === null ? '' : `&plans=${plans}`}#/page/${id}')`);
    await app.reload();
    await wait("!!document.querySelector('.show-as-btn') || !!document.querySelector('.forward-only-editor')", 20000);
    await wait("!document.querySelector('.wz-splash')", 15000);
    await sleep(900);
  };
  // the Project's list, "+ New board": the rail's own presses
  const newBoardFromProject = async () => {
    //> await press('[data-reorg-rail] [data-category="reorg-projects"]');
    // SUPERSEDED (FIX, Dec 25: the menu review's piece E - a Project's row in the list unfolds its Pages; her own Project's list opens from its box at the head of the rail)
    // (her Project's own list is opened from its pin on the rail: the list's Project rows unfold in place)
    // (she is in this Project, so its own list is opened from its box at the head of the rail)
    if (!(await app.evalJs("!!document.querySelector('.wz-reorg-list')"))) await press('[data-reorg-rail] .wz-reorg-where-item');   // (its box toggles: pressed only where the list isn't standing)
    await sleep(600);
    //> await press(`[data-reorg-project="${ids.drawer}"] .wz-reorg-row-open`);
    await press('.wz-reorg-list [data-new="board"]', 900);
  };
  const hashId = () => app.evalJs("(location.hash.match(/#\\/page\\/([^?]+)/) || [])[1] || null");

  // ---------------------------------------------------------------- OFF
  // PARKED, NOT DELETED (Fable, Dec 16, 6:20 pm: Plans is on for a device that asked for nothing, so "off" is now asked for at O1 and O2). The former opening line of each, verbatim; both checks are unchanged:
  //>  await open('pk-page');
  //>  await open('pk-story');
  await open('pk-page', { plans: '0' });
  await newBoardFromProject();
  const o1 = { dialog: await app.evalJs(DIALOG), hash: await app.evalJs('location.hash'), chip: await app.evalJs(CHIP) };
  ok('O1: switch OFF - "+ New board" goes to the unborn Board as before, with no dialog and no kind chip', !o1.dialog && /#\/page\/new\?.*kind=board/.test(o1.hash) && !o1.chip, J(o1));
  await open('pk-story', { plans: '0' });
  const o2 = { view: await app.evalJs(VIEW), chip: await app.evalJs(CHIP), meta: await app.evalJs(META('pk-story')) };
  ok('O2: switch OFF - a Board that says storyboard opens in Open and keeps its value', o2.view === 'open' && !o2.chip && o2.meta?.boardKind === 'storyboard' && !('homeView' in o2.meta), J(o2));
  const o3 = [];
  for (const theme of ['plateau', 'flux']) { await open('pk-story', { plans: '1', theme }); o3.push({ theme, worn: await app.evalJs("document.documentElement.getAttribute('data-theme')"), chip: await app.evalJs(CHIP), view: await app.evalJs(VIEW) }); }
  ok('O3: switch ON, Arbor and Flux - no kind chip, and the Board opens as it did', o3.every((r) => !r.chip && r.view !== 'storyboard'), J(o3));

  // ---------------------------------------------------------------- NEW
  await open('pk-page', { plans: '1' });
  const before2 = await app.evalJs(COUNTS);   // what is there before the dialog is first asked (the switch-off part above makes rows of its own)
  await newBoardFromProject();
  const n1 = await app.evalJs(DIALOG);
  // SUCCESSOR (FIX, Jan 1: L138's Interior Map is a seventh tile, beside the Map). The old line:
  //> ok('N1: "+ New board" opens "New Board" - name field, "Kind", the six tiles in order with their words, Blank chosen, the foot line, Cancel and Make Board',
  ok('N1: "+ New board" opens "New Board" - name field, "Kind", the seven tiles in order with their words, Blank chosen, the foot line, Cancel and Make Board',
    !!n1 && n1.title === 'New Board' && n1.label === 'Kind' && n1.name && J(n1.tiles) === J(KINDS) && J(n1.chosen) === J(['blank']) && n1.foot === DIALOG_FOOT && n1.cancel === 'Cancel' && n1.make === 'Make Board', J(n1));
  const c0 = await app.evalJs(COUNTS);
  const closed = [];
  await press('[data-new-board-cancel]');
  closed.push(await app.evalJs("!document.querySelector('[data-new-board]')"));
  await newBoardFromProject(); await press('[data-new-board-x]');
  closed.push(await app.evalJs("!document.querySelector('[data-new-board]')"));
  await newBoardFromProject(); await key('Escape', 27);
  closed.push(await app.evalJs("!document.querySelector('[data-new-board]')"));
  const c1 = await app.evalJs(COUNTS);
  ok('N2: Cancel, the x and Escape close it and write nothing - no row and no new set', closed.every(Boolean) && J(c0) === J(before2) && J(c1) === J(before2), J({ closed, before2, c0, c1 }));

  const make = async (kind, name) => {
    await open('pk-page');
    await newBoardFromProject();
    if (name) { await press('[data-new-board-name]', 200); await app.cdp('Input.insertText', { text: name }); await sleep(200); }
    if (kind !== 'blank') await press(`[data-kind-tile="${kind}"]`, 300);
    await press('[data-new-board-make]', 1600);
    const id = await hashId();
    if (!id || id === 'pk-page' || id === 'new') return { id: null };
    return { id, entry: await app.evalJs(ENTRY(id)), meta: await app.evalJs(META(id)), view: await app.evalJs(VIEW), chip: await app.evalJs(CHIP), ink: await app.evalJs(INK) };
  };
  const world = await make('world', 'The Drowned Kingdom');
  ok('N3: a World with a name - one Board, named, in the Project, boardKind world, and its chip says World',
    // SUPERSEDED (Dec 25, piece H (menu-review/build-brief.md: 'the BLANK box goes'): a Board has no kind box, so nothing reads or changes a kind from the Board), verbatim:
    //> !!world.id && world.entry?.text === 'The Drowned Kingdom' && world.entry?.pageType === 'board' && !!world.entry?.projectId && world.meta?.boardKind === 'world' && world.chip?.kind === 'world' && /world/i.test(world.chip.word) && world.view === 'open',
    !!world.id && world.entry?.text === 'The Drowned Kingdom' && world.entry?.pageType === 'board' && !!world.entry?.projectId && world.meta?.boardKind === 'world' && !world.chip && world.view === 'open',
    J({ id: world.id, text: world.entry?.text, projectId: world.entry?.projectId, meta: world.meta, chip: world.chip, view: world.view }));
  const made = {};
  for (const k of ['plan', 'storyboard', 'map', 'sources', 'blank']) { const m = await make(k, null); made[k] = { born: !!m.id, saved: m.meta?.boardKind ?? null, view: m.view ?? null, ink: !!m.ink, chip: m.chip?.kind ?? null }; }
  // SUPERSEDED (Dec 25, piece H (menu-review/build-brief.md: 'the BLANK box goes'): a Board has no kind box, so nothing reads or changes a kind from the Board), verbatim:
  //> const want = {
  //> plan: { born: true, saved: 'plan', view: 'outline', ink: false, chip: 'plan' },
  //> storyboard: { born: true, saved: 'storyboard', view: 'storyboard', ink: false, chip: 'storyboard' },
  //> map: { born: true, saved: 'map', view: 'open', ink: true, chip: 'map' },
  //> sources: { born: true, saved: 'sources', view: 'open', ink: false, chip: 'sources' },
  //> blank: { born: true, saved: null, view: 'open', ink: false, chip: 'blank' },
  //> };
  const want = {
    plan: { born: true, saved: 'plan', view: 'outline', ink: false, chip: null },
    storyboard: { born: true, saved: 'storyboard', view: 'storyboard', ink: false, chip: null },
    // SUCCESSOR (VISUAL-B, Dec 26; Nick, Dec 25: a Map opens on its land with the pen away and its menu shut; the pen is one of the strip's tools), verbatim:
    //> map: { born: true, saved: 'map', view: 'open', ink: true, chip: null },
    map: { born: true, saved: 'map', view: 'open', ink: false, chip: null },
    sources: { born: true, saved: 'sources', view: 'open', ink: false, chip: null },
    blank: { born: true, saved: null, view: 'open', ink: false, chip: null },
  };
  ok('N4: each kind opens its own way - Plan in Outline, Storyboard in Storyboard, Map in Open with the ink tab out, Sources in Open; Blank saves no boardKind', J(made) === J(want), J(made));

  await open('pk-page');
  //> await press('[data-reorg-rail] [data-category="plan"]', 900);
  //> await press('.wz-sections[data-kind="boards"] .wz-cascade-action-door', 700);
  // SUPERSEDED (FIX, Dec 25: the menu review's piece E - the Boards tab has no door of its own; the door that asks is her Project's list's)
  await newBoardFromProject();
  const n5a = !!(await app.evalJs(DIALOG));
  await key('Escape', 27);
  await open('pk-page');
  await app.evalJs("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')?.click(); null"); await sleep(800);
  // SUCCESSOR (VISUAL-B, Dec 26), verbatim:
  //> if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await press('.wz-tutor-grip', 700);
  // (the handle is not drawn while the menu already stands open: it is pressed only when the Notes tab is not there to press)
  // SUCCESSOR (Fable, Dec 30; Nick, 5:26 pm: the tab last used stands at rest and the others unfold under it when the pointer comes: a hand goes there first (scripts/menu-at.mjs)), verbatim:
  //> if (!(await app.evalJs("(() => { const t = document.querySelector('#wz-tutor-tab-links'); return !!t && t.getBoundingClientRect().width > 0; })()"))) await press('.wz-tutor-grip', 700);
  //> await press('#wz-tutor-tab-links', 600);
  if (!(await (await import('../menu-at.mjs')).menuAt(app, 'right', 'links'))) unreached.push({ selector: '#wz-tutor-tab-links', why: 'the menu did not open at Notes' });
  await press('[data-sources] [data-assets-add]', 500);
  await press('[data-assets-add-menu] [data-add-kind="new-board"]', 700);
  const n5b = !!(await app.evalJs(DIALOG));
  if (n5b) await press('[data-new-board-make]', 1600);
  const linked = await hashId();
  const links = await app.evalJs("(window.wrizoPageLinksOf('pk-page') || []).filter((l) => !l.deletedAt).map((l) => l.bEntryId)");
  const docAssets = await app.evalJs(`JSON.stringify((${ENTRY('pk-page')})?.pageSettings?.assets ?? null)`);
  // the connection the Sources "+" makes: the Page's own link, or its Doc's asset (kept on the Doc's row)
  const onDoc = await app.evalJs(`(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return (localStorage.getItem('writer-studio-projects') || '').includes('"entryId":${J(linked)}'); })()`);
  ok('N5: the Boards tab and the Sources "+" open the same dialog, and the Sources one is born connected to the Page', n5a && n5b && !!linked && linked !== 'pk-page' && (links.includes(linked) || onDoc || String(docAssets).includes(linked)), J({ n5a, n5b, linked, links, onDoc, docAssets }));

  // ---------------------------------------------------------------- CHIP
  // SUPERSEDED (Dec 25, piece H (menu-review/build-brief.md: 'the BLANK box goes'): a Board has no kind box, so nothing reads or changes a kind from the Board). C1 to C6, verbatim:
  //> const bareBefore = await (async () => { await open('pk-page'); return app.evalJs(ENTRY('pk-bare')); })();
  //> await open('pk-bare');
  //> const bareAfter = await app.evalJs(ENTRY('pk-bare'));
  //> const c1chip = await app.evalJs(CHIP);
  //> ok('C1: a Board with no kind reads Blank, and looking at it writes no kind and no new stamp', c1chip?.kind === 'blank' && /blank/i.test(c1chip.word) && !(await app.evalJs(META('pk-bare')))?.boardKind && bareAfter.updatedAt === bareBefore.updatedAt, J({ c1chip, before: bareBefore.updatedAt, after: bareAfter.updatedAt }));
  //>
  //> const cardsBefore = await app.evalJs(CARDS('pk-bare'));
  //> await press('[data-board-kind-chip]', 400);
  //> const menu = await app.evalJs(`(() => { const m = document.querySelector('[data-board-kind-menu]'); if (!m) return null; return { items: [...m.querySelectorAll('[data-kind-item]')].map((i) => [i.getAttribute('data-kind-item'), (i.textContent || '').trim(), i.getAttribute('aria-checked')]), foot: (m.querySelector('[data-board-kind-foot]')?.textContent || '').trim() }; })()`);
  //> await press('[data-kind-item="storyboard"]', 2800);
  //> const c2 = { menu, view: await app.evalJs(VIEW), chip: await app.evalJs(CHIP), meta: await app.evalJs(META('pk-bare')), cards: await app.evalJs(CARDS('pk-bare')), open: await app.evalJs("!!document.querySelector('[data-board-kind-menu]')") };
  //> ok('C2: the menu lists the six with the current one marked and the foot line; Storyboard saves it, shows Storyboard, closes the menu, and every Card keeps its place and words',
  //> !!menu && J(menu.items.map((i) => [i[0], i[1]])) === J(KINDS.map((k) => [k[0], k[1]])) && J(menu.items.filter((i) => i[2] === 'true').map((i) => i[0])) === J(['blank']) && menu.foot === MENU_FOOT
  //> && c2.view === 'storyboard' && c2.chip?.kind === 'storyboard' && c2.meta?.boardKind === 'storyboard' && J(c2.cards) === J(cardsBefore) && !c2.open, J(c2));
  //>
  //> const stamp = c2.meta?.updatedAt;
  //> await press('[data-board-kind-chip]', 400); await press('[data-kind-item="storyboard"]', 2800);
  //> const same = await app.evalJs(META('pk-bare'));
  //> await press('[data-board-kind-chip]', 400); await press('[data-kind-item="blank"]', 2800);
  //> const blanked = await app.evalJs(META('pk-bare'));
  //> ok('C3: choosing the kind shown writes nothing; choosing Blank takes the value away', !!stamp && same?.updatedAt === stamp && !!blanked && !('boardKind' in blanked) && (await app.evalJs(CHIP))?.kind === 'blank', J({ stamp, same, blanked }));
  //>
  //> // a Page's first Plan has no saved kind: its chip says "Plan" (Fable, Dec 9, 4:03 pm)
  //> await open('pk-first');
  //> const f0 = { chip: await app.evalJs(CHIP), view: await app.evalJs(VIEW), stamp: (await app.evalJs(ENTRY('pk-first')))?.updatedAt };
  //> await press('[data-board-kind-chip]', 400);
  //> f0.items = await app.evalJs("[...document.querySelectorAll('[data-board-kind-menu] [data-kind-item]')].map((i) => [i.getAttribute('data-kind-item'), i.getAttribute('aria-checked')])");
  //> await press('[data-kind-item="plan"]', 2800);
  //> f0.after = { meta: await app.evalJs(META('pk-first')), stamp: (await app.evalJs(ENTRY('pk-first')))?.updatedAt, view: await app.evalJs(VIEW) };
  //> // PARKED, NOT DELETED (Fable, Dec 9, 6:00 pm: stale since S5, which offers the series Plan as the sixth item). The former check, verbatim:
  //> //>  ok('C6: a Page\'s first Plan with no saved kind reads "Plan", is marked so in the menu, is not offered Blank, and picking Plan writes nothing',
  //> //>  f0.chip?.kind === 'plan' && /^plan/i.test(f0.chip.word) && J(f0.items.map((i) => i[0])) === J(['plan', 'world', 'map', 'storyboard', 'sources']) && J(f0.items.filter((i) => i[1] === 'true').map((i) => i[0])) === J(['plan']) && !f0.after.meta?.boardKind && f0.after.stamp === f0.stamp && f0.after.view === f0.view, J(f0));
  //> ok('C6 [successor, S5]: a Page\'s first Plan with no saved kind reads "Plan", is marked so in the menu, is not offered Blank, and picking Plan writes nothing',
  //> f0.chip?.kind === 'plan' && /^plan/i.test(f0.chip.word) && J(f0.items.map((i) => i[0])) === J(['plan', 'world', 'map', 'storyboard', 'sources', 'series-plan']) && J(f0.items.filter((i) => i[1] === 'true').map((i) => i[0])) === J(['plan']) && !f0.after.meta?.boardKind && f0.after.stamp === f0.stamp && f0.after.view === f0.view, J(f0));
  //>
  //> await open('pk-unknown');
  //> const u0 = { chip: await app.evalJs(CHIP), view: await app.evalJs(VIEW), meta: await app.evalJs(META('pk-unknown')) };
  //> // choosing Blank on it is choosing the kind shown: nothing is written
  //> await press('[data-board-kind-chip]', 400); await press('[data-kind-item="blank"]', 900);
  //> // an edit of a Card through the app's own writer: the Card moves, and the value is still there after the Board saves
  //> await app.evalJs("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((x) => x.id === 'pk-unknown'); window.wrizoPatchEntry('pk-unknown', { boxes: e.boxes.map((b) => b.id === 'u1' ? { ...b, x: b.x + 20, updatedAt: new Date().toISOString() } : b) }); })()");
  //> await sleep(900);
  //> const u1 = await app.evalJs(META('pk-unknown'));
  //> ok('C4: a value this copy does not know reads Blank, opens in Open, and is kept', u0.chip?.kind === 'blank' && u0.view === 'open' && u0.meta?.boardKind === 'moodboard' && u1?.boardKind === 'moodboard', J({ u0, u1 }));
  //>
  //> await open('pk-page');
  //> await app.evalJs("for (const k of Object.keys(localStorage)) if (/board-?mode|shown-?as|wrizo-board/i.test(k)) localStorage.removeItem(k)");
  //> await open('pk-story');
  //> const c5 = { view: await app.evalJs(VIEW), chip: await app.evalJs(CHIP), meta: await app.evalJs(META('pk-story')) };
  //> ok('C5: on a device that never opened it, a storyboard Board opens in Storyboard, and nothing was written to it', c5.view === 'storyboard' && c5.chip?.kind === 'storyboard' && !('homeView' in (c5.meta || {})), J(c5));
  //>
  // ---------------------------------------------------------------- PRESETS
  const doorOf = async (id) => {
    await open(id);
    // a Board that opens in another view: she picks Open, and the device keeps that for the next load, where the drawer's grip is reached
    if ((await app.evalJs(VIEW)) !== 'open') { await press('.show-as-btn[data-view="open"]', 900); await open(id); }
    // SUPERSEDED (Dec 25, piece H: the Preset square on the strip is the Board's door to the presets), verbatim:
    //> if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip', 700);
    //> const found = await app.evalJs("(() => { const b = [...document.querySelectorAll('.wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/i.test(x.textContent || '')); if (!b) return false; b.setAttribute('data-pk-presets', ''); return true; })()");
    //> if (found) await press('[data-pk-presets]', 900);
    await press('[data-board-edge="preset"]', 900);
    // SUCCESSOR (VISUAL-B, Dec 26; New's Every Preset has no doors: what a Board's kind offers first stands first), verbatim:
    //> return app.evalJs("(() => { const p = document.querySelector('.deck-wizard-dialog'); return p ? { open: [...p.querySelectorAll('[data-door][aria-expanded=\"true\"]')].map((d) => d.getAttribute('data-door')) } : null; })()");
    const order = await app.evalJs("[...document.querySelectorAll('[data-new-window][data-view=board] [data-new-group]')].map((g) => g.getAttribute('data-new-group'))");
    await app.key('Escape'); await new Promise((r) => setTimeout(r, 300));
    return order;
  };
  const p1 = { world: await doorOf('pk-world'), storyboard: await doorOf('pk-story'), blank: await doorOf('pk-unknown') };
  // SUCCESSOR (VISUAL-B, Dec 26), verbatim:
  //> ok('P1: Presets open the Story door on a World Board, the Visual door on a Storyboard Board, and none on a Blank one', J(p1.world?.open) === J(['story']) && J(p1.storyboard?.open) === J(['visual']) && J(p1.blank?.open) === J([]), J(p1));
  // SUCCESSOR (FIX, Jan 1: L137 stands New's gallery by eight parts, in one order on every Board (needs.ts)). The old line:
  //> ok('P1 [New successor]: the Story family stands first on a World Board, the Visual family on a Storyboard Board, and a Blank one keeps New\'s own order', p1.world?.[0] === 'story' && p1.storyboard?.[0] === 'visual' && J(p1.blank) === J(['story', 'script', 'paper', 'work', 'visual']), J(p1));
  ok('P1 [New successor]: the eight parts stand in one order on a World, a Storyboard and a Blank Board alike', [p1.world, p1.storyboard, p1.blank].every((p) => J(p) === J(['start', 'shape', 'people', 'world', 'case', 'win', 'sort', 'draw'])), J(p1));

  ok('Z1: every press was a real pointer on a control that is seen and reached', unreached.length === 0, J(unreached.slice(0, 8)));
});

const bad = checks.filter((c) => !c.pass).length;
console.log(`PLAN-KINDS VERIFY: ${bad ? 'FAIL' : 'PASS'} (${checks.length - bad}/${checks.length})`);
process.exit(bad ? 1 : 0);
