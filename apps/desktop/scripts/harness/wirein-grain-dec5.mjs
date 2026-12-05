// THE GRAIN IS NOT DRAWN IN WIRE IN (Fable, Dec 5, 4:21 am). The window's grain (body::before: a full-window overlay blend) was blended again under every key of Wire In.
// It goes there only: Draft, Minimal's Wire In, leaving Wire In, the vignette and Arbor keep what they had. The two pictures (without the grain, and with it forced back)
// are compared pixel by pixel: nothing she sees moves by more than 4 levels of 255, and a mutant (a grain ten times as strong) shows the comparison can fail.
// Run: node scripts/harness/wirein-grain-dec5.mjs (from apps/desktop; Actions or a box turn).
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { inflateSync } from 'node:zlib';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'wirein-grain');
mkdirSync(FRAMES, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  ' + String(detail).slice(0, 400) : ''}`); };

// 8-bit RGB / RGBA PNG to pixels
const png = (buf) => {
  let at = 8, w = 0, h = 0, type = 0; const idat = [];
  while (at < buf.length) { const len = buf.readUInt32BE(at), name = buf.toString('ascii', at + 4, at + 8), d = buf.subarray(at + 8, at + 8 + len); at += 12 + len;
    if (name === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); type = d[9]; if (d[8] !== 8 || (type !== 2 && type !== 6)) throw new Error('png kind ' + d[8] + '/' + type); }
    if (name === 'IDAT') idat.push(d); }
  const n = type === 6 ? 4 : 3, row = w * n, raw = inflateSync(Buffer.concat(idat)), px = Buffer.alloc(row * h);
  for (let y = 0; y < h; y += 1) {
    const f = raw[y * (row + 1)];
    for (let x = 0; x < row; x += 1) {
      const v = raw[y * (row + 1) + 1 + x], a = x >= n ? px[y * row + x - n] : 0, b = y ? px[(y - 1) * row + x] : 0, c = x >= n && y ? px[(y - 1) * row + x - n] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      px[y * row + x] = (v + (f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : f === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? b : c) : 0)) & 255;
    }
  }
  return { w, h, n, px };
};
const diff = (a, b) => {
  let any = 0, over3 = 0, max = 0;
  for (let i = 0; i < a.w * a.h; i += 1) { let d = 0; for (let k = 0; k < 3; k += 1) d = Math.max(d, Math.abs(a.px[i * a.n + k] - b.px[i * b.n + k])); if (d) any += 1; if (d > 3) over3 += 1; if (d > max) max = d; }
  const pct = (v) => ((100 * v) / (a.w * a.h)).toFixed(3) + '%';
  return { max, any: pct(any), over3: pct(over3) };
};

