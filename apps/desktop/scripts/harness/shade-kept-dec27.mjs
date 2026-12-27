// ARBOR'S SHADE IS MADE ONCE (Fable, Dec 27, 6:08 am: "make it once and keep it in this browser"). The leaves' shadow across the paper was drawn from its file and turned into a
// picture at every load. Nothing about the writer is in it.
//   S1  a first load draws it, and the copies on the page wear it
//   S2  the next load draws nothing and wears the kept picture
//   S3  a window of another size draws its own, once
// Arbor at 1366, the look of today. Run: node scripts/harness/shade-kept-dec27.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got)}`}`); };
// every picture drawn from an <img> onto a canvas as wide as the window (the shade is the one such)
const COUNT = `(() => { window.__shade = 0; const draw = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (src, ...rest) { if (src instanceof HTMLImageElement && this.canvas.width >= innerWidth) window.__shade += 1; return draw.call(this, src, ...rest); }; })()`;
const WORN = "[...document.querySelectorAll('[data-bitmap] .arbor2-pergola-drift')].filter((e) => /url\\(\"?blob:/.test(e.style.backgroundImage)).length";

await withHarness(async (app) => {
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: COUNT });
  await app.emulateDpr(1, 1366, 768); await app.goto('/'); await sleep(600);
  await app.evalJs("(async () => { localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); for (const k of await caches.keys()) await caches.delete(k); return true; })()");
  await app.evalJs("window.wrizoTheme.set('plateau'); window.wrizoCreateJournalPage({ id: 'sh', text: 'Shade on the page.', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");
  const load = async () => { await app.evalJs("window.__old = 1; location.hash = '#/page/sh'; null"); await app.reload(); await app.waitFor("!window.__old && !!document.querySelector('.forward-only-editor')", { label: 'the Page', timeout: 20000 }); await sleep(3000); return { drawn: await app.evalJs('window.__shade'), worn: await app.evalJs(WORN) }; };
  const one = await load();
  ok('S1 a first load draws the shade, and the copies on the page wear it', one.drawn >= 1 && one.worn >= 1, one);
  const two = await load();
  ok('S2 the next load draws nothing and wears the kept picture', two.drawn === 0 && two.worn >= 1, two);
  await app.emulateDpr(1, 1920, 1080); await sleep(600);
  const wide = await load();
  ok('S3 a window of another size draws its own', wide.drawn >= 1 && wide.worn >= 1, wide);
  return [];
});
console.log(fails ? `SHADE-KEPT VERIFY: FAIL - ${fails} of ${count}` : `SHADE-KEPT VERIFY: PASS - ${count} of ${count}`);
process.exit(fails ? 1 : 0);
