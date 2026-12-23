// THE SPLIT BOARD'S UNDO PUTS BACK ONLY WHAT THE ACTION CHANGED (TRUST; Fable, Dec 5, 1:27 pm: "the same fault ... mend it the same way").
// The Board beside a Page keeps its own Undo (reorg/split/SplitBoard.tsx). While it stands there the same Board can be written by another road: a Page
// is placed on it, or what another device did arrives. One Board; after each kind of action the other road writes; Ctrl+Z then takes back that action
// and nothing else. Real pointer. The other roads are the app's own: placing a Page (pinPageToBoard), deleting a Card (the tombstone path) and a patch
// of the stored Board.
//   MOVE    M1 the moved Card goes back · M2 a Card placed since stays · M3 a Card moved since stays where it was put · M4 a Card deleted since stays deleted
//   RESIZE  R1 the size goes back · R2 a Card placed since stays
//   DELETE  D1 the deleted Card comes back with its words · D2 a Card placed since stays
//   ADD     A1 the added Card goes · A2 a Card placed since stays
//   TWICE   S1 two moves then two Ctrl+Z take both back, newest first, and a Card placed between them stays
//   TRASH   (Fable, Dec 5, 3:42 pm) T1 Ctrl+Z takes an added Card off the Board · T2 to the Trash, with the words written on it since · T3 and it comes back
Object.assign(process.env, { WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const B = "document.querySelector('.wz-split-asset [data-split-board]')";
const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, x, y, z) => ({ id, kind: 'text', text, x, y, w: 0.3, h: 0.1, z, seq: z });

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const el = (id) => `${B}?.querySelector('[data-split-box=${J(id)}]')`;
    // only what a real pointer can see and reach: a point near the element's own corner, where the browser's hit test finds it
    const spot = (find, dx = 14, dy = 10) => ev(`(() => { const b = (${find}); if (!b) return null; const r = b.getBoundingClientRect(); const x = r.left + Math.min(${dx}, r.width / 2), y = r.top + Math.min(${dy}, r.height / 2); const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
    const click = async (p, clickCount = 1) => {
      await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount, pointerType: 'mouse' });
      await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', buttons: 0, clickCount, pointerType: 'mouse' });
    };
    const settle = async () => { await sleep(400); await ev('window.wrizoFlushNow(); null'); await sleep(500); };
    const press = async (find) => {
      const p = await spot(find);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await click(p); await sleep(500);
      return true;
    };
    const drag = async (find, dx, dy) => {
      const p = await spot(find);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y);
      for (let i = 1; i <= 10; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x + (dx * i) / 10, y: p.y + (dy * i) / 10, button: 'left', buttons: 1, pointerType: 'mouse' }); await sleep(30); }
      await app.mouseUp(p.x + dx, p.y + dy); await settle();
      return true;
    };
    /** A bare place on the split's canvas, low in it. */
    const empty = () => ev(`(() => { const w = ${B}?.querySelector('[data-split-board-wrap]'); if (!w) return null; const r = w.getBoundingClientRect(); for (const fy of [0.92, 0.8, 0.7, 0.45, 0.3]) for (const fx of [0.45, 0.8, 0.15]) { const x = r.left + r.width * fx, y = r.top + r.height * fy; const h = document.elementFromPoint(x, y); if (h && w.contains(h) && !h.closest('[data-split-box]')) return { x, y }; } return null; })()`);
    const stored = () => ev("(() => (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'su-board')?.boxes || []).map((b) => ({ id: b.id, kind: b.kind, entryId: b.entryId || null, text: b.text || '', x: Math.round((b.x || 0) * 1000), y: Math.round((b.y || 0) * 1000), w: Math.round((b.w || 0) * 1000), h: Math.round((b.h || 0) * 1000), gone: !!(b.deletedAt || b.purgedAt) })))()");
    const one = async (id) => (await stored()).find((b) => b.id === id) ?? null;
    const live = async (id) => { const b = await one(id); return !!b && !b.gone; };
    const pinOf = async (page) => (await stored()).find((b) => b.kind === 'page-pin' && b.entryId === page && !b.gone) ?? null;
    const drawn = (boxId) => ev(`!!${el(boxId)}`);
    /** The other road: a Page is placed on this Board. */
    const place = async (src) => { await ev(`window.wrizoPinPageToBoard(${J(src)}, 'su-board'); null`); await settle(); return pinOf(src); };
    const stays = async (page, was) => { const now = await pinOf(page); return !!was && !!now && now.id === was.id && await drawn(was.id); };
    /** Ctrl+Z with the split's canvas holding the keys, as after any press on it. */
    const undo = async () => {
      const focused = await ev(`(() => { const w = ${B}?.querySelector('[data-split-board-wrap]'); if (!w) return false; w.focus({ preventScroll: true }); return document.activeElement === w; })()`);
      await app.keyCombo('z'); await settle();
      return focused;
    };

    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'Desk', timeout: 20000 });
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
    await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
    await ev(`(() => {
      const W = window;
      const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: ${J(AT)}, source: 'page', ...extra });
      const drawer = W.wrizoCreateDrawer('Fiction');
      const novel = W.wrizoCreateProject('Novel'); W.wrizoSetProjectDrawer(novel.id, drawer.id);
      page('su-board', 'Plot board', { origin: 'loose', pageType: 'board', boxes: ${J([card('c1', 'Alpha', 0.05, 0.05, 1), card('c2', 'Beta', 0.55, 0.05, 2), card('c3', 'Gamma', 0.05, 0.35, 3), card('c4', 'Delta', 0.55, 0.35, 4)])} });
      for (let i = 1; i <= 5; i += 1) page('su-p' + i, 'Placed page ' + i, { origin: 'loose' });
      page('su-page', 'Chapter one.', { origin: 'project', projectId: novel.id, orderIndex: 0 });
      W.wrizoFlushNow();
      return null;
    })()`);
    await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
    await ev("window.wrizoTheme.set('machina'); null");
    await ev("history.replaceState(null, '', '/?reorg=1&arbor2=0#/page/su-page'); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !!window.wrizoSplit && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 20000 });
    await sleep(900);
    await ev("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')?.click(); null");
    await sleep(900);
    await ev("window.wrizoSplit.open('su-page', { entryId: 'su-board' }); null");
    await app.waitFor(`!!${el('c1')}`, { label: 'the Board in the split', timeout: 8000 });
    await sleep(900);
    ok('SET the Board stands beside the Page in Machina and can be edited', (await ev("window.wrizoTheme.get ? window.wrizoTheme.get() : document.documentElement.getAttribute('data-theme')")) === 'machina' && await ev(`${B}?.getAttribute('data-editable') === 'true'`), await ev("document.documentElement.getAttribute('data-theme')"));

    // ---- MOVE, then a Page placed, another Card moved and a third deleted by other roads
    const a0 = await one('c1');
    const moved = await drag(el('c1'), 40, 40);
    const a1 = await one('c1');
    const pin1 = await place('su-p1');
    await ev(`window.wrizoPatchEntry('su-board', { boxes: JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'su-board').boxes.map((b) => b.id === 'c2' ? { ...b, x: 0.62, y: 0.12 } : b) }); null`);
    const delElsewhere = await ev("window.wrizoStashDeleted('su-board', ['c3'])");
    await settle();
    const b1 = await one('c2');
    ok('M0 a move, then a Page is placed, Beta is moved and Gamma deleted by other roads, all stored', moved && (a1.x !== a0.x || a1.y !== a0.y) && !!pin1 && b1.x === 620 && b1.y === 120 && !(await live('c3')), { moved, a0, a1, pin1, b1, delElsewhere });
    const f1 = await undo();
    const a2 = await one('c1');
    ok('M1 Ctrl+Z puts the moved Card back', f1 && a2.x === a0.x && a2.y === a0.y, { f1, a0, a2 });
    ok('M2 the Card placed since the move stays, stored and drawn', await stays('su-p1', pin1), await stored());
    const b2 = await one('c2');
    ok('M3 the Card moved since stays where it was put', b2.x === 620 && b2.y === 120, b2);
    ok('M4 the Card deleted since stays deleted', !(await live('c3')) && !(await drawn('c3')), await one('c3'));

    // ---- RESIZE, then a Page placed
    const r0 = await one('c4');
    // the Card's corner stands past the edge of a side 759 wide (Dec 23, 2026: a Board beside a Page is laid out no narrower than 1000 (Fable, 10:42 am), so at 1920 its side, 759 wide, shows it at .759 when Fit is pressed): the whole Board is brought into view first
    await ev("document.querySelector('[data-split-zoom=\"fit\"]')?.click(); null"); await settle();
    const picked = await press(el('c4'));
    const sized = await drag(`${B}?.querySelector('[data-split-resize]')`, 40, 20);
    const r1 = await one('c4');
    const pin2 = await place('su-p2');
    ok('R0 a resize, then a Page is placed', picked && sized && (r1.w !== r0.w || r1.h !== r0.h) && !!pin2, { picked, sized, r0, r1, pin2 });
    await undo();
    const r2 = await one('c4');
    ok('R1 Ctrl+Z puts the Card\'s size back, and leaves it where it was', r2.w === r0.w && r2.h === r0.h && r2.x === r0.x && r2.y === r0.y, { r0, r2 });
    ok('R2 the Card placed since the resize stays', await stays('su-p2', pin2), await stored());

    // ---- DELETE, then a Page placed
    const sel = await press(el('c4'));
    await app.key('Delete'); await sleep(500);
    const confirmed = await press("document.querySelector('.wz-delete-dialog .wz-delete-go')");
    await settle();
    const removed = !(await live('c4'));
    const pin3 = await place('su-p3');
    ok('D0 a Card is deleted, then a Page is placed', sel && confirmed && removed && !!pin3, { sel, confirmed, removed, pin3 });
    await undo();
    const back = await one('c4');
    ok('D1 Ctrl+Z brings the deleted Card back with its words', !!back && !back.gone && back.text === 'Delta' && await drawn('c4'), back);
    ok('D2 the Card placed since the delete stays', await stays('su-p3', pin3), await stored());

    // ---- ADD, then a Page placed
    const at = await empty();
    if (at) { await app.mouseMove(at.x, at.y); await click(at, 1); await click(at, 2); await sleep(700); }
    await ev("document.querySelector('.board-popup .board-popup-editor')?.focus(); null");
    await app.typeKeys('Made here'); await sleep(300);
    await app.key('Escape'); await sleep(400);
    await settle();
    const made = (await stored()).find((b) => b.text === 'Made here' && !b.gone) ?? null;
    const pin4 = await place('su-p4');
    ok('A0 a Card is added, then a Page is placed', !!at && !!made && !!pin4, { at, made, pin4 });
    await undo();
    ok('A1 Ctrl+Z takes the added Card away', !!made && !(await live(made.id)) && !(await drawn(made.id)), await stored());
    ok('A2 the Card placed since the add stays', await stays('su-p4', pin4), await stored());

    // ---- TWICE: two moves with a Page placed between them
    const x0 = await one('c1'), y0 = await one('c2');
    const first = await drag(el('c1'), 30, 30);
    const pin5 = await place('su-p5');
    const second = await drag(el('c2'), -30, 30);
    const x1 = await one('c1'), y1 = await one('c2');
    await undo();
    const y2 = await one('c2'), x2 = await one('c1');
    await undo();
    const x3 = await one('c1');
    ok('S1 two moves then two Ctrl+Z take both back, newest first, and the Card placed between them stays', first && second && (x1.x !== x0.x || x1.y !== x0.y) && (y1.x !== y0.x || y1.y !== y0.y)
      && y2.x === y0.x && y2.y === y0.y && x2.x === x1.x && x2.y === x1.y && x3.x === x0.x && x3.y === x0.y && await stays('su-p5', pin5), { first, second, x0, x1, x2, x3, y0, y1, y2, pin5 });

    // ---- THE ADDED CARD GOES TO THE TRASH: made, closed, opened again and written on, then taken back
    const editor = "document.querySelector('.board-popup .board-popup-editor')";
    const twice = async (p) => { await app.mouseMove(p.x, p.y); await click(p, 1); await click(p, 2); await sleep(700); };
    const write = async (words) => { await ev(`${editor}?.focus(); null`); await app.key('End'); await app.typeKeys(words); await sleep(300); await app.key('Escape'); await sleep(400); await settle(); };
    const place2 = await empty();
    if (place2) await twice(place2);
    await write('Keep me');
    const first2 = (await stored()).find((b) => b.text === 'Keep me' && !b.gone) ?? null;
    const again = first2 ? await spot(el(first2.id)) : null;
    if (again) await twice(again);
    await write(' and these later words');
    const WHOLE = 'Keep me and these later words';
    const full = first2 ? await one(first2.id) : null;
    ok('T0 a Card is made and closed, then opened again and written on', !!full && !full.gone && full.text === WHOLE, { place2, first2, again, full });
    await undo();
    ok('T1 Ctrl+Z takes the added Card off the Board', !!first2 && !(await live(first2.id)) && !(await drawn(first2.id)), await stored());
    const binned = first2 ? await ev(`window.wrizoTrashedCards().find((t) => t.boardId === 'su-board' && t.box.id === ${J(first2.id)})?.box.text ?? null`) : null;
    ok('T2 it is in the Trash with all its words', binned === WHOLE, { binned, stored: first2 && await one(first2.id) });
    const restored = first2 ? await ev(`window.wrizoRestoreDeleted('su-board', ${J(first2.id)})`) : false;
    await settle();
    const home = first2 ? await one(first2.id) : null;
    ok('T3 it comes back from the Trash with its words', restored === true && !!home && !home.gone && home.text === WHOLE, { restored, home });
  });
} catch (e) {
  ok('HARNESS the run reached its end', false, String((e && e.stack) || e).slice(0, 900));
}

console.log(`\nSPLIT-UNDO-KEEPS VERIFY: ${fails ? 'FAIL' : 'PASS'} (${count - fails}/${count} checks)`);
process.exit(fails ? 1 : 0);
