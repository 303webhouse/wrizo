// RHIZOME-LATENCY (cursor/rhizome-sprout @ 0d00e2ce, Nick: the tip is FINAL). The goal flash puts a drop-shadow filter on the FULL rhizome field
// (an SVG as large as the stage, behind the page): `.wz-rhizome-field[data-flash='true']{ filter:drop-shadow(...); animation:wz-rhizome-pop }`. A filter on a stage-sized layer
// is the kind of thing that can cost every frame - including the frame that shows the writer's keystroke. This file holds that shut: typing across a goal crossing stays as fast as typing
// before it.
//
//   PART 1 (browserless)  source pins: the drop-shadow lives ONLY in the flash-true rule and its pop keyframes (never on the field at rest, never in the fading hold, never on the
//                         seed root); the flash is a transform-free, layout-free effect (filter + opacity + stroke only); FULL_COVER is gone from the growth module.
//                         One mutant, landing asserted: a drop-shadow on the field AT REST turns the pin red.
//   PART 2 (a box turn)   the real app, real keys, one character every ~90 ms, the latency of each key read IN the page (keydown -> the frame after the one that painted its input (hooked on `beforeinput`: this editor never fires `input` on a key)):
//                         A) before the goal (the field at rest), B) while the flash is HOLDING (data-flash='true', drop-shadow applied, pop animation running), C) during the fade.
//                         The flash samples are only counted when the flash was on at the frame - a flash that was over before the keys landed does not certify anything.
//                         The budgets (Fable's final, ledger 120 ruling) are RELATIVE to this machine's own rest numbers (a drop-shadow cost is a difference, not an absolute), over AT LEAST 40
//                         painted keys per phase (the crossing is repeated in rounds until each phase has them): median within 5 ms and p95 within 25 ms of rest, and no key slower than 100 ms.
//                         Every slow fade key is logged against the fade's start: Fable's suspect is the full-field drop-shadow FILTER being dropped at the instant the fade begins (one big repaint).
//
//   STABLE VERDICT (ticket 150, FIX, Nov 2). The budgets above are unchanged; what they are held AGAINST is. The old rest baseline was ONE block of keys typed at a fixed 90 ms cadence on a fresh page
//   (goal 1000, the sprout). On 12 runs of main its median wandered 19.1-24.3 ms while the flash and fade medians stayed at 24.4-26.1 (sd ~0.5): a key's latency is keydown -> the 2nd frame after it
//   (17-33 ms by where the key falls in the 60 Hz frame), a fixed cadence phase-locks to the frame clock, and a fresh page is not the page the flash is on - so the old median was a draw, not a cost.
//   Three of the 12 failed: two median misses (5.4 and 6.3 ms over), one box stall (rest max 67 ms, fade max 129 ms). Now:
//     (1) the baseline is the CONTROL BURSTS of every round, typed on the very page that is about to cross (7 words, goal 8, the sprout) seconds before the 8th word - the same page, the same state,
//         the same minutes as the flash it is held against - pooled over the rounds: PRE_KEYS at the hold's own pace (what B is held against) and FAST_KEYS at the fade's own pace, 25 ms apart (what C is
//         held against: keys that fast queue behind each other, which costs a median ~1.8 ms over the slow pace and is not the flash's). (The A block above stays as the "no filter at rest" premise and for
//         the record.) A burst typed AFTER the fade was tried and is NOT comparable: the finished plant paints a key in one frame (median ~11 ms), which says nothing about the flash.
//     (2) rest and flash keys are JITTERED (a seeded generator: the same gaps every run, but no cadence for the frames to lock to). The fade keys stay at their fixed fast gap: that phase is "as fast as
//         the box takes them", and jittering it makes keys pile up behind each other (queueing, not paint) - measured.
//     (3) a measurement whose own control caught a box stall (a control key over REST_NOISE_MS; normal is <= ~35) says nothing about the flash and is void: taken again. And a RED must be
//         reproduced: a failing measurement is measured again, and the guard fails when two measurements fail (a third settles a split) - a regression on the keystroke path shows in every one
//         (both mutants below do), a one-off the box threw at the fade (1 of 24 runs: a fade median 6.8 ms over its control, the controls and the hold clean) does not. All logged.
//   150b - THE FINER MEASURE: B and C read the frame clock, which hides a per-key main-thread cost under about a frame (below). B2 and C2 read the cost itself: per key, BUSY = keydown -> the end of the
//   task that handled it (a message posted at keydown runs when that task and its React flush are done) plus FRAME = the first rAF after its input -> the end of that frame's rendering (a message posted
//   from the rAF runs after style/layout/paint). Median within +4 ms of the control (no p95: see COST_MEDIAN_SLACK): the flash against the slow control, the fade against the fast one.
//   The mutants: RL_MUTANT_MS=<n> adds n ms of main-thread cost to every key while the flash is holding or fading; RL_MUTANT_STALL_MS=<n> adds one n ms stall at the first key of every fade (the filter
//   drop's suspect). rhizome-latency-mutant.mjs runs both and requires red. MEASURED, and worth knowing: this metric (keydown -> the 2nd frame) HIDES a per-key cost smaller than about a frame - the
//   key still makes the frame it was going to make. 10 and 20 ms per key leave the medians where they were (20: flash 27.2 vs rest 26.9); 40 ms puts every key at ~43 ms (median +18). That was true of
//   the old verdict too; it is what the guard reads, not something the stabilising changed.
//   COARSE C, STABILISED (Nov 6): C and C2 are judged against the fade's REFERENCE SHIFT - the main control's own, of the same turn (RL_REF, from scripts/rhizome-latency-ref.mjs; a default when none) -
//   not against +5/+4 over the fast control (the fade sits ~9 ms / ~2.8 ms behind it on this box on every tree tried; see the REF block). A stalled FAST control now voids a measurement as the slow one does.
//   Still red: the 150 ms stall (the 100 ms ceiling), a per-key cost on the fade (M4: +10 ms per fade key; C2 and, when the frame clock shows it, C).
//   THE SWAP KEY (Nick's ruling 1, Nov 6, via Fable: "accept the one swap key. B's look stays."). Under Arbor's day room the pergola's live drawing is swapped for its still on the FIRST key of a
//   burst (writing begins), and that one key may run to SWAP_KEY_MAX_MS (70). The exception is NARROW, and every part of it is a check here: by DAY only (the root's data-arbor2 with
//   data-arbor2-room="day", read when the burst is armed and when it is read), the FIRST key of a burst only, 70 ms at most. Every other control key keeps the 50 ms bar (A+), by night and on
//   main every key does, and the day swap key is left OUT of the controls B, B2, C and C2 are held against, so it cannot loosen their bars. The rule is one pure function (burstOk), proven
//   browserless (P6-P10) and live by rhizome-latency-mutant.mjs: M5 (80 ms on the swap key) must red A+S, M6 (a second slow key in the burst) must red A+. On main nothing changes (no day room).
//   A+L THE LONG BURST (Fable's ruling A6 on the Nick walk, Nov 8: by day ~1 key in 40 dropped a frame over a 400-key burst - 51-81 ms, every ~5.5 s, by
//   night none - which the 16- and 22-key control bursts are too short to meet). By day, after the crossing: LONG_KEYS steady keys on the same page with a
//   far goal, and every key after the swap key under the same 50 ms bar (A+'s otherKeysOk, the rule P6-P8 prove; P11 proves it on 400 keys). The slow keys'
//   times and the gaps between them are printed (the period is the attribution). Off the day room it is not run and says so (main, night: no day room).
//
//   SINCE Dec 5 (Fable, 5:16 pm): B and C are judged on the key's WORK (keydown -> its beforeinput at the document) plus that frame's own work, median and p95; their 100 ms ceiling, A+, A+S and A+L stay on the
//   clock, and the clock's numbers are printed beside B and C. Where this header says B and C read the frame clock, that is the past.
// Run: node scripts/harness/rhizome-latency.mjs   (from apps/desktop; PART 2 needs a box turn)      BROWSERLESS_ONLY=1 runs PART 1 alone
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { srcText } from '../global-css.mjs';
import { freeWriteStage } from './helpers/free-write-stage.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, '..', '..', 'src');
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const noCR = (t) => t.replace(/\r\n?/g, '\n');
const read = (rel) => noCR(srcText(SRC, rel));
const sleepMs = (ms) => new Promise((r) => setTimeout(r, ms));
// a seeded generator (mulberry32): the gaps between keys vary, but the same way every run
const rng = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const MUTANT_MS = Number(process.env.RL_MUTANT_MS || 0);   // the injected regressions (0 = none): a cost on every flash/fade key,
const MUTANT_STALL_MS = Number(process.env.RL_MUTANT_STALL_MS || 0);   // and one stall at the first key of every fade
const MUTANT_FADE_MS = Number(process.env.RL_MUTANT_FADE_MS || 0);   // and (coarse-C stabilising, Nov 5) a MODERATE cost on the fade's keys alone - the case the 100 ms ceiling cannot see
const MUTANT_SWAP_MS = Number(process.env.RL_MUTANT_SWAP_MS || 0);   // THE SWAP KEY's mutants (Nov 6): a cost on the FIRST key of every control burst (the swap key),
const MUTANT_SECOND_MS = Number(process.env.RL_MUTANT_SECOND_MS || 0);   // and one on the SECOND key of every control burst (a second slow key in the burst)
// THE SWAP KEY (Nick's ruling 1, Nov 6). A burst is { day, ms: [...], cost: [...] } in key order; `day` = the Arbor day room held from the burst's arming to its reading.
const SWAP_KEY_MAX_MS = 70;
const LONG_KEYS = 400;   // A+L: the long day burst (the Nick walk's 60-word burst was ~408 keys)
const swapKeyOk = (b) => !(b.day && b.ms.length) || b.ms[0] <= SWAP_KEY_MAX_MS;   // by day, the first key: at most 70 ms
const otherKeysOk = (b, noiseMs) => b.ms.every((v, i) => (i === 0 && b.day) || v <= noiseMs);   // every other key (and, off the day room, the first too): the normal bar
const burstOk = (b, noiseMs) => swapKeyOk(b) && otherKeysOk(b, noiseMs);
const swapless = (b, field) => b[field].filter((v, i) => !(i === 0 && b.day) && v !== null);   // a burst's samples for the controls: the day swap key left out
// A LOOSE CONTROL ON THE BAR'S OWN READING IS VOID (FIX, Dec 5; Fable, 6:36 pm: "add a void rule for a loose control on the new reading ... neither pass nor fail; propose the band with numbers"). B is judged against the
// rest control and C against the fast control, both as work + frame; a control whose median or p95 stands far above its usual band widens the bar, so the measurement is void and taken again, like a clock control that caught a stall.
// THE PROPOSED BAND, from the four hosted runs of Dec 5 (probe 47593152582): healthy controls read median 3.1 to 4.9 and p95 20.5 to 37.7; the one loose control read 13.5 / 76. Void above median 10 or p95 45. No box numbers yet.
const WF_VOID_MEDIAN_MS = 10, WF_VOID_P95_MS = 45;
const barControlQuiet = (s) => s.n > 0 && s.median <= WF_VOID_MEDIAN_MS && s.p95 <= WF_VOID_P95_MS;
// THE FADE'S REFERENCE SHIFT (coarse-C stabilising, Nov 5/6, Fable: "judge C against the same-turn main control, not the fixed +5 slack"). The fade is NOT free on this box: its keys land a median
// ~9 ms (4.8..11.2) behind the fast control's, p95 ~17.5 (11.5..27.5) and its main-thread cost ~2.8 ms (1.4..5.6) above it - the same on 8aae0c76, 6ea4007f and 8d56e13e (20 runs, three trees,
// interleaved: a box state, not a commit; the first 29 runs of ticket 150 had it at -1.6..+1.8). A budget of +5 over the control sat INSIDE that, so C and C2 flapped. They are now held to the
// MAIN CONTROL'S OWN SHIFT of the same turn plus the same slack as before: RL_REF='{"c":<median shift>,"p95":<p95 shift>,"c2":<cost shift>}', made by `node scripts/rhizome-latency-ref.mjs <main control logs>`
// (the medians of those runs' shifts). With no RL_REF the defaults below (the 20-run medians above) stand, and the check says so.
const REF_DEFAULT = { c: 9, p95: 17.5, c2: 2.8 };
const REF_FROM_ENV = (() => { try { const j = process.env.RL_REF ? JSON.parse(process.env.RL_REF) : null; return j && [j.c, j.p95, j.c2].every((x) => Number.isFinite(x)) ? j : null; } catch { return null; } })();
const REF = REF_FROM_ENV || REF_DEFAULT;
const REF_SRC = REF_FROM_ENV ? 'the same turn\'s main control (RL_REF)' : 'the default (the Nov 6 20-run medians; no RL_REF given)';

