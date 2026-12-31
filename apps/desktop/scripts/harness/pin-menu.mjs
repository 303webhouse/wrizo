// HER PINS AND A PIN'S OWN MENU, LIVE (Nick, Nov 30; the Wrizors' round 5; Fable Nov 30, 5:07 pm). Signed out. Two loose pages and a loose board; she is on the newer page.
//   P1  her FIRST page (the oldest) is pinned for her: the theme's own colour (pale honey until C11, Dec 2), the gold-brown edge, a leaf. It is the only pin
//   C11 that colour in each theme; no pale honey among its choices; a record that already saved honey draws the theme's colour
//   P2  a Page's row (Pages, Recent) and a Board's row carry the pin; pressing one puts a pin of that kind in the rail
//   P3  right-click on a pin opens its menu: its name; Show: Letters, Icon, Picture; eight icons; the swatches and "+"; Unpin; "Move by dragging". The page, its scroller and the editor do not move
//   P4  Escape closes it; the "..." button opens it again
//   P5  an icon, then Letters with her own letters, then a colour: the rail's box follows, and a reload keeps all three
//   P6  a pin dragged onto another stands before it, and a reload keeps the order
//   P7  clicking a Page pin takes her there, with one tap back
//   P9  Alt+Up and Alt+Down move the focused pin one place (Fable, Dec 1, 10:26 am: "as the Sections list has"), focus stays on it, and a reload keeps the order
//   P8  Unpin takes it away; her first page, unpinned, is not pinned again after a reload
//   T1  Arbor and Flux draw the same pins and open the same menu
//   F1  at 1536 x 706, in each theme, the doors and the foot keep the heights they have with no pin, and the pin is seen whole
//   F2  at 1366 x 768, in each theme, every door and the foot stand whole above the "..." box with her first pin on the rail (the L27 pair's Flux reds; Fable Dec 1, 1:35 pm)
// Run (the Actions harness):  node apps/desktop/scripts/harness/pin-menu.mjs
import { withHarness } from '../runtime-verify.mjs';
// SUPERSEDED (FIX, Dec 25: the menu review's piece E, one list - Nick's yes; the brief: "The ⋯ on every row"): a row's icons (pin, File, Trash) are lines of its ⋯ and right-click in the list. Each old
// line is kept verbatim (//>) with its successor.
import { rowMenu, pick } from './one-list/doors.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 700)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const PINS = "[...document.querySelectorAll('[data-reorg-rail] .wz-reorg-pin-cell')].map((c) => { const box = c.querySelector('.wz-reorg-box'); return { id: c.querySelector('[data-reorg-pin]').dataset.reorgPin, kind: c.dataset.pinKind, first: !!box && box.hasAttribute('data-first-pin'), bg: box && getComputedStyle(box).backgroundColor, edge: box && getComputedStyle(box).boxShadow, icon: box?.querySelector('[data-pin-icon]')?.dataset.pinIcon || null, text: box ? box.textContent : null }; })";
const MENU = "(() => { const m = document.querySelector('[data-pin-menu]'); if (!m) return null; const r = m.getBoundingClientRect(); return { id: m.dataset.pinMenu, name: m.querySelector('[data-pin-menu-name]').textContent, shows: [...m.querySelectorAll('[data-pin-show]')].map((b) => b.textContent), icons: [...m.querySelectorAll('[data-pin-icon-pick]')].map((b) => b.dataset.pinIconPick), swatches: m.querySelectorAll('[data-pin-colour]').length, plus: !!m.querySelector('[data-pin-own-colour]'), unpin: m.querySelector('[data-pin-unpin]')?.textContent, hint: m.querySelector('.wz-pin-menu-hint')?.textContent, on: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight }; })()";
const RECTS = "JSON.stringify(['.mode-page', '.mode-scroll', '.forward-only-editor'].map((s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r ? [r.left, r.top, r.width, r.height].map((n) => Math.round(n * 10) / 10) : null; }))";
const click = async (app, sel, wait = 400) => { const hit = await app.evalJs(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
const centre = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
async function rightClick(app, sel) {
  const at = await centre(app, sel);
  if (!at) return false;
  for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'right', buttons: type === 'mousePressed' ? 2 : 0, clickCount: 1 });
  await sleep(500);
  return true;
}
const escape = async (app) => { await app.key('Escape'); await sleep(400); };
// a drag the way the browser hands it to the app: dragstart on the source fills a DataTransfer, dragover and drop on the target read it
const drag = async (app, from, onto) => { await app.evalJs(`(() => { const src = document.querySelector(${q(from)}), to = document.querySelector(${q(onto)}); if (!src || !to) return false; const dt = new DataTransfer(); const r = to.getBoundingClientRect(); const at = { bubbles: true, cancelable: true, dataTransfer: dt, clientX: r.left + r.width / 2, clientY: r.top + 2 }; src.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt })); to.dispatchEvent(new DragEvent('dragover', at)); to.dispatchEvent(new DragEvent('drop', at)); return true; })()`); await sleep(600); };

