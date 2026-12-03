// VISUAL 1b - THE TYPING MEASURE ON A PAGE THAT HOLDS PEN STROKES (Fable, Dec 3, 2:42 am: "drawing with the pen tips must cost typing nothing: one typing run on a page that holds pen strokes, beside main").
// A MEASURE, not a budget: it prints the numbers for one tree, and the verdict says only that the measure was really taken. Run it on the tip and on main in the same quiet window and compare. It uses nothing of the
// tip's, so the same file runs on both: main paints the same stored strokes flat, the tip paints them by how hard she pressed.
//
// WORK   the input event's task: from the first listener (window, capture) to the next task
// PAINT  from the same instant to the second animation frame after it: the key on screen
// DRAWS  how many times anything was filled, stroked or cleared on an ink canvas while she typed (0 = her keys repaint no ink)
//
// Machina, Draft, ?reorg=1, 1366x768, a Journal Page of her words with 300 pen strokes of 40 points each, seeded through the app's own seams; real keys at the end of her text.
// Run (apps/desktop, dist-web built; a box turn, or advisory on Actions): node scripts/harness/visual-1b-pen-typing.mjs
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const KEYS = 120, ENTERS = 10, STROKES = 300, POINTS = 40;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const pct = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : NaN; };
const ms = (x) => (Number.isFinite(x) ? x.toFixed(1) : 'n/a');

const SENTENCE = 'The coat stayed on the seat while the last train of the night pulled out and left the platform to the rain. ';
const WORDS = Array.from({ length: 6 }, () => SENTENCE.repeat(3).trim()).join('\n\n');
// short waving lines in rows and columns over the paper, pressure rising and falling along each
const strokes = Array.from({ length: STROKES }, (_, i) => {
  const x0 = 0.04 + (i % 10) * 0.092, y0 = 0.03 + Math.floor(i / 10) * 0.036;
  return {
    tip: i % 2 ? 'pen' : 'pencil',
    press: true,
    points: Array.from({ length: POINTS }, (_, k) => ({ x: +(x0 + (k / POINTS) * 0.08).toFixed(5), y: +(y0 + Math.sin(k / 3) * 0.008).toFixed(5), p: +(0.15 + 0.8 * Math.abs(Math.sin(k / 7 + i))).toFixed(2) })),
  };
});

