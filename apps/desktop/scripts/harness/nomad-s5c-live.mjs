// nomad-s5c-live.mjs - NOMAD'S BOARD ON THE SCREEN (S5 part 3; the browser-free half is nomad-s5c.mjs). A Board of four text cards, a Page Card and a drawing, two of the cards joined to the first.
//   V1  night, at rest: text and Page Cards are loops with no box; the drawing keeps its frame; no thread is drawn, no "linked to" line is shown; nothing she saved has changed size
//   V1d night: her line on a drawing Card is dark on the Card's cream
//   V2  a real press selects a card: no outline, the orange underline, and the Connect knob outside its upper right, reached by a pointer, not yet orange
//   V3  the knob held: threads to the two joined cards only, wavering, one knot each, today's straight lines unseen, the knob orange
//   V4  latched connecting: a real press on a thread's curve selects that connection
//   V5  day: the same loops in the day room's ink, no box; the Board's view icons in Nomad's own ink, not another theme's
//   V6  Arbor is as it was: the card has its frame, no loop, and connecting draws today's lines and no Nomad thread
// Every opening reads back the theme and the room it wears (no hour decides it).
// Run: node scripts/harness/nomad-s5c-live.mjs   (from apps/desktop, dist-web built; a box turn on the box, or the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = JSON.stringify;