const VOCAB = 'the writer kept going past midnight and a quiet river ran under window of room where she had left her coat'.split(' ');
const TEXT = Array.from({ length: 40 }, (_, i) => Array.from({ length: 30 }, (__, j) => VOCAB[(i * 5 + j * 7) % VOCAB.length]).join(' ')).join('\n');
const ID = 'wg-page';
const GRAIN = "(() => { const c = getComputedStyle(document.body, '::before'); return { shown: c.display !== 'none' && c.content !== 'none' && c.backgroundImage.includes('feTurbulence'), blend: c.mixBlendMode, opacity: c.opacity, display: c.display }; })()";
const STOOD = "(() => { const r = document.documentElement; return { theme: r.getAttribute('data-theme'), jacked: r.hasAttribute('data-flux3-jacked'), minimal: r.hasAttribute('data-distraction-free'), room: r.getAttribute('data-arbor2-room'), editor: !!document.querySelector('.forward-only-editor'), vignette: getComputedStyle(document.body, '::after').boxShadow !== 'none' }; })()";

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const open = async ({ theme = 'flux', mode = 'journal', minimal = false, query = '' } = {}) => {
    await ev('location.hash = "#/"; true'); await sleep(300);
    await ev(`window.wrizoPrefs.set('distractionFree', { on: ${minimal} }); window.wrizoFlushNow(); localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-${ID}', '${mode}'); history.replaceState(null, '', '/${query}#/page/${ID}'); true`);
    await app.reload();
    await soft("!!document.querySelector('.mode-page') && !document.querySelector('.wz-splash')", 40000);
    if (theme === 'flux' && mode === 'journal') await soft("document.documentElement.hasAttribute('data-flux3-jacked')");
    await sleep(2000);
  };
  const key = async (k, code, vk) => { await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk }); };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','flux'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPrefs", { label: 'the seams', timeout: 20000 });
  await ev(`window.wrizoCreateJournalPage({ id: '${ID}', text: ${JSON.stringify(TEXT)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); true`);

  // WIRE IN, at the two sizes: the grain is gone, the vignette stands, and the picture is the same to 4 levels
  for (const [vw, vh] of [[1366, 768], [2560, 1440]]) {
    await app.emulateDpr(1, vw, vh);
    await open();
    const s = await ev(STOOD), g = await ev(GRAIN);
    ok(`W1 [${vw}] Wire In stands in Flux`, s.theme === 'flux' && s.jacked && !s.minimal && s.editor, JSON.stringify(s));
    ok(`W2 [${vw}] the window's grain is not drawn in Wire In`, !g.shown && g.display === 'none', JSON.stringify(g));
    ok(`W3 [${vw}] the vignette is as it was`, s.vignette);
    await app.mouseMove(vw - 8, vh - 8);
    await sleep(4000);
    await ev("(() => { const s = document.createElement('style'); s.textContent = '*, *::before, *::after{ animation:none !important; transition:none !important; caret-color:transparent !important } .flux-block-caret, .flux3-nudge, .flux3-exit-line, .flux3-leave-x, .flux3-prompt-btn, .flux3-burst, .flux3-pop{ visibility:hidden !important }'; document.head.appendChild(s); document.getAnimations().forEach((a) => a.cancel()); const t = document.createElement('style'); t.id = 'wg-take'; document.head.appendChild(t); return true; })()");
    await sleep(2500);
    const shot = async (name, css) => { await ev(`document.getElementById('wg-take').textContent = ${JSON.stringify(css)}; true`); await sleep(700); const bytes = Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'); if (name) writeFileSync(path.join(FRAMES, `${vw}-${name}.png`), bytes); return png(bytes); };
    const FORCED = 'html body::before{ display:block !important; }';
    const without = await shot('without-the-grain', 'html body::before{ display:none !important; }');
    const noise = diff(without, await shot(null, 'html body::before{ display:none !important; }'));
    const withIt = await shot('with-the-grain', FORCED);
    const forced = await ev(GRAIN);
    const d = diff(without, withIt);
    ok(`P1 [${vw}] with and without the grain, no pixel moves more than 4 of 255`, forced.shown && noise.max === 0 && d.max <= 4, `largest step ${d.max} | changed ${d.any}, by more than 3: ${d.over3} | the same picture twice: ${noise.max}`);
    const strong = diff(without, await shot(null, 'html body::before{ display:block !important; opacity:.5 !important; }'));
    ok(`P2 [${vw}] mutant: a grain ten times as strong is caught`, strong.max > 4, `largest step ${strong.max}`);
  }

  // leaving Wire In brings the grain back, without a reload
  await app.emulateDpr(1, 1366, 768);
  await open();
  await key('Escape', 'Escape', 27);
  const left = await soft("!document.documentElement.hasAttribute('data-flux3-jacked')", 8000);
  await sleep(800);
  const back = await ev(GRAIN);
  ok('L1 Esc leaves Wire In and the grain is back', left && back.shown && back.blend === 'overlay' && back.opacity === '0.05', JSON.stringify(back));

  // what keeps its grain
  await open({ mode: 'drafting' });
  let s = await ev(STOOD), g = await ev(GRAIN);
  ok('K1 Flux Draft keeps the grain', s.theme === 'flux' && !s.jacked && s.editor && g.shown, JSON.stringify([s, g]));
  await open({ minimal: true });
  s = await ev(STOOD); g = await ev(GRAIN);
  ok("K2 Minimal's Wire In is as it was: it keeps the grain", s.theme === 'flux' && s.jacked && s.minimal && g.shown, JSON.stringify([s, g]));
  for (const room of ['day']) {
    await open({ theme: 'plateau', query: `?arbor2=1&arbor2room=${room}` });
    s = await ev(STOOD); g = await ev(GRAIN);
    // Arbor draws a layer of its own there (arbor-v2.css), not this grain: it is read as still drawn
    ok(`K3 Arbor's Write, ${room} room, keeps its own layer over the window`, s.theme === 'plateau' && s.room === room && !s.jacked && s.editor && g.display !== 'none', JSON.stringify([s, g]));
  }
  await ev("window.wrizoPrefs.set('distractionFree', { on: false }); window.wrizoFlushNow(); true");
  console.log(`pictures: ${FRAMES}`);
  return [];
}); } catch (e) { ok('the run finished', false, String(e && e.stack || e).slice(0, 400)); }

const passed = checks.filter((c) => c.pass).length;
const all = passed === checks.length && checks.length >= 14;
console.log(`\nWIREIN-GRAIN-DEC5 VERIFY: ${all ? 'PASS' : 'FAIL'} (${passed}/${checks.length})`);
process.exit(all ? 0 : 1);
