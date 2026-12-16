// THE SCROLL BARS, AS SMALL AS THEY CAN BE (VISUAL-B; Nick, Dec 16, 12:33 am: "keep all scroll bars in every theme as minimal as possible since almost no one clicks on a scroll bar to move it"; Fable, 12:37 am: "a thin, quiet
// thumb, no arrows, no track drawn, a little wider under the pointer so it can still be dragged. Menus, panels, Boards and the page alike. One stylesheet if you can.").
//
// Each theme as it is live, 1366x768. Real bars are read where they are (the page, and whatever scrolls with the Front and then the Back menu open, and a Board's canvas): the thumb's painted width is the bar's box less the thumb's
// clear borders, times the scale the element is painted at. One plain scroller is then put on the screen with a red thumb and PHOTOGRAPHED, because "wider under the pointer" is a thing seen, not a style read.
//   A1-<theme>  the page's thumb paints 2 to 4 px (it painted 6; Arbor's 4)
//   A2-<theme>  every bar shown (the page; with the Front menu open; with the Back menu open; a Board's canvas) paints its thumb 2 to 4 px
//   A3-<theme>  no track is drawn: each bar's track is clear, or the very colour of the ground it lies on
//   A4-<theme>  on screen, at rest: the photographed thumb is 2 to 4 px wide
//   A5-<theme>  on screen, the pointer on it: 5 to 7 px wide
//   A6-<theme>  on screen, a sideways bar at rest: 2 to 4 px tall
//   A7-<theme>  it can still be dragged, from the clear part beside the thin thumb: a press there and a pull moves the scroller
//   A8-<theme>  the bar's box is the same 10 px it was, so no line of hers breaks anywhere else
//
// Run: node apps/desktop/scripts/harness/scrollbars-thin-dec16.mjs   (Actions)
process.env.WS_MACHINA2 = 'default';
process.env.WS_ARBOR2 = 'default';
process.env.WS_FLUX3 = 'default';
process.env.WS_REORG = '1';
process.env.WS_PLACE = '1';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const THEMES = ['machina', 'plateau', 'flux'];
const PARA = 'The rope was already there, and the well took the bucket back colder still. Whatever is worth carrying is already with you, and the rest the wind can have.';
const TEXT = ['Chapter One', ...Array.from({ length: 70 }, (_, i) => `${i + 1}. ${PARA}`)].join('\n');

// every bar on the screen: its box, its thumb's painted thickness, its track's colour and the ground under it
const FIND = `(() => {
  const clear = (c) => !c || c === 'transparent' || /rgba\\([^)]*,\\s*0\\)$/.test(c) || /\\/\\s*0\\)$/.test(c);
  const out = [];
  for (const e of document.querySelectorAll('*')) {
    const cs = getComputedStyle(e); if (!/(auto|scroll)/.test(cs.overflowY + cs.overflowX)) continue;
    const r = e.getBoundingClientRect(); if (r.width < 24 || r.height < 40 || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) continue;
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    const px = (v) => parseFloat(v) || 0;
    const v = e.offsetWidth - e.clientWidth - px(cs.borderLeftWidth) - px(cs.borderRightWidth);
    const h = e.offsetHeight - e.clientHeight - px(cs.borderTopWidth) - px(cs.borderBottomWidth);
    const vShown = v > 0.5 && e.scrollHeight > e.clientHeight + 1, hShown = h > 0.5 && e.scrollWidth > e.clientWidth + 1;
    if (!vShown && !hShown) continue;
    const z = typeof e.currentCSSZoom === 'number' ? e.currentCSSZoom : 1;
    const k = z * (r.width / (e.offsetWidth * z || 1));
    const th = getComputedStyle(e, '::-webkit-scrollbar-thumb'), tr = getComputedStyle(e, '::-webkit-scrollbar-track').backgroundColor;
    let g = e, ground = null;
    while (g) { const b = getComputedStyle(g).backgroundColor; if (!clear(b)) { ground = b; break; } g = g.parentElement; }
    const cls = (e.getAttribute('class') || e.tagName).split(/\\s+/).slice(0, 2).join('.');
    const page = e.classList.contains('mode-scroll') && !!e.closest('.desk-frame-stage--prose');
    const one = (axis, box, a, b) => out.push({ cls, axis, page, box: Math.round(box * k * 10) / 10, thumb: Math.round((box - px(a) - px(b)) * k * 10) / 10, track: tr, trackOk: clear(tr) || tr === ground, ground });
    if (vShown) one('v', v, th.borderLeftWidth, th.borderRightWidth);
    if (hShown) one('h', h, th.borderTopWidth, th.borderBottomWidth);
  }
  return out;
})()`;

