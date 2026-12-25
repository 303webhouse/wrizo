// THE INK STUDIO 2.1, SHEETS (data B1, Nick, Nov 23: "an ink box with a fixed shape (page, frame, spread) that opens large, in the place the text pop-up opens today ... Her typed notes ... ride as a second box
// locked to the sheet with the existing group link").
//   H1  Studio has a Sheets row on a Board (Page, Frame, Spread) and none on a Page
//   H2  Page makes a sheet card and opens it large, 2 by 3, whole on the screen
//   H3  a drag on the open sheet draws on that card, not on the Board
//   H4  the tools stand beside it; an arrow's head is sized in the sheet's own units, however the sheet is scaled
//   H5  her notes are typed under it and become a card locked to the sheet
//   H6  closed, the card on the Board shows the drawing, and keeps its shape
//   H7  a double click opens it again with its drawing and notes; Esc closes
//   H8  the card's menu has Open
//   H9  a Frame is 16 by 9, and one closed with no notes leaves no notes card
//   H10 Export from the open sheet sends the whole sheet
//   H11 the sheets, their drawing and notes are saved and stand after a reload
//   H12 Flux and Arbor: the sheet opens and her ink stands out on it
//   H13 the open Sheet's Studio lists its rows though the Board left its Sheets row open
//   H14 after that, a Page's Studio still lists its rows and its door to a Board
// THE REAL APP, trusted pointer events. Run: node scripts/harness/visual-2-sheets.mjs   (from apps/desktop; dist-web built)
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
  await app.emulateDpr(1, 1366, 768);

  const load = async () => { await app.evalJs(PAGE); await app.evalJs(PAGE3); };
  // a Page, then its Board through the "Draw on a Board" door: the Board stands open with INK out
  const openBoard = async (theme) => {
    await load();
    await run(app, `await window.__vi3.buildPage(${JSON.stringify(theme)}, 'The coat stayed on the seat.'); await window.__vi.sleep(1500); await window.__vi3.inkOnPaper(); await window.__vi.sleep(900);`);
    await run(app, 'await window.__vi.setStudio(true); await window.__vi.sleep(300);');
    // PARKED (INK, Dec 25: Shapes stands above the Studio: ask the whole tab for its rows). As it stood, verbatim:
    //> const onPage = await run(app, "return [...document.querySelectorAll('.wz-ink-studio-body [data-ink-row]')].map((e) => e.getAttribute('data-ink-row'));");
    const onPage = await run(app, "return [...document.querySelectorAll('.wz-ink-tab [data-ink-row]')].map((e) => e.getAttribute('data-ink-row'));");
    const board = await run(app, 'const b = await window.__vi3.throughTheDoor(); await window.__vi.sleep(900); return b;');
    return { board, onPage };
  };
  let { board, onPage } = await openBoard('machina');

  // a Board saves 2 s after her last change (components/board/geometry.ts AUTOSAVE_MS): wait that out, then flush
  const entry = () => run(app, `await new Promise((r) => setTimeout(r, 2400)); if (window.wrizoFlushNow) window.wrizoFlushNow(); const e = window.__vi3.entry(${JSON.stringify(board)}); return { boxes: (e && e.boxes) || [], strokes: (e && e.strokes) || [] };`);
  const live = (e) => e.boxes.filter((b) => !b.deletedAt && !b.purgedAt);
  const sheets = (e) => live(e).filter((b) => b.sheet);
  const rect = (sel) => run(app, `const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom, W: innerWidth, H: innerHeight };`);
  const mouse = (type, x, y, clickCount = 1) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount, pointerType: 'mouse' });
  const drag = async (pts) => {
    await mouse('mousePressed', pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) await mouse('mouseMoved', p[0], p[1]);
    await mouse('mouseReleased', pts.at(-1)[0], pts.at(-1)[1]);
    await sleep(700);
  };
  const { press: click, doublePress, unreached } = presser(app, sleep);
  const exists = (sel) => run(app, `return !!document.querySelector(${JSON.stringify(sel)});`);
  const esc = async () => { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(700); };
  // is there ink on a canvas inside `within`, at this point of the screen: the strongest pixel of a 3 x 3 patch
  const inkAt = (within, x, y) => run(app, `let best = null; for (const c of document.querySelectorAll(${JSON.stringify(within)} + ' canvas, canvas' + ${JSON.stringify(within)})) { const r = c.getBoundingClientRect(); if (!r.width || ${x} < r.left || ${x} > r.right || ${y} < r.top || ${y} > r.bottom) continue; const g = c.getContext('2d'); if (!g) continue; const d = g.getImageData(Math.round((${x} - r.left) * c.width / r.width) - 1, Math.round((${y} - r.top) * c.height / r.height) - 1, 3, 3).data; for (let i = 0; i < d.length; i += 4) if (!best || d[i + 3] > best[3]) best = [d[i], d[i + 1], d[i + 2], d[i + 3]]; } return best;`);
  const there = (px) => !!px && px[3] > 40;
  const studioRow = async (scope, row) => {
    const studio = `${scope} .wz-ink-studio`;
    if (await run(app, `return document.querySelector(${JSON.stringify(studio)})?.getAttribute('aria-expanded') !== 'true';`)) await click(studio);
    const open = await run(app, `return document.querySelector(${JSON.stringify(scope)} + ' [data-ink-row][aria-expanded="true"]')?.getAttribute('data-ink-row') ?? null;`);
    if (open && open !== row) await click(`${scope} [data-ink-row="${open}"]`);
    if (open !== row) await click(`${scope} [data-ink-row="${row}"]`);
  };
  const newSheet = async (shape) => { await studioRow('.wz-sliver-panel', 'sheets'); await click(`.wz-sliver-panel .wz-sheet-new[data-sheet="${shape}"]`, 1500); };

  await studioRow('.wz-sliver-panel', 'sheets');
  // PARKED - SUPERSEDED (Nick, Dec 4: icons before words; the choice is a picture that carries its name). The original, verbatim:
  // const onBoard = await run(app, "return { rows: [...document.querySelectorAll('.wz-sliver-panel [data-ink-row]')].map((e) => e.getAttribute('data-ink-row')), words: [...document.querySelectorAll('.wz-sheet-new')].map((e) => e.textContent.trim()) };");
  const onBoard = await run(app, "return { rows: [...document.querySelectorAll('.wz-sliver-panel [data-ink-row]')].map((e) => e.getAttribute('data-ink-row')), words: [...document.querySelectorAll('.wz-sheet-new')].map((e) => e.getAttribute('aria-label')) };");
  const before = await entry();
  ok('H1 a Sheets row on a Board, none on a Page', !onPage.includes('sheets') && onBoard.rows.join() === 'sheets' && onBoard.words.join() === 'Page,Frame,Spread', { onPage, onBoard });

  await newSheet('page');
  let e = await entry();
  const first = sheets(e)[0] ?? null;
  const sid = first?.id;
  let d = await rect('.wz-sheet-pop .wz-sheet-draw');
  const popped = await rect('.wz-sheet-pop');
  ok('H2 Page makes a sheet card and opens it large, 2 by 3, whole on the screen', sheets(e).length === 1 && first.kind === 'ink' && first.sheet === 'page' && first.strokes.length === 0 && !!d && Math.abs(d.h / d.w - 1.5) < 0.015 && d.h >= d.H * 0.5 && d.x >= 0 && d.y >= 0 && d.r <= d.W && d.b <= d.H && !!popped, { first: first && { kind: first.kind, sheet: first.sheet }, d });

  // which row is open is one setting for every ink tab: a tab that has no such row must show its others, not nothing
  const inSheet = await run(app, "return [...document.querySelectorAll('.wz-sheet-tools [data-ink-row]')].map((e) => e.getAttribute('data-ink-row'));");
  ok("H13 the open Sheet's Studio lists its rows, though the Board left its Sheets row open",['brushes', 'colour', 'shapes'].every((r) => inSheet.includes(r)), { inSheet });

  d = d ?? { x: 0, y: 0, w: 1, h: 1 };
  const at = (u, v) => [d.x + u * d.w, d.y + v * d.w];   // u, v: both in the sheet's widths, as points are saved
  await drag([at(0.2, 0.2), at(0.4, 0.25), at(0.6, 0.2)]);
  e = await entry();
  let strokes = sheets(e)[0]?.strokes ?? [];
  const p0 = strokes[0]?.points[0];
  const seen = there(await inkAt('.wz-sheet-draw', ...at(0.2, 0.2)));
  ok('H3 a drag on the open sheet draws on that card, not on the Board', strokes.length === 1 && !!p0 && Math.abs(p0.x - 0.2) < 0.005 && Math.abs(p0.y - 0.2) < 0.005 && e.strokes.length === before.strokes.length && seen, { n: strokes.length, p0, board: e.strokes.length, seen });

  await studioRow('.wz-sheet-tools', 'shapes');
  await click('.wz-sheet-tools [data-ink-row-body="shapes"] .wz-ink-form[data-form="arrow"]');
  d = (await rect('.wz-sheet-pop .wz-sheet-draw')) ?? d;
  await drag([at(0.2, 0.6), at(0.8, 0.6)]);
  e = await entry();
  strokes = sheets(e)[0]?.strokes ?? [];
  const arrow = strokes[1];
  const head = arrow?.shape ? Math.max(...arrow.points.filter((p) => Math.abs(p.y - arrow.shape.b.y) > 0.002).map((p) => Math.hypot(p.x - arrow.shape.b.x, p.y - arrow.shape.b.y))) : null;
  ok('H4 the tools stand beside it; the arrow head is 10 of the sheet\'s own 600', arrow?.shape?.kind === 'arrow' && head !== null && Math.abs(head - 10 / 600) < 0.0008, { kind: arrow?.shape?.kind, head, want: 10 / 600, shown: d.w });
  await click('.wz-sheet-tools .wz-ink-face .wz-ink-form[data-form="arrow"]');

  await run(app, "document.querySelector('.wz-sheet-notes .board-popup-editor')?.focus();");
  await app.type('Wide shot, dusk');
  await sleep(900);
  e = await entry();
  let sheet = sheets(e)[0], note = live(e).find((b) => b.kind === 'text' && sheet?.groupId && b.groupId === sheet.groupId);
  ok('H5 her notes become a card locked to the sheet, under it', !!note && note.text === 'Wide shot, dusk' && note.y >= sheet.y + sheet.h && Math.abs(note.x - sheet.x) < 0.001, { note: note && { text: note.text, y: note.y }, sheet: sheet && { y: sheet.y, h: sheet.h, groupId: !!sheet.groupId } });

  await click('.wz-sheet-pop .board-popup-done', 900);
  const card = await rect(`.board-box[data-box-id="${sid}"]`);
  const closed = !(await exists('.wz-sheet-pop'));
  const onCard = card ? there(await inkAt(`.board-box[data-box-id="${sid}"]`, card.x + 0.2 * card.w, card.y + 0.6 * card.w)) : false;
  ok('H6 closed, the card on the Board shows the drawing and keeps its shape', closed && !!card && Math.abs(card.h / card.w - 1.5) < 0.02 && onCard, { closed, card: card && { w: card.w, h: card.h }, onCard });

  await run(app, "await window.__vi.instrument('text'); await window.__vi.sleep(700);");
  const dbl = async () => {
    await run(app, `document.querySelector('.board-box[data-box-id="${sid}"]')?.scrollIntoView({ block: 'center', inline: 'center' });`);
    await sleep(400);
    await doublePress(`.board-box[data-box-id="${sid}"]`, 1500, { fy: 0.4 });
  };
  await dbl();
  d = await rect('.wz-sheet-pop .wz-sheet-draw');
  const again = d ? there(await inkAt('.wz-sheet-draw', d.x + 0.2 * d.w, d.y + 0.6 * d.w)) : false;
  const noteShown = await run(app, "return document.querySelector('.wz-sheet-notes .board-popup-editor')?.textContent.trim() ?? null;");
  await esc();
  const shut = !(await exists('.wz-sheet-pop'));
  ok('H7 a double click opens it again with its drawing and notes; Esc closes', again && noteShown === 'Wide shot, dusk' && shut, { again, noteShown, shut });

  // her right button on the card, then the menu's own line
  await click(`.board-box[data-box-id="${sid}"]`, 700, { button: 'right', fy: 0.4 });
  const items = await run(app, "return [...document.querySelectorAll('[role=\"menu\"] [role=\"menuitem\"]')].map((x) => x.textContent.trim());");
  await run(app, "[...document.querySelectorAll('[role=\"menu\"] [role=\"menuitem\"]')].find((x) => x.textContent.trim() === 'Open')?.setAttribute('data-vb-press', 'open');");
  await click('[data-vb-press="open"]', 1500);
  const byMenu = await exists('.wz-sheet-pop');
  ok('H8 the card\'s menu has Open', items.includes('Open') && byMenu, { items, byMenu });
  if (byMenu) await click('.wz-sheet-pop .board-popup-done', 900);

  await run(app, "await window.__vi.instrument('ink'); await window.__vi.sleep(900);");
  const cards = live(await entry()).length;
  await newSheet('frame');
  d = await rect('.wz-sheet-pop .wz-sheet-draw');
  await click('.wz-sheet-pop .board-popup-done', 900);
  e = await entry();
  ok('H9 a Frame is 16 by 9; closed with no notes it leaves no notes card', !!d && Math.abs(d.h / d.w - 9 / 16) < 0.01 && sheets(e).length === 2 && sheets(e)[1].sheet === 'frame' && live(e).length === cards + 1, { d: d && d.h / d.w, sheets: sheets(e).map((s) => s.sheet), added: live(e).length - cards });

  await app.evalJs("(() => { window.__out = []; const made = new Map(); const was = URL.createObjectURL; URL.createObjectURL = (b) => { const u = was.call(URL, b); made.set(u, b); return u; }; const click = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__out.push({ name: this.download, blob: made.get(this.href) }); return; } return click.call(this); }; return true; })()");
  await run(app, "await window.__vi.instrument('text'); await window.__vi.sleep(700);");
  await dbl();
  await click('.wz-sheet-tools .wz-ink-export');
  await click('.wz-sheet-tools .wz-ink-export-kind[data-kind="png"]', 1500);
  const out = await run(app, "const o = window.__out.at(-1); if (!o) return null; const bmp = await createImageBitmap(o.blob); return { name: o.name, w: bmp.width, h: bmp.height };");
  ok('H10 Export from the open sheet sends the whole sheet', !!out && out.w === 1200 && out.h === 1800 && out.name.endsWith('.png'), out ?? '');
  if (await exists('.wz-sheet-pop')) await click('.wz-sheet-pop .board-popup-done', 900);

  const was = await entry();
  await app.reload();
  await sleep(3000);
  await load();
  e = await entry();
  const pick = (x) => JSON.stringify(live(x).filter((b) => b.sheet || b.groupId).map((b) => [b.id, b.sheet ?? null, b.groupId ?? null, b.text ?? null, b.strokes ?? null]));
  ok('H11 the sheets, their drawing and notes are saved and stand after a reload', sheets(e).length === 2 && sheets(e)[0].strokes.length === 2 && pick(e) === pick(was), { sheets: sheets(e).length, strokes: sheets(e)[0]?.strokes.length });

  const themes = [];
  // parked (Arbor never ran: 'arbor' is no theme id, its id is 'plateau'): for (const theme of ['flux', 'arbor']) {
  for (const theme of ['flux', 'plateau']) {
    await app.goto('/');
    await sleep(800);
    const opened = await openBoard(theme);
    board = opened.board;
    const worn = await run(app, "return document.documentElement.getAttribute('data-theme');");   // setTheme ignores an unknown id: say which theme this really is
    await newSheet('frame');
    d = await rect('.wz-sheet-pop .wz-sheet-draw');
    const stood = await run(app, "return { theme: document.documentElement.getAttribute('data-theme'), board: !!document.querySelector('.board-canvas'), rows: [...document.querySelectorAll('.wz-sliver-panel [data-ink-row]')].map((e) => e.getAttribute('data-ink-row')), studio: document.querySelector('.wz-sliver-panel .wz-ink-studio')?.getAttribute('aria-expanded') ?? null, made: !!document.querySelector('.wz-sheet-new'), pop: !!document.querySelector('.wz-sheet-pop') };");
    let px = null, bg = null;
    if (d) {
      await drag([[d.x + 0.2 * d.w, d.y + 0.3 * d.h], [d.x + 0.8 * d.w, d.y + 0.3 * d.h]]);
      px = await inkAt('.wz-sheet-draw', d.x + 0.5 * d.w, d.y + 0.3 * d.h);
      bg = await run(app, "return (getComputedStyle(document.querySelector('.wz-sheet-draw')).backgroundColor.match(/[\\d.]+/g) || []).map(Number);");
    }
    const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    const solid = !!bg && (bg.length === 3 || bg[3] > 0.9);
    themes.push({ theme, worn, stood, hash: board, onPage: opened.onPage, d: !!d && d.b <= d.H && d.r <= d.W, solid, diff: px && bg ? Math.round(Math.abs(lum(px) - lum(bg)) * (px[3] / 255)) : null });
    if (d) await click('.wz-sheet-pop .board-popup-done', 900);
  }
  ok('H12 Flux and Arbor: the sheet opens whole and her ink stands out on it', themes.every((t) => t.worn === t.theme && t.d && t.solid && t.diff > 60), themes);
  // the second theme starts from a Board whose Sheets row was left open
  ok("H14 after that, a Page's Studio still lists its rows and its door leads to a Board",themes.every((t) => t.onPage.includes('brushes') && t.onPage.includes('shapes') && !!t.hash), themes.map((t) => ({ theme: t.theme, onPage: t.onPage, hash: t.hash })));

  // Escape is for the Sheet alone: the drawer behind it stays out and the Board stays in ink, so her tool stays in her hand
  const behind = () => run(app, "return { pop: !!document.querySelector('.wz-sheet-pop'), drawer: document.querySelector('.wz-sliver-panel')?.getAttribute('data-open') ?? null, ink: document.querySelector('.wz-board-ink-sheet')?.getAttribute('data-ink') ?? null };");
  const escapes = [];
  // parked (Arbor never ran: 'arbor' is no theme id, its id is 'plateau'): for (const theme of ['machina', 'flux', 'arbor']) {
  for (const theme of ['machina', 'flux', 'plateau']) {
    await app.goto('/');
    await sleep(800);
    board = (await openBoard(theme)).board;
    const worn = await run(app, "return document.documentElement.getAttribute('data-theme');");   // setTheme ignores an unknown id: say which theme this really is
    await newSheet('frame');
    const open = await behind();
    await esc();
    await sleep(600);
    escapes.push({ theme, worn, open, shut: await behind() });
  }
  const stays = (b) => b.drawer === 'true' && b.ink === 'true';
  ok('H15 Escape closes the Sheet only: the drawer stays out and the Board stays in ink', escapes.length === 3 && escapes.every((t) => t.worn === t.theme && t.open.pop && stays(t.open) && !t.shut.pop && stays(t.shut)), escapes);
  ok('R every press landed on a control she can see and reach', unreached.length === 0, unreached);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-2-SHEETS VERIFY: ${checks.length && !failed ? `PASS - ${checks.length}/${checks.length}` : `FAIL - ${failed}/${checks.length} failed`}`);
process.exit(checks.length && !failed ? 0 : 1);
