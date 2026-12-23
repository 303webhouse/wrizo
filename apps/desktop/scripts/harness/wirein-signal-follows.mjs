// W2 (Nick's Flux review, Dec 21, 3:33 pm: "the coded lines of text that vanish up are showing up too late, and there's a kind of skip that happens when a new line goes up. It should just
// smoothly scroll up but all the text should transform."; Fable 3:35 pm item 1: trace before mending). THE SIGNAL FOLLOWS EVERY NEW LINE, AND EVERY ROW MOVES BY A TRANSITION, NOT A JUMP.
// The trace (Actions run 51071444532, probe `zz-wirein-w2-trace.mjs`): while she wrote at 8 keys a second the signal for a line that went up did not draw until a breath of 0.7 s, so for as long as she kept
// writing a line had no signal (7 s with none standing on a page of four lines or more; 23.6 s the longest wait from a new line to the next change), and on the breath the whole block stepped at once
// (a row's scale falls 0.075 and its opacity 0.15 in one frame, and the new line pops in).
// Flux, Wire In (Free Write), at 2560 x 1250 (the main app's size) and 1366 x 768. She writes about 9 keys a second for 105 s with a breath of 0.9 s only every 25 s (a key every 110 ms) and one new paragraph
// (Enter) half way, so a compile made at the new line is the only way a signal can follow it; a frame reader (once an animation frame) reads the page's line count and, for each signal row, its COMPUTED
// scale and opacity (a transition shows its in-between values) with the row's own place. A row is the same line as one in the frame before if it stands within 6 px of it.
//   S1  the page grows by at least 3 lines past the fifth (so there are new lines to judge): the run is long enough
//   S2  for every new line after the fifth, signal for it is on the screen within 250 ms of the line going up (the page's clip hides its text at once; the signal comes in the same frames)
//   S3  no signal row changes faster than 0.0025 in scale or 0.005 in opacity a millisecond (a frame: 0.04 and 0.08; the old rows ease up the page; none jumps)
//   S4  the signal for a new line starts at the page text's own size (scale 0.96 or more) and eases to its row's size: it grows out of the text it replaced
//   S5  reduced motion (a second, shorter run): the rows are placed at once (no transition of transform or opacity on a row), and they still draw
//   S6  cost: the frame a new line goes up in is not a long frame: at most 40 ms from the frame before it, or twice this run's own median frame, whichever is larger (the signal's own building is in that
//       frame, after the layout and before the paint). (Was: at most 40 ms. A runner whose ordinary frame is 27.6 ms reads that as the build's fault; Fable, Dec 22, 3:31 pm.)
//   S7  a REFUSED flash budget (Fable, Dec 22, 9:25 am): the budget is refused once, at a new line, while she keeps writing: that line's signal still comes within 700 ms (the retry is not pushed back
//       by her keys) and still eases (it starts at the text's size, not at its row's). She writes until that line has its signal, or 3 s have passed since it went up, with a ceiling of 240 s: the run stops
//       by LINES, not by the clock (was: 60 s, in which a slow runner never reached line 7; Fable, Dec 22, 3:31 pm). A refusal never armed stays a red.
//   MUT the judges go RED on the trace's own shape (a line with no signal for 3 s; a row that steps 0.075 in a frame) and pass a followed, eased run; a row that moves 5 px between frames is still the same line
// Run: node scripts/harness/wirein-signal-follows.mjs (from apps/desktop; Actions or the box).
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  ' + String(detail).slice(0, 900) : ''}`); };
const J = (v) => JSON.stringify(v);
const r1 = (v) => (v == null ? null : Math.round(v * 1000) / 1000);

const READER = `(() => { if (window.__sf) return; const S = window.__sf = { frames: [], on: true }; window.__wzVerifyCompile = true;
  const loop = () => {
    if (!S.on) return;
    const ed = document.querySelector('.forward-only-editor'); const layer = document.querySelector('.flux3-compile');
    const lh = ed ? parseFloat(getComputedStyle(ed).lineHeight) || 0 : 0;
    const rows = [];
    if (layer) layer.querySelectorAll('.flux3-compile-row').forEach((h) => {
      const cs = getComputedStyle(h); const m = cs.transform; const a = m && m !== 'none' ? parseFloat(m.slice(m.indexOf('(') + 1)) : 1;
      const oy = parseFloat((cs.transformOrigin.split(' ')[1]) || '0');
      rows.push([Math.round(oy * 10) / 10, Math.round(a * 1000) / 1000, Math.round(parseFloat(cs.opacity) * 1000) / 1000, h.querySelectorAll('.flux3-compile-word').length, cs.transitionProperty + '|' + cs.transitionDuration]);
    });
    S.frames.push([performance.now(), ed && lh ? Math.round(ed.offsetHeight / lh) : 0, rows]);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})()`;

