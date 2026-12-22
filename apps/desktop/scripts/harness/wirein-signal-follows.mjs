// W2 (Nick's Flux review, Dec 21, 3:33 pm: "the coded lines of text that vanish up are showing up too late, and there's a kind of skip that happens when a new line goes up. It should just
// smoothly scroll up but all the text should transform."; Fable 3:35 pm item 1: trace before mending). THE SIGNAL FOLLOWS EVERY NEW LINE, AND EVERY ROW MOVES BY A TRANSITION, NOT A JUMP.
// The trace (Actions run 51071444532, probe `zz-wirein-w2-trace.mjs`): while she wrote at 8 keys a second the signal for a line that went up did not draw until a breath of 0.7 s, so for as long as she kept
// writing a line had no signal (7 s with none standing on a page of four lines or more; 23.6 s the longest wait from a new line to the next change), and on the breath the whole block stepped at once
// (a row's scale falls 0.075 and its opacity 0.15 in one frame, and the new line pops in).
// Flux, Wire In (Free Write), 1366 x 768. She writes about 9 keys a second for 105 s with a breath of 0.9 s only every 25 s (a key every 110 ms), so a compile made at the new line is the only way a signal can follow it; a frame reader (once an
// animation frame) reads the page's line count and, for each signal row, its COMPUTED scale and opacity (a transition shows its in-between values) keyed by the line's own place.
//   S1  the page grows by at least 4 lines past the fifth (so there are new lines to judge): the run is long enough
//   S2  for every new line after the fifth, signal for it is on the screen within 250 ms of the line going up (the page's clip hides its text at once; the signal comes in the same frames)
//   S3  no signal row changes its scale faster than 0.0025 a millisecond or its opacity faster than 0.005 (a frame: 0.04 and 0.08; the old rows ease up the page; none jumps)
//   S4  the signal for a new line starts at the page text's own size (scale 0.96 or more) and eases to its row's size: it grows out of the text it replaced
//   S6  cost: the frame a new line goes up in is not a long frame: at most 40 ms from the frame before it (the signal's own building is in that frame, after the layout and before the paint)
//   S5  reduced motion (a second, shorter run): the rows are placed at once (no transition on a row), and they still draw
//   MUT the judges go RED on the trace's own shape (a line with no signal for 3 s; a row that steps 0.075 in a frame) and pass a followed, eased run
// Run: node scripts/harness/wirein-signal-follows.mjs (from apps/desktop; Actions or the box).
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  ' + String(detail).slice(0, 900) : ''}`); };
const J = (v) => JSON.stringify(v);
const r1 = (v) => (v == null ? null : Math.round(v * 1000) / 1000);

const READER = `(() => { if (window.__sf) return; const S = window.__sf = { frames: [], on: true };
  const loop = () => {
    if (!S.on) return;
    const ed = document.querySelector('.forward-only-editor'); const layer = document.querySelector('.flux3-compile');
    const lh = ed ? parseFloat(getComputedStyle(ed).lineHeight) || 0 : 0;
    const rows = [];
    if (layer) layer.querySelectorAll('.flux3-compile-row').forEach((h) => {
      const cs = getComputedStyle(h); const m = cs.transform; const a = m && m !== 'none' ? parseFloat(m.slice(m.indexOf('(') + 1)) : 1;
      const oy = parseFloat((cs.transformOrigin.split(' ')[1]) || '0');
      rows.push([Math.round(oy / 4), Math.round(a * 1000) / 1000, Math.round(parseFloat(cs.opacity) * 1000) / 1000, h.querySelectorAll('.flux3-compile-word').length, cs.transitionProperty + '|' + cs.transitionDuration]);
    });
    S.frames.push([performance.now(), ed && lh ? Math.round(ed.offsetHeight / lh) : 0, rows]);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})()`;

