// FLUX'S NEW CHROME (claude/nov30-review-plan.md section 5; Nick, Nov 30; Fable's 2:15 pm entry, INK). Flux only, built straight from the plan.
//
// LADDER   F1  the "WORDS" ladder down the page's left edge is gone (no gutter row anywhere); the page's header still counts her words
// MARK     F2  the writing mode she is in: its box's LEFT side is orange; no underline in another colour and no short brass block
//          F3  the open Front tab, F4 the open Back tab: the same; the other three sides stay the box's own edge
//          F5  the Track she is on: one orange line on its left, no box ring, no brass block
//          F6  the open rail door: its left side is orange
//          MUT-F2  the same reading with the old underline and brass block put back turns F2's test red
// FOOT     F7  the ... menu is the last box at the very bottom of the rail, and it opens inside the window
// BEAMS    F8  the rail: boxes on one beam down its middle; the beam comes from under the logo and stops short of it
//          F9  the top row: the Project, Doc and Track names and each writing mode are boxes joined by one beam
//          F10 the Front menu, F11 the Back menu: three tab boxes floating on a beam that draws the menu's whole outline, level with the tab she opens it by
// MOTION   F12 a press of the tab draws the outline (an animation on the menu's own layer)
//          F13 reduced motion, F14 Distraction Free: nothing animates, and the outline and the beams are still drawn
// PAGE     F15 an open menu takes at most the page's own side, the page is back exactly once it shuts, and the top bar is not taller
// FIT      F16 on a short screen (1536 x 706, Nick's) and at 1366 x 768, every rail box and the ... box stand whole, one under another, none over another
//          F17 at 1366 the top row's boxes stand side by side inside the window, none over another
//
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/flux-chrome.mjs
process.env.WS_PLACE = '1';
process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const ORANGE = 'rgb(255, 152, 0)';

// one element's mark: its four border sides, its ::before (the old short brass block) and its box shadow
const MARK = (sel) => `(() => { const e = document.querySelector(${q(sel)}); if (!e) return null; const s = getComputedStyle(e), b = getComputedStyle(e, '::before');
  return { l: [s.borderLeftWidth, s.borderLeftColor], t: [s.borderTopWidth, s.borderTopColor], r: [s.borderRightWidth, s.borderRightColor], b: [s.borderBottomWidth, s.borderBottomColor],
    before: (b.content !== 'none' && b.content !== 'normal' && b.display !== 'none') ? [b.width, b.height, b.backgroundColor] : null, shadow: s.boxShadow }; })()`;
// a boxed tab marked on its left side only
const leftOnly = (m) => !!m && m.l[1] === ORANGE && parseFloat(m.l[0]) >= 2 && m.b[1] !== ORANGE && m.t[1] !== ORANGE && m.r[1] !== ORANGE
  && m.b[1] === m.t[1] && m.r[1] === m.t[1] && !m.before;
const PAGE = "(() => ['.mode-pagecol', '.mode-page', '.chrome-top'].map((s) => { const p = document.querySelector(s); if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 10) / 10).join(','); }).join('|'))()";
const GRADIENT = /linear-gradient/;
const opaque = (c) => !!c && c !== 'transparent' && !/rgba\([^)]*,\s*0(\.0+)?\)$/.test(c);

const RAIL = `(() => { const rail = document.querySelector('[data-reorg-rail]'); const logo = document.querySelector('.brand-mark'); if (!rail || !logo) return null;
  const s = getComputedStyle(rail), trunk = getComputedStyle(rail, '::after'), lr = logo.getBoundingClientRect(), rr = rail.getBoundingClientRect();
  const boxes = [...rail.querySelectorAll('.wz-strip-item')].map((b) => { const r = b.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, bg: getComputedStyle(b).backgroundColor }; });
  return { image: s.backgroundImage, trunk: { content: trunk.content, pos: trunk.position, top: parseFloat(trunk.top), height: parseFloat(trunk.height), width: parseFloat(trunk.width), left: parseFloat(trunk.left) },
    logoBottom: lr.bottom, logoLeft: lr.left, logoRight: lr.right, railTop: rr.top, mid: rr.left + rr.width / 2, boxes }; })()`;
