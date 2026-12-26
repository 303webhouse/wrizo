// THE BOARD'S UNDO PUTS BACK ONLY WHAT THE ACTION CHANGED (TRUST; Fable, Dec 5, 5:36 am). A Card added after a move, and words written on a Card
// after any action, stay. One Board in the app; the four actions Undo knows (move, resize, delete, ungroup), each with something done after it.
// The Board has no Redo: Ctrl+Shift+Z and Ctrl+Y must change nothing.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, x, y, over = {}) => ({ id, kind: 'text', text, x, y, w: 0.2, h: 0.08, z: 0, ...over });

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const el = (id) => `document.querySelector('.board-canvas .board-box[data-box-id=${J(id)}]')`;
    // only what a real pointer can see and reach
    const spot = (find, dy) => ev(`(() => { const b = (${find}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + ${dy ?? 'r.height / 2'}; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
    const click = async (p, button = 'left', clickCount = 1) => {
      await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button, buttons: button === 'left' ? 1 : 2, clickCount, pointerType: 'mouse' });
      await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button, buttons: 0, clickCount, pointerType: 'mouse' });
    };
    const press = async (find, dy) => {
      const p = await spot(find, dy);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await click(p); await sleep(900);
      return true;
    };
    const drag = async (find, dx, dy, from) => {
      const p = await spot(find, from);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y);
      for (let i = 1; i <= 12; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x + (dx * i) / 12, y: p.y + (dy * i) / 12, button: 'left', buttons: 1, pointerType: 'mouse' }); await sleep(30); }
      await app.mouseUp(p.x + dx, p.y + dy); await sleep(600);
      return true;
    };
    const saved = () => sleep(3200);   // past the Board's own save
    const stored = () => ev("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'bu-board'); return (e?.boxes || []).filter((b) => !b.deletedAt && !b.purgedAt).map((b) => ({ id: b.id, text: b.text || '', x: Math.round(b.x * 1000), y: Math.round(b.y * 1000), w: Math.round(b.w * 1000), h: Math.round(b.h * 1000), group: b.groupId || null })); })()");
    const one = async (id) => (await stored()).find((b) => b.id === id) ?? null;
    const added = async (words) => (await stored()).find((b) => b.text === words) ?? null;
    const shows = (words) => ev(`[...document.querySelectorAll('.board-canvas .board-box')].some((e) => e.textContent.includes(${J(words)}))`);
    const done = () => press("document.querySelector('.board-popup-done')");
    /** Open a Card that is already there (a double click) and write on it. */
    const writeOn = async (id, words) => {
      const p = await spot(el(id), 14);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await click(p, 'left', 1); await click(p, 'left', 2); await sleep(900);
      if (!(await ev("!!document.querySelector('.board-popup-done')"))) return false;
      await app.type(words); await sleep(400);
      return done();
    };
    // SUPERSEDED (POLISH, Dec 5; Fable, 3:07 pm: L52's Board has its menus over it, so a Card under the open Front menu could not be pressed; TRUST's check): as it stood, verbatim:
    // const addCard = async (words) => {
    //   const open = (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'")) || await press("document.querySelector('.wz-sliver-grip')");
    //   const pressed = open && await press("[...document.querySelectorAll('.wz-sliver-panel .wz-sliver-item-btn')].find((e) => e.getClientRects().length && /^Add Card$/i.test(e.textContent.trim()))");
    //   if (!pressed) return false;
    //   await app.type(words); await sleep(400);
    //   return done();
    // };
    const addCard = async (words) => {
      // SUPERSEDED (Dec 25, piece H: a Board's side handles are gone; its tools are the squares on its edges, its other views and its filter stand under More), verbatim:
      //> const open = (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'")) || await press("document.querySelector('.wz-sliver-grip')");
      //> const pressed = open && await press("[...document.querySelectorAll('.wz-sliver-panel .wz-sliver-item-btn')].find((e) => e.getClientRects().length && /^Add Card$/i.test(e.textContent.trim()))");
      const pressed = await press("document.querySelector('[data-board-edge=\"card\"]')");
      if (!pressed) return false;
      await app.type(words); await sleep(400);
      const kept = await done();
      // then the menu is shut, as she would shut it: since the Board takes the screen the Front menu lies over its Cards
      // SUPERSEDED (Dec 25, piece H: a Board's side handles are gone; its tools are the squares on its edges, its other views and its filter stand under More), verbatim:
      //> const shut = await press("document.querySelector('.wz-sliver[data-open=\"true\"] .wz-sliver-grip')");
      //> return kept && shut && await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'");
      return kept;
    };
    const key = async (k, opts) => { await ev('document.activeElement && document.activeElement.blur(); null'); await app.keyCombo(k, opts); await saved(); };

    const board = { id: 'bu-board', text: 'Undo board', pageType: 'board', projectId: null, source: 'page', origin: 'loose', createdAt: AT, updatedAt: AT, boxes: [
      card('bu-a', 'Alpha', 0.3, 0.05), card('bu-b', 'Beta', 0.05, 0.25), card('bu-g1', 'Gee one', 0.35, 0.25, { groupId: 'bu-g' }), card('bu-g2', 'Gee two', 0.35, 0.34, { groupId: 'bu-g' }),
    ] };

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); localStorage.setItem('wrizo-ask-before-delete','0'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoApplyRemoteBoard === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoApplyRemoteBoard(${J(board)}); null`);
    await ev("location.hash = '#/page/bu-board'");
    // SUPERSEDED (Dec 25, piece H: a Board's side handles are gone; its tools are the squares on its edges, its other views and its filter stand under More), verbatim:
    //> await app.waitFor(`!!${el('bu-a')} && !!document.querySelector('.wz-sliver-grip') && !document.querySelector('.wz-splash')`, { label: 'the Board', timeout: 20000 });
    await app.waitFor(`!!${el('bu-a')} && !!document.querySelector('[data-board-strip]') && !document.querySelector('.wz-splash')`, { label: 'the Board', timeout: 20000 });
    await sleep(1500);

    // ---- MOVE, then a Card added and words written on another
    const a0 = await one('bu-a');
    const moved = await drag(el('bu-a'), 150, 60, 14);
    await saved();
    const a1 = await one('bu-a');
    const wrote = await writeOn('bu-b', ' kept after the move');
    const made = await addCard('Added after the move');
    await saved();
    const b1 = await one('bu-b');
    ok('M0 a move, then words on another Card and a new Card, all saved', moved && wrote && made && (a1.x !== a0.x || a1.y !== a0.y) && b1.text.includes('kept after the move') && !!(await added('Added after the move')), { moved, wrote, made, a0, a1, b1 });
    await key('z');
    const a2 = await one('bu-a');
    ok('M1 Ctrl+Z puts the moved Card back', a2.x === a0.x && a2.y === a0.y, { a0, a2 });
    ok('M2 the Card added after the move stays, stored and on the Board', !!(await added('Added after the move')) && await shows('Added after the move'), await stored());
    ok('M3 the words written on another Card after the move stay, stored and on the Board', (await one('bu-b')).text.includes('kept after the move') && await shows('kept after the move'), await one('bu-b'));
    const before = J(await stored());
    await key('z', { shift: true });
    await key('y');
    ok('M4 there is no Redo on a Board: Ctrl+Shift+Z and Ctrl+Y change nothing', J(await stored()) === before, await stored());

    // ---- RESIZE, then words written. The Card is written on first, so its height is already the one the app gives it (an untouched seeded Card keeps its seeded height until it is fitted)
    await writeOn('bu-a', ' fitted');
    await saved();
    const r0 = await one('bu-a');
    await press(el('bu-a'), 14);
    const sized = await drag(`${el('bu-a')}?.querySelector('.board-handle')`, 90, 50);
    await saved();
    const r1 = await one('bu-a');
    const wrote2 = await writeOn('bu-b', ' and after the resize');
    await saved();
    ok('R0 a resize, then words on another Card, saved', sized && wrote2 && (r1.w !== r0.w || r1.h !== r0.h) && (await one('bu-b')).text.includes('and after the resize'), { sized, wrote2, r0, r1 });
    await key('z');
    const r2 = await one('bu-a');
    ok('R1 Ctrl+Z puts the Card\'s size back, and leaves it where it was', r2.w === r0.w && r2.h === r0.h && r2.x === r0.x && r2.y === r0.y, { r0, r2 });
    ok('R2 the words written after the resize stay', (await one('bu-b')).text.includes('and after the resize') && await shows('and after the resize'), await one('bu-b'));

    // ---- DELETE, then a Card added
    const gone = await press(el('bu-b'), 14);
    await ev('document.activeElement && document.activeElement.blur(); null');
    await app.key('Delete');
    await saved();
    const removed = !(await one('bu-b'));
    const made2 = await addCard('Added after the delete');
    await saved();
    ok('D0 a Card is deleted, then another added', gone && removed && made2 && !!(await added('Added after the delete')), { gone, removed, made2 });
    await key('z');
    const back = await one('bu-b');
    ok('D1 Ctrl+Z brings the deleted Card back with its words', !!back && back.text.includes('kept after the move') && await shows('kept after the move'), back);
    ok('D2 the Card added after the delete stays', !!(await added('Added after the delete')) && await shows('Added after the delete'), await stored());

    // ---- UNGROUP, then words written on one of them
    const g = await spot(el('bu-g1'), 14);
    if (g) { await app.mouseMove(g.x, g.y); await click(g, 'right'); await sleep(700); }
    const ungrouped = !!g && await press("[...document.querySelectorAll('[role=\"menuitem\"], .wz-context-menu button, .context-menu button, button')].find((e) => e.getClientRects().length && /^Ungroup$/i.test(e.textContent.trim()))");
    await saved();
    const split = (await one('bu-g1')).group === null && (await one('bu-g2')).group === null;
    const wrote3 = await writeOn('bu-g2', ' after ungrouping');
    await saved();
    ok('G0 two grouped Cards are ungrouped, then words written on one', ungrouped && split && wrote3 && (await one('bu-g2')).text.includes('after ungrouping'), { ungrouped, split, wrote3, g2: await one('bu-g2') });
    await key('z');
    const g1 = await one('bu-g1'), g2 = await one('bu-g2');
    ok('G1 Ctrl+Z groups them again', g1.group === 'bu-g' && g2.group === 'bu-g', { g1, g2 });
    ok('G2 the words written after ungrouping stay', g2.text.includes('after ungrouping') && await shows('after ungrouping'), g2);
  });
} catch (e) {
  ok('HARNESS the run reached its end', false, String((e && e.stack) || e).slice(0, 900));
}

console.log(`\nBOARD-UNDO-KEEPS VERIFY: ${fails ? 'FAIL' : 'PASS'} (${count - fails}/${count} checks)`);
process.exit(fails ? 1 : 0);
