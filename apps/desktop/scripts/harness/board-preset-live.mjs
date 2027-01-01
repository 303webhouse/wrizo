// BOARD PRESETS ON SCREEN (PRESETS-B; Fable, Dec 10, 11:30 am: GO on the plan's nine lines; a Card's first line is kept only where she ticks it, all unticked to start). Behind ?plans=1, Machina.
// One Board is seeded through the app's seams; everything else is done by hand on the screen.
//
// OFF   O1 switch off: a Board's menu has no "Save as Preset"
// SAVE  S1 the Board's menu offers "Save as Preset"; the box says Board, lists every Card's first line with a tick, none ticked, and waits for a name
//       S2 one tick, a name, Save: her account holds the shape with that one first line and no other word; the Board is not changed; her Page presets are not touched
// MINE  M1 New Page, My Presets: a Board card, "Board · 3 Cards", "Make Board", and Rename, Duplicate, Delete
//       M2 Rename takes Enter; Escape backs out and writes nothing
//       M3 Duplicate makes a second; Delete takes it and leaves its mark; Undo brings it back
//       M4 Make Board: a new Board under the preset's name with those lanes, Cards, kind and question, only the ticked words; she is on it, and the old one is unchanged;
//          the Back box takes her to the page she left
//       P2 the same window offers "Save as Preset" beside it: pressing it puts the window away and opens the save box, and the Board is kept
// OFF   O2 switch off: that window has neither "My Presets" nor "Save as Preset"
// PANEL P1 a Board's Presets offers My Presets with the count, Board cards alone and no New Preset; Make Board from there opens a new Board, and its Back box returns her
//
// Run (the Actions harness):  node apps/desktop/scripts/harness/board-preset-live.mjs
import { withHarness } from '../runtime-verify.mjs';
// SUPERSEDED (FIX, Dec 25: the menu review's pieces E and F - Nick's yes; the brief: "New makes a thing... My Presets lives under New"): the Pages pop-out is the one list; its door cards give way to + New,
// and My Presets is in that window. Each old line is kept verbatim (//>) with its successor.
import { newMine, newMineDoor, newHasMine, shutNew } from './one-list/doors.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);

const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, x, extra = {}) => ({ id, kind: 'text', x, y: 0.1, w: 0.24, h: 0.14, z: 1, text, updatedAt: AT, ...extra });
const BOXES = [
  card('bl-c1', 'Odrenword\nbodyword', 0.05, { color: 'b', laneId: 'bl-l1', seq: 1, cardKind: 'bl-k1', fields: { 'bl-f1': 'valueword' } }),
  card('bl-c2', 'Senaword', 0.35, { laneId: 'bl-l1', seq: 2, prompt: 'Who keeps the gate?' }),
  card('bl-c3', 'Corrowword', 0.65, { laneId: 'bl-l2', seq: 3 }),
  { id: 'bl-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, lanes: [{ id: 'bl-l1', title: 'Act One' }, { id: 'bl-l2', title: 'Act Two' }] },
  { id: 'kind-bl-k1', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id: 'bl-k1', name: 'Person', fields: [{ id: 'bl-f1', name: 'Role', type: 'text' }] } },
];
const WORDS = ['bodyword', 'valueword', 'Senaword', 'Corrowword'];

function allJs() { return "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); })()"; }
const ENTRY = (id) => `(() => (${allJs()}).find((x) => x.id === ${J(id)}) || null)()`;
// the preset facts as the device keeps them for the account
const FACT = (name) => `(() => { const raw = Object.keys(localStorage).map((k) => localStorage.getItem(k)).map((v) => { try { return JSON.parse(v); } catch { return null; } }).find((v) => v && typeof v === 'object' && v.${name}); return raw ? raw.${name} : null; })()`;
const held = async (app) => Object.entries((await app.evalJs(FACT('boardPresets'))) || {}).filter(([k]) => k !== 'at' && k !== 'fieldAt');
const live = async (app) => (await held(app)).filter(([, v]) => v);
const DOCS = "!!document.querySelector('.desk-frame-cascade-anchor .wz-reorg-docs')";

async function press(app, sel) {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return { why: 'absent' }; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no size' }; if (e.disabled) return { why: 'disabled' }; return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (!at || at.why) return at || { why: 'null' };
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(600);
  return { pressed: true };
}
const has = (app, sel) => app.evalJs(`!!document.querySelector(${J(sel)})`);
const type = async (app, text) => { for (const ch of text) { await app.typeKeys(ch); await sleep(20); } await sleep(200); };
const key = async (app, name, vk) => {
  const p = { key: name, code: name, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, ...(name === 'Enter' ? { text: '\r' } : {}) };
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', ...p });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p });
  await sleep(500);
};

