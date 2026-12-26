// FLUX'S NEW CHROME (claude/nov30-review-plan.md section 5; Nick, Nov 30; Fable's 2:15 pm entry, INK). Flux only, built straight from the plan.
//
// LADDER   F1  the "WORDS" ladder down the page's left edge is gone (no gutter row anywhere); the page's header still counts her words
// MARK     F2  the writing mode she is in: its box's LEFT side is orange; no underline in another colour and no short brass block
//          F3  the open Front tab, F4 the open Back tab: the same; the other three sides stay the box's own edge
//          F5  the Track she is on: one orange line on its left, no box ring, no brass block
//          F6  the open rail door: its left side is orange
//          MUT-F2  the same reading with the old underline and brass block put back turns F2's test red
// BREAK    F18 the rail's break before Journal (POLISH's .wz-rail-break) is a short crossbar on the beam, in the beam's own light, clear of the boxes above and below it, at 1366 x 768 and at 1536 x 706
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
// M1 (Nick, Dec 21): the outline is three lines now (top, far side, foot); the fourth, up the side that faces the page, is gone. The original line, parked verbatim:
// const outlined = (m) => !!m && m.open === 'true' && m.layers === 4 && m.panelShadow === 'none' && floating(m)
const outlined = (m) => !!m && m.open === 'true' && m.layers === 3 && m.panelShadow === 'none' && floating(m)
  && Math.abs((m.slideTop + m.beamY) - m.tabs[0].mid) <= 2 && Math.abs(m.gripMid - m.tabs[0].mid) <= 3;

// every rail box and the ... box, top to bottom: whole inside the window, and each below the one before (pins aside: they stand two to a row)
// PARKED Dec 15 (Nick, 1:40 pm: the three dots are a square of the rail's foot now, so they are one of the rail's own boxes). FIT's list was, verbatim:
//> const boxes = [...strip.querySelectorAll('.wz-strip-item'), dots].map((b) => { const r = b.getBoundingClientRect(); return { name: (b.textContent || '').trim().slice(0, 18), top: r.top, bottom: r.bottom, h: r.height }; }).sort((a, b) => a.top - b.top);
const FIT = `(() => { const strip = document.querySelector('.desk-frame-strip'), dots = document.querySelector('.gh-corner-glyph'); if (!strip || !dots) return null; const s = strip.getBoundingClientRect();
  const boxes = [...strip.querySelectorAll('.wz-strip-item:not(.wz-rail-more)'), dots].map((b) => { const r = b.getBoundingClientRect(); return { name: (b.textContent || '').trim().slice(0, 18), top: r.top, bottom: r.bottom, h: r.height }; }).sort((a, b) => a.top - b.top);
  const bad = boxes.filter((b, i) => b.h < 20 || b.top < s.top - 0.5 || b.bottom > innerHeight + 0.5 || (i > 0 && b.top < boxes[i - 1].bottom - 0.5));
  return { n: boxes.length, h: innerHeight, bad, boxes: boxes.map((b) => [b.name, Math.round(b.top), Math.round(b.bottom)]) }; })()`;
const ROW = `(() => { const t = document.querySelector('.reorg-top'); if (!t) return null; const boxes = [...t.querySelectorAll('.reorg-top-name[data-top-name="project"], .reorg-top-name[data-top-name="doc"], .reorg-top-part, .desk-mode-tab, .board-door, .page-plan-door:not([data-top-strut]), .reorg-top-search, .show-as-btn')]
  .map((b) => { const r = b.getBoundingClientRect(); return { name: (b.textContent || '').trim().slice(0, 18), left: r.left, right: r.right, top: r.top, bottom: r.bottom }; }).filter((b) => b.right > b.left).sort((a, b) => a.left - b.left);
  const bar = t.closest('.chrome-top').getBoundingClientRect();
  const bad = boxes.filter((b, i) => b.right > innerWidth + 0.5 || b.top < bar.top - 0.5 || b.bottom > bar.bottom + 0.5 || (i > 0 && b.left < boxes[i - 1].right - 0.5));
  return { n: boxes.length, bar: bar.height, bad, boxes: boxes.map((b) => [b.name, Math.round(b.left), Math.round(b.right)]) }; })()`;
