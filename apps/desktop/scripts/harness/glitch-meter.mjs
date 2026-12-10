// GLITCH METER - Flux's progress animation, in the real app (brief docs/briefs/flux-flicker-meter-brief.md; plan docs/plans/glitch-meter.md
// @ a1bef99b, approved Oct 17 with Fable's section 8 answers). A Flux writing page, framed, Progress on, the style set to Glitch, a goal set.
// Real time cannot be waited out (5 minutes of idle per check), so the meter's clock is read through ONE seam, as the mockup's ?idle= does:
// window.wrizoGlitchMeter = { setIdle(sec), setLapFrac(f | null), setForceDouble(b), fire(kind), state() }.
//   G1  silent while typing: at peak, one key - the intensity drops to 0 and no meter event starts
//   G2  the ramp: the intensity equals Nick's rule at 20 s / 60 s / 180 s / 300 s / 360 s idle
//   G3  x progress: the real lap progress (words toward the goal) calms it; crossing the goal resets the lap
//   G4  THE FLASH COUNT (the safety floor): at peak, with Signal Loss at Ambiance 100 competing, for 20 s plus three forced bursts - counted
//       TWICE, by the budget's own log and by an independent observer on both layers; <= 3 in every sliding second, both counts equal, and
//       the budget really refused (the bursts guarantee it). Ledger 90: Signal Loss never pulsed on its own here (its loops skip while the
//       writing session reads busy), so it is FORCED through its own seam (window.wrizoFluxFx.fire) - every second, and in every burst beside
//       the meter's six - and the two-system case is really exercised.
//   G5  a double dip and a double sync jump each count 2
//   G6  reduced motion (the OS setting, emulated): no events, the still overlay at intensity x 0.42 - appearing with NO easing (Fable, Oct 17:
//       the global reduced-motion rule, index.css, is honoured); turning it off resumes. Its detail logs every pulse against the switch's
//       landing (the media change event) - the ledger-114 instrument
//   G6d (ledger 114) the tail of an event under way: a double dip / double jump fired at peak, then reduced motion switched on during their
//       first pulses - no SECOND pulse reaches the screen after the switch lands
//   G6t (Fable, Oct 21) a tear storm under way when reduced motion lands: its lines on screen are cut within two frames, none laid after
//   G4 (ledger 117) the instrument - every pulse's grant -> draw -> observed, paired; and the INTERIM ceiling (FLASH_LIMIT, read from the source)
//   G7  (read on today's Flux, at the end) the Flicker switch, pressed for real in SETTINGS' Session: off means no glitch at all; it survives a reload
//   G1..G6, G9 read the old dress's meter; the last part reads today's idle glitch: a key silences it, the flash ceiling, G7, G8
//   G8  page primacy: the page's rect is the same with the meter at peak and off; a click on the page reaches the page
//   G9  Arbor (plateau): no meter
// Frames (GM_FRAMES=<dir>): taken ON A PULSE, not on a timer (ledger 90: timed frames caught no meter) - the flash budget's grant calls a CDP
// binding, and the frame is taken a short per-kind delay later (the pulse at its brightest): six at peak, two at half progress; plus one under
// reduced motion (a still - no pulse to wait for) and one with Flicker off.
// Run: node scripts/harness/glitch-meter.mjs   (from apps/desktop, dist-web built, box turn granted)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';
import { trustedDispatch } from '../trusted-point.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const parkedChecks = [];
const pok = (name, pass, detail = '') => parkedChecks.push({ name, pass: !!pass, detail });
const gmParks = {};   // ledger 90: G6's reading, for its parked record
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = process.env.GM_FRAMES || null;
const frame = async (app, name) => { if (!FRAMES) return; mkdirSync(FRAMES, { recursive: true }); writeFileSync(join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
const press = (app, expr, what) => trustedDispatch(app, expr, what, { report: ok });
// FRAMES ON A PULSE: the flash budget calls window.__wzOnFlashGrant(kind) on every grant (harness-only hook); this binds it to a CDP binding
// and, for each of the meter's grants, takes one frame after a short per-kind delay - when that pulse is brightest (a tear's lines are
// staggered 45 ms, a shear peaks at ~70 ms, a dip eases in over .28 s). One capture at a time; n frames at most. Returns stop() -> count.
const PULSE_DELAY = { 'gm-tear': 70, 'gm-shear': 60, 'gm-noise': 60, 'gm-macro': 30, 'gm-sync': 20, 'gm-sync2': 20, 'gm-dip': 260, 'gm-dip2': 200 };
const armPulseFrames = async (app, prefix, n) => {
  if (!FRAMES) return { count: () => 0, stop: async () => 0 };
  try { await app.cdp('Runtime.addBinding', { name: '__wzGrantFrame' }); } catch { /* bound already */ }
  await app.evalJs("window.__wzOnFlashGrant = (k) => { if (k.indexOf('gm-') === 0 && typeof window.__wzGrantFrame === 'function') window.__wzGrantFrame(k); }");
  let taken = 0;
  let busy = false;
  const off = app.tap((method, params) => {
    if (method !== 'Runtime.bindingCalled' || !params || params.name !== '__wzGrantFrame' || busy || taken >= n) return;
    busy = true;
    const kind = String(params.payload);
    sleep(PULSE_DELAY[kind] ?? 40).then(() => frame(app, `${prefix}-${taken + 1}-${kind.replace('gm-', '')}`)).then(() => { taken += 1; }, () => {}).finally(() => { busy = false; });
  });
  return { count: () => taken, stop: async () => { off(); await app.evalJs('window.__wzOnFlashGrant = null'); while (busy) await sleep(50); return taken; } };
};
const ED = '.forward-only-editor';
const LAYER = '.glitch-meter-layer';
// LEDGER 117: the budget's own ceiling, READ from its source (the interim limit is 2; the brief's is 3) - the checks follow the constant
const FLASH_LIMIT = Number((/export const FLASH_LIMIT = (\d+);/.exec(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'store', 'flashBudget.ts'), 'utf8')) || [])[1]);
// the mockup's curve, written out here: the harness checks the app against it, not against itself
const curve = (t) => { if (t < 30) return 0; const u = Math.min(1, (t - 30) / 270); return u * u * 0.4 + u * 0.6; };
const words = (n) => Array.from({ length: n }, (_, i) => ['rain', 'wire', 'neon', 'relay', 'ash'][i % 5]).join(' ') + '.';

