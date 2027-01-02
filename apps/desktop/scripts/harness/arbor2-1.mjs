// ARBOR v2 MOCKUP - §14 item 1 (the writing page, night and day, drawers closed) + Nick's HIDDEN RHIZOME option (Oct 29).
//
// Fable's brief (handoff-ARBOR-oct29): a working mockup behind ?arbor2=1, all new CSS in styles/arbor-v2.css, the room follows the
// theme's existing Page tone (dark = night, light = day) with an in-session switch, nothing stored. Nick (Oct 29): "the option to see a
// rhizome in dark mode that is hidden until the writer completes the progress goal, at which point the whole rhizome flashes into view
// as a brass orange web and then fades back into invisibility."
//
// Written BEFORE the build is run; on main every flag-on check is red (main has no ?arbor2 at all).
//
//   F1  flag OFF: nothing of the mockup exists (no data-arbor2, no bar, no arbor2 rule in any stylesheet)
//   F2  flag ON: data-arbor2 on <html>, the bar is drawn, the room attribute is set
//   P1  THE PAGE NEVER MOVES: the .mode-page rect is identical flag-off / night / day, at 1366x768 and 1920x1080
//   T1  (parked Nov 1) the room follows the existing Page tone (data-page dark -> night, light -> day)
//   T1b unset, the room follows the clock (day 07:00-19:00), not the Page tone (Fable, Nov 1)
//   T2  the Room switch overrides it in-session, and NOTHING is stored (localStorage byte-equal before/after every switch)
//   C1  contrast, both rooms, measured from the live tokens: names (--arbor-letter, --text-hi) >= 7:1, labels (--text-mid, --text-low,
//       --arbor-guide) >= 4.5:1 on --ink-950 / 900 / 800
//   L1  night: the lamp layer breathes (arbor2-breath, 9 s) and drifts (arbor2-drift, 40 s); reduced motion: no animation (a still frame)
//       PARKED r21 (Nick's r20 note "no glow": the lamp's pool retired, its breath and drift with it). Successor L1g: night draws no pool -
//       the lamp layer has no background image and no animation. H1b likewise -> H1c.
//   L2  day: the room is the whitewash (--ink-950 #EFE6D2) and the page keeps its paper (#F3EDE1)
//   L3  (Nick, Oct 29: "I can't see that the lamplight is doing anything") the pool is ON SCREEN: at a margin point beside the page's
//       top edge, and inside the page's top fade, nothing between the viewer and body paints an opaque ground; the bar and rail keep theirs
//   N1  (Nick, Oct 29: "Let's keep that in dark mode") night's progress defaults to the hidden rhizome after a fresh load
//   H1  night + LAMP: the rhizome field is never visible, not even at the goal
//   H2  night + HIDDEN RHIZOME: invisible while growing; at the goal visible AND brass; after the fade invisible again;
//       flash budget: data-flash changes <= 3 per second
//   H3  day: the rhizome shows (visible at rest, in the leaf)
//   S1  scope: Flux under the flag keeps its own room (its --ink-950 is byte-equal flag-off vs flag-on)
//   R1  recede: while she types the mockup bar is at opacity 0
import fs from 'node:fs';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';
// census (a), Nov 10 (Fable's ruling; Chat 1's option (1)): this file runs with the browser clock pinned to midday - the room is DAY unless a step
// sets its own - and the pin is cleared in a finally (scripts/frames/mockup-kit.mjs pinClock / unpinClock; held by arbor2-room-guard.mjs G4)
import { pinClock, unpinClock } from '../frames/mockup-kit.mjs';
import { freeWriteStage } from './helpers/free-write-stage.mjs';

const SHOTS = process.env.ARBOR_SHOTS || null; // e.g. C:\Users\nickh\Downloads\arbor-mockup-frames
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// r9 DRIVER PIN (not an assertion): unset, the room now follows the CLOCK (Fable, Nov 1: Follow the clock / Always day / Always night) and
// the runner's clock is UTC. This file's checks were written for the room the page tone gave (dark = night, light = day), so after every
// flagged reload it chooses that room explicitly (data-room: Always night / Always day). The clock itself is proven in frames/arbor2-r9.mjs.
const pinRoom = (app) => app.evalJs("(() => { const r = document.documentElement; if (/[?&]arbor2=1/.test(location.search)) r.setAttribute('data-room', r.getAttribute('data-page') === 'dark' ? 'dark' : 'light'); })()");
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
// the page's paper, wherever it is drawn: the page's own background, or - on the zoomed Free Write page, under Fable's unframed ruling - the
// opaque sheet (src/arbor2/paper.ts) that stands in for it while the page's own background is transparent
const SHEET = `(() => { const p = document.querySelector('.mode-page'), k = document.querySelector('.arbor2-paper');
  const kc = k ? getComputedStyle(k) : null;
  return { sheetOn: document.documentElement.getAttribute('data-arbor2-sheet'), sheetBg: kc && kc.display !== 'none' ? kc.backgroundColor : null,
    pageBg: p ? getComputedStyle(p).backgroundColor : null }; })()`;
const PAPER_RGB = 'rgb(243, 237, 225)';
const paperThere = (sh) => !!sh && (sh.pageBg === PAPER_RGB || (sh.sheetOn === 'on' && sh.sheetBg === PAPER_RGB && sh.pageBg === 'rgba(0, 0, 0, 0)'));
const sameRect =(a, b) => !!a && !!b && ['x', 'y', 'w', 'h'].every((k) => Math.abs(a[k] - b[k]) <= 0.5);

const snap = async (app, name) => {
  if (!SHOTS) return;
  fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
};
// app.goto() navigates to base/#..., which DROPS the query; under the flag every move is a hash change instead.
const hashTo = async (app, hash) => { await app.evalJs(`location.hash = ${JSON.stringify(hash)}`); await sleep(250); };
// Every reload brings the splash back over the page; frames and visual reads wait it out (the first run's frames were all splash).
const splashGone = (app) => app.waitFor("!document.querySelector('.wz-splash')", { timeout: 20000, label: 'splash gone' }).catch(() => {});
const setFlag = async (app, on) => {
  await app.evalJs(`history.replaceState(null, '', ${JSON.stringify(on ? '/?arbor2=1' : '/')} + location.hash)`);
  await app.reload(); await pinRoom(app);
  await sleep(250);
  // read while the splash is still up (it holds for seconds after a reload): the splash's own ground and the room it sits in
  const splash = await app.evalJs("(() => { const s = document.querySelector('.wz-splash'); const v = document.querySelector('.wz-splash-veil'); return s ? { bg: getComputedStyle(s).backgroundColor, veilBg: v ? getComputedStyle(v).backgroundColor : null, room: document.documentElement.getAttribute('data-arbor2-room') } : null; })()");
  await splashGone(app);
  await sleep(300);
  return splash;
};
// (r8: the Room switch lives in the Mood menu, folded by default - the driver opens Mood first when the label is not on screen; no assertion changed)
// (r10 driver fix, no assertion changed: the Room row's buttons read "Day" / "Night" again - the Wrizors, Nov 1, spec §2e - so r9's mapping retires)
// (r17 driver: the Room row left the Mood menu for the Themes menu, under Page - the Wrizors' note, Nov 2 - with the words Light · Dark · By the clock.
// It opens the Themes pop-out, presses the word and closes the pop-out again, as a writer would. No assertion changed.)
// PARKED - SUPERSEDED (Fable, Dec 4, 10:41 pm: one choice, one name - the clock is "Automatic" in Arbor too, and Settings' row is "Shade", its two "Cool" and "Warm"; the driver presses the button by its name). The line, verbatim:
// const ROOM_WORD = { day: 'Light', night: 'Dark', clock: 'By the clock', Day: 'Light', Night: 'Dark', 'By the clock': 'By the clock' };
const ROOM_WORD = { day: 'Light', night: 'Dark', clock: 'Automatic', Day: 'Light', Night: 'Dark', 'By the clock': 'Automatic' };
// (driver fix after run 41575575711, no assertion changed: opening the Themes menu shuts the Tools drawer - main's Cascade band, requestOpen
// ('cascade') - which the Mood route never did; the picker reopens the Tools drawer when it was open before)
// PARKED - SUPERSEDED (Nick, Dec 4: icons before words; the tone is a picture that carries its name). The original, verbatim:
// const b = row && [...row.querySelectorAll('.mode-seg button')].find((x) => x.textContent.trim() === text); if (b) b.click(); if (!was) strip.click();
const pickThemesRoom = (app, which) => app.evalJs(`(async () => { const text = ${JSON.stringify(ROOM_WORD[which] ?? which)}; const strip = document.querySelector(".wz-strip-item[data-category='theme']"); if (!strip) return false;
  const tools = !!document.querySelector(".wz-sliver[data-open='true']");
  const was = strip.getAttribute('aria-pressed') === 'true'; if (!was) strip.click(); const t0 = performance.now();
  while (!document.querySelector('.wz-theme-picker') && performance.now() - t0 < 2000) await new Promise((r) => requestAnimationFrame(r));
  const row = [...document.querySelectorAll('.wz-theme-picker .mode-crow')].find((r) => r.querySelector(':scope > span')?.textContent.trim() === 'Room');
  const b = row && [...row.querySelectorAll('.mode-seg button')].find((x) => x.getAttribute('aria-label') === text); if (b) b.click(); if (!was) strip.click();
  for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r));
  if (tools && !document.querySelector(".wz-sliver[data-open='true']")) { document.querySelector('.wz-sliver-grip')?.click(); for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r)); }
  return !!b; })()`);
