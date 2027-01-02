// ARBOR v2 MOCKUP - NICK'S RULING B (via Fable, Nov 6): "the leaves shiver only when she's not typing. On the first key the shade swaps to the
// still picture; it goes live again on the same signal that brings the chrome back (pointer move). The drift keeps moving throughout."
// Fable's bar, the parts this file holds: (3) still under reduced motion; (4) the swap goes through the flash budget. Run pinned to day:
// WS_URL_SEARCH='?arbor2=1&arbor2room=day' (arbor2-roompin.mjs proves the pin took). Pictures of the swap: frames/arbor2-shade-look.mjs.
//   W1  at rest: the room (and the page copy, where the page is not zoomed) shows the LIVE drawing; its still picture is drawn and hidden
//   W2  the first key: the still picture shows and the live drawing has left style work (content-visibility hidden) - in the key's own frames
//   W3  the drift runs on through the swap: the room's drift is the SAME animation, never restarted (its start time unchanged), and running
//   W4  the chrome's return (the pointer moves): the live drawing is back, the still picture hidden, the drift still the same animation
//   W5  the swap goes through the flash budget: over 6 swaps, the first key (keydown -> the second frame after it) with the shade ON against the
//       same page's first key with the shade OFF (Mood's Day shadows, what the switch writes): median within 5 ms, p95 within 25 ms, none over 100
//   W6  reduced motion: at rest nothing on the shade animates; the first key swaps; nothing animates after it either
//   W7  nothing stored: localStorage holds no key or value naming the swap
//   (THE LAST FRAME, Fable Nov 6: the swap is a cut whose still is the live drawing's own last frame - W1c, W2c, W4d parked, successors below)
//   W9  the last frame, mid-shiver: a key landed while leaves shiver - the still shown (the drawing at that pose) against the live drawing paused
//       at the same pose (a test-only reveal in this page): over 9 levels on no more than 0.01% of the pixels
//   W10 the last frame, at rest: the same, for a key with no leaf moving (the shared still)
//       (W9 and W10 parked for an instrument fault, Nov 6 - successors W9b / W10b: an unzoomed page, everything held by a removable stylesheet,
//       the cut's own choice as the premise, and two control shots proving the instrument; see below)
//       (W9b and W10b parked for an instrument fault again, Nov 7 - successors W9c / W10c: the page's own id, the shade's fade pinned before the freeze)
//   (NO DRIFT, Nick Nov 7 via Fable: the swap kept, the drift dropped - W3c and W4e parked, successors W3d / W4f: the wrapper there, no drift)
//   W8  the flash copy's pre-rendered mask (Fable, Nov 6: "keep the look identical"): on ONE page, the flash held (every finite animation
//       landed, the rest paused), shot with the bitmap mask and again with the SVG mask it replaces put back (a test-only switch in this page) -
//       the two shots differ by no more than 9 levels on more than 0.01% of the pixels (the vines' shape is seeded by the session, so two runs'
//       pictures cannot be compared; one page can)
//       (W8b parked Nov 11 for an instrument fault, Fable's item 5 - successors W8c / W8c-M: the flash's own box, a fixed page, the holes
//       re-measured and held across the shots, and a misplaced-mask mutant that must be red)
import fs from 'node:fs';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';
import { freeWriteStage } from './helpers/free-write-stage.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const splashGone = (app) => app.waitFor("!document.querySelector('.wz-splash')", { timeout: 20000, label: 'splash gone' }).catch(() => {});
const q = process.env.WS_URL_SEARCH || '';
const pinned = /[?&]arbor2=1\b/.test(q) && /[?&]arbor2room=day\b/.test(q);
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; };
const p95 = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * 0.95))] : null; };
const r1 = (v) => (v == null ? null : Math.round(v * 10) / 10);

const READ = `(() => { const root = document.documentElement, room = document.querySelector('.arbor2-pergola'), d = room && room.querySelector('.arbor2-pergola-drift');
  const lay = (l) => { if (!l) return null; const live = l.querySelector('.arbor2-live'), still = l.querySelector('.arbor2-still');
    return { shown: getComputedStyle(l).display !== 'none', live: live ? getComputedStyle(live).contentVisibility : null, still: still ? getComputedStyle(still).display : null,
      stillBg: still ? /^url\\("blob:/.test(still.style.backgroundImage) : false, stillOp: still ? Number(still.style.opacity) : null,
      liveO: live ? Number(getComputedStyle(live).opacity) : null, stillO: still ? Number(getComputedStyle(still).opacity) : null, stillA: still ? Number(still.style.getPropertyValue('--arbor2-still-a')) : null,
      wc: [live, still].map((e) => (e ? getComputedStyle(e).willChange : null)), off: l.getAttribute('data-live-off') }; };
  const da = d ? d.getAnimations().find((a) => /arbor2-pergola-drift/.test(a.animationName || '')) : null;
  const anims = room ? document.getAnimations().filter((a) => { const t = a.effect && a.effect.target; return !!t && (room.contains(t)) && a.playState === 'running'; }).length : null;
  const dt = da && da.currentTime != null ? Number(da.currentTime) : null;
  return { wrap: !!d, driftT: dt, writing: root.getAttribute('data-wz-writing'), roomName: root.getAttribute('data-arbor2-room'), zoom: document.querySelector('.desk-frame-stage .mode-pagecol')?.getAttribute('data-zoom') === 'true',
    room: lay(room), page: lay(document.querySelector('.desk-frame-stage .mode-page > .arbor2-pagesh')), drift: da ? { name: da.animationName, start: da.startTime, state: da.playState } : null, running: anims,
    ls: JSON.stringify(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])) }; })()`;
const METER = "(() => { if (window.__swapMeter) return true; window.__swapMeter = true; window.__lat = []; document.addEventListener('keydown', (e) => { const t0 = e.timeStamp; requestAnimationFrame(() => requestAnimationFrame(() => window.__lat.push(performance.now() - t0))); }, true); return true; })()";
const backToRest = async (app) => {
  for (let i = 0; i < 12; i += 1) { await app.mouseMove(40 + i * 30, 200 + (i % 4) * 25); await sleep(60); }
  await app.waitFor("document.documentElement.getAttribute('data-wz-writing') !== 'true'", { label: 'chrome returned', timeout: 6000 }).catch(() => {});
  await sleep(3400);   // the shade's 3 s fade back in, landed
};
const firstKeys = async (app, n) => {
  const out = [];
  for (let i = 0; i < n; i += 1) {
    await backToRest(app);
    await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    const before = await app.evalJs('window.__lat.length');
    await app.typeKeys(i % 2 ? 'a' : 'e');
    await sleep(400);
    const lat = await app.evalJs(`window.__lat[${before}] ?? null`);
    out.push(lat);
  }
  return out;
};

