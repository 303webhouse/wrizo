// THE BRUSH LIBRARY ON THE SCREEN (Nick's yes of Nov 23; Fable, Dec 24, wave four, part 1). The mathematics are ink-brushes-unit-dec24.mjs's; this is her hand on the page.
//   L1  a page with none of the eleven loads none of the library; the Ink tab's first opening fetches it
//   L2  the Brushes row: fourteen brushes in five groups, each a stroke it made, each naming itself, no words on them
//   L3  each of the eleven draws: the stroke is kept with its word and nothing else new, and paints ink
//   L4  after a reload the drawing stands as it was, to the dot
//   L5  Export: the SVG takes the textured ones as pictures and says so in one line; it paints what the PNG paints
//   L6  four hundred mixed strokes open quickly (the time is printed; Nick's PC is the measure)
//   R   every press landed on a control she can see and reach
// THE REAL APP, a real mouse. Run: node scripts/harness/ink-brushes-dec24.mjs   (from apps/desktop; dist-web built). Frames go to WS_FRAMES, or beside a hosted run's logs.
import fs from 'node:fs';
import path from 'node:path';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');
const THEMES = ['machina', 'plateau'];
const NEW = ['fineliner', 'brushpen', 'flat', 'wash', 'airbrush', 'charcoal', 'crayon', 'dottone', 'hatching', 'broadnib', 'signpen'];
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames-brushes') : '');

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
    const id = await run(app, `const id = await window.__vi3.buildPage(${JSON.stringify(theme)}, 'The coat stayed on the seat.'); await window.__vi.sleep(1500); return id;`);
    const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
    ok('T the page wears the theme asked for', worn === theme, { worn });
    const fetched = () => app.evalJs("performance.getEntriesByType('resource').some((r) => /inkBrushes/.test(r.name))");
    const before = await fetched();
    await run(app, 'await window.__vi3.inkOnPaper(); await window.__vi.sleep(900);');
    await app.waitFor("performance.getEntriesByType('resource').some((r) => /inkBrushes/.test(r.name))", { label: 'the library', timeout: 8000 }).catch(() => {});
    ok('L1 a page with none of the eleven loads none of the library; the Ink tab fetches it', !before && (await fetched()), { before });

    const openBrushes = async () => {
      if (await app.evalJs("document.querySelector('.wz-ink-studio')?.getAttribute('aria-expanded') !== 'true'")) await tap('.wz-ink-studio', 500);
      if (await app.evalJs("document.querySelector('[data-ink-row=brushes]')?.getAttribute('aria-expanded') !== 'true'")) await tap('[data-ink-row="brushes"]', 700);
    };
    await openBrushes();
    const row = await run(app, `return [...document.querySelectorAll('.wz-ink-tip-group')].map((g) => [...g.querySelectorAll('.wz-ink-tip')].map((b) => { const c = b.querySelector('canvas'); let inked = 0; if (c) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) inked++; } return { kind: b.getAttribute('data-tip-kind'), name: b.getAttribute('aria-label'), words: b.textContent.trim(), inked }; }));`);
    await frame(`${theme}-brushes`);
    // a line between two groups only where they share a line: the first group of each line has its own line left of the cut
    const lines = await run(app, `const row = document.querySelector('.wz-ink-tips'), cut = row.getBoundingClientRect().left + 5; const g = [...row.querySelectorAll('.wz-ink-tip-group')].map((e) => { const r = e.getBoundingClientRect(); return { top: Math.round(r.top), left: r.left, shown: r.left >= cut - 0.5 }; }); return { first: g.filter((a) => !g.some((b) => b.top === a.top && b.left < a.left)).map((a) => a.shown), rest: g.filter((a) => g.some((b) => b.top === a.top && b.left < a.left)).map((a) => a.shown) };`);
    ok('L2b a little line stands between groups on one line, and none at the start or the end of a line', lines.first.every((v) => !v) && lines.rest.every((v) => v), lines);
    const flat = row.flat();
    ok('L2 fourteen brushes in five groups, each a stroke it made, named, no words', row.length === 5 && flat.length === 14 && flat.every((b) => b.name && !b.words && b.inked > 10), row.map((g) => g.map((b) => `${b.kind}:${b.inked}`)));

    const strokes = () => run(app, `const e = window.__vi3.entry(${JSON.stringify(id)}); return (e && e.strokes) || [];`);
    const box = await run(app, "const b = document.querySelector('.wz-ink-sheet').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height };");
    const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
    const drag = async (pts) => { await mouse('mousePressed', pts[0][0], pts[0][1]); for (const p of pts.slice(1)) await mouse('mouseMoved', p[0], p[1]); await mouse('mouseReleased', pts.at(-1)[0], pts.at(-1)[1]); await sleep(450); };
    // how many dots of her drawing's canvas are painted
    const inked = () => run(app, "const c = document.querySelector('canvas.ink-committed'); if (!c) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 10) n++; return n;");
    const drew = [];
    let i = 0;
    for (const tip of NEW) {
      await openBrushes();
      await tap(`.wz-ink-tip[data-tip-kind="${tip}"]`, 400);
      const x = box.x + box.w * (i % 2 ? 0.55 : 0.12), y = box.y + 90 + Math.floor(i / 2) * 70;
      const was = await inked();
      await drag([[x, y], [x + 40, y + 16], [x + 80, y], [x + 120, y + 16], [x + 180, y + 4]]);
      const s = (await strokes()).at(-1);
      drew.push({ tip, kept: s?.tip, extra: s ? Object.keys(s).filter((k) => !['points', 'tip', 'nib', 'ink', 'size', 'hex', 'alpha', 'press'].includes(k)) : null, more: (await inked()) - was });
      i += 1;
    }
    await frame(`${theme}-eleven`);
    ok('L3 each of the eleven draws, keeps its word and nothing else new, and paints ink', drew.length === 11 && drew.every((d) => d.kept === d.tip && d.extra.length === 0 && d.more > 30), drew);
    const painted = await inked();
    await app.reload();
    await app.waitFor("!!document.querySelector('canvas.ink-committed')", { label: 'the page again', timeout: 15000 });
    await sleep(2500);
    // the Front menu is shut after a reload and her page is wider without it (Fable, Dec 24, the L118 join): the menu is opened again, so the two counts are of one size of page, and Export below can be reached
    await app.evalJs(PAGE); await app.evalJs(PAGE3);
    await run(app, 'await window.__vi.openDrawer(); await window.__vi3.inkOnPaper(); await window.__vi.sleep(1200);');
    const again = await inked();
    ok('L4 after a reload the drawing stands as it was', Math.abs(again - painted) <= painted * 0.002 + 4, { painted, again });

    await app.evalJs(PAGE); await app.evalJs(PAGE3);
    await app.evalJs("(() => { window.__out = []; const made = new Map(); const was = URL.createObjectURL; URL.createObjectURL = (b) => { const u = was.call(URL, b); made.set(u, b); return u; }; const click = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__out.push({ name: this.download, blob: made.get(this.href) }); return; } return click.call(this); }; return true; })()");
    await run(app, 'await window.__vi3.inkOnPaper(); await window.__vi.sleep(900);');
    if (await app.evalJs("document.querySelector('.wz-ink-export')?.getAttribute('aria-expanded') !== 'true'")) await tap('.wz-ink-export', 700);
    const line = await app.evalJs("document.querySelector('[data-svg-pictures]')?.textContent ?? null");
    await tap('.wz-ink-paper-choice[data-paper="white"]', 400);
    await tap('.wz-ink-export-kind[data-kind="png"]', 1500);
    await tap('.wz-ink-export-kind[data-kind="svg"]', 2500);
    const two = await run(app, `const o = window.__out; if (o.length < 2) return null; const text = await o.at(-1).blob.text(); const a = await createImageBitmap(o.at(-2).blob);
      const img = new Image(); img.src = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' })); await img.decode();
      const read = (src) => { const c = document.createElement('canvas'); c.width = a.width; c.height = a.height; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, 0, 0, c.width, c.height); return g.getImageData(0, 0, c.width, c.height).data; };
      const one = read(a), other = read(img); let differ = 0; for (let i = 0; i < one.length; i += 4) if (Math.abs(one[i] + one[i + 1] + one[i + 2] - other[i] - other[i + 1] - other[i + 2]) > 240) differ++;
      return { differ: differ / (one.length / 4), images: (text.match(/<image /g) || []).length };`);
    ok('L5 SVG takes the textured ones as pictures, says so in one line, and paints what the PNG paints', line === 'In SVG, textured brushes go in as pictures.' && !!two && two.images === 7 && two.differ < 0.01, { line, two });

    // four hundred mixed strokes, seeded through the app's seam, and how long the page takes to paint them
    const took = await run(app, `
      const tips = ['pen', 'pencil', 'marker', ...${JSON.stringify(NEW)}];
      const strokes = Array.from({ length: 400 }, (_, i) => { const x = 0.05 + (i % 10) * 0.085, y = 0.05 + Math.floor(i / 10) * 0.03; return { tip: tips[i % tips.length], points: [{ x, y }, { x: x + 0.03, y: y + 0.01 }, { x: x + 0.06, y }] }; });
      window.wrizoPatchEntry(${JSON.stringify(id)}, { strokes }); window.wrizoFlushNow(); return strokes.length;`);
    await app.reload();
    await app.waitFor("!!document.querySelector('canvas.ink-committed')", { label: 'four hundred', timeout: 20000 });
    await sleep(2500);
    const ms = await run(app, `const I = performance.getEntriesByType('resource').length; const c = document.querySelector('canvas.ink-committed'); const t0 = performance.now(); window.dispatchEvent(new Event('resize')); document.documentElement.setAttribute('data-page', document.documentElement.getAttribute('data-page') || ''); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return Math.round(performance.now() - t0);`);
    console.log(`      [${theme}] four hundred mixed strokes repaint in ${ms} ms (this runner)`);
    ok('L6 four hundred mixed strokes open', took === 400 && ms < 1500, { ms });
    await frame(`${theme}-400`);
    ok('R every press landed on a control she can see and reach', unreached.length === 0, unreached);
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nINK-BRUSHES-DEC24 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
