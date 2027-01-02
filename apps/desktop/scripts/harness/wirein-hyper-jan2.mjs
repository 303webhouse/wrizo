// PAST THE SPEED OF LINES (Nick, Dec 21, 3:33 pm: "making the tunnel sort of blur out after a certain speed is reached ... a kind of hyperspeed mode where the individual lines are no longer distinguishable. It would be cool if
// you are in this hyper-zoned in mode that the reward flourish is especially cool, like you've just entered a trippy nebula in space"; Jan 2, 2027, 12:58 am; Fable). src/flux3/hyper/.
// Flux, Wire In, 1366 x 683, her first Page of the day; she writes 8 keys a second on a clock.
//   Y1  the quiet lane and the glow stand on her line, on the first line and on the fourth (they stood at 55% of the window while her line goes down from above the middle since Jan 1)
//   H1  slower than the top nothing of it shows; near the top the tunnel's own lines have given way and the picture is there
//   H2  a milestone reached in it opens a nebula, and it closes by itself while she writes on
//   H3  round her words it stays dark: her words stand at 12 to 1 or more on what lies behind her line, in the light and in the nebula
//   H4  she stops: within 8 s nothing of it is left and the tunnel's own lines stand as they did
//   H5  with less motion asked for, and in Minimal, there is none of it, however fast she writes
//   U   the numbers alone (flight.ts): no way is flown at rest; a nebula closes when she slows; two milestones are two nebulas
// Run: node scripts/harness/wirein-hyper-jan2.mjs (from apps/desktop, dist-web built; a software picture, so the fewest dots: window.__wrizoHyperKeep)
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..');
const { build } = createRequire(createRequire(path.join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
process.env.WS_WEBGL = '1'; process.env.WS_FLOURISH = '1'; process.env.WS_ARBOR2 = 'default'; process.env.WS_MACHINA2 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0, bad = 0; const WANT = 9;
const ok = (name, pass, detail) => { n += 1; if (!pass) bad += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };

// ---- the numbers alone ----
const made = await build({ entryPoints: [path.join(DESKTOP, 'src/flux3/hyper/flight.ts')], bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const { flight, hyperAt, HYPER } = await import('data:text/javascript;base64,' + Buffer.from(made.outputFiles[0].text).toString('base64'));
{
  const f = flight(), run = (sec, rate) => { if (rate !== undefined) f.rate(rate); for (let t = 0; t < sec; t += 1 / 60) f.step(1 / 60); };
  run(1, 3); const slow = f.sky.H; run(3, 8); const fast = f.sky.H; f.milestone(false); run(2.5); const open = f.sky.N, first = f.sky.S;
  run(0.2, 2); run(4.5, 0); const shut = f.sky.N, way = f.sky.F; run(3, 0); const still = f.done;
  ok('U1 slower than the top there is none of it; held near the top it is all there; a milestone opens the nebula; she slows and stops and it closes, and nothing is left to draw', hyperAt(5) === 0 && hyperAt(HYPER.full) === 1 && slow === 0 && fast > 0.98 && open > 0.95 && shut === 0 && still, { slow, fast, open, shut, way, still });
  run(4, 8); f.milestone(false); run(2.5); const second = f.sky.S; f.milestone(true); run(3); const same = f.sky.S; run(HYPER.goalSec + 4);
  ok('U2 the next milestone is another nebula; one that comes while it is open only lengthens it; at the top it closes by itself', first === 1 && second === 2 && same === 2 && f.sky.N === 0 && f.sky.H > 0.98, { first, second, same, n: f.sky.N });
}

const WORDS = 'the boats came in that evening and she counted them twice the way her mother had taught her and came up one short both times nobody on the quay had noticed they were busy with the ropes and the fish and with the small talk people make when they are glad to be home she put the book under her arm and walked down to the end of the pier where the light was going and waited there until the water turned from green to black ';
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__wrizoHyperKeep = 1;' });
  await app.emulateDpr(1, 1366, 683);
  await app.goto('/');
  const open = async (id, more = '') => {
    await ev(`localStorage.clear(); sessionStorage.clear(); for (const [k, v] of [['wrizo-first-run-complete','1'],['wrizo-splash-hold','50'],['wrizo-tutor-disclosure-seen','1'],['wrizo-tutor-disclosure-seen-version','4'],['wrizo-theme','flux'],['wrizo-mode-page-${id}','journal']]) localStorage.setItem(k, v); ${more} null`);
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoSetWritingGoal?.({ n: 250, unit: 'words' }); window.wrizoCreateJournalPage({ id: '${id}', text: '', createdAt: new Date().toISOString(), origin: 'loose', source: 'page' }); window.wrizoFlushNow(); history.replaceState(null, '', '/#/page/${id}'); null`);
    await app.reload(); await app.waitFor("!!document.querySelector('[data-flux3-corridor]') && !document.querySelector('.wz-splash')", { label: 'the tunnel', timeout: 30000 }); await sleep(4200);
    await ev("document.querySelector('.forward-only-editor').focus({ preventScroll: true }); null");
  };
  const LOOK = "(() => { const b = document.querySelector('[data-flux3-corridor]'); if (!b) return null; const a = b.getAnimations({ subtree: true }).find((x) => 'animationName' in x), c = b.querySelector('canvas'), w = b.querySelector('.flux3-cor-wire'); return { rate: a ? Math.round(a.playbackRate * 100) / 100 : null, shows: b.hasAttribute('data-hyper') && !!c && getComputedStyle(c).visibility === 'visible', nebula: b.hasAttribute('data-nebula'), lines: w ? Math.round(getComputedStyle(w).opacity * 100) / 100 : null, canvas: !!c }; })()";
  // where her line stands, and where the corridor thinks it stands
  const LINE = "(() => { const ed = document.querySelector('.forward-only-editor'), b = document.querySelector('[data-flux3-corridor]'), w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let t = null; for (let x = w.nextNode(); x; x = w.nextNode()) if (x.data.length) t = x; if (!t) return null; const r = document.createRange(); r.setStart(t, t.data.length - 1); r.setEnd(t, t.data.length); const q = [...r.getClientRects()].pop(), e = ed.getBoundingClientRect(); return { mid: Math.round(q.top + q.height / 2), lane: parseFloat(b.style.getPropertyValue('--cor-line-y')), right: q.right, end: e.right, top: q.top, high: q.height }; })()";
  let t0 = 0, sent = 0;
  const write = async (until, when = null) => { for (;;) { const t = (Date.now() - t0) / 1000; if (t >= until) return null; const due = Math.floor(t * 8); while (sent < due) { const c = WORDS[sent % WORDS.length]; await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: c, text: c, windowsVirtualKeyCode: 65 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: c, windowsVirtualKeyCode: 65 }); sent += 1; } if (when) { const l = await ev(LOOK); if (when(l)) return { ...l, t: Math.round(t * 10) / 10 }; } await sleep(25); } };
  const begin = () => { t0 = Date.now(); sent = 0; };
  // her words against the brightest dot of her line's own ground, right of her last letter
  const behind = async () => {
    const l = await ev(LINE), x = Math.ceil(l.right + 40), w = Math.floor(l.end - 8 - x); if (w < 40) return null;
    const shot = (await app.cdp('Page.captureScreenshot', { format: 'png', clip: { x, y: Math.round(l.top), width: w, height: Math.round(l.high), scale: 1 } })).data;
    return ev(`(async () => { const i = new Image(); i.src = 'data:image/png;base64,${shot}'; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data, f = (v) => { const y = v / 255; return y <= .03928 ? y / 12.92 : ((y + .055) / 1.055) ** 2.4; }, lum = (r, g, b) => .2126 * f(r) + .7152 * f(g) + .0722 * f(b); let top = 0; for (let k = 0; k < d.length; k += 4) top = Math.max(top, lum(d[k], d[k + 1], d[k + 2])); const s = getComputedStyle(document.querySelector('.forward-only-editor')).color.match(/[\\d.]+/g).map(Number); return Math.round((lum(...s) + .05) / (top + .05) * 10) / 10; })()`);
  };
  try {
    await open('hy-a'); begin();
    await write(5); const one = await ev(LINE), slow = await ev(LOOK);
    const fast = await write(24, (l) => l.rate >= 7.5 && l.shows && l.lines <= 0.1);
    const light = await behind();
    const nebula = await write(60, (l) => l.nebula); await write((Date.now() - t0) / 1000 + 3); const inIt = await behind();
    const shut = nebula && await write((Date.now() - t0) / 1000 + 45, (l) => !l.nebula && l.shows);
    const four = await ev(LINE);
    ok('Y1 the quiet lane and the glow stand on her line, on the first and further down', !!one && !!four && Math.abs(one.mid - one.lane) <= 12 && Math.abs(four.mid - four.lane) <= 12 && four.mid > one.mid + 20, { one, four });
    ok('H1 slower than the top nothing of it shows; near the top the tunnel\'s own lines have given way and the picture is there', slow.rate < 5 && !slow.shows && slow.lines === 1 && !!fast, { slow, fast });
    ok('H2 a milestone reached in it opens a nebula, and it closes by itself while she writes on', !!nebula && !!shut, { nebula, shut });
    ok('H3 her words stand at 12 to 1 or more on what lies behind her line, in the light and in the nebula', light >= 12 && inIt >= 12, { light, inIt });
    const stopped = Date.now(); let rest = null; while (Date.now() - stopped < 8000 && !rest) { await sleep(200); const l = await ev(LOOK); if (!l.shows && !l.nebula && l.rate === 0 && l.lines === 1) rest = { ...l, sec: Math.round((Date.now() - stopped) / 100) / 10 }; }
    ok('H4 she stops: within 8 s nothing of it is left and the tunnel\'s own lines stand as they did', !!rest, rest ?? await ev(LOOK));
    await open('hy-b'); await ev("window.wrizoPrefs.set('distractionFree', { on: true }); null"); await sleep(600); begin(); await write(17); const minimal = { ...(await ev(LOOK)), min: await ev("document.documentElement.hasAttribute('data-distraction-free')") };
    await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await open('hy-c'); begin(); await write(17); const calm = await ev(LOOK);
    ok('H5 with less motion asked for, and in Minimal, there is none of it', minimal.min && !minimal.canvas && !minimal.shows && !calm.canvas && !calm.shows, { minimal, calm });
  } catch (e) { ok('the run ended', false, String(e && e.stack || e).slice(0, 500)); }
}, { label: 'wirein-hyper-jan2' });
if (n !== WANT - 1 && n !== WANT) { bad += 1; console.log(`FAIL  ${n} lines, ${WANT - 1} expected`); }
console.log(`\nWIREIN-HYPER-JAN2 VERIFY: ${bad ? 'FAIL' : 'PASS'} - ${n - bad} of ${n}`);
process.exit(bad ? 1 : 0);