await withHarness(async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4');");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.emulateDpr(1, 1400, 900);
  await app.goto('/project/new');
  await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker' });
  await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
  await app.click('Start writing');
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'PageEditor mounted' });
  await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
  await splashGone(app);
  await app.waitFor("!!document.querySelector('.arbor2-pergola .arbor2-still') && /^url\\(\"blob:/.test(document.querySelector('.arbor2-pergola .arbor2-still').style.backgroundImage)", { label: 'still picture drawn', timeout: 6000 }).catch(() => {});
  await app.evalJs(METER);
  await backToRest(app);
  const rest = await app.evalJs(READ);
  const liveOk = (l) => !!l && l.live === 'visible' && l.still === 'none' && l.stillBg === true;
  // PARKED 2026-11-06, never run (SUPERSEDED by Fable's ruling (c): the still picture is never display:none now - it waits at opacity 0 to
  // cross-fade in - and its strength moved to --arbor2-still-a). Original, verbatim:
  // ok('W1 at rest: the room shows the live drawing, its still picture drawn and hidden (and the page copy too, where the page is not zoomed)',
  //   rest.roomName === 'day' && liveOk(rest.room) && Math.abs(rest.room.stillOp - 0.2) < 0.001 && (rest.zoom || (liveOk(rest.page) && Math.abs(rest.page.stillOp - 0.034) < 0.0005)), JSON.stringify(rest));
  // SUCCESSOR W1c: at rest the live drawing shows at full (in style work), the still picture is drawn and waits at opacity 0 with the layer's
  // strength as its target (room 0.2, page 0.034), both on the compositor (will-change: opacity).
  const restC = (l, a) => !!l && l.live === 'visible' && l.liveO === 1 && l.stillO === 0 && l.stillBg === true && Math.abs(l.stillA - a) < 0.0005 && l.wc.every((w) => /opacity/.test(w)) && l.off === null;
  // PARKED 2026-11-06 (SUPERSEDED by THE LAST FRAME, Fable Nov 6: the swap is a cut - no cross-fade, so no will-change on the two). Original, verbatim:
  // ok('W1c at rest: the live drawing at full, the still picture drawn and waiting at 0 (target: the layer\'s strength), both will-change: opacity',
  //   rest.roomName === 'day' && restC(rest.room, 0.2) && (rest.zoom || restC(rest.page, 0.034)), JSON.stringify(rest));
  // SUCCESSOR W1d: at rest the live drawing at full and in style work, the still picture drawn and waiting at 0 (its target the layer's strength).
  const restD = (l, a) => !!l && l.live === 'visible' && l.liveO === 1 && l.stillO === 0 && l.stillBg === true && Math.abs(l.stillA - a) < 0.0005 && l.off === null;
  ok('W1d at rest: the live drawing at full and in style work, the still picture drawn and waiting at 0 (its target the layer\'s strength)',
    // PARKED 2026-11-10 (SUPERSEDED - FABLE, Nov 10, 2:15 pm, item 7 (the Wrizors' B1 on r23): the PAGE's share of the shade goes from 3.4% to 2.8% so its ink reads 14.0:1 or better as drawn under the 1.5x shade; the panels and bars keep 3.4%, the room 20%). Original, verbatim:
    // rest.roomName === 'day' && restD(rest.room, 0.2) && (rest.zoom || restD(rest.page, 0.034)), JSON.stringify(rest));
    // SUCCESSOR: the page's copy at 0.028 (everything else as it stood)
    // PARKED 2026-11-10 (SUPERSEDED - FABLE RULED, Nov 10, 3:45 pm, item 7: the page's share of the shade is 2.5% - at 2.8% the darkest shaded paper drew (237,232,218) and the ink read 13.95:1, under the 14.0 bar (frames 42905730226)). Original, verbatim:
    // rest.roomName === 'day' && restD(rest.room, 0.2) && (rest.zoom || restD(rest.page, 0.028)), JSON.stringify(rest));
    // SUCCESSOR: the page's copy at 0.025
    // PARKED 2026-11-10 (SUPERSEDED - FABLE RULED, Nov 10, 4:50 pm, item 7: the page's share of the shade is 2.0% - at 2.5% the darkest shaded paper drew (238,232,219) and the ink read 13.98:1, under the 14.0 bar (frames 42917675987)). Original, verbatim:
    // rest.roomName === 'day' && restD(rest.room, 0.2) && (rest.zoom || restD(rest.page, 0.025)), JSON.stringify(rest));
    // SUCCESSOR: the page's copy at 0.020
    rest.roomName === 'day' && restD(rest.room, 0.2) && (rest.zoom || restD(rest.page, 0.020)), JSON.stringify(rest));

  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  await app.typeKeys('w');
  await app.evalJs('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))');
  const k1 = await app.evalJs(READ);
  await sleep(Math.max(0, 100 - 34));
  const k100 = await app.evalJs(READ);
  await sleep(220);
  const k1c = await app.evalJs(READ);
  const stillOk = (l) => !!l && l.live === 'hidden' && l.still === 'block';
  // PARKED 2026-11-06, never run (SUPERSEDED by Fable's ruling (c): the swap is a 200 ms cross-fade, not a cut in the key's own frames).
  // Original, verbatim:
  // ok('W2 the first key: the still picture shows and the live drawing has left style work, in the key\'s own frames', k1.writing === 'true' && stillOk(k1.room) && (k1.zoom || stillOk(k1.page)), JSON.stringify(k1));
  // SUCCESSOR W2c: in the key's own frames the cross-fade has begun (the still picture above 0 and below its strength, the live drawing below 1);
  // 320 ms later it has landed - the still picture at the layer's strength, the live drawing at 0 and out of style work (data-live-off).
  const midC = (l) => !!l && l.stillO > 0 && l.stillO < l.stillA && l.liveO < 1;
  const landC = (l) => !!l && Math.abs(l.stillO - l.stillA) < 0.001 && l.liveO === 0 && l.live === 'hidden' && l.off === 'true';
  // PARKED 2026-11-06 (SUPERSEDED - Fable, Nov 6: "W2c -> its successor 'begins within 100 ms': APPROVED (park the original verbatim)"; turn
  // 08:50Z: the swap rides the chrome's signal, which lands a frame or two after the key's own frames). Original, verbatim:
  // ok('W2c the first key: the cross-fade begins in the key\'s own frames and has landed 320 ms later (still at strength, live at 0 and out of style work)',
  //   k1.writing === 'true' && midC(k1.room) && landC(k1c.room) && (k1c.zoom || landC(k1c.page)), JSON.stringify({ key: k1.room, landed: k1c.room, page: k1c.page }));
  // SUCCESSOR W2d (approved "begins within 100 ms"; the swap is now THE LAST FRAME's cut): within 100 ms of the key the still picture stands at
  // the layer's strength and the live drawing is at 0 and out of style work - and still so 320 ms on.
  ok('W2d the first key: within 100 ms the still stands at the layer\'s strength and the live drawing is at 0 and out of style work (and still so 320 ms on)',
    k100.writing === 'true' && landC(k100.room) && (k100.zoom || landC(k100.page)) && landC(k1c.room), JSON.stringify({ at100: k100.room, page: k100.page, at320: k1c.room }));
  // PARKED 2026-11-06 (SUPERSEDED by Fable, Nov 6: "My error: Nick's B ruled only the shiver. r19's rule stands (the drift pauses while
  // writing). Fix the check, not the build." - turn 08:08Z read the drift paused at the key, start time null). Original, verbatim:
  // ok('W3 the drift runs on through the swap: the room\'s drift is the same animation (start time unchanged), running', !!rest.drift && !!k1.drift && rest.drift.start === k1.drift.start && k1.drift.state === 'running', JSON.stringify({ rest: rest.drift, key: k1.drift }));
  // SUCCESSOR W3c: r19's rule - the room's drift runs at rest and PAUSES on the first key (the same named animation), held where it was.
  // PARKED 2026-11-07 (SUPERSEDED by Nick's no-drift ruling, Nov 7, via Fable: there is no drift to run or pause). Original, verbatim:
  // ok('W3c the drift (r19): running at rest, paused on the first key - the same animation, held where it was', !!rest.drift && rest.drift.state === 'running' && !!k1c.drift && k1c.drift.name === rest.drift.name && k1c.drift.state === 'paused'
  //   && k1c.driftT != null && rest.driftT != null && k1c.driftT >= rest.driftT, JSON.stringify({ rest: { ...rest.drift, t: rest.driftT }, key: { ...k1c.drift, t: k1c.driftT } }));
  // SUCCESSOR W3d: NO DRIFT - the room's wrapper is there (the liveness half) at rest and on the first key, and no drift animation runs on it.
  ok('W3d no drift (Nick, Nov 7): the room\'s wrapper is there at rest and on the first key, and no drift animation is on it', !!rest.wrap && !!k1c.wrap && rest.drift === null && k1c.drift === null,
    JSON.stringify({ rest: { wrap: rest.wrap, drift: rest.drift }, key: { wrap: k1c.wrap, drift: k1c.drift } }));
  await backToRest(app);
  const back = await app.evalJs(READ);
  // PARKED 2026-11-06, never run (SUPERSEDED by Fable's ruling (c): on the return the still picture fades out to 0, it is not display:none).
  // Original, verbatim:
  // ok('W4 the chrome\'s return: the live drawing is back, the still picture hidden, the drift still the same animation', back.writing !== 'true' && liveOk(back.room) && (back.zoom || liveOk(back.page)) && !!back.drift && back.drift.start === rest.drift.start, JSON.stringify(back));
  // SUCCESSOR W4c: the return - the live drawing back in style work and at full, the still picture back at 0, the drift the same animation.
  // PARKED 2026-11-06 (SUPERSEDED by Fable, Nov 6, as W3: the drift pauses while writing, so a resume takes a new start time - turn 08:08Z read
  // 156.6 at rest and 873.2 after the return; the rest of W4c held). Original, verbatim:
  // ok('W4c the chrome\'s return: the live drawing back at full and in style work, the still picture back at 0, the drift still the same animation',
  //   back.writing !== 'true' && restC(back.room, 0.2) && (back.zoom || restC(back.page, 0.034)) && !!back.drift && back.drift.start === rest.drift.start, JSON.stringify(back));
  // SUCCESSOR W4d: the return - the live drawing back at full and in style work, the still picture at 0, and the drift RESUMED from where it
  // paused (running again, its time on from the paused time, never back to the start).
  // PARKED 2026-11-06 (SUPERSEDED by THE LAST FRAME: its restC asked for will-change, which the cut no longer sets). Original, verbatim:
  // ok('W4d the chrome\'s return: the live drawing back at full and in style work, the still picture at 0, the drift resumed from where it paused (not restarted)',
  //   back.writing !== 'true' && restC(back.room, 0.2) && (back.zoom || restC(back.page, 0.034)) && !!back.drift && back.drift.state === 'running' && back.driftT != null && k1c.driftT != null && back.driftT >= k1c.driftT,
  //   JSON.stringify({ ...back, ls: undefined, pausedT: k1c.driftT }));
  // SUCCESSOR W4e: the same return, read with W1d's reading.
  // PARKED 2026-11-07 (SUPERSEDED by Nick's no-drift ruling, Nov 7, via Fable: the drift clause reads a drift that is no longer drawn; the rest
  // of W4e stands in W4f). Original, verbatim:
  // ok('W4e the chrome\'s return: the live drawing back at full and in style work, the still picture at 0, the drift resumed from where it paused (not restarted)',
  //   back.writing !== 'true' && restD(back.room, 0.2) && (back.zoom || restD(back.page, 0.034)) && !!back.drift && back.drift.state === 'running' && back.driftT != null && k1c.driftT != null && back.driftT >= k1c.driftT,
  //   JSON.stringify({ ...back, ls: undefined, pausedT: k1c.driftT }));
  // SUCCESSOR W4f: the same return, and NO DRIFT - the wrapper there, no drift animation on it.
  ok('W4f the chrome\'s return: the live drawing back at full and in style work, the still picture at 0; the wrapper there and no drift on it (Nick, Nov 7)',
    // PARKED 2026-11-10 (SUPERSEDED - FABLE, Nov 10, 2:15 pm, item 7 (the Wrizors' B1 on r23): the PAGE's share of the shade goes from 3.4% to 2.8% so its ink reads 14.0:1 or better as drawn under the 1.5x shade; the panels and bars keep 3.4%, the room 20%). Original, verbatim:
    // back.writing !== 'true' && restD(back.room, 0.2) && (back.zoom || restD(back.page, 0.034)) && !!back.wrap && back.drift === null,
    // SUCCESSOR: the page's copy at 0.028 (everything else as it stood)
    // PARKED 2026-11-10 (SUPERSEDED - FABLE RULED, Nov 10, 3:45 pm, item 7: the page's share of the shade is 2.5% - at 2.8% the darkest shaded paper drew (237,232,218) and the ink read 13.95:1, under the 14.0 bar (frames 42905730226)). Original, verbatim:
    // back.writing !== 'true' && restD(back.room, 0.2) && (back.zoom || restD(back.page, 0.028)) && !!back.wrap && back.drift === null,
    // SUCCESSOR: the page's copy at 0.025
    // PARKED 2026-11-10 (SUPERSEDED - FABLE RULED, Nov 10, 4:50 pm, item 7: the page's share of the shade is 2.0% - at 2.5% the darkest shaded paper drew (238,232,219) and the ink read 13.98:1, under the 14.0 bar (frames 42917675987)). Original, verbatim:
    // back.writing !== 'true' && restD(back.room, 0.2) && (back.zoom || restD(back.page, 0.025)) && !!back.wrap && back.drift === null,
    // SUCCESSOR: the page's copy at 0.020
    back.writing !== 'true' && restD(back.room, 0.2) && (back.zoom || restD(back.page, 0.020)) && !!back.wrap && back.drift === null,
    JSON.stringify({ ...back, ls: undefined }));

  // W5: the swap key against the same page's first key with the shade off
  const on = await firstKeys(app, 6);
  await app.evalJs("document.documentElement.setAttribute('data-arbor2-off', 'shadows')");
  const off = await firstKeys(app, 6);
  await app.evalJs("document.documentElement.removeAttribute('data-arbor2-off')");
  const okN = (a) => a.filter((v) => typeof v === 'number');
  const A = okN(on), B = okN(off);
  // PARKED 2026-11-06 (SUPERSEDED by Fable, Nov 6: "the swap key is judged by rhizome-latency's per-key budget (it passed), not against
  // shade-off. Accepted." - turn 08:08Z: 28.3 vs 13.5 ms median). Original, verbatim:
  // ok('W5 the swap goes through the flash budget: the first key with the shade ON against the shade OFF - median within 5 ms, p95 within 25 ms, none over 100',
  //   A.length === 6 && B.length === 6 && median(A) - median(B) <= 5 && p95(A) - p95(B) <= 25 && Math.max(...A) <= 100,
  //   JSON.stringify({ on: A.map(r1), off: B.map(r1), median: [r1(median(A)), r1(median(B))], p95: [r1(p95(A)), r1(p95(B))] }));
  // SUCCESSOR W5b: the swap key within rhizome-latency's per-key budget - no swap key over 100 ms (six swaps); the shade-off first keys ride
  // along as information.
  ok('W5b the swap key within the guard\'s per-key budget: none of six swap keys over 100 ms (the shade-off first keys reported beside them)',
    A.length === 6 && Math.max(...A) <= 100,
    JSON.stringify({ on: A.map(r1), off: B.map(r1), median: [r1(median(A)), r1(median(B))], p95: [r1(p95(A)), r1(p95(B))] }));

  // W6 reduced motion
  await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  try {
    await backToRest(app);
    const rm0 = await app.evalJs(READ);
    await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    await app.typeKeys('r');
    await app.evalJs('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))');
    const rm1 = await app.evalJs(READ);
    // PARKED 2026-11-06, never run (SUPERSEDED by Fable's ruling (c): the swap reads by opacity now, not display). Original, verbatim:
    // ok('W6 reduced motion: nothing on the shade animates at rest; the first key swaps; nothing animates after it', rm0.running === 0 && stillOk(rm1.room) && rm1.running === 0, JSON.stringify({ rest: { running: rm0.running }, key: { running: rm1.running, room: rm1.room } }));
    // SUCCESSOR W6c: under reduced motion nothing on the shade animates at rest; the first key is a CUT (in its own frames the still picture is
    // at strength and the live drawing at 0, no cross-fade running); nothing animates after it.
    ok('W6c reduced motion: nothing on the shade animates at rest; the first key is a cut to the still picture; nothing animates after it',
      rm0.running === 0 && !!rm1.room && Math.abs(rm1.room.stillO - rm1.room.stillA) < 0.001 && rm1.room.liveO === 0 && rm1.running === 0, JSON.stringify({ rest: { running: rm0.running }, key: { running: rm1.running, room: rm1.room } }));
  } finally { await app.emulateMedia([]); }
  // W9 / W10: THE LAST FRAME, one page, one moment - the cut's still against the live drawing paused at the same pose
  const shotCmp = (a, b) => app.evalJs(`(async () => { const load = (b64) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = 'data:image/png;base64,' + b64; });
    const [x, y] = await Promise.all([load(${JSON.stringify(a)}), load(${JSON.stringify(b)})]); const w = x.naturalWidth, h = x.naturalHeight;
    const px = (img) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(img, 0, 0); return g.getImageData(0, 0, w, h).data; };
    const A = px(x), B = px(y); let max = 0, over = 0;
    for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); if (d > 9) over++; if (d > max) max = d; }
    return { n: w * h, over, max }; })()`);
  // how many of the room's leaves are mid-shiver right now (a test-side read: the leaf animations' own times)
  const MOVINGNOW = "(() => { const r = document.querySelector('.arbor2-pergola'); if (!r) return -1; let n = 0; r.querySelectorAll('.wz-leaf').forEach((g) => { const a = g.getAnimations()[0]; if (!a || a.currentTime == null) return; const d = a.effect.getTiming().delay || 0; const t = Number(a.currentTime) - d; if (t < 0) return; const ph = t % 16000; if (ph > 0 && ph < 1400) n++; }); return n; })()";
  // PARKED 2026-11-06, an INSTRUMENT fault (Fable, Nov 6: "fix W9/W10's instrument fault"; turn 09:27Z). Three faults, none of them the build's:
  // (1) the page was ZOOMED (Typewriter on: the 1.6x page covers most of the room, the page copy is not drawn), so the shots held little of the
  // shade; (2) only the shade's animations were held, so the chrome went on fading between the two shots; (3) the hold PAUSED the leaves through
  // the Web Animations API, which takes a CSS animation out of CSS's hands for good - after W9 the leaves never ran again and W10's counter read
  // the same 18 for its whole wait. The instrument that stood (lastFrame) is replaced below; the checks that stood, verbatim:
  // ok('W9 the last frame, mid-shiver: the cut\'s still against the live drawing paused at the same pose - over 9 levels on no more than 0.01% of the pixels',
  //   lfS.moving >= 8 && lfS.over <= lfS.n * 0.0001, JSON.stringify({ ...lfS, overPct: Math.round((lfS.over / lfS.n) * 1e6) / 1e4 }));
  // ok('W10 the last frame, at rest: the cut\'s still against the live drawing at rest - over 9 levels on no more than 0.01% of the pixels',
  //   lfR.moving === 0 && lfR.over <= lfR.n * 0.0001, JSON.stringify({ ...lfR, overPct: Math.round((lfR.over / lfR.n) * 1e6) / 1e4 }));
  // SUCCESSORS W9b / W10b. The page is NOT zoomed (Typewriter off for this page, a test-only per-page setting the app already has, cleared after);
  // EVERYTHING is held by a removable test-only stylesheet (every animation paused by CSS, no transition, no caret) - never by pausing an
  // animation from script; the premise is the CUT'S OWN CHOICE (the shared still = no leaf moving, a pose picture = some), with the moving counter
  // checked against it; and two control shots prove the instrument: the same frame twice is the same picture (the hold holds), and the frame with
  // the shade hidden differs on at least 1% of the pixels (the shade is in the shot).
  const FREEZE = "*, *::before, *::after { animation-play-state: paused !important; transition: none !important; caret-color: transparent !important; }";
  const REVEAL = '.arbor2-pergola-drift > .arbor2-live{ opacity:1 !important; content-visibility:visible !important; } .arbor2-pergola-drift > .arbor2-still{ opacity:0 !important; }';
  const HIDE = '.arbor2-pergola, .arbor2-pagesh{ visibility:hidden !important; }';
  const styleOn = (id, css) => app.evalJs(`(() => { const s = document.createElement('style'); s.id = ${JSON.stringify(id)}; s.textContent = ${JSON.stringify(css)}; document.head.appendChild(s); return true; })()`);
  const styleOff = (id) => app.evalJs(`(() => { document.getElementById(${JSON.stringify(id)})?.remove(); return true; })()`);
  const frames2 = () => app.evalJs('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))');
  const STILLBG = "(() => { const s = document.querySelector('.arbor2-pergola .arbor2-still'), p = document.querySelector('.desk-frame-stage .mode-page > .arbor2-pagesh .arbor2-still'); return { room: s ? s.style.backgroundImage : null, page: p ? p.style.backgroundImage : null }; })()";
  // (W9c: the hash carries the room pin's query - '#/page/<id>?arbor2=1&arbor2room=day' - so the page's id is the part before '?'; W9b's turn
  // wrote the setting under '<id>?arbor2=1...' and the page stayed zoomed)
  const twHash = await app.evalJs('location.hash');
  const twPage = twHash.replace(/^#\/page\//, '').split('?')[0];
  await app.evalJs(`localStorage.setItem('wrizo-typewriter-page-' + ${JSON.stringify(twPage)}, 'off')`);
  await app.goto('/');
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk (typewriter off)' });
  await app.evalJs(`location.hash = ${JSON.stringify(twHash)}`);
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.arbor2-pergola .arbor2-still')", { label: 'page reopened, typewriter off', timeout: 10000 }).catch(() => {});
  // PREMISE CHANGE (driver only, Nov 10; the W9c / W10c assertions below stand VERBATIM): the per-page Typewriter setting above is read only in
  // DRAFT - the page opened in Free Write, where the zoom follows the shared setting (on by default), so the box turn of Nov 10 06:18Z (ship
  // bc33de6e) read zoom:true on both, as W9b's turn did. The page is now put in Draft by its mode tab (data-mode-key: the words are themed) and the
  // zoom waited off before the shiver; if it stays zoomed the premise still reads it and the check is red, as before.
  await app.evalJs("(() => { const b = document.querySelector('.desk-mode-tab[data-mode-key=\"draft\"]'); if (b) b.click(); return !!b; })()");
  await app.waitFor("document.querySelector('.desk-frame-stage .mode-pagecol')?.getAttribute('data-zoom') !== 'true' && !!document.querySelector('.forward-only-editor')", { label: 'Draft, unzoomed', timeout: 6000 }).catch(() => {});
  await sleep(1300);   // the mode switch's own re-persist lands ~1.1 s after it
  // W9c: the shade's 6 s writing fade is PINNED where it stands at the cut (inline opacity = its computed value, inline transition none - never a
  // script pause of an animation), BEFORE the freeze sheet: W9b's sheet cancelled the fade's transition, which jumps it to its END (opacity 0) - its
  // shots held no shade at all (hiding the shade changed 0 pixels). Unpinned at the end.
  const PIN = "(() => { document.querySelectorAll('.arbor2-pergola, .arbor2-pagesh').forEach((l) => { const o = getComputedStyle(l).opacity; l.style.transition = 'none'; l.style.opacity = o; }); return [...document.querySelectorAll('.arbor2-pergola, .arbor2-pagesh')].map((l) => l.style.opacity); })()";
  // W11's reading: how many shade layers there are and how many are asleep (data-asleep: content-visibility hidden on the drift, so nothing of the shade paints)
  const AWAKE = "(() => { const l = [...document.querySelectorAll('.arbor2-pergola, .arbor2-pagesh')]; return { layers: l.length, asleep: l.filter((x) => x.hasAttribute('data-asleep')).length }; })()";
  const UNPIN = "(() => { document.querySelectorAll('.arbor2-pergola, .arbor2-pagesh').forEach((l) => { l.style.transition = ''; l.style.opacity = ''; }); return true; })()";
  // W9c, information: the room's breeze clock as the page shows it just before the key (the cut works its pose out from the first leaf's start time,
  // read at rest - W9b's turn saw the cut keep the shared still while the counter had 8 leaves moving)
  const CLOCKNOW = "(() => { const r = document.querySelector('.arbor2-pergola'); const g = r && r.querySelector('.arbor2-live .wz-leaf'); const a = g ? g.getAnimations()[0] : null; return { asleep: r ? r.getAttribute('data-asleep') : null, liveOff: r ? r.getAttribute('data-live-off') : null, writing: document.documentElement.getAttribute('data-wz-writing'), first: a ? { state: a.playState, start: a.startTime == null ? null : Math.round(Number(a.startTime)), current: a.currentTime == null ? null : Math.round(Number(a.currentTime)), now: Math.round(Number(document.timeline.currentTime)) } : null }; })()";
  const lastFrameB = async (want) => {
    await backToRest(app);
    const restBg = await app.evalJs(STILLBG);   // at rest the still holds the SHARED bitmap (uncut puts it back)
    // wait for the breeze to be where this check wants it: mid-shiver (some leaves moving) or at rest (none), at most 18 s
    const t0 = Date.now(); let n = await app.evalJs(MOVINGNOW);
    while (Date.now() - t0 < 18000 && (want === 'shiver' ? n < 8 : n !== 0)) { await sleep(40); n = await app.evalJs(MOVINGNOW); }
    const clockAtKey = await app.evalJs(CLOCKNOW);
    await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    await app.typeKeys('s');
    await app.waitFor("document.querySelector('.arbor2-pergola')?.getAttribute('data-live-off') === 'true'", { label: 'cut', timeout: 2000 }).catch(() => {});
    // DRIVER FIX (Nov 23, W11; no assertion changes): the room reads its fade's length two frames after the key (bug #80). These two frames run after its own, so it has read the real 6 s before PIN writes transition:none.
    await frames2();
    const pinned = await app.evalJs(PIN);
    await sleep(1200);   // the key's save and its re-render land before the hold (the cut and r19's pause are already in place)
    const cutBg = await app.evalJs(STILLBG);
    const zoom = await app.evalJs("document.querySelector('.desk-frame-stage .mode-pagecol')?.getAttribute('data-zoom') === 'true'");
    const off = await app.evalJs("document.querySelector('.arbor2-pergola')?.getAttribute('data-live-off') ?? null");
    await styleOn('w9-freeze', FREEZE); await frames2(); await sleep(150);
    const a = await app.screenshot();
    const awakeA = await app.evalJs(AWAKE);
    await sleep(400);
    const a2 = await app.screenshot();   // control 1: the same frame again
    await styleOn('w9-reveal', REVEAL); await frames2(); await sleep(150);
    const b = await app.screenshot();   // the live drawing (paused by r19's rule at the pose the key found) in place of the still
    await styleOff('w9-reveal'); await styleOn('w9-hide', HIDE); await frames2(); await sleep(150);
    const c = await app.screenshot();   // control 2: the shade hidden
    const awakeC = await app.evalJs(AWAKE);
    await styleOff('w9-hide'); await styleOff('w9-freeze'); await app.evalJs(UNPIN);
    if (process.env.ARBOR_SHOTS) { fs.mkdirSync(process.env.ARBOR_SHOTS, { recursive: true }); [['still', a], ['still-again', a2], ['live', b], ['no-shade', c]].forEach(([k, s]) => fs.writeFileSync(path.join(process.env.ARBOR_SHOTS, `lastframe-b-${want}-${k}.png`), Buffer.from(s, 'base64'))); }
    const pct = (x) => (x ? Math.round((x.over / x.n) * 1e6) / 1e4 : null);
    const vs = await shotCmp(a, b), same = await shotCmp(a, a2), shade = await shotCmp(a, c);
    const choice = !restBg.room || !cutBg.room ? null : cutBg.room === restBg.room ? 'shared still' : 'pose';
    return { want, moving: n, choice, zoom, off, pinned, awake: [awakeA, awakeC], clockAtKey, vs, overPct: pct(vs), same, samePct: pct(same), shade, shadePct: pct(shade), pageChoice: !restBg.page || !cutBg.page ? null : cutBg.page === restBg.page ? 'shared still' : 'pose' };
  };
  const premiseB = (x, choice) => !!x.vs && !x.zoom && x.off === 'true' && x.choice === choice && (choice === 'pose' ? x.moving >= 8 : x.moving === 0) && x.same.over === 0 && x.shade.over >= x.shade.n * 0.01;
  // PARKED 2026-11-07, an INSTRUMENT fault again (turn 03:04Z on 99df6ef9; its own controls caught it): the page stayed zoomed (the setting was
  // written under the hash's query, not the page's id) and the freeze sheet jumped the shade's writing fade to its end (hiding the shade changed 0
  // pixels). The instrument is fixed above (W9c); the checks that stood, verbatim:
  // const lfS = await lastFrameB('shiver');
  // ok('W9b the last frame, mid-shiver: on an unzoomed page, the cut drew a POSE (the counter agreeing: 8+ leaves moving), and its still against the live drawing paused at that pose - over 9 levels on no more than 0.01% of the pixels (the hold proven: the same frame twice identical; the shade proven in the shot: hidden, 1%+ of the pixels change)',
  //   premiseB(lfS, 'pose') && lfS.vs.over <= lfS.vs.n * 0.0001, JSON.stringify(lfS));
  // const lfR = await lastFrameB('rest');
  // ok('W10b the last frame, at rest: on an unzoomed page, the cut kept the SHARED still (the counter agreeing: no leaf moving), and it against the live drawing at rest - over 9 levels on no more than 0.01% of the pixels (the same two controls)',
  //   premiseB(lfR, 'shared still') && lfR.vs.over <= lfR.vs.n * 0.0001, JSON.stringify(lfR));
  // SUCCESSORS W9c / W10c: the same premise and bar, on the fixed instrument (the page's own id; the fade pinned before the freeze); the breeze
  // clock at the key rides along as information.
  // PARKED 2026-11-10 (SUPERSEDED - Fable's ruling, Nov 10, 1:50 pm, on Nick's Nov 7 design: "the still picture fades in over about 200 ms on her
  // first key; after that nothing in the shade moves". W9c asserted r21's POSE cut (a still drawn at the moving leaves' pose) - a design that no
  // longer stands: the build keeps the SHARED still (box turns of Nov 10 06:18Z and 08:51Z: choice "shared still", 8 leaves moving, 0.0654% over).
  // W9c sampled ~1.2 s after the key, outside the 200 ms; its red was the old premise, not movement). The lines that stood, verbatim:
  // const lfS = await lastFrameB('shiver');
  // ok('W9c the last frame, mid-shiver: on an unzoomed page, the cut drew a POSE (the counter agreeing: 8+ leaves moving), and its still against the live drawing paused at that pose - over 9 levels on no more than 0.01% of the pixels (the hold proven: the same frame twice identical; the shade proven in the shot: hidden, 1%+ of the pixels change)',
  //   premiseB(lfS, 'pose') && lfS.vs.over <= lfS.vs.n * 0.0001, JSON.stringify(lfS));
  // SUCCESSOR W9d (Fable's words): a burst started mid-shiver; from 250 ms after the first key to the end of the burst NOTHING in the shade moves -
  // the room beside the page (right of the page and its opener, between the top bar and the mockup bar) shot at 250 / 700 / 1150 / 1600 / 1900 ms,
  // each against the 250 ms shot: over 9 levels on no more than 0.01% of the pixels. Held so only the shade's own movement can show: the shade's
  // writing fade pinned where it stands at the key (W9c's PIN), the rhizome and its vines hidden (they grow on her words). Premises: 8+ leaves
  // moving at the key, writing on at every shot, the cut taken (data-live-off), the region non-empty. W9d-M, in the same run: the same burst with
  // the leaves kept moving (the live drawing shown and its leaves running, a test-only sheet) - it must land (leaves moving at the shots) and FAIL
  // W9d's bar (a check that cannot go red is not run).
  // SUCCESSOR (FIX, Dec 31: the rhizome is Arbor's canvas now, so the sheet names its two layers). The old line, verbatim:
  //>   const HOLDEXTRA = '.wz-rhizome-field, .arbor2-vines, .arbor2-vines-flash{ visibility:hidden !important; }';
  const HOLDEXTRA = '.wz-rhizome-field, .arbor2-fluid, .arbor2-fluid-flash{ visibility:hidden !important; }';
  // PARKED 2026-12-04 (SUPERSEDED - Fable, Dec 4: "the leaves' animation runs only for its 1.4 s shiver in each 16 s and is at rest between"; a leaf has no animation between gusts, and in one it is 1.4 s, one iteration). Original, verbatim:
  // const LEAVES_MOVE = '.arbor2-pergola .arbor2-live{ opacity:1 !important; content-visibility:visible !important; visibility:visible !important; } .arbor2-pergola .arbor2-still{ opacity:0 !important; } .arbor2-pergola .wz-leaf{ animation-play-state:running !important; }';
  // SUCCESSOR (the mutant sheet): a gust is a one-shot now, so "the leaves kept moving" also keeps them going round
  const LEAVES_MOVE = '.arbor2-pergola .arbor2-live{ opacity:1 !important; content-visibility:visible !important; visibility:visible !important; } .arbor2-pergola .arbor2-still{ opacity:0 !important; } .arbor2-pergola .wz-leaf{ animation-play-state:running !important; animation-iteration-count:infinite !important; }';
  const REGION = "(() => { const p = document.querySelector('.desk-frame-stage .mode-page').getBoundingClientRect(); const bar = document.querySelector('.arbor2-bar'); const top = document.querySelector('.chrome-top.sprint-nav'); const br = bar ? bar.getBoundingClientRect() : null; const tb = top ? top.getBoundingClientRect().bottom : 60; return { x0: Math.ceil(p.right + 40), x1: Math.floor(innerWidth - 24), y0: Math.ceil(tb + 24), y1: Math.floor(Math.min(innerHeight - 24, br ? br.top - 12 : innerHeight - 24)), dpr: devicePixelRatio || 1 }; })()";
  const regionCmp = (a, b, R) => app.evalJs(`(async () => { const load = (b64) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = 'data:image/png;base64,' + b64; });
    const [x, y] = await Promise.all([load(${JSON.stringify(a)}), load(${JSON.stringify(b)})]); const R = ${JSON.stringify(R)}, k = x.naturalWidth / innerWidth;
    const sx = Math.round(R.x0 * k), sy = Math.round(R.y0 * k), w = Math.max(0, Math.round((R.x1 - R.x0) * k)), h = Math.max(0, Math.round((R.y1 - R.y0) * k)); if (!w || !h) return { n: 0, over: 0, max: 0 };
    const px = (img) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(img, sx, sy, w, h, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
    const A = px(x), B = px(y); let max = 0, over = 0;
    for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); if (d > 9) over++; if (d > max) max = d; }
    return { n: w * h, over, max }; })()`);
  const burstStill = async (mutant) => {
    await backToRest(app);
    const t0w = Date.now(); let n = await app.evalJs(MOVINGNOW);
    while (Date.now() - t0w < 18000 && n < 8) { await sleep(40); n = await app.evalJs(MOVINGNOW); }
    await styleOn('w9d-hold', HOLDEXTRA); if (mutant) await styleOn('w9d-mutant', LEAVES_MOVE);
    const R = await app.evalJs(REGION);
    await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    await app.typeKeys('s');
    const k0 = Date.now();
    await app.waitFor("document.querySelector('.arbor2-pergola')?.getAttribute('data-live-off') === 'true'", { label: 'cut', timeout: 1000 }).catch(() => {});
    // DRIVER FIX (Nov 23, W11; no assertion changes): the room reads its fade's length two frames after the key (bug #80). These two frames run after its own, so it has read the real 6 s before PIN writes transition:none.
    await frames2();
    const pinned = await app.evalJs(PIN);
    const marks = [250, 700, 1150, 1600, 1900], shots = []; let nextKey = 120;
    while (shots.length < marks.length) {
      const el = Date.now() - k0;
      if (el >= marks[shots.length]) {
        const s = await app.screenshot();
        shots.push({ at: Date.now() - k0, s, awake: await app.evalJs(AWAKE), moving: await app.evalJs(MOVINGNOW), leafT: await app.evalJs(LEAFT), writing: await app.evalJs("document.documentElement.getAttribute('data-wz-writing')"), off: await app.evalJs("document.querySelector('.arbor2-pergola')?.getAttribute('data-live-off') ?? null") });
      } else if (el >= nextKey) { await app.typeKeys('s'); nextKey += 120; }
      else await sleep(8);
    }
    await styleOff('w9d-hold'); if (mutant) await styleOff('w9d-mutant'); await app.evalJs(UNPIN);
    const diffs = [];
    for (const x of shots.slice(1)) diffs.push(await regionCmp(shots[0].s, x.s, R));
    const pct = (d) => (d.n ? Math.round((d.over / d.n) * 1e6) / 1e4 : null);
    return { mutant, movingAtKey: n, R, pinned, shots: shots.map((x) => ({ at: x.at, awake: x.awake, moving: x.moving, leafT: x.leafT, writing: x.writing, off: x.off })), diffs: diffs.map((d) => ({ ...d, pct: pct(d) })) };
  };
  // the room's first leaf's own animation clock: it ADVANCES only while the leaves really move (paused, it stands; the moving counter alone reads a paused pose as moving)
  const LEAFT = "(() => { const g = document.querySelector('.arbor2-pergola .wz-leaf'); const a = g ? g.getAnimations()[0] : null; return a && a.currentTime != null ? Math.round(Number(a.currentTime)) : null; })()";
  const premiseD = (x) => x.movingAtKey >= 8 && x.diffs.length === 4 && x.diffs.every((d) => d.n > 0) && x.shots.every((s) => s.writing === 'true' && s.off === 'true');
  const stillOkD = (x) => x.diffs.every((d) => d.over <= d.n * 0.0001);
  const wd = await burstStill(false);
  ok('W9d her first keys mid-shiver: from 250 ms after the first key to the end of the burst nothing in the shade moves - the room beside the page shot at 250 / 700 / 1150 / 1600 / 1900 ms, each over 9 levels on no more than 0.01% of its pixels against the 250 ms shot (the fade pinned, the rhizome hidden)',
    premiseD(wd) && stillOkD(wd), JSON.stringify(wd));
  const wm = await burstStill(true);
  // PARKED 2026-12-04 (SUPERSEDED - Fable, Dec 4: "the leaves' animation runs only for its 1.4 s shiver in each 16 s and is at rest between"; a leaf has no animation between gusts, and in one it is 1.4 s, one iteration). Original, verbatim:
  // ok('W9d-M (mutant, the leaves kept moving): it landed (the leaf animation clock ran on across the shots) and W9d\'s bar is RED on it',
    // premiseD(wm) && wm.shots[0].leafT != null && wm.shots[wm.shots.length - 1].leafT > wm.shots[0].leafT + 1000 && !stillOkD(wm), JSON.stringify(wm));
  // SUCCESSOR W9e-M
  ok('W9e-M (mutant, the leaves kept moving round): it landed (the leaf animation clock ran on across the shots) and W9d\'s bar is RED on it',
    premiseD(wm) && wm.shots[0].leafT != null && wm.shots[wm.shots.length - 1].leafT > wm.shots[0].leafT + 1000 && !stillOkD(wm), JSON.stringify(wm));
  const lfR = await lastFrameB('rest');
  ok('W10c the last frame, at rest: on an unzoomed page, the cut kept the SHARED still (the counter agreeing: no leaf moving), and it against the live drawing at rest - over 9 levels on no more than 0.01% of the pixels (the same two controls)',
    premiseB(lfR, 'shared still') && lfR.vs.over <= lfR.vs.n * 0.0001, JSON.stringify(lfR));
  // W11 (Nov 23, the instrument under W9d-M and W10c): since bug #80 (d159f5a48) the room reads its fade's length two frames AFTER the key. PIN writes transition:none, so a PIN that lands first
  // reads as a 0 s fade: the shade goes to sleep 250 ms after the key, nothing of it paints, W9d-M's moving leaves change 0 pixels and W10c's 'hide the shade' control changes 0 pixels. W9d is then green blind.
  const awakeAll = [...wd.shots.map((s) => s.awake), ...wm.shots.map((s) => s.awake), ...(lfR.awake || [])];
  ok('W11 the instrument: the shade is awake at every shot W9d, W9d-M and W10c read (shade layers present, none with data-asleep)',
    awakeAll.length === 12 && awakeAll.every((x) => !!x && x.layers > 0 && x.asleep === 0), JSON.stringify(awakeAll));
  await app.evalJs(`localStorage.removeItem('wrizo-typewriter-page-' + ${JSON.stringify(twPage)})`);
  // W8: the flash held, two masks, one moment
  const pageId = (await app.evalJs('location.hash')).replace(/^#\/page\//, '');
  await app.goto('/');
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before seed' });
  await app.evalJs("localStorage.setItem('wrizo-writing-settings', JSON.stringify({ ...JSON.parse(localStorage.getItem('wrizo-writing-settings') || '{}'), progress: 'words', progressStyle: 'rhizome' }))");
  await app.evalJs(`(() => { window.wrizoSetWritingGoal(${JSON.stringify({ n: 8, unit: 'words' })}); window.wrizoPatchEntry(${JSON.stringify(pageId)}, { text: 'light kettle street table question morning dog' }); })()`);
  await app.reload();
  await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(pageId)}`);
  await app.waitFor("!!document.querySelector('.wz-rhizome-field')", { label: 'rhizome field', timeout: 10000 }).catch(() => {});
  await backToRest(app);
  await app.evalJs("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
  await app.typeKeys(' word');
  await app.waitFor("document.querySelector('.arbor2-vines-flash')?.getAttribute('data-mask') === 'bitmap'", { label: 'flash, bitmap mask', timeout: 4000 }).catch(() => {});
  await sleep(300);
  await app.evalJs("(() => { document.getAnimations().forEach((a) => { try { if (a.effect && Number.isFinite(a.effect.getComputedTiming().endTime)) a.finish(); else a.pause(); } catch {} }); return true; })()");
  await sleep(300);
  const maskWas = await app.evalJs("document.querySelector('.arbor2-vines-flash')?.getAttribute('data-mask') ?? null");
  const shotA = await app.screenshot();
  await app.evalJs("(() => { const f = document.querySelector('.arbor2-vines-flash'); if (!f) return false; f.style.maskImage = 'none'; f.style.webkitMaskImage = 'none'; f.querySelector(':scope > g')?.setAttribute('mask', 'url(#wz-rhizome-mask)'); return true; })()");
  await app.evalJs('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))'); await sleep(200);
  const shotB = await app.screenshot();
  const cmp = await app.evalJs(`(async () => { const load = (b64) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = 'data:image/png;base64,' + b64; });
    const [a, b] = await Promise.all([load(${JSON.stringify(shotA)}), load(${JSON.stringify(shotB)})]); const w = a.naturalWidth, h = a.naturalHeight;
    const px = (img) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(img, 0, 0); return g.getImageData(0, 0, w, h).data; };
    const A = px(a), B = px(b); let max = 0, over = 0, diff = 0;
    for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); if (d) diff++; if (d > 9) over++; if (d > max) max = d; }
    return { w, h, n: w * h, diff, over, max }; })()`);
  // (the two shots, for the Wrizors' walk by eye - Fable, Nov 6)
  if (process.env.ARBOR_SHOTS) { fs.mkdirSync(process.env.ARBOR_SHOTS, { recursive: true }); fs.writeFileSync(path.join(process.env.ARBOR_SHOTS, 'w8-flash-bitmap-mask.png'), Buffer.from(shotA, 'base64')); fs.writeFileSync(path.join(process.env.ARBOR_SHOTS, 'w8-flash-svg-mask.png'), Buffer.from(shotB, 'base64')); }
  // PARKED 2026-11-06 (SUPERSEDED by Fable, Nov 6: "W8 (0.02% > 9 levels, with the fade) is accepted pending the Wrizors' walk by eye" -
  // turn 08:08Z: 249 px of 1.26 M over 9 levels, max 173). Original, verbatim:
  // ok('W8 the flash copy\'s pre-rendered mask: the flash held on one page, the bitmap mask against the SVG mask it replaces - over 9 levels on no more than 0.01% of the pixels',
  //   maskWas === 'bitmap' && !!cmp && cmp.over <= cmp.n * 0.0001, JSON.stringify({ maskWas, ...cmp, overPct: cmp ? Math.round((cmp.over / cmp.n) * 1e6) / 1e4 : null }));
  // SUCCESSOR W8b: the bitmap mask is the one in use, and the difference stays within twice the accepted measure (0.02% -> 0.04% of the
  // pixels over 9 levels) - a regression fails; the walk judges the look.
  // PARKED 2026-11-11 (SUPERSEDED - Fable, Nov 11, 12:30 pm, item 5: "Compare only the flash's own box, on a fixed page, with a mutant that proves
  // it still catches a real mask mismatch. Only if the gap still crosses 0.04% do you touch the mask's smoothing." Box turn 5's shots placed W8b's
  // difference in two parts, neither of them the tree: (a) THE INSTRUMENT'S OWN - the field re-measures its holes only on a DOM mutation, and the hold
  // above finishes the left grip's fade-out with none, so shot A kept the faded grip's hole (a 5 x 8 px gap in a vine left of the page, max 222 levels)
  // while the swap's own style write re-measured and shot B had no hole; (b) edge anti-aliasing along the vines, whose amount moved with the
  // session-seeded drawing - 0.0037% to 0.0925% on one bar). Original, verbatim (its two shots still run above; their measure rides in W8c's detail):
  // ok('W8b the flash copy\'s pre-rendered mask in use, its difference from the SVG mask within twice the accepted 0.02% (the walk judges the look)',
  //   maskWas === 'bitmap' && !!cmp && cmp.over <= cmp.n * 0.0004, JSON.stringify({ maskWas, ...cmp, overPct: cmp ? Math.round((cmp.over / cmp.n) * 1e6) / 1e4 : null }));
  // SUCCESSOR W8c: the same bar (0.04% over 9 levels), on the flash's OWN box (the brass vines' bounding box, in the viewport) of a FIXED page, the
  // holes re-measured after the hold and proven unchanged across the two shots; W8c-M in the same run, the bitmap mask misplaced (40% to the right),
  // must land and be RED on that bar.
  // THE FIXED PAGE: its id is fixed (born through the seam) and the session clock its drawing is seeded with (RhizomeField's SESSION_START, read
  // once while the main bundle evaluates) is pinned to one instant until the document's DOMContentLoaded - a test-only init script for every
  // document from here to the end of this run; after DOMContentLoaded the page has the real clock. The drawing's hash is printed so runs compare.
  const W8_CLOCK = "(() => { if (window.__w8cClock) return; window.__w8cClock = true; const real = Date.now.bind(Date); let pinned = true; Date.now = () => (pinned ? 1767225600000 : real()); document.addEventListener('DOMContentLoaded', () => { pinned = false; }, { once: true }); })()";
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: W8_CLOCK });
  const W8_ID = 'arbor-w8c-fixed-page';
  await app.goto('/');
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before the fixed page' });
  await app.evalJs(`(() => { window.wrizoSetWritingGoal({ n: 8, unit: 'words' }); window.wrizoCreateJournalPage({ id: ${JSON.stringify(W8_ID)}, text: 'light kettle street table question morning dog', createdAt: '2026-01-01T00:00:00.000Z', origin: 'journal' }); return true; })()`);
  await app.reload();
  const clockPinned = await app.evalJs('!!window.__w8cClock');
  await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(W8_ID)}`);
  await app.waitFor("!!document.querySelector('.wz-rhizome-field') && !!document.querySelector('.forward-only-editor')", { label: 'the fixed page, its field', timeout: 10000 }).catch(() => {});
  await backToRest(app);
  await app.evalJs("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
  //>   await app.typeKeys(' word');
  //>   await app.waitFor("document.querySelector('.arbor2-vines-flash')?.getAttribute('data-mask') === 'bitmap'", { label: 'W8c flash, bitmap mask', timeout: 4000 }).catch(() => {});
  //>   await sleep(300);
  //>   await app.evalJs("(() => { document.getAnimations().forEach((a) => { try { if (a.effect && Number.isFinite(a.effect.getComputedTiming().endTime)) a.finish(); else a.pause(); } catch {} }); return true; })()");
  //>   // the instrument fault (a), removed: the shade's fade pinned (W9c's PIN, a style write), the freeze sheet (nothing new animates between the shots),
  //>   // and one inert style write on the root (an unused custom property) - each a mutation the field answers by re-measuring its holes AFTER the hold;
  //>   // the bitmap is redrawn if they changed. Then the holes and the mask must stand still: read twice, 500 ms apart, and again at shot B.
  //>   const w8Pinned = await app.evalJs(PIN);
  //>   await styleOn('w8c-freeze', FREEZE);
  //>   await app.evalJs("(() => { document.documentElement.style.setProperty('--w8c-remeasure', '1'); return true; })()");
  //>   await frames2(); await sleep(800);
  //>   const W8STATE = "(() => { const f = document.querySelector('.arbor2-vines-flash'); const g = f && f.querySelector(':scope > g'); if (!f || !g) return null; const b = g.getBoundingClientRect(), s = f.getBoundingClientRect();"
  //>     + " const html = g.innerHTML; let h = 0; for (let i = 0; i < html.length; i += 1) h = (Math.imul(h, 31) + html.charCodeAt(i)) | 0;"
  //>     + " return { mask: f.getAttribute('data-mask'), maskImage: f.style.maskImage, clip: f.style.clipPath, gMask: g.getAttribute('mask'), maskPos: getComputedStyle(f).maskPosition || getComputedStyle(f).webkitMaskPosition, drawing: { len: html.length, hash: h >>> 0 },"
  //>     + " R: { x0: Math.floor(Math.max(0, b.left, s.left)), y0: Math.floor(Math.max(0, b.top, s.top)), x1: Math.ceil(Math.min(innerWidth, b.right, s.right)), y1: Math.ceil(Math.min(innerHeight, b.bottom, s.bottom)) } }; })()";
  //>   const s1 = await app.evalJs(W8STATE);
  //>   await sleep(500);
  //>   const s1b = await app.evalJs(W8STATE);
  //>   const w8a = await app.screenshot();
  //>   await app.evalJs("(() => { const f = document.querySelector('.arbor2-vines-flash'); if (!f) return false; f.style.maskImage = 'none'; f.style.webkitMaskImage = 'none'; f.querySelector(':scope > g')?.setAttribute('mask', 'url(#wz-rhizome-mask)'); return true; })()");
  //>   await frames2(); await sleep(300);
  //>   const s2 = await app.evalJs(W8STATE);
  //>   const w8b = await app.screenshot();
  //>   // W8c-M: the bitmap mask back, MISPLACED (40% to the right: the field's left part has no mask over it) - a real mask mismatch
  //>   // PARKED 2026-11-12 (SUPERSEDED by W8c-M2 - box turn 6, F:\wrizo-work\arbor-turn6-0939Z, both swap legs: the mutant moved NO pixel, over 0 and max 0
  //>   // on 967,560. The flash's mask is sized 100% 100% (RhizomeField.tsx), and a percentage mask-position offsets by (box - mask) x %, which is 0 here:
  //>   // the mutant never misplaced anything). Original, verbatim:
  //>   // await app.evalJs(`(() => { const f = document.querySelector('.arbor2-vines-flash'); if (!f) return false; f.querySelector(':scope > g')?.removeAttribute('mask'); f.style.maskImage = ${JSON.stringify(s1 ? s1.maskImage : '')}; f.style.webkitMaskImage = ${JSON.stringify(s1 ? s1.maskImage : '')}; f.style.maskPosition = '40% 0'; f.style.webkitMaskPosition = '40% 0'; return true; })()`);
  //>   // SUCCESSOR (W8c-M2): misplaced by a LENGTH, 48 px to the right, which moves a full-size mask whatever its size
  //>   await app.evalJs(`(() => { const f = document.querySelector('.arbor2-vines-flash'); if (!f) return false; f.querySelector(':scope > g')?.removeAttribute('mask'); f.style.maskImage = ${JSON.stringify(s1 ? s1.maskImage : '')}; f.style.webkitMaskImage = ${JSON.stringify(s1 ? s1.maskImage : '')}; f.style.maskPosition = '48px 0px'; f.style.webkitMaskPosition = '48px 0px'; return true; })()`);
  //>   await frames2(); await sleep(300);
  //>   const s3 = await app.evalJs(W8STATE);
  //>   const w8m = await app.screenshot();
  //>   await app.evalJs("(() => { const f = document.querySelector('.arbor2-vines-flash'); if (f) { f.style.maskPosition = ''; f.style.webkitMaskPosition = ''; } document.documentElement.style.removeProperty('--w8c-remeasure'); return true; })()");
  //>   await styleOff('w8c-freeze'); await app.evalJs(UNPIN);
  //>   if (process.env.ARBOR_SHOTS) { fs.mkdirSync(process.env.ARBOR_SHOTS, { recursive: true }); [['bitmap-mask', w8a], ['svg-mask', w8b], ['mutant-misplaced', w8m]].forEach(([k, s]) => fs.writeFileSync(path.join(process.env.ARBOR_SHOTS, `w8c-flash-${k}.png`), Buffer.from(s, 'base64'))); }
  //>   const R8 = s1 ? s1.R : null;
  //>   const boxOk = !!R8 && R8.x1 - R8.x0 >= 40 && R8.y1 - R8.y0 >= 40;
  //>   const c8 = boxOk ? await regionCmp(w8a, w8b, R8) : null, m8 = boxOk ? await regionCmp(w8a, w8m, R8) : null;
  //>   const pct8 = (d) => (d && d.n ? Math.round((d.over / d.n) * 1e6) / 1e4 : null);
  //>   const premise8 = clockPinned && !!s1 && !!s1b && !!s2 && s1.mask === 'bitmap' && /^url\("blob:/.test(s1.maskImage || '') && s1.maskImage === s1b.maskImage && s1.clip === s1b.clip && s1.clip === s2.clip && s2.gMask === 'url(#wz-rhizome-mask)' && s2.maskImage === 'none' && s1.drawing.len > 0 && s1.drawing.hash === s2.drawing.hash && boxOk;
  //>   ok('W8c the flash copy\'s pre-rendered mask against the SVG mask, on the flash\'s OWN box of a FIXED page (the id fixed, the drawing\'s seed clock pinned), the holes re-measured after the hold and unchanged across both shots - over 9 levels on no more than 0.04% of the box\'s pixels',
  //>     premise8 && !!c8 && c8.over <= c8.n * 0.0004, JSON.stringify({ clockPinned, s1: s1 && { ...s1, maskImage: undefined, clip: s1.clip ? s1.clip.length : null }, settled: !!s1 && !!s1b && s1.maskImage === s1b.maskImage && s1.clip === s1b.clip, holesKept: !!s1 && !!s2 && s1.clip === s2.clip, box: c8 && { ...c8, overPct: pct8(c8) }, wholeScreenW8b: { maskWas, ...cmp, overPct: cmp ? Math.round((cmp.over / cmp.n) * 1e6) / 1e4 : null } }));
  //>   // PARKED 2026-11-12 (SUPERSEDED by W8c-M2: its mutant was a no-op - see the parked mutant above). Original, verbatim:
  //>   // ok('W8c-M (mutant, the bitmap mask misplaced 40% to the right): it landed (the flash layer\'s mask position reads 40%) and W8c\'s bar is RED on it',
  //>   //   premise8 && !!s3 && /40%/.test(String(s3.maskPos)) && s3.mask === 'bitmap' && !!m8 && !(m8.over <= m8.n * 0.0004), JSON.stringify({ maskPos: s3 && s3.maskPos, box: m8 && { ...m8, overPct: pct8(m8) } }));
  //>   ok('W8c-M2 (mutant, the bitmap mask misplaced 48 px to the right): it landed (the flash layer\'s mask position reads 48px) and W8c\'s bar is RED on it',
  //>     premise8 && !!s3 && /^48px/.test(String(s3.maskPos)) && s3.mask === 'bitmap' && !!m8 && !(m8.over <= m8.n * 0.0004), JSON.stringify({ maskPos: s3 && s3.maskPos, box: m8 && { ...m8, overPct: pct8(m8) } }));
  // SUCCESSOR (FIX, Dec 31; Nick, 5:41 pm: the splash's own rhizome in place of the vines, src/arbor2/FluidField.tsx). The brass copy is a canvas now, in .arbor2-fluid-flash; it wears the living
  // rhizome's own clip and bitmap mask, and there is no SVG mask left to hold the bitmap against. Her page is opaque and stands over the rhizome in this room, so the hole under her words cannot
  // be read from pixels. What can be: the brass wears the living rhizome's very hole, and that hole bites (the field's edge fade). The old lines are above, verbatim.
  // The flash's two timers (1.2 s, 2.2 s) are held for this check alone, so the three shots are all of the brass at its full.
  await app.evalJs("(() => { window.__w8cReal = window.setTimeout; window.setTimeout = (f, ms, ...a) => (ms === 1200 || ms === 2200 ? 0 : window.__w8cReal.call(window, f, ms, ...a)); return true; })()");
  await app.typeKeys(' word');
  // SUCCESSOR (FIX, Jan 1: the rhizome is drawn anew: the page’s hole is a gradient, no longer a saved bitmap). The old line:
  //> await app.waitFor("/^url\\(\"blob:/.test(document.querySelector('.arbor2-fluid-flash')?.style.maskImage || '')", { label: 'W8c flash, bitmap mask', timeout: 4000 }).catch(() => {});
  await app.waitFor("/^linear-gradient\\(/.test(document.querySelector('.arbor2-fluid-flash')?.style.maskImage || '')", { label: 'W8c flash, bitmap mask', timeout: 4000 }).catch(() => {});
  await sleep(300);
  await app.evalJs("(() => { document.getAnimations().forEach((a) => { try { if (a.effect && Number.isFinite(a.effect.getComputedTiming().endTime)) a.finish(); else a.pause(); } catch {} }); return true; })()");
  const w8Pinned = await app.evalJs(PIN);
  await styleOn('w8c-freeze', FREEZE + ' .arbor2-fluid{ visibility:hidden !important; }');   // the living rhizome out of all three shots: the brass copy is the only thing that changes
  await frames2(); await sleep(800);
  const W8STATE = "(() => { const f = document.querySelector('.arbor2-fluid-flash'), live = document.querySelector('.arbor2-fluid'), ed = document.querySelector('.forward-only-editor'); if (!f || !live || !ed) return null; const e = ed.getBoundingClientRect();"
    + " return { maskImage: f.style.maskImage, clip: f.style.clipPath, sameAsLive: f.style.maskImage === live.style.maskImage && f.style.clipPath === live.style.clipPath, opacity: getComputedStyle(f).opacity,"
    + " W: { x0: 0, y0: 0, x1: innerWidth, y1: innerHeight } }; })()";
  const s1 = await app.evalJs(W8STATE);
  const shown = await app.screenshot();
  await styleOn('w8c-gone', '.arbor2-fluid-flash{ visibility:hidden !important; }');
  await frames2(); await sleep(300);
  const gone = await app.screenshot();
  await styleOff('w8c-gone');
  // the mutant: the hole taken off the brass copy alone (no clip, no mask)
  // SUCCESSOR (FIX, Jan 1: nothing is drawn under the page now, so taking the hole off changes no pixel; the mutant cuts half the copy away instead, which the shots must see). The old line:
  //> await styleOn('w8c-bare', '.arbor2-fluid-flash{ clip-path:none !important; mask-image:none !important; -webkit-mask-image:none !important; }');
  await styleOn('w8c-bare', '.arbor2-fluid-flash{ clip-path:none !important; mask-image:linear-gradient(to right, transparent 50%, #000 50%) !important; -webkit-mask-image:linear-gradient(to right, transparent 50%, #000 50%) !important; }');
  await frames2(); await sleep(300);
  const bare = await app.screenshot();
  await styleOff('w8c-bare');
  const s1b = await app.evalJs(W8STATE);
  await styleOff('w8c-freeze'); await app.evalJs(UNPIN);
  await app.evalJs("(() => { if (window.__w8cReal) window.setTimeout = window.__w8cReal; return true; })()");
  if (process.env.ARBOR_SHOTS) { fs.mkdirSync(process.env.ARBOR_SHOTS, { recursive: true }); [['brass-shown', shown], ['brass-gone', gone], ['mutant-bare', bare]].forEach(([k, s]) => fs.writeFileSync(path.join(process.env.ARBOR_SHOTS, `w8c-flash-${k}.png`), Buffer.from(s, 'base64'))); }
  const whole = s1 ? await regionCmp(shown, gone, s1.W) : null, bite = s1 ? await regionCmp(shown, bare, s1.W) : null;
  // SUCCESSOR (FIX, Jan 1: the rhizome is drawn anew: the page’s hole is a gradient, no longer a saved bitmap). The old line:
  //> const premise8 = clockPinned && !!s1 && !!s1b && /^url\("blob:/.test(s1.maskImage || '') && !!s1.clip && s1.maskImage === s1b.maskImage && s1.clip === s1b.clip && !!whole && whole.over > 500;
  const premise8 = clockPinned && !!s1 && !!s1b && /^linear-gradient\(/.test(s1.maskImage || '') && !!s1.clip && s1.maskImage === s1b.maskImage && s1.clip === s1b.clip && !!whole && whole.over > 500;
  // SUCCESSOR (FIX, Jan 1: the rhizome is drawn anew: the page’s hole is a gradient, no longer a saved bitmap). The old line:
  //> ok('W8c [successor] the brass copy wears the living rhizome\'s own clip and bitmap mask (the same two strings, a drawn bitmap, unchanged across the shots), and the brass is on the screen',
  ok('W8c [successor] the brass copy wears the living rhizome\'s own clip and bitmap mask (the same two strings, the page’s hole as a gradient now, unchanged across the shots), and the brass is on the screen',
    premise8 && s1.sameAsLive, JSON.stringify({ clockPinned, w8Pinned, s1: s1 && { sameAsLive: s1.sameAsLive, opacity: s1.opacity }, whole: whole && { over: whole.over } }));
  // SUCCESSOR (FIX, Jan 1: nothing is drawn under the page now, so taking the hole off changes no pixel; the mutant cuts half the copy away instead, which the shots must see). The old line:
  //> ok('W8c-M2 [successor] (mutant, the clip and mask taken off the brass copy): the picture changes, so the hole is really on it and the shots can see it',
  ok('W8c-M2 [successor] (mutant, half the brass copy cut away by its mask): the picture changes, so the shots can see what its mask cuts',
    premise8 && !!bite && bite.over > 20, JSON.stringify({ premise8, bite: bite && { over: bite.over, max: bite.max } }));
  const fin = await app.evalJs(READ);
  ok('W7 nothing stored: localStorage holds no key or value naming the swap', !/arbor2-(still|live)|swap/.test(fin.ls), fin.ls.length);
  return checks;
}, { label: 'arbor2-swap' });

