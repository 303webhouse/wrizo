// THE ERASER'S RING FOLLOWS THE ERASER (Nick, Dec 4, 11:28 am: "once you start erasing, the circle stays wherever it initially was"). While a stroke is under way its moves are heard on window and stopped
// there (item 126), so the hover listener that placed the ring never heard them. On a Board, in an opened Sheet (painted small) and on a Page (painted large at 1920), in each theme:
//   E1  eraser armed, mouse: at three points of a 200 px drag the ring is shown and stands on the pointer; the drag rubbed
//   E2  the same with a pen
//   E3  the pen's eraser end, the toggle not armed (buttons bit 32): the ring shows and follows for that stroke, and goes when she lifts
//   E4  the landing dot is out of sight for the length of a stroke, and back at the next hover
// THE REAL APP. E1, E2 and E4 are trusted pointer events. E3 is synthetic: the browser's input protocol has no way to press a pen's eraser end.
// Run: node scripts/harness/visual-eraser-ring.mjs   (from apps/desktop; dist-web built)
import fs from 'node:fs';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');

const PAGE = fs.readFileSync(new URL('./visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('./visual-ink/page-1a3.js', import.meta.url), 'utf8');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);

await withHarness(async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  const load = async () => { await app.evalJs(PAGE); await app.evalJs(PAGE3); };
  const { press, unreached } = presser(app, sleep);
  const exists = (sel) => run(app, `return !!document.querySelector(${JSON.stringify(sel)});`);

  const send = (type, p, pointerType, down) => app.cdp('Input.dispatchMouseEvent', {
    type, x: p[0], y: p[1], pointerType,
    button: type === 'mouseMoved' && !down ? 'none' : 'left',
    buttons: down && type !== 'mouseReleased' ? 1 : 0,
    clickCount: type === 'mouseMoved' ? 0 : 1,
    ...(pointerType === 'pen' && down ? { force: 0.5 } : {}),
  });
  // 200 px across the part of the drawing she can see; null (and kept) when the drawing is not what the pointer meets there
  const path = async (sheet, row) => {
    const at = await run(app, `const el = document.querySelector(${JSON.stringify(sheet)}); if (!el) return null; const r = el.getBoundingClientRect(); const top = Math.max(0, r.top), bottom = Math.min(innerHeight, r.bottom), left = Math.max(0, r.left), right = Math.min(innerWidth, r.right);
      const x = Math.round(left + (right - left) * 0.5 - 60), y = Math.round(top + (bottom - top) * ${row});
      const miss = [x, x + 100, x + 200].map((px) => { const e = document.elementFromPoint(px, y); return e && e.closest(${JSON.stringify(sheet)}) ? null : e ? e.tagName.toLowerCase() + '.' + String(e.getAttribute('class') || '').split(' ')[0] : 'nothing'; }).filter(Boolean);
      return { x, y, miss, scale: el.offsetWidth ? r.width / el.offsetWidth : 0 };`);
    if (!at || at.miss.length) { unreached.push({ selector: sheet, why: at ? 'under ' + at.miss.join(', ') : 'not there' }); return null; }
    return { points: [0, 50, 100, 150, 200].map((d) => [at.x + d, at.y]), scale: at.scale };
  };
  const mark = (sheet, cls) => run(app, `const e = document.querySelector(${JSON.stringify(`${sheet} .${cls}`)}); if (!e) return { on: false }; const r = e.getBoundingClientRect(); return { on: getComputedStyle(e).display !== 'none', cx: r.left + r.width / 2, cy: r.top + r.height / 2 };`);
  const on = (m, p) => !!m && m.on && Math.hypot(m.cx - p[0], m.cy - p[1]) <= 1.5;
  const off = (m) => !!m && !m.on;

  // a drag, reading the ring and the dot at the second, third and fourth points
  const stroke = async (sheet, row, pointerType) => {
    const way = await path(sheet, row);
    if (!way) return null;
    const [a, ...rest] = way.points;
    await send('mouseMoved', [a[0] - 1, a[1]], pointerType, false);
    await send('mouseMoved', a, pointerType, false);
    await sleep(150);
    const dotBefore = await mark(sheet, 'ink-dot');
    await send('mousePressed', a, pointerType, true);
    const seen = [];
    for (const p of rest.slice(0, 3)) {
      await send('mouseMoved', p, pointerType, true);
      await sleep(80);
      seen.push({ p, ring: await mark(sheet, 'ink-eraser-ring'), dot: await mark(sheet, 'ink-dot') });
    }
    await send('mouseMoved', rest[3], pointerType, true);
    await send('mouseReleased', rest[3], pointerType, true);
    await sleep(500);
    await send('mouseMoved', [rest[3][0] + 6, rest[3][1]], pointerType, false);
    await sleep(150);
    return { seen, dotBefore, dotAfter: await mark(sheet, 'ink-dot'), after: [rest[3][0] + 6, rest[3][1]], ringAfter: await mark(sheet, 'ink-eraser-ring'), scale: way.scale };
  };
  // the pen's eraser end: bit 32 of `buttons`
  const hardware = async (sheet, row) => {
    const way = await path(sheet, row);
    if (!way) return null;
    const fire = (type, p, buttons) => run(app, `const el = document.querySelector(${JSON.stringify(sheet)}); el.dispatchEvent(new PointerEvent('${type}', { bubbles: true, cancelable: true, composed: true, pointerId: 77, pointerType: 'pen', clientX: ${p[0]}, clientY: ${p[1]}, buttons: ${buttons}, button: ${type === 'pointermove' ? -1 : 5}, pressure: ${buttons ? 0.5 : 0} }));`);
    const [a, ...rest] = way.points;
    await fire('pointerdown', a, 32);
    const seen = [];
    for (const p of rest.slice(0, 3)) { await fire('pointermove', p, 32); await sleep(80); seen.push({ p, ring: await mark(sheet, 'ink-eraser-ring') }); }
    await fire('pointerup', rest[2], 0);
    await sleep(500);
    return { seen, after: await mark(sheet, 'ink-eraser-ring') };
  };

  const tally = {};
  const note = (key, where, pass, detail) => { (tally[key] ??= []).push({ where, pass, detail }); };
  // one surface: the pen, then the eraser end, then the armed eraser
  const surface = async (where, sheet, eraser, strokes) => {
    const before = await strokes();
    const inked = await stroke(sheet, 0.35, 'mouse');
    note('E4', where, !!inked && inked.dotBefore.on && inked.seen.every((s) => off(s.dot)) && on(inked.dotAfter, inked.after), inked && { before: inked.dotBefore.on, during: inked.seen.map((s) => s.dot.on), after: inked.dotAfter.on });
    const hard = await hardware(sheet, 0.45);
    note('E3', where, !!hard && hard.seen.every((s) => on(s.ring, s.p)) && off(hard.after), hard && { during: hard.seen.map((s) => on(s.ring, s.p)), after: hard.after.on });
    await press(eraser, 600);
    for (const [key, pointerType, row] of [['E1', 'mouse', 0.55], ['E2', 'pen', 0.65]]) {
      const rubbed = await stroke(sheet, row, pointerType);
      const now = await strokes();
      note(key, where, !!rubbed && rubbed.seen.every((s) => on(s.ring, s.p)) && on(rubbed.ringAfter, rubbed.after) && now.filter((s) => s.eraser).length > before.filter((s) => s.eraser).length,
        rubbed && { scale: +rubbed.scale.toFixed(2), off: rubbed.seen.map((s) => (s.ring.on ? Math.round(Math.hypot(s.ring.cx - s.p[0], s.ring.cy - s.p[1])) : 'hidden')), after: on(rubbed.ringAfter, rubbed.after), strokes: now.length });
    }
    await press(eraser, 600);
  };

  const themes = [];
  for (const theme of ['machina', 'flux', 'plateau']) {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await sleep(800);
    await load();
    await run(app, `window.wrizoTheme.set(${JSON.stringify(theme)});`);
    await sleep(500);
    themes.push(await run(app, "return document.documentElement.getAttribute('data-theme');"));
    const bid = `ring-${theme}`;
    // PARKED (INK, Dec 25: a Board made this moment opens with a Card over everything (piece H), so the fixture is a Board she made earlier). As it stood, verbatim:
    //> await run(app, `window.wrizoCreateJournalPage(${JSON.stringify({ id: bid, text: 'Board', pageType: 'board', boxes: [], strokes: [], origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); location.hash = '#/page/${bid}';`);
    await run(app, `window.wrizoCreateJournalPage(${JSON.stringify({ createdAt: '2026-01-01T00:00:00.000Z', id: bid, text: 'Board', pageType: 'board', boxes: [], strokes: [], origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); location.hash = '#/page/${bid}';`);
    await app.waitFor("!!document.querySelector('.board-canvas')", { label: 'the Board', timeout: 20000 });
    await sleep(1500);
    // PARKED (INK, Dec 25: a Board's Ink is behind its Draw square). As it stood, verbatim:
    //> if (await run(app, "return document.querySelector('.wz-sliver-grip')?.getAttribute('aria-expanded') === 'false';")) await press('.wz-sliver-grip', 700);
    //> await press('#wz-sliver-tab-ink', 1500);
    await press('[data-board-edge="draw"]', 1500);
    const entry = (id) => run(app, `await new Promise((r) => setTimeout(r, 2400)); window.wrizoFlushNow(); return window.__vi3.entry(${JSON.stringify(id)});`);
    await surface(`${theme} Board`, '.wz-board-ink-sheet', '.wz-sliver-panel .wz-ink-eraser', async () => (await entry(bid))?.strokes ?? []);

    if (await run(app, "return document.querySelector('.wz-sliver-panel .wz-ink-studio')?.getAttribute('aria-expanded') !== 'true';")) await press('.wz-sliver-panel .wz-ink-studio', 600);
    if (!(await exists('.wz-sliver-panel .wz-sheet-new[data-sheet="spread"]'))) await press('.wz-sliver-panel [data-ink-row="sheets"]');
    await press('.wz-sliver-panel .wz-sheet-new[data-sheet="spread"]', 1500);
    await surface(`${theme} Sheet`, '.wz-sheet-draw', '.wz-sheet-tools .wz-ink-eraser', async () => ((await entry(bid))?.boxes ?? []).find((b) => b.sheet)?.strokes ?? []);
    await press('.wz-sheet-pop .board-popup-done', 900);

    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await sleep(800);
    await load();
    const pid = await run(app, `const id = await window.__vi3.buildPage(${JSON.stringify(theme)}, 'The coat stayed on the seat.'); await window.__vi.sleep(1500); await window.__vi3.inkOnPaper(); await window.__vi.sleep(900); return id;`);
    await surface(`${theme} Page`, '.wz-ink-sheet', '.wz-sliver-panel .wz-ink-eraser', async () => (await entry(pid))?.strokes ?? []);
  }

  const verdict = (key, name) => ok(name, (tally[key] ?? []).length === 9 && tally[key].every((t) => t.pass), (tally[key] ?? []).filter((t) => !t.pass).slice(0, 4).concat((tally[key] ?? []).every((t) => t.pass) ? (tally[key] ?? []).slice(0, 3) : []));
  ok('T each theme asked for is the theme worn', themes.join() === 'machina,flux,plateau', themes);
  verdict('E1', 'E1 eraser armed, mouse: the ring stands on the pointer through the drag, on a Board, a Sheet and a Page');
  verdict('E2', 'E2 eraser armed, pen: the same');
  verdict('E3', 'E3 the pen\'s eraser end: the ring shows and follows for that stroke, and goes when she lifts');
  verdict('E4', 'E4 the landing dot is out of sight for the length of a stroke, and back at the next hover');
  ok('R every press landed on a control or a drawing she can see and reach', unreached.length === 0, unreached.slice(0, 6));
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-ERASER-RING VERIFY: ${checks.length && !failed ? `PASS - ${checks.length}/${checks.length}` : `FAIL - ${failed}/${checks.length} failed`}`);
process.exit(checks.length && !failed ? 0 : 1);