// THE JUDGES, pure: frames are [t, lines, [[lineY, scale, opacity, words, transition]...]]
const MATCH = 6;
const near = (rows, y) => rows.find((r) => Math.abs(r[0] - y) <= MATCH);
const standing = (f) => f[2].filter((r) => r[3] > 0);
const lineEvents = (F, fromLines) => { const out = []; for (let i = 1; i < F.length; i += 1) if (F[i][1] > F[i - 1][1] && F[i][1] >= fromLines) out.push(i); return out; };
// for an event at frame i: ms until a line stands that was not standing the frame before (the new line's signal), or null within `within` ms
const followMs = (F, i, within = 1500) => {
  const before = standing(F[i - 1]);
  for (let j = i; j < F.length && F[j][0] - F[i][0] <= within; j += 1) if (standing(F[j]).some((r) => !near(before, r[0]))) return F[j][0] - F[i][0];
  return null;
};
// the fastest change of any row that stands in two frames in a row (the same line): scale and opacity a millisecond (a frame the runner dropped is judged by the time it took, not as a jump)
const biggestStep = (F) => {
  let ds = 0, dop = 0;
  for (let i = 1; i < F.length; i += 1) { const dt = Math.max(8, F[i][0] - F[i - 1][0]); for (const r of F[i][2]) { const p = near(F[i - 1][2], r[0]); if (p) { ds = Math.max(ds, Math.abs(r[1] - p[1]) / dt); dop = Math.max(dop, Math.abs(r[2] - p[2]) / dt); } } }
  return { ds, dop };
};
// the scale a new line's signal first shows at
const firstScales = (F, evs) => evs.map((i) => { const before = standing(F[i - 1]); for (let j = i; j < F.length && F[j][0] - F[i][0] <= 1500; j += 1) { const r = standing(F[j]).find((x) => !near(before, x[0])); if (r) return r[1]; } return null; });
const judgeFollow = (F) => { const evs = lineEvents(F, 5); const ms = evs.map((i) => followMs(F, i)); return { n: evs.length, ms, worst: ms.some((m) => m == null) ? null : Math.max(...ms), pass: evs.length >= 3 && ms.every((m) => m != null && m <= 250) }; };
const judgeStep = (F) => { const s = biggestStep(F); return { ...s, pass: s.ds <= 0.0025 && s.dop <= 0.005 }; };
const eventFrameMs = (F) => lineEvents(F, 5).map((i) => F[i][0] - F[i - 1][0]);
const median = (v) => { const a = [...v].sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : null; };
const judgeStart = (F) => { const evs = lineEvents(F, 5); const sc = firstScales(F, evs); return { sc, pass: evs.length >= 3 && sc.every((v) => v != null && v >= 0.96) }; };
// S7: the first line event from frame `from` on: its signal within 700 ms, starting at 0.96 or more
const judgeOwed = (F, from) => { const i = lineEvents(F, 5).find((e) => e >= from); if (i == null) return { pass: false, ms: null, scale: null }; const ms = followMs(F, i, 3000); const sc = firstScales(F, [i])[0]; return { ms, scale: sc, pass: ms != null && ms <= 700 && sc != null && sc >= 0.96 }; };

// a synthetic run for the judges: a line goes up every 200 frames; `followAt` frames after it a new row stands (at `startScale`; its place wobbles by `wobble` px), and the old rows step by one row's
// worth, in one frame (steps 1) or eased over `steps` frames
const synth = ({ followAt, startScale, steps, wobble = 0 }) => {
  const F = []; let lines = 4; const rows = new Map(); let ease = 0;
  for (let i = 0; i < 1400; i += 1) {
    const at = i % 200;
    if (at === 50) lines += 1;
    if (at === 50 + followAt && lines >= 5) { rows.set(i, [i * 30, startScale, 0.85, 20, 'all|0s']); if (steps === 1) for (const [k, r] of rows) { if (k !== i) { r[1] = Math.max(0.4, r[1] - 0.075); r[2] = Math.max(0, r[2] - 0.15); } } else ease = steps; }
    if (ease > 0 && at > 50 + followAt) { for (const [k, r] of rows) { if (k === i) continue; r[1] -= 0.075 / steps; r[2] -= 0.15 / steps; } ease -= 1; }
    F.push([i * 16.7, lines, [...rows.values()].map((r) => [r[0] + (i % 2 ? wobble : 0), r[1], r[2], r[3], r[4]])]);
  }
  return F;
};

