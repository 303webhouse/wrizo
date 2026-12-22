// nomad-n2-float.mjs - THE MENU FLOATS FROM ITS POINT (round 2, Nick's B: "The User should be able to click on any star/grain on the left and have the Front menu unfurl, up from the bottom if it's
// lower on the screen; down from the top if at the top of the screen"; pictures 04a, 04b: "A menu always stays inside its own margin and never covers her words"). Nomad by day at 2560 x 1250, a Page,
// every gesture real (the pointer, the right button, Ctrl+[ through CDP), read from what is on screen:
//   F0  premise: Nomad, her Page, doors on both sides
//   F1  a press on the left side's highest door opens the Front menu just below it (its top 10 to 40 px under the door), over the door's column, inside the left margin (rail to her words), square, on screen
//   F2  the doors stand where they stood (each within 1 px): the menu floats over the sky and takes no margin
//   F3  Esc folds it away
//   F4  a press on the right side's lowest door opens the Back menu just above it (its bottom 10 to 40 px over the door), inside the right margin, square, on screen
//   F5  a right-click on the bare ground left of her page, high up, opens the Front menu just below that point
//   F6  Ctrl+[ opens the Front menu below the left side's highest door
//   F7  by night, F1 again
//   F10 at 1366 x 768 by day, the Back menu floating from a right door moves neither the page nor the doors (the frames, Dec 20: the page still yielded to it)
//   F9  each floating menu stays in the page's band, clear of the top bar and the corner signs (the frames, Dec 20: from a door just below the middle the Front menu rose over SHELF / Thesis)
//   F8  each floating menu shows what is in it: its body as tall as its contents, or at least 200 px and scrolling (the frames, Dec 20: the Front menu's body had collapsed to nothing)
// Run: node scripts/harness/nomad-n2-float.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (x) => JSON.stringify(x);
const PAGE = 'nomad-float';
const EXPECTED = 11;
const W = 2560, H = 1250;
const DOORS = "[...document.querySelectorAll('.nomad-door')].map((d) => { const b = d.getBoundingClientRect(); return { side: d.getAttribute('data-side'), x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2), w: Math.round(b.width) }; }).filter((d) => d.w > 0)";
// the open menu matched by `sel`: its box, corners, whether it is shown; and the margins it must keep to
const MENU = (sel) => `(() => { const p = document.querySelector(${J(sel)}); if (!p) return null; const b = p.getBoundingClientRect(), s = getComputedStyle(p);
  const words = (document.querySelector('.forward-only-editor') || document.querySelector('.mode-page')).getBoundingClientRect(); const rail = document.querySelector('.desk-frame-strip');
  return { open: p.getAttribute('data-open'), shown: parseFloat(s.opacity) > 0.5 && s.visibility !== 'hidden', left: Math.round(b.left), right: Math.round(b.right), top: Math.round(b.top), bottom: Math.round(b.bottom), w: Math.round(b.width),
    radius: Math.max(...[s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius].map((v) => parseFloat(v) || 0)), wordsLeft: Math.round(words.left), wordsRight: Math.round(words.right),
    railRight: rail ? Math.round(rail.getBoundingClientRect().right) : 0, band: (() => { const q = document.querySelector('.mode-page').getBoundingClientRect(); return [Math.round(q.top), Math.round(q.bottom)]; })(), body: (() => { const d = p.querySelector('.wz-drawer-body'); return d ? [d.clientHeight, d.scrollHeight] : null; })(), vh: innerHeight, vw: innerWidth, at: [document.documentElement.getAttribute('data-nomad-front-at'), document.documentElement.getAttribute('data-nomad-back-at')] }; })()`;
const FRONT = ".wz-sliver-panel";
const BACK = ".wz-tutor-panel";
const shownIn = (m, side) => !!m && m.shown && m.open === 'true' && m.radius <= 0.5 && m.top >= 0 && m.bottom <= m.vh && m.w >= 200 && (side === 'left' ? m.left >= m.railRight - 1 && m.right <= m.wordsLeft + 1 : m.left >= m.wordsRight - 1 && m.right <= m.vw + 1);
// mend H (Fable 11:46 am, item 4): the menu touches the door's ring; by night the ring's radius is 9, so F7 reads 'touching' (6 to 40 px) where the day's lines keep 10 to 40
const touchBelow = (m, p) => !!m && !!p && m.top - p.y >= 6 && m.top - p.y <= 40 && p.x >= m.left - 30 && p.x <= m.right + 30;
// beside (NOMAD N2 mend J, Fable, Dec 21, 9:23 pm, item 3): holding more than fits above or below the point, the menu stands beside it, its near edge at the ring (within 30, the door's own width), the point within its height
const besideOf = (m, p) => !!m && !!p && Array.isArray(m.at) && m.at[0] === 'beside' && ((m.left >= p.x && m.left - p.x <= 30) || (m.right <= p.x && p.x - m.right <= 30)) && m.top <= p.y && m.bottom >= p.y;
const below = (m, p) => !!m && !!p && m.top - p.y >= 10 && m.top - p.y <= 40 && p.x >= m.left - 30 && p.x <= m.right + 30;
const above = (m, p) => !!m && !!p && p.y - m.bottom >= 10 && p.y - m.bottom <= 40 && p.x >= m.left - 30 && p.x <= m.right + 30;

