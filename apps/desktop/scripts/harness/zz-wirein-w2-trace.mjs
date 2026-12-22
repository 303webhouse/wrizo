// VISUAL-B, Dec 21 (Fable 3:35 pm, item 1, W2): TRACE BEFORE MENDING. A PROBE: it prints, it asserts nothing, and it is never on a train.
// Nick: "the coded lines of text that vanish up are showing up too late, and there's a kind of skip that happens when a new line goes up. It should just smoothly scroll up but all the text should transform."
// Flux, Wire In (Free Write), 1366 x 768. She writes about 8 keys a second in six runs of 14 s with a 1 s breath between (a page of eight lines or more), then stops 2.5 s. Every animation frame it reads: the page's scroll position, how many lines the page holds,
// how many signal words stand, in which rows, the row holders' scale and opacity, and the compile log (when the compile ran and why it stopped). Then it finds each new line and says, in ms from the key that began it:
//   - when the line two above the caret was taken from the page's text (the page's clip hides every line older than two: it is instant),
//   - when signal first stood on that line,
//   - the largest one-frame jump of the page's scroll, and of any signal row's scale.
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const r1 = (v) => (v == null ? null : Math.round(v * 10) / 10);

const INSTRUMENT = `(() => { if (window.__w2) return; const W = window.__w2 = { frames: [], keys: [] };
  window.__wzVerifyCompile = true;
  addEventListener('keydown', () => W.keys.push(performance.now()), true);
  const loop = () => {
    const t = performance.now();
    const sc = document.querySelector('.mode-scroll'); const ed = document.querySelector('.forward-only-editor');
    const layer = document.querySelector('.flux3-compile');
    let lh = 0, lines = 0, caretTop = null;
    if (ed) { lh = parseFloat(getComputedStyle(ed).lineHeight) || 0; lines = lh ? Math.round(ed.offsetHeight / lh) : 0; }
    const rows = {}; let words = 0;
    if (layer) layer.querySelectorAll('.flux3-compile-row').forEach((h) => { const n = h.querySelectorAll('.flux3-compile-word').length; words += n; rows[h.dataset.row] = [n, Math.round(parseFloat((h.style.transform.match(/scale\\(([\\d.]+)\\)/) || [0, 0])[1]) * 1000) / 1000, Number(h.style.opacity)]; });
    const r = ed ? ed.getBoundingClientRect() : null;
    W.frames.push([t, sc ? sc.scrollTop : null, lines, words, rows, r ? Math.round(r.top * 10) / 10 : null]);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: INSTRUMENT });
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','flux'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'w2t', text: 'The tunnel waits for her.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); true`);
  await ev("localStorage.setItem('wrizo-mode-page-w2t', 'journal'); null");
  await ev("history.replaceState(null, '', '/#/page/w2t'); true");
  await app.reload();
  await soft("!!document.querySelector('[data-flux3-corridor]')");
  await soft("!document.querySelector('.wz-splash')");
  await sleep(4600);
  await ev("document.querySelector('.forward-only-editor').focus({ preventScroll: true }); true");
  const TEXT = 'the river ran under the window of the room where she had left her coat and the morning came in slow across the table while she kept on writing ';
  let ti = 0;
  const write = async (ms) => { const end = Date.now() + ms; while (Date.now() < end) { await app.typeKeys(TEXT[ti % TEXT.length]); ti += 1; await sleep(70); } };
  for (let seg = 0; seg < 6; seg += 1) { await write(14000); await sleep(1000); }
  await sleep(2500);
  const data = await ev('({ frames: window.__w2.frames, keys: window.__w2.keys, log: window.__wzCompileLog || [] })');
  const F = data.frames, K = data.keys;
  console.log(`TRACE frames ${F.length}, keys ${K.length}, compile log ${data.log.length}`);
  console.log('TRACE compile log: ' + J(data.log.map(([t, w]) => [Math.round(t), w])));
  // each new line: the first frame where the page holds one more line than before
  const lineAt = [];
  for (let i = 1; i < F.length; i += 1) if (F[i][2] > F[i - 1][2] && F[i - 1][2] > 0) lineAt.push(i);
  console.log(`TRACE new lines: ${lineAt.length}`);
  // every frame where the signal rows change at all (a compile drawing): what the rows were the frame before and what they are, per row: [words, scale, opacity]. A smooth glide would show many small steps; a jump shows one big one.
  const ev2 = [];
  for (let i = 1; i < F.length; i += 1) { const a = JSON.stringify(F[i - 1][4]), b = JSON.stringify(F[i][4]); if (a !== b) ev2.push(i); }
  console.log(`TRACE row-change frames: ${ev2.length}`);
  let shown = 0, bigScale = 0, bigOp = 0;
  for (const i of ev2) {
    const k = [...K].reverse().find((x) => x <= F[i][0]); const lastKey = k == null ? null : F[i][0] - k;
    let ds = 0, dop = 0; for (const [row, v] of Object.entries(F[i][4])) { const p = F[i - 1][4][row]; if (p) { ds = Math.max(ds, Math.abs(v[1] - p[1])); dop = Math.max(dop, Math.abs(v[2] - p[2])); } }
    bigScale = Math.max(bigScale, ds); bigOp = Math.max(bigOp, dop);
    if (shown < 10) { shown += 1; console.log(`TRACE row change at ${r1(F[i][0])} ms (last key ${r1(lastKey)} ms before): biggest scale step ${r1(ds * 1000) / 1000}, biggest opacity step ${r1(dop * 100) / 100}; before ${JSON.stringify(F[i - 1][4])} now ${JSON.stringify(F[i][4])}`); }
  }
  console.log(`TRACE biggest one-frame step of any row: scale ${r1(bigScale * 1000) / 1000}, opacity ${r1(bigOp * 100) / 100}`);
  // the longest stretch of steady writing (keys under 700 ms apart) in which the page gained a line but no row had changed since
  let lagMax = 0;
  for (const i of lineAt) { let j = i; while (j < F.length && !ev2.includes(j)) j += 1; if (j < F.length) lagMax = Math.max(lagMax, F[j][0] - F[i][0]); }
  console.log(`TRACE longest wait from a new line to the next row change: ${r1(lagMax)} ms`);
  let n = 0;
  for (const i of lineAt) {
    const t0 = F[i][0];
    const key = [...K].reverse().find((k) => k <= t0) ?? null;
    // the signal row that stands for the newly hidden line is the row with the highest number now; look for the first frame after t0 when the word count has grown
    const before = F[i - 1][3];
    let seen = null;
    for (let j = i; j < F.length && F[j][0] - t0 < 6000; j += 1) if (F[j][3] > before) { seen = F[j][0] - t0; break; }
    // the scroll's largest one-frame step in the 700 ms after the new line, and the biggest scale change of any row between frames
    let jump = 0, scaleJump = 0;
    for (let j = i; j < F.length && F[j][0] - t0 < 700; j += 1) {
      jump = Math.max(jump, Math.abs(F[j][1] - F[j - 1][1]));
      for (const [row, v] of Object.entries(F[j][4])) { const p = F[j - 1][4][row]; if (p) scaleJump = Math.max(scaleJump, Math.abs(v[1] - p[1])); }
    }
    n += 1;
    console.log(`TRACE line ${n}: page holds ${F[i][2]} lines at ${r1(t0)} ms (key ${key == null ? '?' : r1(t0 - key)} ms before); text two up hidden at once; signal on it after ${seen == null ? 'not within 6 s' : r1(seen) + ' ms'}; scroll's biggest frame step ${r1(jump)} px; biggest row scale step ${r1(scaleJump * 1000) / 1000}`);
  }
  // how long the signal was ABSENT while she wrote: frames with 2+ lines hidden and no signal at all
  let absent = 0, dt = 0;
  for (let i = 1; i < F.length; i += 1) { if (F[i][2] >= 4 && F[i][3] === 0) { absent += 1; dt += F[i][0] - F[i - 1][0]; } }
  console.log(`TRACE no signal at all on ${absent} frames (${r1(dt)} ms) while the page held 4 lines or more`);
  // the scroll's per-frame steps over the first long run, for the eye
  const first = lineAt[1] ?? lineAt[0];
  if (first != null) console.log('TRACE scroll steps around a line (ms from line, px): ' + J(F.slice(first - 2, first + 40).map((f, k) => [r1(f[0] - F[first][0]), r1(f[1])])));
  if (first != null) console.log('TRACE rows around the same line: ' + J(F.slice(first - 2, first + 60).filter((f, k) => k % 4 === 0).map((f) => [r1(f[0] - F[first][0]), f[3], f[4]])));
}); } catch (e) { console.log('HARNESS ERROR', e && e.stack || e); }
console.log('\nZZ-WIREIN-W2-TRACE VERIFY: PASS (a probe: it asserts nothing)');
process.exit(0);
