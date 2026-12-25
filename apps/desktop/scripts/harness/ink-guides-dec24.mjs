// GUIDES ON A SHEET (next-wave-4-brief-dec24.md, section 2), with a real mouse. The geometry is ink-guides-unit-dec24.mjs's.
//   N1  the Guides row stands under Arrange on a Sheet and nowhere else
//   N2  the ruler: a stroke begun beside it runs along it; one begun far from it is free
//   N3  Mirror: one stroke is two, across the middle, and one Undo takes both
//   N4  a grid with Snap: a box's corners stand on the crossings
//   N5  Perspective: a stroke set off toward a point runs straight at it
//   N6  Ghost is quiet on the first Sheet and shows the Sheet before on the second
//   N7  the guides are not in the drawing: nothing is kept but strokes, and leaving the Sheet takes them all
//   R   every press landed on a control she can see and reach
// THE REAL APP. Run: node scripts/harness/ink-guides-dec24.mjs   (from apps/desktop; dist-web built). Frames go to WS_FRAMES, or beside a hosted run's logs.
import fs from 'node:fs';
import path from 'node:path';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');
const THEMES = ['machina', 'plateau'];
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames-guides') : '');

const PAGE = fs.readFileSync(new URL('./visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('./visual-ink/page-1a3.js', import.meta.url), 'utf8');
const checks = [];
let theme = '';
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  [${theme}] ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);

await withHarness(async (app) => {
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  for (theme of THEMES) {
    const { press: tap, unreached } = presser(app, sleep);
    await app.goto('/');
    await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
    await app.emulateDpr(1, 1366, 768);
    await app.evalJs(PAGE); await app.evalJs(PAGE3);
    await run(app, `const id = await window.__vi3.buildPage(${JSON.stringify(theme)}, 'A page.'); await window.__vi.sleep(1500); return id;`);
    await run(app, 'await window.__vi3.inkOnPaper(); await window.__vi.sleep(600);');
    const studio = async (scope) => { if (await app.evalJs(`document.querySelector('${scope} .wz-ink-studio')?.getAttribute('aria-expanded') !== 'true'`)) await tap(`${scope} .wz-ink-studio`, 500); };
    await studio('.wz-sliver-panel');
    const onPage = await app.evalJs("document.querySelectorAll('[data-ink-row=guides]').length");
    const board = await run(app, 'if (document.activeElement) document.activeElement.blur(); const b = await window.__vi3.throughTheDoor(); await window.__vi.sleep(900); return b;');
    await tap('.wz-sliver-panel [data-ink-row="sheets"]');
    await tap('.wz-sliver-panel .wz-sheet-new[data-sheet="page"]', 1500);
    await studio('.wz-sheet-tools');
    // PARKED (INK, Dec 25: as above). As it stood, verbatim:
    //> const under = await app.evalJs("(() => { const b = document.querySelector('.wz-sheet-tools [data-ink-row=guides]'); const h = b?.previousElementSibling; return { row: !!b, over: h?.textContent ?? null }; })()");
    const under = await app.evalJs("(() => { const b = document.querySelector('.wz-sheet-tools [data-ink-row=guides]'); return { row: !!b, daily: !!b?.closest('.wz-ink-daily') }; })()");
    // PARKED (INK, Dec 25: the menus' piece N: the group word "Arrange" went; Guides stands with the rows under the face). As it stood, verbatim:
    //> ok('N1 the Guides row stands under Arrange on a Sheet and nowhere else', onPage === 0 && under.row && under.over === 'Arrange', { onPage, under });
    ok('N1 the Guides row stands with the rows under the face, above the Studio, on a Sheet and nowhere else', onPage === 0 && under.row && under.daily, { onPage, under });

    const boxes = () => run(app, `await new Promise((r) => setTimeout(r, 1500)); window.wrizoFlushNow(); const e = window.__vi3.entry(${JSON.stringify(board)}); return ((e && e.boxes) || []).filter((b) => !b.deletedAt && !b.purgedAt);`);
    const sheets = async () => (await boxes()).filter((b) => b.sheet);
    const strokes = async (n = 0) => (await sheets())[n]?.strokes || [];
    const spot = () => run(app, "const r = document.querySelector('.wz-sheet-pop .wz-sheet-draw').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height };");
    const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
    // places are the Sheet's own: both ways by its width, as strokes are kept
    const drag = async (pts) => { const r = await spot(), at = ([u, v]) => [r.x + u * r.w, r.y + v * r.w]; await mouse('mousePressed', ...at(pts[0])); for (const p of pts.slice(1)) await mouse('mouseMoved', ...at(p)); await mouse('mouseReleased', ...at(pts.at(-1))); await sleep(500); };
    const openGuides = async () => { await studio('.wz-sheet-tools'); if (await app.evalJs("document.querySelector('.wz-sheet-tools [data-ink-row=guides]')?.getAttribute('aria-expanded') !== 'true'")) await tap('.wz-sheet-tools [data-ink-row="guides"]', 600); };
    const act = async (id) => { await openGuides(); await tap(`.wz-sheet-tools [data-guide-act="${id}"]`, 500); };
    const wobble = (x0, y0, x1, y1) => [0, 0.2, 0.4, 0.6, 0.8, 1].map((t, i) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + (i % 2 ? 0.006 : -0.006)]);

    // N2: the ruler lies across the middle (v = 0.75 on a 2 by 3 sheet)
    await act('ruler');
    await frame(`${theme}-ruler`);
    await drag(wobble(0.25, 0.757, 0.75, 0.757));
    await drag(wobble(0.25, 0.3, 0.75, 0.3));
    const two = await strokes();
    const spread = (s) => Math.max(...s.points.map((p) => p.y)) - Math.min(...s.points.map((p) => p.y));
    ok('N2 a stroke begun beside the ruler runs along it; one begun far from it is free', two.length === 2 && spread(two[0]) < 0.002 && Math.abs(two[0].points[0].y - 0.75) < 0.002 && spread(two[1]) > 0.005, { n: two.length, a: two[0] && spread(two[0]), b: two[1] && spread(two[1]) });
    await act('ruler');

    // N3: mirror
    await act('mirror');
    await drag(wobble(0.1, 0.45, 0.3, 0.55));
    await frame(`${theme}-mirror`);
    const four = await strokes();
    const [a, b] = [four.at(-2), four.at(-1)];
    const twins = four.length === 4 && a.points.length === b.points.length && a.points.every((p, i) => Math.abs(p.x + b.points[i].x - 1) < 1e-6 && Math.abs(p.y - b.points[i].y) < 1e-6);
    await tap('.wz-sheet-pop .ink-undo', 900);
    const undone = (await strokes()).length;
    ok('N3 Mirror: one stroke is two across the middle, and one Undo takes both', twins && undone === 2, { n: four.length, undone });
    await act('mirror');

    // N4: the square grid with Snap (40 units on a 600-wide sheet): a box's corners stand on the crossings
    await act('square');
    await act('snap');
    await openGuides();
    await tap('.wz-sheet-tools [data-ink-row="guides"]', 500);
    await tap('.wz-sheet-tools [data-ink-row="shapes"]', 500);
    await tap('.wz-sheet-tools [data-ink-row-body="shapes"] .wz-ink-form[data-form="box"]', 500);
    await drag([[0.11, 0.93], [0.25, 1.0], [0.42, 1.13]]);
    await frame(`${theme}-grid`);
    const boxStroke = (await strokes()).at(-1);
    const onGrid = (v) => Math.abs(v * 15 - Math.round(v * 15)) < 1e-6;
    ok('N4 with Snap a box\'s corners stand on the grid\'s crossings', boxStroke?.shape?.kind === 'box' && [boxStroke.shape.a.x, boxStroke.shape.a.y, boxStroke.shape.b.x, boxStroke.shape.b.y].every(onGrid), boxStroke?.shape);
    await tap('.wz-sheet-tools .wz-ink-form[data-form="box"]', 500);
    await tap('.wz-sheet-tools [data-ink-row="shapes"]', 500);
    await act('square');

    // N5: one point, at the middle of the horizon (u 0.5, v 0.57)
    await act('p1');
    await frame(`${theme}-point`);
    await drag([[0.15, 1.2], [0.17, 1.164], [0.19, 1.134], [0.21, 1.09], [0.23, 1.053], [0.25, 1.02]]);
    const toward = (await strokes()).at(-1);
    const vp = { x: 0.5, y: 1.5 * 0.38 };
    const offRay = (s) => { const o = s.points[0], dx = vp.x - o.x, dy = vp.y - o.y, l = Math.hypot(dx, dy); return Math.max(...s.points.map((p) => Math.abs((p.x - o.x) * -dy / l + (p.y - o.y) * dx / l))); };
    ok('N5 a stroke set off toward the point runs straight at it', !!toward && toward.points.length > 3 && offRay(toward) < 0.002, { off: toward && offRay(toward) });
    await act('p1');

    // N6, N7: ghost is quiet on the first Sheet; nothing of a guide is kept; a second Sheet shows the one before
    await openGuides();
    const firstQuiet = await app.evalJs("document.querySelector('.wz-sheet-tools [data-guide-act=ghost]')?.disabled");
    await tap('.wz-sheet-tools [data-guide-act="mirror"]', 500);
    await tap('.wz-sheet-pop .board-popup-done', 900);
    const known = new Set(['points', 'tip', 'nib', 'ink', 'size', 'hex', 'alpha', 'press', 'shape']);
    const extra = (await strokes()).flatMap((s) => Object.keys(s).filter((k) => !known.has(k)));
    await tap('.wz-sliver-panel [data-ink-row="sheets"]');
    await tap('.wz-sliver-panel .wz-sheet-new[data-sheet="page"]', 1500);
    const bare = await app.evalJs("document.querySelectorAll('.wz-sheet-pop [data-guide]').length");
    await openGuides();
    const secondOpen = await app.evalJs("document.querySelector('.wz-sheet-tools [data-guide-act=ghost]')?.disabled === false");
    await tap('.wz-sheet-tools [data-guide-act="ghost"]', 900);
    await frame(`${theme}-ghost`);
    const ghost = await run(app, "const c = document.querySelector('.wz-guides-ghost'); if (!c) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 10) n++; return n;");
    ok('N6 Ghost is quiet on the first Sheet and shows the Sheet before on the second', firstQuiet === true && secondOpen === true && ghost > 100, { firstQuiet, secondOpen, ghost });
    ok('N7 nothing of a guide is kept on a stroke, and the next Sheet opens bare', extra.length === 0 && bare === 0, { extra, bare });
    await tap('.wz-sheet-pop .board-popup-done', 900);
    ok('R every press landed on a control she can see and reach', unreached.length === 0, unreached);
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nINK-GUIDES-DEC24 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
