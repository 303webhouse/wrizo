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
const WANT = 14;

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

  // ---- Arbor has no door ----
  await seed('plateau');
  await openPage('page-road');
  const arborDoor = await q("!!document.querySelector('[data-world-door]')");
  await seed('machina');
  await openPage('page-bare');
  const bareDoor = await q("!!document.querySelector('[data-world-door]')");
  await openPage('page-road');
  const roadDoor = await q("!!document.querySelector('[data-world-door]')");
  ok('R1: World on the rail in a Project that has one, none in a Project without, none in Arbor', roadDoor && !bareDoor && !arborDoor, J({ roadDoor, bareDoor, arborDoor }));

  await putCaretDeep();
  const was = { caret: await caret(), scroll: await scroller() };
  const stored = await boards();
  await click('[data-world-door]');
  await waitSoft("!!document.querySelector('[data-world][data-tier]')", 'the room');
  await sleep(900);
  await shot('room-1366');
  const people = await text('[data-world-rows="people"] .wz-world-name');
  ok('R2: the room - her people as rows and the Map as a canvas', J(people) === J(['Maren Oake', 'Jory Oake']) && await q("!!document.querySelector('[data-world-panel=\"map\"] [data-split-board]')"), J(people));
  await click('[data-world-other="timeline"]');
  const whens = await text('.wz-world-when-words'), events = await text('[data-world-rows="timeline"] .wz-world-name');
  ok('R2: her events under their Whens, one line for one When, No When Yet for none, in her Board\'s order', J(whens) === J(['Ledger 371', 'Ledger 398', 'No When Yet']) && J(events) === J(['The Glass Abbey is founded', 'The flood', 'Hesper shuts the sluice', 'Jory comes home']), J({ whens, events }));

  await click('[data-world-pages]');
  await waitSoft("!!document.querySelector('[contenteditable=\"true\"]')", 'back on the Page');
  await sleep(1500);
  const byPages = { at: await q('location.hash'), caret: await caret(), scroll: await scroller(), arrow: await q("document.querySelector('[data-top-world]')?.textContent.trim() ?? null") };
  ok('R3: Pages → gives her the same Page, her caret and her place; the Page reads World →', /page-road/.test(byPages.at) && was.caret > 2000 && byPages.caret === was.caret && Math.abs(byPages.scroll - was.scroll) < 40 && byPages.arrow === 'World →', J({ was, byPages }));
  await click('[data-top-world]');
  await waitSoft("!!document.querySelector('[data-world][data-tier]')", 'the room again');
  await sleep(700);
  await esc();
  await waitSoft("!!document.querySelector('[contenteditable=\"true\"]')", 'back by Esc');
  await sleep(1200);
  const byEsc = { at: await q('location.hash'), caret: await caret() };
  ok('R3: Esc does the same', /page-road/.test(byEsc.at) && byEsc.caret === was.caret, J({ was, byEsc }));

  await click('[data-world-door]');
  await waitSoft("!!document.querySelector('[data-world-card=\"maren\"]')", 'her people');
  await click('[data-world-card="maren"]');
  const seat = await q("(() => { const d = document.querySelector('[role=\"dialog\"]'); const m = document.querySelector('[data-world-panel=\"map\"]'); if (!d || !m) return null; const a = d.getBoundingClientRect(), b = m.getBoundingClientRect(); return { right: Math.round(a.right), map: Math.round(b.left) }; })()");
  await shot('room-card-1366');
  await q("document.querySelector('[role=\"dialog\"] .board-popup-done')?.click(); null"); await sleep(900);
  await click('[data-world-pages]'); await sleep(1500);
  const after = await boards();
  ok('R4: nothing is saved by looking - every Board byte for byte after the room, a Card opened and closed', after === stored, J({ same: after === stored, was: stored.length, now: after.length }));
  ok('R7: the opened Card stands beside the Map, never over it', !!seat && seat.right <= seat.map + 2, J(seat));

  await click('[data-world-door]');
  await waitSoft("!!document.querySelector('[data-world-card=\"maren\"]')", 'her people');
  await click('[data-world-card="maren"]');
  const typed = await q("(() => { const e = document.querySelector('[role=\"dialog\"] .board-popup-editor'); if (!e) return { at: location.hash, room: !!document.querySelector('[data-world]'), maren: !!document.querySelector('[data-world-card=\"maren\"]'), dialog: !!document.querySelector('[role=\"dialog\"]') }; e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return null; })()");
  if (typed) console.log('R5 found no words to type in:', J(typed));
  await app.type(' Never late.'); await sleep(1200);
  await q("document.querySelector('[role=\"dialog\"] .board-popup-done')?.click(); null"); await sleep(900);
  const onBoard = await q("window.wrizoStoredBoxes('board-cast').find((b) => b.id === 'maren').text");
  await q("window.wrizoPatchEntry('board-cast', { boxes: window.wrizoStoredBoxes('board-cast').map((b) => b.id === 'jory' ? { ...b, text: 'Jory Oake\\nHome at last.' } : b) }); null");
  await sleep(900);
  const inRoom = await text('[data-world-rows="people"] .wz-world-line');
  ok('R5: live both ways - a word typed in the room is on the Board, a word put on the Board shows in the room', /Never late\./.test(onBoard) && inRoom.includes('Home at last.'), J({ onBoard, inRoom }));

  await click('[data-world-pick="people"]');
  const choices = await text('[data-world-menu] button');
  await click('[data-world-board="board-crew"]');
  await shot('room-other-board-1366');
  const crew = await text('[data-world-rows="people"] .wz-world-name'), note = await text('[data-world-note="people"]');
  await click('[data-world-pages]'); await sleep(1500);
  await click('[data-world-door]');
  await waitSoft("!!document.querySelector('[data-world-rows=\"people\"]')", 'the next visit');
  await sleep(600);
  const again = await text('[data-world-rows="people"] .wz-world-name');
  ok('R8: ▾ puts another of her Boards there for this visit, says so, and the next visit has the first again', J(choices) === J(['People', 'Crew']) && J(crew) === J(['Bo Ferrow']) && note[0] === 'People is back here next time.' && J(again) === J(['Maren Oake', 'Jory Oake']), J({ choices, crew, note, again }));
  await click('[data-world-split="map"]');
  await waitSoft("!!document.querySelector('[data-split-board]') && !!document.querySelector('[data-reorg-top-row] [data-top-world]')", 'beside her Page');
  await sleep(1500);
  await shot('room-beside-1366');
  const split = { at: await q('location.hash'), board: await q("!!document.querySelector('[data-split-board]')"), room: await q("!!document.querySelector('[data-world]')"), caret: await caret() };
  ok('R9: the split mark puts that Board beside her Page, her back on it where she was', /page-road/.test(split.at) && split.board && !split.room && split.caret === was.caret, J({ was, split }));
  await click('[data-top-world]');
  await waitSoft("!!document.querySelector('[data-world][data-tier]')", 'the room once more');
  await sleep(700);

  for (const [w, h, name] of [[2560, 1250, 'wide'], [1366, 768, 'mid'], [900, 768, 'narrow']]) {
    await app.emulateDpr(1, w, h); await sleep(1200);
    const at = await q("(() => { const t = document.querySelector('[data-world]'); const panels = [...t.querySelectorAll('[data-world-panel]')]; const m = panels.find((p) => p.dataset.worldPanel === 'map'); const r = panels.map((p) => p.getBoundingClientRect()); return { tier: t.dataset.tier, width: t.clientWidth, panels: panels.map((p) => p.dataset.worldPanel), overlap: r.some((a, i) => r.some((b, j) => i < j && a.left < b.right - 1 && b.left < a.right - 1)), inside: r.every((x) => x.left >= (document.querySelector('.desk-frame-strip')?.getBoundingClientRect().right || 0) - 1 && x.right <= innerWidth + 1) };   // never under the rail })()");
    await shot(`room-${name}`);
    const want = name === 'wide' ? ['people', 'map', 'timeline'] : name === 'mid' ? null : ['map'];
    const good = at.tier === name && !at.overlap && at.inside && (want ? J(at.panels) === J(want) : at.panels.length === 2 && at.panels[1] === 'map');
    ok(`R7: ${name} - laid out by the width it is given`, good, J(at));
  }

  await app.emulateDpr(1, 1366, 768);
  await openPage('page-half');
  const before = JSON.parse(await boards()).map((b) => b.id);
  await click('[data-world-door]');
  await waitSoft("!!document.querySelector('[data-world-first=\"people\"]')", 'the empty place');
  await shot('room-first-1366');
  const asks = await text('.wz-world-ask');
  await click('[data-world-first="people"]');
  const opened = JSON.parse(await boards()).map((b) => b.id);
  await q("(() => { const e = document.querySelector('[role=\"dialog\"] .board-popup-text, [role=\"dialog\"] [contenteditable=\"true\"]'); e.focus(); return null; })()");
  await app.type('Ilse'); await sleep(1500);
  const made = JSON.parse(await boards()).filter((b) => !before.includes(b.id));
  ok('R6: the empty place asks, makes nothing on a press, and exactly one Board at her first word', asks.includes('Who lives here?') && opened.length === before.length && made.length === 1 && made[0].text === 'People' && made[0].boxes.some((b) => b.cardKind === 'person' && b.text === 'Ilse'), J({ asks, opened: opened.length - before.length, made: made.map((b) => [b.text, b.boxes.filter((x) => x.kind === 'text').map((x) => x.text)]) }));
});

const failed = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${String(c.detail).slice(0, 700)}]`);
const good = !failed.length && checks.length === WANT;
console.log(`\nWORLD-ROOM VERIFY: ${good ? `PASS (${checks.length} checks)` : `FAIL - ${failed.length}/${checks.length} failed`}`);
process.exit(good ? 0 : 1);