const pickBarMood = async (app, label0) => { const label = label0; await app.evalJs(`(() => { if ([...document.querySelectorAll('.arbor2-bar-opt')].some((x) => x.textContent.trim() === ${JSON.stringify(label)})) return; const m = [...document.querySelectorAll('.arbor2-bar-head')].find((h) => /^Mood/.test(h.textContent.trim()) && h.getAttribute('aria-expanded') !== 'true'); if (m) m.click(); })()`); await new Promise((r) => setTimeout(r, 150)); return app.evalJs(`(() => { const b = [...document.querySelectorAll('.arbor2-bar-opt')].find((x) => x.textContent.trim() === ${JSON.stringify(label)}); if (b) b.click(); return !!b; })()`); };
const pickBar = (app, label) => (['Day', 'Night', 'By the clock'].includes(label) ? pickThemesRoom(app, label) : pickBarMood(app, label));

const STATE = `(() => {
  const root = document.documentElement, cs = getComputedStyle(root), tok = (n) => cs.getPropertyValue(n).trim();
  const p = document.querySelector('.mode-page'), r = p ? p.getBoundingClientRect() : null;
  let arborRule = false;
  // SUPERSEDED (Nov 22, train I2: the reorg's Arbor sheets are part of the global stylesheet by design and key their rules on the room and tab attributes, [data-arbor2-room] and [data-arbor2-off], so the old proxy 'any rule mentions arbor2-' reads them as the mockup). The original, verbatim:
  // for (const ss of document.styleSheets) { try { for (const rule of ss.cssRules) { if (String(rule.cssText).includes('arbor2-')) { arborRule = true; break; } } } catch {} if (arborRule) break; }
  // SUCCESSOR: a rule of the MOCKUP's own (arbor-v2.css): one that names a class only the mockup draws (its bar, pergola, doors, sun, vines, logo, moss, page shadow, front); the reorg sheets name none of these (the self-check below holds that)
  // SUPERSEDED (Fable, Dec 23: the dice tray by day borrows the bar's own colours, var(--arbor2-bar); a token is not the mockup's class). The original, verbatim:
  // const MOCK = /arbor2-(bar|pergola|door|pagesh|vine|sun|front|logo|moss|brown)/;
  const MOCK = /\\.arbor2-(bar|pergola|door|pagesh|vine|sun|front|logo|moss|brown)/;
  for (const ss of document.styleSheets) { try { for (const rule of ss.cssRules) { if (MOCK.test(String(rule.cssText))) { arborRule = true; break; } } } catch {} if (arborRule) break; }
  const mockSelf = MOCK.test('.arbor2-bar{x:y}') && MOCK.test('.arbor2-pergola{x:y}') && !MOCK.test(":root[data-arbor2][data-theme='plateau'][data-arbor2-room='night'] .reorg-parts-row{x:y}") && !MOCK.test(":root[data-arbor2][data-theme='plateau']:not([data-arbor2-off~='tabs']) .arbor2-c2 #wz-tutor-tab-plan{x:y}");
  const f = document.querySelector('.wz-rhizome-field'), seg = f && f.querySelector('.wz-rhizome-seg');
  const lamp = getComputedStyle(document.body, '::before');
  const bar = document.querySelector('.arbor2-bar');
  return {
    flag: root.getAttribute('data-arbor2'), room: root.getAttribute('data-arbor2-room'), prog: root.getAttribute('data-arbor2-night-prog'),
    page: root.getAttribute('data-page'), bar: !!bar, barOpacity: bar ? getComputedStyle(bar).opacity : null, arborRule, mockSelf,
    rect: r ? { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) } : null,
    paperBg: p ? getComputedStyle(p).backgroundColor : null,
    tokens: { i950: tok('--ink-950'), i900: tok('--ink-900'), i800: tok('--ink-800'), letter: tok('--arbor-letter'), hi: tok('--text-hi'), mid: tok('--text-mid'), low: tok('--text-low'), guide: tok('--arbor-guide') },
    lampAnim: lamp.animationName, lampContent: lamp.content,
    field: f ? { flash: f.dataset.flash, vis: getComputedStyle(f).visibility, segs: f.querySelectorAll('.wz-rhizome-seg').length, stroke: seg ? getComputedStyle(seg).stroke : null, segVis: seg ? getComputedStyle(seg).visibility : null } : null,
    ls: JSON.stringify(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])),
  };
})()`;
const state = (app) => app.evalJs(STATE);
// r19 (spec draft 35 §18.1 F): under the flag the rhizome is drawn as filled vines (path.arbor2-vine in g.arbor2-vines, kept laps in
// g.arbor2-vines-past), not the stroked .wz-rhizome-seg paths the field read above names - so the successors below read the vines too: how
// many, their fills (each distinct computed fill), the vines' group opacity, and the field's own opacity (the day room's rest/writing swap).
const STATE19 = STATE.replace("segVis: seg ? getComputedStyle(seg).visibility : null }",
  "segVis: seg ? getComputedStyle(seg).visibility : null, vinesAttr: f.getAttribute('data-vines'), op: Number(getComputedStyle(f).opacity), vines: f.querySelectorAll('path.arbor2-vine').length, fills: [...new Set([...f.querySelectorAll('path.arbor2-vine')].map((v) => getComputedStyle(v).fill))], groupOp: f.querySelector('.arbor2-vines') ? Number(getComputedStyle(f.querySelector('.arbor2-vines')).opacity) : null }");
if (STATE19 === STATE) throw new Error('STATE19 did not take');
const state19 = (app) => app.evalJs(STATE19);
// every drawn vine in one fill (and, when given, the vines' group at that opacity): a wait for a room's or the flash's colour change to settle
const VINES_AT = (fill, op) => `(() => { const f = document.querySelector('.wz-rhizome-field'); const v = f ? [...f.querySelectorAll('path.arbor2-vine')] : []; const g = f && f.querySelector('.arbor2-vines');
  return v.length > 0 && v.every((p) => getComputedStyle(p).fill === ${JSON.stringify(fill)}) && (${op == null ? 'true' : `!!g && Math.abs(Number(getComputedStyle(g).opacity) - ${op}) <= 0.02`}); })()`;
const settle = (app, expr, label, timeout = 4000) => app.waitFor(expr, { timeout, label }).catch(() => {});
const VINE_DAY_OLD = 'rgb(79, 107, 44)', VINE_DAY = 'rgb(94, 74, 46)', VINE_NIGHT = 'rgb(107, 81, 57)';
const FLUID_NIGHT = 'rgb(90, 65, 43)';   // SUCCESSOR (FIX, Jan 1: Nick, "a darker brown that's visible but not dominate": the night rhizome is #5A412B; styles/arbor-v2.css). The drawn rhizome's rows read this; VINE_NIGHT stays the vines' own.
// r20 (after the latency box turn 2026-11-05T02:49:21Z-03:03:50Z): THE FLASH is a brass copy of the vines in its own layer - svg.arbor2-vines-flash,
// the field's next sibling, present only while data-flash is 'true' | 'fading' (RhizomeField's flashCopy) - its OPACITY rising (arbor2-flash-up,
// 1.2 s) and falling (arbor2-flash-down, 2.2 s); the field itself never changes. This reads the overlay: its state, its vines' fills, its opacity
// and its animations; FINISH_FLASH finishes the overlay's own animations (to read where the rise lands).
const FLASH20 = `(() => { const o = document.querySelector('.arbor2-vines-flash'); if (!o) return null; const ps = [...o.querySelectorAll('path.arbor2-vine')];
  return { flash: o.getAttribute('data-flash'), sibling: !!o.previousElementSibling && o.previousElementSibling.classList.contains('wz-rhizome-field'), paths: ps.length,
    fills: [...new Set(ps.map((p) => getComputedStyle(p).fill))], op: Number(getComputedStyle(o).opacity), anims: o.getAnimations().map((a) => [a.animationName, a.playState]) }; })()`;
const FINISH_FLASH = "(() => { const o = document.querySelector('.arbor2-vines-flash'); if (o) o.getAnimations().forEach((a) => { try { a.finish(); } catch {} }); return !!o; })()";
// SUCCESSORS (FIX, Dec 31; Nick, 5:41 pm: Arbor's rhizome is the splash's own now, a canvas in .arbor2-fluid, src/arbor2/FluidField.tsx; no path.arbor2-vine is left to read). Read in its place, at the
// same moments: the ink the layer is given (its computed colour and its twig's), the strength of its canvas, and the pixels really drawn on it ('off' counts those of no allowed ink).
const FLUID = (sel, want = null) => `((sel, want) => { const h = document.querySelector(sel); const c = h && h.querySelector(':scope > canvas'); if (!c || !c.width) return null;
  const rgbOf = (s) => { const p = document.createElement('span'); p.style.color = s; document.body.appendChild(p); const v = getComputedStyle(p).color; p.remove(); return v; };
  const nums = (s) => (s.match(/[\\d.]+/g) || []).slice(0, 3).map(Number);
  const cs = getComputedStyle(h), color = cs.color, twig = rgbOf(cs.getPropertyValue('--arbor2-twig').trim() || color), allow = (want || [color, twig]).map(nums);
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let ink = 0, off = 0;
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; ink += 1; if (!allow.some((a) => Math.max(Math.abs(d[i] - a[0]), Math.abs(d[i + 1] - a[1]), Math.abs(d[i + 2] - a[2])) <= 12)) off += 1; }
  return { flash: h.getAttribute('data-flash'), color, twig, op: Number(cs.opacity), canvasOp: Number(getComputedStyle(c).opacity), vis: cs.visibility, ink, off, after: h.previousElementSibling ? String(h.previousElementSibling.className) : null, anims: h.getAnimations().map((a) => [a.animationName || a.transitionProperty, a.playState]) }; })(${JSON.stringify(sel)}, ${JSON.stringify(want)})`;