async function open(app, id, plans = '1') {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs("window.wrizoTheme.set('machina')");
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting')`);
  await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow()');
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=${plans}#/page/${id}')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.board-canvas') || !!document.querySelector('.forward-only-editor')", { label: 'the surface', timeout: 20000 }).catch(() => {});
  await sleep(1200);
}
// the Board's own menu: a right-click on empty board, low and to the right of every Card
async function boardMenu(app) {
  const at = await app.evalJs("(() => { const w = document.querySelector('.board-canvas-wrap') || document.querySelector('.board-canvas'); if (!w) return null; const r = w.getBoundingClientRect(); return { x: Math.round(r.left + r.width * 0.5), y: Math.round(Math.min(r.bottom, innerHeight) - 60) }; })()");
  if (!at) return null;
  await app.mouseMove(at.x, at.y);
  await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: at.x, y: at.y, button: 'right', buttons: 2, clickCount: 1, pointerType: 'mouse' });
  await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: at.x, y: at.y, button: 'right', buttons: 0, clickCount: 1, pointerType: 'mouse' });
  await sleep(500);
  return app.evalJs("(() => { const m = document.querySelector('.wz-ctx'); return m ? [...m.querySelectorAll('.wz-ctx-item')].map((c) => c.textContent.trim()) : null; })()");
}
const pickItem = async (app, label) => { const hit = await app.evalJs(`(() => { const b = [...document.querySelectorAll('.wz-ctx-item')].find((x) => x.textContent.trim() === ${J(label)}); if (!b) return false; b.click(); return true; })()`); await sleep(700); return hit; };
const openDocs = async (app) => { if (!await app.evalJs(DOCS)) { await app.evalJs("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(800); } return app.evalJs(DOCS); };
//> const openMine = async (app) => { await open(app, 'bl-loose'); await openDocs(app); await press(app, '[data-new-kind="mine"]'); };
const openMine = async (app) => { await open(app, 'bl-loose'); await openDocs(app); await newMine(app); };
const BOX = `(() => { const d = document.querySelector('[data-my-presets]'); if (!d) return null; const t = (e) => (e ? e.textContent.trim() : null);
  return { cards: [...d.querySelectorAll('[data-mine-card]')].map((c) => [t(c.querySelector('.wz-mine-name')), t(c.querySelector('[data-mine-kind]')), c.hasAttribute('data-mine-board'), c.getAttribute('data-mine-card')]),
    use: t(d.querySelector('[data-mine-use]')), sum: t(d.querySelector('[data-mine-sum]')), acts: [...d.querySelectorAll('.wz-mine-act')].map((a) => a.getAttribute('aria-label')), neu: !!d.querySelector('[data-mine-new]') }; })()`;
// a Board's own Presets window, from its Tools ("From a Preset")
async function openPresets(app, plans = '1') {
  await open(app, 'bl-board', plans);
  if ((await app.evalJs("document.querySelector('.show-as-btn[aria-pressed=\"true\"]')?.getAttribute('data-view') || 'open'")) !== 'open') { await press(app, '.show-as-btn[data-view="open"]'); await open(app, 'bl-board', plans); }
  // SUPERSEDED (Dec 25, piece H: a Board's side handles are gone; its tools are the squares on its edges, its other views and its filter stand under More), verbatim:
  //> if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press(app, '.wz-sliver-grip');
  //> await app.evalJs("(() => { const b = [...document.querySelectorAll('.wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/i.test(x.textContent || '')); b?.setAttribute('data-bl-presets', ''); return null; })()");
  //> await press(app, '[data-bl-presets]');
  await press(app, '[data-board-edge="preset"]');
}
const boardsNow = async (app) => (await app.evalJs(allJs())).filter((e) => e.pageType === 'board' && !e.deletedAt);

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-done', '1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await app.evalJs(`(() => { const W = window;
    W.wrizoCreateJournalPage({ id: 'bl-board', text: 'Kingdom', pageType: 'board', boxes: ${J(BOXES)}, createdAt: '${AT}', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'bl-loose', text: 'A loose page', createdAt: '${AT}', source: 'page', origin: 'loose' });
    W.wrizoFlushNow(); return null; })()`);

  // ---------------------------------------------------------------- switch off
  await open(app, 'bl-board', '0');
  const off = await boardMenu(app);
  ok('O1: switch OFF - a Board\'s menu has no "Save as Preset"', !!off && off.length > 0 && !off.includes('Save as Preset'), J(off));

  // ---------------------------------------------------------------- save
  await open(app, 'bl-board');
  const was = J((await app.evalJs(ENTRY('bl-board')))?.boxes);
  const menu = await boardMenu(app);
  await pickItem(app, 'Save as Preset');
  const s1 = await app.evalJs(`(() => { const d = document.querySelector('[data-save-board-preset]'); if (!d) return null; return { kind: d.querySelector('[data-sap-kind]')?.textContent.trim(), lines: [...d.querySelectorAll('[data-sap-line]')].map((l) => l.querySelector('.wz-pfs-name')?.textContent), ticks: [...d.querySelectorAll('[data-sap-tick]')].map((i) => i.checked), save: !!d.querySelector('[data-save-preset-save]')?.disabled, focus: document.activeElement === d.querySelector('[data-sap-name]'), name: d.querySelector('[data-sap-name]')?.value ?? '', all: (() => { const i = d.querySelector('[data-sap-name]'); return !!i && i.selectionStart === 0 && i.selectionEnd === i.value.length; })() }; })()`);
  // SUCCESSOR (Fable, Dec 30: since Dec 27 the box comes with the Board's own name filled in and chosen, there to keep or to type over). As it stood, verbatim:
  //> ok('S1: the Board\'s menu offers "Save as Preset"; the box says Board, lists every first line with a tick, none ticked, and waits for a name',
  //>   !!menu && menu.includes('Save as Preset') && !!s1 && s1.kind.toLowerCase() === 'board' && J(s1.lines) === J(['Odrenword', 'Senaword', 'Corrowword']) && J(s1.ticks) === J([false, false, false]) && s1.save && s1.focus, J({ menu, s1 }));
  ok('S1 [successor]: the Board\'s menu offers "Save as Preset"; the box says Board, lists every first line with a tick, none ticked, and its name is the Board\'s, chosen, so that one keeps it or types over it',
    !!menu && menu.includes('Save as Preset') && !!s1 && s1.kind.toLowerCase() === 'board' && J(s1.lines) === J(['Odrenword', 'Senaword', 'Corrowword']) && J(s1.ticks) === J([false, false, false]) && !s1.save && s1.focus && s1.name.trim().length > 0 && s1.all, J({ menu, s1 }));

  await type(app, 'Kingdom Starter');
  await press(app, '[data-save-board-preset] [data-sap-line]:nth-of-type(1) [data-sap-tick]');
  await press(app, '[data-save-preset-save]');
  await sleep(600);
  const one = await live(app);
  const p = one[0]?.[1];
  const after = J((await app.evalJs(ENTRY('bl-board')))?.boxes);
  ok('S2: her account holds the shape with the one ticked line and no other word; the Board is unchanged; no Page preset is written',
    one.length === 1 && p.name === 'Kingdom Starter' && p.kind === 'board' && J(p.lanes) === J(['Act One', 'Act Two']) && p.cards.length === 3 && p.cards[0].title === 'Odrenword' && p.cards.filter((c) => c.title).length === 1
    && WORDS.every((w) => !J(p).includes(w)) && p.cards[1].ask === 'Who keeps the gate?' && p.kinds[0]?.name === 'Person' && after === was && !(await app.evalJs(FACT('presets'))) && !await has(app, '[data-save-board-preset]'),
    J({ one, same: after === was }));

  // ---------------------------------------------------------------- My Presets
  await openMine(app);
  const m1 = await app.evalJs(BOX);
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('M1: New Page, My Presets: a Board card, "Board · 3 Cards", "Make Board", with Rename, Duplicate and Delete',
  ok('M1: New Page, My Presets: a Board card, "Board · 3 Notes", "Make Board", with Rename, Duplicate and Delete',
    //> !!m1 && m1.cards.length === 1 && J(m1.cards[0].slice(0, 3)) === J(['Kingdom Starter', 'Board · 3 Cards', true]) && m1.use === 'Make Board'
    !!m1 && m1.cards.length === 1 && J(m1.cards[0].slice(0, 3)) === J(['Kingdom Starter', 'Board · 3 Notes', true]) && m1.use === 'Make Board'
    // [WHAT'S IN IT, Fable Dec 10 11:29 pm: a fourth button; SUCCESSOR below] && J(m1.acts) === J(['Rename “Kingdom Starter”', 'Duplicate “Kingdom Starter”', 'Delete “Kingdom Starter”']) && /1 first line of yours/.test(m1.sum || ''), J(m1));
    // PARKED (PRESETS-B, Dec 24: Save as File beside Duplicate on a preset card; Fable, wave four 5.3). The former line, verbatim:
    //>&& J(m1.acts) === J(['What’s in “Kingdom Starter”', 'Rename “Kingdom Starter”', 'Duplicate “Kingdom Starter”', 'Delete “Kingdom Starter”']) && /1 first line of yours/.test(m1.sum || ''), J(m1));
    && J(m1.acts) === J(['What’s in “Kingdom Starter”', 'Rename “Kingdom Starter”', 'Save “Kingdom Starter” as a File', 'Duplicate “Kingdom Starter”', 'Delete “Kingdom Starter”']) && /1 first line of yours/.test(m1.sum || ''), J(m1));

  await press(app, '[data-mine-rename]'); await app.evalJs("document.querySelector('[data-mine-rename-field]')?.select(); null"); await type(app, 'Realm'); await key(app, 'Enter', 13);
  const named = (await live(app))[0]?.[1].name;
  await press(app, '[data-mine-rename]'); await app.evalJs("document.querySelector('[data-mine-rename-field]')?.select(); null"); await type(app, 'Nope'); await key(app, 'Escape', 27);
  const backed = (await live(app))[0]?.[1].name;
  ok('M2: Rename takes Enter; Escape backs out, writes nothing and leaves the box open', named === 'Realm' && backed === 'Realm' && await has(app, '[data-my-presets]') && !await has(app, '[data-mine-rename-field]'), J({ named, backed }));

  await press(app, '[data-mine-copy]');
  const two = (await live(app)).map(([, v]) => v.name).sort();
  await press(app, '[data-mine-delete]');
  const marked = await held(app);
  await press(app, '[data-mine-undo]');
  const back = (await live(app)).map(([, v]) => v.name).sort();
  ok('M3: Duplicate makes a second; Delete takes it and leaves its mark; Undo brings it back',
    J(two) === J(['Realm', 'Realm (copy)']) && marked.length === 2 && marked.filter(([, v]) => v === null).length === 1 && J(back) === J(two), J({ two, marked: marked.map(([, v]) => v && v.name), back }));

  const before = (await boardsNow(app)).map((e) => e.id);
  await press(app, '[data-mine-card]:nth-of-type(1)');
  const pickedName = await app.evalJs("document.querySelector('[data-mine-card][aria-pressed=\"true\"] .wz-mine-name')?.textContent || null");
  await press(app, '[data-mine-use]'); await sleep(1500);
  const fresh = (await boardsNow(app)).filter((e) => !before.includes(e.id));
  const made = fresh[0];
  const cards = (made?.boxes || []).filter((b) => b.kind === 'text');
  const meta = (made?.boxes || []).find((b) => b.kind === 'board-meta');
  const def = (made?.boxes || []).find((b) => b.cardKindDef)?.cardKindDef;
  const hash = await app.evalJs('location.hash');
  const way = await app.evalJs("document.querySelector('[data-back-box]')?.textContent.trim() || null");
  await press(app, '[data-back-box]'); await sleep(900);
  const returned = await app.evalJs('location.hash');
  ok('M4: Make Board: a new Board under the preset\'s name with those lanes, Cards, kind and question and only the ticked words; she is on it; the old one is unchanged; Back returns her',
    /Back to A loose page/.test(way || '') && returned.includes('bl-loose') && fresh.length === 1 && made.text === pickedName && cards.length === 3 && J(cards.map((c) => c.text)) === J(['Odrenword', '', '']) && J(meta?.lanes.map((l) => l.title)) === J(['Act One', 'Act Two'])
    && def?.name === 'Person' && cards[0].cardKind === def.id && cards[1].prompt === 'Who keeps the gate?' && !J(made.boxes).includes('bl-') && hash.includes(made.id) && J((await app.evalJs(ENTRY('bl-board')))?.boxes) === was,
    J({ n: fresh.length, way, returned, name: made?.text, pickedName, cards, meta, def, hash }));

  // ---------------------------------------------------------------- the Board's own Presets
  await openPresets(app);
  // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
  //> const door = await app.evalJs("document.querySelector('.deck-wizard-dialog [data-bp-mine]')?.textContent || null");
  const door = await app.evalJs("document.querySelector('[data-new-window][data-view=board] [data-bp-mine]')?.textContent || null");
  await press(app, '[data-bp-mine]');
  const p1 = await app.evalJs(BOX);
  const before2 = (await boardsNow(app)).map((e) => e.id);
  await press(app, '[data-mine-use]'); await sleep(1500);
  const fresh2 = (await boardsNow(app)).filter((e) => !before2.includes(e.id));
  const landed = await app.evalJs("({ hash: location.hash, way: document.querySelector('[data-back-box]')?.textContent.trim() || null })");
  await press(app, '[data-back-box]'); await sleep(900);
  const home = await app.evalJs('location.hash');
  ok('P1: a Board\'s Presets offers My Presets with the count; Board cards alone and no New Preset; Make Board opens a new Board and its Back box returns her',
    /My Presets\s*2/.test(door || '') && !!p1 && p1.cards.length === 2 && p1.cards.every((c) => c[2]) && !p1.neu && p1.use === 'Make Board' && fresh2.length === 1 && landed.hash.includes(fresh2[0].id) && /Back to Kingdom/.test(landed.way || '') && home.includes('bl-board'), J({ door, p1, n: fresh2.length, landed, home }));

  await openPresets(app);
  // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
  //> const word = await app.evalJs("document.querySelector('.deck-wizard-dialog [data-bp-save]')?.textContent.trim() || null");
  const word = await app.evalJs("document.querySelector('[data-new-window][data-view=board] [data-bp-save]')?.textContent.trim() || null");
  const had = (await live(app)).length;
  await press(app, '[data-bp-save]');
  // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
  //> const box = await app.evalJs("(() => ({ kind: document.querySelector('[data-save-board-preset] [data-sap-kind]')?.textContent.trim() || null, window: !!document.querySelector('.deck-wizard-dialog') }))()");
  const box = await app.evalJs("(() => ({ kind: document.querySelector('[data-save-board-preset] [data-sap-kind]')?.textContent.trim() || null, window: !!document.querySelector('[data-new-window][data-view=board]') }))()");
  await type(app, 'From the window'); await press(app, '[data-save-preset-save]'); await sleep(600);
  const now = (await live(app)).map(([, v]) => v.name);
  ok('P2: the Board\'s Presets offers "Save as Preset"; it puts the window away, opens the save box, and the preset is saved',
    word === 'Save as Preset' && (box.kind || '').toLowerCase() === 'board' && !box.window && now.length === had + 1 && now.includes('From the window'), J({ word, box, had, now }));

  await openPresets(app, '0');
  // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
  //> const o2 = await app.evalJs("({ window: !!document.querySelector('.deck-wizard-dialog'), mine: !!document.querySelector('[data-bp-mine]'), save: !!document.querySelector('[data-bp-save]') })");
  const o2 = await app.evalJs("({ window: !!document.querySelector('[data-new-window][data-view=board]'), mine: !!document.querySelector('[data-bp-mine]'), save: !!document.querySelector('[data-bp-save]') })");
  ok('O2: switch OFF - a Board\'s Presets has neither "My Presets" nor "Save as Preset"', o2.window && !o2.mine && !o2.save, J(o2));

  // WHAT THE OTHER VIEWS DO TODAY (a note, not a verdict): on an empty Board shown as Storyboard, press its own "From a Preset"
  await app.evalJs(`(() => { window.wrizoCreateJournalPage({ id: 'bl-empty', text: 'Empty', pageType: 'board', boxes: [{ id: 'bl-em', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'storyboard', updatedAt: '${AT}' }], createdAt: '${AT}', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); return null; })()`);
  await open(app, 'bl-empty');
  const view = await app.evalJs("document.querySelector('.show-as-btn[aria-pressed=\"true\"]')?.getAttribute('data-view') || null");
  const pressed = await app.evalJs("(() => { const b = [...document.querySelectorAll('button')].find((x) => /From a (Preset|deck)/i.test(x.textContent || '') && x.getBoundingClientRect().width > 0); if (!b) return null; const w = b.className; b.click(); return w || 'button'; })()");
  await sleep(900);
  console.log(`NOTE other views: view=${view} door=${pressed} window=${await has(app, '.deck-wizard-dialog')}`);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nBOARD-PRESET-LIVE VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
