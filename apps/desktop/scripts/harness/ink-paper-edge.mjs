// INK REACHES THE PAPER'S EDGE (Nick's Nov 30 review §12: "Ink is no longer held to the text margins. It reaches the edge of the paper"; FIX job 3). Before
// this, the Page's ink surface was the text column: a press in a margin drew nothing and a stroke leaving the column was clipped at its edge. Her stored
// points keep their frame (x and y over the column's width, y from the text's start), so a margin point is simply x < 0, x > 1 or y < 0.
// Pen strokes are REAL (CDP pointerType pen); "seen" is read from REAL PIXELS (a screenshot of the spot changes when the ink canvases are hidden).
//
// Per run (theme, window), in Draft (the reorg gives Free Write no Ink tool):
//   H1  her stroke in the column is seen where its stored numbers put it
//   L1  a stroke wholly in the LEFT margin is saved (every x < 0), where the pen went      L2  and is seen there
//   R1  a stroke wholly in the RIGHT margin is saved (every x > 1)                          R2  and is seen there
//   T1  a stroke in the TOP margin, at the top of the page, is saved above the text and seen there
//   K1  the page's, the scroller's and the editor's rects are what they were before the first margin stroke, and her first stroke's numbers are unchanged
//   K2  a reload shows the margin strokes where they were drawn
//   S1  a press on the page's scrollbar draws nothing
//   S2  scrolled, a margin stroke moves with the text (seen at its new place, gone from the old)
//   F1  in Free Write (the Typewriter's zoom) the margin stroke is painted at its place (read from the paper layer: the Typewriter fades what is far from the writing line)
//   M0  back from Free Write, where the Front menu closes and the page may widen, the margin stroke is seen at its new place beside the column (read again from the page as it stands)
//   M1  with the pen down, a margin stroke armed by a double-click and dragged far left stops at the PAPER's edge
//
// Run (a box turn, or the Actions harness):  node apps/desktop/scripts/harness/ink-paper-edge.mjs
import fs from 'node:fs';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
const SHOTS = process.env.WS_SHOTS || '';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VOCAB = ['the', 'writer', 'kept', 'going', 'past', 'midnight', 'and', 'a', 'quiet', 'river', 'ran', 'under', 'window', 'of', 'room'];
const pageOf = (n) => Array.from({ length: Math.ceil(n / 14) }, (_, i) => Array.from({ length: 14 }, (_, k) => VOCAB[(i * 7 + k * 3) % VOCAB.length]).join(' ') + '.').join('\n');
const OLD = { points: [{ x: 0.2, y: 0.06 }, { x: 0.5, y: 0.06 }], tip: 'marker', nib: 'broad', ink: 'black' };

const GEOM = `(() => { const q = (s) => document.querySelector(s); const p = q('.mode-page'), sc = q('.mode-scroll'), sh = q('.wz-ink-sheet'), ed = q('.forward-only-editor'); if (!p || !sc || !sh || !ed) return null;
  const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const s = R(sh); const pt = parseFloat(getComputedStyle(sh).paddingTop) || 0; const oy = pt && sh.offsetWidth ? pt * (s.w / sh.offsetWidth) : 0;
  return { page: R(p), scroll: R(sc), sheet: s, ed: R(ed), oy, padT: (parseFloat(getComputedStyle(sc).paddingTop) || 0) * (sc.offsetWidth ? R(sc).w / sc.offsetWidth : 1), scrollTop: sc.scrollTop, bar: sc.offsetWidth - sc.clientWidth, k: sc.offsetWidth ? R(sc).w / sc.offsetWidth : 1 }; })()`;