const FLUID_AT = (color, k, op = null) => `(() => { const h = document.querySelector('.arbor2-fluid'), c = h && h.querySelector(':scope > canvas'); return !!c && getComputedStyle(h).color === ${JSON.stringify(color)} && Math.abs(Number(getComputedStyle(c).opacity) - ${k}) <= 0.02 && (${op == null ? 'true' : `Number(getComputedStyle(h).opacity) === ${op}`}); })()`;
const BRASS = 'rgb(255, 152, 0)';
const fluidIs = (s, color, k) => !!s && s.vis !== 'hidden' && s.color === color && Math.abs(s.canvasOp - k) <= 0.02 && s.ink > 0 && s.off === 0;

// WCAG contrast from hex or rgb() strings.
const rgb = (s) => { s = String(s).trim(); if (s.startsWith('#')) { const h = s.slice(1); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); } return (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number); };
const lum = (s) => { const [r, g, b] = rgb(s).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return +((x + 0.05) / (y + 0.05)).toFixed(2); };
const nearBrass = (s) => { const n = rgb(s); return n.length >= 3 && Math.abs(n[0] - 255) <= 8 && Math.abs(n[1] - 152) <= 8 && n[2] <= 8; };

const freshDesk = async (app, theme) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4');"
    + (theme ? ` localStorage.setItem('wrizo-theme', '${theme}');` : ''));
  await app.reload(); await pinRoom(app);
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
};
const newPage = async (app) => {
  await app.goto('/project/new');
  await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker' });
  await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
  await app.click('Start writing');
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'PageEditor mounted' });
  await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
  await app.waitFor("!document.querySelector('.wz-splash')", { timeout: 20000, label: 'splash gone' }).catch(() => {});
  await sleep(600);
  return (await app.evalJs('location.hash')).replace(/^#\/page\//, '');
};