// THE JUDGES, pure: frames are [t, lines, [[lineKey, scale, opacity, words, transitionDuration]...]]
const lineEvents = (F, fromLines) => { const out = []; for (let i = 1; i < F.length; i += 1) if (F[i][1] > F[i - 1][1] && F[i][1] >= fromLines) out.push(i); return out; };
const keysIn = (f) => new Set(f[2].filter((r) => r[3] > 0).map((r) => r[0]));
// for an event at frame i: ms until a line key stands that was not standing the frame before (the new line's signal), or null within `within` ms
const followMs = (F, i, within = 1500) => {
  const before = keysIn(F[i - 1]);
  for (let j = i; j < F.length && F[j][0] - F[i][0] <= within; j += 1) { for (const k of keysIn(F[j])) if (!before.has(k)) return F[j][0] - F[i][0]; }
  return null;
};
// the fastest change of any row that stands in two frames in a row (same line key): scale and opacity a millisecond (a frame the runner dropped is judged by the time it took, not as a jump)
const biggestStep = (F) => {
  let ds = 0, dop = 0;
  for (let i = 1; i < F.length; i += 1) { const dt = Math.max(8, F[i][0] - F[i - 1][0]); const prev = new Map(F[i - 1][2].map((r) => [r[0], r])); for (const r of F[i][2]) { const p = prev.get(r[0]); if (p) { ds = Math.max(ds, Math.abs(r[1] - p[1]) / dt); dop = Math.max(dop, Math.abs(r[2] - p[2]) / dt); } } }
  return { ds, dop };
};
// the scale a new line's signal first shows at
const firstScales = (F, evs) => evs.map((i) => { const before = keysIn(F[i - 1]); for (let j = i; j < F.length && F[j][0] - F[i][0] <= 1500; j += 1) { const r = F[j][2].find((x) => x[3] > 0 && !before.has(x[0])); if (r) return r[1]; } return null; });
const judgeFollow = (F) => { const evs = lineEvents(F, 5); const ms = evs.map((i) => followMs(F, i)); return { n: evs.length, ms, worst: ms.some((m) => m == null) ? null : Math.max(...ms), pass: evs.length >= 4 && ms.every((m) => m != null && m <= 250) }; };
const judgeStep = (F) => { const s = biggestStep(F); return { ...s, pass: s.ds <= 0.0025 && s.dop <= 0.005 }; };
const eventFrameMs = (F) => lineEvents(F, 5).map((i) => F[i][0] - F[i - 1][0]);
const median = (v) => { const a = [...v].sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : null; };
const judgeStart = (F) => { const evs = lineEvents(F, 5); const sc = firstScales(F, evs); return { sc, pass: evs.length >= 4 && sc.every((v) => v != null && v >= 0.96) }; };

// a synthetic run for the judges: a line goes up every 200 frames; `followAt` frames after it a new row key stands (starting at `startScale`), and the old rows step by one row's worth, in one frame (steps 1) or eased over `steps` frames
const synth = ({ followAt, startScale, steps }) => {
  const F = []; let lines = 4; const rows = new Map(); let ease = 0;
  for (let i = 0; i < 1400; i += 1) {
    const at = i % 200;
    if (at === 50) lines += 1;
    if (at === 50 + followAt && lines >= 5) { rows.set(i, [i, startScale, 0.85, 20, '0s']); if (steps === 1) for (const [k, r] of rows) { if (k !== i) { r[1] = Math.max(0.4, r[1] - 0.075); r[2] = Math.max(0, r[2] - 0.15); } } else ease = steps; }
    if (ease > 0 && at > 50 + followAt) { for (const [k, r] of rows) { if (k === i) continue; r[1] -= 0.075 / steps; r[2] -= 0.15 / steps; } ease -= 1; }
    F.push([i * 16.7, lines, [...rows.values()].map((r) => [r[0], r[1], r[2], r[3], r[4]])]);
  }
  return F;
};

const SEED = 'The tunnel waits for her.';
const TEXT = 'the river ran under the window of the room where she had left her coat and the morning came in slow across the table while she kept on writing ';

const run = async (reduced) => {
  let out = null;
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    if (reduced) await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: READER });
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','flux'); true");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'sfp', text: SEED, createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); true`);
    await ev("localStorage.setItem('wrizo-mode-page-sfp', 'journal'); null");
    await ev("history.replaceState(null, '', '/#/page/sfp'); true");
    await app.reload();
    await soft("!!document.querySelector('[data-flux3-corridor]')");
    await soft("!document.querySelector('.wz-splash')");
    await sleep(4600);
    await ev("document.querySelector('.forward-only-editor').focus({ preventScroll: true }); true");
    let ti = 0;
    // writing: a key about every 110 ms; in the full run a breath of 0.9 s every 25 s (so the 700 ms rebuild of today's build happens, and its step can be seen); the reduced run writes 40 s and breathes once
    const runEnd = Date.now() + (reduced ? 40000 : 105000);
    let nextBreath = Date.now() + (reduced ? 25000 : 25000);
    while (Date.now() < runEnd) { await app.typeKeys(TEXT[ti % TEXT.length]); ti += 1; await sleep(110); if (Date.now() > nextBreath) { await sleep(900); nextBreath = Date.now() + 25000; } }
    await sleep(1500);
    out = await ev('(() => { window.__sf.on = false; return window.__sf.frames; })()');
  });
  return out;
};