// the break: where it stands on the rail, its size and light, and its room between the box above and the box below
const BREAK = `(() => { const rail = document.querySelector('[data-reorg-rail]'); const br = rail && rail.querySelector('.wz-rail-break'); if (!br) return null;
  const probe = document.createElement('i'); probe.style.background = 'var(--f3-beam)'; rail.appendChild(probe); const beam = getComputedStyle(probe).backgroundColor; probe.remove();
  const r = br.getBoundingClientRect(), rr = rail.getBoundingClientRect(); const boxes = [...rail.querySelectorAll('.wz-strip-item')].map((b) => b.getBoundingClientRect()).filter((b) => b.height > 0);
  const above = Math.max(...boxes.filter((b) => b.bottom <= r.top + 0.5).map((b) => b.bottom)), below = Math.min(...boxes.filter((b) => b.top >= r.bottom - 0.5).map((b) => b.top));
  return { w: r.width, h: r.height, off: r.left + r.width / 2 - (rr.left + rr.width / 2), bg: getComputedStyle(br).backgroundColor, beam, gapAbove: r.top - above, gapBelow: below - r.bottom, seen: getComputedStyle(br).visibility === 'visible' }; })()`;
const crossbar = (b) => !!b && b.seen && b.h >= 1 && b.h <= 2 && b.w >= 14 && b.w <= 26 && Math.abs(b.off) <= 1 && b.bg === b.beam && b.gapAbove >= 1.5 && b.gapBelow >= 1.5;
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