let report = null;
await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','machina');");
  await app.evalJs("history.replaceState(null, '', '/?reorg=1#/'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});

  const id = 'vb-pen-typing';
  await app.evalJs(`(() => { const W = window; W.wrizoCreateJournalPage({ id: ${q(id)}, text: ${q(WORDS)}, origin: 'journal', source: 'page', createdAt: new Date().toISOString() }); W.wrizoPatchEntry(${q(id)}, { strokes: ${JSON.stringify(strokes)} }); W.wrizoFlushNow(); return true; })()`);
  await app.evalJs(`location.hash = '#/page/${id}'`);
  await app.waitFor("!!document.querySelector('.desk-mode-tab[data-mode-key=\"draft\"]')", { label: 'the Page', timeout: 30000 });
  await sleep(800);
  await app.evalJs("document.querySelector('.desk-mode-tab[data-mode-key=\"draft\"]').click()");
  await sleep(2000);

  const seeded = await app.evalJs(`(() => { const e = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((x) => x.id === ${q(id)}); return e ? (e.strokes || []).length : -1; })()`);
  const inked = await app.evalJs("(() => { const c = document.querySelector('canvas.ink-committed'); if (!c || c.width < 100) return { w: c ? c.width : 0, h: c ? c.height : 0, lit: 0 }; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let lit = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) lit++; return { w: c.width, h: c.height, lit }; })()");

  const ready = await app.evalJs("(() => { const all = [...document.querySelectorAll('.mode-page [contenteditable=\"true\"], .mode-page textarea')].filter((e) => e.offsetParent !== null); const el = all[0]; if (!el) return null; window.__pt_el = el; el.focus(); if (el.tagName === 'TEXTAREA') { el.setSelectionRange(el.value.length, el.value.length); } else { const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } return { tag: el.tagName, cls: el.className }; })()");
  if (!ready) { report = { seeded, inked, error: 'no editor on the Page' }; return []; }
  await sleep(1200);

  await app.evalJs(`(() => {
    const st = window.__pt = { work: [], paint: [], draws: 0 };
    const P = CanvasRenderingContext2D.prototype;
    for (const name of ['fill', 'stroke', 'clearRect', 'drawImage']) { const was = P[name]; P[name] = function (...a) { if (/ink/.test(String(this.canvas.className))) st.draws++; return was.apply(this, a); }; }
    const ch = new MessageChannel(); let t0 = 0;
    ch.port1.onmessage = () => { st.work.push(performance.now() - t0); };
    window.addEventListener('input', () => { const t = performance.now(); t0 = t; ch.port2.postMessage(0); requestAnimationFrame(() => requestAnimationFrame(() => { st.paint.push(performance.now() - t); })); }, true);
    return true;
  })()`);

  const length = () => app.evalJs("(() => { const e = window.__pt_el; return (e.tagName === 'TEXTAREA' ? e.value : e.textContent).replace(/\\n/g, '').length; })()");
  const before = await length();
  for (let k = 0; k < KEYS; k++) {
    const ch = k % 6 === 5 ? ' ' : 'abcdefghij'[k % 10];
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch, unmodifiedText: ch });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch });
    await app.waitFor(`window.__pt.paint.length > ${k}`, { label: `key ${k}`, timeout: 15000 }).catch(() => {});
  }
  await sleep(1500);   // past the save, so a repaint it caused would be counted
  const typed = await app.evalJs('({ work: window.__pt.work.slice(), paint: window.__pt.paint.slice(), draws: window.__pt.draws })');
  const landed = (await length()) - before;

  // new lines make the page grow: say apart what that repaints
  const heightBefore = await app.evalJs("document.querySelector('.wz-ink-sheet')?.getBoundingClientRect().height || 0");
  for (let k = 0; k < ENTERS; k++) {
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13, text: '\r', unmodifiedText: '\r' });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 });
    await sleep(120);
  }
  await sleep(1500);
  const enterDraws = (await app.evalJs('window.__pt.draws')) - typed.draws;
  const heightAfter = await app.evalJs("document.querySelector('.wz-ink-sheet')?.getBoundingClientRect().height || 0");
  report = { seeded, inked, editor: ready, landed, ...typed, enterDraws, grew: Math.round(heightAfter - heightBefore) };
  return [];
});

const r = report ?? {};
const good = !r.error && r.seeded === STROKES && r.inked?.lit > 1000 && r.landed === KEYS && r.work?.length >= KEYS && r.paint?.length >= KEYS;
console.log(`PEN-TYPING: strokes on the Page ${r.seeded}/${STROKES}, ink canvas ${r.inked?.w}x${r.inked?.h} (${r.inked?.lit} inked px), editor ${r.editor?.tag}.${r.editor?.cls}, keys landed ${r.landed}/${KEYS}, timed ${r.work?.length ?? 0}/${r.paint?.length ?? 0}${r.error ? `, ${r.error}` : ''}`);
if (r.work?.length) console.log(`PEN-TYPING: WORK ms  median ${ms(pct(r.work, 0.5))}  p95 ${ms(pct(r.work, 0.95))}  max ${ms(Math.max(...r.work))}`);
if (r.paint?.length) console.log(`PEN-TYPING: PAINT ms median ${ms(pct(r.paint, 0.5))}  p95 ${ms(pct(r.paint, 0.95))}  max ${ms(Math.max(...r.paint))}`);
console.log(`PEN-TYPING: DRAWS on ink canvases while typing ${r.draws}; over ${ENTERS} new lines ${r.enterDraws} (the sheet grew ${r.grew}px)`);
console.log(good ? '\nVISUAL-1B-PEN-TYPING VERIFY: PASS (the measure was taken; compare the numbers against main)' : '\nVISUAL-1B-PEN-TYPING VERIFY: FAIL - the measure was not taken');
process.exit(good ? 0 : 1);
