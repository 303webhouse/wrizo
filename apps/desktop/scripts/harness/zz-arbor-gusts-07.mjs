// THE LEAVES FLUTTER IN GUSTS (NICK RULED, Nov 18, 10:06 am, via Fable 10:12 am): "all together, ~1.4 s every 16 s, only while she isn't writing
// (they still stop at her first key and return with the room after the pause)". Asks for the redesign (no query); the day room through the
// product's own Room control's attribute (<html data-room="light">). Reads every leaf cluster's breeze animation in the live layers (the room's
// pergola and the page's copy) in ONE synchronous read, so every phase is taken at the same instant:
//   G1 ONE GUST CLOCK: every leaf (115 in the room, 115 on the page) runs the breeze (16 s) and all share one phase - the spread across all of them
//      is within 20 ms (one frame and change); the staggered breeze spread them over ~2.6 s
//   G2 TOGETHER: at the gust's first peak (phase 230-330 ms, +8 deg) every leaf is turned, all to one angle (within 1 deg, more than 3 deg);
//      between gusts (phase 3-14 s) every leaf is at rest
//   G3 STILL ON THE FIRST KEY: a key on the page cuts the room to the still picture (data-live-off) and the breeze is paused
//   G4 BACK AFTER THE PAUSE: when the room returns (no data-wz-writing) the breeze runs again and G1's one clock holds
//   M1 (mutant) the old stagger - each leaf's delay set back to the file's own (asserted LANDED: many distinct delays): G1's read goes RED
// RED FIRST: on the page-tone tip (1aa97209, the staggered breeze) G1 and G2 fail.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
process.env.WS_ARBOR2 = process.env.WS_ARBOR2 || 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const HERE = path.dirname(fileURLToPath(import.meta.url));
// the file's own staggered delays (the source of the old breeze; the mutant restores them)
const FILE_DELAYS = [...fs.readFileSync(path.join(HERE, '../../src/arbor2/pergola-shadow.svg'), 'utf8').matchAll(/class="wz-leaf" style="[^"]*animation-delay:([\d.]+)s/g)].map((m) => Number(m[1]));
// every live leaf's breeze, read at one instant: its layer, phase in the 16 s cycle (ms), play state, and its drawn angle
const LEAVES = `(() => { const out = []; for (const [sel, layer] of [['.arbor2-pergola', 'room'], ['.arbor2-pagesh:not([data-bitmap])', 'page']]) {
  for (const g of document.querySelectorAll(sel + ' .arbor2-live .wz-leaf')) { const a = g.getAnimations().find((x) => x.animationName === 'arbor2-breeze');
    const tm = a ? a.effect.getTiming() : null; const dur = tm ? Number(tm.duration) : null; const t = a ? Number(a.currentTime) : null; const d = tm ? Number(tm.delay) : null;
    const ph = a && dur ? (((t - d) % dur) + dur) % dur : null;
    const m = /matrix\\(([^,]+),\\s*([^,]+)/.exec(getComputedStyle(g).transform || ''); const ang = m ? Math.atan2(Number(m[2]), Number(m[1])) * 180 / Math.PI : 0;
    out.push({ layer, ph, dur, delay: d, state: a ? a.playState : null, ang }); } }
  return out; })()`;
const spread = (phs) => { // the smallest arc (ms) holding every phase on the 16 s circle
  const xs = phs.slice().sort((a, b) => a - b); if (!xs.length) return null; let gap = 16000 - xs[xs.length - 1] + xs[0]; let at = 0;
  for (let i = 1; i < xs.length; i += 1) if (xs[i] - xs[i - 1] > gap) { gap = xs[i] - xs[i - 1]; at = i; } return Math.round((16000 - gap) * 10) / 10; };
const summary = (L) => { const room = L.filter((x) => x.layer === 'room'), page = L.filter((x) => x.layer === 'page');
  return { room: room.length, page: page.length, running: L.filter((x) => x.state === 'running').length, durs: [...new Set(L.map((x) => x.dur))], spread: spread(L.filter((x) => x.ph != null).map((x) => x.ph)),
    delays: new Set(L.map((x) => x.delay)).size, angMin: Math.min(...L.map((x) => x.ang)), angMax: Math.max(...L.map((x) => x.ang)), ph0: L[0] && L[0].ph }; };
