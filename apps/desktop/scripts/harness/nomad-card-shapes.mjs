// nomad-card-shapes.mjs - N3, THE DRAWING: a Card as a shape, and turned (Nick, Dec 18, note E, and Dec 19, 12:54 pm; the Wrizors' picture 06; Fable, Dec 22, 12:05 pm). A Board in Nomad by night at 1600 x 1100, every press real,
// every place worked out here from what is STORED (x, y, w, h, the turn), never from the app's own helper, and read off the screen:
//   S0  premise: Nomad, the Board, its Cards
//   S1  each shape is a constellation: 4, 11, 3 and 6 stars at its corners (2 px either way, turned ones too), a thin line between each two that stops 6 to 14 px short of both
//   S2  a Card with no shape, and one with a shape this build does not know, have no stars and keep their caret; a shape has no caret
//   S3  every glyph of every shaped Card lies inside its outline, a long one in a small circle too: it is drawn larger until they do, and still round
//   S4  a press just inside a triangle's edge selects it; one just outside, inside its box, falls to the Board; the same on a turned hexagon's outline
//   S5  the turn handle stands over the selected Card, in its turn, and a drag of it 40 degrees round turns the Card 40 (1 either way), saved with the Card's own time
//   S6  one Ctrl+Z takes back that turn and nothing else, and what it puts back carries a later time than the turn
//   S7  almost straight is straight (a drag to 88 lands on 90), Shift goes by fifteens, and an arrow key on the handle turns it one degree
//   S8  the strip under the Card: None, Square, Circle, Triangle, Hexagon, upright under a turned Card, the one she wears pressed; Circle makes a true circle, saved
//   S8b the strip has square corners, its five words stay capsules (Fable, Dec 22, 12:50 pm: "The strip has square corners. Nick's words on Nomad's pop-ups came after he saw 06")
//   S9  one Ctrl+Z takes back that change of shape, with the size it had; Circle, Triangle, None gives the first size back
//   S10 a turned Card's handle stands on its corner star; dragged along the Card's own width it grows that way alone, its far corner held (2 px)
//   S11 a circle dragged by its star stays a circle, and the star stays under the pointer (8 px)
//   S12 the connecting arm starts on a turned hexagon's own star, and its thread to another Card starts outside the outline, within 30 px of it
//   S13 a turned Card dragged hard to each edge stops whole on the Board
//   S14 while it is dragged, the place it left wears its turn and its shape, dashed; let go, it is gone
//   S15 its menu stands upright and outside the Card
//   S16 Machina, Arbor and Flux draw it plain, in its own box, with no star and no turn; moved there, both fields are kept
//   S17 back in Nomad it is drawn as it was left, turn and shape
//   S18 no Card of words shows a scroll bar, shaped or plain (the frames of run 51167739311 showed one down the right side of most)
//   S19 a Card dragged by its words selects none of them, and its stars stand over its lifted face, whole
//   S20 a Card with few words takes picture 06's own size when she picks a shape: a circle 184 wide at 1366 and 284 at 2560, a triangle 265 and 408, a hexagon 206 and 322, a straight line between (3 px either way)
//   S21 while a joined Card is turned nothing is selected: not its words, not its "linked to" line, not another Card's (Fable, Dec 22, 2:04 pm: "nothing is selected mid-turn")
//   S22 the strip of a Card that stands at the window's foot is on the screen all the same: above the Card, or over its foot
//   S23 wherever the Board is scrolled, while any of the selected Card is seen its strip and its turning handle are inside the window: a Card taller than what is left of the window, upright and upside down (Fable, Dec 22, 6:29 pm)
// Run: node scripts/harness/nomad-card-shapes.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_REORG = '1';   // the look she has: without it the harness opens the old one (Fable, Dec 22, 9:19 pm: every check of Nomad's)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = JSON.stringify;
const EXPECTED = 25;
const ID = 'cs-board', R = Math.sqrt(3) / 2, VIEW = [1600, 1100];
const LONG = 'The Warden was a diver, once, and the rope he used is still on the hook by the guild door, where nobody has ever asked about it, and nobody will until the third bell has rung over the water and the ferry has come in.';
const BOXES = [
  { id: 'cs-a', kind: 'text', x: 0.05, y: 0.09, w: 0.2, h: 0.08, z: 1, text: 'The bell rings at low water and nobody owns up to it.', sizedByHand: true },
  { id: 'cs-b', kind: 'text', x: 0.35, y: 0.1, w: 0.2, h: 0.1, z: 2, text: 'What the sea lends, it wants back.', sizedByHand: true, cardShape: 'square', cardTurn: -8 },
  { id: 'cs-c', kind: 'text', x: 0.68, y: 0.09, w: 0.15, h: 0.15, z: 3, text: 'The tide went out.', sizedByHand: true, cardShape: 'circle' },
  { id: 'cs-d', kind: 'text', x: 0.05, y: 0.27, w: 0.22, h: 0.22 * R, z: 4, text: 'Three who know.', sizedByHand: true, cardShape: 'triangle' },
  { id: 'cs-e', kind: 'text', x: 0.38, y: 0.3, w: 0.18, h: 0.18 * R, z: 5, text: 'Six captains, one key.', sizedByHand: true, cardShape: 'hexagon', cardTurn: 12 },
  { id: 'cs-f', kind: 'text', x: 0.72, y: 0.3, w: 0.18, h: 0.08, z: 6, text: 'A plain Card.', sizedByHand: true },
  { id: 'cs-g', kind: 'text', x: 0.72, y: 0.42, w: 0.18, h: 0.08, z: 7, text: 'A shape from later.', sizedByHand: true, cardShape: 'zz-star' },
  { id: 'cs-h', kind: 'text', x: 0.05, y: 0.52, w: 0.15, h: 0.15, z: 8, text: LONG, sizedByHand: true, cardShape: 'circle' },
  { id: 'cs-i', kind: 'text', x: 0.4, y: 0.5, w: 0.2, h: 0.05, z: 10, text: 'Low tide.' },
  { id: 'cs-l', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 9, connA: 'cs-e', connB: 'cs-f' },
];
const seed = Object.fromEntries(BOXES.map((b) => [b.id, b]));
// the check's own drawing of each shape (picture 06), in the Card's box
const RING = Array.from({ length: 11 }, (_, i) => { const a = (((i * 360) / 11 - 102.3) * Math.PI) / 180; return [0.5 + 0.5 * Math.cos(a), 0.5 + 0.5 * Math.sin(a)]; });
const STARS = { square: [[0, 0], [1, 0], [1, 1], [0, 1]], circle: RING, triangle: [[0.5, 0], [1, 1], [0, 1]], hexagon: [[0.25, 0], [0.75, 0], [1, 0.5], [0.75, 1], [0.25, 1], [0, 0.5]] };
const GRIP = { square: [1, 1], circle: RING[4], triangle: [1, 1], hexagon: [0.75, 1] };
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const centroid = (poly) => poly.reduce((m, q) => ({ x: m.x + q.x / poly.length, y: m.y + q.y / poly.length }), { x: 0, y: 0 });
// inside a convex outline by `slack` px or more (negative: that far outside is still let through)
const inside = (p, poly, slack = 0) => {
  const c = centroid(poly);
  return poly.every((a, i) => {
    const b = poly[(i + 1) % poly.length], n = Math.hypot(b.x - a.x, b.y - a.y);
    const side = (q) => ((b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x)) / n;
    return side(p) * Math.sign(side(c)) >= slack;
  });
};
const toLine = (p, a, b) => { const L = (b.x - a.x) ** 2 + (b.y - a.y) ** 2, k = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / L)); return far(p, { x: a.x + k * (b.x - a.x), y: a.y + k * (b.y - a.y) }); };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 10000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const mouse = (type, p, o = {}) => app.cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse', ...o });
  const click = async (p) => { await app.mouseMove(p.x, p.y); await mouse('mousePressed', p); await sleep(40); await mouse('mouseReleased', p); await sleep(160); };
  // a real drag along `way` (0 to 1 -> a point); `during` reads the screen before the button is let go
  const along = async (way, o = {}, during = null) => {
    const a = way(0); await app.mouseMove(a.x, a.y); await mouse('mousePressed', a);
    for (let i = 1; i <= 14; i += 1) { await mouse('mouseMoved', way(i / 14), o); await sleep(16); }
    await sleep(120); const seen = during ? await during() : null;
    await mouse('mouseReleased', way(1), o); await sleep(200); return seen;
  };
  const drag = (a, b, during = null) => along((t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }), {}, during);
  const arc = (c, r, from, to, o = {}, during = null) => along((t) => { const d = ((from + (to - from) * t) * Math.PI) / 180; return { x: c.x + r * Math.sin(d), y: c.y - r * Math.cos(d) }; }, o, during);
  const key = async (k, code, vk, modifiers = 0) => { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers }); await sleep(250); };
  const undo = () => key('z', 'KeyZ', 90, 2);
  const clear = async () => { await key('Escape', 'Escape', 27); await key('Escape', 'Escape', 27); };

  // ---- what is stored, once the Board has saved (2 s after her last act)
  const STORED = (id) => `((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === '${ID}') || {}).boxes || []).find((b) => b.id === '${id}') || null`;
  const now = (id) => ev(`(${STORED(id)})`);
  const stored = async (id) => { await sleep(2300); await ev('window.wrizoFlushNow && window.wrizoFlushNow(); null'); await sleep(200); return now(id); };

  // ---- where a Card stands on the screen, from what is stored; (dx, dy) px more, in the Card's own axes
  const canvas = () => ev("(() => { const c = document.querySelector('.board-canvas'); if (!c) return null; const r = c.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; })()");
  const on = (c, b, [ux, uy], dx = 0, dy = 0) => {
    const a = ((b.cardTurn || 0) * Math.PI) / 180, X = (ux - 0.5) * b.w * c.w + dx, Y = (uy - 0.5) * b.h * c.w + dy;
    return { x: c.l + (b.x + b.w / 2) * c.w + X * Math.cos(a) - Y * Math.sin(a), y: c.t + (b.y + b.h / 2) * c.w + X * Math.sin(a) + Y * Math.cos(a) };
  };
  const outline = (c, b) => STARS[b.cardShape].map((u) => on(c, b, u));
  const middle = (c, b) => on(c, b, b.cardShape === 'triangle' ? [0.5, 0.62] : [0.5, 0.5]);

  // ---- a Card as it is drawn: its size as laid out (a turn does not touch it), its stars, its lines, its words' glyphs, its caret
  const look = (id) => ev(`(() => {
    const e = document.querySelector('.board-canvas [data-box-id="${id}"]'); if (!e) return null;
    const mid = (n) => { const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    const svg = e.querySelector(':scope > .nomad-card-lines'), m = svg && svg.getScreenCTM(), pt = (x, y) => ({ x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f });
    const t = e.querySelector('.board-text'), glyphs = [];
    if (t) { const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) for (let i = 0; i < n.data.length; i += 1) { if (/\\s/.test(n.data[i])) continue; const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + 1); const r = g.getBoundingClientRect(); if (r.width) glyphs.push({ x: r.left + r.width / 2, y: r.top + r.height / 2 }); } }
    const b = getComputedStyle(e, '::before'), r = e.getBoundingClientRect();
    return { w: e.offsetWidth, h: e.offsetHeight, rect: { l: r.left, t: r.top, w: r.width, h: r.height }, turn: getComputedStyle(e).transform, stars: svg ? [...svg.querySelectorAll('circle')].map(mid) : [],
      lines: svg ? [...svg.querySelectorAll('line')].map((l) => [pt(+l.getAttribute('x1'), +l.getAttribute('y1')), pt(+l.getAttribute('x2'), +l.getAttribute('y2'))]) : [], glyphs,
      caret: b.content !== 'none' && b.display !== 'none' && parseFloat(b.width) > 0, scrolls: t ? t.scrollHeight > t.clientHeight + 1 : null, bar: t ? t.offsetWidth - t.clientWidth - parseFloat(getComputedStyle(t).borderLeftWidth) - parseFloat(getComputedStyle(t).borderRightWidth) : null };
  })()`);
  const selected = () => ev("[...document.querySelectorAll('.board-canvas [data-box-id][data-selected=\"true\"]')].map((e) => e.dataset.boxId)");
  const pick = async (id) => { await clear(); const c = await canvas(), b = await now(id); if (b && c) await click(middle(c, b)); return { c, b }; };
  const tried = async (name, fn) => { try { const [pass, detail] = await fn(); ok(name, pass, J(detail)); } catch (e) { ok(name, false, `threw: ${String((e && e.message) || e).slice(0, 300)}`); } };

  // ---- opening: the seams first (a reload's "no splash" is true before the app starts), then the theme, then the Board
  const up = async () => { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000); };
  const wear = async (theme) => {
    await ev(`window.wrizoTheme.set('${theme}'); null`); await sleep(200);
    await app.reload(); await up();
    if (theme === 'nomad') { await ev("document.documentElement.setAttribute('data-room', 'dark'); null"); await soft("document.documentElement.getAttribute('data-nomad-room') === 'dark'"); }
    await ev(`location.hash = '#/page/${ID}'; null`);
    const there = await soft("!!document.querySelector('.board-canvas [data-box-id=\"cs-h\"]')", 20000);
    await soft("document.fonts.status === 'loaded'");
    await app.mouseMove(VIEW[0] - 6, VIEW[1] - 6);
    await sleep(1200);
    return there && (await ev("document.documentElement.getAttribute('data-theme')")) === theme;
  };
  const fresh = async () => {
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad-doors-named', '1'); history.replaceState(null, '', '/#/'); null");
    await app.reload(); await up();
    await ev(`window.wrizoCreateJournalPage(${J({ id: ID, text: 'The crossing', pageType: 'board', boxes: BOXES, createdAt: '2026-12-02T00:00:00.000Z', origin: null, source: null })}); window.wrizoFlushNow && window.wrizoFlushNow(); null`);
    await sleep(400);
    return wear('nomad');
  };

  await app.emulateDpr(1, ...VIEW);
  const worn = await fresh();
  const c0 = await canvas();
  const seen = {}; for (const b of BOXES) if (b.kind === 'text') seen[b.id] = await look(b.id);
  ok('S0 premise: Nomad, the Board, its Cards', worn && !!c0 && Object.values(seen).every(Boolean), J({ worn, c0, missing: Object.keys(seen).filter((k) => !seen[k]) }));
  if (!c0) return;

  await tried('S1 each shape is a constellation: its stars at its corners, thin lines that stop short of them', async () => {
    const bad = [];
    for (const id of ['cs-b', 'cs-c', 'cs-d', 'cs-e']) {
      const want = outline(c0, seed[id]), s = seen[id];
      if (s.stars.length !== want.length) { bad.push(`${id} ${s.stars.length} stars, not ${want.length}`); continue; }
      want.forEach((p, i) => { const d = Math.min(...s.stars.map((q) => far(p, q))); if (d > 2) bad.push(`${id} star ${i} off ${d.toFixed(1)}`); });
      if (s.lines.length !== want.length) bad.push(`${id} ${s.lines.length} lines`);
      s.lines.forEach((l, i) => l.forEach((e) => { const d = Math.min(...want.map((q) => far(e, q))); if (d < 6 || d > 14) bad.push(`${id} line ${i} ends ${d.toFixed(1)} from a star`); }));
    }
    return [bad.length === 0, bad];
  });
  await tried('S2 no shape, and a shape this build does not know: no stars, and the caret; a shape has no caret', async () => {
    const s = ['cs-a', 'cs-f', 'cs-g', 'cs-b', 'cs-c', 'cs-d', 'cs-e'].map((id) => [id, seen[id].stars.length, seen[id].caret]);
    return [s.slice(0, 3).every(([, n, k]) => n === 0 && k) && s.slice(3).every(([, n, k]) => n > 0 && !k), s];
  });
  await tried('S3 every glyph lies inside its outline; a long Card in a small circle is drawn larger until they do, still round', async () => {
    const bad = [];
    for (const id of ['cs-b', 'cs-c', 'cs-d', 'cs-e', 'cs-h']) {
      const s = seen[id]; if (s.stars.length < 3) { bad.push(`${id} no outline`); continue; }
      const mid = centroid(s.stars), poly = s.stars.slice().sort((p, q) => Math.atan2(p.y - mid.y, p.x - mid.x) - Math.atan2(q.y - mid.y, q.x - mid.x));
      const out = s.glyphs.filter((g) => !inside(g, poly, 2)).length;
      if (out || !s.glyphs.length || s.scrolls) bad.push(`${id} ${out} of ${s.glyphs.length} glyphs out${s.scrolls ? ', and it scrolls' : ''}`);
    }
    const h = seen['cs-h'];
    return [bad.length === 0 && h.w > 0.15 * c0.w + 10 && Math.abs(h.w - h.h) <= 2, { bad, long: [h.w, h.h], was: Math.round(0.15 * c0.w) }];
  });
  await tried('S4 a press just inside a triangle selects it; just outside, inside its box, falls to the Board; the same on a turned hexagon', async () => {
    const got = {};
    for (const [id, near, out] of [['cs-d', [0.8, 0.72], [0.95, 0.6]], ['cs-e', [0.08, 0.5], [0.04, 0.12]]]) {
      await clear(); await click(on(c0, seed[id], near)); got[`${id} in`] = await selected();
      await clear(); await click(on(c0, seed[id], out)); got[`${id} out`] = await selected();
    }
    return [J(got['cs-d in']) === '["cs-d"]' && J(got['cs-e in']) === '["cs-e"]' && !got['cs-d out'].includes('cs-d') && !got['cs-e out'].includes('cs-e'), got];
  });
  await fresh();   // a press on the open Board makes a Card there: start again from the seed

  const HANDLE = "(() => { const h = document.querySelector('.nomad-turn'); if (!h) return null; const r = h.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()";
  let turnedAt = null;
  await tried('S5 the turn handle stands over the Card in its turn; a drag of it 40 degrees round turns the Card 40, saved with the Card\'s time', async () => {
    const t = await pick('cs-e'); const over = await ev(HANDLE), want = on(t.c, t.b, [0.5, 0], 0, -45);
    const a = await pick('cs-a'); const h = await ev(HANDLE); if (!h) return [false, { over, h }];
    const mid = on(a.c, a.b, [0.5, 0.5]);
    await arc(mid, far(mid, h), 0, 40);
    const s = await look('cs-a'), kept = await stored('cs-a'); turnedAt = kept.updatedAt || null;
    return [!!over && far(over, want) <= 3 && Math.abs((kept.cardTurn || 0) - 40) <= 1 && /^matrix/.test(s.turn) && !!turnedAt && kept.w === a.b.w && kept.h === a.b.h, { over, want, kept, turn: s.turn }];
  });
  await tried('S6 one Ctrl+Z takes back that turn and nothing else, stamped later than the turn', async () => {
    await undo(); const kept = await stored('cs-a'), s = await look('cs-a'), other = await now('cs-e');
    return [!('cardTurn' in kept) && s.turn === 'none' && kept.x === seed['cs-a'].x && kept.y === seed['cs-a'].y && other.cardTurn === 12 && !!turnedAt && kept.updatedAt > turnedAt, { kept, turnedAt, turn: s.turn }];
  });
  await tried('S7 almost straight is straight, Shift goes by fifteens, an arrow key turns it one degree', async () => {
    const a = await pick('cs-c'); const h = await ev(HANDLE); if (!h) return [false, 'no handle'];
    const mid = on(a.c, a.b, [0.5, 0.5]), r = far(mid, h);
    await arc(mid, r, 0, 88); const near = (await stored('cs-c')).cardTurn; await undo();
    await arc(mid, r, 0, 37, { modifiers: 8 }); const by15 = (await stored('cs-c')).cardTurn; await undo();
    await ev("document.querySelector('.nomad-turn')?.focus(); null"); await key('ArrowRight', 'ArrowRight', 39); const one = (await stored('cs-c')).cardTurn; await undo();
    return [near === 90 && by15 === 30 && one === 1, { near, by15, one }];
  });

  const STRIP = "(() => { const s = document.querySelector('.nomad-shape-strip'); if (!s) return null; const r = s.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height, flat: Math.abs(r.width - s.offsetWidth) < 1, corners: getComputedStyle(s).borderRadius, capsules: [...s.querySelectorAll('button')].map((b) => parseFloat(getComputedStyle(b).borderTopLeftRadius) >= b.offsetHeight / 2 - 1), words: [...s.querySelectorAll('button')].map((b) => b.textContent), on: [...s.querySelectorAll('[aria-pressed=\"true\"]')].map((b) => b.textContent) }; })()";
  const press = async (word) => {
    const p = await ev(`(() => { const b = [...document.querySelectorAll('.nomad-shape-strip button')].find((x) => x.textContent === '${word}'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    if (!p) throw new Error(`no ${word} on the strip`);
    await click(p); await sleep(250);
  };
  let strip8 = null;
  await tried('S8 the strip under the Card: the five words, upright under a turned Card, the one she wears pressed; Circle makes a true circle, saved', async () => {
    const t = await pick('cs-e'); const strip = strip8 = await ev(STRIP), foot = Math.max(...outline(t.c, t.b).map((p) => p.y));
    await pick('cs-a'); const plain = await ev(STRIP); await press('Circle');
    const s = await look('cs-a'), kept = await stored('cs-a');
    return [!!strip && J(strip.words) === J(['None', 'Square', 'Circle', 'Triangle', 'Hexagon']) && strip.flat && J(strip.on) === '["Hexagon"]' && strip.t >= foot + 20 && !!plain && J(plain.on) === '["None"]'
      && kept.cardShape === 'circle' && s.stars.length === 11 && Math.abs(s.w - s.h) <= 2 && !s.scrolls, { strip, foot, on: plain && plain.on, kept, drawn: [s.w, s.h, s.stars.length] }];
  });
  ok('S8b the strip has square corners, its five words stay capsules', !!strip8 && strip8.corners === '0px' && strip8.capsules.length === 5 && strip8.capsules.every(Boolean), J(strip8 && { corners: strip8.corners, capsules: strip8.capsules }));
  await tried('S9 one Ctrl+Z takes back that change of shape with its size; Circle, Triangle, None gives the first size back', async () => {
    const same = (b) => !('cardShape' in b) && Math.abs(b.w - seed['cs-a'].w) < 1e-6 && Math.abs(b.h - seed['cs-a'].h) < 1e-6;
    await undo(); const back = await stored('cs-a');
    await pick('cs-a'); await press('Circle'); await press('Triangle'); const tri = await look('cs-a'); await press('None'); const last = await stored('cs-a');
    return [same(back) && tri.stars.length === 3 && same(last), { back, tri: [tri.w, tri.h, tri.stars.length], last }];
  });
  await tried('S10 a turned Card\'s handle stands on its corner star; dragged along its own width it grows that way alone, its far corner held', async () => {
    const t = await pick('cs-b'); const star = on(t.c, t.b, [1, 1]);
    const g = await ev("(() => { const h = document.querySelector('.board-handle'); if (!h) return null; const r = h.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()"); if (!g) return [false, 'no handle'];
    const a = (-8 * Math.PI) / 180; await drag(g, { x: g.x + 80 * Math.cos(a), y: g.y + 80 * Math.sin(a) });
    const kept = await stored('cs-b'), c = await canvas(), grew = [(kept.w - t.b.w) * c.w, (kept.h - t.b.h) * c.w], held = far(on(t.c, t.b, [0, 0]), on(c, kept, [0, 0]));
    return [far(g, star) <= 2 && Math.abs(grew[0] - 80) <= 2 && Math.abs(grew[1]) <= 2 && held <= 2, { g, star, grew, held }];
  });
  await tried('S11 a circle dragged by its star stays a circle, the star under the pointer', async () => {
    const t = await pick('cs-c'); const from = on(t.c, t.b, GRIP.circle), to = { x: from.x + 60, y: from.y + 48 };
    await drag(from, to); const kept = await stored('cs-c'), c = await canvas(), star = on(c, kept, GRIP.circle);
    return [Math.abs(kept.w - kept.h) < 1e-6 && kept.w > t.b.w + 0.01 && far(star, to) <= 8, { was: t.b.w, now: [kept.w, kept.h], star, to }];
  });
  await tried('S12 the arm starts on a turned hexagon\'s own star; its thread starts just outside the outline', async () => {
    const t = await pick('cs-e'); const g = on(t.c, t.b, GRIP.hexagon), poly = outline(t.c, t.b);
    await app.mouseMove(g.x, g.y); await mouse('mousePressed', g); await mouse('mouseReleased', g); await sleep(80); await mouse('mousePressed', g, { clickCount: 2 }); await mouse('mouseReleased', g, { clickCount: 2 }); await sleep(200);
    await app.mouseMove(g.x + 60, g.y + 120); await sleep(300);
    const arm = await ev("(() => { const l = document.querySelector('.board-connect-arm'); return l ? { x: +l.getAttribute('x1'), y: +l.getAttribute('y1'), shown: l.style.display !== 'none' } : null; })()");
    const thread = await ev("(() => { const p = document.querySelector('.nomad-thread'); if (!p) return null; const m = p.getScreenCTM(), q = p.getPointAtLength(0); return { x: m.a * q.x + m.e, y: m.d * q.y + m.f }; })()");
    const near = thread ? Math.min(...poly.map((a, i) => toLine(thread, a, poly[(i + 1) % poly.length]))) : null;
    await clear();
    return [!!arm && arm.shown && far(arm, g) <= 2 && !!thread && !inside(thread, poly) && near <= 30, { arm, g, thread, near }];
  });

  await fresh();
  await tried('S13 a turned Card dragged hard to each edge stops whole on the Board', async () => {
    const got = [];
    for (const [dx, dy] of [[-1500, 0], [1700, 0], [0, -900]]) {
      const t = await pick('cs-e'), m = middle(t.c, t.b);
      await drag(m, { x: Math.min(VIEW[0] - 4, Math.max(4, m.x + dx)), y: Math.min(VIEW[1] - 4, Math.max(4, m.y + dy)) });
      const kept = await stored('cs-e'), c = await canvas(), p = outline(c, kept);
      got.push([Math.min(...p.map((q) => q.x)) - c.l, c.l + c.w - Math.max(...p.map((q) => q.x)), Math.min(...p.map((q) => q.y)) - c.t].map((n) => Math.round(n)));
    }
    return [got.every((e) => e.every((n) => n >= -1)) && got[0][0] <= 12 && got[1][1] <= 12, { leftRightTop: got }];
  });

  await fresh();
  let held14 = null;
  await tried('S14 while it is dragged the place it left wears its turn and its shape, dashed; let go, it is gone', async () => {
    const t = await pick('cs-e'), m = middle(t.c, t.b), want = outline(t.c, t.b);
    const held = await drag(m, { x: m.x + 90, y: m.y + 60 }, () => ev("(() => { const h = document.querySelector('.nomad-held-place'); if (!h) return null; const l = h.querySelector('.nomad-card-lines'); return { stars: [...h.querySelectorAll('circle')].map((n) => { const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }), dash: l ? getComputedStyle(l).strokeDasharray : null, picked: String(getSelection()), over: (() => { const e = document.querySelector('.board-canvas [data-box-id=\"cs-e\"]'), q = e.querySelector(':scope > .nomad-card-lines'), f = e.querySelector('.board-text'), z = (x) => parseInt(getComputedStyle(x).zIndex, 10) || 0; return !!q && z(q) > z(f); })() }; })()")); held14 = held;
    const after = await ev("document.querySelectorAll('.nomad-held-place').length"); await undo();
    return [!!held && held.stars.length === 6 && want.every((p) => Math.min(...held.stars.map((q) => far(p, q))) <= 2) && !!held.dash && held.dash !== 'none' && after === 0, { held, after }];
  });
  ok('S18 no Card of words shows a scroll bar', Object.values(seen).every((s) => s.bar !== null && s.bar <= 0.5), J(Object.entries(seen).map(([k, s]) => [k, s.bar])));
  ok('S19 a Card dragged by its words selects none, and its stars stand over its lifted face', !!held14 && held14.picked === '' && held14.over === true, J(held14 && { picked: held14.picked, over: held14.over }));
  await tried('S20 a Card with few words takes picture 06\'s own size when she picks a shape', async () => {
    const t = (VIEW[0] - 1366) / (2560 - 1366), got = {};
    await pick('cs-i');
    for (const [word, lo, hi] of [['Circle', 184, 284], ['Triangle', 265, 408], ['Hexagon', 206, 322]]) { await press(word); const s = await look('cs-i'); got[word] = [s.w, Math.round(lo + (hi - lo) * t)]; }
    await press('None');
    return [Object.values(got).every(([w, want]) => Math.abs(w - want) <= 3), got];
  });
  await tried('S22 the strip of a Card at the window\'s foot is on the screen', async () => {
    const shows = (s) => !!s && s.t >= 0 && s.t + s.h <= VIEW[1] && s.l >= 0 && s.l + s.w <= VIEW[0];
    // a small Card low on the Board, grown past the foot by the shape she picks: the next shape must still be there to press (S20)
    await pick('cs-i'); await press('Circle'); const grown = await ev(STRIP); await press('None'); await clear();
    // a Card grown by long words: its middle can be under the window, so it is pressed on the part that shows
    const c = await canvas(), m = middle(c, await now('cs-h')); await click({ x: m.x, y: Math.min(m.y, VIEW[1] - 40) }); const low = await ev(STRIP); await clear();
    return [shows(grown) && shows(low), { grown: grown && [grown.t, grown.h], low: low && [low.t, low.h], middle: m }];
  });
  await tried('S23 the strip and the turning handle stay inside the window as the Board scrolls', async () => {
    const c = await canvas(), m = middle(c, await now('cs-h')); await click({ x: m.x, y: Math.min(m.y, VIEW[1] - 40) });
    const READ23 = "(() => { const w = document.querySelector('.board-canvas-wrap'), e = document.querySelector('.board-canvas [data-box-id=\"cs-h\"]'), s = document.querySelector('.nomad-shape-strip'), h = document.querySelector('.nomad-turn'); if (!w || !e || !s || !h) return null; const W = w.getBoundingClientRect(), top = Math.max(0, W.top), foot = Math.min(innerHeight, W.top + w.clientHeight), R = (x) => { const r = x.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; }, q = h.getBoundingClientRect(), mid = Math.round(q.top + q.height / 2); return { at: w.scrollTop, top: Math.round(top), foot: Math.round(foot), card: R(e), strip: R(s), ring: [mid - 7, mid + 7], hit: !!document.elementFromPoint(q.left + q.width / 2, mid)?.closest('.nomad-turn') }; })()";
    const got = [], most = await ev("(() => { const w = document.querySelector('.board-canvas-wrap'); return w.scrollHeight - w.clientHeight; })()");
    for (const side of ['upright', 'upside down']) {
      if (side !== 'upright') { await ev("document.querySelector('.nomad-turn')?.focus({ preventScroll: true }); null"); for (let i = 0; i < 12; i++) await key('ArrowRight', 'ArrowRight', 39, 8); }
      for (const part of [0, 0.33, 0.66, 1]) { await ev(`document.querySelector('.board-canvas-wrap').scrollTop = ${Math.round(most * part)}; null`); await sleep(220); got.push({ side, ...(await ev(READ23)) }); }
      await ev("document.querySelector('.board-canvas-wrap').scrollTop = 0; null"); await sleep(200);
    }
    await ev("document.querySelector('.nomad-turn')?.focus({ preventScroll: true }); null"); for (let i = 0; i < 12; i++) await key('ArrowRight', 'ArrowRight', 39, 8);
    await clear();
    const seen = got.filter((g) => g.card && g.card[1] > g.top + 40 && g.card[0] < g.foot - 40), inside = (g, r) => r[0] >= g.top - 1 && r[1] <= g.foot + 1;
    return [most > 60 && got.every((g) => g.card) && seen.length >= 4 && seen.every((g) => inside(g, g.strip) && inside(g, g.ring) && g.hit), { most, bad: seen.filter((g) => !(inside(g, g.strip) && inside(g, g.ring) && g.hit)), seen: seen.length }];
  });
  await tried('S21 while a joined Card is turned nothing is selected', async () => {
    const t = await pick('cs-e'); const h = await ev(HANDLE); if (!h) return [false, 'no handle'];
    const mid = on(t.c, t.b, [0.5, 0.5]), foot = await ev("document.querySelector('.board-canvas [data-box-id=\"cs-e\"] > .board-card-footer')?.textContent || ''"), got = [];
    // round past the words, the line under them and the Card beside it, read at three places on the way
    for (const to of [72, 132, 192]) got.push(await arc(mid, far(mid, h), 12, to, {}, () => ev("({ words: String(getSelection()), turning: document.querySelector('.board-canvas').dataset.turning || null })")).then(async (r) => { await undo(); return r; }));
    return [foot.length > 0 && got.every((g) => g && g.turning === 'true' && g.words === ''), { foot, got }];
  });
  await tried('S15 its menu stands upright and outside the Card', async () => {
    const t = await pick('cs-e'), m = middle(t.c, t.b);
    await mouse('mousePressed', m, { button: 'right', buttons: 2 }); await mouse('mouseReleased', m, { button: 'right' }); await sleep(400);
    const menu = await ev("(() => { const e = [...document.querySelectorAll('[role=\"menu\"]')].find((x) => x.getBoundingClientRect().width > 0); if (!e) return null; const r = e.getBoundingClientRect(); return { flat: Math.abs(r.width - e.offsetWidth) < 1 && Math.abs(r.height - e.offsetHeight) < 1, inCard: !!e.closest('.board-box'), w: r.width }; })()");
    await clear();
    return [!!menu && menu.flat && !menu.inCard, menu];
  });

  const plain = {};
  for (const theme of ['machina', 'plateau', 'flux']) {   // `plateau` is Arbor's own id
    try {
      const there = await wear(theme), c = await canvas(), b = await now('cs-e'), s = await look('cs-e');
      const ours = await ev("document.querySelectorAll('.nomad-turn, .nomad-shape-strip, .nomad-card-lines').length");
      const off = [s.rect.l - (c.l + b.x * c.w), s.rect.t - (c.t + b.y * c.w), s.rect.w - b.w * c.w].map((n) => Math.round(n * 10) / 10);
      const m = { x: s.rect.l + s.rect.w / 2, y: s.rect.t + s.rect.h / 2 }; await drag(m, { x: m.x + 30, y: m.y + 20 });
      const kept = await stored('cs-e'), moved = Math.abs(kept.x - b.x) > 0.005;
      plain[theme] = { there, turn: s.turn, off, ours, moved, kept: [kept.cardShape, kept.cardTurn], pass: there && s.turn === 'none' && ours === 0 && off.every((n) => Math.abs(n) <= 2) && moved && kept.cardShape === 'hexagon' && kept.cardTurn === 12 };
    } catch (e) { plain[theme] = { pass: false, threw: String((e && e.message) || e).slice(0, 200) }; }
  }
  ok('S16 Machina, Arbor and Flux draw it plain in its own box; moved there, both fields are kept', Object.values(plain).every((p) => p.pass), J(plain));
  await tried('S17 back in Nomad it is drawn as it was left, turn and shape', async () => {
    const there = await wear('nomad'), c = await canvas(), b = await now('cs-e'), s = await look('cs-e'), want = outline(c, b);
    return [there && b.cardTurn === 12 && s.stars.length === 6 && want.every((p) => Math.min(...s.stars.map((q) => far(p, q))) <= 2), { b, stars: s.stars.length }];
  });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 900)}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `NOMAD-CARD-SHAPES VERIFY: PASS (${checks.length} checks)` : `NOMAD-CARD-SHAPES VERIFY: FAIL (${checks.length - passed} of ${checks.length}, ${EXPECTED} expected)`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