const setup = async (app, { id, text, goal = 10, dial = 50, flicker = true }) => {
  await app.emulateDpr(1, 1400, 900);   // framed (the Progress style lives on the framed desk)
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4');
    localStorage.setItem('wrizo-writing-settings', JSON.stringify({ progress: 'words', progressStyle: 'rhizome', instrumentsOn: true, typewriter: false, flicker: ${flicker} }));
    localStorage.setItem('wrizo-writing-goal-lines', JSON.stringify({ n: ${goal}, unit: 'words' }));
    localStorage.setItem('wrizo-ambiance-dial', '${dial}');`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.evalJs("window.wrizoTheme.set('flux')");
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting')`);
  await sleep(500);
  await app.evalJs(`location.hash = '#/page/${id}'`);
  const up = await app.waitFor(`!!document.querySelector('${ED}') && !!document.querySelector('${LAYER}')`, { label: 'the Flux page and its meter', timeout: 12000 }).then(() => true, () => false);
  await sleep(600);
  return up;
};
const M = (app, call) => app.evalJs(`(() => { const m = window.wrizoGlitchMeter; return m ? (${call}) : null; })()`);
const state = (app) => M(app, 'm.state()');
// the meter's pulses over a window (a shear's or noise patch's `on` class lingers after its flash, so a snapshot of classes would count old
// flashes): the `data-pulse` stamps on the meter layer while it is watched
const meterPulsesDuring = async (app, ms) => {
  await app.evalJs(`(() => { window.__wzMeterPulses = 0; const root = document.querySelector('${LAYER}'); if (!root) return false;
    const mo = new MutationObserver((recs) => { window.__wzMeterPulses += recs.length; }); mo.observe(root, { subtree: true, attributes: true, attributeFilter: ['data-pulse'] });
    window.__wzMeterStop = () => mo.disconnect(); return true; })()`);
  await sleep(ms);
  return app.evalJs('(() => { window.__wzMeterStop && window.__wzMeterStop(); return window.__wzMeterPulses; })()');
};

// G4's independent observer. Every Signal Loss and meter builder stamps a fresh `data-pulse` value on the element it pulses, at the moment
// it pulses (one per tear storm, cluster, shear, noise patch, jump and dip - and one per SECOND jump or dip). The observer counts those stamps
// from the DOM alone and never reads the budget: so a flash drawn without asking the budget shows up here and not in the log.
const OBSERVE = `(() => {
  const pulses = []; window.__wzPulses = pulses;
  const layerOf = (n) => (n.closest('${LAYER}') ? 'meter' : n.closest('.theme-fx-layer') ? 'signal' : null);
  const mo = new MutationObserver((recs) => { for (const r of recs) {
    const el = r.target; const v = el.getAttribute('data-pulse'); if (!v) continue;
    const layer = layerOf(el); if (layer) pulses.push({ t: performance.now(), kind: v.split(':')[0], seq: Number(v.split(':')[1]), layer }); } });
  for (const root of [document.querySelector('${LAYER}'), document.querySelector('.theme-fx-layer')]) if (root) mo.observe(root, { subtree: true, attributes: true, attributeFilter: ['data-pulse'] });
  window.__wzPulseStop = () => mo.disconnect();
  return true; })()`;
const worstWindow = (ts) => { const s = [...ts].sort((a, b) => a - b); let worst = 0; for (let i = 0, j = 0; i < s.length; i++) { while (s[i] - s[j] >= 1000) j++; worst = Math.max(worst, i - j + 1); } return worst; };