const TOP = `(() => { const t = document.querySelector('.reorg-top'); if (!t) return null; const box = (e) => { if (!e) return null; const s = getComputedStyle(e), r = e.getBoundingClientRect(); return { edge: [s.borderTopWidth, s.borderBottomWidth, s.borderLeftWidth, s.borderRightWidth], bg: s.backgroundColor, left: r.left, right: r.right }; };
  return { image: getComputedStyle(t).backgroundImage, names: [...t.querySelectorAll('.reorg-top-name[data-top-name="project"], .reorg-top-name[data-top-name="doc"], .reorg-top-part')].map(box),
    modes: [...t.querySelectorAll('.desk-mode-tab')].map(box) }; })()`;
const MENU = (panelSel, gripSel) => `(() => { const p = document.querySelector(${q(panelSel)}), g = document.querySelector(${q(gripSel)}); if (!p || !g) return null; const slide = p.querySelector('.wz-drawer-slide'); if (!slide) return null;
  const s = getComputedStyle(slide), gr = g.getBoundingClientRect(), pr = p.getBoundingClientRect(), sr = slide.getBoundingClientRect();
  const tabs = [...slide.querySelectorAll('.wz-drawer-tab')].map((t) => { const r = t.getBoundingClientRect(); return { left: r.left, right: r.right, mid: r.top + r.height / 2, bg: getComputedStyle(t).backgroundColor }; });
  const anims = slide.getAnimations().filter((a) => /flux-beam/.test(a.animationName || '')).map((a) => ({ name: a.animationName, ms: a.effect.getComputedTiming().duration, state: a.playState }));
  return { open: p.getAttribute('data-open'), image: s.backgroundImage, layers: (s.backgroundImage.match(/linear-gradient/g) || []).length, beamY: parseFloat(s.getPropertyValue('--beam-y')), slideTop: sr.top,
    gripMid: gr.top + gr.height / 2, panelShadow: getComputedStyle(p).boxShadow, tabs, anims, panelTop: pr.top }; })()`;
const floating = (m) => !!m && m.tabs.length === 3 && m.tabs.every((t) => opaque(t.bg)) && m.tabs[1].left - m.tabs[0].right >= 8 && m.tabs[2].left - m.tabs[1].right >= 8;
const outlined = (m) => !!m && m.open === 'true' && m.layers === 4 && m.panelShadow === 'none' && floating(m)
  && Math.abs((m.slideTop + m.beamY) - m.tabs[0].mid) <= 2 && Math.abs(m.gripMid - m.tabs[0].mid) <= 3;

// every rail box and the ... box, top to bottom: whole inside the window, and each below the one before (pins aside: they stand two to a row)
const FIT = `(() => { const strip = document.querySelector('.desk-frame-strip'), dots = document.querySelector('.gh-corner-glyph'); if (!strip || !dots) return null; const s = strip.getBoundingClientRect();
  const boxes = [...strip.querySelectorAll('.wz-strip-item'), dots].map((b) => { const r = b.getBoundingClientRect(); return { name: (b.textContent || '').trim().slice(0, 18), top: r.top, bottom: r.bottom, h: r.height }; }).sort((a, b) => a.top - b.top);
  const bad = boxes.filter((b, i) => b.h < 20 || b.top < s.top - 0.5 || b.bottom > innerHeight + 0.5 || (i > 0 && b.top < boxes[i - 1].bottom - 0.5));
  return { n: boxes.length, h: innerHeight, bad, boxes: boxes.map((b) => [b.name, Math.round(b.top), Math.round(b.bottom)]) }; })()`;
const ROW = `(() => { const t = document.querySelector('.reorg-top'); if (!t) return null; const boxes = [...t.querySelectorAll('.reorg-top-name[data-top-name="project"], .reorg-top-name[data-top-name="doc"], .reorg-top-part, .desk-mode-tab, .board-door, .page-plan-door:not([data-top-strut]), .reorg-top-search, .show-as-btn')]
  .map((b) => { const r = b.getBoundingClientRect(); return { name: (b.textContent || '').trim().slice(0, 18), left: r.left, right: r.right, top: r.top, bottom: r.bottom }; }).filter((b) => b.right > b.left).sort((a, b) => a.left - b.left);
  const bar = t.closest('.chrome-top').getBoundingClientRect();
  const bad = boxes.filter((b, i) => b.right > innerWidth + 0.5 || b.top < bar.top - 0.5 || b.bottom > bar.bottom + 0.5 || (i > 0 && b.left < boxes[i - 1].right - 0.5));
  return { n: boxes.length, bar: bar.height, bad, boxes: boxes.map((b) => [b.name, Math.round(b.left), Math.round(b.right)]) }; })()`;
