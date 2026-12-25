// THE INK STUDIO 2.7, EXPORT, on the real Page (Fable, Dec 3, 4:22 am: "this sheet or the selection as a picture (PNG) or PDF, from Export at the tab's foot. Three papers: as shown · on white · no background").
// The downloads are caught at the app's own download seam (the blob it makes and the name it gives it) and the pictures are opened and read pixel by pixel.
//   E1  with nothing drawn no Export is offered (the tab shows no resting control); with ink it stands at the tab's foot, closed
//   E2  open: As shown, On white, No background, then PNG and PDF
//   E3  PNG as shown: her drawing's box at twice her size, the paper her page's colour, her ink on it
//   E4  On white: white paper; a rubbed gap is paper, not a hole
//   E5  No background: the paper and the rubbed gap are see-through, her ink is not
//   E6  PDF: a real PDF holding the picture, named .pdf
//   E7  with a selection only what she took goes out
//   E8  on a dark sheet "On white" paints the default ink dark
//   E9  exporting changes nothing: her strokes as they were, no new key in storage
//   E10 SVG (VISUAL 8.4, Fable, Dec 24): a real SVG, named .svg, that paints what the PNG paints (ink, rub, paper)
//   E11 and so do a circle and an arrow, the circle as a circle
// THE REAL APP, a real mouse. Run: node scripts/harness/visual-2-export.mjs   (from apps/desktop; dist-web built)
import fs from 'node:fs';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');
// Machina, Flux and Arbor (its theme id is 'plateau'); every theme's run reads back the theme the page wears
const THEMES = ['machina', 'flux', 'plateau'];

