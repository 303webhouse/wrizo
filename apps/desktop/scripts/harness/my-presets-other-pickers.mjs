// MY PRESETS AS ONE PICKER, THE OTHER THREE (PRESETS-B, Dec 15; Fable, 6:45 pm: "the other pickers (the Plan tab's Presets list, a Board's Presets, the Projects guide) as one tip, the same way"). Behind ?plans=1, Machina.
// In each place "My Presets" opens the same box the New Page door opens: that place's built-ins down the left, "My Presets" under them, and a door's presets as cards beside them. The New Page box is my-presets-one-picker.mjs.
//
// The fixture, through the app's own seams: two loose Pages, two Boards alike, and one preset of hers saved from a Page.
//
//   PLAN     L1 the box: Structures and Genre Sets down the left, My Presets under them and marked, her card in it
//            L2 Structures: the Presets list's own structures as cards in its order; rows drawn as bars; the foot says the chosen one's rows; "Fill Plan"; no New Preset, Edit or Delete
//            L3 Genre Sets shows the sets; search narrows; "My Presets" brings her card back; none of it wrote anything
//            L4 Fill Plan on a structure puts on an empty Plan what the same name in the Presets list puts on another
//   BOARD    B1 the box: the doors of that Board's Presets window in its order, My Presets under them and marked
//            B2 Story: the window's own Story presets as cards, in its order, each with its map; "Use Preset"; wrote nothing
//            B3 Use Preset on one does on this Board what pressing it in the window does on its twin
//            B4 the Guide has no door in this box: it opens only from its own door in the window, and it is still there
//   PROJECT  R1 the box: the guide's first answers down the left, Guide, then My Presets marked
//            R2 Research: the Project types behind that answer as cards, each saying its Pages and Boards; "Start Project"; wrote nothing
//            R3 Start Project on Research Paper makes that Project: its Page and its two Boards, and she leaves the box
//            R4 Guide closes the box and opens the Projects guide
//
// Run (the Actions harness):  node apps/desktop/scripts/harness/my-presets-other-pickers.mjs
process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const { openBoardPresets } = await import('./presets-b/board-door.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's pieces E and F - Nick's yes; the brief: "New makes a thing... My Presets lives under New"): the Pages pop-out is the one list; its door cards give way to + New,
// and My Presets is in that window. Each old line is kept verbatim (//>) with its successor.
import { newMine, newMineDoor, newHasMine, shutNew } from './one-list/doors.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);
const MINE = 'Weekly Column';
const AT = '2026-04-01T00:00:00.000Z';

const ALL = "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); })()";
const ENTRY = (id) => `(() => (${ALL}).find((x) => x.id === ${J(id)}) || null)()`;
const DOCS = "!!document.querySelector('.desk-frame-cascade-anchor .wz-reorg-docs')";

async function press(app, sel, wait = 600) {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return { why: 'absent' }; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no box' }; if (e.disabled) return { why: 'disabled' }; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : { why: 'covered by ' + (hit && hit.className) }; })()`);
  if (!at || at.why) return at || { why: 'null' };
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
  return { pressed: true };
}
const has = (app, sel) => app.evalJs(`!!document.querySelector(${J(sel)})`);
const type = async (app, text) => { for (const ch of text) { await app.typeKeys(ch); await sleep(20); } await sleep(300); };

async function open(app, id, ready = "!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')") {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs("window.wrizoTheme.set('machina')");
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting')`);
  await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow()');
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/${id}')`);
  await app.reload();
  await app.waitFor(ready, { label: id, timeout: 20000 }).catch(() => {});
  await sleep(1200);
}
const look = (app) => app.evalJs(`(() => { const d = document.querySelector('[data-my-presets]'); if (!d) return null; const t = (e) => (e ? e.textContent.trim() : null);
  return { title: t(d.querySelector('.wz-pfs-title')),
    doors: [...d.querySelectorAll('[data-mine-door]')].map((e) => t(e)),
    mine: !!d.querySelector('.wz-mine-doors [data-mine-here]'),
    current: [...d.querySelectorAll('.wz-mine-doors [aria-current="true"]')].map((e) => e.getAttribute('data-mine-door') || (e.hasAttribute('data-mine-here') ? 'mine' : '?')),
    head: t(d.querySelector('.wz-mine-main .wz-pfs-colhead')),
    cards: [...d.querySelectorAll('.wz-mine-card')].map((c) => ({ name: t(c.querySelector('.wz-mine-name')), kind: t(c.querySelector('[data-mine-kind]')), on: c.getAttribute('aria-pressed'), bars: c.querySelectorAll('.wz-mine-bar').length, drawn: !!c.querySelector('.wz-mine-map svg') })),
    sum: t(d.querySelector('[data-mine-sum]')), use: t(d.querySelector('[data-mine-use]')), none: t(d.querySelector('[data-mine-none]')),
    add: !!d.querySelector('[data-mine-new]'), acts: d.querySelectorAll('.wz-mine-act').length }; })()`);
const cardNamed = async (app, name) => {
  const found = await app.evalJs(`(() => { const c = [...document.querySelectorAll('.wz-mine-card')].find((e) => e.querySelector('.wz-mine-name')?.textContent.trim() === ${J(name)}); if (!c) return false; c.setAttribute('data-check-target', ''); return true; })()`);
  if (!found) return { why: 'no card named ' + name };
  const r = await press(app, '.wz-mine-card[data-check-target]');
  await app.evalJs("document.querySelectorAll('[data-check-target]').forEach((e) => e.removeAttribute('data-check-target')); null");
  return r;
};
const shut = async (app) => { if (await has(app, '[data-my-presets]')) { await app.key('Escape'); await sleep(500); } };

// ---- the Plan tab
async function openPlanList(app, id) {
  await open(app, id);
  // SUPERSEDED (PRESETS-B, Dec 25: the handle is gone since the Edge (scripts/menu-at.mjs), and a Board with squares on its edges has its Presets on the preset square). As it stood:
  //> if (!await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'")) { await press(app, '.wz-tutor-grip'); await sleep(500); }
  //> await press(app, '#wz-tutor-tab-plan');
  await menuAt(app, 'right', 'plan');
  await app.waitFor("!!document.querySelector('[data-back-plan]')", { label: 'the Plan tab', timeout: 10000 }).catch(() => {});
  await sleep(400);
  if (!await has(app, '[data-plan-preset-list]')) await press(app, '[data-plan-presets]');
  await sleep(300);
}
const openPlanBox = async (app, id) => { await openPlanList(app, id); await press(app, '[data-plan-my-presets]'); return has(app, '[data-my-presets]'); };
const planOf = async (app, pageId) => {
  const id = (await app.evalJs(ENTRY(pageId)))?.planBoardId;
  const b = id ? await app.evalJs(ENTRY(id)) : null;
  return ((b && b.boxes) || []).filter((x) => x.kind === 'text' && !x.deletedAt && !x.purgedAt).sort((a, c) => a.seq - c.seq).map((x) => [x.text, !!x.parentId, x.planHint || '']);
};

// ---- a Board's Presets window, from its Tools ("From a Preset")
const BOARD_READY = "!!document.querySelector('.board-canvas')";
async function openWindow(app, id) {
  await open(app, id, BOARD_READY);
  if ((await app.evalJs("document.querySelector('.show-as-btn[aria-pressed=\"true\"]')?.getAttribute('data-view') || 'open'")) !== 'open') { await press(app, '.show-as-btn[data-view="open"]'); await open(app, id, BOARD_READY); }
  // SUPERSEDED (PRESETS-B, Dec 25: the handle is gone since the Edge (scripts/menu-at.mjs), and a Board with squares on its edges has its Presets on the preset square). As it stood:
  //> if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press(app, '.wz-sliver-grip');
  //> await app.evalJs("(() => { const b = [...document.querySelectorAll('.wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/i.test(x.textContent || '')); b?.setAttribute('data-op-presets', ''); return null; })()");
  //> await press(app, '[data-op-presets]', 900);
  await openBoardPresets(app, (sel, ms) => press(app, sel, ms));
  return has(app, '[data-board-presets]');
}
const openBoardBox = async (app, id) => { await openWindow(app, id); await press(app, '[data-bp-mine]', 900); return has(app, '[data-my-presets]'); };
const afterDeck = (app, id) => app.evalJs(`(() => { const e = (${ALL}).find((x) => x.id === ${J(id)}); return { question: document.querySelector('.deck-wizard-question')?.textContent.trim() || null, cards: ((e && e.boxes) || []).filter((b) => b.kind === 'text' && !b.deletedAt).map((b) => b.text) }; })()`);

// ---- Projects
const openProjectGuide = async (app) => {
  await open(app, 'ot-loose');
  if (!(await has(app, '.wz-reorg-projects'))) await press(app, '[data-reorg-rail] [data-category=reorg-projects]', 800);
  //> await press(app, '.wz-reorg-projects [data-new="project"]', 900);
  // SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?). The old line, verbatim:
  //> await press(app, '[data-onelist] [data-new="project"]', 900);
  await press(app, '[data-onelist] [data-new="project"]', 900); await press(app, '[data-project-guide]', 600);
  return has(app, '[data-guide]');
};
// SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?; My Presets has its door there). The old line, verbatim:
//> const openProjectBox = async (app) => { await openProjectGuide(app); await press(app, '[data-guide-mine]', 900); return has(app, '[data-my-presets]'); };
const openProjectBox = async (app) => { await openProjectGuide(app); await press(app, '[data-guide-close]', 600); await press(app, '[data-project-new] [data-new-mine]', 900); return has(app, '[data-my-presets]'); };

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-done', '1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }
  await app.evalJs(`(() => { const W = window;
    W.wrizoCreateJournalPage({ id: 'ot-loose', text: 'A loose page', createdAt: '${AT}', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'ot-other', text: 'Another loose page', createdAt: '${AT}', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'ot-board', text: 'First Board', pageType: 'board', boxes: [], createdAt: '${AT}', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'ot-twin', text: 'Twin Board', pageType: 'board', boxes: [], createdAt: '${AT}', source: 'page', origin: 'loose' });
    W.wrizoFlushNow(); return null; })()`);
  await open(app, 'ot-loose');
  await app.evalJs(`window.wrizoMyPresets && window.wrizoMyPresets.save('ot-loose', ${J(MINE)}); null`);
  // a Project preset of hers: the gallery's My Presets stands only where she has one (Fable, Jan 1: no zero beside a door)
  await app.evalJs("(() => { const d = window.wrizoCreateDrawer('Kingdom'), b = window.wrizoCreateBinder('Saga', undefined, d.id); window.wrizoCreateJournalPage({ id: 'ot-saga', projectId: b.id, text: 'The bridge at Kell', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', orderIndex: 0 }); window.wrizoFlushNow(); return window.wrizoProjectPresets ? window.wrizoProjectPresets.save(d.id, 'Two Books').ok : null; })()");
  await sleep(400);

  // ---------------------------------------------------------------- the Plan tab
  await openPlanList(app, 'ot-loose');
  const listed = await app.evalJs("[...document.querySelectorAll('[data-plan-preset-list] [data-plan-preset]')].map((b) => [b.getAttribute('data-plan-preset'), b.textContent.trim()])");
  // PARKED (PRESETS-B, Dec 24: six more genre sets beside Mystery; Fable, 1:31 pm). The former lines, verbatim:
  //>const structures = listed.filter(([id]) => id !== 'mystery').map(([, name]) => name);
  //>const sets = listed.filter(([id]) => id === 'mystery').map(([, name]) => name);
  const GENRE = ['mystery', 'romance', 'fantasy', 'scifi', 'thriller', 'horror', 'historical'];
  const structures = listed.filter(([id]) => !GENRE.includes(id)).map(([, name]) => name);
  const sets = listed.filter(([id]) => GENRE.includes(id)).map(([, name]) => name);
  await press(app, '[data-plan-my-presets]');
  const l1 = await look(app);
  ok('L1: the Plan tab\'s "My Presets" opens the one picker - Structures and Genre Sets down the left, My Presets under them and marked, her card in it',
    !!l1 && l1.title === 'Presets' && J(l1.doors) === J(['Structures', 'Genre Sets']) && l1.mine && J(l1.current) === J(['mine']) && J(l1.cards.map((c) => c.name)) === J([MINE]), J(l1));

  let before = J(await app.evalJs(ALL));
  await press(app, '[data-mine-door="structures"]');
  const l2 = await look(app);
  ok('L2: Structures shows the Presets list\'s own structures as cards in its order, rows drawn as bars; the foot says the chosen one\'s rows; Fill Plan; no New Preset, Edit or Delete',
    !!l2 && structures.length >= 10 && J(l2.current) === J(['structures']) && l2.head === 'Structures' && J(l2.cards.map((c) => c.name)) === J(structures)
    && l2.cards.every((c) => /^(1 row|\d+ rows)$/.test(c.kind || '') && c.bars >= 1) && l2.cards[0].on === 'true' && l2.sum === `${structures[0]}: ${l2.cards[0].kind}. None of your writing.` && l2.use === 'Fill Plan' && !l2.add && l2.acts === 0, J({ structures, l2 }));

  let l3 = null, narrowed = null, back = null;
  if (l2 && l2.head === 'Structures') {
    await press(app, '[data-mine-door="sets"]');
    l3 = await look(app);
    await press(app, '[data-mine-door="structures"]');
    await app.evalJs("document.querySelector('[data-mine-search]')?.focus(); null"); await sleep(150);
    await type(app, 'Toulmin');
    narrowed = await look(app);
    await press(app, '[data-mine-back]');
    back = await look(app);
  }
  ok('L3: Genre Sets shows the sets; search narrows the cards by name; "My Presets" brings her card back with the search empty; none of it wrote anything',
    !!l3 && sets.length >= 1 && J(l3.cards.map((c) => c.name)) === J(sets) && !!narrowed && narrowed.cards.length === 1 && /Toulmin/.test(narrowed.cards[0].name)
    && !!back && J(back.current) === J(['mine']) && J(back.cards.map((c) => c.name)) === J([MINE]) && J(await app.evalJs(ALL)) === before, J({ sets, l3, narrowed, back }));
  await shut(app);

  await openPlanBox(app, 'ot-loose');
  await press(app, '[data-mine-door="structures"]');
  const l4pick = await cardNamed(app, structures[0]);
  const l4use = await press(app, '[data-mine-use]', 1500);
  const l4closed = !await has(app, '[data-my-presets]');
  const fromBox = await planOf(app, 'ot-loose');
  await openPlanList(app, 'ot-other');
  const l4row = await press(app, '[data-plan-preset-list] [data-plan-preset]', 1500);
  const fromList = await planOf(app, 'ot-other');
  ok('L4: Fill Plan on a structure puts on an empty Plan what the same name in the Presets list puts on another',
    l4pick.pressed && l4use.pressed && l4closed && l4row.pressed && fromList.length > 0 && J(fromBox) === J(fromList), J({ l4pick, l4use, l4closed, l4row, fromBox, fromList }));

  // ---------------------------------------------------------------- a Board's Presets
  await openWindow(app, 'ot-board');
  // SUCCESSOR (TUTOR-B, Dec 26: a Board's Presets door opens New's own view (presets-b/board-every; Fable, Dec 25, 7:49 am)). As it stood:
  //>const windowDoors = await app.evalJs("[...document.querySelectorAll('[data-board-presets] [data-door]')].map((d) => d.querySelector('.wz-door-word')?.textContent.trim())");
  //>await press(app, '[data-board-presets] [data-door="story"]');
  //>// PARKED (PRESETS-B, Dec 22, People and Houses): People and Houses is a card of the Story door that deals no deck, so the window's cards are read by either mark. The former line, verbatim:
  //>//>const windowStory = await app.evalJs("[...document.querySelectorAll('[data-bp-cards=\"story\"] [data-deck-id]')].map((c) => [c.getAttribute('data-deck-id'), c.querySelector('.wz-bp-name')?.textContent.trim()])");
  //>const windowStory = await app.evalJs("[...document.querySelectorAll('[data-bp-cards=\"story\"] :is([data-deck-id], [data-kinds-preset])')].map((c) => [c.getAttribute('data-deck-id') || c.getAttribute('data-kinds-preset'), c.querySelector('.wz-bp-name')?.textContent.trim()])");
  // New's view names its families and stands every preset open; a family's presets stand by name there, so the box's cards are matched as a set
  const windowDoors = await app.evalJs("[...document.querySelectorAll('[data-board-presets] [data-new-group] > h3')].map((h) => h.textContent.trim())");
  // SUCCESSOR (FIX, Jan 1: L137 stands My Presets by the window's eight parts). The old line:
  //> const windowStory = await app.evalJs("[...document.querySelectorAll('[data-board-presets] [data-new-group=\"story\"] :is([data-deck-id], [data-kinds-preset])')].map((c) => [c.getAttribute('data-deck-id') || c.getAttribute('data-kinds-preset'), c.textContent.trim()])");
  const windowStory = await app.evalJs("[...document.querySelectorAll('[data-board-presets] [data-new-group=\"shape\"] :is([data-deck-id], [data-kinds-preset])')].map((c) => [c.getAttribute('data-deck-id') || c.getAttribute('data-kinds-preset'), (c.querySelector('b') || c).textContent.trim()])");
  await press(app, '[data-bp-mine]', 900);
  const b1 = await look(app);
  ok('B1: a Board\'s "My Presets" opens the one picker - the preset doors of that Board\'s Presets window in its order, My Presets under them and marked',
    // (the families in New's order put this Board's own first; the box keeps its order: the same five, as a set)
    !!b1 && b1.title === 'Presets' && windowDoors.length >= 5 && J([...b1.doors].sort()) === J([...windowDoors].sort()) && b1.mine && J(b1.current) === J(['mine']), J({ windowDoors, b1 }));

  before = J(await app.evalJs(ALL));
  // SUCCESSOR (FIX, Jan 1: L137 stands My Presets by the window's eight parts). The old line:
  //> await press(app, '[data-mine-door="story"]');
  await press(app, '[data-mine-door="shape"]');
  const b2 = await look(app);
  // SUCCESSOR (FIX, Jan 1: L137 stands My Presets by the window's eight parts). The old line:
  //> ok('B2: Story shows the window\'s own Story presets as cards, in its order, each with its map; Use Preset; choosing wrote nothing',
  ok('B2: Give It a Shape shows the window\'s own presets of that part as cards, in its order, each with its map; Use Preset; choosing wrote nothing',
    //> !!b2 && windowStory.length >= 3 && b2.head === 'Story' && J(b2.cards.map((c) => c.name).sort()) === J(windowStory.map(([, n]) => n).sort()) && b2.cards.every((c) => c.drawn && !!c.kind) && !!b2.sum && b2.use === 'Use Preset' && !b2.add && b2.acts === 0
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> !!b2 && windowStory.length >= 3 && b2.head === 'Give It a Shape' && J(b2.cards.map((c) => c.name).sort()) === J(windowStory.map(([, n]) => n).sort()) && b2.cards.every((c) => c.drawn && !!c.kind) && !!b2.sum && b2.use === 'Use Preset' && !b2.add && b2.acts === 0
    !!b2 && windowStory.length >= 3 && b2.head === 'Give It Shape' && J(b2.cards.map((c) => c.name).sort()) === J(windowStory.map(([, n]) => n).sort()) && b2.cards.every((c) => c.drawn && !!c.kind) && !!b2.sum && b2.use === 'Use Preset' && !b2.add && b2.acts === 0
    && J(await app.evalJs(ALL)) === before, J({ windowStory, b2 }));

  let b3 = { why: 'no door' };
  // SUCCESSOR (FIX, Jan 1: L137 stands My Presets by the window's eight parts). The old line:
  //> if (windowStory.length && b2 && b2.head === 'Story') {
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> if (windowStory.length && b2 && b2.head === 'Give It a Shape') {
  if (windowStory.length && b2 && b2.head === 'Give It Shape') {
    const [deckId, deckName] = windowStory.find(([id]) => b2.cards.length && id === 'three-act') || windowStory[0];
    const picked = await cardNamed(app, deckName);
    const used = await press(app, '[data-mine-use]', 2000);
    const here = await afterDeck(app, 'ot-board');
    const closed = !await has(app, '[data-my-presets]');
    await openWindow(app, 'ot-twin');
    //> await press(app, '[data-board-presets] [data-door="story"]');   (New's view has no door to open: every preset stands)
    const pressed = await press(app, `[data-board-presets] [data-deck-id="${deckId}"]`, 2000);
    const twin = await afterDeck(app, 'ot-twin');
    b3 = { deckId, picked, used, closed, pressed, here, twin };
  }
  ok('B3: Use Preset on one does on this Board what pressing it in the window does on its twin',
    !b3.why && b3.picked.pressed && b3.used.pressed && b3.closed && b3.pressed.pressed && (!!b3.twin.question || b3.twin.cards.length > 0) && J(b3.here) === J(b3.twin), J(b3));

  const b4box = await openBoardBox(app, 'ot-board');
  const b4door = await has(app, '[data-mine-door="guide"]');
  await shut(app);
  await openWindow(app, 'ot-board');
  //> const b4press = await press(app, '[data-board-presets] [data-door="guide"]', 900);
  const b4press = await press(app, '[data-new-window] [data-preset="help-me-choose"]', 900);
  const b4 = { box: b4box, door: b4door, guide: await has(app, '.help-panel') };
  ok('B4: the Guide has no door in this box, and still opens from its own door in the window', b4.box && !b4.door && b4press.pressed && b4.guide, J({ b4press, b4 }));

  // ---------------------------------------------------------------- the Projects guide
  await openProjectGuide(app);
  const answers = await app.evalJs("[...document.querySelectorAll('[data-guide] [data-guide-option]')].length");
  // SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?; My Presets has its door there). The old line, verbatim:
  //> await press(app, '[data-guide-mine]', 900);
  await press(app, '[data-guide-close]', 600); await press(app, '[data-project-new] [data-new-mine]', 900);
  const r1 = await look(app);
  ok('R1: the Projects guide\'s "My Presets" opens the one picker - the guide\'s first answers down the left, then Guide, My Presets under them and marked',
    // SUPERSEDED (PRESETS-B, Dec 25: "Guide" is "Not Sure?" in My Presets’ column, one name for one thing (Fable, 11:09 am)). As it stood:
    //> !!r1 && r1.title === 'Presets' && answers >= 6 && r1.doors.length >= answers + 1 && r1.doors[0] === 'Worldbuilding' && r1.doors.includes('Research') && r1.doors[r1.doors.length - 1] === 'Guide' && r1.mine && J(r1.current) === J(['mine']), J({ answers, r1 }));
    !!r1 && r1.title === 'Presets' && answers >= 6 && r1.doors.length >= answers + 1 && r1.doors[0] === 'Worldbuilding' && r1.doors.includes('Research') && r1.doors[r1.doors.length - 1] === 'Not Sure?' && r1.mine && J(r1.current) === J(['mine']), J({ answers, r1 }));

  before = J(await app.evalJs(ALL));
  await press(app, '[data-mine-door="research"]');
  const r2 = await look(app);
  ok('R2: Research shows the Project types behind that answer as cards, each saying its Pages and Boards; Start Project; choosing wrote nothing',
    // SUPERSEDED (PRESETS-B, Dec 26: the everyday ten, and Research's Term Paper and Research Study; Fable, Dec 26). As it stood:
    //> !!r2 && r2.head === 'Research' && r2.cards.length === 4 && r2.cards.some((c) => c.name === 'Research Paper') && r2.cards.every((c) => /^Project · (1 Page|\d+ Pages), (1 Board|\d+ Boards)$/.test(c.kind || '') && c.bars >= 1)
    !!r2 && r2.head === 'Research' && r2.cards.length === 5 && r2.cards.some((c) => c.name === 'Research Study') && r2.cards.some((c) => c.name === 'Term Paper') && r2.cards.every((c) => /^Project · (1 Page|\d+ Pages), (1 Board|\d+ Boards)$/.test(c.kind || '') && c.bars >= 1)
    && /None of your writing\.$/.test(r2.sum || '') && r2.use === 'Start Project' && !r2.add && r2.acts === 0 && J(await app.evalJs(ALL)) === before, J(r2));

  const idsBefore = (await app.evalJs(ALL)).map((e) => e.id);
  // SUPERSEDED (PRESETS-B, Dec 26: the everyday ten, and Research's Term Paper and Research Study; Fable, Dec 26). As it stood:
  //> const r3pick = await cardNamed(app, 'Research Paper');
  const r3pick = await cardNamed(app, 'Research Study');
  const r3use = await press(app, '[data-mine-use]', 2500);
  const born = (await app.evalJs(ALL)).filter((e) => !idsBefore.includes(e.id) && !e.deletedAt);
  const r3 = { closed: !await has(app, '[data-my-presets]'), boards: born.filter((e) => e.pageType === 'board').length, pages: born.filter((e) => e.pageType !== 'board').length };
  ok('R3: Start Project on Research Paper makes that Project, its Page and its two Boards', r3pick.pressed && r3use.pressed && r3.closed && r3.boards === 2 && r3.pages >= 1, J({ r3pick, r3use, r3 }));

  await openProjectBox(app);
  const r4press = await press(app, '[data-mine-door="guide"]', 900);
  const r4 = { closed: !await has(app, '[data-my-presets]'), guide: await has(app, '[data-guide][data-guide-kind-of="projects"]') };
  ok('R4: Guide closes the box and opens the Projects guide', r4press.pressed && r4.closed && r4.guide, J({ r4press, r4 }));

  return checks;
});

const passed = checks.filter((c) => c.pass).length;
console.log(checks.length && passed === checks.length ? `\nMY-PRESETS-OTHER-PICKERS VERIFY: PASS (${checks.length} checks)` : `\nMY-PRESETS-OTHER-PICKERS VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(checks.length && passed === checks.length ? 0 : 1);
