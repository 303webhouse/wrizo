// MACHINA'S CHROME IS ONE SIZE (Nick, Dec 4 12:46 am, live L40, Machina at 2560: "we still haven't fixed the enormous fonts/icons in Machina."
// Fable, Dec 4 12:47 am, RULED: k = 1 at every window width - the rail, the top bar, the nameplate mark, the Front and Back menus, the split's side,
// the corner glyph and the Run are drawn as at 1366; the page keeps its own rule; the crumb's place must not read as a headline). It succeeds the
// chrome scale of reorg-chrome-scale.mjs and #126's cap (menu-cap-126.mjs).
//
// Machina as it is live (its look, the reorg; the other looks left as live too), seams only: a set "The Mill" in a Drawer with three Sections, the
// first 24 paragraphs long, a loose Doc and a Board. Read at 1366x900 (the base; above 800 px high the rail's doors are open), 1920x1080 and
// 2560x1440: the Page in Draft at rest, with the Front menu and the Back menu open on each of their tabs (real presses), in the split; and the Board
// at rest and with each menu open. Every piece of chrome text is read as its RENDERED size (computed font size x Element.currentCSSZoom) and its
// first line box.
//
// PREMISE  P0  currentCSSZoom is there
//          P1  Machina is worn, every view was reached (each press first showed its target takes the pointer), at all three sizes
// SIZE     S-<w>  every chrome word read at 1366 and at <w> is drawn the same size (0.05 px; line box 1 px): rail names, crumb, mode names, menus, split, Board
//          B-<w>  the same boxes: the rail's width and first door, the bar's height and mode tab, the nameplate mark, "...", Search, the Run, the
//                 menus' first tabs, the split's kind label; and the rail, the bar and "..." stand the same distance from the window's edges
//          A-<w>  nothing publishes a scale above 1
// DOOR     D-<w>  "Boards ->" is the mode names' own size (the first mend of "Start Pages" made it 13 px at every width, which a same-at-every-width check
//                 passes: seen in the pictures), and the active mode keeps its orange line
// PLACE    N-<w>  "Section n of m" is its 11 px label size, no larger than the Section's name beside it (at 1366 too). The mode names are 10.4 px capitals
// LAYOUT   W-<w>  the window does not scroll: at rest, with either menu open, in the split, on the Board
//          R-<w>  the rail's doors are all whole above the "..." box, none over another
//          M-<w>  open, neither menu covers the page; at 1920 and 2560 the page's rect is what it was and the Front menu is the Back's width, or all
//                 the room beside the page (3 px), with none of its controls past its right edge
//          U-<w>  the Run is centred on the page (2 px), plain and in the split, and none of it lies under the Doc beside
// MUTANTS  MUT-S one menu word a third larger turns S red; MUT-N the place at 16 px turns N red; MUT-M a 222 px Front menu turns M's width red
// INFO     the page's rect at each size (the page keeps its own rule)
//
// Run: node apps/desktop/scripts/harness/machina-one-size-dec4.mjs   (Actions, or a box turn)
// READS BOTH ROOMS (Fable, Dec 4: the harness pins Arbor's and Machina's room to night; this file runs whole by night, then whole by day, each read back).
import { bothRooms } from './helpers/both-rooms.mjs';
await bothRooms(import.meta.url);
process.env.WS_MACHINA2 = 'default';
process.env.WS_ARBOR2 = 'default';
process.env.WS_FLUX3 = 'default';
process.env.WS_REORG = '1';
process.env.WS_PLACE = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const J = (v) => JSON.stringify(v);
const SIZES = [[1366, 900], [1920, 1080], [2560, 1440]];
const LINES = Array.from({ length: 24 }, (_, i) => `Paragraph ${i + 1}. The rain had not stopped for three days, and the river was up past the second step of the mill.`);
const near = (a, b, tol) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tol;

