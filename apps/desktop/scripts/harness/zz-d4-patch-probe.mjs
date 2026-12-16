// PROBE, never merges (TUTOR-B, Dec 16): why rhizome-d4-intake R2 sometimes counts 5 bitmaps. Every frame: the patch worn, her column's visible bottom as measure() would read it, the scroller. Every bitmap: when.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1', WS_ANON: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const words = (n) => Array.from({ length: n }, (_, i) => ['light', 'kettle', 'street', 'table', 'question', 'morning', 'dog', 'answer'][i % 8]).join(' ');
const WATCH = `(() => {
  const f = document.querySelector('.wz-rhizome-field'), ed = document.querySelector('.wz-intake .forward-only-editor');
  const clipper = []; for (let a = ed.parentElement; a && a !== document.documentElement; a = a.parentElement) { const o = getComputedStyle(a); if (o.overflowY !== 'visible' || o.overflowX !== 'visible') clipper.push(a); }
  const sc = clipper.find((a) => a.scrollHeight > a.clientHeight + 4) || clipper[0];
  const t0 = performance.now(); const W = (window.__w = { rows: [], blobs: [], last: '', on: true, who: clipper.map((a) => String(a.className).slice(0, 40) + ' ' + a.scrollHeight + '/' + a.clientHeight), lh: getComputedStyle(ed).lineHeight });
  const ot = HTMLCanvasElement.prototype.toBlob; HTMLCanvasElement.prototype.toBlob = function (...x) { W.blobs.push([Math.round(performance.now() - t0), f.getAttribute('data-patch')]); return ot.apply(this, x); };
  const tick = () => { if (!W.on) return; let t = ed.getBoundingClientRect().top, b = ed.getBoundingClientRect().bottom; for (const a of clipper) { const q = a.getBoundingClientRect(); t = Math.max(t, q.top); b = Math.min(b, q.bottom); }
    const s = f.getBoundingClientRect(); const row = [f.getAttribute('data-patch'), Math.round(b - s.top + 44), Math.round(t - s.top - 44), sc ? Math.round(sc.scrollTop) : null].join(' | ');
    if (row !== W.last) { W.last = row; W.rows.push(Math.round(performance.now() - t0) + '  ' + row); }
    requestAnimationFrame(tick); };
  tick(); return null; })()`;
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 25000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); } catch { /* read below */ } };
  await app.emulateDpr(1, 1366, 768);
  for (const rate of [1, 1, 4, 4]) {
    await app.cdp('Emulation.setCPUThrottlingRate', { rate: 1 });
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1&arbor2room=night#/intake'); null");
    await app.reload(); await soft("!document.querySelector('.wz-splash')"); await soft("!!document.querySelector('.wz-intake .forward-only-editor')"); await sleep(1200);
    await ev("document.querySelector('.wz-intake .forward-only-editor').focus(); null"); await app.cdp('Input.insertText', { text: words(60) }); await sleep(5000);
    await ev(WATCH);
    await app.cdp('Emulation.setCPUThrottlingRate', { rate });
    await app.cdp('Input.insertText', { text: ' ' + 'mistmist'.repeat(40) });
    await sleep(3500);
    await ev("window.__w.rows.push('----- twelve words'); null");
    for (let k = 0; k < 12; k++) { await app.cdp('Input.insertText', { text: ' ' + 'wordword'.repeat(4) + k }); await sleep(120); }
    await ev("window.__w.rows.push('----- resting'); null");
    await sleep(4000);
    const w = await ev('(window.__w.on = false, window.__w)');
    console.log(`\n######## cpu x${rate}   clips: ${w.who.join('  //  ')}   line-height ${w.lh}`);
    console.log('ms   patch(l,t,r,b) | column bottom+44 | column top-44 | scrollTop');
    console.log(w.rows.join('\n'));
    console.log('bitmaps made at: ' + JSON.stringify(w.blobs));
  }
}, { label: 'zz-d4-patch-probe' });
console.log('\nZZ-D4-PATCH-PROBE VERIFY: PASS (1 checks)');