const SEED = 'The tunnel waits for her.';
const TEXT = 'the river ran under the window of the room where she had left her coat and the morning came in slow across the table while she kept on writing ';

// one run: `mode` full (105 s, breaths, one paragraph), reduced (40 s, reduced motion) or refused (no breath; the budget refused once at a new line; ends when that line has its signal or 3 s have gone, 240 s at most)
const run = async (w, h, mode) => {
  let out = null;
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    if (mode === 'reduced') await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: READER });
    await app.emulateDpr(1, w, h);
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
    const t0 = Date.now();
    const runEnd = t0 + (mode === 'reduced' ? 40000 : mode === 'refused' ? 240000 : 105000);   // the refused run's 240 s is a ceiling only: it stops by lines, below
    let nextBreath = t0 + 25000;
    let paragraph = mode === 'full';
    let armedAt = null;
    const lines = () => ev("(() => { const e = document.querySelector('.forward-only-editor'); const lh = parseFloat(getComputedStyle(e).lineHeight) || 0; return lh ? Math.round(e.offsetHeight / lh) : 0; })()");
    let n = 0;
    while (Date.now() < runEnd) {
      if (paragraph && Date.now() - t0 > 52000) { await app.typeKeys('\n'); paragraph = false; }
      else { await app.typeKeys(TEXT[ti % TEXT.length]); ti += 1; }
      await sleep(110);
      n += 1;
      if (mode === 'refused' && armedAt == null && n % 8 === 0 && (await lines()) >= 7) { await ev('window.__wzRefuseCompile = 1; true'); armedAt = await ev('performance.now()'); }
      // the refused line is the first that goes up after arming: once it has its signal, or has stood 3 s without one, the run has what it came for
      else if (mode === 'refused' && armedAt != null && n % 8 === 0) {
        const since = await ev(`(() => { const F = window.__sf.frames; const i = F.findIndex((f) => f[0] >= ${armedAt}); return i < 0 ? [] : F.slice(Math.max(0, i - 1)); })()`);
        const at = lineEvents(since, 5)[0];
        if (at != null && (followMs(since, at, 3000) != null || since[since.length - 1][0] - since[at][0] > 3000)) break;
      }
      if (mode === 'full' && Date.now() > nextBreath) { await sleep(900); nextBreath = Date.now() + 25000; }
    }
    await sleep(1500);
    const frames = await ev('(() => { window.__sf.on = false; return window.__sf.frames; })()');
    const log = await ev('window.__wzCompileLog || []');
    out = { frames, log, armedAt };
  });
  return out;
};

const judgeAll = (tag, F) => {
  const lines = F.length ? F[F.length - 1][1] : 0;
  const evs = lineEvents(F, 5);
  const b = biggestStep(F);
  console.log(`MEASURE ${tag} ${J({ frames: F.length, lines, newLinesFrom5: evs.length, followMs: evs.map((i) => { const m = followMs(F, i); return m == null ? null : Math.round(m); }), scalePerMs: r1(b.ds), opacityPerMs: r1(b.dop), firstScales: firstScales(F, evs) })}`);
  ok(`S1 ${tag}: the run is long enough: the page grew to eight lines or more, with three or more new lines past the fifth`, lines >= 8 && evs.length >= 3, J({ lines, events: evs.length }));
  const f = judgeFollow(F);
  ok(`S2 ${tag}: the signal for every new line (a new paragraph too) is on the screen within 250 ms of the line going up, through steady writing`, f.pass, J({ lines: f.n, followMs: f.ms.map((m) => (m == null ? null : Math.round(m))) }));
  const st = judgeStep(F);
  ok(`S3 ${tag}: no signal row changes faster than 0.0025 in scale or 0.005 in opacity a millisecond (a frame: 0.04 and 0.08)`, st.pass, J({ fastestScalePerMs: r1(st.ds), fastestOpacityPerMs: r1(st.dop) }));
  const sc = judgeStart(F);
  ok(`S4 ${tag}: a new line's signal starts at the text's own size (0.96 or more) and eases to its row`, sc.pass, J({ firstScales: sc.sc }));
  const evMs = eventFrameMs(F), allMs = F.slice(1).map((x, i) => x[0] - F[i][0]);
  const limit = Math.max(40, 2 * (median(allMs) ?? 0));   // was: 40 flat
  ok(`S6 ${tag}: the frame a new line goes up in is not a long one (at most ${r1(limit)} ms, 40 or twice the median; the median frame is ${r1(median(allMs))} ms)`, evMs.length >= 3 && Math.max(...evMs) <= limit, J({ eventFrameMs: evMs.map((m) => Math.round(m * 10) / 10), medianFrameMs: r1(median(allMs)) }));
};