async function seed(app) {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
  await app.evalJs(`(() => { const W = window; const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    const d = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, d.id);
    page('fc-1', 'Chapter One\\nThe rain had not stopped.\\nShe counted the sandbags twice.', { origin: 'project', projectId: mill.id, orderIndex: 0 });
    page('fc-2', 'Chapter Two\\nThe river rose.', { origin: 'project', projectId: mill.id, orderIndex: 1 });
    W.wrizoFlushNow(); return true; })()`);
  await sleep(400);
}
async function open(app) {
  await app.waitFor("typeof window.wrizoTheme === 'object'", { label: 'the theme seam', timeout: 15000 }).catch(() => {});
  await app.evalJs("window.wrizoTheme.set('flux'); null");
  await app.evalJs("history.replaceState(null, '', '/?arbor2=0&reorg=1&flux3=1#/page/fc-1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('[data-reorg-rail]')", { label: 'the Flux page', timeout: 20000 }).catch(() => {});
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await sleep(1500);
  await app.mouseMove(700, 420); await sleep(400);
}
const click = async (app, sel, wait = 900) => { await app.evalJs(`document.querySelector(${q(sel)})?.click(); null`); await sleep(wait); };


const M = "(() => { const rail = document.querySelector('[data-reorg-rail]'); const rr = rail.getBoundingClientRect(); const R = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; }; const cs = getComputedStyle(rail); const pins = rail.querySelector('.wz-reorg-pins'); return { vh: innerHeight, rail: [Math.round(rr.top), Math.round(rr.height)], scroll: [rail.scrollHeight, rail.clientHeight], disp: cs.display + ' ' + cs.flexDirection + ' ' + cs.overflowY + ' pad ' + cs.paddingTop + '/' + cs.paddingBottom, pinsCs: pins ? getComputedStyle(pins).flexShrink + ' ' + getComputedStyle(pins).minHeight + ' ' + getComputedStyle(pins).overflowY : null, pinsScroll: pins ? [pins.scrollHeight, pins.clientHeight] : null, parent: (() => { const p = rail.parentElement; const pr = p.getBoundingClientRect(); const ps = getComputedStyle(p); return [p.className, Math.round(pr.top), Math.round(pr.height), ps.display, ps.overflowY, ps.height]; })(), parts: [...rail.children].map((c) => [c.className.replace('wz-strip-section ', ''), ...R(c), getComputedStyle(c).flexShrink]) }; })()";
await withHarness(async (app) => {
  await seed(app);
  await open(app);
  for (const [w, h] of [[1366, 768], [1366, 700], [1536, 706]]) {
    await app.emulateDpr(1, w, h); await sleep(900);
    console.log('MEASURE ' + w + 'x' + h + ' with pins ' + JSON.stringify(await app.evalJs(M)));
    console.log('MEASURE ' + w + 'x' + h + ' fit ' + JSON.stringify(await app.evalJs(FIT)));
    await app.evalJs("const p = document.querySelector('[data-reorg-rail] .wz-reorg-pins'); if (p) p.dataset.hid = p.style.display; if (p) p.style.display = 'none'; null"); await sleep(300);
    console.log('MEASURE ' + w + 'x' + h + ' no pins ' + JSON.stringify(await app.evalJs(M)));
    console.log('MEASURE ' + w + 'x' + h + ' no pins fit ' + JSON.stringify(await app.evalJs(FIT)));
    await app.evalJs("const p = document.querySelector('[data-reorg-rail] .wz-reorg-pins'); if (p) p.style.display = ''; null"); await sleep(200);
  }
});
console.log('PROBE ONLY: exiting 1 on purpose so the readings print');
process.exit(1);
