// PROBE ONLY, NEVER MERGE (Fable, Dec 5, 1:27 pm: prove the bar on a never-merged tip; each file's own mutant must fail under the new reading).
// Three readings off the SAME keys:
//   clock  the file's own (keydown -> the second animation frame after beforeinput)
//   wf     THE NEW READING: the key's own work (keydown -> beforeinput's bubble at the document) + that frame's own work (first rAF -> a message posted from it)
//   bf     for the record: the shared method's busy (keydown -> the message after the key's task) + frame
// Each is judged with the file's own bar form; one NEWBAR line per arm.
export const WORK_METER = `(() => { if (window.__wOff) window.__wOff(); window.__w = []; let cur = null;
  const kd = () => { cur = { s: performance.now(), work: null, busy: null, frame: null, posted: false }; window.__w.push(cur); };
  const bi = () => { const k = cur; if (!k) return; requestAnimationFrame(() => { const r = performance.now(); const mc = new MessageChannel(); mc.port1.onmessage = () => { k.frame = performance.now() - r; mc.port1.close(); }; mc.port2.postMessage(0); }); };
  const inp = () => { const k = cur; if (!k) return; k.work = performance.now() - k.s; if (k.posted) return; k.posted = true; const mc = new MessageChannel(); mc.port1.onmessage = () => { k.busy = performance.now() - k.s; mc.port1.close(); }; mc.port2.postMessage(0); };
  document.addEventListener('keydown', kd, true); document.addEventListener('beforeinput', bi, true); document.addEventListener('beforeinput', inp, false); document.addEventListener('input', inp, false);
  window.__wOff = () => { document.removeEventListener('keydown', kd, true); document.removeEventListener('beforeinput', bi, true); document.removeEventListener('beforeinput', inp, false); document.removeEventListener('input', inp, false); };
  return true; })()`;
export const WORK_READ = "({ wf: window.__w.filter((k) => k.work != null && k.frame != null).map((k) => k.work + k.frame), bf: window.__w.filter((k) => k.busy != null && k.frame != null).map((k) => k.busy + k.frame) })";

const stat = (xs) => { const s = (xs || []).slice().sort((a, b) => a - b); const q = (p) => (s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : null); return { n: s.length, median: q(0.5), p95: q(0.95), max: s.length ? s[s.length - 1] : null }; };
const r1 = (x) => (x == null ? null : Math.round(x * 10) / 10);
// form: 'L' = median and p95 within the control's own spread of per-round medians / p95s (and, with ceiling, no key over it)
//       'capped' = the zoom files' cost form: that spread clamped to [1,8] / [2,12]; a control over the cap is VOID
export function judge(cRounds, xRounds, get, { ceiling = null, form = 'L' } = {}) {
  const m = cRounds.map((r) => stat(get(r)).median), p = cRounds.map((r) => stat(get(r)).p95);
  let am = Math.max(...m) - Math.min(...m), ap = Math.max(...p) - Math.min(...p);
  const C = stat(cRounds.flatMap(get)), X = stat(xRounds.flatMap(get));
  const enough = C.n >= 40 * cRounds.length && X.n >= 40 * xRounds.length;
  let quiet = true;
  if (form === 'capped') { quiet = am <= 8 && ap <= 12; am = Math.min(Math.max(am, 1), 8); ap = Math.min(Math.max(ap, 2), 12); }
  const within = X.median <= C.median + am && X.p95 <= C.p95 + ap && (ceiling == null || X.max <= ceiling);
  return { v: !enough ? 'THIN' : !quiet ? 'VOID' : within ? 'PASS' : 'FAIL', C: [r1(C.median), r1(C.p95)], X: [r1(X.median), r1(X.p95), r1(X.max)], allow: [r1(am), r1(ap)] };
}
// gets: { clock: [get, opts], wf: [get, opts], bf: [get, opts] }
export function row(file, arm, kind, cRounds, xRounds, gets) {
  const out = { file, arm, kind };
  for (const [name, [get, opts]] of Object.entries(gets)) out[name] = judge(cRounds, xRounds, get, opts);
  console.log('NEWBAR ' + JSON.stringify(out));
}