async function seed(app) {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 }).catch(() => {});
  await app.waitFor('!!window.wrizoCreateJournalPage && !!window.wrizoCreateProject', { label: 'the seams', timeout: 20000 });
  await app.evalJs(`(() => { const W = window;
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
    page('st-1', ${q(TEXT)}, { origin: 'project', projectId: mill.id, orderIndex: 0 });
    page('st-2', 'Chapter Two\\nThe second morning.', { origin: 'project', projectId: mill.id, orderIndex: 1 });
    W.wrizoCreateJournalPage({ id: 'st-board', text: 'Board', pageType: 'board', createdAt: '2026-04-01T00:00:00.000Z', origin: null,
      boxes: [{ id: 'st-tall', kind: 'text', x: 0.05, y: 0.05, w: 0.3, h: 3, z: 1, text: 'A very tall Card.' }, { id: 'st-wide', kind: 'text', x: 0.9, y: 0.05, w: 0.3, h: 0.2, z: 2, text: 'A Card past the right edge.' }] });
    W.wrizoFlushNow(); return true; })()`);
  await app.waitFor('!!window.wrizoTheme && !!window.wrizoThemePrefs', { label: 'the theme seams', timeout: 20000 });
}
async function visit(app, theme, id, ready) {
  await app.evalJs(`window.wrizoTheme.set(${q(theme)}); window.wrizoThemePrefs.set({ page: 'dark' }); history.replaceState(null, '', '/#/page/${id}'); null`);
  await sleep(300);
  await app.reload();
  let there = true;
  try { await app.waitFor(`!!window.wrizoTheme && !!document.querySelector(${q(ready)}) && document.documentElement.getAttribute('data-theme') === ${q(theme)}`, { label: `${theme} ${id}`, timeout: 20000 }); } catch { there = false; }
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the reading records it */ }
  await sleep(900);
  return there;
}
const DRAWERS = { front: { grip: '.wz-sliver-grip', root: '.wz-sliver' }, back: { grip: '.wz-tutor-grip', root: '.wz-tutor-panel' } };
const OPEN = (root) => `document.querySelector(${q(root)})?.getAttribute('data-open') === 'true'`;
async function setDrawer(app, d, want) {
  if ((await app.evalJs(OPEN(d.root))) !== want) await app.evalJs(`document.querySelector(${q(d.grip)})?.click(); null`);
  try { await app.waitFor(want ? OPEN(d.root) : `!(${OPEN(d.root)})`, { label: `${d.root} ${want ? 'open' : 'closed'}`, timeout: 5000 }); } catch { /* recorded */ }
  await sleep(700);
  return app.evalJs(OPEN(d.root));
}

// how many red pixels stand across the strip: the thumb's painted thickness, read off a photograph
async function redAcross(app, clip) {
  const { data } = await app.cdp('Page.captureScreenshot', { format: 'png', clip: { ...clip, scale: 1 } });
  return app.evalJs(`(async () => {
    const raw = atob(${q(data)}); const bytes = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    const img = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data; let n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i] > 180 && d[i + 1] < 90 && d[i + 2] < 90) n++;
    return n;
  })()`);
}
const PROBE = (axis) => `(() => {
  document.getElementById('st-probe')?.remove();
  const e = document.createElement('div'); e.id = 'st-probe';
  e.style.cssText = 'position:fixed; left:500px; top:150px; width:240px; height:400px; z-index:2147483647; background:#ffffff; --wz-sb-thumb:#ff0000; --wz-sb-track:transparent; scroll-behavior:auto; pointer-events:auto; overflow-${axis === 'v' ? 'y:scroll; overflow-x:hidden' : 'x:scroll; overflow-y:hidden'};';
  const inner = document.createElement('div'); inner.style.cssText = '${axis === 'v' ? 'height:1200px; width:10px' : 'width:720px; height:10px'};';
  e.appendChild(inner); document.body.appendChild(e);
  return { box: ${axis === 'v' ? 'e.offsetWidth - e.clientWidth' : 'e.offsetHeight - e.clientHeight'} };
})()`;
const probeTop = "(document.getElementById('st-probe')?.scrollTop ?? null)";