// ---- PART 1 ----------------------------------------------------------------------------------------------------------------------------------------------------------------
const css = read('index.css');
const growth = read('store/rhizomeGrowth.ts');
// every line of CSS that names a drop-shadow, with the rule it sits in (the selector text before its `{`, or the keyframes name)
function shadowSites(text) {
  const out = [];
  const lines = text.split('\n');
  let inPop = false;
  lines.forEach((ln, i) => {
    if (/@keyframes wz-rhizome-pop/.test(ln)) inPop = true;
    if (/drop-shadow/.test(ln)) {
      const sel = ln.includes('{') ? ln.slice(0, ln.indexOf('{')).trim() : '';
      if (inPop || /wz-rhizome/.test(sel)) out.push({ line: i + 1, sel, inPop });   // the rhizome's own rules only (the logo and others carry shadows of their own)
    }
    if (inPop && /^\}/.test(ln.trim())) inPop = false;
  });
  return out;
}
const allowed = (s) => s.inPop || /^\.wz-rhizome-field\[data-flash='true'\]$/.test(s.sel);
const pins = (cssText) => {
  const sites = shadowSites(cssText);
  return {
    onlyInFlashTrue: sites.length > 0 && sites.every(allowed),
    flashRuleHasIt: /\.wz-rhizome-field\[data-flash='true'\]\{ filter:drop-shadow\(0 0 3px var\(--brass\)\); animation:wz-rhizome-pop 420ms ease-out; \}/.test(cssText),
    noTransformOrLayout: !/\.wz-rhizome-field\[data-flash[^\]]*\]\s*\{[^}]*(transform|width|height|top|left|margin|padding)\s*:/.test(cssText.replace(/stroke-width/g, 'stroke-w')),
    reducedMotionDropsPop: /\.wz-rhizome-field\[data-flash='true'\]\{ animation:none; \}/.test(cssText),
  };
};
const now = pins(css);
ok('P1 the drop-shadow lives ONLY in the flash-true rule and the pop keyframes - never on the field at rest, in the fading hold, or on the seed root', now.onlyInFlashTrue, JSON.stringify(shadowSites(css)));
ok('P2 the flash rule is the one that carries it (filter, then the 420 ms pop), and under prefers-reduced-motion the pop is off', now.flashRuleHasIt && now.reducedMotionDropsPop, JSON.stringify(now));
ok('P3 the flash states change no geometry (no transform, size, position or margin on the field in any flash state) - only filter, opacity and stroke', now.noTransformOrLayout, '');
const mutCss = css + "\n.wz-rhizome-field{ filter:drop-shadow(0 0 3px var(--brass)); }\n";
ok('P4 (mutant, landed) a drop-shadow on the field AT REST turns P1 red', mutCss !== css && pins(mutCss).onlyInFlashTrue === false, JSON.stringify(shadowSites(mutCss).slice(-1)));
ok('P5 FULL_COVER is gone from the growth module (it was kept "for the old fill-the-ground target" and nothing reads it)', !/FULL_COVER/.test(growth), '');
// THE SWAP KEY's rule, proven on bursts made here (browserless): it holds exactly what Nick ruled and no more.
{
  const rest = Array.from({ length: 15 }, (_, i) => 24 + (i % 7));
  const day = (...ms) => ({ day: true, ms: [...ms, ...rest].slice(0, 16), cost: [] });
  const off = (...ms) => ({ day: false, ms: [...ms, ...rest].slice(0, 16), cost: [] });
  const v = (b) => ({ swap: swapKeyOk(b), others: otherKeysOk(b, 50), ok: burstOk(b, 50) });
  const cases = { day65: v(day(65)), day70: v(day(70)), day70_1: v(day(70.1)), day80: v(day(80)), daySecond60: v(day(40, 60)), daySwapAndSecond: v(day(65, 55)), dayLate51: v(day(30, ...rest.slice(0, 9), 51)), night55: v(off(55)), main50: v(off(50)), main51: v(off(51)) };
  ok('P6 THE SWAP KEY rule: by day the first key of a burst may run to 70 ms (65 and 70 pass, 70.1 does not); every other key keeps 50', cases.day65.ok && cases.day70.ok && !cases.day70_1.ok && !cases.day70_1.swap && cases.day70_1.others && !cases.dayLate51.ok, JSON.stringify(cases));
  ok('P7 (mutant, the swap key at 80 ms by day) the rule is RED on the swap key itself', !cases.day80.ok && !cases.day80.swap && cases.day80.others, JSON.stringify(cases.day80));
  ok('P8 (mutant, a second slow key in the burst by day) RED on the other keys, whether the swap key is fast (40) or slow (65)', !cases.daySecond60.ok && cases.daySecond60.swap && !cases.daySecond60.others && !cases.daySwapAndSecond.ok && !cases.daySwapAndSecond.others, JSON.stringify([cases.daySecond60, cases.daySwapAndSecond]));
  ok('P9 off the day room (night, main) there is no exception: a first key of 55 is red, 50 passes, 51 does not', !cases.night55.ok && cases.main50.ok && !cases.main51.ok, JSON.stringify([cases.night55, cases.main50, cases.main51]));
  const cd = { day: true, ms: [60, 25, 26], cost: [30, null, 14] }, cn = { day: false, ms: [60, 25, 26], cost: [30, null, 14] };
  ok('P10 the controls leave out the day swap key and only it (by day: its ms and cost dropped, a null cost dropped as before; off the day room: every key kept)', JSON.stringify([swapless(cd, 'ms'), swapless(cd, 'cost'), swapless(cn, 'ms'), swapless(cn, 'cost')]) === JSON.stringify([[25, 26], [14], [60, 25, 26], [30, 14]]), '');
  // P11 - A+L's rule on LONG_KEYS-key bursts (the walk's A6 shape: one slow key deep in a long day burst): a clean day burst with a 65 ms swap key passes;
  // one key of 51 ms anywhere after the first (key 2, key 200, the last) is red; 50 passes; off the day room the first key is held too.
  const long = (isDay, at = {}) => ({ day: isDay, ms: Array.from({ length: LONG_KEYS }, (_, i) => (i in at ? at[i] : 22 + (i % 11))), cost: [] });
  const lc = { clean: otherKeysOk(long(true, { 0: 65 }), 50), k2: otherKeysOk(long(true, { 0: 65, 1: 51 }), 50), k200: otherKeysOk(long(true, { 199: 51 }), 50), last: otherKeysOk(long(true, { [LONG_KEYS - 1]: 51 }), 50), at50: otherKeysOk(long(true, { 199: 50 }), 50), offFirst: otherKeysOk(long(false, { 0: 51 }), 50), walk: otherKeysOk(long(true, { 9: 57.5, 18: 63.2, 109: 51.5 }), 50) };
  ok(`P11 A+L's rule on ${LONG_KEYS}-key bursts: a clean day burst passes (its 65 ms swap key aside); one key over 50 ms anywhere after the first is red (key 2, key 200, the last); 50 passes; off the day room the first key is held too; the walk's own burst (57.5 / 63.2 / 51.5 ms) is red`,
    lc.clean && !lc.k2 && !lc.k200 && !lc.last && lc.at50 && !lc.offFirst && !lc.walk, JSON.stringify(lc));
  // P12 - the void rule for the bar's own controls (Fable, Dec 5, 6:36 pm): the four hosted runs' controls, median and p95 of work + frame
  const bq = { quiet: [[4.4, 28.5], [4.9, 28.1], [3.2, 23.3], [3.5, 37.7], [4.3, 20.5], [10, 45]].map(([median, p95]) => barControlQuiet({ n: 100, median, p95 })), loose: [[13.5, 76], [10.1, 28], [4.4, 45.1]].map(([median, p95]) => barControlQuiet({ n: 100, median, p95 })), empty: barControlQuiet({ n: 0, median: null, p95: null }) };
  ok('P12 a bar control (work + frame) is quiet at a median of 10 ms or less and a p95 of 45 ms or less; the loose run seen (13.5 / 76) and either limit passed alone are void, and so is an empty one',
    bq.quiet.every(Boolean) && !bq.loose.some(Boolean) && !bq.empty, JSON.stringify(bq));
}

