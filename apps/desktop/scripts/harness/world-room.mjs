// THE WORLD ROOM, TIP 1 (PRESETS-B; Fable, Dec 23; world-room-build-brief-dec23.md sections 2, 3 and 5). Machina, by real presses.
//   R1  the door: World on the rail in a Project that has one, none in a Project without, none in Arbor
//   R2  by the door: the room, her people as rows, her events under their Whens in her Board's order, the Map as a Board's canvas
//   R3  back to the same Page and caret, five screens down: by Pages → and by Esc; on that Page the same place reads World →
//   R4  nothing is saved by looking: open the room, open a Card, close it, leave - every Board byte for byte
//   R5  live both ways: a word typed in the room's Card is on its Board, and a word put on the Board shows in the room
//   R6  an empty place asks its question, and makes no Board until her first word - then exactly one
//   R7  the room it is given: the Map and both lists at its right on a tall screen, the Map with one list at 1366, one at a time when narrow; nothing over the Map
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
const WANT = 25;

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
    // SUCCESSOR (FIX, Dec 31; the new map stands where the old one did, L132, and in the World room since L133; this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await q("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await app.reload();
    await waitSoft("!!document.querySelector('.wz-arrival')", 'front door');
    await waitSoft("!document.querySelector('.wz-splash')", 'splash gone');
    await q(`window.wrizoTheme.set('${theme}'); null`);
    await sleep(400);
    await q(`(() => {
      const make = (drawer, title, list) => { const set = window.wrizoCreateProject(title, 'creative'); window.wrizoSetProjectDrawer(set.id, drawer.id); for (const e of list) window.wrizoCreateJournalPage({ ...e, projectId: set.id, createdAt: '${T}', origin: 'project', source: 'page' }); };
      const road = window.wrizoCreateDrawer('The Salt Road'), bare = window.wrizoCreateDrawer('Letters'), half = window.wrizoCreateDrawer('New Land');
      make(road, 'Chapters', [{ id: 'page-road', text: ${J(LONG + '\nMaren Oake counted the hulls at dawn.')} },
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
  const seat = await q("(() => { const d = document.querySelector('[role=\"dialog\"]'); const m = document.querySelector('[data-world-panel=\"map\"]'); if (!d || !m) return null; const a = d.getBoundingClientRect(), b = m.getBoundingClientRect(); return { right: Math.round(a.right), map: Math.round(b.left), left: Math.round(a.left), mapRight: Math.round(b.right) }; })()");
  await shot('room-card-1366');
  await q("document.querySelector('[role=\"dialog\"] .board-popup-done')?.click(); null"); await sleep(900);
  await click('[data-world-pages]'); await sleep(1500);
  const after = await boards();
  ok('R4: nothing is saved by looking - every Board byte for byte after the room, a Card opened and closed', after === stored, J({ same: after === stored, was: stored.length, now: after.length }));
  // SUPERSEDED (Nick, Dec 31, 1:45 am: "the Timeline and Character sections next to the map should be on the same side (right side), making more room for the map"): the Map stands left with all the width there is, both lists at its right, one above the other. The old line, verbatim:
  //> ok('R7: the opened Card stands beside the Map, never over it', !!seat && seat.right <= seat.map + 2, J(seat));
  ok('R7 [successor]: the opened Card stands beside the Map, never over it', !!seat && seat.left >= seat.mapRight - 2, J(seat));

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
    const at = await q("(() => { const t = document.querySelector('[data-world]'); const panels = [...t.querySelectorAll('[data-world-panel]')].filter((p) => p.getClientRects().length); const m = panels.find((p) => p.dataset.worldPanel === 'map'); const r = panels.map((p) => p.getBoundingClientRect()); return { tier: t.dataset.tier, width: t.clientWidth, panels: panels.map((p) => p.dataset.worldPanel), overlap: r.some((a, i) => r.some((b, j) => i < j && a.left < b.right - 1 && b.left < a.right - 1)), inside: r.every((x) => x.left >= (document.querySelector('.desk-frame-strip')?.getBoundingClientRect().right || 0) - 1 && x.right <= innerWidth + 1) }; })()");   // inside: never under the rail
    await shot(`room-${name}`);
    // SUPERSEDED (Nick, Dec 31, 1:45 am: "the Timeline and Character sections next to the map should be on the same side (right side), making more room for the map"): the Map stands left with all the width there is, both lists at its right, one above the other. The old lines, verbatim:
    //> const want = name === 'wide' ? ['people', 'map', 'timeline'] : name === 'mid' ? null : ['map'];
    //> const good = at.tier === name && !at.overlap && at.inside && (want ? J(at.panels) === J(want) : at.panels.length === 2 && at.panels[1] === 'map');
    //> ok(`R7: ${name} - laid out by the width it is given`, good, J(at));
    const lies = await q("(() => { const p = [...document.querySelectorAll('[data-world] [data-world-panel]')].filter((v) => v.getClientRects().length), r = p.map((v) => v.getBoundingClientRect()), at = (n) => r[p.findIndex((v) => v.dataset.worldPanel === n)]; const m = at('map'), l = r.filter((x) => x !== m); return { over: r.some((a, i) => r.some((c, j) => i < j && a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1)), right: !m || l.every((x) => x.left >= m.right - 1), share: m ? m.width / document.querySelector('[data-world]').clientWidth : 0 }; })()");
    // SUCCESSOR (FIX, Jan 1: L137 stands the lists at the Map's right on tabs, one at a time; no window stacks two (Nick, Dec 31)). The old line:
    //> const good = at.tier === (name === 'wide' ? 'both' : name) && !lies.over && lies.right && at.inside && (name === 'wide' ? J(at.panels) === J(['map', 'people', 'timeline']) && lies.share > 0.66 : name === 'mid' ? at.panels.length === 2 && at.panels[0] === 'map' && lies.share > 0.6 : J(at.panels) === J(['map']));
        const good = at.tier === (name === 'narrow' ? 'narrow' : 'mid') && !lies.over && lies.right && at.inside && (name === 'narrow' ? J(at.panels) === J(['map']) : at.panels.length === 2 && at.panels[0] === 'map' && lies.share > (name === 'wide' ? 0.66 : 0.6));
    ok(`R7 [successor]: ${name} - the Map left with the room there is, her lists at its right`, good, J({ at, lies }));
  }

  // ---- FABLE'S EIGHT (Dec 23, 5:02 pm), against picture 01: the sizes go by the width the room is given, 1366's and 2560's ----
  // SUCCESSOR (FIX, Jan 1: Fable's l137-8: the zoom stands in the Map's own corner, 12 px from its right and its foot, not in the head): the measure reads where it stands too.
  // SUCCESSOR (FIX, Jan 2: L139C paints the paper on the frame and clears the canvas over it, one paper to the eye). The old line, inside the script below:
  //>       foot: wrap ? Math.round(R(map).bottom - R(wrap).bottom) : null, edge: wrap ? Math.round(R(wrap).left - R(map).left) : null, paper: !!wrap && !!canvas && cs(wrap, 'backgroundColor') === cs(canvas, 'backgroundColor'),
  const measure = () => q(`(() => { const R = (e) => e.getBoundingClientRect(); const V = (e) => !!e && e.getClientRects().length > 0; const cs = (e, k) => (e ? getComputedStyle(e)[k] : null); const px = (e) => parseFloat(cs(e, 'fontSize'));
    const rail = R(document.querySelector('.desk-frame-strip')).right; const panels = [...document.querySelectorAll('[data-world-panel]')].map(R);
    const map = document.querySelector('[data-world-panel="map"]'), side = document.querySelector('[data-world-panel="people"]'), wrap = map.querySelector('[data-split-board-wrap]'), canvas = map.querySelector('[data-split-board-canvas]'), rule = document.querySelector('[data-world-rule]');
    const zoom = [...map.querySelectorAll('[data-split-zoom="out"], [data-split-zoom="in"]')].map(R), head = R(map.querySelector('.wz-world-head')), portrait = R(side.querySelector('.wz-world-portrait'));
    return { left: Math.round(Math.min(...panels.map((p) => p.left)) - rail), right: Math.round(innerWidth - Math.max(...panels.map((p) => p.right))),
      foot: wrap ? Math.round(R(map).bottom - R(wrap).bottom) : null, edge: wrap ? Math.round(R(wrap).left - R(map).left) : null, paper: !!wrap && !!canvas && (cs(wrap, 'backgroundColor') === cs(canvas, 'backgroundColor') || (cs(canvas, 'backgroundColor') === 'rgba(0, 0, 0, 0)' && cs(wrap, 'backgroundColor') !== 'rgba(0, 0, 0, 0)')),
      views: [...map.querySelectorAll('[data-split-view], [data-split-zoom="fit"]')].filter(V).length, scale: map.querySelector('[data-split-scale]')?.textContent ?? null, zoomLow: zoom.length === 2 && zoom.every((z) => z.top >= R(map).top && z.left >= R(map).left && z.right <= R(map).right && z.bottom <= R(map).bottom) && R(map).right - Math.max(...zoom.map((z) => z.right)) <= 26 && R(map).bottom - Math.max(...zoom.map((z) => z.bottom)) <= 26, zoomInHead: zoom.length === 2 && zoom.every((z) => z.top >= head.top - 1 && z.bottom <= head.bottom + 1),
      side: Math.round(R(side).width), gap: Math.round(R(map).left - R(side).right), gapNow: Math.round(R(side).left - R(map).right), title: px(side.querySelector('h2')), name: px(side.querySelector('.wz-world-name')), words: px(side.querySelector('.wz-world-line')), face: cs(side.querySelector('.wz-world-line'), 'fontFamily') === cs(document.querySelector('[data-world-reading]') || side, 'fontFamily'),
      portrait: [Math.round(portrait.width), Math.round(portrait.height)], rule: rule ? [Math.round(R(rule).width - (Math.max(...panels.map((p) => p.right)) - Math.min(...panels.map((p) => p.left)))), Math.round(R(rule).height)] : null,
      boxes: [document.querySelector('.wz-world-add'), document.querySelector('[data-world-pages]')].map((e) => cs(e, 'borderTopColor')), dice: !!map.querySelector('[data-dice-mark]') }; })()`);
  await seed('machina');
  await openPage('page-road');
  await click('[data-world-door]');
  await waitSoft("!!document.querySelector('[data-world][data-tier]')", 'the room');
  const sizes = {};
  for (const [w, h] of [[2560, 1250], [1366, 768]]) { await app.emulateDpr(1, w, h); await sleep(1500); sizes[w] = await measure(); await shot(`room-eight-${w}`); }
  const [big, small] = [sizes[2560], sizes[1366]];
  const near = (a, b, t = 2) => typeof a === 'number' && Math.abs(a - b) <= t;
  ok('E1: the room takes the window: 32 from the rail and the window\'s edge at 2560, 16 at 1366', near(big.left, 32, 3) && near(big.right, 32, 3) && near(small.left, 16, 3) && near(small.right, 16, 3), J({ big: [big.left, big.right], small: [small.left, small.right] }));
  ok('E2: the Map\'s paper fills its panel to the foot and to its sides', near(big.foot, 0) && near(small.foot, 0) && near(big.edge, 0) && big.paper && small.paper, J({ big: [big.foot, big.edge, big.paper], small: [small.foot, small.edge, small.paper] }));
  // SUCCESSOR (FIX, Jan 1: Fable's l137-8: the zoom stands in the Map's own corner, 12 px from its right and its foot, not in the head). The old line:
  //> ok('E3: the Map\'s head says what a map needs - out, the scale, in - and no views or Fit', big.views === 0 && small.views === 0 && /^\d+%$/.test(big.scale ?? '') && big.zoomInHead && small.zoomInHead, J({ views: big.views, scale: big.scale, head: [big.zoomInHead, small.zoomInHead] }));
  ok('E3: the Map\'s head says no views or Fit, and out, the scale and in stand in the Map\'s lower right corner, nothing of them over the top bar', big.views === 0 && small.views === 0 && /^\d+%$/.test(big.scale ?? '') && big.zoomLow && small.zoomLow, J({ views: big.views, scale: big.scale, low: [big.zoomLow, small.zoomLow] }));
  // SUPERSEDED (as R7: the gap is read between the Map and the lists at its right). The old line, verbatim:
  //> ok('E4: sizes go by the width the room is given (sides, gap, names, words, portrait)', near(big.side, 540, 3) && near(big.gap, 24) && near(small.side, 320) && near(small.gap, 14) && near(big.title, 18, 0.5) && near(big.name, 18, 0.5) && near(big.words, 17, 0.5) && near(small.name, 14, 0.5) && near(small.words, 13, 0.5) && near(big.portrait[0], 72) && near(big.portrait[1], 96) && near(small.portrait[0], 46) && near(small.portrait[1], 62), J({ big: [big.side, big.gap, big.title, big.name, big.words, big.portrait], small: [small.side, small.gap, small.title, small.name, small.words, small.portrait] }));
  // SUCCESSOR (FIX, Jan 1: L137 stands the lists at the Map's right on tabs, one at a time; no window stacks two (Nick, Dec 31)). The old line:
  //> ok('E4 [successor]: sizes go by the width the room is given (sides, gap, names, words, portrait)', near(big.side, 540, 3) && near(big.gapNow, 24) && near(small.side, 320) && near(small.gapNow, 14) && near(big.title, 18, 0.5) && near(big.name, 18, 0.5) && near(big.words, 17, 0.5) && near(small.name, 14, 0.5) && near(small.words, 13, 0.5) && near(big.portrait[0], 72) && near(big.portrait[1], 96) && near(small.portrait[0], 46) && near(small.portrait[1], 62), J({ big: [big.side, big.gapNow, big.title, big.name, big.words, big.portrait], small: [small.side, small.gapNow, small.title, small.name, small.words, small.portrait] }));
  ok('E4 [successor]: sizes go by the width the room is given (sides, gap, names, words, portrait)', near(big.side, 540, 3) && near(big.gapNow, 20) && near(small.side, 320) && near(small.gapNow, 20) && near(big.title, 16, 0.5) && near(big.name, 18, 0.5) && near(big.words, 17, 0.5) && near(small.name, 14, 0.5) && near(small.words, 13, 0.5) && near(big.portrait[0], 72) && near(big.portrait[1], 96) && near(small.portrait[0], 46) && near(small.portrait[1], 62), J({ big: [big.side, big.gapNow, big.title, big.name, big.words, big.portrait], small: [small.side, small.gapNow, small.title, small.name, small.words, small.portrait] }));
  //> ok('E5: one 2px line under all three heads; the + and Pages → stand without a box', !!big.rule && near(big.rule[0], 0, 2) && big.rule[1] === 2 && big.boxes.every((c) => /rgba\(0, 0, 0, 0\)|transparent/.test(c)), J({ rule: big.rule, boxes: big.boxes }));
  ok('E5: no one line under all the heads (each list has its tabs); the + and Pages → stand without a box', (!big.rule || big.rule[1] === 0) && big.boxes.every((c) => /rgba\(0, 0, 0, 0\)|transparent/.test(c)), J({ rule: big.rule, boxes: big.boxes }));
  await app.emulateDpr(1, 2560, 1250); await sleep(1200);
  await click('[data-world-card="maren"]'); await sleep(1200);
  // PARKED (VISUAL-B, Dec 26; her own words first: Kind stands after them now, so the portrait, not the words, is the foot of what stands over the fields). As it stood:
  //> const whole = await q(`(() => { const d = document.querySelector('[role="dialog"]'); const p = document.querySelector('[data-world-close]')?.closest('[data-world-panel]'); if (!d || !p) return { dialog: !!d, head: false }; const body = p.querySelector('[data-world-body]'); const a = d.getBoundingClientRect(), b = body.getBoundingClientRect(); return { panel: p.dataset.worldPanel, title: p.querySelector('.wz-world-head h2').textContent.trim(), off: [a.left - b.left, a.right - b.right, a.top - b.top, a.bottom - b.bottom].map(Math.round), strip: Math.round(d.querySelector('.board-popup-strip')?.getBoundingClientRect().height ?? 0), boxes: [...d.querySelectorAll('.wz-cf-row[data-card-field] .wz-cf-value')].map((v) => Math.round(a.right - v.getBoundingClientRect().right)), order: (() => { const f = d.querySelector('.wz-cf-face'), e = d.querySelector('.board-popup-editor'), r = d.querySelector('.wz-cf-row[data-card-field]'); return !!f && !!e && !!r && f.getBoundingClientRect().top < r.getBoundingClientRect().top && r.getBoundingClientRect().top >= e.getBoundingClientRect().bottom - 2 && r.getBoundingClientRect().top - e.getBoundingClientRect().bottom < 90; })(), same: getComputedStyle(d).backgroundColor === getComputedStyle(body).backgroundColor }; })()`);
  const whole = await q(`(() => { const d = document.querySelector('[role="dialog"]'); const p = document.querySelector('[data-world-close]')?.closest('[data-world-panel]'); if (!d || !p) return { dialog: !!d, head: false }; const body = p.querySelector('[data-world-body]'); const a = d.getBoundingClientRect(), b = body.getBoundingClientRect(); return { panel: p.dataset.worldPanel, title: p.querySelector('.wz-world-head h2').textContent.trim(), off: [a.left - b.left, a.right - b.right, a.top - b.top, a.bottom - b.bottom].map(Math.round), strip: Math.round(d.querySelector('.board-popup-strip')?.getBoundingClientRect().height ?? 0), boxes: [...d.querySelectorAll('.wz-cf-row[data-card-field] .wz-cf-value')].map((v) => Math.round(a.right - v.getBoundingClientRect().right)), order: (() => { const f = d.querySelector('.wz-cf-face'), e = d.querySelector('.board-popup-editor'), r = d.querySelector('.wz-cf-row[data-card-field]'); return !!f && !!e && !!r && f.getBoundingClientRect().top < r.getBoundingClientRect().top && r.getBoundingClientRect().top >= e.getBoundingClientRect().bottom - 2 && r.getBoundingClientRect().top - Math.max(e.getBoundingClientRect().bottom, f.getBoundingClientRect().bottom) < 90; })(), same: getComputedStyle(d).backgroundColor === getComputedStyle(body).backgroundColor }; })()`);
  await shot('room-eight-card-2560');
  await click('[data-world-close]'); await sleep(900);
  // SUCCESSOR (FIX, Jan 1: L137 stands the lists at the Map's right on tabs, one at a time; no window stacks two (Nick, Dec 31)). The old line:
  //> const shutAgain = await q("({ dialog: !!document.querySelector('[role=\"dialog\"]'), title: document.querySelector('[data-world-panel=\"timeline\"] h2')?.textContent ?? '' })");
  const shutAgain = await q("({ dialog: !!document.querySelector('[role=\"dialog\"]'), title: document.querySelector('[data-world-panel=\"people\"] h2')?.textContent ?? '' })");
  // PARKED, NOT DELETED (Fable, Dec 31: the ten pixels of a scroll bar are kept free at the Card's right, so nothing narrows at her first letter; its fields end 32 from the edge). The old line, verbatim:
  //> ok('E6: an opened Card takes the Timeline\'s panel whole, under a head that says what it is, in the panel\'s colours; × gives the panel back', whole.panel === 'timeline' && whole.title === 'Person' && whole.off.every((n) => Math.abs(n) <= 2) && whole.strip === 0 && whole.order && whole.boxes.length > 0 && whole.boxes.every((n) => n >= 0 && n <= 30) && whole.same && !shutAgain.dialog && /^Timeline/.test(shutAgain.title), J({ whole, shutAgain }));
  // SUCCESSOR (FIX, Jan 1: L137 stands the lists at the Map's right on tabs, one at a time; no window stacks two (Nick, Dec 31)). The old line:
  //> ok('E6: an opened Card takes the Timeline\'s panel whole, under a head that says what it is, in the panel\'s colours; × gives the panel back', whole.panel === 'timeline' && whole.title === 'Person' && whole.off.every((n) => Math.abs(n) <= 2) && whole.strip === 0 && whole.order && whole.boxes.length > 0 && whole.boxes.every((n) => n >= 0 && n <= 34) && whole.same && !shutAgain.dialog && /^Timeline/.test(shutAgain.title), J({ whole, shutAgain }));
  ok('E6: an opened Card takes the list\'s panel whole, under a head that says what it is, in the panel\'s colours; × gives the panel back', whole.panel === 'people' && whole.title === 'Person' && whole.off.every((n) => Math.abs(n) <= 2) && whole.strip === 0 && whole.order && whole.boxes.length > 0 && whole.boxes.every((n) => n >= 0 && n <= 34) && whole.same && !shutAgain.dialog && /^People/.test(shutAgain.title), J({ whole, shutAgain }));
  // E8: the dice at the Map's foot: a rolled name lands in the Map's own Board, and its Undo takes it back
  const mapCards = () => q("window.wrizoFlushNow(); window.wrizoStoredBoxes('board-map').filter((b) => b.kind === 'text' && !b.deletedAt).map((b) => b.text)");
  const cardsBefore = await mapCards();
  // SUCCESSOR (Fable, Jan 1, 2027; Nick, Dec 31, of the dice: "I also don't really even understand what it is, how it's supposed to work, or why it's laid out like a strip menu the way it is": the die opens a window that says what it is, studio/dice/RollWindow.tsx). The old lines, verbatim:
  //> await click('[data-dice-mark]'); await waitSoft("!!document.querySelector('.wz-dice-tray:not([hidden])')", 'the tray'); await sleep(600);
  //> await click('[data-dice-samples]'); await app.type('Varn Orrin Hesper Ilse'); await sleep(400);
  //> await click('[data-dice-go]'); await sleep(900);
  //> await q("document.querySelector('.wz-dice-tray .wz-dice-name')?.click(); null"); await sleep(900);
  await click('[data-world-other="places"]'); await sleep(500);
  const dieAt = await q("[...document.querySelectorAll('[data-dice-mark]')].map((e) => [e.closest('[data-world-panel]')?.getAttribute('data-world-panel'), !!e.closest('.wz-world-head')])");
  await click('[data-dice-mark]'); await waitSoft("!!document.querySelector('[data-roll-window] [data-roll-card]')", 'Roll for Ideas'); await sleep(600);
  await click('[data-roll-make="place"]'); await sleep(900);
  const cardsAfter = await mapCards();
  // SUCCESSOR (FIX, Jan 1: L137 moves the die from the Map's foot to the head of the list beside it). The old line:
  //> ok('E8: the dice stand at the Map\'s foot, and a name pressed there is a new Card on the Map', big.dice && cardsAfter.length === cardsBefore.length + 1, J({ dice: big.dice, before: cardsBefore.length, after: cardsAfter }));
  //> ok('E8: the dice stand in the head of the list beside the Map, and a name pressed there is a new Card on the Map', dieAt.length === 1 && dieAt[0][0] !== 'map' && dieAt[0][1] && cardsAfter.length === cardsBefore.length + 1, J({ dieAt, before: cardsBefore.length, after: cardsAfter }));
  ok('E8: the dice stand in the head of the list beside the Map, and New Place there is a new Note on the Map', dieAt.length === 1 && dieAt[0][0] !== 'map' && dieAt[0][1] && cardsAfter.length === cardsBefore.length + 1, J({ dieAt, before: cardsBefore.length, after: cardsAfter }));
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
  const open = await q("({ ms: Math.round(window.__t1 - window.__t0), rows: document.querySelectorAll('.wz-world [data-world-card]').length })");
  await app.cdp('Emulation.setCPUThrottlingRate', { rate: 1 });
  ok('E9: 60 people, 60 events and 40 places open in under 300 ms with the processor four times slower', open.ms > 0 && open.ms < 300 && open.rows >= 60, J(open));
  await app.emulateDpr(1, 1366, 768);
  await openPage('page-half');
  const before = JSON.parse(await boards()).map((b) => b.id);
  await click('[data-world-door]');
  await waitSoft("!!document.querySelector('[data-world-first=\"people\"]')", 'the empty place');
  await shot('room-first-1366');
  const asks = await text('.wz-world-ask');
  const emptyMap = await q("(() => { const m = document.querySelector('[data-world-panel=\"map\"]'); const d = m.querySelector('[data-world-first=\"map\"]'); return { door: !!d && d.getClientRects().length > 0, says: m.textContent }; })()");
  ok('E7: an empty Map that has its Board already shows its door, never \"Nothing here yet\"', emptyMap.door && !/Nothing here/i.test(emptyMap.says), J(emptyMap));
  await click('[data-world-first="people"]');
  const opened = JSON.parse(await boards()).map((b) => b.id);
  await q("(() => { const e = document.querySelector('[role=\"dialog\"] .board-popup-text, [role=\"dialog\"] [contenteditable=\"true\"]'); e.focus(); return null; })()");
  await app.type('Ilse'); await sleep(1500);
  const made = JSON.parse(await boards()).filter((b) => !before.includes(b.id));
  ok('R6: the empty place asks, makes nothing on a press, and exactly one Board at her first word', asks.includes('Who lives here?') && opened.length === before.length && made.length === 1 && made[0].text === 'People' && made[0].boxes.some((b) => b.cardKind === 'person' && b.text === 'Ilse'), J({ asks, opened: opened.length - before.length, made: made.map((b) => [b.text, b.boxes.filter((x) => x.kind === 'text').map((x) => x.text)]) }));
  // the World's own Card asks both things, and Back from the Page she is taken to comes to the World (Fable, Dec 24, 12:04 am)
  await seed('machina');
  await openPage('page-road');
  await click('[data-world-door]');
  await waitSoft("!!document.querySelector('[data-world-card=\"maren\"]')", 'her people');
  await click('[data-world-card="maren"]'); await sleep(900);
  const rows = await q("(() => { const d = document.querySelector('[role=\"dialog\"]'); const a = d?.querySelector('[data-said-oncard-row]'), b = d?.querySelector('[data-left-open-row]'); if (!a || !b) return { said: !!a, open: !!b }; const x = a.getBoundingClientRect(), y = b.getBoundingClientRect(); return { said: true, open: true, gap: Math.round(y.top - x.bottom), words: a.textContent }; })()");
  await shot('room-card-rows-1366');
  ok('R9: the Card in the World has Where Did I Say That? above What Did You Leave Open?, 8 apart', rows.said && rows.open && rows.gap === 8, J(rows));
  await click('[data-said-oncard-row]'); await sleep(700);
  await q("document.querySelector('[role=\"dialog\"] [data-said-oncard] [data-said-line]')?.scrollIntoView({ block: 'nearest' }); null"); await sleep(300);
  await click('[role="dialog"] [data-said-oncard] [data-said-line]'); await sleep(1800);
  const there = await q("({ at: location.hash, back: (() => { const b = document.querySelector('[data-back-box], .wz-back-to-board'); return b ? (b.getAttribute('aria-label') || b.textContent) : null; })() })");
  await click('[data-back-box]'); await sleep(1800);
  const home = await q("({ at: location.hash, room: !!document.querySelector('[data-world]') })");
  ok('R10: a press on a line takes her to the Page, and Back there comes to the World, not to the Board', /page-road/.test(there.at) && /World/.test(there.back ?? '') && /#\/world\//.test(home.at) && home.room, J({ there, home }));
});

const failed = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${String(c.detail).slice(0, 700)}]`);
const good = !failed.length && checks.length === WANT;
console.log(`\nWORLD-ROOM VERIFY: ${good ? `PASS (${checks.length} checks)` : `FAIL - ${failed.length}/${checks.length} failed`}`);
process.exit(good ? 0 : 1);