await withHarness(async (app) => { await pinClock(app, 12); try {
  await freshDesk(app);
  await app.emulateDpr(1, 1366, 768);
  const pageId = await newPage(app);

  // ---- F1 / P1 baseline: flag off
  const rects = {};
  const off = await state(app);
  ok('F1 flag OFF: no data-arbor2, no mockup bar, no arbor2 rule in any stylesheet', off.flag == null && !off.bar && !off.arborRule && off.mockSelf === true, JSON.stringify({ flag: off.flag, bar: off.bar, rule: off.arborRule, mockSelf: off.mockSelf }));
  for (const [w, h] of [[1366, 768], [1920, 1080]]) { await app.emulateDpr(1, w, h); await sleep(400); rects[`off-${w}`] = (await state(app)).rect; }
  await app.emulateDpr(1, 1366, 768); await sleep(300);
  await snap(app, 'item1-flag-off-1366');

  // ---- F2: flag on
  const splashOn = await setFlag(app, true);
  // a missing bar is a FAILED CHECK (F2), never a crash: on main the flag does nothing and the run must still report every check red
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.arbor2-bar')", { label: 'flagged page + bar' }).catch(() => {});
  const on = await state(app);
  // PARKED 2026-10-29 (SUPERSEDED, the instrument read the wrong layer): .wz-splash itself is transparent (measured rgba(0,0,0,0) on the
  // green build); its ground is painted by its child .wz-splash-veil (index.css: background:var(--ink-950)). Original, verbatim:
  // ok('SP1 the splash is untouched in the day room: its ground stays the night espresso (rgb 10,5,3), not the whitewash',
  //   !!splashOn && splashOn.room === 'day' && splashOn.bg === 'rgb(10, 5, 3)', JSON.stringify(splashOn));
  // SUCCESSOR SP1b: the same claim, read from the layer that paints it.
  ok('SP1b the splash is untouched in the day room: its veil (the layer that paints its ground) stays the night espresso (rgb 10,5,3)',
    !!splashOn && splashOn.room === 'day' && splashOn.veilBg === 'rgb(10, 5, 3)', JSON.stringify(splashOn));
  ok('F2 flag ON: data-arbor2 set, the bar is drawn, a room is chosen', on.flag === 'true' && on.bar && (on.room === 'night' || on.room === 'day'), JSON.stringify({ flag: on.flag, bar: on.bar, room: on.room }));
  // PARKED 2026-10-29 (SUPERSEDED by Fable's ruling the same day: "One 'Rhizome' style, no new setting" - the mockup's night-progress
  // switch and its data-arbor2-night-prog attribute are gone, so there is no default to read). Original, verbatim:
  // ok('N1 night progress defaults to the hidden rhizome after a fresh load (Nick, Oct 29)', on.prog === 'hidden-rhizome', String(on.prog));
  // SUCCESSOR N1b: there is no progress switch at all (no Lamp / Hidden rhizome option, no attribute); the hidden behaviour is the room's.
  const progOpts = await app.evalJs("[...document.querySelectorAll('.arbor2-bar-opt')].map((b) => b.textContent.trim())");
  // PARKED 2026-10-30 (SUPERSEDED, first run on INK's shards, run 41014396358: item 9 added the bar's Logo row - Brass / Sage, Nick's call on
  // the logo's o - so "the bar offers only the room" is false by design; the claim that matters, no progress switch, stands). Original, verbatim:
  // ok('N1b one Rhizome style, no progress switch: the bar offers only the room, and no night-progress attribute exists (Fable, Oct 29)',
  //   on.prog == null && Array.isArray(progOpts) && progOpts.length === 2 && !progOpts.includes('Lamp') && !progOpts.includes('Hidden rhizome'), JSON.stringify({ prog: on.prog, progOpts }));
  // SUCCESSOR N1c: the bar's choices (the Mood list folded, as on a fresh load) are exactly the room and the logo's o - no progress option of
  // any name - and no night-progress attribute exists.
  // PARKED 2026-10-31 (SUPERSEDED, r5 on INK's shards, run 41240761804: Nick picked ALL SAGE (spec §2c.2), so the bar's Logo row opens on Sage and
  // offers the brass o to compare - "Sage, Brass o"). Original, verbatim:
  // ok('N1c one Rhizome style, no progress switch: the bar offers the room (Night/Day) and the logo\'s o (Brass/Sage) only, and no night-progress attribute exists',
  //   on.prog == null && Array.isArray(progOpts) && progOpts.join() === 'Night,Day,Brass,Sage', JSON.stringify({ prog: on.prog, progOpts }));
  // SUCCESSOR N1d: the bar's choices are exactly the room and the logo (Sage first, the brass o to compare) - no progress option - and no
  // night-progress attribute exists.
  // PARKED 2026-10-31 (SUPERSEDED, r8 on INK's shards, run 41277516402: Nick picked a separate Room setting and Fable moved the bar's Room switch
  // into the Mood menu as "Room: Day / Night" - folded on a fresh load - so "the bar offers the room" is false by design). Original, verbatim:
  // ok('N1d one Rhizome style, no progress switch: the bar offers the room (Night/Day) and the logo (Sage / Brass o) only, and no night-progress attribute exists',
  //   on.prog == null && Array.isArray(progOpts) && progOpts.join() === 'Night,Day,Sage,Brass o', JSON.stringify({ prog: on.prog, progOpts }));
  // SUCCESSOR N1e: with the Mood list folded the bar's choices are exactly the logo's (Sage, Brass o) - no progress option, the room now in the
  // Mood menu (frames r8-room proves the control) - and no night-progress attribute exists.
  // PARKED 2026-11-09 (SUPERSEDED - Nick's walk note 3, Nov 8, ruled by Fable: "three darker night browns", built in r22 as the mockup bar's
  // Night browns row (Now · A · B · C) so the steps can be tried live; Actions run 42762670044 measured progOpts Sage,Brass o,Now,A,B,C. Missed when
  // r22 note 3 landed; parked now). Original, verbatim:
  // ok('N1e one Rhizome style, no progress switch: the folded bar offers the logo (Sage / Brass o) only - the room lives in the Mood menu - and no night-progress attribute exists',
  //   on.prog == null && Array.isArray(progOpts) && progOpts.join() === 'Sage,Brass o', JSON.stringify({ prog: on.prog, progOpts }));
  // SUCCESSOR N1f: the folded bar offers exactly the logo's two (Sage, Brass o) and the Night browns' four (Now, A, B, C) - still no progress
  // option, the room still in the Mood menu - and no night-progress attribute exists.
  // PARKED 2026-11-10 (SUPERSEDED - NICK RULED, Nov 9, 11:29 pm, via Fable: the night room is brown B and the Now / A / C options leave the
  // mockup panel; B alone is no choice, so the Night browns row is gone). Original, verbatim:
  // ok('N1f one Rhizome style, no progress switch: the folded bar offers the logo (Sage / Brass o) and the Night browns (Now / A / B / C) only - the room lives in the Mood menu - and no night-progress attribute exists',
  //   on.prog == null && Array.isArray(progOpts) && progOpts.join() === 'Sage,Brass o,Now,A,B,C', JSON.stringify({ prog: on.prog, progOpts }));
  // SUCCESSOR N1g: the folded bar offers exactly the logo's two (Sage, Brass o) - no browns, no progress option - and no night-progress attribute.
  ok('N1g one Rhizome style, no progress switch: the folded bar offers the logo (Sage / Brass o) only - the night browns are B, not a choice; the room lives in the Mood menu - and no night-progress attribute exists',
    on.prog == null && Array.isArray(progOpts) && progOpts.join() === 'Sage,Brass o', JSON.stringify({ prog: on.prog, progOpts }));

  // PARKED 2026-11-01 (SUPERSEDED by Fable's ruling, Nov 1: "Room settled: Follow the clock / Always day / Always night (unset = clock,
  // 07:00-19:00 local)" - the room no longer follows the Page tone, unset or set). Original, verbatim:
  // // ---- T1: the room follows the existing Page tone
  // await app.evalJs("document.documentElement.setAttribute('data-page', 'dark')"); await sleep(100);
  // const t1n = await state(app);
  // await app.evalJs("document.documentElement.setAttribute('data-page', 'light')"); await sleep(100);
  // const t1d = await state(app);
  // ok('T1 the room follows the Page tone: dark -> night, light -> day', t1n.room === 'night' && t1d.room === 'day', JSON.stringify({ dark: t1n.room, light: t1d.room }));
  // SUCCESSOR T1b: unset (no data-room), the room follows the clock and the Page tone does not move it: day at 12:00 and night at 22:00 in
  // both tones (the mockup's clock seam, window.arbor2Clock). Then the real clock and this file's pin come back for the checks below.
  await app.evalJs("document.documentElement.removeAttribute('data-room')"); await sleep(100);
  const t1b = {};
  for (const hhmm of ['12:00', '22:00']) for (const tone of ['dark', 'light']) {
    await app.evalJs(`typeof window.arbor2Clock === 'function' && window.arbor2Clock(${JSON.stringify(hhmm)})`);
    await app.evalJs(`document.documentElement.setAttribute('data-page', ${JSON.stringify(tone)})`); await sleep(100);
    t1b[`${hhmm} ${tone}`] = (await state(app)).room;
  }
  await app.evalJs("typeof window.arbor2Clock === 'function' && window.arbor2Clock(null)"); await pinRoom(app); await sleep(100);
  ok('T1b unset, the room follows the clock, not the Page tone: day at 12:00 and night at 22:00 in both tones', t1b['12:00 dark'] === 'day' && t1b['12:00 light'] === 'day' && t1b['22:00 dark'] === 'night' && t1b['22:00 light'] === 'night', JSON.stringify(t1b));

  // ---- T2: the switch overrides in-session, stores nothing
  const lsBefore = (await state(app)).ls;
  await pickBar(app, 'Night'); await sleep(150);
  const t2n = await state(app);
  await pickBar(app, 'Hidden rhizome'); await pickBar(app, 'Lamp'); await sleep(100);
  await pickBar(app, 'Day'); await sleep(150);
  const t2d = await state(app);
  ok('T2 the Room switch overrides the tone in-session (Night, then Day)', t2n.room === 'night' && t2d.room === 'day', JSON.stringify({ n: t2n.room, d: t2d.room }));
  // PARKED 2026-11-20 (ARBOR, arbor/room-pref). SUPERSEDED by Fable, Nov 19, 11:20 pm: "The room choice (Automatic / Day / Night) is SAVED TO THE ACCOUNT, for Machina
  // AND Arbor ... Store it as a `room` fact in users.prefs ... No fallback item." A Room pick is now meant to be stored (store/roomPref.ts writes the fact into the
  // account preferences' existing key), so "byte-equal" can no longer hold. Original, verbatim:
  // ok('T2 nothing is stored: localStorage byte-equal before and after every switch', t2d.ls === lsBefore && t2n.ls === lsBefore, '');
  // SUCCESSOR T2b: the ONLY storage change a Room pick makes is the room fact in the prefs key (wrizo-reorg-prefs): { room: { value: 'dark' } } after Night,
  // 'light' after Day; every other key byte-equal. M-T2b (mutant, LANDED asserted): an unrelated key written beside the pick - T2b's read goes RED.
  const t2bRead = (ls) => { const all = JSON.parse(ls); const other = JSON.stringify(all.filter(([k]) => k !== 'wrizo-reorg-prefs')); const p = all.find(([k]) => k === 'wrizo-reorg-prefs'); let rec = null; try { rec = p ? JSON.parse(p[1]) : null; } catch { rec = null; } return { other, room: rec && rec.room ? rec.room.value : null, keys: rec ? Object.keys(rec) : [] }; };
  const t2bOk = (base, n, d) => n.other === base.other && d.other === base.other && n.room === 'dark' && d.room === 'light' && JSON.stringify(d.keys) === JSON.stringify(['room']);
  const t2b0 = t2bRead(lsBefore), t2bN = t2bRead(t2n.ls), t2bD = t2bRead(t2d.ls);
  ok(`T2b the only thing a Room pick stores is the room fact in the prefs key (Night -> ${t2bN.room}, Day -> ${t2bD.room}; its facts ${JSON.stringify(t2bD.keys)}); every other key byte-equal`, t2bOk(t2b0, t2bN, t2bD), JSON.stringify({ n: t2bN.room, d: t2bD.room, keys: t2bD.keys, otherSame: t2bN.other === t2b0.other && t2bD.other === t2b0.other }));
  await app.evalJs("localStorage.setItem('wrizo-mutant-t2b', '1'); true");
  const t2bM = t2bRead((await state(app)).ls);
  await app.evalJs("localStorage.removeItem('wrizo-mutant-t2b'); true");
  ok(`M-T2b (mutant): an unrelated key written beside the pick (LANDED: ${t2bM.other.includes('wrizo-mutant-t2b')}) - T2b's read goes RED`, t2bM.other.includes('wrizo-mutant-t2b') && !t2bOk(t2b0, t2bN, t2bM), '');

  // ---- P1 / C1 / L1 / L2 per room, both sizes
  for (const room of ['night', 'day']) {
    await pickBar(app, room === 'night' ? 'Night' : 'Day'); await sleep(250);
    for (const [w, h] of [[1366, 768], [1920, 1080]]) {
      await app.emulateDpr(1, w, h); await sleep(400);
      const s = await state(app);
      rects[`${room}-${w}`] = s.rect;
      ok(`P1 [${room} ${w}x${h}]: the page rect is identical to flag-off`, sameRect(s.rect, rects[`off-${w}`]), JSON.stringify({ on: s.rect, off: rects[`off-${w}`] }));
      await snap(app, `item1-${room}-${w}`);
    }
    await app.emulateDpr(1, 1366, 768); await sleep(300);
    const s = await state(app);
    const t = s.tokens, grounds = { i950: t.i950, i900: t.i900, i800: t.i800 };
    const table = {};
    for (const [name, floor] of [['letter', 7], ['hi', 7], ['mid', 4.5], ['low', 4.5], ['guide', 4.5]]) {
      table[name] = Object.fromEntries(Object.entries(grounds).map(([g, v]) => [g, ratio(t[name], v)]));
      ok(`C1 [${room}] --${name === 'hi' ? 'text-hi' : name === 'mid' ? 'text-mid' : name === 'low' ? 'text-low' : name === 'guide' ? 'arbor-guide' : 'arbor-letter'} ${t[name]} >= ${floor}:1 on 950/900/800`,
        Object.values(table[name]).every((v) => v >= floor), JSON.stringify(table[name]));
    }
    if (room === 'night') {
      // PARKED 2026-11-05 (SUPERSEDED by Nick's r20 note "no glow", spec §18.6, built at Arbor 27ee9b8f: the night lamp's pool retired, its
      // breath and drift with it; harness run 41989027621 read 'none'). Original, verbatim:
      // ok('L1 night: the lamp breathes (arbor2-breath) and drifts (arbor2-drift)', /arbor2-breath/.test(s.lampAnim) && /arbor2-drift/.test(s.lampAnim), s.lampAnim);
      // SUCCESSOR L1g: night draws no lamp pool - the lamp layer (body::before) has no background image and no animation.
      const lampBg = await app.evalJs("getComputedStyle(document.body, '::before').backgroundImage");
      ok('L1g night: no lamp pool (r21 "no glow") - the lamp layer has no background image and no animation', s.lampAnim === 'none' && lampBg === 'none', JSON.stringify({ anim: s.lampAnim, bg: lampBg }));
      const cover = await app.evalJs(`(() => {
        const p = document.querySelector('.mode-page').getBoundingClientRect();
        const opaque = (el) => { const c = getComputedStyle(el).backgroundColor; const a = (c.match(/[\\d.]+/g) || []).map(Number); return (a.length === 3 || (a.length === 4 && a[3] > 0.02)) || getComputedStyle(el).backgroundImage !== 'none'; };
        const blockers = (x, y) => { const out = []; let el = document.elementFromPoint(x, y); while (el && el !== document.body && el !== document.documentElement) { if (opaque(el)) out.push(String(el.className).slice(0, 50)); el = el.parentElement; } return out; };
        const bar = document.querySelector('.sprint-nav');
        // SUCCESSOR (#143): the zoomed page is wider, so 60 px left of it is now the rail. The sample stands between the rail and the page. The original, verbatim:
        // return { margin: blockers(Math.max(2, p.left - 60), p.top + 30), bar: bar ? getComputedStyle(bar).backgroundColor : null };
        return { margin: blockers(Math.round((document.querySelector('.desk-frame-strip').getBoundingClientRect().right + p.left) / 2), p.top + 30), bar: bar ? getComputedStyle(bar).backgroundColor : null };
      })()`);
      // PARKED 2026-10-31 (SUPERSEDED, r5, run 41240761804: spec §2b/§9c - the bars are espresso #1B120C in both rooms; r4's night surface was #150F0B).
      // Original, verbatim:
      // ok('L3 night: the lamp is on screen - nothing opaque covers body beside the page top (the desk host is see-through); the bar keeps its own ground',
      //   cover.margin.length === 0 && cover.bar === 'rgb(21, 15, 11)', JSON.stringify(cover));
      // SUCCESSOR L3b: the same, with the bar on r5's espresso.
      // PARKED 2026-11-04 (SUPERSEDED by r19, spec draft 35 §18.2 (Nick, Nov 4; handoff-FABLE-arbor-r19.md §1 B), harness run 41904658793, Arbor 8dd766dc:
      // the bars are no longer espresso - by night they are the room's brown #241912, by day olive #3A4322). Original, verbatim (the reduced-motion
      // driver call that shared its last line is unchanged, now on its own line below):
      // ok('L3b night: the lamp is on screen - nothing opaque covers body beside the page top (the desk host is see-through); the bar keeps its own espresso ground',
      //   cover.margin.length === 0 && cover.bar === 'rgb(27, 18, 12)', JSON.stringify(cover));
      // SUCCESSOR L3c: the same, with the bar on the night room's brown #241912.
      // PARKED 2026-11-10 (SUPERSEDED - NICK RULED, Nov 9, 11:29 pm, via Fable: the night room is brown B, its bars #19110B; Actions 42919087185 read
      // rgb(25, 17, 11) - missed by the brown-B sweep, which re-ran the frames files and not the Arbor harness files). Original, verbatim:
      // ok('L3c night: the lamp is on screen - nothing opaque covers body beside the page top (the desk host is see-through); the bar keeps its own ground, the night room\'s brown #241912',
      //   cover.margin.length === 0 && cover.bar === 'rgb(36, 25, 18)', JSON.stringify(cover));
      // SUCCESSOR L3d: the same, with the bar on brown B's #19110B.
      ok('L3d night: the lamp is on screen - nothing opaque covers body beside the page top (the desk host is see-through); the bar keeps its own ground, brown B\'s #19110B',
        cover.margin.length === 0 && cover.bar === 'rgb(25, 17, 11)', JSON.stringify(cover));
      await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await sleep(150);
      const rm = await state(app);
      ok('L1 night, reduced motion: the lamp is a still frame (no animation)', rm.lampAnim === 'none', rm.lampAnim);
      await snap(app, 'item1-night-reduced-motion');
      await app.emulateMedia([]); await sleep(100);
    } else {
      // PARKED 2026-10-29 (SUPERSEDED by item 6, ruling 2's afternoon: the whitewash now shades with the session and the clock, #EFE6D2 at
      // noon -> #E3D4B6 at dusk, so it equals #EFE6D2 only before noon on a fresh session). Original, verbatim:
      // ok('L2 day: the room is the whitewash and the page keeps its paper', t.i950.toLowerCase() === '#efe6d2' && s.paperBg === 'rgb(243, 237, 225)', JSON.stringify({ i950: t.i950, paper: s.paperBg }));
      // SUCCESSOR L2b: the room is the whitewash as the afternoon has shaded it - on the line from #EFE6D2 to #E3D4B6 - and the page keeps its paper.
      const g = rgb(t.i950), onLine = g.length === 3 && g[0] >= 0xE3 && g[0] <= 0xEF && g[1] >= 0xD4 && g[1] <= 0xE6 && g[2] >= 0xB6 && g[2] <= 0xD2;
      // PARKED 2026-10-30 (SUPERSEDED, first run on INK's shards, run 41014396358: under Fable's unframed ruling the ZOOMED page lets go of its
      // own background - the opaque sheet behind it (paper.ts) is the paper - so the page's own background reads transparent by design).
      // Original, verbatim:
      // ok('L2b day: the room is the whitewash, shaded by the afternoon (#EFE6D2 -> #E3D4B6), and the page keeps its paper', onLine && s.paperBg === 'rgb(243, 237, 225)', JSON.stringify({ i950: t.i950, paper: s.paperBg }));
      // SUCCESSOR L2c: the same room, and the paper is there: the page's own, or - while the sheet stands in - the sheet's, in the paper colour.
      const sh = await app.evalJs(SHEET);
      // PARKED 2026-10-31 (SUPERSEDED, r5, run 41240761804: spec §2b - the day room is plaster #F1EAD8, warming toward #EEE2C8 with the afternoon; the
      // whitewash and its tan dusk left the theme). Original, verbatim:
      // ok('L2c day: the room is the whitewash, shaded by the afternoon (#EFE6D2 -> #E3D4B6), and the page has its paper (its own, or the zoomed page\'s sheet)', onLine && paperThere(sh), JSON.stringify({ i950: t.i950, ...sh }));
      // SUCCESSOR L2d: the room is the plaster, on the line from #F1EAD8 to #EEE2C8, and the page has its paper.
      const onPlaster = g.length === 3 && g[0] >= 0xEE && g[0] <= 0xF1 && g[1] >= 0xE2 && g[1] <= 0xEA && g[2] >= 0xC8 && g[2] <= 0xD8;
      // PARKED 2026-11-08 (SUPERSEDED - r22, Fable's ruling 1 on Nick's walk: "while Typewriter is on, Arbor's page draws no fill or edge of its
      // own" - the zoomed page has no paper and the sheet that stood in retired, so "the page has its paper" is false there by design). Original, verbatim:
      // ok('L2d day: the room is the plaster, warmed by the afternoon (#F1EAD8 -> #EEE2C8), and the page has its paper (its own, or the zoomed page\'s sheet)', onPlaster && paperThere(sh), JSON.stringify({ i950: t.i950, ...sh }));
      // SUCCESSOR L2e: the same plaster, and the page is as its mode makes it - off the zoom its own paper; zoomed, bare (a transparent background)
      // with nothing standing in for it. The zoom is read, not assumed.
      const sh2 = await app.evalJs(`(() => { const p = document.querySelector('.mode-page'), col = p && p.closest('.mode-pagecol');
        return { zoomed: !!col && col.getAttribute('data-zoom') === 'true', pageBg: p ? getComputedStyle(p).backgroundColor : null,
          sheetEl: !!document.querySelector('.arbor2-paper'), sheetAttr: document.documentElement.getAttribute('data-arbor2-sheet') }; })()`);
      const pageAsMode = !!sh2 && sh2.pageBg !== null && !sh2.sheetEl && sh2.sheetAttr === null && (sh2.zoomed ? sh2.pageBg === 'rgba(0, 0, 0, 0)' : sh2.pageBg === PAPER_RGB);
      // PARKED 2026-11-08 (SUPERSEDED - Nick's correction via Fable, Nov 8: "page-less Typewriter is NIGHT/dark ONLY. Day/light Typewriter stays
      // exactly as before (the page's paper stays)" - this is the day room, where the sheet stands in again). Original, verbatim:
      // ok('L2e day: the room is the plaster, warmed by the afternoon (#F1EAD8 -> #EEE2C8), and the page is as its mode makes it (its own paper; zoomed, bare with no sheet)', onPlaster && pageAsMode, JSON.stringify({ i950: t.i950, ...sh2 }));
      // SUCCESSOR L2f: by day, L2d's own claim again - the plaster, and the page has its paper: its own, or (zoomed) the sheet standing in for it,
      // in the paper colour, the page's own background clear (the same SHEET read as L2d's, above).
      ok('L2f day: the room is the plaster, warmed by the afternoon (#F1EAD8 -> #EEE2C8), and the page has its paper (its own, or the zoomed page\'s sheet)', onPlaster && paperThere(sh), JSON.stringify({ i950: t.i950, ...sh, zoomed: sh2 && sh2.zoomed }));
    }
  }

  // ---- H: the rhizome by room and option. Seed through the seams (AGENTS.md): goal 8 words, 7 written, then type the 8th.
  await hashTo(app, '#/');
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before seed' });
  await app.evalJs("localStorage.setItem('wrizo-writing-settings', JSON.stringify({ ...JSON.parse(localStorage.getItem('wrizo-writing-settings') || '{}'), progress: 'words', progressStyle: 'rhizome' }))");
  const seedTo = async (words) => {
    await hashTo(app, '#/');
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before seed' });
    await app.evalJs(`(() => { window.wrizoSetWritingGoal({ n: 8, unit: 'words' }); window.wrizoPatchEntry(${JSON.stringify(pageId)}, { text: Array.from({ length: ${words} }, (_, i) => 'word' + i).join(' ') }); })()`);
    await app.reload(); await pinRoom(app);
    await hashTo(app, '#/page/' + pageId);
    await app.waitFor("!!document.querySelector('.wz-rhizome-field') && !!document.querySelector('.arbor2-bar')", { label: 'rhizome field + bar after seed' });
    await splashGone(app);
    await sleep(900);
  };
  const crossGoal = async () => {
    await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    await app.evalJs(`(() => { window.__fl = []; let last = null; const read = () => { const f = document.querySelector('.wz-rhizome-field'); const v = f ? f.dataset.flash : null; if (v !== last) { last = v; window.__fl.push([Math.round(performance.now()), v]); } }; read(); window.__flo && window.__flo.disconnect(); window.__flo = new MutationObserver(read); window.__flo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-flash'] }); })()`);
    await app.typeKeys(' tail');
    await app.waitFor("document.querySelector('.wz-rhizome-field')?.dataset.flash === 'true'", { label: 'flash at goal', timeout: 4000 });
    await sleep(200);
  };

  // H2: night + hidden rhizome
  await seedTo(7);
  await pickBar(app, 'Night'); await pickBar(app, 'Hidden rhizome'); await sleep(300);
  const h2rest = await state(app);
  // PARKED 2026-11-04 (SUPERSEDED by r19, spec draft 35 §18.1 F (Nick's own change, Nov 4; handoff-FABLE-arbor-r19.md §1 F), harness run 41904658793,
  // Arbor 8dd766dc: by night the vines are a lighter brown #6B5139 at ~.75 of the day strengths - "barely visible until the flash" replaces "fully
  // hidden between flashes"; and they are drawn as filled vines, not .wz-rhizome-seg). Original, verbatim:
  // ok('H2 night + hidden rhizome, growing: the field is invisible (and has grown roots to hide)', h2rest.field && h2rest.field.vis === 'hidden' && h2rest.field.segs > 0, JSON.stringify(h2rest.field));
  // SUCCESSOR H2b: by night, growing, the field is VISIBLE with its vines barely there - drawn as vines, every one the night brown
  // rgb(107, 81, 57), the vines' group at .75 (the read waits out the room's own 2.2 s colour change from the pick above).
  //>   await settle(app, VINES_AT(VINE_NIGHT, 0.75), 'night vines settled');
  //> await settle(app, FLUID_AT(VINE_NIGHT, 0.75), 'night rhizome settled');
  await settle(app, FLUID_AT(FLUID_NIGHT, 0.75), 'night rhizome settled');
  const h2rest19 = await state19(app);
  const f2r = h2rest19.field;
  //>   ok('H2b night, growing: the field is visible, its vines barely there (every vine rgb(107, 81, 57), the vines\' group at .75)',
  //>     !!f2r && f2r.vis !== 'hidden' && f2r.vinesAttr === 'true' && f2r.vines > 0 && f2r.fills.join() === VINE_NIGHT && f2r.groupOp != null && Math.abs(f2r.groupOp - 0.75) <= 0.02, JSON.stringify(f2r));
  const b2 = await app.evalJs(FLUID('.arbor2-fluid'));
  //> ok('H2b [successor] night, growing: the rhizome is visible and barely there - its ink the night brown rgb(107, 81, 57), its canvas at .75, and nothing drawn on it but that brown and the twig\'s',
  ok('H2b [successor] night, growing: the rhizome is visible and barely there - its ink the night brown rgb(90, 65, 43), its canvas at .75, and nothing drawn on it but that brown and the twig\'s',
    //> !!f2r && f2r.vis !== 'hidden' && fluidIs(b2, VINE_NIGHT, 0.75), JSON.stringify(b2));
    !!f2r && f2r.vis !== 'hidden' && fluidIs(b2, FLUID_NIGHT, 0.75), JSON.stringify(b2));
  await snap(app, 'item1-night-hidden-rhizome-rest');
  await crossGoal();
  const h2flash = await state(app);
  // PARKED 2026-11-04 (SUPERSEDED by r19, spec draft 35 §18.1 F, harness run 41904658793, Arbor 8dd766dc: the rhizome is drawn as FILLED vines - there
  // is no .wz-rhizome-seg stroke to read (stroke null); the flash turns the vines' FILL brass). Original, verbatim:
  // ok('H2 at the goal: the whole web shows, in brass', h2flash.field && h2flash.field.vis === 'visible' && h2flash.field.flash === 'true' && nearBrass(h2flash.field.stroke), JSON.stringify(h2flash.field));
  // SUCCESSOR H2c: at the goal the WHOLE rhizome is brass - every vine filled rgb(255, 152, 0) (each distinct fill near brass), the vines'
  // group at full strength, the field visible, data-flash 'true'. The flash's own fill transition (1.2 s ease-in) ends just as data-flash
  // leaves 'true', so the read finishes the field's own CSS transitions first and reads where the flash takes the vines.
  await app.evalJs("document.getAnimations().filter((a) => typeof CSSTransition !== 'undefined' && a instanceof CSSTransition && a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.wz-rhizome-field')).forEach((a) => { try { a.finish(); } catch {} })");
  const h2flash19 = await state19(app);
  const f2f = h2flash19.field;
  // PARKED 2026-11-05 (SUPERSEDED by r20, the r20 latency box turn 2026-11-05T02:49:21Z-03:03:50Z (rhizome-latency B/B2/C/C2 red under ?arbor2=1: typing
  // in the flash 77 ms median against 25 at rest): the flash no longer changes the field - its vines keep their room colour (night brown, group .75)
  // and THE FLASH is a brass copy in its own layer, svg.arbor2-vines-flash, rising and fading on opacity alone). Original, verbatim:
  // ok('H2c at the goal: the whole rhizome shows in brass (every vine filled rgb(255, 152, 0), the vines\' group at 1), the field visible',
  //   !!f2f && f2f.vis !== 'hidden' && f2f.flash === 'true' && f2f.vines > 0 && f2f.fills.length > 0 && f2f.fills.every(nearBrass) && f2f.groupOp === 1, JSON.stringify(f2f));
  // SUCCESSOR H2e: while data-flash is 'true' the overlay svg.arbor2-vines-flash stands right after the field, every vine in it brass, and once its
  // own rise (arbor2-flash-up) is finished its opacity is 1; the FIELD's vines are still the night brown rgb(107, 81, 57), the field visible.
  //>   const ov0 = await app.evalJs(FLASH20);
  const br0 = await app.evalJs(FLUID('.arbor2-fluid-flash', [BRASS]));
  //>   await app.evalJs(FINISH_FLASH);
  await app.evalJs("(() => { const o = document.querySelector('.arbor2-fluid-flash'); if (o) o.getAnimations().forEach((a) => { try { a.finish(); } catch {} }); return !!o; })()");
  //>   const ov1 = await app.evalJs(FLASH20);
  const br1 = await app.evalJs(FLUID('.arbor2-fluid-flash', [BRASS])), live1 = await app.evalJs(FLUID('.arbor2-fluid'));
  //>   ok('H2e at the goal: the brass copy (svg.arbor2-vines-flash) stands over the field - every vine in it rgb(255, 152, 0), at opacity 1 once its rise is finished - and the field\'s own vines stay brown',
  //>     !!ov0 && ov0.flash === 'true' && ov0.sibling && ov0.paths > 0 && ov0.fills.length > 0 && ov0.fills.every(nearBrass) && ov0.anims.some(([n]) => n === 'arbor2-flash-up')
  //>       && !!ov1 && ov1.op === 1 && !!f2f && f2f.vis !== 'hidden' && f2f.flash === 'true' && f2f.vines > 0 && f2f.fills.join() === VINE_NIGHT, JSON.stringify({ overlay: ov0, finished: ov1 && { op: ov1.op, anims: ov1.anims }, field: f2f }));
  ok('H2e [successor] at the goal: the brass copy stands over the rhizome - all it draws rgb(255, 152, 0), at opacity 1 once its rise is finished - and the rhizome\'s own ink stays brown',
    !!br0 && br0.flash === 'true' && br0.after === 'arbor2-fluid' && br0.ink > 0 && br0.off === 0 && br0.anims.some(([n]) => n === 'arbor2-flash-up')
      //> && !!br1 && br1.op === 1 && !!f2f && f2f.vis !== 'hidden' && f2f.flash === 'true' && !!live1 && live1.color === VINE_NIGHT, JSON.stringify({ brass: br0, finished: br1 && { op: br1.op }, field: f2f && { vis: f2f.vis, flash: f2f.flash }, rhizome: live1 && { color: live1.color } }));
      && !!br1 && br1.op === 1 && !!f2f && f2f.vis !== 'hidden' && f2f.flash === 'true' && !!live1 && live1.color === FLUID_NIGHT, JSON.stringify({ brass: br0, finished: br1 && { op: br1.op }, field: f2f && { vis: f2f.vis, flash: f2f.flash }, rhizome: live1 && { color: live1.color } }));
  // H5 (Fable, Oct 29: "keep it off the prose column"): at the flash, the field's paint clip has a hole covering the whole page rect
  const h5 = await app.evalJs(`(() => {
    const f = document.querySelector('.wz-rhizome-field'), p = document.querySelector('.mode-page');
    if (!f || !p) return null;
    const sr = f.getBoundingClientRect(), pr = p.getBoundingClientRect();
    const page = { l: pr.left - sr.left, t: pr.top - sr.top, r: pr.right - sr.left, b: pr.bottom - sr.top };
    const clip = String(f.style.clipPath || '');
    const holes = [...clip.matchAll(/M(-?[\\d.]+) (-?[\\d.]+)H(-?[\\d.]+)V(-?[\\d.]+)H/g)].slice(1).map((m) => ({ l: +m[1], t: +m[2], r: +m[3], b: +m[4] }));
    const covered = holes.some((h) => h.l <= page.l + 1 && h.t <= page.t + 1 && h.r >= page.r - 1 && h.b >= Math.min(page.b, sr.height) - 1);
    return { evenodd: clip.includes('evenodd'), holes: holes.length, covered, page };
  })()`);
  // PARKED 2026-10-30 (SUPERSEDED, first run on INK's shards, run 41014396358: BLIND, not red - its reader matched the clip only in the
  // unspaced spelling RhizomeField writes ("M187 107H..."), and Chrome reads a clip back spaced ("M 187 107 H ..."), so it found 0 holes on any
  // clip. The same trap as the frames proof's V1, Oct 29). Original, verbatim:
  // ok('H5 off the prose column: at the flash the web\'s paint clip cuts out the whole page (an evenodd hole >= the page rect)', !!h5 && h5.evenodd && h5.covered, JSON.stringify(h5));
  // SUCCESSOR H5b: the same claim, read by NUMBERS (each subpath is 5 numbers: x y, then H r, V b, H l - whatever the spacing), the first
  // subpath being the whole field; and the reader must find at least one hole, or the check is blind and fails.
  const h5b = await app.evalJs(`(() => {
    const f = document.querySelector('.wz-rhizome-field'), p = document.querySelector('.mode-page');
    if (!f || !p) return null;
    const sr = f.getBoundingClientRect(), pr = p.getBoundingClientRect();
    const page = { l: pr.left - sr.left, t: pr.top - sr.top, r: pr.right - sr.left, b: pr.bottom - sr.top };
    const clip = String(f.style.clipPath || '');
    const d = clip.slice(clip.indexOf('"') + 1, clip.lastIndexOf('"'));
    const n = (d.match(/-?\\d+(?:\\.\\d+)?/g) || []).map(Number);
    const holes = [];
    for (let i = 5; i + 4 < n.length; i += 5) holes.push({ l: n[i], t: n[i + 1], r: n[i + 2], b: n[i + 3] });
    const covered = holes.some((h) => h.l <= page.l + 1 && h.t <= page.t + 1 && h.r >= page.r - 1 && h.b >= Math.min(page.b, sr.height) - 1);
    return { evenodd: clip.includes('evenodd'), nums: n.length, holes: holes.length, covered, page, clip: clip.slice(0, 80) };
  })()`);
  // PARKED 2026-12-06 (SUPERSEDED by D4, Fable's plan GO Dec 6 5:30 am, condition 2: no hard page rectangle - a soft patch that follows her lines, rhizome-d4.mjs S1;
  // first red: Actions run 47654426418 on visual/42-rhizome-d4: the clip held only the chrome's hole). Original, verbatim:
  // ok('H5b off the prose column: at the flash the web\'s paint clip cuts out the whole page (an evenodd hole >= the page rect), read whatever the spelling', !!h5b && h5b.evenodd && h5b.holes > 0 && h5b.covered, JSON.stringify(h5b));
  // SUCCESSOR H5c: the clip keeps the chrome's hard hole (evenodd, >= 1 hole) and does NOT cover the page: her lines are hidden by the soft patch (the field's bitmap mask).
  ok('H5c off the prose column: at the flash the web\'s paint clip keeps the chrome\'s hard hole (evenodd, a hole read by numbers) and has no hole over the page - the soft patch hides her lines, read whatever the spelling', !!h5b && h5b.evenodd && h5b.holes > 0 && !h5b.covered, JSON.stringify(h5b));
  await snap(app, 'item1-night-hidden-rhizome-flash');
  await sleep(1500);
  await snap(app, 'item1-night-hidden-rhizome-fading');
  await app.waitFor("document.querySelector('.wz-rhizome-field')?.dataset.flash === 'false'", { label: 'flash over', timeout: 6000 });
  await sleep(200);
  const h2after = await state(app);
  const log = await app.evalJs('window.__fl');
  // PARKED 2026-11-04 (SUPERSEDED by r19, spec draft 35 §18.1 F (Nick's own change, Nov 4), harness run 41904658793, Arbor 8dd766dc: by night the
  // rhizome is no longer hidden between flashes - after the flash it goes back to its barely-there brown). Original, verbatim:
  // ok('H2 after the fade: invisible again', h2after.field && h2after.field.vis === 'hidden', JSON.stringify(h2after.field));
  // SUCCESSOR H2d: after the fade the field is still visible and every vine is back to the night brown rgb(107, 81, 57), the vines' group
  // at .75 again (the read waits out the fade's 2.2 s colour change).
  //>   await settle(app, VINES_AT(VINE_NIGHT, 0.75), 'night vines back');
  //> await settle(app, FLUID_AT(VINE_NIGHT, 0.75), 'night rhizome back');
  await settle(app, FLUID_AT(FLUID_NIGHT, 0.75), 'night rhizome back');
  const h2after19 = await state19(app);
  const f2a = h2after19.field;
  //>   ok('H2d after the fade: the field stays visible, back to brown (every vine rgb(107, 81, 57), the vines\' group at .75)',
  //>     !!f2a && f2a.vis !== 'hidden' && f2a.flash === 'false' && f2a.vines > 0 && f2a.fills.join() === VINE_NIGHT && f2a.groupOp != null && Math.abs(f2a.groupOp - 0.75) <= 0.02, JSON.stringify(f2a));
  const d2 = await app.evalJs(FLUID('.arbor2-fluid')), left = await app.evalJs("!document.querySelector('.arbor2-fluid-flash')");
  //> ok('H2d [successor] after the fade: the rhizome stays visible, its ink the night brown rgb(107, 81, 57), its canvas at .75, and the brass copy is gone',
  ok('H2d [successor] after the fade: the rhizome stays visible, its ink the night brown rgb(90, 65, 43), its canvas at .75, and the brass copy is gone',
    //> !!f2a && f2a.vis !== 'hidden' && f2a.flash === 'false' && fluidIs(d2, VINE_NIGHT, 0.75) && left === true, JSON.stringify({ rhizome: d2, brassGone: left }));
    !!f2a && f2a.vis !== 'hidden' && f2a.flash === 'false' && fluidIs(d2, FLUID_NIGHT, 0.75) && left === true, JSON.stringify({ rhizome: d2, brassGone: left }));
  const perSec = Math.max(0, ...log.map(([t]) => log.filter(([u]) => u >= t && u < t + 1000).length - 1));
  ok('H2 flash budget: the web changes state <= 3 times in any second (true -> fading -> false)', perSec <= 3 && log.map((x) => x[1]).join('>').includes('true>fading>false'), JSON.stringify(log));

  // PARKED 2026-10-29 (SUPERSEDED by Fable's ruling: "the lamp is ambience only" - Lamp-as-progress no longer exists, so there is no
  // lamp mode in which to hide the rhizome). Original, verbatim (driver and assertion):
  // // H1: night + lamp (driver fix, assertion unchanged: since Nick's Oct 29 ruling Lamp is no longer the default, so it is picked)
  // await seedTo(7);
  // await pickBar(app, 'Night'); await pickBar(app, 'Lamp'); await sleep(200);
  // const h1rest = await state(app);
  // await crossGoal();
  // const h1flash = await state(app);
  // ok('H1 night + lamp: the rhizome is never visible, not even at the goal', h1rest.field?.vis === 'hidden' && h1flash.field?.vis === 'hidden', JSON.stringify({ rest: h1rest.field, flash: h1flash.field }));
  // await app.waitFor("document.querySelector('.wz-rhizome-field')?.dataset.flash === 'false'", { label: 'flash over', timeout: 6000 }).catch(() => {});
  // SUCCESSOR H1b (the lamp is ambience only): reaching the goal does not touch the lamp - its animation is the same before and after.
  // H4 (Fable: "give it a still frame under reduced motion"): under reduced motion the web shows still - no pop animation, no fade:
  // data-flash goes true -> false, never 'fading' - and it still shows, in brass.
  await seedTo(7);
  await pickBar(app, 'Night'); await sleep(200);
  const h1before = await state(app);
  await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await sleep(150);
  await crossGoal();
  const h4 = await app.evalJs("(() => { const f = document.querySelector('.wz-rhizome-field'); const seg = f && f.querySelector('.wz-rhizome-seg'); return f ? { flash: f.dataset.flash, vis: getComputedStyle(f).visibility, anim: getComputedStyle(f).animationName, stroke: seg ? getComputedStyle(seg).stroke : null } : null; })()");
  const h4b = (await state19(app)).field;   // (r19: the vines' fills, at the same moment, for H4's successor)
  //>   const h4c = await app.evalJs(FLASH20);   // (r20: the brass copy, at the same moment, for H4b's successor)
  const br4 = await app.evalJs(FLUID('.arbor2-fluid-flash', [BRASS]));
  await snap(app, 'item1-night-hidden-rhizome-reduced-motion');
  await app.waitFor("document.querySelector('.wz-rhizome-field')?.dataset.flash === 'false'", { label: 'flash over (reduced)', timeout: 6000 }).catch(() => {});
  const log4 = await app.evalJs('window.__fl');
  await app.emulateMedia([]); await sleep(150);
  const h1at = await state(app);
  // PARKED 2026-11-05 (SUPERSEDED by Nick's r20 note "no glow", built at Arbor 27ee9b8f: there is no breath left to keep; harness run
  // 41989027621 read none / none). Original, verbatim:
  // ok('H1b the lamp is ambience only: reaching the goal leaves the lamp\'s own animation as it was', h1before.lampAnim === h1at.lampAnim && /arbor2-breath/.test(h1at.lampAnim), JSON.stringify({ before: h1before.lampAnim, after: h1at.lampAnim }));
  // SUCCESSOR H1c: the goal starts nothing on the room's lamp layer - its animation is the same before and after, and still none.
  ok('H1c the goal leaves the retired lamp layer as it was (no animation before or after)', h1before.lampAnim === h1at.lampAnim && h1at.lampAnim === 'none', JSON.stringify({ before: h1before.lampAnim, after: h1at.lampAnim }));
  // PARKED 2026-11-04 (SUPERSEDED by r19, spec draft 35 §18.1 F, harness run 41904658793, Arbor 8dd766dc: the rhizome is drawn as FILLED vines - there
  // is no .wz-rhizome-seg stroke to read (h4.stroke null); the brass is the vines' fill). Original, verbatim:
  // ok('H4 reduced motion: a still frame - the web shows in brass with no animation, then cuts (true -> false, never fading)',
  //   !!h4 && h4.flash === 'true' && h4.vis === 'visible' && h4.anim === 'none' && nearBrass(h4.stroke) && Array.isArray(log4) && !log4.some((x) => x[1] === 'fading') && log4.map((x) => x[1]).join('>').includes('true>false'),
  //   JSON.stringify({ h4, log4 }));
  // SUCCESSOR H4b: the same still frame and the same cut, the brass read off the vines' fill (reduced motion runs no transition, so it is
  // brass at once): every vine filled near rgb(255, 152, 0).
  // PARKED 2026-11-05 (SUPERSEDED by r20, the r20 latency box turn 2026-11-05T02:49:21Z-03:03:50Z (rhizome-latency B/B2/C/C2 red under ?arbor2=1): the
  // field's vines no longer turn brass at the goal - the brass is the copy in svg.arbor2-vines-flash; under reduced motion it stands at opacity 1
  // in 'true' with no animation, and goes to 0 at once). Original, verbatim:
  // ok('H4b reduced motion: a still frame - the whole rhizome shows in brass (every vine\'s fill) with no animation, then cuts (true -> false, never fading)',
  //   !!h4 && h4.flash === 'true' && h4.vis === 'visible' && h4.anim === 'none' && !!h4b && h4b.vines > 0 && h4b.fills.length > 0 && h4b.fills.every(nearBrass) && Array.isArray(log4) && !log4.some((x) => x[1] === 'fading') && log4.map((x) => x[1]).join('>').includes('true>false'),
  //   JSON.stringify({ h4, h4b, log4 }));
  // SUCCESSOR H4c: the same still frame and the same cut, the brass read off the copy: while 'true' the overlay is at opacity 1, every vine in it
  // brass, and none of its animations is running.
  //>   ok('H4c reduced motion: a still frame - the brass copy stands at opacity 1 (every vine in it brass) with no running animation, then cuts (true -> false, never fading)',
  //>     !!h4 && h4.flash === 'true' && h4.vis === 'visible' && h4.anim === 'none' && !!h4c && h4c.flash === 'true' && h4c.op === 1 && h4c.paths > 0 && h4c.fills.length > 0 && h4c.fills.every(nearBrass) && !h4c.anims.some(([, st]) => st === 'running')
  //>       && Array.isArray(log4) && !log4.some((x) => x[1] === 'fading') && log4.map((x) => x[1]).join('>').includes('true>false'),
  //>     JSON.stringify({ h4, h4c, log4 }));
  ok('H4c [successor] reduced motion: a still frame - the brass copy stands at opacity 1 (all it draws brass) with no running animation, then cuts (true -> false, never fading)',
    !!h4 && h4.flash === 'true' && h4.vis === 'visible' && h4.anim === 'none' && !!br4 && br4.flash === 'true' && br4.op === 1 && br4.ink > 0 && br4.off === 0 && !br4.anims.some(([, st]) => st === 'running')
      && Array.isArray(log4) && !log4.some((x) => x[1] === 'fading') && log4.map((x) => x[1]).join('>').includes('true>false'),
    JSON.stringify({ h4, brass: br4, log4 }));

  // H3: day
  await seedTo(7);
  await pickBar(app, 'Day'); await sleep(300);
  const h3 = await state(app);
  // PARKED 2026-10-31 (SUPERSEDED, r5, run 41240761804: spec §2b - the day guide/leaf is #4F6B2C). Original, verbatim:
  // ok('H3 day: the shoots show at rest, in the leaf (#5F7A3C)', h3.field && h3.field.vis === 'visible' && h3.field.segs > 0 && h3.field.stroke === 'rgb(95, 122, 60)', JSON.stringify(h3.field));
  // SUCCESSOR H3b: the shoots show at rest, in r5's leaf.
  // PARKED 2026-11-04 (SUPERSEDED by r19, spec draft 35 §18.1 E/F (Nick, Nov 4; handoff-FABLE-arbor-r19.md §1 E, F), harness run 41904658793, Arbor 8dd766dc:
  // by day AT REST the rhizome is hidden - the shade and the rhizome swap: the pergola shows at rest, the rhizome fades in when writing starts -
  // and it is drawn as filled vines, not .wz-rhizome-seg). Original, verbatim:
  // ok('H3b day: the shoots show at rest, in the leaf (#4F6B2C)', h3.field && h3.field.vis === 'visible' && h3.field.segs > 0 && h3.field.stroke === 'rgb(79, 107, 44)', JSON.stringify(h3.field));
  // SUCCESSOR H3c: by day at rest the field is hidden (its opacity 0: the rest/writing swap; the read waits out the room's 3 s fade from the
  // night picked before), its vines drawn beneath; then, writing (one letter, no space: still 7 words of 8, so no flash), <html data-wz-writing>
  // is set and every vine fills the leaf rgb(79, 107, 44). (The field's own 6 s fade-in is not waited for: the fill is the claim.)
  await settle(app, "(() => { const f = document.querySelector('.wz-rhizome-field'); return !!f && Number(getComputedStyle(f).opacity) === 0; })()", 'day field at rest', 5000);
  //>   const h3rest19 = (await state19(app)).field;
  const h3rest19 = (await state19(app)).field;
  await settle(app, "(() => { const h = document.querySelector('.arbor2-fluid'); return !!h && Number(getComputedStyle(h).opacity) === 0; })()", 'day rhizome at rest', 5000);
  const d0 = await app.evalJs(FLUID('.arbor2-fluid'));
  await snap(app, 'item1-day-rhizome');
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  await app.typeKeys('s');
  await settle(app, "document.documentElement.getAttribute('data-wz-writing') === 'true'", 'writing');
  //>   await settle(app, VINES_AT(VINE_DAY, null), 'day vines');
  await settle(app, FLUID_AT(VINE_DAY, 0.6, 1), 'day rhizome up');
  const h3w = await app.evalJs("document.documentElement.getAttribute('data-wz-writing')");
  const h3write19 = (await state19(app)).field;
  // PARKED 2026-12-06 (SUPERSEDED by D4, Fable's plan GO Dec 6 5:30 am, condition 3: the day rhizome is ink-brown, not leaf green; first red: Actions run 47654426418 on visual/42-rhizome-d4). Original, verbatim:
  // ok('H3c day: at rest the rhizome is hidden (field opacity 0, its vines drawn beneath); while writing every vine is the leaf rgb(79, 107, 44)',
  //   !!h3rest19 && h3rest19.op === 0 && h3rest19.vinesAttr === 'true' && h3rest19.vines > 0 && h3w === 'true' && !!h3write19 && h3write19.flash === 'false' && h3write19.vines > 0 && h3write19.fills.join() === VINE_DAY_OLD,
  //   JSON.stringify({ rest: h3rest19, writing: h3w, write: h3write19 }));
  // SUCCESSOR H3d: the same claim in D4's day colour: every vine fills ink-brown rgb(94, 74, 46) (#5E4A2E), the group at .6.
  //>   ok('H3d day: at rest the rhizome is hidden (field opacity 0, its vines drawn beneath); while writing every vine is the ink-brown rgb(94, 74, 46) at group strength .6',
  //>     !!h3rest19 && h3rest19.op === 0 && h3rest19.vinesAttr === 'true' && h3rest19.vines > 0 && h3w === 'true' && !!h3write19 && h3write19.flash === 'false' && h3write19.vines > 0 && h3write19.fills.join() === VINE_DAY && Math.abs(Number(h3write19.groupOp) - 0.6) < 0.01,
  //>     JSON.stringify({ rest: h3rest19, writing: h3w, write: h3write19 }));
  const d1 = await app.evalJs(FLUID('.arbor2-fluid'));
  ok('H3d [successor] day: at rest the rhizome is hidden (opacity 0); while she writes it is up, its ink the brown rgb(94, 74, 46), its canvas at .6',
    !!d0 && d0.op === 0 && h3w === 'true' && !!h3write19 && h3write19.flash === 'false' && fluidIs(d1, VINE_DAY, 0.6) && d1.op === 1, JSON.stringify({ rest: d0 && { op: d0.op }, writing: h3w, write: d1 }));

  // R1: recede while typing
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  await app.typeKeys(' and on');
  // the recede runs on its own curve (first run read 0.59 mid-fade at 700 ms): wait for it to settle, up to 3 s, then read
  await app.waitFor("getComputedStyle(document.querySelector('.arbor2-bar')).opacity === '0'", { timeout: 3000, label: 'bar receded' }).catch(() => {});
  const r1 = await state(app);
  ok('R1 while she types the mockup bar is at opacity 0', r1.barOpacity === '0', String(r1.barOpacity));

  // S1: Flux keeps its own room under the flag
  await freshDesk(app, 'flux');
  const fluxOff = await state(app);
  await setFlag(app, true);
  await app.waitFor("!!document.querySelector('.arbor2-bar')", { label: 'bar under flux' });
  await pickBar(app, 'Day'); await sleep(150);
  const fluxOn = await state(app);
  ok('S1 scope: Flux under the flag keeps its own room (--ink-950 and --text-low byte-equal)', fluxOff.tokens.i950 === fluxOn.tokens.i950 && fluxOff.tokens.low === fluxOn.tokens.low, JSON.stringify({ off: fluxOff.tokens.i950, on: fluxOn.tokens.i950 }));
  await setFlag(app, false);
  return checks;
} finally { await unpinClock(app); } }, { label: 'arbor2-1' });

// eslint-disable-next-line no-console
console.log(JSON.stringify(checks, null, 2));
const pass = checks.every((c) => c.pass);
// eslint-disable-next-line no-console
console.log(pass ? `\nARBOR2-1 VERIFY: PASS (${checks.length} checks)` : `\nARBOR2-1 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