const read = {};
try {
  await withHarness(async (app) => {
    await seed(app);
    for (const theme of THEMES) {
      const R = read[theme] = { bars: [], opened: {} };
      R.page = await visit(app, theme, 'st-1', '.forward-only-editor');
      await app.evalJs("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')?.click(); null");
      await sleep(1500);
      R.bars.push(...(await app.evalJs(FIND)).map((b) => ({ ...b, scope: 'page' })));
      for (const [name, d] of Object.entries(DRAWERS)) {
        R.opened[name] = !!(await setDrawer(app, d, true));
        if (R.opened[name]) R.bars.push(...(await app.evalJs(FIND)).map((b) => ({ ...b, scope: name })));
        await setDrawer(app, d, false);
      }
      // the photographed scroller: a red thumb on white, its top third read (at scroll 0 the thumb stands there)
      R.probe = await app.evalJs(PROBE('v'));
      await app.mouseMove(100, 700);
      await sleep(500);
      const strip = { x: 730, y: 200, width: 10, height: 1 };
      R.rest = await redAcross(app, strip);
      await app.mouseMove(736, 200);
      await sleep(700);
      R.hover = await redAcross(app, strip);
      // the drag: pressed 1 px inside the bar's inner edge, where a thin thumb paints nothing
      R.dragFrom = await app.evalJs(probeTop);
      await app.mouseDown(731, 190);
      for (let i = 1; i <= 8; i++) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 731, y: 190 + i * 15, button: 'left', buttons: 1, pointerType: 'mouse' }); await sleep(60); }
      await app.mouseUp(731, 310);
      await sleep(400);
      R.dragTo = await app.evalJs(probeTop);
      R.probeH = await app.evalJs(PROBE('h'));
      await app.mouseMove(100, 700);
      await sleep(500);
      R.restH = await redAcross(app, { x: 560, y: 540, width: 1, height: 10 });
      await app.evalJs("document.getElementById('st-probe')?.remove(); null");
      R.board = await visit(app, theme, 'st-board', '.board-canvas-wrap');
      if (R.board) R.bars.push(...(await app.evalJs(FIND)).map((b) => ({ ...b, scope: 'board' })));
      console.log(`SB-THIN READ ${theme}: rest ${R.rest} hover ${R.hover} sideways ${R.restH} drag ${R.dragFrom} -> ${R.dragTo}; opened ${q(R.opened)}; ` + R.bars.map((b) => `[${b.scope} ${b.axis} ${b.cls} box ${b.box} thumb ${b.thumb} track ${b.track} on ${b.ground}]`).join(' '));
    }
  });
} catch (err) { ok('the run reached its end', false, String((err && err.stack) || err).split('\n').slice(0, 3).join(' | ')); }

const thin = (n) => Number.isFinite(n) && n >= 1.8 && n <= 4.2;
for (const t of THEMES) {
  const R = read[t] || { bars: [], opened: {} };
  const page = R.bars.filter((b) => b.scope === 'page' && b.page && b.axis === 'v');
  const thick = R.bars.filter((b) => !thin(b.thumb));
  const drawn = R.bars.filter((b) => !b.trackOk);
  ok(`A1-${t} the page's thumb paints 2 to 4 px`, page.length > 0 && page.every((b) => thin(b.thumb)), page);
  ok(`A2-${t} every bar shown (the page, each menu open, a Board) paints its thumb 2 to 4 px: ${R.bars.length - thick.length}/${R.bars.length}`, R.bars.length > 0 && R.bars.some((b) => b.scope === 'board') && thick.length === 0, { thick: thick.slice(0, 8), board: R.board, opened: R.opened });
  ok(`A3-${t} no track is drawn (clear, or the ground's own colour): ${R.bars.length - drawn.length}/${R.bars.length}`, R.bars.length > 0 && drawn.length === 0, drawn.slice(0, 8));
  ok(`A4-${t} on screen, at rest, the thumb is 2 to 4 px wide`, R.rest >= 2 && R.rest <= 4, { rest: R.rest });
  ok(`A5-${t} on screen, with the pointer on it, the thumb is 5 to 7 px wide`, R.hover >= 5 && R.hover <= 7 && R.hover > R.rest, { rest: R.rest, hover: R.hover });
  ok(`A6-${t} on screen, a sideways bar at rest is 2 to 4 px tall`, R.restH >= 2 && R.restH <= 4, { restH: R.restH });
  ok(`A7-${t} it can still be dragged, from the clear part beside the thin thumb`, Number.isFinite(R.dragFrom) && Number.isFinite(R.dragTo) && R.dragTo - R.dragFrom > 100, { from: R.dragFrom, to: R.dragTo });
  ok(`A8-${t} the bar's box is the same 10 px it was`, !!R.probe && R.probe.box === 10 && !!R.probeH && R.probeH.box === 10, { v: R.probe, h: R.probeH });
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 1800)}`);
const EXPECTED = 24;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass
  ? `\nSCROLLBARS-THIN-DEC16 VERIFY: PASS (${checks.length} checks)`
  : `\nSCROLLBARS-THIN-DEC16 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