try {
  for (const [w, h] of [[2560, 1250], [1366, 768]]) {
    const R = await run(w, h, 'full');
    judgeAll(`${w}`, R.frames);
  }
  const Rd = await run(1366, 768, 'reduced');
  const rowsSeen = Rd.frames.filter((x) => x[2].length).length;
  const moveOf = (v) => { const [prop, dur] = String(v || '|').split('|'); return /(^|, )(transform|opacity|all)(,|$)/.test(prop) && dur.split(', ').some((d) => parseFloat(d) > 0.001); };
  const moving = Rd.frames.some((x) => x[2].some((r) => moveOf(r[4])));
  ok('S5: reduced motion: the rows still draw, and none is given a transition of transform or opacity', rowsSeen > 0 && !moving, J({ framesWithRows: rowsSeen, anyTransition: moving, seen: [...new Set(Rd.frames.flatMap((x) => x[2].map((r) => r[4])))].slice(0, 4) }));
  const Rf = await run(2560, 1250, 'refused');
  const refusedLogged = Rf.log.filter(([, why]) => why === 'refused').length;
  const from = Rf.armedAt == null ? -1 : Rf.frames.findIndex((x) => x[0] >= Rf.armedAt);
  const o = from < 0 ? { pass: false, ms: null, scale: null } : judgeOwed(Rf.frames, from);
  ok(`S7: the budget refused once at a new line while she kept writing: that line's signal still comes within 700 ms (${o.ms == null ? 'never' : Math.round(o.ms)} ms) and eases (starts at ${o.scale}); the log shows ${refusedLogged} refusal`, refusedLogged === 1 && o.pass, J({ owed: o, refusedLogged, armed: Rf.armedAt != null }));
} catch (e) { console.log('HARNESS ERROR', e && e.stack || e); ok('HARNESS ' + String(e && e.message || e).slice(0, 300), false); }

// the judges themselves, on made-up runs: the trace's own shape fails, a followed and eased one passes, and a line that moves 5 px between frames is still the same line
const traceShape = synth({ followAt: 90, startScale: 0.925, steps: 1 });   // the signal comes 90 frames (1.5 s) after the line and the rows step in one frame
const lateOnly = synth({ followAt: 12, startScale: 1, steps: 20 });        // followed in 12 frames (200 ms) and eased over 20: S2, S3, S4 pass
const noEase = synth({ followAt: 12, startScale: 0.925, steps: 1 });      // followed in time but starting at the row's size and stepping at once
const wobbly = synth({ followAt: 12, startScale: 1, steps: 20, wobble: 5 });   // the same, its place 5 px off in every other frame: the same line, nothing "new"
const owedLate = synth({ followAt: 60, startScale: 1, steps: 20 });        // owed and 1 s late: S7's judge fails it
ok('MUT: the judges go RED on the trace\'s shape (late; a step in one frame; starting at the row\'s size), pass a followed, eased run (a 5 px wobble is the same line), and S7 fails a line that comes 1 s late',
  !judgeFollow(traceShape).pass && !judgeStep(traceShape).pass && !judgeStart(traceShape).pass
  && judgeFollow(lateOnly).pass && judgeStep(lateOnly).pass && judgeStart(lateOnly).pass
  && judgeFollow(noEase).pass && !judgeStep(noEase).pass && !judgeStart(noEase).pass
  && judgeFollow(wobbly).pass && judgeStep(wobbly).pass
  && judgeOwed(lateOnly, 0).pass && !judgeOwed(owedLate, 0).pass,
  J({ trace: [judgeFollow(traceShape).pass, judgeStep(traceShape).pass, judgeStart(traceShape).pass], good: [judgeFollow(lateOnly).pass, judgeStep(lateOnly).pass, judgeStart(lateOnly).pass], noEase: [judgeFollow(noEase).pass, judgeStep(noEase).pass, judgeStart(noEase).pass], wobbly: [judgeFollow(wobbly).pass, judgeStep(wobbly).pass], owed: [judgeOwed(lateOnly, 0).pass, judgeOwed(owedLate, 0).pass] }));

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nWIREIN-SIGNAL-FOLLOWS PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nWIREIN-SIGNAL-FOLLOWS VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nWIREIN-SIGNAL-FOLLOWS VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