const PAGE = fs.readFileSync(new URL('./visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('./visual-ink/page-1a3.js', import.meta.url), 'utf8');
const checks = [];
let theme = '';
const ok = (called, pass, detail = '') => mark(`[${theme}] ${called}`, pass, detail);
const mark = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);

await withHarness(async (app) => {
  for (theme of THEMES) {
  const { press: tap, unreached } = presser(app, sleep);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(PAGE);
  await app.evalJs(PAGE3);
  const id = await run(app, "const id = await window.__vi3.buildPage('" + theme + "', 'The coat stayed on the seat.'); await window.__vi.sleep(1500); return id;");
  await run(app, 'await window.__vi3.inkOnPaper(); await window.__vi.sleep(900);');
  const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
  ok('T the page wears the theme asked for', worn === theme, { worn });
  // the downloads, caught where the app makes them: the blob and the name; nothing leaves the page
  await app.evalJs("(() => { window.__out = []; const made = new Map(); const was = URL.createObjectURL; URL.createObjectURL = (b) => { const u = was.call(URL, b); made.set(u, b); return u; }; const click = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__out.push({ name: this.download, blob: made.get(this.href) }); return; } return click.call(this); }; return true; })()");

  const strokes = () => run(app, `const e = window.__vi3.entry(${JSON.stringify(id)}); return (e && e.strokes) || [];`);
  const box = () => run(app, "const b = document.querySelector('.wz-ink-sheet').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height };");
  const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
  const drag = async (pts) => {
    await mouse('mousePressed', pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) await mouse('mouseMoved', p[0], p[1]);
    await mouse('mouseReleased', pts.at(-1)[0], pts.at(-1)[1]);
    await sleep(700);
  };
  const click = async (selector) => { const live = await run(app, `const e = document.querySelector(${JSON.stringify(selector)}); return !!e && !e.disabled;`); if (!live) { await sleep(600); return false; } return tap(selector, 600); };
  const foot = () => run(app, "const q = (s) => document.querySelector(s); const b = q('.wz-ink-export'); const studio = q('.wz-ink-studio'); return { there: !!b, word: b ? b.textContent.replace(/[▴▾]/g, '').trim() : null, off: b ? b.disabled : null, open: b ? b.getAttribute('aria-expanded') : null, below: !!(b && studio && b.getBoundingClientRect().top >= studio.getBoundingClientRect().bottom - 1), papers: [...document.querySelectorAll('.wz-ink-paper-choice')].map((e) => [e.textContent.trim(), e.getAttribute('aria-checked')]), kinds: [...document.querySelectorAll('.wz-ink-export-kind')].map((e) => e.textContent.trim()) };");
  // press a kind, wait for the download, and read it: a PNG is opened and sampled at the places asked (in the drawing's own px, from the picture's top-left)
  const take = async (paper, kind, at = []) => {
    await click(`.wz-ink-paper-choice[data-paper="${paper}"]`);
    const before = await app.evalJs('window.__out.length');
    await click(`.wz-ink-export-kind[data-kind="${kind}"]`);
    await app.waitFor(`window.__out.length > ${before}`, { label: `${paper} ${kind}`, timeout: 8000 }).catch(() => {});
    return run(app, `const o = window.__out[${before}]; if (!o || !o.blob) return null; const out = { name: o.name, type: o.blob.type, size: o.blob.size };
      if (${JSON.stringify(kind)} === 'svg') return out;
      if (${JSON.stringify(kind)} === 'pdf') { const t = new TextDecoder('latin1').decode(await o.blob.arrayBuffer()); return { ...out, head: t.slice(0, 7), image: t.includes('/Subtype /Image'), mask: t.includes('/SMask'), end: t.trimEnd().endsWith('%%EOF') }; }
      const bmp = await createImageBitmap(o.blob); const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height; const g = c.getContext('2d'); g.drawImage(bmp, 0, 0);
      const px = (x, y) => [...g.getImageData(Math.round(x), Math.round(y), 1, 1).data];
      // the darkest solid pixel in a column: her line, wherever the antialiasing put it
      const col = (x) => { const d = g.getImageData(Math.round(x), 0, 1, c.height).data; let best = null; for (let i = 0; i < d.length; i += 4) { const lum = (d[i] + d[i + 1] + d[i + 2]) / 3; if (d[i + 3] > 200 && (!best || lum < best.lum)) best = { lum, a: d[i + 3] }; } return best; };
      const solid = (x) => { const d = g.getImageData(Math.round(x), 0, 1, c.height).data; let most = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > most) most = d[i]; return most; };
      return { ...out, w: c.width, h: c.height, corner: px(2, 2), at: ${JSON.stringify(at)}.map((f) => ({ col: col(f * c.width), alpha: solid(f * c.width) })) };`);
  };

  const empty = await foot();

  const b = await box();
  const X = Math.round(b.x + b.w * 0.2), Y = Math.round(b.y + b.h * 0.4);
  await click('.wz-ink-size-up'); await click('.wz-ink-size-up'); await click('.wz-ink-size-up'); await click('.wz-ink-size-up');   // a line wide enough to sample
  await drag([[X, Y], [X + 100, Y], [X + 200, Y]]);                          // 0: a level line, 200 px
  await drag([[X, Y + 100], [X + 50, Y + 100], [X + 100, Y + 100]]);         // 1: a shorter one below
  await click('.wz-ink-eraser');
  await drag([[X + 150, Y - 40], [X + 150, Y], [X + 150, Y + 40]]);          // 2: a rub across the first line
  await click('.wz-ink-eraser');
  const base = await strokes();
  const keys = () => app.evalJs('Object.keys(localStorage).sort().join()');
  const keys0 = await keys();

  let f = await foot();
  ok('E1 no Export with nothing drawn; with ink it stands at the foot of the INK tab, closed', !empty.there && f.there && f.word === 'Export' && f.below && f.off === false && f.open === 'false', { empty: empty.there, f });

  await click('.wz-ink-export');
  f = await foot();
  // parked (INK, Dec 24, VISUAL 8.4: SVG is Export's third kind):
  // ok('E2 open: As shown (chosen), On white, No background, then PNG and PDF', f.off === false && f.open === 'true' && f.papers.map((p) => p[0]).join('|') === 'As shown|On white|No background' && f.papers[0][1] === 'true' && f.kinds.join('|') === 'PNG|PDF', f);
  ok('E2 open: As shown (chosen), On white, No background, then PNG, PDF and SVG', f.off === false && f.open === 'true' && f.papers.map((p) => p[0]).join('|') === 'As shown|On white|No background' && f.papers[0][1] === 'true' && f.kinds.join('|') === 'PNG|PDF|SVG', f);

  // the line runs 200 px and the picture adds the same margin each side: 0.25 is on the first line, the rub sits at 150 of 200
  const at = (width) => { const pad = (width / 2 - 200) / 2; return [(pad + 50) / (200 + 2 * pad), (pad + 150) / (200 + 2 * pad)]; };
  const probe = await take('white', 'png');
  const places = probe ? at(probe.w) : [0.25, 0.75];
  const shown = await take('shown', 'png', places);
  const paperColour = await run(app, "let e = document.querySelector('.wz-ink-sheet'); while (e) { const c = getComputedStyle(e).backgroundColor; const m = /rgba?\\(([^)]+)\\)/.exec(c); const p = m ? m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number) : null; if (p && (p.length < 4 || p[3] > 0)) return p.slice(0, 3); e = e.parentElement; } return [255, 255, 255];");
  const near = (px, rgb) => !!px && rgb.every((v, i) => Math.abs(px[i] - v) <= 2);
  ok('E3 PNG as shown: twice her size, her page\'s colour behind, her ink on it', !!shown && /^drawing-\d{4}-\d\d-\d\d\.png$/.test(shown.name) && shown.type === 'image/png' && shown.w >= 440 && shown.w <= 520 && shown.h >= 240 && shown.h <= 320 && near(shown.corner, paperColour) && shown.corner[3] === 255 && !!shown.at[0].col && shown.at[0].col.lum < 140, { shown, paperColour });

  const white = await take('white', 'png', places);
  const gapWhite = white && await run(app, `const o = window.__out.at(-1); const bmp = await createImageBitmap(o.blob); const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height; const g = c.getContext('2d'); g.drawImage(bmp, 0, 0); const d = g.getImageData(Math.round(${places[1]} * c.width), 0, 1, Math.round(c.height / 2)).data; let low = 255, clear = 0; for (let i = 0; i < d.length; i += 4) { low = Math.min(low, d[i], d[i + 1], d[i + 2]); if (d[i + 3] < 255) clear++; } return { low, clear };`);
  ok('E4 On white: white paper, and the rubbed gap is paper, not a hole', !!white && near(white.corner, [255, 255, 255]) && white.corner[3] === 255 && white.at[0].col.lum < 140 && !!gapWhite && gapWhite.low > 240 && gapWhite.clear === 0, { white, gapWhite });

  const clear = await take('clear', 'png', places);
  // (the column at the second place crosses only the rubbed line: the one below stops short of it)
  ok('E5 No background: the paper and the rubbed gap see-through, her ink not', !!clear && clear.corner[3] === 0 && clear.at[0].alpha > 200 && clear.at[1].alpha < 20, clear);

  const pdf = await take('white', 'pdf'), pdfClear = await take('clear', 'pdf');
  ok('E6 a real PDF holding the picture, named .pdf; the see-through one carries its mask', !!pdf && /\.pdf$/.test(pdf.name) && pdf.type === 'application/pdf' && pdf.head === '%PDF-1.' && pdf.image && pdf.end && !pdf.mask && !!pdfClear && pdfClear.mask, { pdf, pdfClear });

  await click('.wz-ink-select');
  await click('.wz-ink-shape[data-shape="box"]');
  await drag([[X - 30, Y + 70], [X + 60, Y + 100], [X + 140, Y + 130]]);     // takes line 1 only
  const picked = await run(app, "return Number(document.querySelector('.ink-sel-bar')?.dataset.count || 0);");
  const part = await take('white', 'png');
  ok('E7 with a selection only what she took goes out', picked === 1 && !!part && !!white && part.w < white.w - 150 && part.h < white.h - 150, { picked, part: part && [part.w, part.h], all: white && [white.w, white.h] });
  await click('.wz-ink-select');

  await app.evalJs("document.querySelector('.wz-ink-sheet').style.setProperty('--ink-on-paper', '#EEEEEE'); true");
  const dark = await take('white', 'png', places);
  await app.evalJs("document.querySelector('.wz-ink-sheet').style.removeProperty('--ink-on-paper'); true");
  ok('E8 on a dark sheet, On white paints the default ink dark', !!dark && near(dark.corner, [255, 255, 255]) && !!dark.at[0].col && dark.at[0].col.lum < 140, dark);

  ok('E9 exporting changes nothing: strokes as they were, no new key', JSON.stringify(await strokes()) === JSON.stringify(base) && base.length === 3 && (await keys()) === keys0, { n: base.length });
  // the two files of one drawing, painted at the same size and laid over each other: how many of the pixels differ by more than an edge's softness
  const against = async (paper) => {
    const png = await take(paper, 'png'), svg = await take(paper, 'svg');
    const got = png && svg && await run(app, `const o = window.__out, svgBlob = o.at(-1).blob, pngBlob = o.at(-2).blob; const text = await svgBlob.text(); const a = await createImageBitmap(pngBlob);
      const img = new Image(); img.src = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' })); await img.decode();
      const read = (src) => { const c = document.createElement('canvas'); c.width = a.width; c.height = a.height; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, 0, 0, c.width, c.height); return g.getImageData(0, 0, c.width, c.height).data; };
      const one = read(a), two = read(img); let differ = 0, inked = 0; for (let i = 0; i < one.length; i += 4) { const x = one[i] + one[i + 1] + one[i + 2], y = two[i] + two[i + 1] + two[i + 2]; if (x < 600) inked++; if (Math.abs(x - y) > 240) differ++; }
      return { differ: differ / (one.length / 4), inked: inked / (one.length / 4), size: [a.width, a.height], svg: [img.naturalWidth, img.naturalHeight], mask: text.includes('<mask '), ellipse: text.includes('<ellipse '), head: text.slice(0, 5) };`);
    return { png, svg, got };
  };
  const one = await against('white');
  ok('E10 SVG: a real SVG, named .svg, that paints what the PNG paints: her ink, the rub, the paper', !!one.svg && /^drawing-\d{4}-\d\d-\d\d\.svg$/.test(one.svg.name) && one.svg.type === 'image/svg+xml' && !!one.got && one.got.head === '<?xml' && one.got.mask && one.got.inked > 0.005 && one.got.differ < 0.004 && Math.abs(one.got.svg[0] * 2 - one.got.size[0]) <= 2, one);
  // the Studio stands open when the tab first opens, so it is pressed only if it is shut (pressed blind, it shut, no shape was taken up, and the two were drawn freehand)
  const openShapes = async () => {
    if (await app.evalJs("document.querySelector('.wz-ink-studio')?.getAttribute('aria-expanded') !== 'true'")) await click('.wz-ink-studio');
    if (await app.evalJs("document.querySelector('[data-ink-row=shapes]')?.getAttribute('aria-expanded') !== 'true'")) await click('[data-ink-row="shapes"]');
  };
  await openShapes();
  await click('[data-ink-row-body="shapes"] .wz-ink-form[data-form="circle"]');
  await drag([[X + 40, Y + 150], [X + 80, Y + 180], [X + 160, Y + 230]]);
  await openShapes();
  await click('[data-ink-row-body="shapes"] .wz-ink-form[data-form="arrow"]');
  await drag([[X + 200, Y + 220], [X + 240, Y + 180], [X + 300, Y + 130]]);
  const drawn = (await strokes()).slice(base.length).map((s) => s.shape?.kind ?? 'freehand').join();
  const two = await against('white');
  ok('E11 a circle and an arrow paint the same too, the circle as a circle', drawn === 'circle,arrow' && !!two.got && two.got.ellipse && two.got.inked > 0.005 && two.got.differ < 0.006, { drawn, got: two.got });
  ok('R every press landed on a control she can see and reach', unreached.length === 0, unreached);
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-2-EXPORT VERIFY: ${failed || checks.length < 39 ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed || checks.length < 39 ? 1 : 0);