const READ = (view) => `(() => {
  const skip = (e) => !!e.closest('.mode-page, .forward-only-editor, .board-canvas, .wz-splash, .wz-split-reader > .wz-split-board');
  const region = (e) => e.closest('.desk-frame-strip') ? 'rail' : e.closest('.chrome-top') ? 'bar' : e.closest('.wz-sliver') ? 'front' : e.closest('.wz-tutor-panel, .wz-tutor') ? 'back' : e.closest('.wz-split-asset') ? 'split' : 'other';
  const out = []; const seen = new Map(); let zoomless = 0;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const t = w.currentNode; const s = (t.textContent || '').replace(/\\s+/g, ' ').trim(); if (!s) continue;
    const e = t.parentElement; if (!e || skip(e)) continue;
    const cs = getComputedStyle(e); if (cs.visibility !== 'visible' || cs.display === 'none') continue;
    let op = 1; for (let a = e; a; a = a.parentElement) op *= parseFloat(getComputedStyle(a).opacity) || 0; if (op < 0.05) continue;
    const rg = document.createRange(); rg.selectNodeContents(t); const rs = rg.getClientRects(); if (!rs.length) continue;
    const r0 = rs[0]; if (r0.width < 2 || r0.height < 2 || r0.right <= 0 || r0.bottom <= 0 || r0.left >= innerWidth || r0.top >= innerHeight) continue;
    const z = typeof e.currentCSSZoom === 'number' ? e.currentCSSZoom : NaN; if (!Number.isFinite(z)) zoomless += 1;
    const reg = region(e);
    const base = ${q(view)} + '|' + reg + '|' + e.tagName.toLowerCase() + '.' + ((e.getAttribute('class') || '').split(/\\s+/)[0] || '') + '|' + s.slice(0, 40);
    const n = (seen.get(base) || 0) + 1; seen.set(base, n);
    out.push({ key: base + '#' + n, reg, px: Math.round(parseFloat(cs.fontSize) * z * 100) / 100, lh: Math.round(r0.height * 100) / 100 });
  }
  return { out, zoomless };
})()`;
// boxes, the scale published, the window's scroll, the page and the readout
const SHAPE = `(() => {
  const vis = (s) => [...document.querySelectorAll(s)].find((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0; }) || null;
  const bx = (s) => { const e = vis(s); if (!e) return null; const r = e.getBoundingClientRect(); const n = (v) => Math.round(v * 10) / 10; return { l: n(r.left), t: n(r.top), w: n(r.width), h: n(r.height), r: n(r.right), b: n(r.bottom) }; };
  const px = (e) => (e ? Math.round(parseFloat(getComputedStyle(e).fontSize) * (e.currentCSSZoom || 1) * 100) / 100 : null);
  const root = document.documentElement; const se = document.scrollingElement;
  const rail = vis('[data-reorg-rail]');
  const doors = rail ? [...rail.querySelectorAll('.wz-strip-item')].map((b) => { const r = b.getBoundingClientRect(); return [r.top, r.bottom, r.height]; }) : [];
  const dots = vis('.gh-corner-glyph'); const dt = dots && !dots.closest('[data-reorg-rail]') && dots.getBoundingClientRect().top > innerHeight / 2 ? dots.getBoundingClientRect().top : innerHeight;
  return { theme: root.getAttribute('data-theme'), k: parseFloat(root.style.getPropertyValue('--wz-chrome-k')) || 1, attr: root.getAttribute('data-wz-chrome-scale'),
    vw: innerWidth, vh: innerHeight, sh: se.scrollHeight, sw: se.scrollWidth,
    strip: bx('.desk-frame-strip'), door: bx('.wz-reorg-rail button'), bar: bx('.chrome-top.sprint-nav'), tab: bx('.reorg-top .desk-mode-tab[data-mode-key="draft"]'),
    //> (FIX; Fable, Dec 26, 11:20 pm: at a middle size a menu or a list lies over the Page's margin, never over her words. As it stood:) mark: bx('.machina2-nameplate-mark'), dots: bx('.gh-corner-glyph'), search: bx('.reorg-top .reorg-top-search'), run: bx('.machina-run'), page: bx('.mode-page'), board: bx('.board-canvas-wrap'),
    mark: bx('.machina2-nameplate-mark'), dots: bx('.gh-corner-glyph'), search: bx('.reorg-top .reorg-top-search'), run: bx('.machina-run'), page: bx('.mode-page'), words: bx('.mode-page .forward-only-editor'), board: bx('.board-canvas-wrap'),
    doors: { n: doors.length, over: doors.filter((b, i) => i > 0 && b[0] < doors[i - 1][1] - 0.5).length, thin: doors.filter((b) => b[2] < 20).length, last: doors.length ? Math.round(Math.max(...doors.map((b) => b[1]))) : null, foot: Math.round(dt) },
    place: px(vis('.reorg-top .reorg-top-part-count')), mode: px(vis('.reorg-top .desk-mode-tab[data-mode-key="draft"]')), partName: px(vis('.reorg-top [data-top-name="part"]')),
    front: bx('.wz-sliver-panel'), back: bx('.wz-tutor-panel'), frontTab: bx('.wz-sliver [role="tab"]'), backTab: bx('.wz-tutor-panel [role="tab"]'),
    spill: (() => { const p = vis('.wz-sliver-panel'); if (!p) return null; const pr = p.getBoundingClientRect(); return [...p.querySelectorAll('button, input, select, [role="tab"]')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.right > pr.right + 1; }).length; })(),
    kind: bx('.wz-split-head .wz-link-dock-kind'), side: bx('.wz-split-asset'),
    door2: px(vis('.reorg-top .page-plan-door[data-page-plan-door]') || vis('.chrome-top .page-plan-door[data-page-plan-door]')),
    line: (() => { const e = vis('.chrome-top .desk-mode-tab.active') || vis('.chrome-top .sprint-toggle-btn.active'); if (!e) return null; const cs = getComputedStyle(e); return { color: cs.borderBottomColor, w: cs.borderBottomWidth, cls: e.className }; })() };
})()`;
const OPEN = (root) => `document.querySelector(${q(root)})?.getAttribute('data-open') === 'true'`;
const DRAWERS = { front: { grip: '.wz-sliver-grip', root: '.wz-sliver', tabs: '.wz-sliver [role="tab"]' }, back: { grip: '.wz-tutor-grip', root: '.wz-tutor-panel', tabs: '.wz-tutor-panel [role="tab"]' } };