await withHarness(async (app) => {
  const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const click = async (p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(1100); };
  const rightClick = async (p) => {
    await app.mouseMove(p.x, p.y);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'right', buttons: 2, clickCount: 1 });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'right', buttons: 0, clickCount: 1 });
    await sleep(1100); };
  const away = async () => { await app.mouseMove(Math.round(W / 2), 40); await sleep(300); };
  const reset = async () => { await app.key('Escape'); await sleep(250); await app.key('Escape'); await app.evalJs('document.activeElement && document.activeElement.blur()'); await away(); await sleep(700); };
  const highest = (ds, side) => ds.filter((d) => d.side === side).sort((a, b) => a.y - b.y)[0];
  const lowest = (ds, side) => ds.filter((d) => d.side === side).sort((a, b) => b.y - a.y)[0];

  await app.emulateDpr(1, W, H);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${J({ id: PAGE, text: 'The morning light came in low across the table. '.repeat(30), createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await sleep(600);
  await app.evalJs(`localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1'); history.replaceState(null, '', '/?reorg=1&nomad=1#/')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk again', timeout: 20000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', 'light'); location.hash = '#/page/${PAGE}'`);
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.nomad-here')", { label: 'the page and the cairn', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await sleep(1800);
  await app.evalJs('document.activeElement && document.activeElement.blur()');
  await away();
  const worn = await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-nomad-room')]");
  const doors0 = await app.evalJs(DOORS);
  ok('F0 premise: Nomad by day, her Page, doors on both sides', worn[0] === 'nomad' && worn[1] === 'light' && doors0.some((d) => d.side === 'left') && doors0.some((d) => d.side === 'right'), J({ worn, doors0 }));

  // F1, F2, F3: the left side's highest door
  const hl = highest(doors0, 'left');
  let f1 = null, doors1 = null, f3 = null;
  if (hl) { await click(hl); f1 = await app.evalJs(MENU(FRONT)); doors1 = await app.evalJs(DOORS); await reset(); await sleep(400); f3 = await app.evalJs(MENU(FRONT)); }
  // PARKED, NOT DELETED (mend J item 3: a menu that holds more than fits below the door opens beside it). As it stood:
  //>ok('F1 a press on the left side\'s highest door opens the Front menu just below it, inside the left margin, square, on screen', shownIn(f1, 'left') && below(f1, hl), J({ door: hl, menu: f1 }));
  ok('F1 a press on the left side\'s highest door opens the Front menu just below it, or beside it where it holds more than fits (mend J), inside the left margin, square, on screen', shownIn(f1, 'left') && (below(f1, hl) || besideOf(f1, hl)), J({ door: hl, menu: f1 }));
  const still = !!doors1 && doors1.length === doors0.length && doors0.every((d, i) => Math.abs(d.x - doors1[i].x) <= 1 && Math.abs(d.y - doors1[i].y) <= 1);
  ok('F2 the doors stand where they stood while it is open (each within 1 px)', still, J({ before: doors0, open: doors1 }));
  ok('F3 Esc folds it away', !!f3 && f3.open !== 'true' && !f3.shown, J(f3));

  // F4: the right side's lowest door
  const lr = lowest(doors0, 'right');
  let f4 = null;
  if (lr) { await click(lr); f4 = await app.evalJs(MENU(BACK)); await reset(); }
  ok('F4 a press on the right side\'s lowest door opens the Back menu just above it, inside the right margin, square, on screen', shownIn(f4, 'right') && above(f4, lr), J({ door: lr, menu: f4 }));

  // F5: a right-click on the ground, left of the page and high up, where no door stands
  const wl = await app.evalJs("Math.round((document.querySelector('.forward-only-editor') || document.querySelector('.mode-page')).getBoundingClientRect().left)");
  const pageLeft = await app.evalJs("Math.round(document.querySelector('.mode-page').getBoundingClientRect().left)");
  let g = null;
  for (const y of [240, 300, 360, 420]) for (const x of [Math.round(pageLeft - 260), Math.round(pageLeft - 330), Math.round(pageLeft - 200)]) {
    if (g) break;
    const free = await app.evalJs(`(() => { const e = document.elementFromPoint(${x}, ${y}); return !!e && !e.closest('.nomad-door, button, a, .mode-page, .desk-frame-strip, .wz-sliver, .wz-tutor-panel'); })()`);
    if (free) g = { x, y };
  }
  let f5 = null;
  if (g) { await rightClick(g); f5 = await app.evalJs(MENU(FRONT)); await reset(); }
  ok('F5 a right-click on the bare ground left of her page, high up, opens the Front menu just below that point', shownIn(f5, 'left') && below(f5, g), J({ ground: g, wl, menu: f5 }));

  // F6: Ctrl+[
  await app.keyCombo('['); await sleep(1100);
  const f6 = await app.evalJs(MENU(FRONT));
  await reset();
  // PARKED, NOT DELETED (mend J item 3). As it stood:
  //>ok('F6 Ctrl+[ opens the Front menu below the left side\'s highest door', shownIn(f6, 'left') && below(f6, hl), J({ door: hl, menu: f6 }));
  ok('F6 Ctrl+[ opens the Front menu below the left side\'s highest door, or beside it where it holds more than fits (mend J)', shownIn(f6, 'left') && (below(f6, hl) || besideOf(f6, hl)), J({ door: hl, menu: f6 }));

  // F7: by night
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark')");
  await sleep(1400);
  const doorsN = await app.evalJs(DOORS);
  const hn = highest(doorsN, 'left');
  let f7 = null;
  if (hn) { await click(hn); f7 = await app.evalJs(MENU(FRONT)); await reset(); }
  const night = await app.evalJs("document.documentElement.getAttribute('data-nomad-room')");
  const full = (m) => !!m && !!m.body && m.body[1] > 0 && m.body[0] >= Math.min(m.body[1], 200) - 1;
  ok('F8 each floating menu shows what is in it (its body as tall as its contents, or 200 px and scrolling): the Front from a high door, the Back from a low one, the Front by right-click', full(f1) && full(f4) && full(f5), J({ front: f1 && f1.body, back: f4 && f4.body, ground: f5 && f5.body }));
  const inBand = (m) => !!m && !!m.band && m.top >= m.band[0] - 1 && m.bottom <= m.band[1] + 1;
  ok('F9 each floating menu stays in the page\'s band (clear of the top bar and the corner signs): the Front from a high door, the Back from a low one, the Front by right-click and by Ctrl+[', inBand(f1) && inBand(f4) && inBand(f5) && inBand(f6), J([f1, f4, f5, f6].map((m) => m && { top: m.top, bottom: m.bottom, band: m.band })));
  // PARKED, NOT DELETED (mend H, item 4: the menu touches the door's ring, 9 by night):
  //>ok('F7 by night, a press on the left side\'s highest door opens the Front menu just below it', night === 'dark' && shownIn(f7, 'left') && below(f7, hn), J({ night, door: hn, menu: f7 }));
  // PARKED, NOT DELETED (mend J item 3). As it stood:
  //>ok('F7 by night, a press on the left side\'s highest door opens the Front menu just below it', night === 'dark' && shownIn(f7, 'left') && touchBelow(f7, hn), J({ night, door: hn, menu: f7 }));
  ok('F7 by night, a press on the left side\'s highest door opens the Front menu just below it, or beside it where it holds more than fits (mend J)', night === 'dark' && shownIn(f7, 'left') && (touchBelow(f7, hn) || besideOf(f7, hn)), J({ night, door: hn, menu: f7 }));

  // F10: 1366 x 768 by day; the Back menu from the right side's lowest door
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs("document.documentElement.setAttribute('data-room', 'light')");
  await sleep(1600);
  await away();
  const PAGE_AT = "(() => { const q = document.querySelector('.mode-page').getBoundingClientRect(); return [Math.round(q.left), Math.round(q.right)]; })()";
  const s0 = { page: await app.evalJs(PAGE_AT), doors: await app.evalJs(DOORS) };
  const lr2 = lowest(s0.doors, 'right');
  let s1 = null, f10 = null;
  if (lr2) { await click(lr2); f10 = await app.evalJs(MENU(BACK)); s1 = { page: await app.evalJs(PAGE_AT), doors: await app.evalJs(DOORS) }; await reset(); }
  const pageStill = !!s1 && Math.abs(s0.page[0] - s1.page[0]) <= 1 && Math.abs(s0.page[1] - s1.page[1]) <= 1;
  const doorsStill = !!s1 && s1.doors.length === s0.doors.length && s0.doors.every((d, i) => Math.abs(d.x - s1.doors[i].x) <= 1 && Math.abs(d.y - s1.doors[i].y) <= 1);
  ok('F10 at 1366 x 768 by day, the Back menu floating from a right door moves neither the page nor the doors', !!f10 && f10.open === 'true' && !!f10.at[1] && pageStill && doorsStill, J({ door: lr2, menu: f10 && { left: f10.left, top: f10.top, bottom: f10.bottom, at: f10.at }, before: s0, open: s1 }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `NOMAD-N2-FLOAT VERIFY: PASS (${checks.length} checks)` : `NOMAD-N2-FLOAT VERIFY: FAIL (${checks.length - passed} of ${checks.length}, expected ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
