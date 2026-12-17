// A PHONE DRAWING, OPENED AT THE DESK (Fable, Dec 3, 7:51 am: "open one phone drawing on the desk and say what it shows"). The row is made as the phone makes it (mobile/addNote.ts journalPage): a Journal Page with no
// words, `strokes` with no tip, nib or ink, each point in PAGE WIDTHS. A phone's pad is about 2 widths tall (390 x 788), so the drawing here runs from y 0.1 to a foot line at y 1.9.
//   PSD-SHOWS  the desk's page for it paints the drawing
//   PSD-WHOLE  the whole of it is painted, foot line included, in the drawing's own proportions (nothing squashed, nothing cut off); the paper keeps an empty page's box
//   PSD-REACH  the foot line can be scrolled into view; a drawing that already fits (the sun alone) leaves nothing to scroll
// Frames: $RUNNER_TEMP/suite/mobile-b-frames/PHONE-SKETCH-desk-<size>-<top|foot>.png
// Run: node scripts/harness/phone-sketch-desk.mjs   (from apps/desktop; dist-web built; needs a box turn on the PC)
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';

const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-frames');
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// as the phone would send it: a house, a sun, and a line along the foot of the pad
const line = (...pts) => ({ points: pts.slice(1).flatMap((b, i) => Array.from({ length: 13 }, (_, k) => ({ x: Math.round((pts[i][0] + (b[0] - pts[i][0]) * k / 12) * 10000) / 10000, y: Math.round((pts[i][1] + (b[1] - pts[i][1]) * k / 12) * 10000) / 10000, p: 0.5 }))) });
const sun = { points: Array.from({ length: 33 }, (_, k) => ({ x: Math.round((0.78 + 0.09 * Math.cos(k / 32 * 2 * Math.PI)) * 10000) / 10000, y: Math.round((0.2 + 0.09 * Math.sin(k / 32 * 2 * Math.PI)) * 10000) / 10000, p: 0.5 })) };
const STROKES = [line([0.1, 0.55], [0.35, 0.3], [0.6, 0.55]), line([0.15, 0.55], [0.15, 0.95], [0.55, 0.95], [0.55, 0.55], [0.15, 0.55]), sun, line([0.05, 1.9], [0.95, 1.9])];
const WANT_SHAPE = (1.9 - 0.11) / (0.95 - 0.05);   // the drawing's height over its width (the sun's top is y 0.11)

/** What the committed ink canvas holds, in CSS px of the canvas: the box around every painted pixel. */
const INKED = `(() => {
  const c = document.querySelector('canvas.ink-committed');
  if (!c || c.width < 2) return null;
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  const r = c.getBoundingClientRect(), k = r.width ? c.width / r.width : 1;
  return { left: x0 / k, top: y0 / k, right: x1 / k, bottom: y1 / k, canvasW: Math.round(r.width), canvasH: Math.round(r.height) };
})()`;

const PAPER = "(() => { const r = document.querySelector('.mode-page')?.getBoundingClientRect(); return r ? [r.left, r.top, r.width, r.height].map(Math.round).join(',') : null; })()";
// MOVED ON PURPOSE (Nick, Dec 16: the running sheet scrolls to a Letter page's end by itself): what her DRAWING asks to scroll is read with the sheet's own length at 0. As it stood, verbatim:
//   const SPARE = "(() => { const s = document.querySelector('.mode-scroll'); return s ? s.scrollHeight - s.clientHeight : null; })()";
const SPARE = "(() => { const s = document.querySelector('.mode-scroll'); if (!s) return null; const c = s.closest('.mode-pagecol'), was = c ? c.style.getPropertyValue('--wz-sheet-h') : ''; if (c) c.style.setProperty('--wz-sheet-h', '0px'); const n = s.scrollHeight - s.clientHeight; if (c) { if (was) c.style.setProperty('--wz-sheet-h', was); else c.style.removeProperty('--wz-sheet-h'); } return n; })()";

mkdirSync(FRAMES, { recursive: true });