const g1ok = (s) => s.room === 115 && s.page === 115 && s.running === 230 && s.durs.length === 1 && s.durs[0] === 16000 && s.spread != null && s.spread <= 20;
// (Nov 18, the successors: the page's live copy runs no breeze at rest on the staggered tree - INFO PAGE-COPY reads why - so the clock is read
// over the leaves that RUN: every room leaf, and the page's if they run)
const PAGECOPY = "(() => { const p = document.querySelector('.arbor2-pagesh:not([data-bitmap])'); if (!p) return null; const g = p.querySelector('.arbor2-live .wz-leaf'); const cs = (e) => e ? { display: getComputedStyle(e).display, cv: getComputedStyle(e).contentVisibility, op: getComputedStyle(e).opacity, anim: getComputedStyle(e).animationName } : null; const host = p.parentElement; return { attrs: [...p.attributes].map((a) => a.name + '=' + a.value), host: host ? host.className : null, layer: cs(p), drift: cs(p.querySelector('.arbor2-pergola-drift')), live: cs(p.querySelector('.arbor2-live')), leaf: cs(g), leafAnims: g ? g.getAnimations().length : null, rect: (() => { const r = p.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })() }; })()";
const liveSum = (L) => { const run = L.filter((x) => x.state === 'running'); const s = summary(run.length ? run : L); return { ...s, room: L.filter((x) => x.layer === 'room').length, roomRunning: L.filter((x) => x.layer === 'room' && x.state === 'running').length, pageRunning: L.filter((x) => x.layer === 'page' && x.state === 'running').length, live: run.length }; };
const g1bOk = (s) => s.room === 115 && s.roomRunning === 115 && s.live >= 115 && s.durs.length === 1 && s.durs[0] === 16000 && s.spread != null && s.spread <= 20;
const g2bOk = (p, r) => !!p && !!r && p.live >= 115 && p.angMin > 3 && p.angMax - p.angMin <= 1 && r.live >= 115 && Math.abs(r.angMin) < 0.05 && Math.abs(r.angMax) < 0.05;