if (!pinned) checks.unshift({ name: 'W0 the run is pinned to the day room (WS_URL_SEARCH carries arbor2=1 and arbor2room=day)', pass: false, detail: q });
// eslint-disable-next-line no-console
console.log(JSON.stringify(checks, null, 2));
// PARKED 2026-11-11 (SUPERSEDED - my own fault: 1f73f22f parked W9c and added W9d AND W9d-M, so the file has 11 checks and this count was never
// raised. Every T2 run since printed "VERIFY: FAIL - 0/11 failed" with every check green - box turns 4 and 5, 15:55Z and 17:00Z Nov 11). Original, verbatim:
// const pass = checks.length === 10 && checks.every((c) => c.pass);
// SUCCESSOR: the count the file now has, and the verdict names it when the count is what fails (never again "FAIL - 0/n failed").
// PARKED 2026-11-11 (SUPERSEDED - Fable, Nov 11, 12:30 pm, item 5: W8b parked, W8c and W8c-M added - one more check). Original, verbatim:
// const WANT_CHECKS = 11;
// SUCCESSOR: twelve.
// PARKED 2026-11-23 (SUPERSEDED - W11 added, the instrument under W9d-M and W10c: one more check). Original, verbatim:
// const WANT_CHECKS = 12;
// SUCCESSOR: thirteen.
const WANT_CHECKS = 13;
const pass = checks.length === WANT_CHECKS && checks.every((c) => c.pass);
// eslint-disable-next-line no-console
console.log(pass ? `\nARBOR2-SWAP VERIFY: PASS (${checks.length} checks)` : `\nARBOR2-SWAP VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length !== WANT_CHECKS ? ` (and ${checks.length} checks ran where ${WANT_CHECKS} were expected)` : ''}`);
process.exit(pass ? 0 : 1);