await withHarness(async (app) => {
  await seed(app);
  await open(app);

  // ---- the page at rest ----
  // SUPERSEDED (Nick, Dec 2: wrizors-dec2 notes A5-A7: the page's top line is gone; the footer under the page counts her words). The original, verbatim:
  // const ladder = await app.evalJs("({ rows: document.querySelectorAll('.flux3-gutter-row, [data-flux3-gutter]').length, head: (document.querySelector('.flux3-dochead-n') || {}).textContent || '' })");
  // ok('F1 the WORDS ladder beside the page is gone, and the page header still counts her words', !!ladder && ladder.rows === 0 && /\bword/i.test(ladder.head), ladder);
  const ladder = await app.evalJs("({ rows: document.querySelectorAll('.flux3-gutter-row, [data-flux3-gutter]').length, head: !!document.querySelector('[data-flux3-dochead]'), foot: (document.querySelector('[data-flux3-foot]') || {}).textContent || '' })");
  ok('F1b [successor] the WORDS ladder beside the page is gone, no header stands on the page, and the footer counts her words', !!ladder && ladder.rows === 0 && !ladder.head && /\b\d+\s+words?\b/i.test(ladder.foot), ladder);

  const mode = await app.evalJs(MARK('.reorg-top .desk-mode-tab.active'));
  ok('F2 the writing mode she is in has an orange left side: no other underline, no brass block', leftOnly(mode), mode);
  const old = await app.evalJs(`(() => { const st = document.createElement('style'); st.id = 'mut-f2';
    st.textContent = ":root:root:root .reorg-top .desk-mode-tab.active.active{ border-bottom-color:rgb(0,194,255); } :root:root:root .reorg-top .desk-mode-tab.active.active::before{ content:''; position:absolute; left:-1px; width:3px; height:24px; display:block; background:rgb(255,152,0); }";
    document.head.appendChild(st); const m = ${MARK('.reorg-top .desk-mode-tab.active')}; st.remove(); return m; })()`);
  ok('MUT-F2 the same reading with the old underline and brass block put back turns F2\'s test red', !!old && !leftOnly(old), old);

  const rail = await app.evalJs(RAIL);
  const trunkOk = (r) => !!r && r.trunk.content !== 'none' && r.trunk.pos === 'fixed' && r.trunk.width <= 2 && r.trunk.top >= r.logoBottom + 4 && r.trunk.top <= r.logoBottom + 14
    && Math.abs(r.trunk.top + r.trunk.height - r.railTop) <= 1 && Math.abs(r.trunk.left + r.trunk.width / 2 - r.mid) <= 1.5;
  ok('F8 the rail is boxes on a beam down its middle, coming from under the logo and stopping short of it', !!rail && GRADIENT.test(rail.image) && rail.boxes.length >= 6 && rail.boxes.every((b) => opaque(b.bg))
    && rail.boxes.slice(1).every((b, i) => b.top - rail.boxes[i].bottom >= 6) && trunkOk(rail), rail);

  const top = await app.evalJs(TOP);
  const boxed = (b) => !!b && b.edge.every((w) => w !== '0px') && opaque(b.bg);
  ok('F9 the top row: Project, Doc, Track and each writing mode are boxes joined by one beam', !!top && GRADIENT.test(top.image) && top.names.length === 3 && top.names.every(boxed)
    && top.modes.length >= 4 && top.modes.every(boxed) && top.modes.slice(1).every((m, i) => m.left - top.modes[i].right >= 8), top);

  // ---- the ... menu at the rail's foot ----
  // PARKED Dec 15 (Nick, 1:40 pm: the three dots are a square of the rail's foot now, so they are one of the rail's own boxes). Was, verbatim:
  //> const foot = await app.evalJs("(() => { const g = document.querySelector('.gh-corner-glyph'), rail = document.querySelector('.desk-frame-strip'); if (!g || !rail) return null; const r = g.getBoundingClientRect(), rr = rail.getBoundingClientRect(); const last = [...rail.querySelectorAll('.wz-strip-item')].pop().getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, railLeft: rr.left, railRight: rr.right, lastBottom: last.bottom, h: innerHeight }; })()");
  const foot = await app.evalJs("(() => { const g = document.querySelector('.gh-corner-glyph'), rail = document.querySelector('.desk-frame-strip'); if (!g || !rail) return null; const r = g.getBoundingClientRect(), rr = rail.getBoundingClientRect(); const last = [...rail.querySelectorAll('button[data-category]')].pop().getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, railLeft: rr.left, railRight: rr.right, lastBottom: last.bottom, h: innerHeight }; })()");
  await click(app, '.gh-corner-glyph', 500);
  const pop = await app.evalJs("(() => { const m = document.querySelector('.gh-corner-menu'); if (!m) return null; const r = m.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, w: innerWidth, h: innerHeight, items: m.querySelectorAll('button').length }; })()");
  await click(app, '.gh-corner-glyph', 300);
  ok('F7 the ... menu is the last box at the very bottom of the rail, and it opens inside the window', !!foot && foot.left >= foot.railLeft && foot.right <= foot.railRight && foot.top >= foot.lastBottom - 0.5 && foot.h - foot.bottom <= 24
    && !!pop && pop.left >= 0 && pop.top >= 0 && pop.right <= pop.w && pop.bottom <= pop.h && pop.items >= 1, { foot, pop });

  // ---- an open rail door ----
  await click(app, '[data-reorg-rail] [data-category="reorg-projects"]');
  const door = await app.evalJs(MARK('[data-reorg-rail] [data-category="reorg-projects"]'));
  ok('F6 the open rail door\'s left side is orange', !!door && door.l[1] === ORANGE && door.t[1] !== ORANGE, door);
  await click(app, '[data-reorg-rail] [data-category="reorg-projects"]', 700);

  // ---- the Front menu ----
  const page0 = await app.evalJs(PAGE);
  await app.evalJs("document.querySelector('.wz-sliver-grip').click(); null");
  await app.waitFor("document.querySelector('.wz-sliver-panel')?.getAttribute('data-open') === 'true'", { label: 'Front menu open', timeout: 5000 }).catch(() => {});
  await sleep(90);
  const drawing = await app.evalJs(MENU('.wz-sliver-panel', '.wz-sliver-grip'));
  ok('F12 a press of the tab draws the outline: an animation runs on the menu\'s own layer', !!drawing && drawing.anims.length === 1 && drawing.anims[0].ms >= 300 && drawing.anims[0].ms <= 900, drawing && drawing.anims);
  await sleep(1000);
  await click(app, '#wz-sliver-tab-parts', 700);
  const front = await app.evalJs(MENU('.wz-sliver-panel', '.wz-sliver-grip'));
  // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: the menus have no outline and no folder tabs; a side's icons stand at the Page's edge, page-edge-dec25 E1 to E4). The line as it stood:
  //> ok('F10 the Front menu: three tab boxes floating on a beam that draws its whole outline, level with its tab', outlined(front), front);
  const fmark = await app.evalJs(MARK('.wz-sliver-panel .wz-drawer-tab[data-on="true"]'));
  // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: the menus have no outline and no folder tabs; a side's icons stand at the Page's edge, page-edge-dec25 E1 to E4). The line as it stood:
  //> ok('F3 the open Front tab has an orange left side and nothing else orange or cyan around it', leftOnly(fmark), fmark);
  const track = await app.evalJs(MARK('.reorg-parts-row.is-here'));
  ok('F5 the Track she is on: one orange line on its left, no box ring, no brass block', !!track && !track.before && /rgb\(255, 152, 0\) [23]px 0px 0px 0px inset/.test(track.shadow), track);
  const page1 = await app.evalJs(PAGE);
  await click(app, '.wz-sliver-grip');

  // ---- the Back menu ----
  await click(app, '.wz-tutor-grip', 1100);
  const back = await app.evalJs(MENU('.wz-tutor-panel', '.wz-tutor-grip'));
  // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: the menus have no outline and no folder tabs; a side's icons stand at the Page's edge, page-edge-dec25 E1 to E4). The line as it stood:
  //> ok('F11 the Back menu: three tab boxes floating on a beam that draws its whole outline, level with its tab', outlined(back), back);
  const bmark = await app.evalJs(MARK('.wz-tutor-panel .wz-drawer-tab[data-on="true"]'));
  // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: the menus have no outline and no folder tabs; a side's icons stand at the Page's edge, page-edge-dec25 E1 to E4). The line as it stood:
  //> ok('F4 the open Back tab has an orange left side and nothing else orange or cyan around it', leftOnly(bmark), bmark);
  await click(app, '.wz-tutor-grip', 1100);
  const page2 = await app.evalJs(PAGE);
  const bar = page0.split('|')[2];
  // a menu may narrow the page from its OWN side at 1600 and under (page primacy; Nick, Nov 26), and the Front menu is now as wide as the Back (the review plan section 3): so with the Front
  // menu open the page keeps its top, height and right edge and gives way from the left at most; once the menus are shut it stands exactly where it stood
  const gaveLeft = (a, b) => { const x = a.split('|')[1].split(',').map(Number), y = b.split('|')[1].split(',').map(Number); return Math.abs(x[1] - y[1]) <= 0.5 && Math.abs(x[3] - y[3]) <= 0.5 && Math.abs((x[0] + x[2]) - (y[0] + y[2])) <= 0.5 && y[0] >= x[0] - 0.5; };
  ok('F15 with the Front menu open the page gives way from the left at most, it is back exactly once the menus are shut, and the top bar is 52 px', !!page0 && !!page1 && gaveLeft(page0, page1) && page0 === page2 && /,52$/.test(bar), { page0, page1, page2 });

  // ---- it fits ----
  const fit768 = await app.evalJs(FIT);
  const row = await app.evalJs(ROW);
  await app.emulateDpr(1, 1536, 706); await sleep(900);
  const fit706 = await app.evalJs(FIT);
  await app.emulateDpr(1, 1366, 768); await sleep(600);
  const fits = (f) => !!f && f.n >= 8 && f.bad.length === 0;
  ok('F16 at 1366 x 768 and at 1536 x 706 every rail box and the ... box stand whole, one under another', fits(fit768) && fits(fit706), { fit768, fit706 });
  ok('F17 at 1366 the boxes of the top row stand side by side inside the window and the bar, none over another', !!row && row.n >= 8 && row.bad.length === 0, row);
  await app.emulateDpr(1, 1366, 768); await sleep(600);
  const br768 = await app.evalJs(BREAK);
  await app.emulateDpr(1, 1536, 706); await sleep(600);
  const br706 = await app.evalJs(BREAK);
  await app.emulateDpr(1, 1366, 768); await sleep(600);
  ok("F18 the rail's break is a short crossbar on the beam, in its light, clear of the boxes, at 1366 x 768 and 1536 x 706", crossbar(br768) && crossbar(br706), { br768, br706 });
  ok('MUT-F18 the plain line across the rail turns F18 red', !crossbar(br768 && { ...br768, w: 60 }) && !crossbar(br768 && { ...br768, bg: 'rgb(1, 2, 3)' }), br768);

  // ---- reduced motion ----
  await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await open(app);
  await app.evalJs("document.querySelector('.wz-sliver-grip').click(); null");
  await sleep(90);
  const rm = await app.evalJs(MENU('.wz-sliver-panel', '.wz-sliver-grip'));
  const rmFrame = await app.evalJs("({ running: document.getAnimations().filter((a) => /flux-beam/.test(a.animationName || '') && a.playState === 'running').length, rail: getComputedStyle(document.querySelector('[data-reorg-rail]')).backgroundImage, top: getComputedStyle(document.querySelector('.reorg-top')).backgroundImage })");
  // M1 (Nick, Dec 21): three layers now; the line before, parked verbatim:
  // ok('F13 reduced motion: nothing of the beams animates, and the outline and the beams are still drawn', !!rm && rm.anims.length === 0 && rm.layers === 4 && !!rmFrame && rmFrame.running === 0 && GRADIENT.test(rmFrame.rail) && GRADIENT.test(rmFrame.top), { rm, rmFrame });
  // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: the menus have no outline and no folder tabs; a side's icons stand at the Page's edge, page-edge-dec25 E1 to E4). The line as it stood:
  //> ok('F13 reduced motion: nothing of the beams animates, and the outline and the beams are still drawn', !!rm && rm.anims.length === 0 && rm.layers === 3 && !!rmFrame && rmFrame.running === 0 && GRADIENT.test(rmFrame.rail) && GRADIENT.test(rmFrame.top), { rm, rmFrame });
  await app.emulateMedia([]);

  // ---- Distraction Free (the account's own switch, through the app's seam for it) ----
  await open(app);
  await app.evalJs("document.documentElement.setAttribute('data-distraction-free', ''); null");
  await app.evalJs("document.querySelector('.wz-sliver-grip').click(); null");
  await sleep(90);
  const df = await app.evalJs(MENU('.wz-sliver-panel', '.wz-sliver-grip'));
  const dfRun = await app.evalJs("document.getAnimations().filter((a) => /flux-beam/.test(a.animationName || '') && a.playState === 'running' && a.effect.getComputedTiming().duration > 20).length");
  // M1 (Nick, Dec 21): three layers now; the line before, parked verbatim:
  // ok('F14 Distraction Free: nothing of the beams animates, and the outline is still drawn', !!df && df.layers === 4 && dfRun === 0, { df, dfRun });
  // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: the menus have no outline and no folder tabs; a side's icons stand at the Page's edge, page-edge-dec25 E1 to E4). The line as it stood:
  //> ok('F14 Distraction Free: nothing of the beams animates, and the outline is still drawn', !!df && df.layers === 3 && dfRun === 0, { df, dfRun });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 1500)}`);
const EXPECTED = 14;   // the outline's six (F3, F4, F10, F11, F13, F14) are parked: NOMAD, Dec 25. Was: const EXPECTED = 20;   // F1 to F18, MUT-F2 and MUT-F18 (Dec 4). Was: const EXPECTED = 18;   // F1 to F17 and MUT-F2
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nFLUX-CHROME VERIFY: PASS (${checks.length} checks)` : `\nFLUX-CHROME VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