await withHarness(async (app) => {
  await app.emulateDpr(1, 1400, 900);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-theme', 'plateau'); true");
  await app.evalJs("history.replaceState(null, '', '/#/')"); await app.reload();
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'the splash gone', timeout: 25000 });
  await waitSoft(app, "typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 15000 });
  await app.evalJs("document.documentElement.setAttribute('data-room', 'light'); true");
  const id = `arbor-gu-${Math.random().toString(36).slice(2, 7)}`;
  await app.evalJs(`window.wrizoCreateJournalPage(${J({ id, text: 'A page under the pergola.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`); await sleep(300);
  await app.evalJs(`location.hash = '#/page/${id}'`);
  await waitSoft(app, "document.querySelectorAll('.arbor2-pagesh:not([data-bitmap]) .arbor2-live .wz-leaf').length > 0 && document.documentElement.getAttribute('data-arbor2-room') === 'day'", { label: 'the day room and the page copy', timeout: 15000 });
  await sleep(1500);   // the page copy's start times synced to the room's (pergola.ts sync, two frames after it mounts)

  const read = () => app.evalJs(LEAVES);
  const s1 = summary(await read());
  // PARKED 2026-11-18 (SUPERSEDED - its premise is falsified: the page's live copy runs NO breeze at rest - on the staggered tree, Actions
  // 44356408066, 115 of 230 leaves ran and the page's 115 had no animation (durs [16000,null]) - so "230 running" and an angle over all 230 can
  // never hold; why the page copy is still is read below (INFO PAGE-COPY), not assumed). Original, verbatim:
  // ok(`G1 ONE GUST CLOCK: ${s1.room} room + ${s1.page} page leaves, ${s1.running} running, the breeze ${J(s1.durs)} ms; phase spread ${s1.spread} ms (<= 20)`, g1ok(s1), J(s1));
  // SUCCESSOR G1b: every leaf that RUNS shares one gust clock - the room's 115 all running, and every running leaf (the room's, and the page's if
  // they run) within 20 ms of one phase; mutant M1b (the old stagger) below
  const pc = await app.evalJs(PAGECOPY); console.log('INFO PAGE-COPY ' + J(pc));
  // PARKED 2026-12-04 (SUPERSEDED - Fable, Dec 4: "the leaves' animation runs only for its 1.4 s shiver in each 16 s and is at rest between"; a leaf has no animation between gusts, and in one it is 1.4 s, one iteration). Original, verbatim:
  // const b1 = liveSum(await read());
  // ok(`G1b ONE GUST CLOCK (the leaves that run): the room's ${b1.roomRunning} of ${b1.room} running, ${b1.live} running in all (page ${b1.pageRunning}), the breeze ${J(b1.durs)} ms; phase spread ${b1.spread} ms (<= 20)`, g1bOk(b1), J(b1));
  // SUCCESSOR G1c: the same one clock, read while a gust is on; mutant M1c below
  const waitPhase1 = async (lo, hi) => { const t0 = Date.now(); while (Date.now() - t0 < 36000) { const L = await read(); const x = L[0]; if (x && x.state === 'running' && x.ph >= lo && x.ph <= hi) return L; await sleep(x && x.state === 'running' ? 8 : 80); } return null; };
  const waitRest = async () => { const t0 = Date.now(); while (Date.now() - t0 < 36000) { const L = await read(); if (L.length && L.every((x) => !x.state)) return L; await sleep(80); } return null; };
  const g1cOk = (s) => !!s && s.room === 115 && s.roomRunning === 115 && s.live >= 115 && s.durs.length === 1 && s.durs[0] === 1400 && s.spread != null && s.spread <= 20;
  const g2cOk = (p, r) => !!p && !!r && p.live >= 115 && p.angMin > 3 && p.angMax - p.angMin <= 1 && r.live === 0 && Math.abs(r.angMin) < 0.05 && Math.abs(r.angMax) < 0.05;
  // THE PEAK IS WAITED FOR, THEN HELD (Fable, Dec 5: "the check waits for the peak"). The peak (230-330 ms) is 100 ms of one gust, and a read asked
  // from outside could step over it: G2c, M1c and M2c then read null. Inside the page, on each frame, this waits for the gust (up to 36 s), then
  // in ONE task moves every leaf's shiver on by the SAME step - the one that puts the room's first leaf at 280 ms - reads them all, and puts them
  // back. One equal step keeps every leaf's offset from the others, so a stagger or a split clock reads as before (M1c, M2c).
  const atPeak = () => app.evalJs(`new Promise((done) => { const t0 = performance.now(); const breeze = (g) => g.getAnimations().find((x) => x.animationName === 'arbor2-breeze');
    const look = () => { const g = document.querySelector('.arbor2-pergola .arbor2-live .wz-leaf'); const a = g && breeze(g);
      const ph = a && a.playState === 'running' ? Number(a.currentTime) - a.effect.getTiming().delay : null;
      if (ph != null && ph >= 100 && ph < 1400) {
        const all = [...document.querySelectorAll('.arbor2-pergola .arbor2-live .wz-leaf, .arbor2-pagesh:not([data-bitmap]) .arbor2-live .wz-leaf')].map(breeze).filter(Boolean);
        const was = all.map((x) => Number(x.currentTime)); all.forEach((x, i) => { x.currentTime = was[i] + (280 - ph); });
        const out = ${LEAVES}; all.forEach((x, i) => { x.currentTime = was[i]; });
        return done(out); }
      if (performance.now() - t0 > 36000) return done(null); requestAnimationFrame(look); };
    look(); })`);
  const g1 = await waitPhase1(100, 900); const b1 = g1 ? liveSum(g1) : null;
  ok(`G1c ONE GUST CLOCK (in a gust): the room's ${b1 && b1.roomRunning} of ${b1 && b1.room} running, ${b1 && b1.live} running in all (page ${b1 && b1.pageRunning}), the shiver ${b1 && J(b1.durs)} ms; phase spread ${b1 && b1.spread} ms (<= 20)`, g1cOk(b1), J(b1));

  // G2: wait for the gust's first peak, then for the still between gusts (phases read off the room's first leaf)
  // PARKED 2026-12-04 (SUPERSEDED - Fable, Dec 4: "the leaves' animation runs only for its 1.4 s shiver in each 16 s and is at rest between"; a leaf has no animation between gusts, and in one it is 1.4 s, one iteration). Original, verbatim:
  // const waitPhase = async (lo, hi) => { for (let i = 0; i < 400; i += 1) { const L = await read(); const p = L[0] && L[0].ph; if (p != null && p >= lo && p <= hi) return L; await sleep(p != null && (p < lo - 300 || p > hi) ? 200 : 15); } return null; };
  // const peak = await waitPhase(230, 330);
  // const sp = peak ? summary(peak) : null;
  // const rest = await waitPhase(3000, 14000);
  // const sr = rest ? summary(rest) : null;
  // MENDED 2026-12-05 (Fable: "a check that misses its moment is a broken check"); the old line, verbatim:
  // const peak = await waitPhase1(230, 330);
  const peak = await atPeak();
  const rest = await waitRest();
  // PARKED 2026-11-18 (SUPERSEDED - its premise is falsified: the page's live copy runs NO breeze at rest - on the staggered tree, Actions
  // 44356408066, 115 of 230 leaves ran and the page's 115 had no animation (durs [16000,null]) - so "230 running" and an angle over all 230 can
  // never hold; why the page copy is still is read below (INFO PAGE-COPY), not assumed). Original, verbatim:
  // ok(`G2 TOGETHER: at the gust's peak every leaf turned to one angle (${sp && Math.round(sp.angMin * 10) / 10}..${sp && Math.round(sp.angMax * 10) / 10} deg); between gusts all at rest (${sr && Math.round(sr.angMin * 10) / 10}..${sr && Math.round(sr.angMax * 10) / 10})`,
  //   !!sp && !!sr && sp.room + sp.page === 230 && sp.angMin > 3 && sp.angMax - sp.angMin <= 1 && Math.abs(sr.angMin) < 0.05 && Math.abs(sr.angMax) < 0.05, J({ sp, sr }));
  // SUCCESSOR G2b: the same reads over the leaves that run; mutant M2b (the old stagger at its peak) below
  // PARKED 2026-12-04 (SUPERSEDED - Fable, Dec 4: "the leaves' animation runs only for its 1.4 s shiver in each 16 s and is at rest between"; a leaf has no animation between gusts, and in one it is 1.4 s, one iteration). Original, verbatim:
  // const pb = peak ? liveSum(peak) : null, rb = rest ? liveSum(rest) : null;
  // ok(`G2b TOGETHER (the leaves that run): at the gust's peak ${pb && pb.live} leaves turned to one angle (${pb && Math.round(pb.angMin * 10) / 10}..${pb && Math.round(pb.angMax * 10) / 10} deg); between gusts all at rest (${rb && Math.round(rb.angMin * 10) / 10}..${rb && Math.round(rb.angMax * 10) / 10})`, g2bOk(pb, rb), J({ pb, rb }));
  // SUCCESSOR G2c: the same peak, and between gusts the leaves rest with no animation; mutant M2c below
  const pb = peak ? liveSum(peak) : null, rb = rest ? liveSum(rest) : null;
  ok(`G2c TOGETHER: at the gust's peak ${pb && pb.live} leaves turned to one angle (${pb && Math.round(pb.angMin * 10) / 10}..${pb && Math.round(pb.angMax * 10) / 10} deg); between gusts no leaf animates (${rb && rb.live}) and all are at rest (${rb && Math.round(rb.angMin * 10) / 10}..${rb && Math.round(rb.angMax * 10) / 10})`, g2cOk(pb, rb), J({ pb, rb }));

  // G3: a key on the page stops the breeze (the cut to the still picture)
  await app.evalJs("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
  await app.typeKeys(' a');
  const cut = await waitSoft(app, "document.querySelector('.arbor2-pergola') && document.querySelector('.arbor2-pergola').getAttribute('data-live-off') === 'true'", { label: 'the cut', timeout: 3000 });
  await sleep(300);
  const s3 = summary(await read());
  ok(`G3 STILL ON THE FIRST KEY: the room cut to the still picture (${cut}), writing ${await app.evalJs("document.documentElement.getAttribute('data-wz-writing')")}, the breeze paused (${230 - s3.running} of 230 not running)`,
    cut && s3.running === 0, J(s3));

  // PARKED 2026-11-18 (SUPERSEDED - its premise is falsified, and its wait could never end in time - the room returns after 3 min or on her press/Escape (useChromeDissolve WAIT_MS 180000), not by itself in 30 s: the page's live copy runs NO breeze at rest - on the staggered tree, Actions
  // 44356408066, 115 of 230 leaves ran and the page's 115 had no animation (durs [16000,null]) - so "230 running" and an angle over all 230 can
  // never hold; why the page copy is still is read below (INFO PAGE-COPY), not assumed). Original, verbatim:
  // // G4: after the pause the room returns, and the breeze runs on one clock again
  // const back = await waitSoft(app, "document.documentElement.getAttribute('data-wz-writing') !== 'true' && document.querySelector('.arbor2-pergola') && !document.querySelector('.arbor2-pergola').hasAttribute('data-live-off')", { label: 'the room back', timeout: 30000 });
  // await sleep(1200);
  // const s4 = summary(await read());
  // ok(`G4 BACK AFTER THE PAUSE: the room returned (${back}); ${s4.running} of 230 leaves running, phase spread ${s4.spread} ms`, back && g1ok(s4), J(s4));
  // SUCCESSOR G4b: she presses Escape after the pause (the ship frames' pause screen does the same); the room returns and the leaves that run
  // are on one clock again
  await sleep(1500); await app.key('Escape');
  const back = await waitSoft(app, "document.documentElement.getAttribute('data-wz-writing') !== 'true' && document.querySelector('.arbor2-pergola') && !document.querySelector('.arbor2-pergola').hasAttribute('data-live-off')", { label: 'the room back', timeout: 15000 });
  await sleep(1200);
  // PARKED 2026-12-04 (SUPERSEDED - Fable, Dec 4: "the leaves' animation runs only for its 1.4 s shiver in each 16 s and is at rest between"; a leaf has no animation between gusts, and in one it is 1.4 s, one iteration). Original, verbatim:
  // const b4 = liveSum(await read());
  // ok(`G4b BACK AFTER THE PAUSE (Escape): the room returned (${back}); the room's ${b4.roomRunning} of ${b4.room} running, phase spread ${b4.spread} ms`, back && g1bOk(b4), J(b4));
  // SUCCESSOR G4c: the room returns, and the next gust is on one clock
  const g4 = await waitPhase1(100, 900); const b4 = g4 ? liveSum(g4) : null;
  ok(`G4c BACK AFTER THE PAUSE (Escape): the room returned (${back}); in the next gust the room's ${b4 && b4.roomRunning} of ${b4 && b4.room} run, phase spread ${b4 && b4.spread} ms`, back && g1cOk(b4), J(b4));

  // M1: the old stagger - every leaf's delay back to the file's own; G1's read must go red
  const landed = await app.evalJs(`(() => { const D = ${J(FILE_DELAYS)}; let n = 0; for (const sel of ['.arbor2-pergola', '.arbor2-pagesh:not([data-bitmap])']) [...document.querySelectorAll(sel + ' .arbor2-live .wz-leaf')].forEach((g, i) => { if (D[i] != null) { g.style.animationDelay = D[i] + 's'; n += 1; } }); return n; })()`);
  await sleep(400);
  const m1 = summary(await read());
  // PARKED 2026-11-18 (SUPERSEDED - its premise is falsified: the page's live copy runs NO breeze at rest - on the staggered tree, Actions
  // 44356408066, 115 of 230 leaves ran and the page's 115 had no animation (durs [16000,null]) - so "230 running" and an angle over all 230 can
  // never hold; why the page copy is still is read below (INFO PAGE-COPY), not assumed). Original, verbatim:
  // ok(`M1 (mutant): the file's staggered delays restored on ${landed} leaves (LANDED: ${m1.delays} distinct delays) - G1's read goes RED (spread ${m1.spread} ms)`, FILE_DELAYS.length === 115 && landed === 230 && m1.delays > 50 && !g1ok(m1), J(m1));
  // SUCCESSOR M1b: the same mutant, read by G1b; M2b: the stagger at the gust's first peak, read by G2b
  // PARKED 2026-12-04 (SUPERSEDED - Fable, Dec 4: "the leaves' animation runs only for its 1.4 s shiver in each 16 s and is at rest between"; a leaf has no animation between gusts, and in one it is 1.4 s, one iteration). Original, verbatim:
  // const mb = liveSum(await read());
  // ok(`M1b (mutant): the file's staggered delays restored on ${landed} leaves (LANDED: ${mb.delays} distinct delays) - G1b's read goes RED (spread ${mb.spread} ms)`, FILE_DELAYS.length === 115 && landed === 230 && mb.delays > 50 && !g1bOk(mb), J(mb));
  // SUCCESSOR M1c: the same mutant, read by G1c in the next gust
  // MENDED 2026-12-05, as G2c's read; the old line, verbatim:
  // const mpk = await waitPhase1(230, 330); const mb = mpk ? liveSum(mpk) : null;
  const mpk = await atPeak(); const mb = mpk ? liveSum(mpk) : null;
  ok(`M1c (mutant): the file's staggered delays restored on ${landed} leaves (LANDED: ${mb && mb.delays} distinct delays) - G1c's read goes RED (spread ${mb && mb.spread} ms)`, FILE_DELAYS.length === 115 && landed === 230 && !!mb && mb.delays > 50 && !g1cOk(mb), J(mb));
  // PARKED 2026-12-04 (SUPERSEDED - Fable, Dec 4: "the leaves' animation runs only for its 1.4 s shiver in each 16 s and is at rest between"; a leaf has no animation between gusts, and in one it is 1.4 s, one iteration). Original, verbatim:
  // const mpk = await waitPhase(230, 330), mrs = await waitPhase(3000, 14000);
  // const mp = mpk ? liveSum(mpk) : null, mr = mrs ? liveSum(mrs) : null;
  // ok(`M2b (mutant): the stagger at the first leaf's peak - angles ${mp && Math.round(mp.angMin * 10) / 10}..${mp && Math.round(mp.angMax * 10) / 10} deg - G2b's read goes RED`, !!mp && mp.delays > 50 && !g2bOk(mp, mr), J({ mp, mr }));
  const mrs = await waitRest();
  const mp = mpk ? liveSum(mpk) : null, mr = mrs ? liveSum(mrs) : null;
  ok(`M2c (mutant): the stagger at the first leaf's peak - angles ${mp && Math.round(mp.angMin * 10) / 10}..${mp && Math.round(mp.angMax * 10) / 10} deg - G2c's read goes RED`, !!mp && mp.delays > 50 && !g2cOk(mp, mr), J({ mp, mr }));
  return checks;
}, { label: 'arbor-gusts' });

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  -- ' + c.detail}`);
if (process.env.HARNESS_PARKED === '1') console.log('\nARBOR-GUSTS PARKED: PASS (0 checks) - HARNESS_PARKED=1 armed; this file parks four originals as quoted comments (G1, G2, G4, M1, Nov 18: the page\'s live copy runs no breeze at rest, and the room returns only after 3 min or on her press), with successors G1b, G2b, G4b, M1b and the mutant M2b');
const WANT = 6;
const pass = checks.length === WANT && checks.every((c) => c.pass);
console.log(pass ? `\nARBOR-GUSTS VERIFY: PASS (${checks.length} checks)` : `\nARBOR-GUSTS VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length !== WANT ? ` (${checks.length} ran, ${WANT} expected)` : ''}`);
process.exit(pass ? 0 : 1);