// a real press: the target must be drawn and take the pointer at its middle (or at a point of it), else it is not pressed and the view is not reached
const AIM = (sel, text) => `(() => { const e = [...document.querySelectorAll(${q(sel)})].find((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (${q(text || '')} === '' || (x.textContent || '').replace(/\\s+/g, ' ').trim() === ${q(text || '')}); });
  if (!e) return null; const r = e.getBoundingClientRect();
  for (const [fx, fy] of [[0.5, 0.5], [0.5, 0.2], [0.5, 0.8], [0.2, 0.5], [0.8, 0.5]]) { const x = r.left + r.width * fx, y = r.top + r.height * fy; const at = document.elementFromPoint(x, y); if (at && (at === e || e.contains(at))) return { x, y }; }
  return null; })()`;
async function press(app, sel, text) {
  const at = await app.evalJs(AIM(sel, text));
  if (!at) return false;
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
  await sleep(700);
  return true;
}
async function setDrawer(app, d, want) {
  if ((await app.evalJs(OPEN(d.root))) !== want) await press(app, d.grip);
  await app.waitFor(want ? OPEN(d.root) : `!(${OPEN(d.root)})`, { label: `${d.root} ${want ? 'open' : 'closed'}`, timeout: 5000 }).catch(() => {});
  await sleep(700);
  await app.mouseMove(2, 2);
  return (await app.evalJs(OPEN(d.root))) === want;
}