// ---- PART 2 ----------------------------------------------------------------------------------------------------------------------------------------------------------------
async function part2() {
  const { withHarness } = await import('../runtime-verify.mjs');
  await withHarness(async (app) => {
    const sleep = sleepMs;
    const waitSoft = async (expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
    const fresh = async () => {
      await app.goto('/');
      await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4');");
      await app.reload();
      await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
      await app.emulateDpr(1, 1400, 900);
    };
    const openPage = async () => {
      await fresh();
      await app.goto('/project/new');
      await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker' });
      await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
      await app.click('Start writing');
      await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'PageEditor mounted' });
      await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
      const pageId = (await app.evalJs('location.hash')).replace(/^#\/page\//, '');
      await app.evalJs("localStorage.setItem('wrizo-writing-settings', JSON.stringify({ ...JSON.parse(localStorage.getItem('wrizo-writing-settings') || '{}'), progress: 'words', progressStyle: 'rhizome' }))");
      await app.reload();
      await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(pageId)}`);
      await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'rhizome page reopened' });
      await sleep(300);
      return pageId;
    };
    const seedAndReopen = async (pageId, words, goal) => {
      await app.goto('/');
      await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before seed' });
      await app.evalJs(`(() => { window.wrizoSetWritingGoal(${JSON.stringify(goal)}); window.wrizoPatchEntry(${JSON.stringify(pageId)}, { text: Array.from({ length: ${words} }, (_, i) => 'word' + i).join(' ') }); })()`);
      await app.reload();
      await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(pageId)}`);
      await app.waitFor("!!document.querySelector('.wz-rhizome-field')", { label: 'rhizome field after seed' });
      await sleep(800);
      await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    };
    // the in-page meter: a key's latency is keydown -> the SECOND animation frame after its input. The editor handles insertion at `beforeinput` and never fires `input` on a key (measured
    // on the box, ledger 120: keydown 24, beforeinput 24, input 0), so the hook is `beforeinput`: the DOM changes in that same task, the first frame after it paints it, the second starts after.
    // Every sample also carries WHEN it was taken, and the flash's own phase changes are timestamped, so a slow frame can be placed against the fade's start and end.
    // PARKED - SUPERSEDED by the reference-shift check (Fable, Nov 6; coarse-C stabilising). The line(s) that stood, verbatim (the successor is the line below this block):
    // window.__rlMutantMs = ${MUTANT_MS}; window.__rlMutantStall = ${MUTANT_STALL_MS};   (parked outside the injected script text below, which is JS source in a template string)
    const arm = () => app.evalJs(`(() => {
      window.__lat = []; window.__fl = []; let t0 = 0, last = null;
      if (window.__latOff) window.__latOff();
      const note = () => { const f = document.querySelector('.wz-rhizome-field'); const v = f ? f.dataset.flash : null; if (v !== last) { last = v; window.__fl.push([performance.now(), v]); } };
      note();
      if (window.__flObs) window.__flObs.disconnect();
      window.__flObs = new MutationObserver(note);
      window.__flObs.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-flash'] });
      let cur = null;
      // THE FINE METER (ticket 150b). The latency above is quantised by the frame clock and HIDES a main-thread cost under about a frame. These two are not: BUSY = keydown -> the end of the task that
      // handled it (a message posted at keydown runs only when the keydown/beforeinput/input task, and the React render it flushes, are done), and FRAME = from the start of the first rAF after the
      // key's input to the end of that frame's rendering (a message posted from the rAF callback runs after style, layout and paint of that frame). Both are main-thread milliseconds the key cost.
      const kd = () => { t0 = performance.now(); const k = { busy: null, frame: null }; cur = k; const s0 = t0; const mc = new MessageChannel(); mc.port1.onmessage = () => { k.busy = performance.now() - s0; mc.port1.close(); }; mc.port2.postMessage(0); };
      window.__stalled = false;
      const spin = () => { const f = document.querySelector('.wz-rhizome-field'); const v = f ? f.dataset.flash : null; let m = 0;
        if ((v === 'true' || v === 'fading') && window.__rlMutantMs) m = window.__rlMutantMs;
        if (v === 'fading' && window.__rlMutantFade) m = Math.max(m, window.__rlMutantFade);   // RL_MUTANT_FADE_MS: a cost on the FADE's keys alone (not the hold's)
        if (v === 'fading' && window.__rlMutantStall && !window.__stalled) { window.__stalled = true; m = Math.max(m, window.__rlMutantStall); }
        const pos = window.__kn || 0; window.__kn = pos + 1;   // THE SWAP KEY's mutants: the key's place in this burst (0 = the first, the swap key); only control keys (flash false) carry them
        if (v === 'false' && pos === 0 && window.__rlMutantSwap) m = Math.max(m, window.__rlMutantSwap);
        if (v === 'false' && pos === 1 && window.__rlMutantSecond) m = Math.max(m, window.__rlMutantSecond);
        if (!m) return; const e = performance.now() + m; while (performance.now() < e) { /* the injected cost */ } };
      const bi = () => { const t = t0, k = cur; requestAnimationFrame(() => {
        const r = performance.now(); const mc = new MessageChannel(); mc.port1.onmessage = () => { if (k) k.frame = performance.now() - r; mc.port1.close(); }; mc.port2.postMessage(0);
        requestAnimationFrame(() => { const f = document.querySelector('.wz-rhizome-field'); const now = performance.now(); window.__lat.push({ ms: now - t, k, flash: f ? f.dataset.flash : null, key: t, at: now }); }); }); };
      // a sample's value by name, read when the round is READ (every message has run by then): ms, busy, frame, or cost = busy + frame (null while either is unanswered)
      window.__val = (x, f) => (f === 'busy' || f === 'frame') ? (x.k ? x.k[f] : null) : f === 'cost' ? ((x.k && x.k.busy != null && x.k.frame != null) ? x.k.busy + x.k.frame : null) : x[f];
      document.addEventListener('keydown', kd, true); document.addEventListener('beforeinput', spin, true); document.addEventListener('beforeinput', bi, true);
      // THE KEY'S WORK (Dec 5): keydown -> its beforeinput's bubble at the document (this editor never fires input on a key). With that frame's own work it is the reading B and C are judged on
      if (window.__wkOff) window.__wkOff();
      const wk = () => { if (cur) cur.work = performance.now() - t0; }; document.addEventListener('beforeinput', wk, false); window.__wkOff = () => document.removeEventListener('beforeinput', wk, false);
      window.__wf = (x) => ((x.k && x.k.work != null && x.k.frame != null) ? x.k.work + x.k.frame : null);
      window.__latOff = () => { document.removeEventListener('keydown', kd, true); document.removeEventListener('beforeinput', spin, true); document.removeEventListener('beforeinput', bi, true); };
      window.__rlMutantMs = ${MUTANT_MS}; window.__rlMutantStall = ${MUTANT_STALL_MS}; window.__rlMutantFade = ${MUTANT_FADE_MS};
      window.__rlMutantSwap = ${MUTANT_SWAP_MS}; window.__rlMutantSecond = ${MUTANT_SECOND_MS}; window.__kn = 0;
      window.__isDay = () => document.documentElement.hasAttribute('data-arbor2') && document.documentElement.getAttribute('data-arbor2-room') === 'day'; window.__dayAtArm = window.__isDay();
      return true; })()`);
    const jit = rng(0x7A11);
    const typeSteady = async (n, gap = 90, jitter = true) => { for (let i = 0; i < n; i += 1) { await app.typeKeys('a'); await sleep(jitter ? Math.round(gap * (0.7 + 0.6 * jit())) : gap); } };   // jittered: gap +-30%, seeded
    const lat = (flash, field = 'ms') => app.evalJs(`window.__lat.filter((x) => ${flash === 'any' ? 'true' : `x.flash === ${JSON.stringify(flash)}`}).map((x) => window.__val(x, ${JSON.stringify(field)}))`);
    const stat = (xs) => { const s = (xs || []).slice().sort((a, b) => a - b); const q = (p) => (s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : null); return { n: s.length, median: q(0.5), p95: q(0.95), max: s.length ? s[s.length - 1] : null }; };
    const r1 = (x) => (x === null ? null : Math.round(x * 10) / 10);
    const show = (st) => JSON.stringify({ n: st.n, median: r1(st.median), p95: r1(st.p95), max: r1(st.max) });
    // THE SWAP KEY: one control burst, in key order (the first sample is the first key typed after arm(), the swap key by day), with the room it was typed in
    const burst = (cond) => app.evalJs(`(() => { const xs = window.__lat.filter((x) => ${cond}); return { day: !!(window.__dayAtArm && window.__isDay()), ms: xs.map((x) => x.ms), cost: xs.map((x) => window.__val(x, 'cost')) }; })()`);
    // the same samples read as work + frame (null while either is unanswered)
    const latWf = (flash) => app.evalJs(`window.__lat.filter((x) => x.flash === ${JSON.stringify(flash)}).map((x) => window.__wf(x))`);
    const burstWf = (cond) => app.evalJs(`(() => { const xs = window.__lat.filter((x) => ${cond}); return { day: !!(window.__dayAtArm && window.__isDay()), ms: xs.map((x) => window.__wf(x)) }; })()`);
    const stored = (id) => app.evalJs(`(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${JSON.stringify(id)}) || {}).text ?? ''`);

    const pageId = await openPage();
    // Fable's final budgets (ledger 120 ruling, Oct 21): AT LEAST 40 keys per phase (a percentile over a dozen is just the worst key), and against this machine's own rest numbers:
    // median within 5 ms, p95 within 25 ms of the rest p95, and no key over 100 ms.
    const MIN_KEYS = 40, MEDIAN_SLACK = 5, P95_SLACK = 25, MAX_MS = 100;
    // A) REST: a goal far away, the field drawn, nothing flashing
    await seedAndReopen(pageId, 7, { n: 1000, unit: 'words' });
    await arm();
    await typeSteady(MIN_KEYS + 4);
    const restA = await lat('false');
    const restASt = stat(restA);
    ok(`A the rest numbers: ${MIN_KEYS}+ keys with the field at rest are measured (the first block of the baseline every flash number is held against; the control bursts around each crossing join it, below)`, restASt.n >= MIN_KEYS, show(restASt));
    const restFilter = await app.evalJs("getComputedStyle(document.querySelector('.wz-rhizome-field')).filter");
    ok('A at rest the field carries NO filter (the drop-shadow is the flash\'s alone)', restFilter === 'none', String(restFilter));

    // B + C) the crossing, in ROUNDS: the 8th word lands, the flash HOLDS (about 1.2 s) and then the finished plant FADES (2.2 s). One crossing gives a dozen keys per phase at best, so the
    // crossing is repeated (the page is re-seeded to 7 words each time) until each phase has MIN_KEYS painted samples - and the CONTROL burst (PRE_KEYS keys on the same page, seconds before the 8th
    // word) has too. A key only counts for the phase its frame was painted in (the flash attribute is read at the frame), so a flash that was over before a key landed certifies nothing. Every round
    // types HOLD_KEYS inside the hold, then FADE_KEYS as fast as the box takes them.
    // THE FINER BUDGET (ticket 150b): the main-thread cost of a key (busy + frame, ms), the flash against the control at its pace, the fade against the fast control. Measured on main
    // (29 runs): the cost's median is ~14-15 ms and a run's flash/fade median differs from its control's by -1.6..+1.8 ms (sd 0.7: +4 is ~6 sd). A per-key cost of 10 ms adds +6.5..+14 to the medians,
    // 15 ms adds +15..+20, 20 ms the same. The MEDIAN is the budget: the cost's p95 is a tail of a bimodal number (sd 3.5-5 ms between runs, -14..+6.5 against the control) and a p95 budget tight enough to
    // mean something flaked the first measurement in 5 of 24 runs, so there is none here - a regression that only some keys carry is B's and C's (their p95 and 100 ms ceiling, on the frame clock).
    // (The frame clock's quantisation, which hid 10-20 ms from B and C above, is not in this number.)
    const COST_MEDIAN_SLACK = 4;
    const HOLD_KEYS = 14, FADE_KEYS = 22, PRE_KEYS = 16, FAST_KEYS = 22, MAX_ROUNDS = 10, MAX_MEASURES = 4, REST_NOISE_MS = 50;
    // The floor is MIN_KEYS (Fable's ruling); the rounds run on to TARGET_KEYS in every set. A median of 40-odd keys that queue behind one another (the fade's are typed 25 ms apart) has a spread of ~1.5 ms
    // - measured over 20 runs - against a 5 ms budget; at 80+ it is ~1.1 ms, and the budget is not near it.
    const TARGET_KEYS = 80;
    const measure = async () => {
      const M = { holdAll: [], fadeAll: [], slowAll: [], rounds: [], restPre: [], restFast: [], burstsPre: [], burstsFast: [], fine: { hold: { cost: [] }, fade: { cost: [] }, pre: { cost: [] }, fast: { cost: [] } }, flashPremise: true, filterPremise: true, savedAll: true, lastSaved: '' };
      M.wf = { hold: [], fade: [], pre: [], fast: [] };
      for (let round = 1; round <= MAX_ROUNDS && (M.holdAll.length < TARGET_KEYS || M.fadeAll.length < TARGET_KEYS || M.restPre.length < TARGET_KEYS || M.restFast.length < TARGET_KEYS); round += 1) {
        // the control for the fade: a round of its own - the same page state (7 words, goal 8, the sprout, freshly opened) and the same fast, fixed gap, no crossing. It is NOT typed inside the crossing
        // round: measured, a fast burst earlier in that round leaves the hold's keys a slow tail (p95 60-90 ms) that has nothing to do with the flash.
        await seedAndReopen(pageId, 7, { n: 8, unit: 'words' });
        await arm();
        await typeSteady(FAST_KEYS, 25, false);
        await sleep(200);
        // PARKED - SUPERSEDED by THE SWAP KEY (Nick's ruling 1, Nov 6): the controls leave out the day swap key. The line(s) that stood, verbatim (the successor is the line below this block):
        // M.restFast.push(...await lat('false'));
        // M.fine.fast.cost.push(...(await lat('false', 'cost')).filter((v) => v !== null));
        { const b = await burst("x.flash === 'false'"); M.burstsFast.push(b); M.restFast.push(...swapless(b, 'ms')); M.fine.fast.cost.push(...swapless(b, 'cost')); }
        M.wf.fast.push(...swapless(await burstWf("x.flash === 'false'"), 'ms'));
        await seedAndReopen(pageId, 7, { n: 8, unit: 'words' });
        await arm();
        await typeSteady(PRE_KEYS);   // the control for the hold: its pace, seconds before the 8th word
        const tailAt = await app.evalJs('performance.now()');
        await app.typeKeys(' tail');
        const flashOn = await waitSoft("document.querySelector('.wz-rhizome-field')?.dataset.flash === 'true'", { label: 'brass flash on goal', timeout: 4000 });
        // THE FLASH PREMISE (the guard must be measuring a flash that is really on). On main: the full-field drop-shadow filter on `.wz-rhizome-field`. Under Arbor's vines (?arbor2=1, r20 and on) the field takes NO filter
        // while it flashes; the flash is a brass copy of the vines on its own composited layer (`svg.arbor2-vines-flash`: opacity only, will-change:opacity, the `arbor2-flash-up` animation) - so there the premise is that layer
        // holding, in its animation. The branch is chosen by what the page IS (the root's data-arbor2 and the field's data-vines), never by a flag this file was handed.
        // SUPERSEDED (Nov 2026, Fable): the single premise below required a drop-shadow on the field, which an Arbor page can never show. Kept verbatim:
        // const flashFilter = flashOn ? await app.evalJs("getComputedStyle(document.querySelector('.wz-rhizome-field')).filter") : null;
        // if (!(flashOn && /drop-shadow/.test(String(flashFilter)))) { M.flashPremise = false; M.filterPremise = false; M.rounds.push({ round, flashOn, flashFilter }); break; }
        // SUCCESSOR (FIX, Jan 1; Nick's Dec 31: the splash's rhizome on a canvas, src/arbor2/FluidField.tsx, in place of the vines): the flash is the brass canvas on its own layer. The old line, inside the script below:
        //> const l = document.querySelector('.arbor2-vines-flash'); const cs = l ? getComputedStyle(l) : null;
        const flashLive = flashOn ? await app.evalJs(`(() => { const f = document.querySelector('.wz-rhizome-field'); const filter = getComputedStyle(f).filter;
          if (!(document.documentElement.hasAttribute('data-arbor2') && f.dataset.vines === 'true')) return { kind: 'field-filter', filter, ok: /drop-shadow/.test(filter) };
          const l = document.querySelector('.arbor2-fluid-flash'); const cs = l ? getComputedStyle(l) : null;
          return { kind: 'arbor-layer', filter, layer: !!l, layerFlash: l ? l.dataset.flash : null, animation: cs ? cs.animationName : null, willChange: cs ? cs.willChange : null,
            ok: !!l && l.dataset.flash === 'true' && /arbor2-flash-up/.test(cs.animationName) && /opacity/.test(cs.willChange) }; })()`) : null;
        if (!(flashOn && flashLive && flashLive.ok)) { M.flashPremise = false; M.filterPremise = false; M.rounds.push({ round, flashOn, flashLive }); break; }
        await typeSteady(HOLD_KEYS, 85);
        await waitSoft("document.querySelector('.wz-rhizome-field')?.dataset.flash === 'fading'", { label: 'the fade begins', timeout: 3000 });
        await typeSteady(FADE_KEYS, 25, false);
        // wait for the page to settle (the fade's end), then read this round's samples out of the page
        await waitSoft("document.querySelector('.wz-rhizome-field')?.dataset.flash === 'false'", { label: 'the fade ends', timeout: 5000 });
        await sleep(200);   // the last key's second frame
        const h = await lat('true'), f = await lat('fading');
        M.holdAll.push(...h); M.fadeAll.push(...f);
        M.fine.hold.cost.push(...(await lat('true', 'cost')).filter((v) => v !== null));
        M.fine.fade.cost.push(...(await lat('fading', 'cost')).filter((v) => v !== null));
        M.wf.hold.push(...(await latWf('true')).filter((v) => v !== null)); M.wf.fade.push(...(await latWf('fading')).filter((v) => v !== null));
        // PARKED - SUPERSEDED by THE SWAP KEY (Nick's ruling 1, Nov 6): the controls leave out the day swap key. The line(s) that stood, verbatim (the successor is the line below this block):
        // M.fine.pre.cost.push(...(await app.evalJs(`window.__lat.filter((x) => x.key < ${tailAt} && x.flash === 'false').map((x) => window.__val(x, 'cost'))`)).filter((v) => v !== null));
        // M.restPre.push(...await app.evalJs(`window.__lat.filter((x) => x.key < ${tailAt} && x.flash === 'false').map((x) => x.ms)`));
        { const b = await burst(`x.key < ${tailAt} && x.flash === 'false'`); M.burstsPre.push(b); M.restPre.push(...swapless(b, 'ms')); M.fine.pre.cost.push(...swapless(b, 'cost')); }
        M.wf.pre.push(...swapless(await burstWf(`x.key < ${tailAt} && x.flash === 'false'`), 'ms'));
        // WHERE the slow frames fell: a fade key more than 20 ms over that round's fade median (or over 50 ms outright), with its offset from the moment the fade began and from the moment it ended
        const att = await app.evalJs(`(() => {
          const fl = window.__fl, tF = (fl.find((x) => x[1] === 'fading') || [null])[0], iT = fl.findIndex((x) => x[1] === 'true');
          const tE = iT >= 0 ? (fl.slice(iT).find((x) => x[1] === 'false') || [null])[0] : null;
          const f = window.__lat.filter((x) => x.flash === 'fading'); const ms = f.map((x) => x.ms).sort((a, b) => a - b); const med = ms.length ? ms[Math.floor(ms.length / 2)] : null;
          const slow = f.filter((x) => med !== null && (x.ms > med + 20 || x.ms > 50)).map((x) => ({ ms: Math.round(x.ms * 10) / 10, sinceFadeStart: tF === null ? null : Math.round(x.key - tF), beforeFadeEnd: tE === null ? null : Math.round(tE - x.at) }));
          const holdSlow = window.__lat.filter((x) => x.flash === 'true' && x.ms > 50).map((x) => ({ ms: Math.round(x.ms * 10) / 10, phase: 'hold' }));
          return { fadeMs: tF !== null && tE !== null ? Math.round(tE - tF) : null, median: med === null ? null : Math.round(med * 10) / 10, slow, holdSlow };
        })()`);
        for (const k of att.slow || []) M.slowAll.push({ round, ...k });
        M.rounds.push({ round, hold: h.length, fade: f.length, fadeMs: att.fadeMs, fadeMedian: att.median, holdSlow: att.holdSlow });
        // D, per round) nothing was lost: every key is in the stored page. Read AFTER the debounced save lands (wait on the STORED value, never on a flush call)
        const want = ' tail' + 'a'.repeat(HOLD_KEYS + FADE_KEYS);
        const saved = await waitSoft(`(((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${JSON.stringify(pageId)})) || {}).text || '').includes(${JSON.stringify(want)})`, { label: 'the typed text has been saved', timeout: 10000 });
        M.lastSaved = String(await stored(pageId)).slice(-60);
        if (!saved) M.savedAll = false;
      }
      return M;
    };
    // THE MEASUREMENTS. (a) one whose own slow control caught a box stall is VOID and taken again; (b) a RED must be reproduced: the first measurement passing is the verdict; one failing is
    // measured again, and the guard fails only when two measurements fail (a third settles a split). A regression on the keystroke path - the flash's cost, the fade's repaint - shows in every
    // measurement; a one-off the box threw at the fade (measured once in 24: a fade median 6.8 ms over its control with the controls and the hold clean) does not. Every measurement is logged.
    // THE BAR FOR B AND C SINCE Dec 5 (Fable, 5:16 pm, ruling the bar table: "New reading (the key's work plus that frame's own work) becomes the bar for ... rhizome-latency's B and C bars"; "The clock stays the bar
    // for ... rhizome-latency's ceilings"). x and base are WORK + FRAME; clk is the same keys on the clock, for the 100 ms ceiling. C's shift is the cost's reference shift (REF.c2), as the probe proved it.
    const barB = (x, base, clk) => x.n >= MIN_KEYS && base.n >= MIN_KEYS && x.median <= base.median + MEDIAN_SLACK && x.p95 <= base.p95 + P95_SLACK && clk.max <= MAX_MS;
    const barC = (x, base, clk) => x.n >= MIN_KEYS && base.n >= MIN_KEYS && x.median <= base.median + REF.c2 + MEDIAN_SLACK && x.p95 <= base.p95 + P95_SLACK && clk.max <= MAX_MS;
    const judge = (m) => {
      const r = stat(m.restPre), f = stat(m.restFast), h = stat(m.holdAll), d = stat(m.fadeAll);
      // PARKED - SUPERSEDED by the reference-shift check (Fable, Nov 6; coarse-C stabilising). The line(s) that stood, verbatim (the successor is the line below this block):
//       const within = (x, rest) => x.n >= MIN_KEYS && rest.n >= MIN_KEYS && x.median <= rest.median + MEDIAN_SLACK && x.p95 <= rest.p95 + P95_SLACK && x.max <= MAX_MS;
      const within = (x, rest, ref = { c: 0, p95: 0 }) => x.n >= MIN_KEYS && rest.n >= MIN_KEYS && x.median <= rest.median + ref.c + MEDIAN_SLACK && x.p95 <= rest.p95 + ref.p95 + P95_SLACK && x.max <= MAX_MS;
      const fc = (a) => stat(a || []);
      // PARKED - SUPERSEDED by the reference-shift check (Fable, Nov 6; coarse-C stabilising). The line(s) that stood, verbatim (the successor is the line below this block):
//       const fine = (x, rest) => x.n >= MIN_KEYS && rest.n >= MIN_KEYS && x.median <= rest.median + COST_MEDIAN_SLACK;
//       return { b: within(h, r), c: within(d, f), b2: fine(fc(m.fine.hold.cost), fc(m.fine.pre.cost)), c2: fine(fc(m.fine.fade.cost), fc(m.fine.fast.cost)), noisy: r.max > REST_NOISE_MS, control: show(r), controlFast: show(f), flash: show(h), fade: show(d) };
      const fine = (x, rest, ref = 0) => x.n >= MIN_KEYS && rest.n >= MIN_KEYS && x.median <= rest.median + ref + COST_MEDIAN_SLACK;
      // PARKED - SUPERSEDED by THE SWAP KEY (Nick's ruling 1, Nov 6): a control is void when a key breaks ITS bar (the day swap key's is 70 ms). The line(s) that stood, verbatim (the successor is the line below this block):
//       return { b: within(h, r), c: within(d, f, REF), b2: fine(fc(m.fine.hold.cost), fc(m.fine.pre.cost)), c2: fine(fc(m.fine.fade.cost), fc(m.fine.fast.cost), REF.c2), noisy: r.max > REST_NOISE_MS || f.max > REST_NOISE_MS,control: show(r), controlFast: show(f), flash: show(h), fade: show(d) };
      const noisy = ![...m.burstsPre, ...m.burstsFast].every((bu) => burstOk(bu, REST_NOISE_MS));
      // PARKED, NOT DELETED (FIX, Dec 5; the new bar for B and C, above; B2, C2 and the void rule unchanged). The line that stood:
      //>      return { b: within(h, r), c: within(d, f, REF), b2: fine(fc(m.fine.hold.cost), fc(m.fine.pre.cost)), c2: fine(fc(m.fine.fade.cost), fc(m.fine.fast.cost), REF.c2), noisy, control: show(r), controlFast: show(f), flash: show(h), fade: show(d) };
      return { b: barB(fc(m.wf.hold), fc(m.wf.pre), h), c: barC(fc(m.wf.fade), fc(m.wf.fast), d), b2: fine(fc(m.fine.hold.cost), fc(m.fine.pre.cost)), c2: fine(fc(m.fine.fade.cost), fc(m.fine.fast.cost), REF.c2), noisy, control: show(r), controlFast: show(f), flash: show(h), fade: show(d) };
    };
    const attempts = [];
    let M, passes = 0, fails = 0;
    for (let n = 1; n <= MAX_MEASURES; n += 1) {
      // each attempt's own wall-clock window (UTC), so a box event can be placed against an attempt from a stamp, never an estimate (Chat 1, Nov 11:
      // turn 4 had to place a 35 s overlap by run timing). Record only: nothing below reads it.
      const t0 = new Date().toISOString();
      M = await measure();
      const t1 = new Date().toISOString();
      const j = judge(M);
      const good = j.b && j.c && j.b2 && j.c2 && M.flashPremise && M.savedAll;
      // PARKED, NOT DELETED (FIX, Dec 5; the bar's own controls void a measurement too). The two lines that stood:
      //>      attempts.push({ n, t0, t1, void: j.noisy, ok: good, control: j.control, controlFast: j.controlFast, flash: j.flash, fade: j.fade });
      //>      if (j.noisy) continue;
      const loose = !barControlQuiet(stat(M.wf.pre)) || !barControlQuiet(stat(M.wf.fast));
      attempts.push({ n, t0, t1, void: j.noisy || loose, loose, ok: good, control: j.control, controlFast: j.controlFast, flash: j.flash, fade: j.fade });
      if (!M.flashPremise) break;
      if (j.noisy || loose) continue;
      if (good) passes += 1; else fails += 1;
      if (passes >= 2 || fails >= 2 || (n === 1 && good)) break;
    }
    const { holdAll, fadeAll, slowAll, rounds, restPre, restFast, flashPremise, filterPremise, savedAll, lastSaved } = M;
    const holdSt = stat(holdAll), fadeSt = stat(fadeAll);
    // the baseline: the control bursts, pooled over the rounds of the attempt that stands
    const restSt = stat(restPre), fastSt = stat(restFast);
    // the bar's own readings (work + frame), declared before B reads them
    const wfSt = { pre: stat(M.wf.pre), hold: stat(M.wf.hold), fast: stat(M.wf.fast), fade: stat(M.wf.fade) };
    // PARKED - SUPERSEDED by the reference-shift check (Fable, Nov 6; coarse-C stabilising). The line(s) that stood, verbatim (the successor is the line below this block):
//     console.log('RL-RAW: ' + JSON.stringify({ mutantMs: MUTANT_MS, mutantStallMs: MUTANT_STALL_MS, attempts, restA, restPre, restFast, hold: holdAll, fade: fadeAll, fine: M.fine }));
    // PARKED - SUPERSEDED by THE SWAP KEY (Nick's ruling 1, Nov 6): the raw line carries the swap-key mutants and the control bursts in key order. The line(s) that stood, verbatim (the successor is the line below this block):
//     console.log('RL-RAW: ' + JSON.stringify({ mutantMs: MUTANT_MS, mutantStallMs: MUTANT_STALL_MS, mutantFadeMs: MUTANT_FADE_MS, attempts, restA, restPre, restFast, hold: holdAll, fade: fadeAll, fine: M.fine }));
    console.log('RL-RAW: ' + JSON.stringify({ mutantMs: MUTANT_MS, mutantStallMs: MUTANT_STALL_MS, mutantFadeMs: MUTANT_FADE_MS, mutantSwapMs: MUTANT_SWAP_MS, mutantSecondMs: MUTANT_SECOND_MS, attempts, restA, restPre, restFast, hold: holdAll, fade: fadeAll, fine: M.fine, bursts: { pre: M.burstsPre, fast: M.burstsFast } }));
    const allBursts = [...M.burstsPre, ...M.burstsFast], dayBursts = allBursts.filter((b) => b.day);
    const swapKeys = dayBursts.map((b) => r1(b.ms[0])).filter((x) => Number.isFinite(x));
    const otherSlow = allBursts.flatMap((b, bi) => b.ms.map((v, i) => ({ burst: bi, at: i, ms: r1(v), day: b.day })).filter((x) => !(x.at === 0 && x.day) && x.ms > REST_NOISE_MS));
    // PARKED - SUPERSEDED by THE SWAP KEY (Nick's ruling 1, Nov 6): A+ holds every key but the day swap key to the bar; the swap key is A+S's. The line(s) that stood, verbatim (the successor is the line below this block):
//     ok(`A+ the rest baselines are the control bursts typed on the crossing page seconds before the 8th word: ${restSt.n} keys at the hold's pace and ${fastSt.n} at the fade's, over ${rounds.length} round(s), ${attempts.length} measurement(s) (a slow-control key over ${REST_NOISE_MS} ms = a box stall: the measurement is void and taken again; a failing one is measured again to confirm it)`,
//       restSt.n >= MIN_KEYS && fastSt.n >= MIN_KEYS && !(restSt.max > REST_NOISE_MS) && !(fastSt.max > REST_NOISE_MS), `control ${show(restSt)} | control fast ${show(fastSt)} | A block ${show(restASt)} | attempts ${JSON.stringify(attempts)}`);
//     (inside that call, the park that stood before it - verbatim:)
//      // PARKED - SUPERSEDED by the reference-shift check (Fable, Nov 6; coarse-C stabilising). The line(s) that stood, verbatim (the successor is the line below this block):
//       restSt.n >= MIN_KEYS && fastSt.n >= MIN_KEYS && !(restSt.max > REST_NOISE_MS), `control ${show(restSt)} | control fast ${show(fastSt)} | A block ${show(restASt)} | attempts ${JSON.stringify(attempts)}`);
    ok(`A+ the rest baselines are the control bursts typed on the crossing page seconds before the 8th word: ${restSt.n} keys at the hold's pace and ${fastSt.n} at the fade's, over ${rounds.length} round(s), ${attempts.length} measurement(s) (a control key over ${REST_NOISE_MS} ms - any key but the day swap key, which is A+S's - = a box stall: the measurement is void and taken again; a failing one is measured again to confirm it)`,
      restSt.n >= MIN_KEYS && fastSt.n >= MIN_KEYS && allBursts.length > 0 && allBursts.every((b) => otherKeysOk(b, REST_NOISE_MS)), `control ${show(restSt)} | control fast ${show(fastSt)} | A block ${show(restASt)} | over ${REST_NOISE_MS} ms ${JSON.stringify(otherSlow)} | attempts ${JSON.stringify(attempts)}`);
    ok(`A+S THE SWAP KEY (Nick's ruling 1, Nov 6): by day, the first key of each control burst (the swap to the still) is at most ${SWAP_KEY_MAX_MS} ms; ${dayBursts.length} of ${allBursts.length} burst(s) by day (off the day room there is no exception: A+ holds the first key too)`,
      allBursts.length > 0 && dayBursts.every(swapKeyOk), `swap keys ${JSON.stringify(swapKeys)} | over ${REST_NOISE_MS} ms ${swapKeys.filter((x) => x > REST_NOISE_MS).length} | max ${swapKeys.length ? Math.max(...swapKeys) : null}`);
    // SUCCESSOR (FIX, Jan 1; Nick's Dec 31: the splash's rhizome on a canvas, src/arbor2/FluidField.tsx, in place of the vines). The old line:
    //> ok('B premise: every round crossed the goal and the flash was HOLDING - on main with the drop-shadow actually applied to the full field, under Arbor\'s vines with the brass copy\'s composited layer running its animation', flashPremise && filterPremise, JSON.stringify(rounds.slice(-1)));
    ok('B premise: every round crossed the goal and the flash was HOLDING - on main with the drop-shadow actually applied to the full field, under Arbor with the brass canvas\'s composited layer running its animation', flashPremise && filterPremise, JSON.stringify(rounds.slice(-1)));
    ok(`B premise: at least ${MIN_KEYS} keys were painted while data-flash was true (${rounds.length} round(s); a flash that was over before the keys landed certifies nothing)`, holdSt.n >= MIN_KEYS, show(holdSt));
    // PARKED, NOT DELETED (FIX, Dec 5; Fable, 5:16 pm: the bar is the new reading; the clock is printed beside it). The lines that stood:
    //>    ok(`B typing inside the flash is as fast as typing at rest: median within ${MEDIAN_SLACK} ms and p95 within ${P95_SLACK} ms of the rest numbers, and no key over ${MAX_MS} ms`,
    //>      holdSt.n >= MIN_KEYS && restSt.n >= MIN_KEYS && holdSt.median <= restSt.median + MEDIAN_SLACK && holdSt.p95 <= restSt.p95 + P95_SLACK && holdSt.max <= MAX_MS, `rest ${show(restSt)} | flash ${show(holdSt)}`);
    ok(`B typing inside the flash costs no more than typing at rest, on the bar (the key's work plus that frame's own work): median within ${MEDIAN_SLACK} ms and p95 within ${P95_SLACK} ms of the rest numbers; and no key over ${MAX_MS} ms on the clock`,
      barB(wfSt.hold, wfSt.pre, holdSt), `bar: rest ${show(wfSt.pre)} | flash ${show(wfSt.hold)} ; clock, printed beside: rest ${show(restSt)} | flash ${show(holdSt)}`);
    // the measurement the verdict lines stand on: if its own bar control is loose, B and C are not a verdict either way - this line says VOID and the run is taken again
    ok(`VOID-check the bar's own controls are quiet enough to judge B and C: rest and fast control (work + frame) each at a median of ${WF_VOID_MEDIAN_MS} ms or less and a p95 of ${WF_VOID_P95_MS} ms or less; over it the run is VOID, B and C neither passed nor failed`,
      barControlQuiet(wfSt.pre) && barControlQuiet(wfSt.fast), `rest ${show(wfSt.pre)} | fast ${show(wfSt.fast)}`);
    ok(`C premise: at least ${MIN_KEYS} keys were painted during the fade (enough that a percentile means something)`, fadeSt.n >= MIN_KEYS, show(fadeSt));
    const costSt = { pre: stat(M.fine.pre.cost), hold: stat(M.fine.hold.cost), fast: stat(M.fine.fast.cost), fade: stat(M.fine.fade.cost) };
    ok(`B2 main-thread time per key inside the flash (the key's handler task + the frame that paints it, ms): the median is within ${COST_MEDIAN_SLACK} ms of the same page's control - a cost the frame clock hides`,
      costSt.hold.n >= MIN_KEYS && costSt.pre.n >= MIN_KEYS && costSt.hold.median <= costSt.pre.median + COST_MEDIAN_SLACK, `control ${show(costSt.pre)} | flash ${show(costSt.hold)}`);
    // ARCHIVED PARK (#13 step 14): archive/rhizome-latency.mjs.parked.md record 1
    ok(`C2 main-thread time per key inside the fade: the median is within ${COST_MEDIAN_SLACK} ms of the fast control's PLUS the fade's reference cost (${REF.c2} ms, ${REF_SRC})`,
      costSt.fade.n >= MIN_KEYS && costSt.fast.n >= MIN_KEYS && costSt.fade.median <= costSt.fast.median + REF.c2 + COST_MEDIAN_SLACK, `control ${show(costSt.fast)} | fade ${show(costSt.fade)} | shift ${r1(costSt.fade.median - costSt.fast.median)} vs ref ${REF.c2}`);
    // PARKED, NOT DELETED (FIX, Dec 5; Fable, 5:16 pm: the bar is the new reading; the clock is printed beside it). The lines that stood:
    //>    ok(`C typing inside the fade is as fast as at rest at the same pace (the same budgets over the fade's reference shift - median +${REF.c} ms, p95 +${REF.p95} ms, ${REF_SRC} - against the fast control; no key over ${MAX_MS} ms)`, fadeSt.n >= MIN_KEYS && fastSt.n >= MIN_KEYS && fadeSt.median <= fastSt.median + REF.c + MEDIAN_SLACK && fadeSt.p95 <= fastSt.p95 + REF.p95 + P95_SLACK && fadeSt.max <= MAX_MS,
    //>      `rest ${show(fastSt)} | fade ${show(fadeSt)} | shift median ${r1(fadeSt.median - fastSt.median)} p95 ${r1(fadeSt.p95 - fastSt.p95)} vs ref ${REF.c}/${REF.p95}`);
    ok(`C typing inside the fade costs no more than at rest at the same pace, on the bar (the key's work plus that frame's own work): median within the fade's reference cost (${REF.c2} ms, ${REF_SRC}) + ${MEDIAN_SLACK} ms and p95 within ${P95_SLACK} ms of the fast control; and no key over ${MAX_MS} ms on the clock`,
      barC(wfSt.fade, wfSt.fast, fadeSt), `bar: rest ${show(wfSt.fast)} | fade ${show(wfSt.fade)} | shift median ${r1(wfSt.fade.median - wfSt.fast.median)} ; clock, printed beside: rest ${show(fastSt)} | fade ${show(fadeSt)} | shift median ${r1(fadeSt.median - fastSt.median)} p95 ${r1(fadeSt.p95 - fastSt.p95)} vs ref ${REF.c}/${REF.p95}`);
    // The slow keys against the fade's start (information, never a verdict). Fable's suspect: the full-field drop-shadow FILTER is dropped at the instant the fade begins, forcing one big repaint.
    // If the slow keys line up here (sinceFadeStart near 0), the filter is the cause.
    const near = slowAll.filter((k) => k.sinceFadeStart !== null && Math.abs(k.sinceFadeStart) <= 150);
    ok(`C attribution (information, never a verdict): ${slowAll.length} slow fade key(s) over ${rounds.length} round(s), ${near.length} within 150 ms of the fade's start - ${slowAll.length ? (near.length === slowAll.length ? 'ALL line up with the fade start (the filter drop is the suspect)' : near.length ? 'SOME line up with the fade start' : 'NONE line up with the fade start (not the filter drop)') : 'none slow'}`,
      true, JSON.stringify({ perKey: slowAll.map((k) => `r${k.round}: ${k.ms} ms @ ${k.sinceFadeStart} ms after the fade began (${k.beforeFadeEnd} ms before it ended)`), rounds }));
    ok(`D no key was dropped across the crossing: in every round the stored text ends with " tail" followed by every typed "a" (${HOLD_KEYS + FADE_KEYS} of them)`, savedAll, lastSaved);
    // ADDED (FIX, Jan 1; Fable: the typing guard watches the new canvas in place of the old vines): the crossing above adds no word, so the canvas under it only jumps. Here she writes words and it grows as she writes (under Arbor).
    {
      await seedAndReopen(pageId, 2, { n: 40, unit: 'words' });
      await arm();
      for (const ch of 'and ') { await app.typeKeys(ch); await sleep(90); }   // whatever the first key swaps is done before the canvas is read
      await sleep(300);
      const at0 = await app.evalJs("document.querySelector('.wz-rhizome-field')?.dataset.vines === 'true' ? (window.wrizoRhizome?.()?.frames ?? -1) : null");
      for (let w = 0; w < 12; w += 1) { for (const ch of 'and ') { await app.typeKeys(ch); await sleep(Math.round(90 * (0.7 + 0.6 * jit()))); } }
      await sleep(300);
      if (at0 === null) ok('G the canvas grows while she writes: under Arbor only - not run here', true, 'not the canvas');
      else {
        const at1 = await app.evalJs('window.wrizoRhizome?.()?.frames ?? -1');
        const grown = stat(swapless(await burstWf("x.flash === 'false'"), 'ms')), over = (await lat('false')).slice(1).filter((v) => v > MAX_MS);
        ok('G premise: while she writes twelve words the canvas grows (its frames advance)', at0 >= 0 && at1 > at0 + 12, `frames ${at0} -> ${at1}`);
        ok(`G typing while the canvas grows costs no more than typing at rest, on the bar: median within ${MEDIAN_SLACK} ms and p95 within ${P95_SLACK} ms of the rest control, and no key after the first over ${MAX_MS} ms`,
          grown.n >= MIN_KEYS && grown.median <= wfSt.pre.median + MEDIAN_SLACK && grown.p95 <= wfSt.pre.p95 + P95_SLACK && over.length === 0, `rest ${show(wfSt.pre)} | growing ${show(grown)} | over ${MAX_MS}: ${JSON.stringify(over)}`);
      }
    }
    // A+L THE LONG BURST (Fable's ruling A6, Nov 8): by day, LONG_KEYS steady keys (~9 a second) on the same page with a far goal; every key after the swap key
    // under the 50 ms bar. The slow keys' times and the gaps between them are printed (the period is the attribution, never a verdict).
    await seedAndReopen(pageId, 7, { n: 1000, unit: 'words' });
    await arm();
    if (await app.evalJs('!!window.__dayAtArm')) {
      await typeSteady(LONG_KEYS, 110);
      await sleep(400);
      const lb = await burst("x.flash === 'false'");
      const at = await app.evalJs("window.__lat.filter((x) => x.flash === 'false').map((x) => Math.round(x.key))");
      const slowL = lb.ms.map((v, i) => ({ key: i + 1, ms: r1(v), t: at[i] })).filter((x) => !(x.key === 1 && lb.day) && x.ms > REST_NOISE_MS);
      const gapsL = slowL.slice(1).map((x, i) => x.t - slowL[i].t);
      ok(`A+L THE LONG BURST (Fable's ruling A6, Nov 8): by day, ${LONG_KEYS} steady keys - every key after the swap key at most ${REST_NOISE_MS} ms (${lb.ms.length} painted; ${slowL.length} over)`,
        lb.day && lb.ms.length >= LONG_KEYS - 5 && otherKeysOk(lb, REST_NOISE_MS), JSON.stringify({ n: lb.ms.length, swapKey: r1(lb.ms[0]), rest: show(stat(lb.ms.slice(1))), slow: slowL, gapsMs: gapsL }));
    } else {
      ok('A+L THE LONG BURST: off the day room (main, night) - not run; it is the day room\'s check', true, 'not the day room');
    }
  });
}

if (process.env.BROWSERLESS_ONLY !== '1') {
  try { await part2(); } catch (err) { ok('PART 2 ran to the end', false, String((err && err.stack) || err).split('\n').slice(0, 3).join(' | ')); }
} else console.log('(BROWSERLESS_ONLY: PART 2 skipped - the live latency run needs a box turn)');

const failed = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  -- ' + c.detail}${c.pass && c.detail && /median/.test(c.detail) ? '  [' + c.detail + ']' : ''}`);
console.log(failed.length ? `\nRHIZOME-LATENCY VERIFY: FAIL - ${failed.length}/${checks.length} failed` : `\nRHIZOME-LATENCY VERIFY: PASS (${checks.length} checks)`);
process.exit(failed.length ? 1 : 0);