const RECTS = "JSON.stringify(['.mode-page', '.mode-scroll', '.forward-only-editor'].map((s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r ? [r.left, r.top, r.width, r.height].map((n) => Math.round(n * 10) / 10) : null; }))";
const strokes = async (app, id) => { await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow(); null'); await sleep(350); return app.evalJs(`((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === '${id}') || {}).strokes || [])`); };
const toScreen = (g, pt) => ({ x: g.sheet.l + pt.x * g.sheet.w, y: g.sheet.t + g.oy + pt.y * g.sheet.w });
const toStored = (g, p) => ({ x: (p.x - g.sheet.l) / g.sheet.w, y: (p.y - g.sheet.t - g.oy) / g.sheet.w });

// is there ink on the screen at (x, y): the pixels there change when every ink canvas is hidden
async function seen(app, x, y) {
  const clip = async () => (await app.cdp('Page.captureScreenshot', { format: 'png', clip: { x: Math.round(x) - 4, y: Math.round(y) - 4, width: 8, height: 8, scale: 1 } })).data;
  const vis = (v) => app.evalJs(`document.querySelectorAll('canvas.ink-canvas, canvas.wz-ink-margins').forEach((c) => { c.style.visibility = '${v}'; }); null`);
  const shown = await clip(); await vis('hidden'); await sleep(250); const gone = await clip(); await vis(''); await sleep(250);
  return shown !== gone;
}
// a short pen stroke of 40 px, drawn level
async function pen(app, x, y, len = 24) {
  const ev = (type, px) => app.cdp('Input.dispatchMouseEvent', { type, x: px, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'pen', force: type === 'mouseReleased' ? 0 : 0.6 });
  await ev('mousePressed', x - len / 2);
  for (let i = 1; i <= 6; i += 1) await ev('mouseMoved', x - len / 2 + (len * i) / 6);
  await ev('mouseReleased', x + len / 2);
  await sleep(450);
}

async function open(app, { theme, mode, w, h }, id) {
  await app.emulateDpr(1, w, h);
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text: pageOf(900), createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page', strokes: [OLD] })}); window.wrizoFlushNow(); null`);
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
  await app.reload();
  await ready(app, mode);
}
async function ready(app, mode) {
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-ink-sheet')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await sleep(900);
  await app.evalJs(`document.querySelector('.reorg-top .desk-mode-tab[data-mode-key="${mode}"]')?.click(); null`);
  await sleep(900);
  await app.evalJs("(() => { const g = document.querySelector('.wz-sliver-grip'); if (g && g.getAttribute('aria-expanded') !== 'true') g.click(); return null; })()");
  await sleep(500);
  await app.evalJs("document.querySelector('#wz-sliver-tab-ink')?.click(); null");
  await app.waitFor("!!document.querySelector('.ink-committed[data-ink-permission=\"edit\"]')", { label: 'ink out', timeout: 8000 }).catch(() => {});
  await sleep(800);
  await app.evalJs("(() => { const sc = document.querySelector('.mode-scroll'); if (sc) sc.scrollTop = 0; return null; })()");
  await sleep(700);
}

const RUNS = [
  { theme: 'plateau', name: 'Arbor Draft 1920', mode: 'draft', w: 1920, h: 1080 },
  { theme: 'flux', name: 'Flux Draft 1366', mode: 'draft', w: 1366, h: 768 },
  { theme: 'machina', name: 'Machina Draft 1536', mode: 'draft', w: 1536, h: 706 },
];

await withHarness(async (app) => {
  let n = 0;
  for (const run of RUNS) {
    n += 1;
    const id = `ipe-${n}`;
    const on = (c) => `[${run.name}] ${c}`;
    await open(app, run, id);
    const g = await app.evalJs(GEOM);
    if (!g) { ok(on('the page opened with its ink sheet'), false); continue; }
    const rects = await app.evalJs(RECTS);
    const old = JSON.stringify((await strokes(app, id))[0]);
    const mid = toScreen(g, { x: 0.35, y: 0.06 });
    ok(on('H1 her stroke in the column is seen where its stored numbers put it'), await seen(app, mid.x, mid.y), { mid, g });

    const y = g.scroll.t + (g.scroll.b - g.scroll.t) * 0.5;
    const spot = { L: { x: g.page.l + (g.sheet.l - g.page.l) * 0.5, y }, R: { x: g.sheet.r + (g.page.r - g.sheet.r) * 0.45, y: y + 40 }, T: { x: g.sheet.l + g.sheet.w * 0.7, y: g.page.t + (g.scroll.t + g.padT - g.page.t) * 0.5 } };   // MOVED ON PURPOSE (Nick, Dec 16: the running sheet's top margin is the scroller's own padding, so it goes by with the words); was y: g.page.t + (g.scroll.t - g.page.t) * 0.5
    const drew = {};
    for (const key of ['L', 'R', 'T']) {
      const before = (await strokes(app, id)).length;
      await pen(app, spot[key].x, spot[key].y);
      const all = await strokes(app, id);
      drew[key] = all.length === before + 1 ? all[all.length - 1] : null;
    }
    const near = (s, at) => { if (!s) return false; const want = toStored(g, at); const m = s.points[Math.floor(s.points.length / 2)]; return Math.abs(m.x - want.x) * g.sheet.w < 14 && Math.abs(m.y - want.y) * g.sheet.w < 3; };
    if (SHOTS) fs.writeFileSync(path.join(SHOTS, `ink-edge-${n}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    ok(on('L1 a stroke wholly in the LEFT margin is saved (every x < 0), where the pen went'), !!drew.L && drew.L.points.every((p) => p.x < 0) && near(drew.L, spot.L), { spot: spot.L, got: drew.L && drew.L.points.slice(0, 3) });
    ok(on('L2 and it is seen there'), !!drew.L && await seen(app, spot.L.x, spot.L.y), spot.L);
    ok(on('R1 a stroke wholly in the RIGHT margin is saved (every x > 1)'), !!drew.R && drew.R.points.every((p) => p.x > 1) && near(drew.R, spot.R), { spot: spot.R, got: drew.R && drew.R.points.slice(0, 3) });
    ok(on('R2 and it is seen there'), !!drew.R && await seen(app, spot.R.x, spot.R.y), spot.R);
    ok(on('T1 a stroke in the TOP margin, at the top of the page, is saved above the text and seen there'), !!drew.T && drew.T.points.every((p) => p.y * g.sheet.w + g.oy < 0) && near(drew.T, spot.T) && await seen(app, spot.T.x, spot.T.y), { spot: spot.T, got: drew.T && drew.T.points.slice(0, 3) });
    ok(on('K1 the page\'s, the scroller\'s and the editor\'s rects are unchanged, and her first stroke\'s numbers are unchanged'), (await app.evalJs(RECTS)) === rects && JSON.stringify((await strokes(app, id))[0]) === old, { rects, now: await app.evalJs(RECTS) });

    await app.reload(); await ready(app, run.mode);
    ok(on('K2 a reload shows the margin strokes where they were drawn'), await seen(app, spot.L.x, spot.L.y) && await seen(app, spot.R.x, spot.R.y), { spot });

    // S1 and S2 are with the pen out; F1 goes to Free Write and back, which puts the pen down, so M1 moves what she drew
    const before = (await strokes(app, id)).length;
    const barAt = g.scroll.r - Math.max(2, (g.bar * g.k) / 2);
    await pen(app, barAt, y + 120, 2);
    ok(on('S1 a press on the page\'s scrollbar draws nothing'), (await strokes(app, id)).length === before, { barAt, bar: g.bar });

    await app.evalJs("document.querySelector('.mode-scroll').scrollTop = 90; null"); await sleep(600);
    const moved = await app.evalJs(GEOM);
    const dy = g.sheet.t - moved.sheet.t;
    ok(on('S2 scrolled, the left margin stroke moves with the text (seen at its new place, gone from the old)'), dy > 20 && await seen(app, spot.L.x, spot.L.y - dy) && !(await seen(app, spot.L.x, spot.L.y)), { dy, at: spot.L });
    await app.evalJs("document.querySelector('.mode-scroll').scrollTop = 0; null"); await sleep(600);

    // Free Write has no Ink tool, but her margin ink stands there too, in the Typewriter's zoom. The Typewriter fades whatever is far from the writing line (her words as much as her ink), so this reads
    // the paper layer's own pixels at the stroke's place beside the column, not the screen's.
    await app.evalJs("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"freewrite\"]')?.click(); null"); await sleep(1500);
    const freewrite = await app.evalJs("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"freewrite\"]')?.getAttribute('aria-selected') === 'true'");
    const at = drew.L && drew.L.points[Math.floor(drew.L.points.length / 2)];
    await app.evalJs("document.querySelector('.mode-scroll').scrollTop = 0; null"); await sleep(900);
    const f = await app.evalJs(GEOM);
    const where = f && at ? toScreen(f, at) : null;
    const painted = where ? await app.evalJs(`(() => { const c = document.querySelector('canvas.wz-ink-margins'); if (!c || c.style.display === 'none' || c.width < 2) return -1; const r = c.getBoundingClientRect(); const sx = c.width / r.width, sy = c.height / r.height;
      const x = Math.round((${where.x} - r.left) * sx), y = Math.round((${where.y} - r.top) * sy); if (x < 6 || y < 6 || x > c.width - 7 || y > c.height - 7) return -2; const d = c.getContext('2d').getImageData(x - 6, y - 6, 12, 12).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 24) n += 1; return n; })()`) : -3;
    ok(on('F1 in Free Write the left margin stroke is painted at its place beside her words (the Typewriter\'s own fade aside)'), freewrite && painted > 0 && where.x < f.sheet.l, { freewrite, painted, where, sheet: f && f.sheet, scrollTop: f && f.scrollTop });
    await app.evalJs("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')?.click(); null"); await sleep(1200);
    await app.evalJs("document.querySelector('.mode-scroll').scrollTop = 0; null"); await sleep(600);
    await app.waitFor("!!document.querySelector('.ink-committed[data-ink-permission=\"movable\"]')", { label: 'the pen down', timeout: 8000 }).catch(() => {});

    const all0 = await strokes(app, id);
    const li = all0.findIndex((s) => s.points.every((p) => p.x < 0));
    // The round trip leaves the Front menu closed. At 1600 px or less an open one narrows the page (Nick, Nov 30: it is now as wide as the Back), so the page may have grown since `g` and `spot`
    // were read, and her stroke stands elsewhere on the screen. PARKED (Dec 1), the press and the edge read from the first geometry:
    //   await app.doubleClick(spot.L.x, spot.L.y); await sleep(450);
    //   await app.mouseDown(spot.L.x, spot.L.y);
    //   for (let i = 1; i <= 10; i += 1) { await app.mouseMove(spot.L.x - (600 * i) / 10, spot.L.y); await sleep(16); }
    //   await app.mouseUp(spot.L.x - 600, spot.L.y); await sleep(800);
    //   const edge = (g.page.l - g.sheet.l) / g.sheet.w;
    // SUCCESSOR: both are read again from the page as it stands now, and the stroke must be seen there first.
    const g1 = await app.evalJs(GEOM);
    const here = li >= 0 ? toScreen(g1, all0[li].points[Math.floor(all0[li].points.length / 2)]) : spot.L;
    ok(on('M0 back in Draft the margin stroke is seen at its place on the page as it now stands, still beside the column'), li >= 0 && here.x < g1.sheet.l && here.x > g1.page.l && await seen(app, here.x, here.y), { here, was: spot.L, page: g1.page, sheet: g1.sheet });
    await app.doubleClick(here.x, here.y); await sleep(450);
    await app.mouseDown(here.x, here.y);
    for (let i = 1; i <= 10; i += 1) { await app.mouseMove(here.x - (600 * i) / 10, here.y); await sleep(16); }
    await app.mouseUp(here.x - 600, here.y); await sleep(800);
    const all1 = await strokes(app, id);
    const x0 = (s) => Math.min(...s.points.map((p) => p.x));
    const edge = (g1.page.l - g1.sheet.l) / g1.sheet.w;
    ok(on('M1 a margin stroke armed by a double-click and dragged far left stops at the PAPER\'s edge'), li >= 0 && !!all1[li] && all1.length === all0.length && x0(all1[li]) < x0(all0[li]) - 0.005 && x0(all1[li]) >= edge - 0.004 && x0(all1[li]) <= edge + 0.02,
      { edge, here, was: li >= 0 && x0(all0[li]), now: li >= 0 && all1[li] && x0(all1[li]), strokes: [all0.length, all1.length], permission: await app.evalJs("document.querySelector('.ink-committed')?.dataset.inkPermission") });
  }
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 900)}`);
const EXPECTED = 3 * 13;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass
  ? `\nINK-PAPER-EDGE VERIFY: PASS (${checks.length} checks)`
  : `\nINK-PAPER-EDGE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