await withHarness(async (app) => {
  const shot = async (name) => writeFileSync(path.join(FRAMES, `PHONE-SKETCH-desk-${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  for (const [w, h] of [[1366, 768], [1920, 1080]]) {
    const size = `${w}x${h}`;
    await app.goto('/');
    await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
    await app.emulateDpr(1, w, h);
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });   // nothing is read or framed under the opening drawing
    const make = (strokes) => app.evalJs(`(() => { const id = window.wrizoCreateJournalPage().id; window.wrizoPatchEntry(id, { text: '', strokes: ${JSON.stringify(strokes)} }); return id; })()`);
    const fits = await make([sun]);
    await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(fits)}`);
    await app.waitFor("!!document.querySelector('canvas.ink-committed') && !document.querySelector('.wz-splash')", { label: 'the page whose drawing fits', timeout: 15000 });
    await sleep(2000);
    const small = { paper: await app.evalJs(PAPER), spare: await app.evalJs(SPARE) };
    await app.evalJs("location.hash = '#/'");
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk between pages' });
    const id = await make(STROKES);
    await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(id)}`);
    await app.waitFor("!!document.querySelector('canvas.ink-committed')", { label: 'the page' });
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone over the page', timeout: 15000 });
    await sleep(2000);
    const sheet = await app.evalJs("(() => { const c = document.querySelector('canvas.ink-committed'), s = document.querySelector('.mode-scroll'); const p = c && c.parentElement; return p && s ? { sheetH: Math.round(p.getBoundingClientRect().height), seen: s.clientHeight, scrollH: s.scrollHeight } : null; })()");
    const at = await app.evalJs(INKED);
    const mode = await app.evalJs("document.querySelector('.desk-mode-tab[aria-selected=\"true\"], .desk-mode-tab[aria-pressed=\"true\"]')?.getAttribute('data-mode-key') ?? null");
    await shot(`${size}-top`);
    ok(`PSD-SHOWS [${size}] the desk's page for a phone drawing paints it`, !!at, { at, mode, sheet });
    const shape = at ? (at.bottom - at.top) / (at.right - at.left) : 0;
    ok(`PSD-WHOLE [${size}] the whole drawing is painted, foot line included, in its own proportions`, !!at && Math.abs(shape - WANT_SHAPE) < 0.05 && !!small.paper && await app.evalJs(PAPER) === small.paper, { shape: Math.round(shape * 100) / 100, want: Math.round(WANT_SHAPE * 100) / 100, at, paper: await app.evalJs(PAPER), emptyPaper: small.paper });
    // scroll the page to its end and see whether the foot line is on screen
    await app.evalJs("(() => { const s = document.querySelector('.mode-scroll'); if (s) s.scrollTop = s.scrollHeight; window.scrollTo(0, document.documentElement.scrollHeight); })()");
    await sleep(800);
    const foot = await app.evalJs(`(() => { const c = document.querySelector('canvas.ink-committed'); const s = document.querySelector('.mode-scroll'); const at = ${INKED}; if (!c || !s || !at) return null; const r = c.getBoundingClientRect(), v = s.getBoundingClientRect(); const y = r.top + at.bottom; return { y: Math.round(y), top: Math.round(v.top), bottom: Math.round(Math.min(v.bottom, window.innerHeight)), scrollable: s.scrollHeight - s.clientHeight }; })()`);
    await shot(`${size}-foot`);
    ok(`PSD-REACH [${size}] the foot line can be scrolled into view`, !!foot && !!at && Math.abs((at.bottom - at.top) / (at.right - at.left) - WANT_SHAPE) < 0.05 && foot.y >= foot.top && foot.y <= foot.bottom && small.spare === 0, { foot, spareWhenItFits: small.spare });
  }
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${c.detail}]`);
const bad = checks.filter((c) => !c.pass);
console.log(checks.length && !bad.length ? `\nPHONE-SKETCH-DESK VERIFY: PASS (${checks.length} checks)` : `\nPHONE-SKETCH-DESK VERIFY: FAIL - ${bad.length}/${checks.length} failed`);
process.exit(checks.length && !bad.length ? 0 : 1);
