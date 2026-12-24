// THE WORLD ROOM, TIP 1 (PRESETS-B; Fable, Dec 23; world-room-build-brief-dec23.md sections 2, 3 and 5). Machina, by real presses.
//   R1  the door: World on the rail in a Project that has one, none in a Project without, none in Arbor
//   R2  by the door: the room, her people as rows, her events under their Whens in her Board's order, the Map as a Board's canvas
//   R3  back to the same Page and caret, five screens down: by Pages → and by Esc; on that Page the same place reads World →
//   R4  nothing is saved by looking: open the room, open a Card, close it, leave - every Board byte for byte
//   R5  live both ways: a word typed in the room's Card is on its Board, and a word put on the Board shows in the room
//   R6  an empty place asks its question, and makes no Board until her first word - then exactly one
//   R7  the width it is given: three at once on a wide screen, the Map with one side at 1366, one at a time when narrow; nothing over the Map
//   R8  ▾ puts another of her Boards in a place for this visit, says so, and the next visit has the first again
//   R9  the split mark puts a panel's Board beside her Page, and her back on it where she was
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/world-room.mjs      WR_FRAMES=<dir> saves pictures
import fs from 'node:fs';
import path from 'node:path';
const FRAMES = process.env.WR_FRAMES || null;
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';   // the app as it ships: the harness keeps the old layout for a file that does not ask
const { withHarness } = await import('../runtime-verify.mjs');
const WANT = 23;

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const waitSoft = async (expr, label) => { try { await app.waitFor(expr, { label, timeout: 12000 }); return true; } catch { return false; } };
  const click = async (sel) => { const p = await q(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(700); return true; };
  const esc = async () => { await app.key('Escape'); await sleep(900); };
  const text = (sel) => q(`[...document.querySelectorAll(${J(sel)})].map((e) => e.textContent.replace(/\\s+/g, ' ').trim())`);
  // what is STORED (read only), after a flush
  const boards = () => q("(() => { window.wrizoFlushNow(); return JSON.stringify(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType === 'board').map((e) => ({ id: e.id, text: e.text, boxes: e.boxes }))); })()");

  const T = '2026-04-01T00:00:00.000Z';
  const card = (id, words, extra = {}) => ({ id, kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1, text: words, updatedAt: T, ...extra });
  const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
  const mapMeta = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: T };
  const PERSON = def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }]);
  const EVENT = def('event', 'Event', [{ id: 'when', name: 'When', type: 'text' }]);
  const P = (id, words, y) => card(id, words, { cardKind: 'person', y });
  const E = (id, words, y, when) => card(id, words, { cardKind: 'event', y, ...(when ? { fields: { when } } : {}) });
  const LONG = Array.from({ length: 220 }, (_, i) => `Line ${i + 1} of the harbour book, counted twice.`).join('\n');

  const seed = async (theme) => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await app.reload();
    await waitSoft("!!document.querySelector('.wz-arrival')", 'front door');
    await waitSoft("!document.querySelector('.wz-splash')", 'splash gone');
    await q(`window.wrizoTheme.set('${theme}'); null`);
    await sleep(400);
    await q(`(() => {
      const make = (drawer, title, list) => { const set = window.wrizoCreateProject(title, 'creative'); window.wrizoSetProjectDrawer(set.id, drawer.id); for (const e of list) window.wrizoCreateJournalPage({ ...e, projectId: set.id, createdAt: '${T}', origin: 'project', source: 'page' }); };
      const road = window.wrizoCreateDrawer('The Salt Road'), bare = window.wrizoCreateDrawer('Letters'), half = window.wrizoCreateDrawer('New Land');
      make(road, 'Chapters', [{ id: 'page-road', text: ${J(LONG)} },
        { id: 'board-cast', pageType: 'board', text: 'People', boxes: ${J([PERSON, P('maren', 'Maren Oake\nHarbourmaster. Counts every hull twice. #varn', 0.05), P('jory', 'Jory Oake\nMaren’s brother.', 0.2)])} },
        { id: 'board-time', pageType: 'board', text: 'Timeline', boxes: ${J([EVENT, E('abbey', 'The Glass Abbey is founded\nThe first ledger is begun.', 0.05, 'Ledger 371'), E('flood', 'The flood\nLow Hallow goes under.', 0.2, 'Ledger 398'), E('sluice', 'Hesper shuts the sluice', 0.35, 'Ledger 398'), E('home', 'Jory comes home', 0.5)])} },
        { id: 'board-crew', pageType: 'board', text: 'Crew', boxes: ${J([PERSON, P('bo', 'Bo Ferrow', 0.05)])} },
        { id: 'board-map', pageType: 'board', text: 'Map', boxes: ${J([mapMeta, card('varn', 'Varn', { x: 0.4, y: 0.2, w: 0.14, h: 0.08 })])} }]);
      make(bare, 'Letters', [{ id: 'page-bare', text: 'Dear Hesper.' }]);
      make(half, 'Half', [{ id: 'page-half', text: 'A land.' }, { id: 'board-half-map', pageType: 'board', text: 'Map', boxes: ${J([mapMeta])} }]);
      window.wrizoFlushNow(); return { road: road.id, bare: bare.id, half: half.id }; })()`);
    await sleep(400);
  };
  const openPage = async (id) => { await q("location.hash = '#/'"); await sleep(300); await q(`location.hash = '#/page/${id}'`); await waitSoft("!!document.querySelector('[data-reorg-rail]')", 'the Page'); await sleep(1200); };
  const caret = () => q(`(() => { const s = getSelection(); const ed = document.activeElement; if (!ed || !ed.isContentEditable || !s.rangeCount) return null; const r = document.createRange(); r.selectNodeContents(ed); r.setEnd(s.anchorNode, s.anchorOffset); return r.toString().length; })()`);
  const scroller = () => q(`(() => { const ed = document.activeElement; let n = ed; while (n && !(n.scrollHeight > n.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(n).overflowY))) n = n.parentElement; return n ? Math.round(n.scrollTop) : 0; })()`);
  const putCaretDeep = async () => {
    // five screens down: the editor's own scroller is wheeled, then a real press puts the caret on a line there
    await q(`(() => { const ed = document.querySelector('[contenteditable="true"]'); let n = ed; while (n && !(n.scrollHeight > n.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(n).overflowY))) n = n.parentElement; (n || document.scrollingElement).scrollTop = 3200; return null; })()`);
    await sleep(500);
    const p = await q(`(() => { const ed = document.querySelector('[contenteditable="true"]'); const r = ed.getBoundingClientRect(); return { x: Math.round(r.left + 120), y: Math.round(innerHeight / 2) }; })()`);
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(500);
    await app.key('ArrowRight'); await app.key('ArrowRight'); await sleep(700);
  };

  // ---- the brief's speed (section 5, 7): 60 people, 60 events and 40 places, the processor four times slower ----
  await seed('machina');
  await q(`(() => { const d = window.wrizoCreateDrawer('Crowd'); const set = window.wrizoCreateProject('Crowd', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    const C = (id, words, i, extra) => ({ id, kind: 'text', x: (i % 8) * 0.12, y: Math.floor(i / 8) * 0.09, w: 0.11, h: 0.08, z: i + 1, text: words, updatedAt: '${T}', ...extra });
    const page = (e) => window.wrizoCreateJournalPage({ ...e, projectId: set.id, createdAt: '${T}', origin: 'project', source: 'page' });
    page({ id: 'page-crowd', text: 'Many.' });
    page({ id: 'crowd-people', pageType: 'board', text: 'People', boxes: [${J(PERSON)}, ...Array.from({ length: 60 }, (_, i) => C('p' + i, 'Person ' + i + '\\nKeeps the count of hull ' + i + '. #varn', i, { cardKind: 'person' }))] });
    page({ id: 'crowd-time', pageType: 'board', text: 'Timeline', boxes: [${J(EVENT)}, ...Array.from({ length: 60 }, (_, i) => C('e' + i, 'Event ' + i + '\\nIt happened.', i, { cardKind: 'event', fields: { when: 'Ledger ' + (371 + i) } }))] });
    page({ id: 'crowd-map', pageType: 'board', text: 'Map', boxes: [${J(mapMeta)}, ...Array.from({ length: 40 }, (_, i) => C('m' + i, 'Place ' + i, i))] });
    window.wrizoFlushNow(); return null; })()`);
  await sleep(500);
  await openPage('page-crowd');
  await app.cdp('Emulation.setCPUThrottlingRate', { rate: 4 });
  await q("window.__t0 = 0; window.__t1 = 0; addEventListener('click', () => { window.__t0 = performance.now(); }, { capture: true, once: true }); new MutationObserver((_, o) => { if (document.querySelectorAll('.wz-world [data-split-box]').length >= 40) { o.disconnect(); requestAnimationFrame(() => requestAnimationFrame(() => { window.__t1 = performance.now(); })); } }).observe(document.body, { childList: true, subtree: true }); null");
  await click('[data-world-door]');
  await waitSoft('window.__t1 > 0', 'the crowd');
  let open = await q("({ ms: Math.round(window.__t1 - window.__t0), rows: document.querySelectorAll('.wz-world [data-world-card]').length })");
  await app.cdp('Emulation.setCPUThrottlingRate', { rate: 1 });
  const runs = [open.ms];
  for (let i = 0; i < 6; i += 1) {
    await click('[data-world-pages]'); await sleep(1500);
    await q("window.__t0 = 0; window.__t1 = 0; addEventListener('click', () => { window.__t0 = performance.now(); }, { capture: true, once: true }); new MutationObserver((_, o) => { if (document.querySelectorAll('.wz-world [data-split-box]').length >= 40) { o.disconnect(); requestAnimationFrame(() => requestAnimationFrame(() => { window.__t1 = performance.now(); })); } }).observe(document.body, { childList: true, subtree: true }); null");
    await app.cdp('Emulation.setCPUThrottlingRate', { rate: 4 });
    await click('[data-world-door]');
    await waitSoft('window.__t1 > 0', 'the crowd');
    runs.push(await q("Math.round(window.__t1 - window.__t0)"));
    await app.cdp('Emulation.setCPUThrottlingRate', { rate: 1 });
  }
  const sorted = runs.slice().sort((a, b) => a - b);
  console.log('PERF median', sorted[3], 'runs', JSON.stringify(runs), 'rows', open.rows);
});