await withHarness(async (app) => {
  // ======== a 15-word page against a 10-word goal: lap progress 0.5 (for G3); G1/G2/G4/G5 pin it to 0 through the seam
  const up = await setup(app, { id: 'gm1', text: words(15), goal: 10, dial: 100 });
  ok('(setup) a framed Flux Draft page, Progress on, style Glitch, a goal set: the meter layer is mounted and the seam answers', up && !!(await state(app)), JSON.stringify(await state(app)));
  if (!up) return;
  const s0 = await state(app);
  ok('(premise) the meter is running, Flicker on, not reduced; at page open the last key is NOW, so the meter is silent (rule 1)', !!s0 && s0.running && s0.flicker && !s0.reduced && s0.I === 0, JSON.stringify(s0));

  // ---- G1: silent while typing
  await M(app, 'm.setLapFrac(0)');
  await M(app, 'm.setIdle(299)');
  await sleep(300);
  const g1a = await state(app);
  await app.evalJs(`document.querySelector('${ED}')?.focus()`);
  await app.typeKeys('x');
  const ev1 = await meterPulsesDuring(app, 2000);
  const g1b = await state(app);
  ok('G1: one keystroke silences it - intensity was high at 299 s idle, is 0 after the key, and the meter draws no pulse in the 2 s after it (rule 1)',
    !!g1a && g1a.I > 0.9 && !!g1b && g1b.I === 0 && g1b.idleSec < 3 && ev1 === 0, JSON.stringify({ g1a, g1b, ev1 }));

  // ---- G2: the ramp
  const g2 = [];
  for (const idle of [20, 60, 180, 300, 360]) {
    await M(app, `m.setIdle(${idle})`);
    await sleep(120);
    const s = await state(app);
    g2.push({ idle, s, want: s ? curve(s.idleSec) : null });
  }
  ok('G2: the intensity is Nick\'s rule at 20 / 60 / 180 / 300 / 360 s idle (0 under 30 s, the mockup\'s curve, 1 at 5 minutes)',
    g2.every((x) => x.s && Math.abs(x.s.I - x.want) < 1e-6 && Math.abs(x.s.idleSec - x.idle) < 2) && g2[0].s.I === 0 && g2[3].s.I > 0.999, JSON.stringify(g2.map((x) => [x.idle, x.s && x.s.I])));

  // ---- G3: x progress, from the page's real words
  await M(app, 'm.setLapFrac(null)');
  await M(app, 'm.setIdle(300)');
  await sleep(200);
  const g3a = await state(app);
  ok('G3: the lap progress is read from the page (15 words toward a 10-word goal = half a lap) and halves the intensity at peak (rule 3)',
    !!g3a && Math.abs(g3a.lapFrac - 0.5) < 1e-9 && Math.abs(g3a.I - 0.5) < 1e-6, JSON.stringify(g3a));
  { const pf = await armPulseFrames(app, 'progress-half', 2); for (let w = 0; w < 80 && pf.count() < 2; w++) { await M(app, 'm.setIdle(300)'); await sleep(100); } await pf.stop(); }
  await app.evalJs(`(() => { const ed = document.querySelector('${ED}'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); })()`);
  await app.typeKeys(' one two three four five');
  await sleep(800);
  await M(app, 'm.setIdle(300)');
  await sleep(200);
  const g3b = await state(app);
  ok('G3: crossing the goal resets the lap (20 words: progress back to 0) - at peak the intensity is whole again',
    !!g3b && g3b.lapFrac === 0 && Math.abs(g3b.I - 1) < 1e-6, JSON.stringify(g3b));

  // ---- G4: THE FLASH COUNT
  await M(app, 'm.setLapFrac(0)');
  await M(app, 'm.setIdle(300)');
  await app.evalJs('window.__wzVerifyFlashes = true; window.__wzFlashLog = []; window.__wzDrawLog = [];');
  await app.evalJs(OBSERVE);
  const t0 = await app.evalJs('performance.now()');
  const slSeam = await app.evalJs("!!(window.wrizoFluxFx && typeof window.wrizoFluxFx.fire === 'function')");
  ok('G4 (driver): Signal Loss\'s own seam answers (window.wrizoFluxFx.fire) - it is forced below, since its loops skip while the session reads busy (ledger 90)', slSeam);
  const SL = ['tear', 'shear', 'noise', 'macro', 'sync', 'dip'];
  const peakFrames = await armPulseFrames(app, 'peak', 6);
  for (let i = 0; i < 20; i++) {
    if (i === 4 || i === 10 || i === 16) {
      // a forced burst: BOTH systems' six asks at once
      await app.evalJs("(() => { const m = window.wrizoGlitchMeter, f = window.wrizoFluxFx; const out = []; for (const k of ['tear','shear','noise','macro','sync','dip']) { out.push(m ? m.fire(k) : null); out.push(f && f.fire ? f.fire(k) : null); } return out; })()");
    } else if (slSeam) {
      await app.evalJs(`window.wrizoFluxFx.fire('${SL[i % SL.length]}')`);   // Signal Loss, once a second, competing with the meter's own schedule
    }
    await M(app, 'm.setIdle(300)');
    await sleep(1000);
  }
  await sleep(1200);   // let every event in flight land
  const tEnd = await app.evalJs('(() => { window.__wzPulseStop && window.__wzPulseStop(); return performance.now(); })()');
  const peakTaken = await peakFrames.stop();
  if (FRAMES) ok('G4 (frames): six frames were taken ON meter pulses at peak (GM_FRAMES)', peakTaken === 6, String(peakTaken));
  const log = (await app.evalJs('window.__wzFlashLog || []')).filter((e) => e.t >= t0 && e.t <= tEnd);
  const pulses = (await app.evalJs('window.__wzPulses || []')).filter((e) => e.t >= t0 && e.t <= tEnd);
  const granted = log.filter((e) => e.ok);
  const refused = log.filter((e) => !e.ok);
  const byKind = (xs, f) => xs.reduce((a, x) => { const k = f(x); a[k] = (a[k] || 0) + 1; return a; }, {});
  const detail = { granted: granted.length, refused: refused.length, pulses: pulses.length, worstGranted: worstWindow(granted.map((e) => e.t)), worstPulses: worstWindow(pulses.map((e) => e.t)),
    grantedByKind: byKind(granted, (e) => e.kind), pulsesByKind: byKind(pulses, (e) => `${e.layer}:${e.kind}`) };
  ok('G4 (premise): both systems flashed - the meter and Signal Loss each drew pulses, and the run is long enough to mean something (>= 15 pulses)',
    pulses.some((p) => p.layer === 'meter') && pulses.some((p) => p.layer === 'signal') && pulses.length >= 15, JSON.stringify(detail));
  ok('G4: THE SAFETY FLOOR - never more than 3 flashes in any one second across the whole screen, by the independent observer',
    detail.worstPulses <= 3, JSON.stringify(detail));
  ok('G4: ...and by the budget\'s own log (the two instruments agree on the ceiling)', detail.worstGranted <= 3, JSON.stringify(detail));
  ok('G4: the observer saw exactly the flashes the budget granted - neither instrument is blind (counts equal)', pulses.length === granted.length, JSON.stringify(detail));
  ok('G4: the budget really refused flashes (the three forced bursts guarantee pressure) - a limiter that never refuses proves nothing', refused.length >= 9, JSON.stringify(detail));
  // LEDGER 117 - THE INSTRUMENT (Fable, Oct 21): each pulse's GRANT (the budget's log) -> DRAW (markPulse's own stamp, store/signalLossEvents.ts)
  // -> OBSERVED (the mutation observer), paired. A draw pairs with the latest unused grant of its kind at or before it (a builder draws in the
  // task that was granted); an observed pulse pairs with its draw by the pulse's own sequence stamp. This separates "granted, then drawn late
  // across a window edge" (a large grant -> draw lag) from "an unmetered path" (a draw with no grant, or an observed pulse with no draw).
  const draws = ((await app.evalJs('window.__wzDrawLog || []')) || []).filter((e) => e.t >= t0 - 1 && e.t <= tEnd);
  const baseKind = (k) => k.replace(/^(gm|sl)-/, '');
  const pool = granted.map((g) => ({ ...g, used: false }));
  const lags = [];
  let unpairedDraws = 0;
  for (const d of [...draws].sort((a, b) => a.t - b.t)) {
    const g = pool.filter((x) => !x.used && baseKind(x.kind) === d.kind && x.t <= d.t + 0.01).sort((a, b) => b.t - a.t)[0];
    if (!g) { unpairedDraws += 1; continue; }
    g.used = true; lags.push(d.t - g.t);
  }
  const drawBySeq = new Map(draws.map((d) => [d.seq, d]));
  const obsLags = [];
  let unpairedObserved = 0;
  for (const p of pulses) { const d = drawBySeq.get(p.seq); if (!d) unpairedObserved += 1; else obsLags.push(p.t - d.t); }
  const inst = {
    FLASH_LIMIT, draws: draws.length, granted: granted.length, unpairedDraws, unpairedObserved,
    maxGrantToDrawMs: lags.length ? Math.round(Math.max(...lags) * 100) / 100 : null,
    maxDrawToObservedMs: obsLags.length ? Math.round(Math.max(...obsLags) * 100) / 100 : null,
    worstGranted: detail.worstGranted, worstDraws: worstWindow(draws.map((e) => e.t)), worstObserved: detail.worstPulses,
  };
  ok('G4 (instrument, ledger 117): every drawn pulse had its own grant at most 5 ms before it (granted and drawn in the same moment), and every observed pulse is a drawn one (paired by its stamp) - no unmetered path',
    draws.length > 0 && draws.length === granted.length && unpairedDraws === 0 && unpairedObserved === 0 && inst.maxGrantToDrawMs !== null && inst.maxGrantToDrawMs <= 5, JSON.stringify(inst));
  ok(`G4 [interim limit, ledger 117]: never more than FLASH_LIMIT (${FLASH_LIMIT}) flashes in any one second - by the budget's grants, by the draws, AND by the independent observer`,
    Number.isFinite(FLASH_LIMIT) && FLASH_LIMIT >= 1 && inst.worstGranted <= FLASH_LIMIT && inst.worstDraws <= FLASH_LIMIT && inst.worstObserved <= FLASH_LIMIT, JSON.stringify(inst));

  // ---- G5: double events count 2
  await M(app, 'm.setForceDouble(true)');
  const fireUntil = async (kind) => { for (let i = 0; i < 12; i++) { await M(app, 'm.setIdle(300)'); if (await M(app, `m.fire('${kind}')`)) return true; await sleep(350); } return false; };
  await app.evalJs('window.__wzFlashLog = [];');
  const dipFired = await fireUntil('dip');
  await sleep(1000);   // the second dip asks ~750 ms after the first
  const syncFired = await fireUntil('sync');
  await sleep(400);    // the second jump asks ~140 ms after the first
  const g5 = await app.evalJs('window.__wzFlashLog || []');
  await M(app, 'm.setForceDouble(false)');
  const asked = (k) => g5.filter((e) => e.kind === k).length;
  ok('G5: a double backlight dip asks the budget for its second pulse (2 flashes), and so does a double sync jump - granted or refused, each second pulse is counted',
    dipFired && syncFired && asked('gm-dip') >= 1 && asked('gm-dip2') >= 1 && asked('gm-sync') >= 1 && asked('gm-sync2') >= 1, JSON.stringify({ dipFired, syncFired, g5 }));

  // ---- G8: page primacy (before G6/G7 change the state)
  await M(app, 'm.setIdle(300)');
  await sleep(300);
  const rectOn = await app.evalJs(`(() => { const r = document.querySelector('${ED}').getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })()`);
  const hit = await app.evalJs(`(() => { const ed = document.querySelector('${ED}'); const r = ed.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + Math.min(40, r.height / 2);
    const el = document.elementFromPoint(x, y); const layer = document.querySelector('${LAYER}');
    return { reachesPage: !!el && ed.contains(el), layerPE: layer ? getComputedStyle(layer).pointerEvents : null, layerFixed: layer ? getComputedStyle(layer).position : null }; })()`);
  ok('G8: the meter takes no input - a point on the page finds the page beneath it; the layer is fixed and pointer-events:none', hit.reachesPage && hit.layerPE === 'none' && hit.layerFixed === 'fixed', JSON.stringify(hit));

  // ---- G6d (ledger 114 - G6 went red ONCE in a full pair, 1 pulse in its window, 8 solo greens): THE TAIL OF AN EVENT ALREADY UNDER WAY.
  // fire() re-checks reduced motion at fire time, so no event can START after the switch; but a DOUBLE dip draws its second pulse 750 ms after
  // its first (400 up + 350 gap), and a double jump 140 ms after - through a callback that asked only the flash budget. An event fired just
  // before the switch could put a fresh flash on screen after it. This forces exactly that, every run: at peak, a double dip and a double jump,
  // then reduced motion switched on during their first pulses. THE INSTRUMENT: the switch's landing is the media query's own `change` event
  // (performance.now()); every pulse on both layers is logged against it (dt < 0 before the switch, dt > 0 after).
  const SWITCH_WATCH = `(() => { window.__wzReducedAt = null; const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const on = (e) => { if (e.matches && window.__wzReducedAt == null) window.__wzReducedAt = performance.now(); };
    if (window.__wzReducedWatch) mq.removeEventListener('change', window.__wzReducedWatch);
    window.__wzReducedWatch = on; mq.addEventListener('change', on); return true; })()`;
  const pulseLog = async (app) => {
    const at = await app.evalJs('window.__wzReducedAt');
    return { reducedAt: at, log: ((await app.evalJs('window.__wzPulses || []')) || []).map((p) => ({ kind: p.kind, layer: p.layer, dt: at == null ? null : Math.round(p.t - at) })) };
  };
  await M(app, 'm.setForceDouble(true)');
  await M(app, 'm.setIdle(300)');
  await sleep(300);
  await app.evalJs(SWITCH_WATCH);
  await app.evalJs(OBSERVE);
  // at peak the meter's own events share the 3-per-second budget, so a forced pair can be refused: try again once the budget's second has passed
  let firedD = null;
  for (let i = 0; i < 6; i += 1) {
    firedD = await M(app, "[m.fire('dip'), m.fire('sync')]");
    if (Array.isArray(firedD) && firedD.every((f) => f === true)) break;
    await sleep(1100);
  }
  await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await sleep(1300);   // past the second dip's 750 ms
  await app.evalJs('window.__wzPulseStop && window.__wzPulseStop()');
  const gd = await pulseLog(app);
  const afterD = gd.log.filter((p) => p.layer === 'meter' && p.dt !== null && p.dt > 0);
  ok('G6d (premise): the forced double dip and double jump were granted and drew their FIRST pulses before reduced motion landed, and the switch\'s landing was seen (the media change event)',
    Array.isArray(firedD) && firedD.every((f) => f === true) && gd.reducedAt != null && gd.log.some((p) => p.layer === 'meter' && p.kind === 'dip' && p.dt < 0) && gd.log.some((p) => p.layer === 'meter' && p.kind === 'sync' && p.dt < 0),
    JSON.stringify({ firedD, ...gd }));
  ok('G6d: once reduced motion has landed the meter puts NO pulse on screen - the SECOND dip and the second jump of events already under way are refused',
    gd.reducedAt != null && afterD.length === 0, JSON.stringify({ afterD, ...gd }));
  await app.emulateMedia([]);
  await M(app, 'm.setForceDouble(false)');
  await sleep(800);

  // ---- G6t (Fable, Oct 21: cut the leftover tear-storm lines the moment reduced motion lands): a tear storm fired at peak, reduced motion switched
  // on while its staggered lines are still being laid. At the switch's own change event the lines on screen are counted (the premise: there ARE
  // some); two frames later there must be none, and no line may be ADDED after the switch landed.
  await M(app, 'm.setIdle(300)');
  await sleep(300);
  await app.evalJs(SWITCH_WATCH);
  await app.evalJs(`(() => { const layer = document.querySelector('${LAYER}'); window.__wzTearAdds = []; window.__wzTearsAtSwitch = null; window.__wzTearsAfter = null;
    const mo = new MutationObserver((recs) => { for (const r of recs) for (const n of r.addedNodes) if (n.classList && n.classList.contains('theme-fx-tear')) window.__wzTearAdds.push(performance.now()); });
    if (layer) mo.observe(layer, { childList: true }); window.__wzTearStop = () => mo.disconnect();
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const on = (e) => { if (!e.matches || window.__wzTearsAtSwitch != null) return; window.__wzTearsAtSwitch = layer ? layer.querySelectorAll('.theme-fx-tear').length : -1;
      requestAnimationFrame(() => requestAnimationFrame(() => { window.__wzTearsAfter = layer ? layer.querySelectorAll('.theme-fx-tear').length : -1; })); mq.removeEventListener('change', on); };
    mq.addEventListener('change', on); return true; })()`);
  let firedT = false;
  for (let i = 0; i < 6 && !firedT; i += 1) { firedT = await M(app, "m.fire('tear')"); if (!firedT) await sleep(1100); }
  await sleep(20);   // the first line is laid (its own setTimeout 0)
  await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await sleep(500);
  const gt = await app.evalJs('(() => { window.__wzTearStop && window.__wzTearStop(); return { reducedAt: window.__wzReducedAt, atSwitch: window.__wzTearsAtSwitch, after: window.__wzTearsAfter, adds: window.__wzTearAdds }; })()');
  const addsAfter = (gt.adds || []).filter((t) => gt.reducedAt != null && t > gt.reducedAt);
  ok('G6t (premise): a tear storm was granted and its lines were on screen when reduced motion landed (the media change event)', firedT === true && gt.reducedAt != null && gt.atSwitch > 0, JSON.stringify(gt));
  ok('G6t: the moment reduced motion lands the storm\'s lines on screen are CUT (none two frames later) and no further line is laid',
    gt.reducedAt != null && gt.after === 0 && addsAfter.length === 0, JSON.stringify({ ...gt, addsAfter: addsAfter.map((t) => Math.round(t - gt.reducedAt)) }));
  await app.emulateMedia([]);
  await sleep(800);

  // ---- G6: reduced motion
  await app.evalJs(SWITCH_WATCH);   // the instrument (ledger 114): the switch's landing, for G6's detail
  await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await M(app, 'm.setIdle(300)');
  await sleep(300);
  await app.evalJs('window.__wzVerifyFlashes = true; window.__wzFlashLog = [];');
  await app.evalJs(OBSERVE);
  const fired6 = await M(app, "['tear','dip','sync'].map((k) => m.fire(k))");
  await sleep(3500);   // the still overlay eases in
  await M(app, 'm.setIdle(300)');
  await sleep(2500);
  const s6 = await state(app);
  const still = await app.evalJs(`(() => { const s = document.querySelector('${LAYER} .glitch-meter-still'); return s ? { opacity: Number(getComputedStyle(s).opacity), transition: getComputedStyle(s).transitionDuration } : null; })()`);
  await app.evalJs('window.__wzPulseStop && window.__wzPulseStop()');
  const meterPulses6 = (await app.evalJs('window.__wzPulses || []')).filter((p) => p.layer === 'meter');
  const g6log = await pulseLog(app);   // the instrument: each pulse's kind and its time against the switch's landing (detail only)
  await frame(app, 'reduced-motion');
  ok('G6: under reduced motion the meter fires NOTHING - no pulse on its layer in 6 s at peak, and even a forced event is refused',
    !!s6 && s6.reduced && meterPulses6.length === 0 && Array.isArray(fired6) && fired6.every((f) => f === false), JSON.stringify({ s6, meterPulses6: meterPulses6.length, fired6, pulsesVsSwitch: g6log }));
  // ARCHIVED PARK (#13 step 14): archive/glitch-meter.mjs.parked.md record 1
  gmParks.g6 = still;
  ok('G6 [global-rule successor]: ...it shows the faint still overlay instead, its opacity following intensity (1 x 0.42 at peak), appearing with no easing - the global reduced-motion rule honoured (transition <= 0.01 ms)',
    !!still && Math.abs(still.opacity - 0.42) < 0.03 && parseFloat(still.transition) < 0.001, JSON.stringify(still));
  await app.emulateMedia([]);
  await sleep(600);
  const s6b = await state(app);
  ok('G6: turning reduced motion off mid-session is followed live - the meter is no longer reduced', !!s6b && s6b.reduced === false, JSON.stringify(s6b));

  // ---- G7: the Flicker switch, pressed for real
  // PARKED (POLISH, Dec 10; Fable, 2:48 am: "move the whole file to today's Flux"). The Flicker switch left the "..." panel on Nov 26, so this road found nothing and the three checks behind it never ran.
  // Their successors stand at the end, against today's Flux. The former, verbatim:
  //>if ((await app.evalJs("(document.querySelector('.wz-sliver-panel') || {}).dataset && document.querySelector('.wz-sliver-panel').dataset.open")) !== 'true') await press(app, "document.querySelector('.wz-sliver-grip')", 'the drawer grip');
  //>await sleep(500);
  //>await press(app, "document.querySelector('.wz-sliver-instruments-btn')", 'the "..." settings button');
  //>await sleep(400);
  //>const flickRow = "[...document.querySelectorAll('[data-menus-popout=\"settings\"] .wz-foot-settings-block')].find((s) => (s.querySelector('h4') || {}).textContent === 'Flicker')";
  //>const rowThere = await app.evalJs(`!!(${flickRow})`);
  //>ok('G7 (setup): the "..." panel holds a Flicker row beside Typewriter (Flux)', rowThere);
  //>if (rowThere) {
  //>  await press(app, `[...(${flickRow}).querySelectorAll('button')].find((b) => b.textContent === 'Off')`, 'Flicker: Off');
  //>  await M(app, 'm.setIdle(300)');
  //>  const ev7 = await meterPulsesDuring(app, 2000);
  //>  const s7 = await state(app);
  //>  const sig7 = await app.evalJs("document.querySelectorAll('.theme-fx-layer > *').length");
  //>  const rectOff = await app.evalJs(`(() => { const r = document.querySelector('${ED}').getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })()`);
  //>  await frame(app, 'flicker-off');
  //>  ok('G7: Flicker Off means no meter at all - intensity 0 at peak idle, no meter pulse in 2 s; the ambient Signal Loss layer is untouched',
  //>    !!s7 && s7.flicker === false && s7.I === 0 && ev7 === 0 && sig7 > 0, JSON.stringify({ s7, ev7, sig7 }));
  //>  ok('G8: the page\'s rect is the same with the meter at peak and with it off (the meter never displaces the page)', JSON.stringify(rectOn) === JSON.stringify(rectOff), JSON.stringify({ rectOn, rectOff }));
  //>  await app.reload();
  //>  await app.waitFor(`!!document.querySelector('${ED}')`, { label: 'the page after a reload' }).catch(() => {});
  //>  await sleep(800);
  //>  const kept = await app.evalJs("JSON.parse(localStorage.getItem('wrizo-writing-settings') || '{}').flicker");
  //>  const s7b = await state(app);
  //>  ok('G7: the switch survives a reload (stored with the other writing settings)', kept === false && (!s7b || s7b.flicker === false), JSON.stringify({ kept, s7b }));
  //>}
  await app.reload();
  await app.waitFor(`!!document.querySelector('${ED}')`, { label: 'the page after G6' }).catch(() => {});
  await sleep(800);

  // ---- G9: Arbor
  await app.evalJs("window.wrizoTheme.set('plateau')");
  await sleep(800);
  const s9 = await state(app);
  const layer9 = await app.evalJs(`document.querySelectorAll('${LAYER}').length`);
  ok('G9: under Arbor there is no meter - no layer, and the seam reports it not running', layer9 === 0 && (!s9 || s9.running === false), JSON.stringify({ layer9, s9 }));

  // ======== TODAY'S FLUX (POLISH, Dec 10; Fable, 2:48 am). Everything above reads the glitch METER, which only the old Flux dress mounts (?flux3=0, components/DeskInstrument.tsx); today's Flux mounts the
  // IDLE GLITCH instead (flux3/FluxIdleGlitch.tsx). Here the file's promises are read on that: a key silences it, the flash ceiling, the Flicker switch pressed for real, the page never moving.
  // The new rail and the live defaults for this part: the harness holds them off for this file (runtime-verify), per request; dropping the URL's ?flux3=0 gives today's Flux.
  process.env.WS_REORG = '1';
  process.env.WS_FLOURISH = '1';
  const T = 'gm-today';
  const PIECES = '.flux3-idle-word, .flux3-glitch-band, .flux3-glitch-fringe-top, .flux3-glitch-fringe-foot';
  const pieces = () => app.evalJs(`document.querySelectorAll('${PIECES}').length`);
  const stillFor = (sec) => app.evalJs(`window.__f3IdleShift = ${sec}; true`);
  const soft = (expr, label, timeout = 12000) => app.waitFor(expr, { label, timeout }).then(() => true, () => false);
  const boot = async () => {
    await app.reload();
    await soft("!!document.querySelector('.mode-page')", 'the page in today\'s Flux', 20000);
    await soft("!document.querySelector('.wz-splash')", 'splash gone', 15000);
    await sleep(1600);
  };
  const pageRect = () => app.evalJs(`(() => { const r = document.querySelector('.mode-page').getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })()`);
  await app.emulateDpr(1, 1400, 900);
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: T, text: Array.from({ length: 12 }, (_, i) => `Paragraph ${i} keeps going along the river under the window of the quiet room.`).join('\n'), createdAt: '2026-04-02T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); true`);
  await app.evalJs(`(() => { localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-theme', 'flux'); localStorage.setItem('wrizo-ambiance-dial', '50'); localStorage.setItem('wrizo-mode-page-${T}', 'drafting');
    localStorage.setItem('wrizo-writing-settings', JSON.stringify({ instrumentsOn: true, progress: 'words', themeTracker: true, progressStyle: 'bar', flicker: true, typewriter: false }));
    history.replaceState(null, '', '/#/page/${T}'); return true; })()`);
  await boot();
  await app.mouseMove(4, 300);
  await stillFor(10000);   // she has been still a long while: the ceiling of the ramp
  const came = await soft(`document.querySelectorAll('${PIECES}').length > 0`, 'a beat', 6000);
  const dress = await app.evalJs(`({ layer: !!document.querySelector('[data-flux3-idle]'), meter: document.querySelectorAll('${LAYER}').length, rail: !!document.querySelector('[data-reorg-rail]') })`);
  ok('TODAY (setup): today\'s Flux - the new rail, the idle glitch\'s layer, no old meter - and told she has long been still, it glitches', came && dress.layer && dress.meter === 0 && dress.rail, JSON.stringify({ came, dress }));

  // ---- a key silences it
  await app.evalJs(`document.querySelector('.forward-only-editor, .draft-editor, .mode-page [contenteditable="true"]')?.focus(); true`);
  let key = null;
  for (let tries = 0; tries < 12 && !(key && key.before > 0); tries += 1) {
    await app.evalJs(`(() => { const n = () => document.querySelectorAll('${PIECES}').length; window.__gmKey = null;
      window.addEventListener('keydown', () => { window.__gmKey = { before: n(), after: -1 }; }, { capture: true, once: true });
      window.addEventListener('keydown', () => { if (window.__gmKey) window.__gmKey.after = n(); }, { once: true }); return true; })()`);
    await soft(`document.querySelectorAll('${PIECES}').length > 0`, 'a beat to type over', 5000);
    await app.typeKeys('x');
    key = await app.evalJs('window.__gmKey');
  }
  ok('G1 [today]: a key takes everything away in the same keystroke', !!key && key.before > 0 && key.after === 0, JSON.stringify(key));

  // ---- the flash ceiling, with the glitch at its closest
  await app.mouseMove(6, 320);
  await app.evalJs(`(() => { window.__wzVerifyFlashes = true; window.__wzFlashLog = []; window.__gmBeats = [];
    const L = document.querySelector('[data-flux3-idle]'); let last = -1e9;
    (window.__gmMo = new MutationObserver((ms) => { const t = performance.now(); if (ms.some((m) => m.addedNodes.length) && t - last >= 40) { window.__gmBeats.push(t); } if (ms.some((m) => m.addedNodes.length)) last = t; })).observe(L, { childList: true }); return true; })()`);
  await sleep(15000);
  const flash = await app.evalJs(`(() => { window.__gmMo.disconnect(); return { seen: window.__gmBeats, granted: window.__wzFlashLog.filter((e) => e.ok && e.kind === 'f3-idle').map((e) => e.t) }; })()`);
  const sum = { beats: flash.seen.length, granted: flash.granted.length, worstSeen: worstWindow(flash.seen), worstGranted: worstWindow(flash.granted), FLASH_LIMIT };
  ok('G4 [today]: THE SAFETY FLOOR - never more than FLASH_LIMIT beats in any one second, every beat seen having asked the budget first', sum.beats >= 3 && sum.beats <= sum.granted && sum.worstSeen <= FLASH_LIMIT && sum.worstGranted <= FLASH_LIMIT, JSON.stringify(sum));

  // ---- G7 and G8: the switch, pressed for real
  await soft(`document.querySelectorAll('${PIECES}').length > 0`, 'a beat to measure under', 6000);
  const rectGlitching = await pageRect();
  await stillFor(0);
  const SW = '[data-reorg-group="session"] [data-session-row="flicker"] [role="switch"]';
  await press(app, "document.querySelector('[data-reorg-rail] [data-category=\"settings\"]')", 'SETTINGS on the rail');
  await sleep(600);
  await press(app, "document.querySelector('[data-reorg-group=\"session\"] [data-session-fold]')", 'the Session fold');
  await sleep(500);
  const was = await app.evalJs(`(() => { const e = document.querySelector('${SW}'); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); return e.getAttribute('aria-checked'); })()`);
  ok('G7 [successor] (setup): SETTINGS\' Session holds the Flicker switch, on (Flux)', was === 'true', JSON.stringify(was));
  await press(app, `document.querySelector('${SW}')`, 'Flicker: off');
  await sleep(400);
  const now = await app.evalJs(`document.querySelector('${SW}')?.getAttribute('aria-checked') ?? null`);
  await press(app, "document.querySelector('[data-reorg-rail] [data-category=\"settings\"]')", 'SETTINGS again, to close it');
  await sleep(700);
  await app.mouseMove(4, 300);
  await app.evalJs('window.__wzFlashLog = []; true');
  await stillFor(10000);
  await sleep(4000);
  const off = await app.evalJs(`({ layer: !!document.querySelector('[data-flux3-idle]'), pieces: document.querySelectorAll('${PIECES}').length, asked: window.__wzFlashLog.filter((e) => e.kind === 'f3-idle').length })`);
  await frame(app, 'flicker-off');
  ok('G7 [successor]: Flicker off means no glitch at all - the switch reads off, no layer, nothing on screen, no flash asked for in 4 s of long stillness', now === 'false' && !off.layer && off.pieces === 0 && off.asked === 0, JSON.stringify({ now, off }));
  const rectOffToday = await pageRect();
  ok('G8 [successor]: the page\'s rect is the same under a glitch and with Flicker off (it never displaces the page)', JSON.stringify(rectGlitching) === JSON.stringify(rectOffToday), JSON.stringify({ rectGlitching, rectOffToday }));
  await boot();
  await app.mouseMove(4, 300);
  await stillFor(10000);
  await sleep(2500);
  const kept = await app.evalJs("JSON.parse(localStorage.getItem('wrizo-writing-settings') || '{}').flicker");
  const after = await pieces();
  ok('G7 [successor]: the switch survives a reload (stored with the other writing settings; still no glitch)', kept === false && after === 0, JSON.stringify({ kept, after }));
  delete process.env.WS_REORG;
  delete process.env.WS_FLOURISH;
});

if (process.env.HARNESS_PARKED === '1') {
  // LEDGER 90 (2026-10-17) - ONE park: G6's easing. Its record asserts the ruled truth from the default leg's own reading: no easing.
  { const g = gmParks.g6 || null; pok('PARKED (was "G6: ...it shows the faint still overlay instead, its opacity following intensity (1 x 0.42 at peak), eased in, not cut") - Fable, Oct 17: honour the global reduced-motion rule (index.css), so the overlay appears with no easing; live successor: G6 [global-rule successor]',
      !!g && parseFloat(g.transition) < 0.001, JSON.stringify(g)); }
  console.log(JSON.stringify(parkedChecks, null, 2));
  const parkedPass = parkedChecks.every((c) => c.pass);
  console.log(parkedPass ? `\nGLITCH-METER PARKED: PASS (${parkedChecks.length} checks) - HARNESS_PARKED=1 armed; this FILE parks 1: G6's easing (ledger 90)`
    : `\nGLITCH-METER PARKED: FAIL - ${parkedChecks.filter((c) => !c.pass).length}/${parkedChecks.length} failed`);
}
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${c.detail}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nGLITCH-METER VERIFY: PASS (${checks.length} checks)` : `\nGLITCH-METER VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