try {
  const F = await run(false);
  const lines = F.length ? F[F.length - 1][1] : 0;
  const evs = lineEvents(F, 5);
  console.log(`MEASURE ${J({ frames: F.length, lines, newLinesFrom5: evs.length, followMs: evs.map((i) => { const m = followMs(F, i); return m == null ? null : Math.round(m); }), steps: (() => { const b = biggestStep(F); return { scalePerMs: r1(b.ds * 1000) / 1000, opacityPerMs: r1(b.dop * 1000) / 1000 }; })(), firstScales: firstScales(F, evs) })}`);
  ok('S1: the run is long enough: the page grew to nine lines or more, with four or more new lines past the fifth', lines >= 9 && evs.length >= 4, J({ lines, events: evs.length }));
  const f = judgeFollow(F);
  ok('S2: the signal for every new line is on the screen within 250 ms of the line going up, through steady writing', f.pass, J({ lines: f.n, followMs: f.ms.map((m) => (m == null ? null : Math.round(m))) }));
  const st = judgeStep(F);
  ok('S3: no signal row changes faster than 0.0025 in scale or 0.005 in opacity a millisecond (a frame: 0.04 and 0.08)', st.pass, J({ fastestScalePerMs: r1(st.ds * 1000) / 1000, fastestOpacityPerMs: r1(st.dop * 1000) / 1000 }));
  const sc = judgeStart(F);
  ok('S4: a new line\'s signal starts at the text\'s own size (0.96 or more) and eases to its row', sc.pass, J({ firstScales: sc.sc }));
  const evMs = eventFrameMs(F), allMs = F.slice(1).map((f, i) => f[0] - F[i][0]);
  ok('S6 the frame a new line goes up in is not a long one (at most 40 ms; the median frame is ' + r1(median(allMs)) + ' ms)', evMs.length >= 4 && Math.max(...evMs) <= 40, J({ eventFrameMs: evMs.map((m) => Math.round(m * 10) / 10), medianFrameMs: r1(median(allMs)) }));
  const R = await run(true);
  const rowsSeen = R.filter((x) => x[2].length).length;
  const moveOf = (v) => { const [prop, dur] = String(v || '|').split('|'); return /(^|, )(transform|opacity|all)(,|$)/.test(prop) && dur.split(', ').some((d) => parseFloat(d) > 0.001); };
  const moving = R.some((x) => x[2].some((r) => moveOf(r[4])));
  const seenProps = [...new Set(R.flatMap((x) => x[2].map((r) => r[4])))].slice(0, 4);
  ok('S5: reduced motion: the rows still draw, and none is given a transition of transform or opacity', rowsSeen > 0 && !moving, J({ framesWithRows: rowsSeen, anyTransition: moving, seen: seenProps }));
} catch (e) { console.log('HARNESS ERROR', e && e.stack || e); ok('HARNESS ' + String(e && e.message || e).slice(0, 300), false); }

// the judges themselves, on made-up runs: the trace's own shape fails, a followed and eased one passes
const traceShape = synth({ followAt: 90, startScale: 0.925, steps: 1 });   // the signal comes 90 frames (1.5 s) after the line and the rows step in one frame
const lateOnly = synth({ followAt: 12, startScale: 1, steps: 20 });        // followed in 12 frames (200 ms) and eased over 20: S2, S3, S4 pass
const noEase = synth({ followAt: 12, startScale: 0.925, steps: 1 });      // followed in time but starting at the row's size and stepping at once
ok('MUT: the judges go RED on the trace\'s shape (late; a step in one frame; starting at the row\'s size) and pass a followed, eased run', !judgeFollow(traceShape).pass && !judgeStep(traceShape).pass && !judgeStart(traceShape).pass && judgeFollow(lateOnly).pass && judgeStep(lateOnly).pass && judgeStart(lateOnly).pass && judgeFollow(noEase).pass && !judgeStep(noEase).pass && !judgeStart(noEase).pass,
  J({ trace: [judgeFollow(traceShape).pass, judgeStep(traceShape).pass, judgeStart(traceShape).pass], good: [judgeFollow(lateOnly).pass, judgeStep(lateOnly).pass, judgeStart(lateOnly).pass], noEase: [judgeFollow(noEase).pass, judgeStep(noEase).pass, judgeStart(noEase).pass] }));

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nWIREIN-SIGNAL-FOLLOWS PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nWIREIN-SIGNAL-FOLLOWS VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nWIREIN-SIGNAL-FOLLOWS VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
