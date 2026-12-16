// VISUAL 1a.3 - INK WHERE THE PLAN SAYS (VISUAL's kit §3): a Board gets the whole tab; a Page in BUILD and EDIT the short set and the "Draw on a Board" door. The live defaults: this file lifts
// the driver's pins (reorg off, the old Arbor, Machina and Flux) before it loads the driver, because the surfaces it tests exist only in the reorg and the redesigns. Page side: visual-ink/page.js and page-1a3.js. Browserless: visual-1a3-unit.mjs.
//   C1-C2   a Page and a Board where she never opens INK load none of the ink code, and the Board gets no drawing layer
//   P1-P9   the Page: the INK tab in BUILD and EDIT only, only built rows, the door at Studio's foot, a stroke stored with her words untouched, every stage change puts the pen down
//   T1-T3   REAL KEYS: typing lands after drawing in BUILD, after the Board and back, and not one word is missing
//   D1      the door opens this Doc's Board with INK out; Back restores her caret and the Board stands beside the page WITH her drawing on it
//   B1-B8   the Board, in Machina, Arbor and Flux (stroke stored in the Board's strokes, no card made, painted, never taller than the Board, whole and unobstructed)
//   B9      a reload keeps the Board's drawing and paints it, with only the painter loaded
//   L1-L2   a Board whose entry goes away (deleted for good elsewhere) and then arrives while it is on screen never stops the page
// Run: node scripts/harness/visual-1a3.mjs   (from apps/desktop; dist-web built; needs a box turn on the PC)
import fs from 'node:fs';
// the live defaults, asked for before the driver reads them
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const PAGE = fs.readFileSync(new URL('./visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('./visual-ink/page-1a3.js', import.meta.url), 'utf8');
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const add = (list, tag = '') => { for (const c of list) ok(`${c.name}${tag}`, c.pass, c.detail); };

const boot = async (app, width = 1366, height = 768) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, width, height);
  await app.evalJs(PAGE);
  await app.evalJs(PAGE3);
};
const reloadHere = async (app, ready) => {
  await app.reload();
  await app.waitFor(`!!document.querySelector(${JSON.stringify(ready)})`, { label: 'after reload' });
  await sleep(1200);
  await app.evalJs(PAGE);
  await app.evalJs(PAGE3);
};
const newBoard = (app, name) => run(app, `location.hash = '#/'; await window.__vi.sleep(700); const b = window.wrizoCreateJournalPage({ pageType: 'board', text: ${JSON.stringify(name)}, boxes: [] }); window.wrizoFlushNow(); location.hash = '#/page/' + b.id; await window.__vi.sleep(2500); return b.id;`);
const caretToEnd = (app) => run(app, "const ed = document.querySelector('.forward-only-editor'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); getSelection().removeAllRanges(); getSelection().addRange(r);");
const stored = (app, id) => run(app, `const e = window.__vi3.entry(${JSON.stringify(id)}); return { text: e && e.text, strokes: (e && e.strokes || []).length };`);

await withHarness(async (app) => {
  const shot = async (name) => { const r = await app.cdp("Page.captureScreenshot", { format: "jpeg", quality: 45 }); console.log("FRAME " + name + " " + r.data); };
  const DIAG = "const b = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }; const q = (s) => document.querySelector(s); const sc = q('.mode-scroll'), sh = q('.wz-ink-sheet'), col = q('.mode-pagecol'); const e = window.__vi3.entry(ID); return JSON.stringify({ hash: location.hash, win: [innerWidth, innerHeight], doc: [document.documentElement.scrollWidth, document.documentElement.scrollHeight, document.documentElement.clientWidth], sheet: b(sh), sheetStyle: sh && sh.getAttribute('style'), pad: sh && getComputedStyle(sh).paddingTop, page: b(q('.mode-page')), host: b(q('.desk-frame-host')), stage: b(q('.desk-frame-stage')), scroll: b(sc), st: sc && [sc.scrollTop, sc.scrollHeight, sc.clientHeight], col: col && [col.getAttribute('style'), col.getAttributeNames().join()], canv: [...document.querySelectorAll('canvas')].map((c) => [c.className, c.width, c.height, b(c), window.__vi3.painted('.' + [...c.classList].join('.'))]), strokes: (e && e.strokes || []).map((s) => ({ ink: s.ink, n: s.points.length, p: s.points.slice(0, 4) })), paper: q('.mode-page') && q('.mode-page').getAttribute('data-instrument'), face: !!q('.wz-ink-face') });";
  for (const theme of ["machina", "flux", "machina"]) {
    await boot(app);
    const dark = await run(app, "window.wrizoThemePrefs.set({ page: 'dark' }); const id = await window.__vi3.buildPage(" + JSON.stringify(theme) + ", 'Words.'); window.wrizoThemePrefs.set({ page: 'dark' }); await window.__vi.sleep(2200); await window.__vi3.inkOnPaper(); return id;");
    const d = DIAG.replace("ID", JSON.stringify(dark));
    console.log(theme, "before", await run(app, d));
    await shot(theme + "-before");
    await app.penStroke(".wz-ink-sheet", [{ x: 0.3, y: 0.5 }, { x: 0.6, y: 0.5 }]);
    for (const ms of [900, 2500]) { await sleep(ms); console.log(theme, "after+" + ms, await run(app, d)); }
    await shot(theme + "-after");
    console.log(theme, "read", JSON.stringify(await run(app, "return window.__vi3.sheetInk(" + JSON.stringify(dark) + ", '.ink-committed');")));
  }
  return checks;
});
console.log("\nINK PROBE: FAIL (a probe: it always fails, so its lines are printed)");
process.exit(1);