async function load(app, theme) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-pg-2', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/pg-2'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-docs]') && !!document.querySelector('.forward-only-editor')", { label: 'the rail and the page', timeout: 20000 }).catch(() => {});
  await sleep(1200);
}
const cell = (id) => `[data-reorg-rail] [data-reorg-pin="${id}"]`;
const wrap = (id) => `[data-reorg-rail] .wz-reorg-pin-cell:has([data-reorg-pin="${id}"])`;

await withHarness(async (app) => {
  await app.emulateDpr(1, 1536, 864);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'pg-1', text: 'My first hundred words', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoCreateJournalPage({ id: 'pg-2', text: 'Second page', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoCreateJournalPage({ id: 'bd-1', text: 'Harbour board', createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoPatchEntry('bd-1', { pageType: 'board', boxes: [] }); window.wrizoFlushNow(); null");

  await load(app, 'machina');
  const p1 = await app.evalJs(PINS);
  // PARKED, NOT DELETED (FIX, Dec 2; Nick's C11: the pale honey goes, in every theme). The old line, verbatim, then the successor.
  //>  ok('P1 her first page is pinned for her, honey, with the gold-brown edge and a leaf, and it is the only pin', p1.length === 1 && p1[0].id === 'pg-1' && p1[0].kind === 'page' && p1[0].first && p1[0].bg === 'rgb(224, 182, 106)' && /rgb\(138, 106, 46\)/.test(p1[0].edge) && p1[0].icon === 'leaf', p1);
  ok('P1 [successor] her first page is pinned for her in the theme’s own colour (Machina #2F5F86), with the gold-brown edge and a leaf, and it is the only pin', p1.length === 1 && p1[0].id === 'pg-1' && p1[0].kind === 'page' && p1[0].first && p1[0].bg === 'rgb(47, 95, 134)' && /rgb\(138, 106, 46\)/.test(p1[0].edge) && p1[0].icon === 'leaf', p1);

  // C11: the same pin in Arbor and Flux; honey is not among its choices; a record that already saved honey draws the theme's colour
  const HONEY_RGB = 'rgb(224, 182, 106)';
  const SWATCHES = "(() => [...document.querySelectorAll('[data-pin-menu] [data-pin-colour]')].map((s) => [s.dataset.pinColour.toUpperCase(), s.getAttribute('aria-checked')]))()";
  for (const [theme, name, hex, rgb] of [['plateau', 'Arbor', '#C9D19F', 'rgb(201, 209, 159)'], ['flux', 'Flux', '#FF4FB0', 'rgb(255, 79, 176)'], ['machina', 'Machina', '#2F5F86', 'rgb(47, 95, 134)']]) {
    await load(app, theme);
    const pin = (await app.evalJs(PINS)).find((p) => p.id === 'pg-1');
    await rightClick(app, cell('pg-1'));
    const offered = await app.evalJs(SWATCHES);
    await escape(app);
    ok(`C11a [${name}] the first pin is ${hex}; its menu offers that first, checked, and no pale honey`, !!pin && pin.bg === rgb && offered.length >= 6 && offered[0][0] === hex && offered[0][1] === 'true' && !offered.some(([c]) => c === '#E0B66A'), { bg: pin && pin.bg, offered });
  }
  await rightClick(app, cell('pg-1'));
  const typed = await app.evalJs("(() => { const i = document.querySelector('[data-pin-menu] [data-pin-own-colour]'); if (!i) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, '#e0b66a'); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()");
  await sleep(500);
  await escape(app);
  const old = (await app.evalJs(PINS)).find((p) => p.id === 'pg-1');
  ok('C11b a pin whose record holds the pale honey draws the theme’s colour instead',typed === true && !!old && old.bg === 'rgb(47, 95, 134)' && old.bg !== HONEY_RGB, { typed, bg: old && old.bg });

  await click(app, '[data-reorg-rail] [data-category=reorg-docs]', 900);
  //> const rowPage = await click(app, '.wz-reorg-docs [data-reorg-pin-toggle="pg-2"]', 600);
  const rowPage = !!(await rowMenu(app, 'pg-2')) && await pick(app, '/^Pin$/');
  // the board's row: Unfiled's list of what has no Project, else its Project's own list
  await click(app, '[data-reorg-rail] [data-category=reorg-unfiled]', 900);
  //> const rowBoard = await click(app, '.wz-cascade-panel [data-reorg-pin-toggle="bd-1"]', 600);
  const rowBoard = !!(await rowMenu(app, 'bd-1')) && await pick(app, '/^Pin$/');
  const p2 = await app.evalJs(PINS);
  ok("P2 a Page's row and a Board's row carry the pin; each press puts a pin of that kind in the rail", rowPage && rowBoard && p2.map((p) => `${p.id}:${p.kind}`).join() === 'pg-1:page,pg-2:page,bd-1:board' && p2[2].icon === 'board' && p2[1].icon === 'page', { rowPage, rowBoard, p2 });
  await escape(app);

  // SUPERSEDED (NOMAD, Dec 30; Nick, 6:49 am: nothing is edited in the rail; the pins' own menu, their order and the keys that move them live in Projects, reorg/panels/PinnedGroup.tsx). The lines as they stood, verbatim:
  //> const before = await app.evalJs(RECTS);
  //> await rightClick(app, cell('bd-1'));
  const openPins = async () => { if (!(await app.evalJs("!!document.querySelector('[data-pinned-group]')"))) await click(app, '[data-reorg-rail] [data-category=reorg-projects]', 900); };
  await openPins();   // the list has taken its room before anything is measured
  const before = await app.evalJs(RECTS);
  await rightClick(app, cell('bd-1'));
  const m = await app.evalJs(MENU);
  const during = await app.evalJs(RECTS);
  ok('P3 right-click opens the pin\'s own menu with everything in it, whole on the screen, and the page does not move', !!m && m.id === 'bd-1' && m.name === 'Harbour board' && m.shows.join() === 'Letters,Icon,Picture' && m.icons.join() === 'quill,map,page,book,board,leaf,flag,bulb' && m.swatches >= 5 && m.plus && m.unpin === 'Unpin' && m.hint === 'Move by dragging' && m.on && during === before, { m, before, during });
  await escape(app);
  const closed = await app.evalJs(MENU);
  //> await click(app, `[data-reorg-rail] [data-pin-more="bd-1"]`, 500);
  await click(app, `[data-pinned-group] [data-pin-more="bd-1"]`, 500);
  const again = await app.evalJs(MENU);
  ok('P4 Escape closes it, and the "..." button opens it again', closed === null && !!again && again.id === 'bd-1', { closed, again });

  await click(app, '[data-pin-menu] [data-pin-icon-pick=flag]');
  const i1 = (await app.evalJs(PINS)).find((p) => p.id === 'bd-1');
  await click(app, '[data-pin-menu] [data-pin-show=letters]');
  await app.evalJs("(() => { const i = document.querySelector('[data-pin-menu] [data-pin-letters]'); if (!i) return null; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, 'hb'); i.dispatchEvent(new Event('input', { bubbles: true })); return null; })()");
  await sleep(500);
  const colour = await app.evalJs("(() => { const s = document.querySelectorAll('[data-pin-menu] [data-pin-colour]')[2]; if (!s) return null; s.click(); return s.dataset.pinColour; })()");
  await sleep(600);
  await escape(app);
  const i2 = (await app.evalJs(PINS)).find((p) => p.id === 'bd-1');
  await load(app, 'machina');
  const i3 = (await app.evalJs(PINS)).find((p) => p.id === 'bd-1');
  const rgb = colour ? `rgb(${[1, 3, 5].map((k) => parseInt(colour.slice(k, k + 2), 16)).join(', ')})` : '';
  ok('P5 an icon, then her own letters, then a colour: the box follows each, and a reload keeps them', i1?.icon === 'flag' && i2?.icon === null && i2?.text === 'HB' && i2?.bg === rgb && i3?.text === 'HB' && i3?.bg === rgb, { i1, i2, i3, colour });

  //> await drag(app, wrap('bd-1'), wrap('pg-1'));
  await openPins(); await drag(app, '[data-pinned-row="bd-1"]', '[data-pinned-row="pg-1"]');
  const o1 = (await app.evalJs(PINS)).map((p) => p.id).join();
  await load(app, 'machina');
  const o2 = (await app.evalJs(PINS)).map((p) => p.id).join();
  ok('P6 a pin dragged onto another stands before it, and a reload keeps the order', o1 === 'bd-1,pg-1,pg-2' && o2 === o1, { o1, o2 });

  // real keys, with Alt held
  const altArrow = async (dir) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Arrow' + dir, code: 'Arrow' + dir, windowsVirtualKeyCode: dir === 'Up' ? 38 : 40, modifiers: 1 }); await sleep(500); };
  //> const focusPin = (id) => app.evalJs(`document.querySelector('[data-reorg-rail] [data-reorg-pin="${id}"]')?.focus(); null`);
  const focusPin = async (id) => { await openPins(); await app.evalJs(`document.querySelector('[data-pinned-row="${id}"] .wz-one-open')?.focus(); null`); };
  const order = async () => (await app.evalJs(PINS)).map((p) => p.id).join();
  //> const held = () => app.evalJs("document.activeElement?.dataset?.reorgPin ?? null");
  const held = () => app.evalJs("document.activeElement?.closest('[data-pinned-row]')?.dataset.pinnedRow ?? null");
  await focusPin('pg-2');
  await altArrow('Up');
  const k1 = await order(), f1 = await held();
  await altArrow('Up');
  const k2 = await order(), f2 = await held();
  await altArrow('Up');
  const k3 = await order();   // already first: it stays
  await load(app, 'machina');
  const k4 = await order();
  await focusPin('pg-2');
  await altArrow('Down');
  await altArrow('Down');
  const k5 = await order(), f5 = await held();
  ok('P9 Alt+Up and Alt+Down move the focused pin one place, it keeps the focus, the first goes no higher, and a reload keeps the order', k1 === 'bd-1,pg-2,pg-1' && f1 === 'pg-2' && k2 === 'pg-2,bd-1,pg-1' && f2 === 'pg-2' && k3 === k2 && k4 === k2 && k5 === 'bd-1,pg-1,pg-2' && f5 === 'pg-2', { k1, f1, k2, f2, k3, k4, k5, f5 });

  await click(app, cell('pg-1'), 1800);
  const there = await app.evalJs("({ hash: location.hash, text: document.querySelector('.forward-only-editor')?.textContent || '', chip: [...document.querySelectorAll('button, a')].some((b) => /Second page/.test(b.textContent || '') && !!b.closest('.wz-return, .return-chip, [data-return-chip], .desk-frame-host')) })");
  ok('P7 clicking a Page pin takes her there, with one tap back to where she was', there.hash.includes('pg-1') && there.text.includes('My first hundred words') && there.chip, there);

  await load(app, 'machina');
  await rightClick(app, cell('pg-1'));
  await click(app, '[data-pin-menu] [data-pin-unpin]', 700);
  const u1 = (await app.evalJs(PINS)).map((p) => p.id).join();
  await load(app, 'machina');
  const u2 = (await app.evalJs(PINS)).map((p) => p.id).join();
  ok('P8 Unpin takes it away, and her first page is not pinned again', u1 === 'bd-1,pg-2' && u2 === u1, { u1, u2 });

  // the doors' and the foot's heights, and whether the first pin's box stands whole inside the pin run
  const FIT = "(() => { const rail = document.querySelector('[data-reorg-rail]'); const h = () => [...rail.querySelectorAll('.wz-reorg-doors .wz-strip-item, .wz-strip-foot .wz-strip-item')].map((b) => Math.round(b.getBoundingClientRect().height)).join(); const run = rail.querySelector('.wz-reorg-pins'); const box = run?.querySelector('.wz-reorg-box'); const rr = run?.getBoundingClientRect(), br = box?.getBoundingClientRect(); const withPin = h(); const whole = !!br && br.height > 20 && br.top >= rr.top - 0.5 && br.bottom <= rr.bottom + 0.5; if (run) run.style.display = 'none'; const without = h(); if (run) run.style.display = ''; const foot = rail.querySelector('.wz-strip-foot').getBoundingClientRect().bottom; return { withPin, without, whole, foot, inner: innerHeight }; })()";
  await app.emulateDpr(1, 1536, 706);
  for (const [theme, name] of [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux']]) {
    await load(app, theme);
    // one pin, as on her first day: the other Page's pin comes off (in the first theme; the rail keeps it off)
    if (theme === 'machina') { await rightClick(app, cell('pg-2')); await click(app, '[data-pin-menu] [data-pin-unpin]', 700); }
    const fit = await app.evalJs(FIT);
    // SUCCESSOR (Fable, Dec 30: Search is a door of the rail since L131, and in a low window the doors give way together, only by what is missing (styles/28-rail-short.css); in Flux that is a pixel or two). As it stood, verbatim:
    //> ok(`F1 ${name} at 1536 x 706: the doors and the foot keep their heights with a pin on the rail, and the pin is seen whole`, fit.withPin === fit.without && fit.whole && fit.foot <= fit.inner, fit);
    const tall = (s) => s.split(',').map(Number), gave = tall(fit.without).map((h, i) => h - tall(fit.withPin)[i]);
    ok(`F1 [successor] ${name} at 1536 x 706: a pin costs the doors and the foot at most three pixels each, all alike, and the pin is seen whole`, gave.length > 6 && gave.every((g) => g >= 0 && g <= 3) && Math.max(...gave) - Math.min(...gave) <= 2 && fit.whole && fit.foot <= fit.inner, fit);
  }
  // F2 (FIX, Dec 1; Fable 1:35 pm, the L27 pair's three Flux reds): at 1366 x 768 the rail holds every door and the foot WHOLE above the "..." box, with her first pin on it, in each theme
  // PARKED Dec 15 (Nick, 1:40 pm: the three dots are a square of the rail's foot now, so they are one of the rail's own boxes; every box, the dots included, must stand whole inside the window). Was, verbatim:
  //> const FIT2 = "(() => { const rail = document.querySelector('[data-reorg-rail]'); const dots = document.querySelector('.gh-corner-glyph'); const boxes = [...rail.querySelectorAll('.wz-strip-item')].map((b) => { const r = b.getBoundingClientRect(); return [r.top, r.bottom, r.height]; }); const run = rail.querySelector('.wz-reorg-pins'); const box = run?.querySelector('.wz-reorg-box'); const rr = run?.getBoundingClientRect(), br = box?.getBoundingClientRect(); const dt = dots && dots.getBoundingClientRect().top > innerHeight / 2 ? dots.getBoundingClientRect().top : innerHeight; const last = Math.max(...boxes.map((b) => b[1])); const at = [...rail.querySelectorAll('.wz-strip-item')].map((b) => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; }); const faces = at.filter((b, i) => at.slice(0, i).some((o) => Math.abs(b[0] - o[0]) + Math.abs(b[1] - o[1]) < (b[2] + o[2]) / 2 - 1)).length; return { faces, wood: rail.hasAttribute('data-pergola'), n: boxes.length, last: Math.round(last), dots: Math.round(dt), over: boxes.filter((b, i) => i > 0 && b[0] < boxes[i - 1][1] - 0.5).length, thin: boxes.filter((b) => b[2] < 20).length, pinWhole: !!br && br.height > 20 && br.top >= rr.top - 0.5 && br.bottom <= rr.bottom + 0.5, inner: innerHeight }; })()";
  const FIT2 = "(() => { const rail = document.querySelector('[data-reorg-rail]'); const dots = document.querySelector('.gh-corner-glyph'); const boxes = [...rail.querySelectorAll('.wz-strip-item')].map((b) => { const r = b.getBoundingClientRect(); return [r.top, r.bottom, r.height]; }); const run = rail.querySelector('.wz-reorg-pins'); const box = run?.querySelector('.wz-reorg-box'); const rr = run?.getBoundingClientRect(), br = box?.getBoundingClientRect(); const dt = dots && !rail.contains(dots) && dots.getBoundingClientRect().top > innerHeight / 2 ? dots.getBoundingClientRect().top : innerHeight; const last = Math.max(...boxes.map((b) => b[1])); const at = [...rail.querySelectorAll('.wz-strip-item')].map((b) => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; }); const faces = at.filter((b, i) => at.slice(0, i).some((o) => Math.abs(b[0] - o[0]) + Math.abs(b[1] - o[1]) < (b[2] + o[2]) / 2 - 1)).length; return { faces, wood: rail.hasAttribute('data-pergola'), n: boxes.length, last: Math.round(last), dots: Math.round(dt), over: boxes.filter((b, i) => i > 0 && b[0] < boxes[i - 1][1] - 0.5).length, thin: boxes.filter((b) => b[2] < 20).length, pinWhole: !!br && br.height > 20 && br.top >= rr.top - 0.5 && br.bottom <= rr.bottom + 0.5, inner: innerHeight }; })()";
  await app.emulateDpr(1, 1366, 768);
  for (const [theme, name] of [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux']]) {
    await load(app, theme);
    const fit = await app.evalJs(FIT2);
    // PARKED (Nick approved the diamond rail, Nov 30; Fable, Dec 3, 9:25 pm; Nick's yes to the parking, Dec 3). The line, verbatim:
    //  ok(`F2 ${name} at 1366 x 768: every door and the foot stand whole above the "..." box where it stands at the foot, and the pin is seen whole`, !!fit && fit.n >= 8 && fit.last <= fit.dots + 0.5 && fit.last <= fit.inner && fit.over === 0 && fit.thin === 0 && fit.pinWhole, fit);
    const apart = !!fit && (theme === 'plateau' ? fit.wood && fit.faces === 0 : fit.over === 0);
    ok(`F2 [successor] ${name} at 1366 x 768: every door and the foot stand whole above the "..." box where it stands at the foot, and the pin is seen whole (Arbor: diamonds counted as diamonds)`, !!fit && fit.n >= 8 && fit.last <= fit.dots + 0.5 && fit.last <= fit.inner && apart && fit.thin === 0 && fit.pinWhole, fit);
  }
  await app.emulateDpr(1, 1536, 864);

  for (const [theme, name] of [['plateau', 'Arbor'], ['flux', 'Flux']]) {
    await load(app, theme);
    const pins = (await app.evalJs(PINS)).map((p) => p.id).join();
    await rightClick(app, cell('bd-1'));
    const menu = await app.evalJs(MENU);
    await escape(app);
    ok(`T1 ${name} draws the same pins and opens the same menu`, pins === 'bd-1' && !!menu && menu.icons.length === 8 && menu.swatches >= 5 && menu.plus && menu.on, { pins, menu });
  }
});

// PARKED, NOT DELETED (FIX, Dec 3; C11 added C11a in three themes and C11b). The old line, verbatim, then the successor.
//>  const EXPECTED = 17;
const EXPECTED = 21;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass
  ? `\nPIN-MENU VERIFY: PASS (${checks.length} checks)`
  : `\nPIN-MENU VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
