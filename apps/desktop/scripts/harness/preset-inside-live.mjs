// "WHAT’S IN IT" (PRESETS-B; Fable, Dec 10, 11:29 pm: GO). Under ?plans=1, Machina. A Board or Project card of My Presets opens and shows what the preset holds. Read only: nothing is saved.
//
// I1  a Board and a Project card carry the "What’s in" button (an icon, named for the preset); a Page card does not (its editor already shows it)
// I2  a Project: EVERY word the preset holds is on the screen (names, Sections, Plan rows and questions, lanes, kinds and fields, kept first lines, box letters), and no Card body
// I3  a Project saved with nothing ticked: none of the unticked first lines, and the Cards with no words counted
// I4  a Board: lanes, kinds and fields, the ticked line only, the question under a blank Card
// I5  read only: nothing to type in; her preferences and her work unchanged; Escape closes this box alone and focus returns to the button
//
// Run (the Actions harness):  node apps/desktop/scripts/harness/preset-inside-live.mjs
import { withHarness } from '../runtime-verify.mjs';
// SUPERSEDED (FIX, Dec 25: the menu review's pieces E and F - Nick's yes; the brief: "New makes a thing... My Presets lives under New"): the Pages pop-out is the one list; its door cards give way to + New,
// and My Presets is in that window. Each old line is kept verbatim (//>) with its successor.
import { newMine, newMineDoor, newHasMine, shutNew } from './one-list/doors.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 1400)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);

function allJs(key) { return `(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('${key}') || '[]'); })()`; }
const entries = (app) => app.evalJs(allJs('writer-studio-journal-entries'));
const FACT = (name) => `(() => { const raw = Object.keys(localStorage).map((k) => localStorage.getItem(k)).map((v) => { try { return JSON.parse(v); } catch { return null; } }).find((v) => v && typeof v === 'object' && v.${name}); return raw ? raw.${name} : null; })()`;
const heldProjects = async (app) => Object.entries((await app.evalJs(FACT('projectPresets'))) || {}).filter(([k]) => k !== 'at' && k !== 'fieldAt');
const liveProjects = async (app) => (await heldProjects(app)).filter(([, v]) => v);
function drawers(app) { return app.evalJs("window.wrizoProjectPresets ? window.wrizoProjectPresets.drawers() : []"); }