async function seed(app) {
  await app.emulateDpr(1, 1366, 900);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor('!!window.wrizoCreateJournalPage && !!window.wrizoCreateProject && !!window.wrizoTheme', { label: 'the seams', timeout: 20000 });
  await app.evalJs(`(() => { const W = window;
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
    page('os-1', ${q(['Chapter One', ...LINES].join('\n'))}, { origin: 'project', projectId: mill.id, orderIndex: 0 });
    page('os-2', 'Chapter Two\\nThe second morning.', { origin: 'project', projectId: mill.id, orderIndex: 1 });
    page('os-3', 'Chapter Three\\nThe flood.', { origin: 'project', projectId: mill.id, orderIndex: 2 });
    page('os-n', 'Research notes\\nMill wheels turn at about twelve turns a minute.', { origin: 'loose' });
    page('os-b', 'Plot board', { origin: 'loose', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', text: 'Alpha', x: 0.02, y: 0.05, w: 0.22, h: 0.12, z: 0 }] });
    W.wrizoFlushNow(); return true; })()`);
}
async function visit(app, id, w, h, ready) {
  await app.emulateDpr(1, w, h);
  await app.evalJs(`window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
  await app.reload();
  await app.waitFor(`!!document.querySelector(${q(ready)}) && !document.querySelector('.wz-splash')`, { label: `${id} at ${w}`, timeout: 20000 }).catch(() => {});
  await app.evalJs('document.fonts && document.fonts.ready.then(() => true)');
  await sleep(1500);
}

// PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Page's icons stand at its edge and a Board's squares on it, so a menu is opened at a named tab; scripts/menu-at.mjs). As it stood:
//> async function readDrawer(app, view, name, R) {
//>   const d = DRAWERS[name];
//>   R.reached[`${view} ${name} open`] = await setDrawer(app, d, true);
//>   const tabs = await app.evalJs(`[...document.querySelectorAll(${q(d.tabs)})].filter((t) => t.getBoundingClientRect().width > 0).map((t) => (t.textContent || '').replace(/\\s+/g, ' ').trim())`);
//>   R.shape[`${view}-${name}`] = await app.evalJs(SHAPE);
//>   for (const label of tabs) {
//>     R.reached[`${view} ${name} tab ${label}`] = await press(app, d.tabs, label);
//>     await app.mouseMove(2, 2);
//>     const r = await app.evalJs(READ(`${view}:${name}:${label}`));
//>     R.zoomless += r.zoomless; R.items.push(...r.out.filter((x) => x.reg === name || x.reg === 'other'));
//>   }
//>   if (tabs.length) await press(app, d.tabs, tabs[0]);
//>   if (!tabs.length) { const r = await app.evalJs(READ(`${view}:${name}:-`)); R.zoomless += r.zoomless; R.items.push(...r.out.filter((x) => x.reg === name)); }
//>   R.reached[`${view} ${name} closed`] = await setDrawer(app, d, false);
// [successor] each menu at each of its tabs, by the icon at the Page's edge or the Board's square; the lit one, pressed again, shuts it
const TABS = { page: { front: ['text', 'ink', 'parts'], back: ['plan', 'links', 'tutor'] }, board: { front: ['draw'], back: ['bring', 'feedback'] } };
async function readDrawer(app, view, name, R) {
  const d = DRAWERS[name], way = (tab) => (view === 'board' ? `[data-board-edge=${tab}]` : `#wz-${name === 'front' ? 'sliver' : 'tutor'}-tab-${tab}`);
  let last = null;
  for (const tab of TABS[view][name]) {
    R.reached[`${view} ${name} tab ${tab}`] = view === 'board' ? await press(app, way(tab)) && await app.evalJs(OPEN(d.root)) : await menuAt(app, name === 'front' ? 'left' : 'right', tab);
    last = tab; await app.mouseMove(2, 2); await sleep(500);
    if (!R.shape[`${view}-${name}`]) R.shape[`${view}-${name}`] = await app.evalJs(SHAPE);
    const r = await app.evalJs(READ(`${view}:${name}:${tab}`));
    R.zoomless += r.zoomless; R.items.push(...r.out.filter((x) => x.reg === name || x.reg === 'other'));
  }
  await press(app, way(last));
  await app.waitFor(`!(${OPEN(d.root)})`, { label: `${d.root} closed`, timeout: 5000 }).catch(() => {});
  R.reached[`${view} ${name} closed`] = !(await app.evalJs(OPEN(d.root)));
}

const read = {};
try {
  await withHarness(async (app) => {
    await seed(app);
    for (const [w, h] of SIZES) {
      const R = { items: [], zoomless: 0, reached: {}, shape: {} };
      read[w] = R;
      await visit(app, 'os-1', w, h, '.forward-only-editor');
      R.reached['page Draft'] = await press(app, '.reorg-top .desk-mode-tab[data-mode-key="draft"]');
      await app.mouseMove(2, 2); await sleep(900);
      R.shape.page = await app.evalJs(SHAPE);
      { const r = await app.evalJs(READ('page')); R.zoomless += r.zoomless; R.items.push(...r.out); }
      await readDrawer(app, 'page', 'front', R);
      await readDrawer(app, 'page', 'back', R);
      R.shape.after = await app.evalJs(SHAPE);
      await app.evalJs("window.wrizoSplit && window.wrizoSplit.open('os-1', { entryId: 'os-n' }); null");
      await app.waitFor("!!document.querySelector('.wz-split-asset')", { label: 'the split', timeout: 6000 }).catch(() => {});
      await sleep(900);
      R.shape.split = await app.evalJs(SHAPE);
      R.reached.split = !!R.shape.split.side;
      { const r = await app.evalJs(READ('split')); R.zoomless += r.zoomless; R.items.push(...r.out.filter((x) => x.reg === 'split')); }
      await app.evalJs('window.wrizoSplit && window.wrizoSplit.close(); null'); await sleep(500);
      await visit(app, 'os-b', w, h, '.board-canvas');
      R.shape.board = await app.evalJs(SHAPE);
      R.reached.board = !!R.shape.board.board;
      { const r = await app.evalJs(READ('board')); R.zoomless += r.zoomless; R.items.push(...r.out); }
      await readDrawer(app, 'board', 'front', R);
      await readDrawer(app, 'board', 'back', R);
      console.log(`INFO  ${w}: ${R.items.length} texts; not reached ${J(Object.keys(R.reached).filter((k) => !R.reached[k]))}; shape ${J(R.shape)}`);
    }
  });
} catch (err) { ok('the run reached its end', false, String((err && err.stack) || err).split('\n').slice(0, 3).join(' | ')); }

// ---- the verdicts (pure: the same functions judge the readings and the mutants)
const BASE = SIZES[0][0];
const differ = (a, b) => {
  const A = new Map((a?.items || []).map((x) => [x.key, x]));
  const both = (b?.items || []).filter((x) => A.has(x.key));
  const off = both.map((x) => ({ key: x.key, px: [A.get(x.key).px, x.px], lh: [A.get(x.key).lh, x.lh] }))
    .filter((x) => !near(x.px[0], x.px[1], 0.05) || !near(x.lh[0], x.lh[1], 1));
  const regions = [...new Set(both.map((x) => x.reg))].sort();
  return { matched: both.length, regions, off };
};
const sOk = (a, b) => { const r = differ(a, b); return r.matched >= 40 && ['rail', 'bar', 'front', 'back', 'split'].every((g) => r.regions.includes(g)) && r.off.length === 0; };
// SUPERSEDED (VISUAL-B, Dec 23; Fable's 1:11 pm, row 18): "Section n of m" is 13 px at 2560 and 11 at 1366, on the size table's curve, no longer 11 at every width. The line as it stood, verbatim:
//> const placeOk = (s) => !!s && Number.isFinite(s.place) && Number.isFinite(s.partName) && s.place <= 11.05 && s.place <= s.partName + 0.05;
const placeSize = (w) => Math.round(2 * (11 + 2 * Math.min(1, Math.max(0, (w - 1366) / 1194)))) / 2;
const placeOk = (s, w) => !!s && Number.isFinite(s.place) && Number.isFinite(s.partName) && Math.abs(s.place - placeSize(w)) <= 0.3 && s.place <= s.partName + 0.05;
const frontOk = (s, desk) => !!s && !!s.front && !!s.back && near(s.front.w, Math.min(s.back.w, desk + 12), 3);

const zl = SIZES.reduce((n, [w]) => n + ((read[w] && read[w].zoomless) || 0), 0);
ok(`P0 the browser reports currentCSSZoom (texts without it: ${zl})`, !!(read[BASE] && read[BASE].items.length) && zl === 0, { zl });
const missing = SIZES.flatMap(([w]) => (read[w] ? Object.keys(read[w].reached).filter((k) => !read[w].reached[k]).map((k) => `${w}: ${k}`) : [`${w}: nothing`]));
const worn = SIZES.flatMap(([w]) => (read[w] ? Object.values(read[w].shape).map((s) => s.theme) : []));
ok(`P1 Machina is worn and every view was reached, by real presses, at all three sizes (not reached: ${missing.length})`, missing.length === 0 && worn.length >= 21 && worn.every((t) => t === 'machina'), { missing, worn: [...new Set(worn)] });

// PARKED Dec 15 (Nick, 1:40 pm: the three dots are a square of the rail's foot now, so they are one of the rail's own boxes; they stand by the LEFT edge now). Two lines were, verbatim:
//> const dots = vis('.gh-corner-glyph'); const dt = dots && dots.getBoundingClientRect().top > innerHeight / 2 ? dots.getBoundingClientRect().top : innerHeight;
//> const edge = (s) => (s && s.strip && s.bar && s.dots ? { stripL: s.strip.l, stripT: s.strip.t, barT: s.bar.t, barL: s.bar.l, barFromRight: s.vw - s.bar.r, dotsFromRight: s.vw - s.dots.l } : null);   // the "..." stands by the right edge
const BOXES = [['page', 'strip', 'w'], ['page', 'door', 'h'], ['page', 'bar', 'h'], ['page', 'tab', 'h'], ['page', 'mark', 'w'], ['page', 'mark', 'h'], ['page', 'dots', 'w'], ['page', 'dots', 'h'],
  ['page', 'search', 'h'], ['page', 'run', 'h'], ['page-front', 'frontTab', 'h'], ['page-back', 'backTab', 'h'], ['split', 'kind', 'h'], ['board', 'strip', 'w'], ['board', 'bar', 'h']];
const edge = (s) => (s && s.strip && s.bar && s.dots ? { stripL: s.strip.l, stripT: s.strip.t, barT: s.bar.t, barL: s.bar.l, barFromRight: s.vw - s.bar.r, dotsFromLeft: s.dots.l } : null);   // the "..." stands in the rail, by the left edge
for (const [w] of SIZES) {
  const R = read[w], b = read[BASE];
  const sh = (k) => (R && R.shape[k]) || null;
  if (w !== BASE) {
    const r = differ(b, R);
    // S2b (POLISH, Dec 19; Nick's Dec 18 12:54 pm answer, Defaults: the chrome grows by the size tables above 1366; Fable's 7:01 pm GO). The Dec 4 line (one size at every width) is parked; its successor: no chrome word is drawn SMALLER than at 1366 (the tables only grow them; scripts/harness/size-s2b-dec19.mjs holds the numbers).
    // ok(`S-${w} every chrome word read at ${BASE} and at ${w} is drawn the same size: ${r.off.length} differ of ${r.matched} (regions ${r.regions.join(', ')})`, sOk(b, R), r.off.slice(0, 14));
    const shrunk = r.off.filter((x) => x.px[1] < x.px[0] - 0.05);
    ok(`S-${w} no chrome word read at ${BASE} is drawn smaller at ${w} (S2b: the size tables only grow them): ${shrunk.length} smaller of ${r.matched} (${r.off.length} differ)`, r.matched >= 40 && ['rail', 'bar', 'front', 'back', 'split'].every((g) => r.regions.includes(g)) && shrunk.length === 0, shrunk.slice(0, 14));
    const bad = BOXES.map(([view, key, f]) => ({ what: `${view} ${key} ${f}`, at: [b?.shape[view]?.[key]?.[f], R?.shape[view]?.[key]?.[f]] })).filter((x) => !near(x.at[0], x.at[1], 1));
    const e0 = edge(b?.shape.page), e1 = edge(sh('page'));
    const edgesSame = !!e0 && !!e1 && Object.keys(e0).every((k) => near(e0[k], e1[k], 1));
    // S2b: the rail's track (84 -> 104) and the buttons grow by the tables; what may NOT move is the bar's own height, the tabs' and the door's (the page under the bar must not move: page-primacy, page-size.mjs). The Dec 4 line, parked:
    // ok(`B-${w} the same boxes as at ${BASE} (${BOXES.length}), the rail, bar and "..." the same distance from the window's edges`, bad.length === 0 && edgesSame, { bad, edges: [e0, e1] });
    const HOLD = ['page bar h', 'page tab h', 'page door h', 'board bar h', 'page run h'];
    const badHeld = bad.filter((x) => HOLD.includes(x.what));
    ok(`B-${w} the bar, its tabs, the door and the Run keep the height they had at ${BASE} (${HOLD.length} boxes; the rail's track and the buttons grow by the tables)`, badHeld.length === 0, { badHeld, grown: bad.map((x) => x.what) });
  }
  const shapes = R ? Object.values(R.shape) : [];
  ok(`A-${w} nothing publishes a chrome scale above 1`, shapes.length >= 7 && shapes.every((s) => s.k === 1 && s.attr !== 'on'), shapes.map((s) => [s.attr, s.k]));
  // SUPERSEDED (VISUAL-B, Dec 23; row 18): as above. The line as it stood, verbatim:
  //> ok(`N-${w} "Section n of m" (${sh('page')?.place} px) is no larger than its 11 px label size or the Section's name (${sh('page')?.partName} px); mode names ${sh('page')?.mode} px`, placeOk(sh('page')), sh('page') && { place: sh('page').place, mode: sh('page').mode, partName: sh('page').partName });
  ok(`N-${w} "Section n of m" (${sh('page')?.place} px) is its size for this width (${placeSize(w)} px) and no larger than the Section's name (${sh('page')?.partName} px); mode names ${sh('page')?.mode} px`, placeOk(sh('page'), w), sh('page') && { place: sh('page').place, mode: sh('page').mode, partName: sh('page').partName });
  ok(`D-${w} "Boards" (${sh('page')?.door2} px) is the mode names' size (${sh('page')?.mode} px), and the active mode's line is orange (${sh('page')?.line?.color})`,
    !!sh('page') && near(sh('page').door2, sh('page').mode, 0.05) && sh('page').line?.color === 'rgb(255, 152, 0)', sh('page') && { door: sh('page').door2, mode: sh('page').mode, line: sh('page').line });
  const scrolls = R ? Object.entries(R.shape).filter(([, s]) => !(s.sh <= s.vh + 0.5 && s.sw <= s.vw + 0.5)).map(([k, s]) => ({ k, sh: s.sh, vh: s.vh, sw: s.sw, vw: s.vw })) : ['nothing'];
  ok(`W-${w} the window does not scroll, in any view`, shapes.length >= 7 && scrolls.length === 0, scrolls);
  const d = sh('page')?.doors;
  ok(`R-${w} the rail's doors are all whole above the "..." box, none over another`, !!d && d.n >= 8 && d.last <= d.foot + 0.5 && d.over === 0 && d.thin === 0, d);
  const p = sh('page'), f = sh('page-front'), k = sh('page-back'), a = sh('after');
  //> (FIX; Fable, Dec 26, 11:20 pm: at a middle size a menu or a list lies over the Page's margin, never over her words. As it stood:) const clear = !!p?.page && !!f?.front && !!f?.page && !!k?.back && !!k?.page && f.front.r <= f.page.l + 1 && k.back.l >= k.page.r - 1;
  const clear = !!p?.page && !!f?.front && !!f?.page && !!k?.back && !!k?.page && (w >= 1100 && w <= 1600 ? !!f.words && !!k.words && f.front.r <= f.words.l + 1 && k.back.l >= k.words.r - 1 : f.front.r <= f.page.l + 1 && k.back.l >= k.page.r - 1);
  const rectOf = (s) => (s?.page ? J([s.page.l, s.page.t, s.page.w, s.page.h]) : '');
  if (w === BASE) ok(`M-${w} open, neither menu covers the page`, clear, { front: f?.front, page: f?.page, back: k?.back, page2: k?.page });
  else {
    const desk = p?.page && p?.strip ? p.page.l - p.strip.r - 28 : NaN;
    const still = !!rectOf(p) && [f, k, a].every((s) => rectOf(s) === rectOf(p));
    const width = frontOk({ front: f?.front, back: k?.back }, desk);
    ok(`M-${w} open, neither menu covers the page or moves it, and the Front menu (${f?.front?.w}) is the Back's width (${k?.back?.w}) or all the room beside the page, nothing past its edge`,
      clear && still && width && f.spill === 0, { desk, still, spill: f?.spill, front: f?.front, back: k?.back, page: p?.page, rects: [p, f, k, a].map(rectOf) });
  }
  const mid = (x) => (x ? x.l + x.w / 2 : NaN);
  const s = sh('split');
  ok(`U-${w} the Run is centred on the page, plain and in the split, and none of it lies under the Doc beside`,
    !!p?.run && !!s?.run && !!s?.side && near(mid(p.run), mid(p.page), 2) && near(mid(s.run), mid(s.page), 2) && s.run.r <= s.side.l + 0.5, { plain: [p?.run, p?.page], split: [s?.run, s?.page, s?.side] });
}
// MUTANTS on the readings
{
  const a = read[BASE], b = read[2560];
  const pick = b && a && b.items.find((x) => x.reg === 'front' && a.items.some((y) => y.key === x.key));
  const same = pick ? { ...a, items: a.items } : null;
  const mut = pick ? { ...a, items: a.items.map((x) => (x.key === pick.key ? { ...x, px: Math.round(x.px * 1.333 * 100) / 100 } : x)) } : null;
  ok('MUT-S one menu word a third larger turns S red', !!mut && sOk(a, same) && !sOk(a, mut), pick && pick.key);
  const s = a && a.shape.page;
  // SUPERSEDED (VISUAL-B, Dec 23; Fable's 1:11 pm, row 18: the count is 13 px at 2560 and 11 at 1366, on the size table's curve). The line as it stood, verbatim:
  //> ok('MUT-N the place read at 16 px turns N red', !!s && !placeOk({ ...s, place: 16 }) && placeOk({ ...s, place: 11 }), s && [s.mode, s.partName]);
  ok('MUT-N the place read at 16 px turns N red', !!s && !placeOk({ ...s, place: 16 }, BASE) && placeOk({ ...s, place: placeSize(BASE) }, BASE), s && [s.mode, s.partName]);
  const f = b && b.shape['page-front'], k = b && b.shape['page-back'];
  ok('MUT-M a 222 px Front menu beside a wider Back turns M\'s width red', !!f?.front && !!k?.back && !frontOk({ front: { ...f.front, w: 222 }, back: k.back }, 700), k && k.back);
}
ok(`INFO the page's rect (left, top, width, height): ${SIZES.map(([w]) => { const p = read[w]?.shape.page?.page; return `${w} ${p ? [p.l, p.t, p.w, p.h].join(',') : 'none'}`; }).join(' | ')} (information; the page keeps its own rule)`, true);

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 1800)}`);
const EXPECTED = 31;   // P0, P1; S, B x2 sizes; A, N, D, W, R, M, U x3 sizes; 3 mutants; INFO
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass
  ? `\nMACHINA-ONE-SIZE-DEC4 VERIFY: PASS (${checks.length} checks)`
  : `\nMACHINA-ONE-SIZE-DEC4 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