const ID = 'nb-board';
const BOXES = [
  { id: 'nb-a', kind: 'text', x: 0.08, y: 0.08, w: 0.2, h: 0.09, z: 1, text: 'The second well' },
  { id: 'nb-b', kind: 'text', x: 0.55, y: 0.06, w: 0.18, h: 0.09, z: 2, text: 'The rope' },
  { id: 'nb-c', kind: 'text', x: 0.1, y: 0.36, w: 0.2, h: 0.09, z: 3, text: 'What we left' },
  { id: 'nb-d', kind: 'text', x: 0.62, y: 0.28, w: 0.16, h: 0.09, z: 4, text: 'The cup' },
  { id: 'nb-p', kind: 'page-pin', x: 0.4, y: 0.42, w: 0.2, h: 0.12, z: 5, entryId: 'nb-page' },
  { id: 'nb-i', kind: 'ink', x: 0.68, y: 0.46, w: 0.18, h: 0.1, z: 6, strokes: [{ points: [[0.1, 0.2], [0.5, 0.25], [0.9, 0.2]].map(([x, y]) => ({ x, y, p: 0.5 })) }] },
  { id: 'nb-ab', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 7, connA: 'nb-a', connB: 'nb-b' },
  { id: 'nb-ac', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 8, connA: 'nb-a', connB: 'nb-c' },
];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 10000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const mouse = (type, x, y, o = {}) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse', ...o });
  const click = async (x, y) => { await app.mouseMove(x, y); await mouse('mousePressed', x, y); await sleep(40); await mouse('mouseReleased', x, y); };
  const dbl = async (x, y) => { await app.mouseMove(x, y); await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y); await sleep(60); await mouse('mousePressed', x, y, { clickCount: 2 }); await mouse('mouseReleased', x, y, { clickCount: 2 }); await sleep(300); };
  const part = async (name, run) => { try { await run(); } catch (e) { ok(name, false, String(e && e.message || e).split('\n')[0]); } };

  // the Board in a theme and a room, both read back
  const open = async (theme, room) => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'serif', page: '${room}', fade: 'on' })); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} history.replaceState(null,'','/?reorg=1&nomad=${theme === 'nomad' ? 1 : 0}#/')`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });   // right after a reload the splash is not there yet either: wait for the app itself
    await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'nb-page', text: 'The map', createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: null })})`);
    await ev(`window.wrizoCreateJournalPage(${J({ id: ID, text: 'The well map', pageType: 'board', boxes: BOXES, createdAt: '2026-04-02T00:00:00.000Z', origin: null, source: null })})`);
    await sleep(500);
    await ev(`location.hash = '#/page/${ID}'`);
    if (!(await soft("!!document.querySelector('.board-canvas [data-box-id=\"nb-p\"]')", 20000))) throw new Error('the Board did not open');
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    if (worn !== theme) throw new Error(`the page wears ${worn}, not ${theme}`);
    await ev(`document.documentElement.setAttribute('data-room', '${room}')`);
    const [attr, want] = theme === 'nomad' ? ['data-nomad-room', room === 'dark' ? 'dark' : 'light'] : ['data-arbor2-room', room === 'dark' ? 'night' : 'day'];
    if (!(await soft(`document.documentElement.getAttribute('${attr}') === '${want}'`))) throw new Error(`the room is not ${want}`);
    await soft("document.fonts.status === 'loaded'");
    await app.mouseMove(4, 760);
    await sleep(1200);
  };
  const LOOK = (id) => `(() => { const b = document.querySelector('[data-box-id="${id}"]'); if (!b) return null; const face = b.querySelector('.board-text, .board-ink-canvas'); const f = getComputedStyle(face), s = getComputedStyle(b), pre = getComputedStyle(b, '::before'), post = getComputedStyle(b, '::after'); const r = b.getBoundingClientRect();
    const clear = (c) => c === 'transparent' || /rgba\\([^)]*, 0\\)$/.test(c);
    return { border: f.borderTopStyle !== 'none' && parseFloat(f.borderTopWidth) > 0 && !clear(f.borderTopColor), shadow: f.boxShadow !== 'none', fill: !clear(f.backgroundColor), pad: f.paddingTop + ' ' + f.paddingLeft, align: f.textAlign, color: f.color,
      loop: pre.content !== 'none' && (pre.maskImage || pre.webkitMaskImage || 'none') !== 'none', loopColor: pre.backgroundColor, outline: s.outlineStyle === 'none' || parseFloat(s.outlineWidth) === 0, under: post.content !== 'none' && parseFloat(post.height) === 3, underImage: post.backgroundImage,
      rect: { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height } }; })()`;
  // ROUND 2, N1b: a Card's caret and circle (its ::before: the first layer's image and size, and its border)
  const CARET = (id) => `(() => { const b = document.querySelector('[data-box-id="${id}"]'); if (!b) return null; const p = getComputedStyle(b, '::before'); return { img: p.backgroundImage.slice(0, 400), size: (p.backgroundSize.split(',')[0] || '').trim(), ring: parseFloat(p.borderTopWidth) > 0 && !/rgba\\([^)]*, 0\\)$/.test(p.borderTopColor) && p.borderTopColor !== 'transparent' ? p.borderTopColor : null, radius: p.borderTopLeftRadius }; })()`;
  const caretAtRest = (k, orange) => !!k && k.img.includes(orange) && /^2px \d+px$/.test(k.size) && !k.ring && k.radius === '50%';
  const token = (name) => ev(`(() => { const p = document.createElement('i'); p.style.color = 'var(${name})'; document.body.appendChild(p); const c = getComputedStyle(p).color; p.remove(); return c; })()`);
  const heights = () => ev("(window.wrizoBoard() || []).filter((b) => b.kind !== 'connection').map((b) => b.id + ':' + b.h.toFixed(4)).sort().join()");
  const KNOB = (id) => `(() => { const k = document.querySelector('[data-box-id="${id}"] .board-graft-knob'); if (!k) return null; const r = k.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y); const pre = getComputedStyle(k, '::before'); return { x, y, w: r.width, h: r.height, reach: !!hit && k.contains(hit), mask: (pre.maskImage || pre.webkitMaskImage || 'none') !== 'none', color: getComputedStyle(k).color }; })()`;
  const THREADS = `(() => { const paths = [...document.querySelectorAll('path.nomad-thread')]; const off = paths.map((p) => { const L = p.getTotalLength(), a = p.getPointAtLength(0), b = p.getPointAtLength(L), c = Math.hypot(b.x - a.x, b.y - a.y); let m = 0; for (let i = 1; i < 20; i++) { const q = p.getPointAtLength(L * i / 20); m = Math.max(m, Math.abs((b.x - a.x) * (a.y - q.y) - (a.x - q.x) * (b.y - a.y)) / c); } return m; });
    return { ids: paths.map((p) => p.closest('[data-connection-id]')?.getAttribute('data-connection-id')).sort(), off, knots: document.querySelectorAll('circle.nomad-knot').length, width: paths.map((p) => getComputedStyle(p).strokeWidth), stroke: paths.map((p) => getComputedStyle(p).stroke),
      oldSeen: [...document.querySelectorAll('line.board-connection-line')].filter((l) => getComputedStyle(l).opacity !== '0').length, old: document.querySelectorAll('line.board-connection-line').length, selected: [...document.querySelectorAll('path.nomad-thread[data-selected="true"]')].map((p) => p.closest('[data-connection-id]')?.getAttribute('data-connection-id')) }; })()`;
  // the "linked to" lines under a card (FX5): which are shown, where they stand, and whether they wear a box
  const FOOT = (id) => `(() => { const b = document.querySelector('[data-box-id="${id}"]'), f = b && b.querySelector('.board-card-footer'); const shown = [...document.querySelectorAll('.board-card-footer')].filter((e) => getComputedStyle(e).display !== 'none').length; if (!f) return { shown }; const s = getComputedStyle(f), r = f.getBoundingClientRect(), c = b.getBoundingClientRect(); return { shown, below: r.top >= c.bottom + 8, fill: !(s.backgroundColor === 'transparent' || /, 0\\)$/.test(s.backgroundColor)), color: s.color, text: f.textContent }; })()`;
  const SEEDED = BOXES.filter((b) => b.kind !== 'connection').map((b) => b.id + ':' + b.h.toFixed(4)).sort().join();

  await part('V1', async () => {
    await open('nomad', 'dark');
    const a = await ev(LOOK('nb-a')), p = await ev(LOOK('nb-p')), i = await ev(LOOK('nb-i'));
    const loop = await token('--nomad-loop'), muted = await token('--nomad-muted');
    const t = await ev(THREADS), saved = await heights(), foot = await ev(FOOT('nb-a'));
    // PARKED, NOT DELETED (NOMAD, Dec 17; Nick's ruling 7, Cards option B: no loop, a short line starts each Card, corner brackets under the pointer). The old lines, verbatim, then the successor.
    //>  const bare = (c) => !!c && !c.border && !c.shadow && !c.fill && c.loop && c.loopColor === loop && c.pad === '6px 8px' && c.align === 'center' && c.color === muted;
    //>  ok('V1 night, at rest: text and Page Cards are loops with no box; the drawing keeps its frame; no thread or "linked to" line; saved sizes unchanged', bare(a) && bare(p) && i.border && !i.loop && t.ids.length === 0 && foot.shown === 0 && saved === SEEDED, J({ foot, a, p: { ...p, rect: undefined }, ink: { border: i.border, loop: i.loop }, threads: t.ids.length, saved: saved === SEEDED ? 'same' : saved }));
    const bareB = (c) => !!c && !c.border && !c.shadow && !c.fill && !c.loop && c.loopColor === loop && c.pad === '6px 8px' && /^(left|start)$/.test(c.align) && c.color === muted;
    // PARKED, NOT DELETED (round 2, N1b: round 1's corner brackets are gone; a small orange caret starts each Card and a circle comes in round it):
//>    ok('V1 [option B successor] night, at rest: text and Page Cards have no loop and no box, their words from the left, a line in the loop ink; the drawing keeps its frame; no thread or "linked to" line; saved sizes unchanged', bareB(a) && bareB(p) && i.border && !i.loop && t.ids.length === 0 && foot.shown === 0 && saved === SEEDED, J({ foot, a, p: { ...p, rect: undefined }, ink: { border: i.border, loop: i.loop }, threads: t.ids.length, saved: saved === SEEDED ? 'same' : saved }));
    const orange1 = await token('--nomad-act'), k1 = await ev(CARET('nb-a')), kp = await ev(CARET('nb-p'));
    const bareC = (c) => !!c && !c.border && !c.shadow && !c.fill && !c.loop && c.pad === '6px 8px' && /^(left|start)$/.test(c.align) && c.color === muted;
    ok('V1c [N1b successor] night, at rest: text and Page Cards have no loop and no box, their words from the left, an orange caret and no circle; the drawing keeps its frame; no thread or "linked to" line; saved sizes unchanged', bareC(a) && bareC(p) && caretAtRest(k1, orange1) && caretAtRest(kp, orange1) && i.border && !i.loop && t.ids.length === 0 && foot.shown === 0 && saved === SEEDED, J({ foot, a, caret: k1, pCaret: kp, ink: { border: i.border, loop: i.loop }, threads: t.ids.length, saved: saved === SEEDED ? 'same' : saved }));
    // V1d (Fable, Dec 24; PRESETS-B found it): the Card under a drawing keeps the cream stock at night, so her line has to be dark on it (it was the sky's light ink: 1.1:1)
    const line = await ev(`(() => { const c = document.querySelector('[data-box-id="nb-i"] .board-ink-canvas'); if (!c) return null; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let best = null; for (let k = 0; k < d.length; k += 4) if (d[k + 3] > 200) { const l = 0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]; if (best === null || l < best) best = l; } return { darkest: best === null ? null : Math.round(best), ground: getComputedStyle(c).backgroundColor }; })()`);
    ok('V1d night: her line on a drawing Card is dark on its cream', !!line && line.darkest !== null && line.darkest < 80, J(line));
  });

  await part('V2', async () => {
    await open('nomad', 'dark');
    const a = await ev(LOOK('nb-a'));
    await click(a.rect.l + a.rect.w * 0.3, a.rect.t + a.rect.h * 0.5); await sleep(700);
    const s = await ev(LOOK('nb-a')), k = await ev(KNOB('nb-a')), orange = await token('--choice'), ink = await token('--nomad-ink'), foot = await ev(FOOT('nb-a')), muted = await token('--nomad-muted');
    const place = !!k && k.x > s.rect.r && k.y < s.rect.t + s.rect.h / 2;
    // PARKED, NOT DELETED (NOMAD, Dec 18; Fable, Dec 17, 10:32 pm, item 3a, the Wrizors' picture 04: a selected Card's brackets hold in orange with a tick, no underline). The old line, verbatim, then the successor.
//>      ok('V2 a press selects: no outline, the orange underline, the Connect knob outside the upper right, reachable and not yet orange; its "linked to" lines alone, plain, below the loop', foot.shown === 1 && foot.below && !foot.fill && foot.color === muted && s.outline && s.under && /linear-gradient/.test(s.underImage) && s.underImage.includes(orange) && s.color === ink && place && k.reach && k.mask && k.color !== orange && k.w >= 18, J({ foot, outline: s.outline, under: s.under, color: s.color, knob: k, rect: s.rect }));
    const pick = await ev("(() => { const b = document.querySelector('[data-box-id=\"nb-a\"]'); const a = getComputedStyle(b, '::after'), p = getComputedStyle(b, '::before'); return { tick: a.content, tickColor: a.color, img: p.backgroundImage.slice(0, 2000) }; })()");
    // PARKED, NOT DELETED (round 2, N1b: selected, the circle round the caret stays lit; no tick):
//>    ok('V2b a press selects: no outline, orange brackets and a tick [picture 04 successor], the Connect knob outside the upper right, reachable and not yet orange; its "linked to" lines alone, plain, below the Card', foot.shown === 1 && foot.below && !foot.fill && foot.color === muted && s.outline && /\u2713/.test(pick.tick) && pick.tickColor === orange && pick.img.includes(orange) && s.color === ink && place && k.reach && k.mask && k.color !== orange && k.w >= 18, J({ foot, outline: s.outline, pick: { tick: pick.tick, tickColor: pick.tickColor }, color: s.color, knob: k, rect: s.rect }));
    const k2 = await ev(CARET('nb-a')), act2 = await token('--nomad-act');
    ok('V2c a press selects: no outline, the circle round its caret lit in orange and no tick [N1b successor], the Connect knob outside the upper right, reachable and not yet orange; its "linked to" lines alone, plain, below the Card', foot.shown === 1 && foot.below && !foot.fill && foot.color === muted && s.outline && !/\u2713/.test(pick.tick) && !!k2 && k2.ring === act2 && k2.radius === '50%' && s.color === ink && place && k.reach && k.mask && k.color !== orange && k.w >= 18, J({ foot, outline: s.outline, pick: { tick: pick.tick }, caret: k2, color: s.color, knob: k, rect: s.rect }));
  });

  await part('V3', async () => {
    await open('nomad', 'dark');
    const a = await ev(LOOK('nb-a'));
    await click(a.rect.l + a.rect.w * 0.3, a.rect.t + a.rect.h * 0.5); await sleep(700);
    const k = await ev(KNOB('nb-a'));
    if (!k || !k.reach) throw new Error('the knob cannot be reached');
    await app.mouseMove(k.x, k.y); await mouse('mousePressed', k.x, k.y);
    for (let i = 1; i <= 6; i += 1) { await mouse('mouseMoved', k.x + i * 12, k.y + i * 16); await sleep(30); }
    await sleep(400);
    const t = await ev(THREADS), knob = await ev(KNOB('nb-a')), orange = await token('--choice');
    const circles = await ev("[...document.querySelectorAll('.board-box[data-target=\"false\"] > .board-tcircle')].filter((e) => getComputedStyle(e).display !== 'none').length");
    await mouse('mouseReleased', k.x + 72, k.y + 96);
    ok('V3 the knob held: threads to the two joined cards only, wavering, 1.2 px, a knot each, today\'s lines unseen, no corner dot beside a knot, the knob orange', circles === 0 && J(t.ids) === J(['nb-ab', 'nb-ac']) && t.off.every((o) => o >= 3) && t.knots === 2 && t.width.every((w) => w === '1.2px') && t.old === 2 && t.oldSeen === 0 && knob.color === orange, J({ ...t, knob: knob.color, orange, circles }));
  });

  await part('V4', async () => {
    await open('nomad', 'dark');
    const a = await ev(LOOK('nb-a'));
    await click(a.rect.l + a.rect.w * 0.3, a.rect.t + a.rect.h * 0.5); await sleep(700);
    const h = await ev(`(() => { const e = document.querySelector('[data-box-id="nb-a"] .board-handle'); if (!e) return null; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y); return { x, y, reach: hit === e }; })()`);
    if (!h || !h.reach) throw new Error('the corner handle cannot be reached');
    await dbl(h.x, h.y); await app.mouseMove(h.x + 30, h.y + 30); await sleep(300);
    const mid = await ev(`(() => { const p = document.querySelector('[data-connection-id="nb-ac"] path.nomad-thread'); if (!p) return null; const q = p.getPointAtLength(p.getTotalLength() / 2), s = p.ownerSVGElement.getBoundingClientRect(); const x = s.left + q.x, y = s.top + q.y, hit = document.elementFromPoint(x, y); return { x, y, reach: !!hit && !!hit.closest('[data-connection-id="nb-ac"]') }; })()`);
    if (!mid || !mid.reach) throw new Error('the thread cannot be reached: ' + J(mid));
    await click(mid.x, mid.y); await sleep(400);
    const t = await ev(THREADS);
    ok('V4 a real press on a thread selects that connection', J(t.selected) === J(['nb-ac']), J({ selected: t.selected, mid }));
  });

  await part('V5', async () => {
    await open('nomad', 'light');
    const a = await ev(LOOK('nb-a')), loop = await token('--nomad-loop'), muted = await token('--nomad-muted'), ground = await token('--nomad-ground');
    const view = await ev("(() => { const b = document.querySelector('.show-as-btn[aria-pressed=\"false\"]'); return { page: document.documentElement.getAttribute('data-page'), color: b && getComputedStyle(b).color }; })()");
    if (view.page !== 'light') throw new Error(`the page tone is ${view.page}, not light`);
    // PARKED, NOT DELETED (NOMAD, Dec 17; Nick's ruling 7, Cards option B: no loop, a short line starts each Card, corner brackets under the pointer). The old lines, verbatim, then the successor.
    //>  ok('V5 day: the same loop in the day room\'s ink, no box; the view icons in Nomad\'s ink', view.color === muted && !a.border && !a.shadow && !a.fill && a.loop && a.loopColor === loop && a.color === muted && loop !== ground, J({ ...a, rect: undefined, loopWant: loop, view, muted }));
    // PARKED, NOT DELETED (round 2, N1b: round 1's corner brackets are gone; a small orange caret starts each Card and a circle comes in round it):
//>    ok('V5 [option B successor] day: no loop and no box, the starting line in the day room\'s ink, words from the left; the view icons in Nomad\'s ink', view.color === muted && !a.border && !a.shadow && !a.fill && !a.loop && a.loopColor === loop && /^(left|start)$/.test(a.align) && a.color === muted && loop !== ground, J({ ...a, rect: undefined, loopWant: loop, view, muted }));
    const orange5 = await token('--nomad-act'), k5 = await ev(CARET('nb-a'));
    ok('V5c [N1b successor] day: no loop and no box, the orange caret and no circle, words from the left; the view icons in Nomad\'s ink', view.color === muted && !a.border && !a.shadow && !a.fill && !a.loop && caretAtRest(k5, orange5) && /^(left|start)$/.test(a.align) && a.color === muted && loop !== ground, J({ ...a, rect: undefined, caret: k5, view, muted }));
  });

  await part('V6', async () => {
    await open('plateau', 'dark');
    const a = await ev(LOOK('nb-a'));
    await click(a.rect.l + a.rect.w * 0.3, a.rect.t + a.rect.h * 0.5); await sleep(700);
    const h = await ev(`(() => { const r = document.querySelector('[data-box-id="nb-a"] .board-handle').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    await dbl(h.x, h.y); await app.mouseMove(h.x + 30, h.y + 30); await sleep(300);
    const t = await ev(THREADS), s = await ev(LOOK('nb-a'));
    ok('V6 Arbor is as it was: a framed card with no loop and no underline; today\'s two lines, no Nomad thread', a.border && !a.loop && !s.under && !s.outline && t.old === 2 && t.oldSeen === 2 && t.ids.length === 0 && t.knots === 0, J({ border: a.border, loop: a.loop, under: s.under, outline: s.outline, old: t.old, oldSeen: t.oldSeen, nomad: t.ids.length }));
  });
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : ' :: ' + c.detail}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(failed || checks.length !== 7 ? `NOMAD-S5C-LIVE VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-S5C-LIVE VERIFY: PASS (${checks.length} checks)`);
process.exit(failed || checks.length !== 7 ? 1 : 0);
