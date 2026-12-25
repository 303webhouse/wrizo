// nomad-board-window.mjs - IN NOMAD THE BOARD IS THE WINDOW (Fable, Dec 22, 3:56 pm, on NOMAD's report: the Board was 1,100 px wide at both sizes, in a box with an edge, where the Wrizors' picture 06 has "no box, no edge, no
// column"). Read off the screen, every press real, night and day, at 2560 x 1250 and 1366 x 768:
//   W1  the Board runs from the window's left edge to its right and to its foot, and nothing draws a box round it: no border, no ground of its own
//   W2  a Card is its own share of that width, and opening the Board saves nothing: her Cards' places and sizes are what they were
//   W3  every word on a Card reads at 4.5 or better on the ground that is really behind it (the screen's own pixels, her words hidden), at the top, on the horizon, on the darkest band and at the foot, at rest and with a tag; at
//       the worst colour the night's horizon ever takes (dusk, 7 pm)
//   W4  points of light stand on both sides, clear of every Card by 20 px or more, and of the corner sign
//   W5  a point on the left opens the Front menu at that point, one on the right the Back menu: inside the window, its edge at the point's ring, and its × clear of everything else at its head, the Back's "?" on the ×'s own line (2 px)
//   W6  neither edge handle shows; and the chosen view in the top bar wears her act colour, #A65300 by day (Fable, Dec 22, 5:32 pm)
//   once, at 2560 by night:
//   P1  a Card dropped on a point puts it out, and another lights clear of every Card
//   P2  the Board scrolled: the points still stand clear
//   P3  Menus on the Page: both handles stand inside the window, and the points of light are scenery
//   P4  a Board with no clear place keeps its handles, inside the window, and Ctrl+[ still opens the Front menu
// PARKED, NOT DELETED (Fable, Dec 22, 7:48 pm: "Every view of a Board takes the window"):
//>   P5  a Page is as it was: its points in its margins, no mark of a Board on the window; a Board's list keeps its column
//   P5b a Page is as it was: its points in its margins, no mark of a Board on the window; every other view of a Board (Storyboard, Outline, the Walk, the Table where it is offered) runs from lane to lane of the window, 104 px a side (the rail's own 84 and a lane of 20),
//       at both sizes; its two handles stand in the lanes, off its words, and each opens its menu inside the window
//   P6  by day the path runs under the Cards: it is drawn with the land, behind the Board, and it is seen (a line of it is on the screen)
//   P7  a Card with more words than its saved height opens at its words' height, from a cold start, at both sizes, and nothing is saved for it (POLISH, Dec 22, 7:38 pm: a whole line short)
//   P8  no box round a Card's words while she types in them; the top bar on a Board says Connect Page
//   P9  in the Walk a Card's words read 4.5 or better on the Card, night and day, with no box round them, and the mark of the Card she is at wears her act colour (by night her words were pale on cream, near 1 to 1: the frames of
//       Dec 22, run 51236095566)
// Run: node scripts/harness/nomad-board-window.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_REORG = '1';   // the look she has: without it the harness opens the old one (Fable, Dec 22, 9:19 pm: every check of Nomad's)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 1100)}]`}`); };
const J = JSON.stringify;
const SIZES = [[2560, 1250], [1366, 768]], ROOMS = ['dark', 'light'];
const EXPECTED = 6 * SIZES.length * ROOMS.length + 9;
const LONG = 'The harbour was full of boats and nobody would say why the lanterns burned all night along the quay, or who had written the note about the salt on the coats.';
const ID = 'bw-board', FULL = 'bw-full', SHORT = 'bw-short', PAGE = 'bw-page', AT = '2026-12-02T00:00:00.000Z';
const c = (id, x, y, w, text, extra = {}) => ({ id, kind: 'text', x, y, w, h: 0.05, z: 1, text, sizedByHand: true, ...extra });
// a Card at every height the ground changes, across the window
const CARDS = [
  c('bw-a', 0.05, 0.015, 0.16, 'High on the Board, by the mesas. #odren'), c('bw-b', 0.42, 0.02, 0.16, 'The tide went out like a held breath. #line'), c('bw-c', 0.78, 0.03, 0.16, 'Mara counts the steps. #mara'),
  c('bw-d', 0.3, 0.17, 0.16, 'On the darkest band by day. #band'), c('bw-e', 0.62, 0.2, 0.16, 'Find out who holds the key. #todo'),
  c('bw-f', 0.4, 0.3, 0.16, 'Near the red horizon. #dusk'), c('bw-g', 0.42, 0.385, 0.16, 'On the horizon line itself. #line'), c('bw-h', 0.72, 0.4, 0.16, 'At the foot of the night. #foot'),
];
const PACKED = Array.from({ length: 40 }, (_, i) => c(`bp-${i}`, 0.005 + (i % 8) * 0.124, Math.floor(i / 8) * 0.1, 0.118, 'Full.', { h: 0.092 }));

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 10000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const mouse = (type, p, o = {}) => app.cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse', ...o });
  const click = async (p) => { await app.mouseMove(p.x, p.y); await mouse('mousePressed', p); await sleep(40); await mouse('mouseReleased', p); await sleep(200); };
  const key = async (k, code, vk, modifiers = 0) => { for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, modifiers }); await sleep(350); };
  const up = async () => { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000); };
  const boxes = (id) => ev(`(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}); return JSON.stringify((e.boxes || []).map((b) => [b.id, b.x, b.y, b.w, b.h])); })()`);
  const goto = async (id, room, size) => {
    await app.emulateDpr(1, size[0], size[1]);
    await ev(`window.wrizoTheme.set('nomad'); localStorage.setItem('wrizo-mode-page-${PAGE}', 'drafting'); history.replaceState(null, '', '/#/page/${id}'); null`);
    await app.reload(); await up();
    await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`);
    const there = await soft(id === PAGE ? "!!document.querySelector('.forward-only-editor')" : "!!document.querySelector('.board-canvas .board-box')", 20000);
    await soft("document.fonts.status === 'loaded'"); await app.mouseMove(size[0] / 2, 4);
    // PARKED (Fable, Dec 25: a Board's code comes a moment after the app's now, so the points can look again as late as four seconds in; a press read before that missed one), the old line verbatim:
    // await sleep(2600);   // the points look again within two seconds
    await sleep(2600);
    const where = () => ev("[...document.querySelectorAll('.nomad-door')].map((e) => { const r = e.getBoundingClientRect(); return Math.round(r.left) + ' ' + Math.round(r.top); }).join('|')");
    for (let was = await where(), still = 0, n = 0; still < 9 && n < 32; n += 1) { await sleep(250); const now = await where(); still = now === was ? still + 1 : 0; was = now; }   // the same places for two seconds and a quarter
    return there && (await ev("document.documentElement.getAttribute('data-theme')")) === 'nomad';
  };
  // what stands where
  const READ = `(() => {
    const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
    const alpha = (v) => { const m = /rgba?\\(([^)]+)\\)/.exec(v || ''); if (!m) return 0; const p = m[1].split(',').map(Number); return p.length > 3 ? p[3] : 1; };
    const wrap = document.querySelector('.board-canvas-wrap'), canvas = document.querySelector('.board-canvas'), out = { vw: innerWidth, vh: innerHeight, mark: document.documentElement.hasAttribute('data-nomad-board') };
    if (wrap) { const s = getComputedStyle(wrap), k = getComputedStyle(canvas); out.wrap = R(wrap); out.canvas = R(canvas); out.line = Math.max(...['Top', 'Right', 'Bottom', 'Left'].map((d) => alpha(s['border' + d + 'Color']) * (parseFloat(s['border' + d + 'Width']) || 0))); out.ground = Math.max(alpha(s.backgroundColor), alpha(k.backgroundColor)); }
    out.cards = [...document.querySelectorAll('.board-canvas .board-box')].map((e) => ({ id: e.dataset.boxId, ...R(e) }));
    out.doors = [...document.querySelectorAll('.nomad-door')].map((e) => { const r = R(e); return { side: e.dataset.side, x: (r.l + r.r) / 2, y: (r.t + r.b) / 2, off: e.getAttribute('data-scenery') === 'true' }; });
    const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
    out.grips = ['.wz-sliver-grip', '.wz-tutor-grip'].map((q) => { const e = [...document.querySelectorAll(q)].find(vis); return e ? R(e) : null; });
    out.sign = document.querySelector('.nomad-here') ? R(document.querySelector('.nomad-here')) : null;
    out.menus = ['.wz-sliver-panel', '.wz-tutor-panel'].map((q) => { const e = [...document.querySelectorAll(q)].find((x) => x.getAttribute('data-open') === 'true' && vis(x)); return e ? R(e) : null; });
    const path = document.querySelector('#nomad-room .nomad-paths'), pr = path && path.getBoundingClientRect();
    const view = document.querySelector('.show-as .show-as-btn[aria-pressed="true"]'); out.view = view ? [getComputedStyle(view).borderTopColor, getComputedStyle(view).color] : null;
    out.under = !!path && !document.querySelector('.nomad-doors .nomad-paths') && getComputedStyle(path).display !== 'none' && pr.width >= innerWidth - 2 && [...path.querySelectorAll('line')].some((l) => { const r = l.getBoundingClientRect(); return r.height > 8 && r.top < innerHeight; });
    const x = [...document.querySelectorAll('.nomad-menu-close')].find((e) => e.getBoundingClientRect().width > 0 && e.closest('[data-open="true"]'));
    if (x) { const a = x.getBoundingClientRect(); const h = [...x.closest('[data-open="true"]').querySelectorAll('.wz-drawer-tabnotes .wz-help')].find(vis); out.level = h ? Math.round(Math.abs((h.getBoundingClientRect().top + h.getBoundingClientRect().bottom) / 2 - (a.top + a.bottom) / 2) * 10) / 10 : 0; const seen = (e) => { const r = e.getBoundingClientRect(), b = { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p), q = p.getBoundingClientRect(); if (s.overflowX !== 'visible') { b.left = Math.max(b.left, q.left); b.right = Math.min(b.right, q.right); } if (s.overflowY !== 'visible') { b.top = Math.max(b.top, q.top); b.bottom = Math.min(b.bottom, q.bottom); } } return b; };
      out.crowds = [...x.closest('[data-open="true"]').querySelectorAll('button, [role="tab"], a')].filter((e) => e !== x && vis(e)).filter((e) => { const b = seen(e); return b.right - b.left > 1 && b.bottom - b.top > 1 && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1; }).map((e) => { const b = seen(e), r = e.getBoundingClientRect(); return [(e.className || e.tagName).toString().slice(0, 40), (e.textContent || '').trim().slice(0, 18), 'seen ' + Math.round(b.top) + '-' + Math.round(b.bottom), 'whole ' + Math.round(r.top) + '-' + Math.round(r.bottom), '× ' + Math.round(a.top) + '-' + Math.round(a.bottom)]; }); }
    return out;
  })()`;
  const read = () => ev(READ);
  const gapTo = (d, r) => Math.hypot(Math.max(r.l - d.x, 0, d.x - r.r), Math.max(r.t - d.y, 0, d.y - r.b));
  const near = (s) => Math.min(...s.doors.flatMap((d) => [...s.cards, ...(s.sign ? [s.sign] : [])].filter((r) => r.b > s.wrap.t && r.t < s.vh).map((r) => gapTo(d, r))), 9999);
  const both = (s) => ['left', 'right'].every((side) => s.doors.some((d) => d.side === side && !d.off));

  // each word's colour against the real pixels behind it: her words are hidden, the ground is photographed, and the worst pixel in each word's own box is taken
  const words = async () => {
    const list = await ev(`(() => { const out = []; for (const e of document.querySelectorAll('.board-canvas .board-box')) { const t = e.querySelector('.board-text'); if (!t) continue; const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (!n.data.trim()) continue; const g = document.createRange(); g.selectNodeContents(n); for (const r of g.getClientRects()) if (r.width > 4 && r.bottom < innerHeight && r.top > 0) out.push({ id: e.dataset.boxId, word: n.data.trim().slice(0, 12), color: getComputedStyle(n.parentElement).color, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }); } } return out; })()`);
    await ev("(() => { const s = document.createElement('style'); s.id = 'zz-hide'; s.textContent = '.board-canvas .board-text, .board-canvas .board-text *{ color:transparent !important; -webkit-text-fill-color:transparent !important; } .board-canvas .board-box::before, .nomad-door{ visibility:hidden !important; }'; document.head.appendChild(s); return true; })()");
    await sleep(350);
    const png = await app.cdp('Page.captureScreenshot', { format: 'png' });
    await ev("document.getElementById('zz-hide').remove(); null");
    return ev(`(async () => { const i = new Image(); i.src = 'data:image/png;base64,${png.data}'; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
      const lum = (r, gg, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b); };
      return ${J(list)}.map((q) => { const m = q.color.match(/[\\d.]+/g).map(Number), ink = lum(m[0], m[1], m[2]), d = g.getImageData(q.x, q.y, Math.max(1, q.w), Math.max(1, q.h)).data; let worst = 99, at = null; for (let k = 0; k < d.length; k += 4) { const b = lum(d[k], d[k + 1], d[k + 2]), r = (Math.max(ink, b) + 0.05) / (Math.min(ink, b) + 0.05); if (r < worst) { worst = r; at = [d[k], d[k + 1], d[k + 2]]; } } return { id: q.id, word: q.word, worst: Math.round(worst * 100) / 100, at }; }); })()`);
  };

  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad-doors-named', '1'); history.replaceState(null, '', '/#/'); null");
  await app.reload(); await up();
  await ev(`for (const [id, text, boxes] of [[${J(ID)}, 'The Crossing', ${J(CARDS)}], [${J(FULL)}, 'A full Board', ${J(PACKED)}], [${J(SHORT)}, 'Cards that grow', ${J([0, 1, 2].map((i) => ({ id: `bs-${i}`, kind: 'text', x: 0.08 + i * 0.3, y: 0.1, w: 0.12 + i * 0.04, h: 0.01, z: 1, text: i === 2 ? `${LONG} ${LONG}` : LONG })))}]]) window.wrizoCreateJournalPage({ id, text, pageType: 'board', boxes, createdAt: ${J(AT)}, origin: null, source: null });
    window.wrizoCreateJournalPage({ id: ${J(PAGE)}, text: 'The harbour was quiet when she arrived.', createdAt: ${J(AT)}, origin: 'loose', source: 'page' }); window.wrizoFlushNow && window.wrizoFlushNow(); null`);
  await sleep(400);

  for (const size of SIZES) for (const room of ROOMS) {
    const tag = ` [${room === 'dark' ? 'night' : 'day'}, ${size[0]}]`, before = await boxes(ID);
    const there = await goto(ID, room, size), s = await read();
    if (!there || !s.wrap) { for (const n of ['W1', 'W2', 'W3', 'W4', 'W5', 'W6']) ok(`${n}${tag}`, false, 'the Board did not open'); continue; }
    ok(`W1 the Board is the window, with no box round it${tag}`, s.mark && Math.abs(s.wrap.l) <= 1 && Math.abs(s.wrap.r - s.vw) <= 1 && Math.abs(s.wrap.b - s.vh) <= 2 && s.line < 0.02 && s.ground < 0.02, { wrap: s.wrap, vw: s.vw, vh: s.vh, line: s.line, ground: s.ground });
    const a = s.cards.find((x) => x.id === 'bw-a'), after = await boxes(ID);
    ok(`W2 a Card is its share of the window, and opening it saves nothing${tag}`, !!a && Math.abs(a.w - 0.16 * s.canvas.w) <= 1.5 && s.canvas.w >= s.vw - 20 && after === before, { card: a && a.w, canvas: s.canvas.w, saved: after === before });
    // the night's horizon at its brightest, whatever the hour on this machine
    if (room === 'dark') await ev("document.getElementById('nomad-room').style.setProperty('--nomad-horizon', '#B8472F'); null");
    const w = await words(), low = w.filter((q) => q.worst < 4.5);
    ok(`W3 every word on a Card reads 4.5 or better on the ground behind it${tag}`, w.length >= 12 && low.length === 0, { read: w.length, lowest: w.slice().sort((x, y) => x.worst - y.worst).slice(0, 5) });
    ok(`W4 points of light on both sides, clear of every Card and the corner sign${tag}`, both(s) && near(s) >= 20, { doors: s.doors, near: Math.round(near(s)) });
    const menus = {};
    for (const [side, i] of [['left', 0], ['right', 1]]) {
      const d = s.doors.find((x) => x.side === side); if (!d) { menus[side] = 'no point'; continue; }
      await click(d); await sleep(900); const seen = await read(), o = seen.menus[i];
      menus[side] = o ? { box: [o.l, o.t, o.r, o.b].map(Math.round), inside: o.l >= -1 && o.r <= s.vw + 1 && o.t >= -1 && o.b <= s.vh + 1, touch: Math.round(gapTo(d, o)), wide: Math.round(o.w), crowds: seen.crowds ?? ['no ×'], level: seen.level } : 'shut';
      await key('Escape', 'Escape', 27); await sleep(500);
    }
    ok(`W5 a point opens its menu where it stands: the Front from the left, the Back from the right${tag}`, ['left', 'right'].every((x) => menus[x] && menus[x].inside && menus[x].touch <= 26 && menus[x].wide >= 200 && menus[x].crowds.length === 0 && menus[x].level <= 2), menus);
    const act = room === 'dark' ? 'rgb(255, 152, 0)' : 'rgb(166, 83, 0)';
    ok(`W6 neither edge handle shows, and the chosen view wears her act colour${tag}`, s.grips.every((g) => g === null) && !!s.view && s.view.every((v) => v === act), { grips: s.grips, view: s.view });
  }

  const N = [2560, 1250];
  await goto(ID, 'dark', N); let s = await read();
  {
    const d = s.doors.find((x) => x.side === 'left'), e = s.cards.find((x) => x.id === 'bw-e');
    if (d && e) { const from = { x: e.l + 60, y: e.t + 30 }, to = { x: d.x, y: d.y }; await app.mouseMove(from.x, from.y); await mouse('mousePressed', from); for (let i = 1; i <= 14; i += 1) { await mouse('mouseMoved', { x: from.x + ((to.x - from.x) * i) / 14, y: from.y + ((to.y - from.y) * i) / 14 }); await sleep(16); } await mouse('mouseReleased', to); await sleep(900); }
    const t = await read(); ok('P1 a Card dropped on a point puts it out, and another lights clear of every Card', !!d && both(t) && near(t) >= 20 && !t.doors.some((x) => Math.hypot(x.x - d.x, x.y - d.y) < 4), { was: d, now: t.doors, near: Math.round(near(t)) });
    await key('z', 'KeyZ', 90, 2);
    await ev("(() => { const w = document.querySelector('.board-canvas-wrap'), c = document.querySelector('.board-canvas'); c.style.minHeight = '2600px'; w.scrollTop = 420; return w.scrollTop; })()"); await sleep(900);
    const u = await read(); ok('P2 the Board scrolled: the points still stand clear', both(u) && near(u) >= 20 && u.cards.some((x) => x.t < u.wrap.t), { doors: u.doors, near: Math.round(near(u)) });
  }
  {
    await goto(ID, 'dark', N);
    await ev("document.documentElement.setAttribute('data-nomad-on-page', ''); null"); await sleep(600);
    const t = await read(); ok('P3 Menus on the Page: both handles stand inside the window', t.grips.every((g) => g && g.l >= -1 && g.r <= t.vw + 1 && g.w > 4), t.grips);
    await ev("document.documentElement.removeAttribute('data-nomad-on-page'); null");
  }
  {
    await goto(FULL, 'dark', N); const t = await read();
    const kept = t.grips.every((g) => g && g.l >= -1 && g.r <= t.vw + 1);
    await key('[', 'BracketLeft', 219, 2); await sleep(900); const o = (await read()).menus[0];
    ok('P4 a Board with no clear place keeps its handles, and Ctrl+[ still opens the Front menu', t.doors.length === 0 && kept && !!o && o.l >= -1 && o.r <= t.vw + 1, { doors: t.doors, grips: t.grips, menu: o });
    await key('Escape', 'Escape', 27);
  }
  {
    await goto(PAGE, 'dark', N); const p = await read(), sheet = await ev("(() => { const r = document.querySelector('.mode-page').getBoundingClientRect(); return { l: r.left, r: r.right }; })()");
    // PARKED, NOT DELETED (Fable, Dec 22, 7:48 pm: "Every view of a Board takes the window"):
    //>await goto(ID, 'dark', N); const tab = await ev("(() => { const b = document.querySelector('.show-as [data-board-mode-tab=\"outline\"]'); if (!b) return false; b.click(); return true; })()"); await sleep(1200);
    const views = {};
    for (const size of SIZES) {
      await goto(ID, 'dark', size);
      for (const v of ['storyboard', 'outline', 'walk', 'table']) {
        if (!(await ev(`(() => { const b = document.querySelector('.show-as [data-board-mode-tab="${v}"]'); if (!b) return false; b.click(); return true; })()`))) continue;
        await sleep(1200); const at = await ev("(() => { const r = document.querySelector('.board-area').getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), mark: document.documentElement.hasAttribute('data-nomad-board'), canvas: !!document.querySelector('[data-board-window]') }; })()"), m = {};
        //>for (const [side, i] of [['left', 0], ['right', 1]]) { const g = (await read()).grips[i]; if (!g) { m[side] = 'no handle'; continue; } const hit = await ev(`(() => { const e = document.elementFromPoint(${(g.l + g.r) / 2}, ${(g.t + g.b) / 2}); return e ? (e.closest('.wz-sliver-grip, .wz-tutor-grip') ? 'the handle' : (e.className && e.className.baseVal === undefined ? String(e.className) : e.tagName).slice(0, 60)) : null; })()`); await click({ x: (g.l + g.r) / 2, y: (g.t + g.b) / 2 }); await sleep(900); const o = (await read()).menus[i]; m[side] = { hit, at: [Math.round(g.l), Math.round(g.t)], lane: side === 'left' ? g.l >= 0 && g.r <= at.l + 1 : g.l >= at.r - 1 && g.r <= size[0], menu: !!o && o.l >= -1 && o.r <= size[0] + 1 && o.w >= 200 }; await key('Escape', 'Escape', 27); await sleep(500); }
        for (const [side, i] of [['left', 0], ['right', 1]]) { const now = await read(), g = now.grips[i], d = await ev(`(() => { const e = [...document.querySelectorAll('.nomad-door[data-side="${side}"]')].find((x) => x.getBoundingClientRect().width > 0); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`); if (!d) { m[side] = { handle: !!g, lane: false, menu: false }; continue; } await click(d); await sleep(1100); const o = (await read()).menus[i]; m[side] = { handle: !!g, at: [Math.round(d.x), Math.round(d.y)], lane: side === 'left' ? d.x > 0 && d.x < at.l : d.x > at.r && d.x < size[0], menu: !!o && o.l >= -1 && o.r <= size[0] + 1 && o.w >= 200 }; await key('Escape', 'Escape', 27); await sleep(500); }
        views[`${v} ${size[0]}`] = { ...at, vw: size[0], ...m };
      }
    }
    //>const list = await ev("(() => { const a = document.querySelector('.board-area'); const r = a && a.getBoundingClientRect(); return { w: r && r.width, mark: document.documentElement.hasAttribute('data-nomad-board') }; })()");
    //>ok('P5 a Page keeps its points in its margins, and a Board\'s list keeps its column', !p.mark && p.doors.length >= 2 && p.doors.every((d) => (d.side === 'left' ? d.x < sheet.l : d.x > sheet.r)) && tab && !list.mark && list.w <= 1101, { mark: p.mark, doors: p.doors, sheet, tab, list });
    const seen = Object.values(views);
    // PARKED, NOT DELETED (Fable, Dec 23, 12:44 am: "the two old edge handles... The points of light stand there in the Board's other views"):
    //>ok('P5b a Page keeps its points in its margins, and every view of a Board takes the window', !p.mark && p.doors.length >= 2 && p.doors.every((d) => (d.side === 'left' ? d.x < sheet.l : d.x > sheet.r)) && seen.length >= 4 && seen.every((v) => v.mark && !v.canvas && Math.abs(v.l - 104) <= 2 && Math.abs(v.vw - 104 - v.r) <= 2 && ['left', 'right'].every((side) => v[side].hit === 'the handle' && v[side].lane && v[side].menu)), { mark: p.mark, doors: p.doors.length, sheet, views });
    ok('P5b a Page keeps its points in its margins; every view of a Board takes the window, a point of light in each lane opening its menu, and no handle', !p.mark && p.doors.length >= 2 && p.doors.every((d) => (d.side === 'left' ? d.x < sheet.l : d.x > sheet.r)) && seen.length >= 4 && seen.every((v) => v.mark && !v.canvas && Math.abs(v.l - 104) <= 2 && Math.abs(v.vw - 104 - v.r) <= 2 && ['left', 'right'].every((side) => v[side].handle === false && v[side].lane && v[side].menu)), { mark: p.mark, doors: p.doors.length, sheet, views });
    await ev("(() => { const b = document.querySelector('.show-as [data-board-mode-tab=\"open\"]'); b && b.click(); return true; })()"); await sleep(600);
  }
  {
    const was = await boxes(SHORT), got = [];
    for (const size of SIZES) { await goto(SHORT, 'dark', size); got.push(...(await ev("[...document.querySelectorAll('.board-canvas .board-box > .board-text')].map((t) => [innerWidth, t.closest('.board-box').dataset.boxId, t.clientHeight, t.scrollHeight - t.clientHeight])"))); }
    ok('P7 a Card opens at its words\' own height, and nothing is saved for it', got.length === 6 && got.every((g) => g[3] <= 2) && was === await boxes(SHORT), { got, saved: was === await boxes(SHORT) });
  }
  {
    await goto(ID, 'dark', N); const at = (await read()).cards.find((q) => q.id === 'bw-d'), p = at && { x: at.l + 40, y: at.t + 14 };
    if (p) { await app.mouseMove(p.x, p.y); for (const n of [1, 2]) { await mouse('mousePressed', p, { clickCount: n }); await mouse('mouseReleased', p, { clickCount: n }); } await sleep(900); }
    await ev("document.querySelector('.board-popup-editor')?.focus(); null"); await key('ArrowRight', 'ArrowRight', 39);
    const o = await ev("(() => { const e = document.querySelector('.board-popup-editor'); if (!e) return null; const s = getComputedStyle(e); return { on: document.activeElement === e || e.contains(document.activeElement), ring: e.matches(':focus-visible'), line: s.outlineStyle, w: s.outlineWidth }; })()");
    const word = await ev("[...document.querySelectorAll('[data-top-connect]')].filter((b) => b.getBoundingClientRect().width > 0).map((b) => b.textContent.trim())");
    ok('P8 no box round a Card\'s words while she types, and the top bar says Connect Page', !!o && o.on && o.ring && o.line === 'none' && word.length === 1 && word[0] === 'Connect Page', { o, word });
    await key('Escape', 'Escape', 27);
  }
  {
    const got = {};
    for (const room of ROOMS) {
      await goto(ID, room, N); await ev("document.querySelector('.show-as [data-board-mode-tab=\"walk\"]')?.click(); null"); await sleep(1300);
      got[room] = await ev(`(() => { const e = document.querySelector('.walk-card .board-popup-editor'), k = document.querySelector('.walk-mark[data-state="current"]'); if (!e || !k) return null; e.focus();
        const rgb = (v) => (v.match(/[\\d.]+/g) || []).map(Number), lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
        let ground = null; for (let p = e; p && !ground; p = p.parentElement) { const c = rgb(getComputedStyle(p).backgroundColor); if (c.length === 3 || c[3] > 0.98) ground = c; }
        const read = (v) => { const a = lum(rgb(v)), b = lum(ground); return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100; }, s = getComputedStyle(e);
        return { words: read(s.color), first: read(getComputedStyle(e, '::first-line').color), box: s.outlineStyle, mark: getComputedStyle(k).color, ground }; })()`);
    }
    // back to the canvas: a Board opens again in the view it was left in, and P6 reads the canvas
    await ev("document.querySelector('.show-as [data-board-mode-tab=\"open\"]')?.click(); null"); await sleep(700);
    ok('P9 in the Walk her words read on the Card, with no box, and the mark is in her act colour', ROOMS.every((r) => got[r] && got[r].words >= 4.5 && got[r].first >= 4.5 && got[r].box === 'none') && got.dark.mark === 'rgb(255, 152, 0)' && got.light.mark === 'rgb(166, 83, 0)', got);
  }
  { await goto(ID, 'light', N); const t = await read(); ok('P6 by day the path is drawn with the land, under the Cards', t.under, { under: t.under }); }
});

const passed = checks.filter((x) => x.pass).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nNOMAD-BOARD-WINDOW VERIFY: PASS (${checks.length} checks)` : `\nNOMAD-BOARD-WINDOW VERIFY: FAIL - ${checks.length - passed} of ${checks.length} failed (${EXPECTED} expected)`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