async function press(app, sel, wait = 600) {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return { why: 'absent' }; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no box' }; return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (!at || at.why) return at || { why: 'null' };
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
  return { pressed: true };
}
const has = (app, sel) => app.evalJs(`!!document.querySelector(${J(sel)})`);
const text = (app, sel) => app.evalJs(`document.querySelector(${J(sel)})?.textContent.trim() || null`);
const type = async (app, words) => { for (const ch of words) { await app.typeKeys(ch); await sleep(20); } await sleep(200); };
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
  await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await sleep(1200);
}
const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, x, extra = {}) => ({ id, kind: 'text', x, y: 0.1, w: 0.22, h: 0.14, z: 1, text, updatedAt: AT, ...extra });
const meta = (id, lanes, extra = {}) => ({ id, kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, lanes, ...extra });
const kindDef = (id, name, field) => ({ id: `def-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields: [{ id: `${id}-f`, name: field, type: 'text' }] } });
const BEATS = [card('pi-r1', 'Inciting turn', 0.05, { seq: 1 }), card('pi-r2', 'Climax turn', 0.35, { seq: 2, planHint: 'What breaks?' })];
const MAP = [
  card('pi-m1', 'Harrowword\nmapbodyword', 0.02, { color: 'b', laneId: 'pi-l1', seq: 1, cardKind: 'person' }),
  card('pi-m2', 'Vexword', 0.27, { laneId: 'pi-l1', seq: 2 }),
  card('pi-m3', '', 0.52, { laneId: 'pi-l1', seq: 3, prompt: 'Who lives here?' }),
  card('pi-m4', '', 0.76, { laneId: 'pi-l1', seq: 4 }),
  meta('pi-meta', [{ id: 'pi-l1', title: 'Northlane' }]), kindDef('person', 'Person', 'Rolefield'),
];
const COURT = [
  card('pi-c1', 'Odrenword\nodrenbodyword', 0.02, { laneId: 'pi-cl', seq: 1, cardKind: 'guild' }),
  card('pi-c2', 'Ilseword', 0.27, { laneId: 'pi-cl', seq: 2 }),
  card('pi-c3', '', 0.52, { laneId: 'pi-cl', seq: 3, prompt: 'What do they owe?' }),
  meta('pi-cmeta', [{ id: 'pi-cl', title: 'Courtlane' }]), kindDef('guild', 'Guild', 'Oathfield'),
];

const clickRail = async (app, category, panel) => { if (!(await has(app, panel))) await press(app, `[data-reorg-rail] [data-category=${category}]`, 800); };
//> const myProjects = async (app) => { await open(app, 'pi-loose'); await clickRail(app, 'reorg-projects', '.wz-reorg-projects'); await press(app, '.wz-reorg-projects [data-new="project"]'); await press(app, '[data-guide-mine]'); };
// SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?; My Presets has its door there). The old line, verbatim:
//> const myProjects = async (app) => { await open(app, 'pi-loose'); await clickRail(app, 'reorg-projects', '.wz-reorg-projects'); await press(app, '[data-onelist] [data-new="project"]'); await press(app, '[data-guide-mine]'); };
const myProjects = async (app) => { await open(app, 'pi-loose'); await clickRail(app, 'reorg-projects', '.wz-reorg-projects'); await press(app, '[data-onelist] [data-new="project"]'); await press(app, '[data-project-new] [data-new-mine]'); };
//> const myBoards = async (app) => { await open(app, 'pi-loose'); await app.evalJs("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(900); await press(app, '[data-new-kind="mine"]'); };
const myBoards = async (app) => { await open(app, 'pi-loose'); await app.evalJs("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(900); await newMine(app); };
// pick a card by its name, then read its buttons
async function pick(app, name) {
  await app.evalJs(`(() => { const c = [...document.querySelectorAll('[data-mine-card]')].find((x) => x.querySelector('.wz-mine-name')?.textContent.trim() === ${J(name)}); c?.click(); return null; })()`);
  await sleep(400);
  return app.evalJs(`(() => ({ acts: [...document.querySelectorAll('.wz-mine-act')].map((a) => a.getAttribute('aria-label')), inside: !!document.querySelector('[data-mine-inside]'), icon: !!document.querySelector('[data-mine-inside] svg'), words: document.querySelector('[data-mine-inside]')?.textContent.trim() ?? null }))()`);
}
const VIEW = `(() => { const d = document.querySelector('[data-preset-inside]'); if (!d) return null;
  return { text: d.innerText.replace(/\\s+/g, ' '), fields: d.querySelectorAll('input, textarea, select, [contenteditable="true"]').length }; })()`;
const openView = async (app) => { await press(app, '[data-mine-inside]', 700); return app.evalJs(VIEW); };
// every word of hers a preset holds, whatever its shape
function wordsOf(p) {
  const boards = p.boards || (p.cards ? [p] : []);
  return [p.name, p.box?.letters, ...(p.pages || []).flatMap((g) => [g.name, ...g.sections.map((s) => s.name), ...g.rows.flatMap((r) => [r.name, r.ask])]),
    ...boards.flatMap((b) => [b.name, ...b.lanes, ...b.kinds.flatMap((k) => [k.name, ...k.fields.map((f) => f.name)]), ...b.cards.flatMap((c) => [c.title, c.ask, c.hint])])].filter(Boolean);
}
const missing = (view, words) => words.filter((w) => !(view?.text || '').toLowerCase().includes(w.toLowerCase()));

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-done', '1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  const drawerId = await app.evalJs(`(() => { const W = window;
    const d = W.wrizoCreateDrawer('Kingdom');
    const saga = W.wrizoCreateBinder('Saga Draft', undefined, d.id);
    const raw = W.wrizoCreateBinder('Gribbleword begins it', undefined, d.id);
    const maps = W.wrizoCreateBinder('Maps', undefined, d.id);
    const page = (id, projectId, words, order) => W.wrizoCreateJournalPage({ id, projectId, text: words, createdAt: '${AT}', source: 'page', origin: 'project', orderIndex: order });
    page('pi-s1', saga.id, 'Zorbword opens the first part', 0);
    page('pi-s2', saga.id, 'Quillword opens the second', 1);
    page('pi-g1', raw.id, 'Gribbleword begins it', 0);
    W.wrizoCreateJournalPage({ id: 'pi-beats', projectId: null, text: 'Beats', pageType: 'board', boxes: ${J(BEATS)}, createdAt: '${AT}', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'pi-map', projectId: maps.id, text: 'World Map', pageType: 'board', boxes: ${J(MAP)}, createdAt: '${AT}', source: 'page', origin: 'project' });
    W.wrizoCreateJournalPage({ id: 'pi-court', text: 'The Court', pageType: 'board', boxes: ${J(COURT)}, createdAt: '${AT}', source: 'page', origin: 'loose' });
    const s1 = W.wrizoPatchEntry('pi-s1', { planBoardId: 'pi-beats' });
    W.wrizoPatchEntry('pi-s1', { pageSettings: { ...(s1.pageSettings || {}), name: 'Part One' } });
    W.wrizoAddPageLink('pi-s1', { bEntryId: 'pi-map' });
    W.wrizoCreateJournalPage({ id: 'pi-loose', text: 'A loose page', createdAt: '${AT}', source: 'page', origin: 'loose' });
    W.wrizoFlushNow(); return d.id; })()`);

  // her presets: a Project with every line ticked, one with none, a Board with one line ticked (through its own menu), and a Page
  await open(app, 'pi-s1');
  await app.evalJs(`(() => { const S = window.wrizoProjectPresets; if (!S) return null; S.save(${J(drawerId)}, 'Kingdom Starter', true); S.save(${J(drawerId)}, 'Bare Starter', false); window.wrizoMyPresets.save('pi-s1', 'Weekly Column'); return null; })()`);
  await open(app, 'pi-court');
  await app.evalJs("window.__pi = null; null");
  const at = await app.evalJs("(() => { const w = document.querySelector('.board-canvas-wrap') || document.querySelector('.board-canvas'); if (!w) return null; const r = w.getBoundingClientRect(); return { x: Math.round(r.left + r.width * 0.5), y: Math.round(Math.min(r.bottom, innerHeight) - 60) }; })()");
  if (at) {
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: at.x, y: at.y, button: 'right', buttons: 2, clickCount: 1, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: at.x, y: at.y, button: 'right', buttons: 0, clickCount: 1, pointerType: 'mouse' });
    await sleep(500);
    await app.evalJs("[...document.querySelectorAll('.wz-ctx-item')].find((x) => x.textContent.trim() === 'Save as Preset')?.click(); null");
    await sleep(700);
    // (Fable, Dec 30: Save as My Preset comes with the Page's own name filled in since Dec 27, there to keep or to type over; so it is chosen first, as a hand would)
    //> await press(app, '[data-sap-name]'); await type(app, 'Court Starter');
    await press(app, '[data-sap-name]'); await app.evalJs("document.querySelector('[data-sap-name]').select(); null"); await type(app, 'Court Starter');
    await press(app, '[data-sap-line]:nth-of-type(1) [data-sap-tick]');
    await press(app, '[data-save-preset-save]', 900);
  }
  const kept = await app.evalJs(`(() => { window.wrizoFlushNow(); return null; })()`).then(async () => ({
    projects: (await liveProjects(app)).map(([, v]) => v),
    boards: Object.entries((await app.evalJs(FACT('boardPresets'))) || {}).filter(([k, v]) => k !== 'at' && k !== 'fieldAt' && v).map(([, v]) => v),
  }));
  const named = (list, name) => list.find((p) => p.name === name) || null;
  const king = named(kept.projects, 'Kingdom Starter'), bare = named(kept.projects, 'Bare Starter'), court = named(kept.boards, 'Court Starter');

  // ---------------------------------------------------------------- the button
  await myBoards(app);
  const onBoard = await pick(app, 'Court Starter');
  const onPage = await pick(app, 'Weekly Column');
  await myProjects(app);
  const onProject = await pick(app, 'Kingdom Starter');
  ok('I1: Board and Project cards carry the "What’s in" icon button, named for the preset; a Page card does not',
    // PARKED (PRESETS-B, Dec 24: Save as File beside Duplicate on a preset card; Fable, wave four 5.3). The former line, verbatim:
    //>onBoard.inside && onBoard.icon && onBoard.words === '' && onBoard.acts[0] === 'What’s in “Court Starter”' && !onPage.inside && onPage.acts.length === 3
    onBoard.inside && onBoard.icon && onBoard.words === '' && onBoard.acts[0] === 'What’s in “Court Starter”' && !onPage.inside && onPage.acts.length === 4
    && onProject.inside && onProject.acts[0] === 'What’s in “Kingdom Starter”', J({ onBoard, onPage, onProject }));

  // ---------------------------------------------------------------- the Project, all ticked
  const before = J([await app.evalJs(FACT('projectPresets')), await app.evalJs(FACT('boardPresets')), (await entries(app)).map((e) => [e.id, e.text, e.boxes, e.pageLinks, e.planBoardId, e.projectId])]);
  const full = await openView(app);
  ok('I2: a Project: every word the preset holds is on the screen, with no Card body',
    !!full && !!king && wordsOf(king).length >= 12 && missing(full, wordsOf(king)).length === 0 && /project · 2 pages, 1 board/i.test(full.text) && /Page with no name/i.test(full.text) && !/mapbodyword|Zorbword|Quillword/i.test(full.text),
    J({ words: king && wordsOf(king).length, missing: king && missing(full, wordsOf(king)), text: full && full.text.slice(0, 700) }));
  const typed = full ? full.fields : null;
  await key(app, 'Escape', 27);
  const after = await app.evalJs(`({ view: !!document.querySelector('[data-preset-inside]'), picker: !!document.querySelector('[data-my-presets]'), focus: document.activeElement?.hasAttribute('data-mine-inside') || false })`);
  const unchanged = J([await app.evalJs(FACT('projectPresets')), await app.evalJs(FACT('boardPresets')), (await entries(app)).map((e) => [e.id, e.text, e.boxes, e.pageLinks, e.planBoardId, e.projectId])]) === before;

  // ---------------------------------------------------------------- nothing ticked
  await pick(app, 'Bare Starter');
  const none = await openView(app);
  ok('I3: nothing ticked: no unticked first line, and the Cards with no words counted',
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> !!none && !!bare && missing(none, wordsOf(bare)).length === 0 && !/Harrowword|Vexword|mapbodyword/i.test(none.text) && /3 Cards with no words/i.test(none.text),
    !!none && !!bare && missing(none, wordsOf(bare)).length === 0 && !/Harrowword|Vexword|mapbodyword/i.test(none.text) && /3 Notes with no words/i.test(none.text),
    J({ text: none && none.text.slice(0, 700) }));
  await key(app, 'Escape', 27);

  // ---------------------------------------------------------------- the Board
  await myBoards(app);
  await pick(app, 'Court Starter');
  const board = await openView(app);
  ok('I4: a Board: lanes, kinds and fields, the ticked line only, the question under a blank Card',
    !!board && !!court && missing(board, wordsOf(court)).length === 0 && /Odrenword/.test(board.text) && !/Ilseword|odrenbodyword/i.test(board.text) && /Courtlane/i.test(board.text) && /Oathfield/i.test(board.text) && /What do they owe\?/.test(board.text),
    J({ missing: court && missing(board, wordsOf(court)), text: board && board.text.slice(0, 700) }));
  await press(app, '[data-preset-inside] [data-inside-close]', 500);
  const shut = await app.evalJs("({ view: !!document.querySelector('[data-preset-inside]'), picker: !!document.querySelector('[data-my-presets]') })");
  ok('I5: read only: nothing to type in, nothing changed; Escape or Close shuts this box alone and focus returns to the button',
    typed === 0 && unchanged && !after.view && after.picker && after.focus && !shut.view && shut.picker, J({ typed, unchanged, after, shut }));
}, { timeout: 240000 });

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nPRESET-INSIDE-LIVE VERIFY: ${failed || !checks.length ? 'FAIL' : 'PASS'}${failed ? ` - ${failed}/${checks.length} failed` : ` (${checks.length} checks)`}`);
process.exit(failed || !checks.length ? 1 : 0);
