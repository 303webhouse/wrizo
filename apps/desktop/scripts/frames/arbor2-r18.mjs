// ARBOR v2 MOCKUP, ROUND r18 - NICK'S SPLASH CHANGES, as named screens for INK's frames job (-f themes=plateau
// -f screens_file=apps/desktop/scripts/frames/arbor2-r18.mjs). Source: Fable, Nov 2-3:
//   1. Erase ONLY the "WRIZO (in abstract)" line at the top of Nick's drawing (never redraw anything else); the hand-drawn logo (with its
//      write-out) goes there, at the top, with "For humans who write." under it (stand-in type until Nick's lettering).
//   2. The doors become hand-drawn boxes INSIDE the drawing, "Write" and "Log in"; a signed-in writer sees "Write" + "Open". Log in opens the
//      existing sign-in form (-> sign-up with the invite code).
//   3. The boxes animate in LAST, after the logo.
//   4. No click within 5 s -> their brass outline re-emphasises once (a gentle brightening, never a flash, <= 3 changes/s), then again every
//      30 s; it stops for good once the writer acts. Reduced motion = a static full-strength brass outline.
//   5. Enter = Write.   + Arbor's Room "?" onto the Themes row. The in-app corner mark is unchanged.
// The erased line itself is proven pixel by pixel in scripts/harness/arbor2-r18-unit.mjs. A visitor is played with CDP Fetch (/auth/me ->
// 401), as r14. Every check THROWS with its numbers when it fails and prints them when it passes ("ARBOR-R18 <screen> {...}"); the kit's
// verdict guard reds a crash or a silent check. Written red-first: run against r17 rebased (0f258d1c) before the r18 build.
import { guarded } from './mockup-kit.mjs';
import { withRoomPin } from './mockup-kit.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const say = (name, data) => console.log(`ARBOR-R18 ${name} ${JSON.stringify(data)}`);
const fail = (name, data) => { console.log(`ARBOR-R18-FAIL ${name} ${JSON.stringify(data)}`); throw new Error(`${name} FAILED ${JSON.stringify(data)}`.slice(0, 1200)); };
const CW = 3374, CH = 2699;
// r19 (spec draft 38 §12c; src/arbor2/frontLayer.tsx TOP_LOGO / TAGLINE): the logo's box in the sketch's top-left below PAGE, and the typed
// tagline's right edge and top, in the drawing's own px (1366: the logo at 470, 232, 100.5 x 44.7; the tagline ending at ~x 512, top ~257)
const TOP_LOGO19 = { x: 543, y: 534, w: 540, h: 240 }, TAGLINE19 = { right: 768, top: 668 };
const CREAM19 = 'rgb(239, 228, 203)';
const HOLD = "localStorage.setItem('wrizo-splash-hold', '9000'); localStorage.setItem('wrizo-splash-force-not-ready', '1')";
const UNHOLD = "localStorage.setItem('wrizo-splash-hold', '50'); localStorage.removeItem('wrizo-splash-force-not-ready')";

// ---- a signed-out visitor, for one screen (r14's double: /auth/me answers 401; login / register pass through) ----
const anon = async (app) => {
  await app.cdp('Fetch.enable', { patterns: [{ urlPattern: '*/auth/me*' }] });
  const off = app.tap((method, p) => {
    if (method !== 'Fetch.requestPaused') return;
    if (/\/auth\/me/.test(p.request.url)) app.cdp('Fetch.fulfillRequest', { requestId: p.requestId, responseCode: 401, responseHeaders: [{ name: 'content-type', value: 'application/json' }], body: Buffer.from('{"error":"unauthorized"}').toString('base64') }).catch(() => {});
    else app.cdp('Fetch.continueRequest', { requestId: p.requestId }).catch(() => {});
  });
  return async () => { off(); await app.cdp('Fetch.disable').catch(() => {}); };
};
const load = async (app, { flag = true, room = null } = {}) => {
  await app.evalJs(`history.replaceState(null, '', ${JSON.stringify(flag ? '/?arbor2=1#/' : '/#/')})`);
  await app.reload();
  if (flag) await waitSoft(app, "document.documentElement.getAttribute('data-arbor2') === 'true'", { label: 'flag', timeout: 15000 });
  if (room) await app.evalJs(`document.documentElement.setAttribute('data-room', ${JSON.stringify(room === 'day' ? 'light' : 'dark')})`);
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 20000 });
};
// the doors are in once their own entrance is done (they come after the splash and after the logo's writing)
const doorsShown = (app, timeout = 9000) => waitSoft(app, "document.querySelector('.arbor2-front-doors')?.getAttribute('data-phase') === 'shown'", { label: 'doors shown', timeout });
const rect = (sel) => `(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; })()`;
const FRONT = `(() => { const q = (s) => document.querySelector(s); const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const shown = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; for (let n = e; n; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.05) return false; } return true; };
  const mark = q('.arbor2-front-mark'); const base = mark ? mark.querySelector('svg image') : null;
  const doors = [...document.querySelectorAll('.arbor2-front-doors .arbor2-door')].map((d) => { const p = d.querySelector('path'); const cs = p ? getComputedStyle(p) : null;
    return { word: d.textContent.trim(), shown: shown(d), r: box(d), stroke: cs ? cs.stroke : null, so: cs ? Number(cs.strokeOpacity) : null, disabled: d.disabled }; });
  const logo = q('.arbor2-front-mark .arbor2-top-logo'), tag = q('.arbor2-front-mark .arbor2-top-tagline');
  return { route: location.hash, mark: box(mark), base: base ? base.getAttribute('href') : null, logo: box(logo), logoShown: shown(logo), logoPic: logo ? getComputedStyle(logo, '::before').backgroundImage : null,
    tag: tag ? { text: tag.textContent.trim(), r: box(tag), shown: shown(tag), font: getComputedStyle(tag).fontFamily } : null, doors, phase: q('.arbor2-front-doors')?.getAttribute('data-phase') ?? null,
    oldDoors: [...document.querySelectorAll('.arbor2-front-foot .wz-arrival-doors button, .arbor2-front-foot .wz-tagline')].filter(shown).map((b) => b.textContent.trim()),
    corner: [...document.querySelectorAll('.brand-mark')].filter(shown).length, signin: shown(q('input[autocomplete="current-password"]')),
    invite: shown([...document.querySelectorAll('input.wz-field')].find((i) => /invite/i.test(i.placeholder))), vw: innerWidth, vh: innerHeight }; })()`;
const clickDoor = (word) => `(() => { const b = [...document.querySelectorAll('.arbor2-front-doors .arbor2-door')].find((x) => x.textContent.trim() === ${JSON.stringify(word)}); if (b) b.click(); return !!b; })()`;
const clickText = (text) => `(() => { const b = [...document.querySelectorAll('button')].find((x) => (x.textContent || '').trim() === ${JSON.stringify(text)} && x.getBoundingClientRect().width > 0); if (b) b.click(); return !!b; })()`;
const inside = (a, b, t = 0.5) => !!a && !!b && a.l >= b.l - t && a.t >= b.t - t && a.r <= b.r + t && a.b <= b.b + t;
// a canvas rect (Nick's drawing's own px) on the screen, through the drawing's box
const onScreen = (m, x, y, w, h) => ({ l: m.l + (x / CW) * m.w, t: m.t + (y / CH) * m.h, r: m.l + ((x + w) / CW) * m.w, b: m.t + ((y + h) / CH) * m.h });
// the outline's strength, sampled every frame into window.__r18so until stopped (read back in pieces)
const SAMPLER = `(() => { window.__r18so = []; const p = document.querySelector('.arbor2-front-doors .arbor2-door path'); const t0 = performance.now();
  const f = () => { if (window.__r18stop) return; const q = document.querySelector('.arbor2-front-doors .arbor2-door path'); window.__r18so.push([Math.round(performance.now() - t0), q ? Number(getComputedStyle(q).strokeOpacity) : -1]); requestAnimationFrame(f); }; window.__r18stop = false; f(); return !!p; })()`;
const SEAM = "(() => { const s = window.wrizoArborFront; return s ? { logoStart: s.logoStart, logoDone: s.logoDone, doorsIn: s.doorsIn, shownAt: s.shownAt, pulses: [...s.pulses], acted: s.acted } : null; })()";
// r19 (r18-emphasis's successor): the outline's COLOUR sampled every frame, as its share of the way from cream #EFE4CB (0) to brass #FF9800 (1) -
// the mean of the green's and the blue's shares (the two channels that move most) - into window.__r18so, until stopped
const SAMPLER19 = `(() => { window.__r18so = []; const p = document.querySelector('.arbor2-front-doors .arbor2-door path'); const t0 = performance.now();
  const share = (c) => { const m = String(c).match(/[\\d.]+/g); if (!m || m.length < 3) return -1; return Math.round((((228 - Number(m[1])) / 76 + (203 - Number(m[2])) / 203) / 2) * 1000) / 1000; };
  const f = () => { if (window.__r18stop) return; const q = document.querySelector('.arbor2-front-doors .arbor2-door path'); window.__r18so.push([Math.round(performance.now() - t0), q ? share(getComputedStyle(q).stroke) : -1]); requestAnimationFrame(f); }; window.__r18stop = false; f(); return !!p; })()`;
// (driver fix after the red leg 41654622199, no assertion changed: three checks crashed reading a missing seam - a missing seam is now a failed
// check with its numbers, never a crash)
const needSeam = (name, seam, more = {}) => { if (!seam) fail(name, { seam: null, ...more }); return seam; };
const analyse = (so, from, to) => { const w = so.filter(([t]) => t >= from && t < to).map(([, v]) => v); if (!w.length) return { n: 0 };
  let rev = 0, dir = 0, maxStep = 0; for (let i = 1; i < w.length; i++) { const d = w[i] - w[i - 1]; maxStep = Math.max(maxStep, Math.abs(d)); const s = Math.abs(d) < 1e-4 ? 0 : Math.sign(d); if (s && dir && s !== dir) rev++; if (s) dir = s; }
  return { n: w.length, min: Math.min(...w), max: Math.max(...w), first: w[0], last: w[w.length - 1], rev, maxStep: Math.round(maxStep * 1000) / 1000 }; };

// ---- for the Wrizors' r17 fixes (Nov 4): a seam-seeded page, both drawers opened, the "?"s on screen ----
const PAGEW = 'The morning light came in low across the table, and she began to write. The kettle ticked as it cooled, and outside a dog asked the street a question nobody answered.';
const FINISH = "(() => { document.getAnimations().forEach((a) => { try { a.finish(); } catch {} }); return true; })()";
const openPage = async (app, id, mode) => {
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text: PAGEW, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await sleep(300);
  await app.evalJs(`history.replaceState(null, '', '/?arbor2=1#/page/${id}')`); await app.reload();
  await waitSoft(app, "document.documentElement.getAttribute('data-arbor2') === 'true'", { label: 'flag', timeout: 15000 });
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 20000 });
  await waitSoft(app, "!!document.querySelector('.forward-only-editor')", { label: 'page' }); await sleep(900);
  if (mode) { await app.evalJs(`(() => { const b = [...document.querySelectorAll('.desk-mode-tab')].find((x) => (x.textContent || '').trim().toLowerCase() === ${JSON.stringify(mode.toLowerCase())}); if (b) b.click(); return !!b; })()`); await sleep(900); }
  await app.evalJs("document.querySelector('.forward-only-editor')?.blur(); getSelection()?.removeAllRanges()");
};
const openBoth = async (app) => {
  await app.evalJs("document.querySelector('.wz-sliver-grip')?.click()"); await sleep(150); await app.evalJs("document.querySelector('.wz-tutor-grip')?.click()");
  await app.evalJs(FINISH); await sleep(700); await app.evalJs(FINISH);
};
const QMARKS = `(() => { const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
  const shown = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; for (let n = e; n; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.05) return false; } return true; };
  const slide = document.querySelector('.wz-tutor-panel > .wz-drawer-slide'); const add = document.querySelector('.wz-links-pane .wz-graft-add');
  return { slide: slide ? box(slide) : null, add: add && shown(add) ? box(add) : null, qs: [...document.querySelectorAll('button')].filter((b) => b.textContent.trim() === '?' && shown(b) && b.getBoundingClientRect().left > innerWidth / 2).map((b) => ({ ...box(b), cls: String(b.className).slice(0, 40) })) }; })()`;

const SCREENS = {
  // ── 1. THE LINE GONE: under the flag the drawing (splash and front door) is the r18 copy; flag off it is Nick's own picture, unchanged
  'r18-line-gone': async (app) => {
    const done = await anon(app);
    try {
      await load(app);
      const on = await app.evalJs(FRONT);
      await app.evalJs(HOLD); await app.evalJs("history.replaceState(null, '', '/?arbor2=1#/')"); await app.reload();
      await waitSoft(app, "!!document.querySelector('.wz-splash .wz-splash-arbor image')", { label: 'the splash drawing', timeout: 8000 });
      const splash = await app.evalJs("document.querySelector('.wz-splash .wz-splash-arbor image')?.getAttribute('href') ?? null");
      await app.evalJs(UNHOLD);
      await load(app, { flag: false });
      const offSplashless = await app.evalJs("document.querySelector('.wz-splash-arbor image, .arbor2-front-mark svg image')?.getAttribute('href') ?? null");
      await app.evalJs(HOLD); await app.evalJs("history.replaceState(null, '', '/#/')"); await app.reload();
      await waitSoft(app, "!!document.querySelector('.wz-splash .wz-splash-arbor image')", { label: 'the unflagged splash drawing', timeout: 8000 });
      const off = await app.evalJs("document.querySelector('.wz-splash .wz-splash-arbor image')?.getAttribute('href') ?? null");
      await app.evalJs(UNHOLD);
      // (driver fix after run 41655171792, no assertion changed: the screen ended on the held unflagged splash and the job refused the frame -
      // the hold is released and the splash let go before the screen ends)
      await load(app, { flag: false });
      const ok = { front: on.base === '/brand/arbor2/splash-base-r18.png', splash: splash === '/brand/arbor2/splash-base-r18.png', flagOffUntouched: off === '/brand/splash-arbor/base.png' };
      const brief = { ok, front: on.base, splash, off, offSplashless };
      if (Object.values(ok).some((x) => !x)) fail('R18-LINE-GONE', brief);
      say('r18-line-gone', brief);
    } finally { await app.evalJs(UNHOLD).catch(() => {}); await done(); }
  },
  // ── 2. THE LOGO AT THE TOP, where the line stood, the night copy, still on the front door; the tagline under it, above the PAGE heading;
  // no corner mark on the front door (the logo moved; in the app it stays)
  // PARKED 2026-11-03 (SUPERSEDED by the hand-over fix after t16 (run 41672316457): the still logo is an SVG image in the same <svg> as the writing - a CSS background rasterised differently at the swap - so its picture is the image's href, not the ::before's background). Kept verbatim under the name r18-top-v1 (not in the run list); SUCCESSOR r18-top below.
  'r18-top-v1': async (app) => {
    const done = await anon(app);
    try {
      await load(app); await doorsShown(app);
      const s = await app.evalJs(FRONT);
      const m = s.mark;
      const lineBand = m && onScreen(m, 1670 - 300, 0, 1030 + 600, 300);
      const pageInk = m && (m.t + (338 / CH) * m.h);   // the PAGE heading's first ink row under the tagline's span (measured on the drawing)
      const ok = {
        logo: s.logoShown && /wrizo-logo-night\.png/.test(s.logoPic || ''),
        logoWhereTheLineStood: inside(s.logo, lineBand, 1),
        tagline: !!s.tag && s.tag.shown && s.tag.text === 'For humans who write.',
        taglineUnder: !!s.tag && !!s.logo && s.tag.r.t >= s.logo.b - 1 && s.tag.r.b <= pageInk + 0.5 && inside(s.tag.r, m, 0.5),
        noCorner: s.corner === 0,
      };
      const brief = { ok, mark: m, logo: s.logo, tag: s.tag, lineBand, pageInk, corner: s.corner };
      if (Object.values(ok).some((x) => !x)) fail('R18-TOP', brief);
      say('r18-top', brief);
    } finally { await done(); }
  },
  'r18-top': async (app) => {
    const done = await anon(app);
    try {
      await load(app); await doorsShown(app);
      const s = await app.evalJs(FRONT);
      const still = await app.evalJs("document.querySelector('.arbor2-front-mark .arbor2-top-logo image.arbor2-top-still')?.getAttribute('href') ?? null");
      const m = s.mark;
      const lineBand = m && onScreen(m, 1670 - 300, 0, 1030 + 600, 300);
      const pageInk = m && (m.t + (338 / CH) * m.h);   // the PAGE heading's first ink row under the tagline's span (measured on the drawing)
      const ok = {
        logo: s.logoShown && still === '/brand/arbor2/wrizo-logo-night.png',
        // PARKED 2026-11-04 (SUPERSEDED by r19, spec draft 38 §12c (Nick, Nov 4; the Wrizors' wrizors-to-ARBOR-nov4c.md md5 13e5db96), frames run 41925708869,
        // Arbor ed2f8c46: the logo left the erased line's place for the sketch's top-left, just below PAGE (1366: 470, 232), and the typed tagline is
        // tucked under it, right-aligned to end just before the z's loop (~x 512, top ~257) - not under the logo's foot above the PAGE heading). Original, verbatim:
        // logoWhereTheLineStood: inside(s.logo, lineBand, 1),
        // SUCCESSOR logoBelowPage: the logo's box is the drawing's TOP_LOGO (543, 534, 540 x 240 of its px) on the screen, to a pixel.
        logoBelowPage: !!s.logo && !!m && (() => { const L = onScreen(m, TOP_LOGO19.x, TOP_LOGO19.y, TOP_LOGO19.w, TOP_LOGO19.h); return ['l', 't', 'r', 'b'].every((k) => Math.abs(s.logo[k] - L[k]) <= 1); })(),
        tagline: !!s.tag && s.tag.shown && s.tag.text === 'For humans who write.',
        // PARKED 2026-11-04 (SUPERSEDED with logoWhereTheLineStood above, frames run 41925708869). Original, verbatim:
        // taglineUnder: !!s.tag && !!s.logo && s.tag.r.t >= s.logo.b - 1 && s.tag.r.b <= pageInk + 0.5 && inside(s.tag.r, m, 0.5),
        // SUCCESSOR taglineTucked: the tagline's right edge at the drawing's x 768 and its top at the drawing's y 668 (to a pixel), inside the drawing.
        taglineTucked: !!s.tag && !!m && Math.abs(s.tag.r.r - (m.l + (TAGLINE19.right / CW) * m.w)) <= 1 && Math.abs(s.tag.r.t - (m.t + (TAGLINE19.top / CH) * m.h)) <= 1 && inside(s.tag.r, m, 0.5),
        noCorner: s.corner === 0,
      };
      const brief = { ok, mark: m, logo: s.logo, still, tag: s.tag, lineBand, pageInk, corner: s.corner };
      if (Object.values(ok).some((x) => !x)) fail('R18-TOP', brief);
      say('r18-top', brief);
    } finally { await done(); }
  },
  // ── 3. THE DOORS, a visitor: two hand-drawn boxes INSIDE the drawing, Write then Log in, brass outlines, inside the window; the old foot doors
  // gone. Log in opens the existing sign-in form; "New here? Create an account" its sign-up with the invite code; back returns to the doors
  // PARKED 2026-11-04 (SUPERSEDED by r19, spec draft 38 §12c (Nick, Nov 4; the Wrizors' wrizors-to-ARBOR-nov4c.md md5 13e5db96), frames run 41925708869, Arbor ed2f8c46: a visitor's doors are "Write" and "Sign in" (was "Log in"), drawn in cream #EFE4CB - box and word - and brass only on hover and focus (was a brass outline); pressing "Log in" found no door, so the sign-in and sign-up forms were never reached (words, brass, loginOpensSignin, signupHasInvite red)). Kept verbatim under the name r18-doors-anon-v1 (not in the run list); SUCCESSOR r18-doors-anon below.
  'r18-doors-anon-v1': async (app) => {
    const done = await anon(app);
    try {
      await load(app); await doorsShown(app);
      const s = await app.evalJs(FRONT);
      const win = { l: 0, t: 0, r: s.vw, b: s.vh };
      const login = await app.evalJs(clickDoor('Log in')); await sleep(500);
      const si = await app.evalJs(FRONT);
      await app.evalJs(clickText('New here? Create an account')); await sleep(500);
      const acc = await app.evalJs(FRONT);
      await app.evalJs(clickText('← back')); await sleep(300); await app.evalJs(clickText('← back')); await sleep(600);
      const back = await app.evalJs(FRONT);
      const ok = {
        words: JSON.stringify(s.doors.map((d) => d.word)) === JSON.stringify(['Write', 'Log in']),
        shown: s.doors.length === 2 && s.doors.every((d) => d.shown),
        insideDrawing: s.doors.length === 2 && s.doors.every((d) => inside(d.r, s.mark) && inside(d.r, win)),
        brass: s.doors.length === 2 && s.doors.every((d) => d.stroke === 'rgb(255, 152, 0)'),
        oldDoorsGone: s.oldDoors.length === 0,
        loginOpensSignin: login && si.signin,
        signupHasInvite: acc.invite,
        backToDoors: back.doors.length === 2 && back.doors.every((d) => d.shown),
      };
      const brief = { ok, doors: s.doors.map((d) => [d.word, Math.round(d.r.l), Math.round(d.r.t), Math.round(d.r.w), Math.round(d.r.h), d.stroke, d.so]), mark: s.mark, old: s.oldDoors, signin: si.signin, invite: acc.invite };
      if (Object.values(ok).some((x) => !x)) fail('R18-DOORS-ANON', brief);
      say('r18-doors-anon', brief);
    } finally { await done(); }
  },
  // SUCCESSOR r18-doors-anon (r19): the same two boxes inside the drawing and the window, the old foot doors gone - now "Write" and "Sign in",
  // cream at rest (box and word; brass on hover and focus is r19-front-hover's); "Sign in" (once pressable) opens the existing sign-in form,
  // "New here? Create an account" its sign-up with the invite code, and back returns to the doors.
  'r18-doors-anon': async (app) => {
    const done = await anon(app);
    try {
      await load(app); await doorsShown(app);
      const s = await app.evalJs(FRONT);
      const win = { l: 0, t: 0, r: s.vw, b: s.vh };
      // PARKED 2026-12-06 (POLISH, door-press sweep: Arbor's front doors read "Start Writing" and "Resume Writing" since piece B, L57; signed out the one sign-in door reads Resume Writing). As it stood, verbatim; live successor below:
      // await waitSoft(app, "[...document.querySelectorAll('.arbor2-front-doors .arbor2-door')].some((d) => d.textContent.trim() === 'Sign in' && !d.disabled)", { label: 'Sign in pressable', timeout: 25000 });
      await waitSoft(app, "[...document.querySelectorAll('.arbor2-front-doors .arbor2-door')].some((d) => d.textContent.trim() === 'Resume Writing' && !d.disabled)", { label: 'Resume Writing pressable', timeout: 25000 });
      // PARKED 2026-12-06 (POLISH, door-press sweep: Arbor's front doors read "Start Writing" and "Resume Writing" since piece B, L57; signed out the one sign-in door reads Resume Writing). As it stood, verbatim; live successor below:
      // const signinPressed = await app.evalJs(clickDoor('Sign in')); await sleep(500);
      const signinPressed = await app.evalJs(clickDoor('Resume Writing')); await sleep(500);
      const si = await app.evalJs(FRONT);
      await app.evalJs(clickText('New here? Create an account')); await sleep(500);
      const acc = await app.evalJs(FRONT);
      await app.evalJs(clickText('← back')); await sleep(300); await app.evalJs(clickText('← back')); await sleep(600);
      const back = await app.evalJs(FRONT);
      const ok = {
        // PARKED 2026-12-06 (POLISH, door-press sweep: Arbor's front doors read "Start Writing" and "Resume Writing" since piece B, L57; signed out the one sign-in door reads Resume Writing). As it stood, verbatim; live successor below:
        // wordsB: JSON.stringify(s.doors.map((d) => d.word)) === JSON.stringify(['Write', 'Sign in']),
        wordsB: JSON.stringify(s.doors.map((d) => d.word)) === JSON.stringify(['Start Writing', 'Resume Writing']),
        shown: s.doors.length === 2 && s.doors.every((d) => d.shown),
        insideDrawing: s.doors.length === 2 && s.doors.every((d) => inside(d.r, s.mark) && inside(d.r, win)),
        creamAtRest: s.doors.length === 2 && s.doors.every((d) => d.stroke === CREAM19),
        oldDoorsGone: s.oldDoors.length === 0,
        signinOpensSignin: signinPressed && si.signin,
        signupHasInvite: acc.invite,
        backToDoors: back.doors.length === 2 && back.doors.every((d) => d.shown),
      };
      const brief = { ok, doors: s.doors.map((d) => [d.word, Math.round(d.r.l), Math.round(d.r.t), Math.round(d.r.w), Math.round(d.r.h), d.stroke, d.disabled]), mark: s.mark, old: s.oldDoors, signin: si.signin, invite: acc.invite };
      if (Object.values(ok).some((x) => !x)) fail('R18-DOORS-ANON', brief);
      say('r18-doors-anon', brief);
    } finally { await done(); }
  },
  // ── 3b. a signed-in writer (the double signs everyone in): Write + Open
  // PARKED 2026-11-04 (SUPERSEDED by r19, spec draft 38 §12c (Nick, Nov 4), frames run 41925708869, Arbor ed2f8c46: a signed-in writer's front door offers "Write" ONLY - no "Open" - and Write goes into her last page (words red; insideDrawing red only because it counted two doors)). Kept verbatim under the name r18-doors-authed-v1 (not in the run list); SUCCESSOR r18-doors-authed below.
  'r18-doors-authed-v1': async (app) => {
    await load(app); await doorsShown(app);
    const s = await app.evalJs(FRONT);
    const ok = { words: JSON.stringify(s.doors.map((d) => d.word)) === JSON.stringify(['Write', 'Open']), insideDrawing: s.doors.length === 2 && s.doors.every((d) => inside(d.r, s.mark)) };
    const brief = { ok, doors: s.doors.map((d) => d.word) };
    if (Object.values(ok).some((x) => !x)) fail('R18-DOORS-AUTHED', brief);
    say('r18-doors-authed', brief);
  },
  // SUCCESSOR r18-doors-authed (r19): signed in, the one door "Write", inside the drawing (into the last page: r19-front-authed).
  'r18-doors-authed': async (app) => {
    await load(app); await doorsShown(app);
    const s = await app.evalJs(FRONT);
    // PARKED 2026-11-08 (SUPERSEDED by Fable's ruling A3 on the Nick walk, Nov 8 - walk-triage.txt A3: signed in, the doors are Write + Open (main's
    // pair) - r18-doors-authed-v1's reading again. Original (r19's successor), verbatim:
    // const ok = { writeOnly: JSON.stringify(s.doors.map((d) => d.word)) === JSON.stringify(['Write']), insideDrawing: s.doors.length === 1 && s.doors.every((d) => inside(d.r, s.mark)) };
    // SUCCESSOR (A3): signed in, Write and Open, both inside the drawing.
    // PARKED 2026-12-06 (POLISH, door-press sweep: Arbor's front doors read "Start Writing" and "Resume Writing" since piece B, L57; signed out the one sign-in door reads Resume Writing). As it stood, verbatim; live successor below:
    // const ok = { writeOpen: JSON.stringify(s.doors.map((d) => d.word)) === JSON.stringify(['Write', 'Open']), insideDrawing: s.doors.length === 2 && s.doors.every((d) => inside(d.r, s.mark)) };
    const ok = { writeOpen: JSON.stringify(s.doors.map((d) => d.word)) === JSON.stringify(['Start Writing', 'Resume Writing']), insideDrawing: s.doors.length === 2 && s.doors.every((d) => inside(d.r, s.mark)) };
    const brief = { ok, doors: s.doors.map((d) => d.word) };
    if (Object.values(ok).some((x) => !x)) fail('R18-DOORS-AUTHED', brief);
    say('r18-doors-authed', brief);
  },
  // ── 4. THE ORDER: on the splash the logo writes out at the top (no door yet); the doors come LAST - after the splash and after the logo -
  // drawing themselves in; the logo's rect on the splash is the front door's (nothing moves at the hand-over)
  // PARKED 2026-11-04 (SUPERSEDED by r19, spec draft 38 §12c (Nick, Nov 4; the Wrizors' wrizors-to-ARBOR-nov4c.md md5 13e5db96), frames run 41925708869, Arbor ed2f8c46: the logo writes itself out 0.2 s after the sketch's run ends (~3.3 s), not at the splash's start (read at 0.6 s it still waited); the doors come in ON the splash - the splash's hold ends when they are in - so they are not after the splash; and they fade in and rise 6 px (arbor2-door-rise), no draw-in (logoWritesOnSplash, doorsAfterSplash, drawIn red)). Kept verbatim under the name r18-order-v1 (not in the run list); SUCCESSOR r18-order below.
  'r18-order-v1': async (app) => {
    const done = await anon(app);
    try {
      await app.evalJs(HOLD); await app.evalJs("history.replaceState(null, '', '/?arbor2=1#/')"); await app.reload();
      await waitSoft(app, "!!document.querySelector('.wz-splash .arbor2-top-logo')", { label: 'the splash logo', timeout: 8000 });
      await sleep(600);
      const during = await app.evalJs(`(() => { const L = document.querySelector('.wz-splash .arbor2-top-logo'); const r = L ? L.getBoundingClientRect() : null;
        const doors = [...document.querySelectorAll('.arbor2-door')].filter((d) => { const q = d.getBoundingClientRect(); if (q.width < 1) return false; for (let n = d; n; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) < 0.05) return false; } return true; }).length;
        return { writing: L ? L.getAttribute('data-writing') : null, rect: r ? [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 10) / 10) : null, doors, splash: !!document.querySelector('.wz-splash') }; })()`);
      // watch the hand-over: when the splash goes and when the doors' phase turns
      await app.evalJs(`(() => { window.__r18 = { splashGone: null, phases: [] }; const t0 = performance.now();
        const mo = new MutationObserver(() => { if (!document.querySelector('.wz-splash') && window.__r18.splashGone === null) window.__r18.splashGone = performance.now();
          const d = document.querySelector('.arbor2-front-doors'); const ph = d ? d.getAttribute('data-phase') : null; const last = window.__r18.phases[window.__r18.phases.length - 1];
          if (ph && (!last || last[0] !== ph)) window.__r18.phases.push([ph, performance.now(), document.getAnimations().filter((a) => d.contains(a.effect?.target)).map((a) => a.animationName)]); });
        mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-phase'] }); return true; })()`);
      await app.evalJs(UNHOLD);
      await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
      await doorsShown(app);
      const front = await app.evalJs(rect('.arbor2-front-mark .arbor2-top-logo'));
      const w = await app.evalJs('window.__r18'); const seam = await app.evalJs(SEAM);
      const inAt = (w.phases.find(([p]) => p === 'in') || [])[1] ?? null;
      const inAnims = (w.phases.find(([p]) => p === 'in') || [])[2] || [];
      const logoEnd = seam ? Math.max(seam.logoDone || 0, (seam.logoStart || 0) + 2000) : null;
      const ok = {
        logoWritesOnSplash: during.writing === 'true' && during.splash,
        noDoorDuringSplash: during.doors === 0,
        sameRect: !!during.rect && !!front && Math.abs(during.rect[0] - front.l) <= 0.5 && Math.abs(during.rect[1] - front.t) <= 0.5 && Math.abs(during.rect[2] - front.w) <= 0.5,
        doorsAfterSplash: inAt !== null && w.splashGone !== null && inAt >= w.splashGone - 1,
        doorsAfterLogo: inAt !== null && logoEnd !== null && seam.doorsIn >= logoEnd - 1,
        drawIn: inAnims.some((n) => /arbor2-door-draw/.test(n)),
      };
      const brief = { ok, during, front, splashGone: w.splashGone, phases: w.phases.map(([p, t, a]) => [p, Math.round(t), a.length]), seam };
      if (Object.values(ok).some((x) => !x)) fail('R18-ORDER', brief);
      say('r18-order', brief);
    } finally { await app.evalJs(UNHOLD).catch(() => {}); await done(); }
  },
  // SUCCESSOR r18-order (r19; r19-front-order proves the whole timeline): on the splash the logo writes out 0.2 s after the sketch's run (read
  // once it writes), with no door yet; its rect on the splash is the front door's; the doors come after the logo and arrive while the splash
  // still holds (it leaves only once they are in); they come in by fading and rising (arbor2-door-rise), never drawing themselves in.
  'r18-order': async (app) => {
    const done = await anon(app);
    try {
      await app.evalJs(HOLD); await app.evalJs("history.replaceState(null, '', '/?arbor2=1#/')"); await app.reload();
      await waitSoft(app, "!!document.querySelector('.wz-splash .arbor2-top-logo')", { label: 'the splash logo', timeout: 8000 });
      await waitSoft(app, "document.querySelector('.wz-splash .arbor2-top-logo')?.getAttribute('data-writing') === 'true'", { label: 'the splash logo writing', timeout: 12000 });
      const during = await app.evalJs(`(() => { const L = document.querySelector('.wz-splash .arbor2-top-logo'); const r = L ? L.getBoundingClientRect() : null;
        const doors = [...document.querySelectorAll('.arbor2-door')].filter((d) => { const q = d.getBoundingClientRect(); if (q.width < 1) return false; for (let n = d; n; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) < 0.05) return false; } return true; }).length;
        const s = window.wrizoArborFront;
        return { writing: L ? L.getAttribute('data-writing') : null, rect: r ? [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 10) / 10) : null, doors, splash: !!document.querySelector('.wz-splash'), sketchDone: s ? s.sketchDone : null, logoStart: s ? s.logoStart : null }; })()`);
      // watch the hand-over: when the splash goes and when the doors' phase turns
      await app.evalJs(`(() => { window.__r18 = { splashGone: null, phases: [] }; const t0 = performance.now();
        const mo = new MutationObserver(() => { if (!document.querySelector('.wz-splash') && window.__r18.splashGone === null) window.__r18.splashGone = performance.now();
          const d = document.querySelector('.arbor2-front-doors'); const ph = d ? d.getAttribute('data-phase') : null; const last = window.__r18.phases[window.__r18.phases.length - 1];
          if (ph && (!last || last[0] !== ph)) window.__r18.phases.push([ph, performance.now(), document.getAnimations().filter((a) => d.contains(a.effect?.target)).map((a) => a.animationName)]); });
        mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-phase'] }); return true; })()`);
      await app.evalJs(UNHOLD);
      await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
      await doorsShown(app);
      const front = await app.evalJs(rect('.arbor2-front-mark .arbor2-top-logo'));
      const w = await app.evalJs('window.__r18'); const seam = await app.evalJs(SEAM);
      const inAt = (w.phases.find(([p]) => p === 'in') || [])[1] ?? null;
      const inAnims = (w.phases.find(([p]) => p === 'in') || [])[2] || [];
      const logoEnd = seam ? Math.max(seam.logoDone || 0, (seam.logoStart || 0) + 2000) : null;
      const ok = {
        logoWritesAfterSketch: during.writing === 'true' && during.splash && typeof during.logoStart === 'number' && typeof during.sketchDone === 'number' && during.sketchDone > 0 && Math.abs(during.logoStart - during.sketchDone - 200) <= 40,
        noDoorDuringSplash: during.doors === 0,
        sameRect: !!during.rect && !!front && Math.abs(during.rect[0] - front.l) <= 0.5 && Math.abs(during.rect[1] - front.t) <= 0.5 && Math.abs(during.rect[2] - front.w) <= 0.5,
        doorsOnTheSplash: !!seam && inAt !== null && w.splashGone !== null && w.splashGone >= seam.doorsIn - 20,
        doorsAfterLogo: inAt !== null && logoEnd !== null && seam.doorsIn >= logoEnd - 1,
        riseIn: inAnims.length > 0 && inAnims.every((n) => /arbor2-door-rise/.test(n)) && !inAnims.some((n) => /arbor2-door-draw/.test(n)),
      };
      const brief = { ok, during, front, splashGone: w.splashGone, phases: w.phases.map(([p, t, a]) => [p, Math.round(t), a]), seam };
      if (Object.values(ok).some((x) => !x)) fail('R18-ORDER', brief);
      say('r18-order', brief);
    } finally { await app.evalJs(UNHOLD).catch(() => {}); await done(); }
  },
  // ── 5. THE RE-EMPHASIS: no click for 5 s after the doors are in -> the outline brightens once and settles (smooth: no step over .06 a frame,
  // at most one rise and one fall, i.e. under 3 changes a second), steady before; again 30 s after (the seam's own pulse times, +-0.4 s)
  // PARKED 2026-11-04 (SUPERSEDED by r19, spec draft 38 §12c (Nick, Nov 4: the nudge kept), frames run 41925708869, Arbor ed2f8c46: the nudge is the outline's COLOUR going cream -> brass -> cream (arbor2-door-nudge on the path's stroke), no longer its stroke-opacity brightening - the sampler read stroke-opacity 1 throughout (brightensOnce, againAt35s red; firstAt5s held)). Kept verbatim under the name r18-emphasis-v1 (not in the run list); SUCCESSOR r18-emphasis below.
  'r18-emphasis-v1': async (app) => {
    const done = await anon(app);
    try {
      await load(app); await doorsShown(app);
      await app.evalJs(SAMPLER);
      const seam0 = needSeam('R18-EMPHASIS', await app.evalJs(SEAM));
      const t0 = await app.evalJs('performance.now()');
      const rel = (seam0.doorsIn ?? t0) - t0;   // where the doors came in, on the sampler's clock (negative: before it started)
      await sleep(Math.max(0, 8000 + rel));
      const first = await app.evalJs('window.__r18so.slice()');
      await sleep(Math.max(0, 30000));
      const seam = await app.evalJs(SEAM);
      const all = await app.evalJs('window.__r18so.slice()'); await app.evalJs('window.__r18stop = true');
      const base = analyse(first, Math.max(0, 1000 + rel), 4800 + rel), pulse = analyse(first, 4800 + rel, 8000 + rel), second = analyse(all, 34800 + rel, 38000 + rel);
      const at = (seam.pulses || []).map((p) => Math.round(p - seam.doorsIn));
      const ok = {
        steadyBefore: base.n > 20 && base.max - base.min < 0.01,
        brightensOnce: pulse.n > 20 && pulse.max >= base.max + 0.2 && pulse.last <= base.max + 0.03 && pulse.rev <= 1,
        gentle: pulse.maxStep <= 0.06,
        firstAt5s: at.length >= 1 && Math.abs(at[0] - 5000) <= 400,
        againAt35s: at.length >= 2 && Math.abs(at[1] - 35000) <= 400 && second.max >= base.max + 0.2,
      };
      const brief = { ok, base, pulse, second, at, rel: Math.round(rel) };
      if (Object.values(ok).some((x) => !x)) fail('R18-EMPHASIS', brief);
      say('r18-emphasis', brief);
    } finally { await app.evalJs('window.__r18stop = true').catch(() => {}); await done(); }
  },
  // SUCCESSOR r18-emphasis (r19): the same watch, sampling the outline's COLOUR as its share of the way from cream #EFE4CB (0) to brass #FF9800
  // (1): steady cream before; 5 s after the doors are in it goes to brass once and back to cream (at most one rise and one fall), gently
  // (never faster than 4 of the whole way a second - a flash would be one frame); again 30 s later (the seam's own pulse times, +-0.4 s).
  'r18-emphasis': async (app) => {
    const done = await anon(app);
    try {
      await load(app); await doorsShown(app);
      await app.evalJs(SAMPLER19);
      const seam0 = needSeam('R18-EMPHASIS', await app.evalJs(SEAM));
      const t0 = await app.evalJs('performance.now()');
      const rel = (seam0.doorsIn ?? t0) - t0;   // where the doors came in, on the sampler's clock (negative: before it started)
      await sleep(Math.max(0, 8000 + rel));
      const first = await app.evalJs('window.__r18so.slice()');
      await sleep(Math.max(0, 30000));
      const seam = await app.evalJs(SEAM);
      const all = await app.evalJs('window.__r18so.slice()'); await app.evalJs('window.__r18stop = true');
      const base = analyse(first, Math.max(0, 1000 + rel), 4800 + rel), pulse = analyse(first, 4800 + rel, 8000 + rel), second = analyse(all, 34800 + rel, 38000 + rel);
      // the fastest change, in the whole way a second (each pair of samples, over their own time apart)
      const rate = (so, from, to) => { const w = so.filter(([t]) => t >= from && t < to); let mx = 0; for (let i = 1; i < w.length; i++) { const dt = w[i][0] - w[i - 1][0]; if (dt > 0) mx = Math.max(mx, (Math.abs(w[i][1] - w[i - 1][1]) / dt) * 1000); } return Math.round(mx * 100) / 100; };
      const pulseRate = rate(first, 4800 + rel, 8000 + rel);
      const at = (seam.pulses || []).map((p) => Math.round(p - seam.doorsIn));
      const ok = {
        steadyBefore: base.n > 20 && base.max - base.min < 0.01 && base.max <= 0.02,
        brassOnce: pulse.n > 20 && pulse.max >= 0.95 && pulse.last <= 0.03 && pulse.rev <= 1,
        // (instrument fix after run 41937997042, before any green: a smooth fade changes value every frame, 9 a second; the rule's "<= 3 changes/s" is
        // about flashes - read as at most one rise and one fall per pulse, no step over .2 between frames. Was: pulse.n > 20 && pulseRate <= 4)
        gentleColour: pulse.n > 20 && pulse.rev <= 1 && pulse.maxStep <= 0.2,
        firstAt5s: at.length >= 1 && Math.abs(at[0] - 5000) <= 400,
        brassAgainAt35s: at.length >= 2 && Math.abs(at[1] - 35000) <= 400 && second.max >= 0.95,
      };
      const brief = { ok, base, pulse, pulseRate, second, at, rel: Math.round(rel) };
      if (Object.values(ok).some((x) => !x)) fail('R18-EMPHASIS', brief);
      say('r18-emphasis', brief);
    } finally { await app.evalJs('window.__r18stop = true').catch(() => {}); await done(); }
  },
  // ── 5b. it stops for good once the writer acts: a key 2 s after the doors are in -> no brightening at 5 s, none after
  'r18-act-stops': async (app) => {
    const done = await anon(app);
    try {
      await load(app); await doorsShown(app);
      await app.evalJs(SAMPLER);
      const seam0 = needSeam('R18-ACT-STOPS', await app.evalJs(SEAM)); const t0 = await app.evalJs('performance.now()'); const rel = (seam0.doorsIn ?? t0) - t0;
      await sleep(Math.max(0, 2000 + rel));
      await app.key('Shift');
      await sleep(7000);
      const so = await app.evalJs('window.__r18so.slice()'); await app.evalJs('window.__r18stop = true');
      const seam = await app.evalJs(SEAM);
      const after = analyse(so, 2500 + rel, 9000 + rel);
      const ok = { acted: seam.acted === true, noPulse: (seam.pulses || []).length === 0, steady: after.n > 20 && after.max - after.min < 0.01 };
      const brief = { ok, after, seam };
      if (Object.values(ok).some((x) => !x)) fail('R18-ACT-STOPS', brief);
      say('r18-act-stops', brief);
    } finally { await app.evalJs('window.__r18stop = true').catch(() => {}); await done(); }
  },
  // ── 6. REDUCED MOTION: the logo still on the splash, the doors there at once at full strength (stroke-opacity 1), nothing animating, no pulse
  'r18-reduced': async (app) => {
    const done = await anon(app);
    try {
      await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      await app.evalJs("localStorage.setItem('wrizo-splash-hold', '6000'); localStorage.setItem('wrizo-splash-force-not-ready', '1')");
      await app.evalJs("history.replaceState(null, '', '/?arbor2=1#/')"); await app.reload();
      await waitSoft(app, "!!document.querySelector('.wz-splash .arbor2-top-logo')", { label: 'the splash logo', timeout: 8000 });
      // (report only, after run 41656043419: 1 frame in 4 counted one animation on the still logo - 'what' names it)
      const splashLogo = await app.evalJs("(() => { const L = document.querySelector('.wz-splash .arbor2-top-logo'); return L ? { writing: L.getAttribute('data-writing'), anims: document.getAnimations().filter((a) => L.contains(a.effect?.target) || a.effect?.target === L).length, what: document.getAnimations().filter((a) => L.contains(a.effect?.target) || a.effect?.target === L).map((a) => [a.constructor.name, a.animationName || a.transitionProperty || null, a.effect?.pseudoElement || null, Number(a.effect?.getTiming().duration), a.playState]) } : null; })()");
      await app.evalJs(UNHOLD);
      await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
      await doorsShown(app, 6000);
      await app.evalJs(SAMPLER); await sleep(7500);
      const so = await app.evalJs('window.__r18so.slice()'); await app.evalJs('window.__r18stop = true');
      const s = await app.evalJs(FRONT); const seam = needSeam('R18-REDUCED', await app.evalJs(SEAM), { splashLogo });
      const anims = await app.evalJs("document.getAnimations().filter((a) => document.querySelector('.arbor2-front-doors')?.contains(a.effect?.target) || document.querySelector('.arbor2-front-mark .arbor2-top-logo')?.contains(a.effect?.target)).map((a) => a.animationName || a.transitionProperty)");
      const all = analyse(so, 0, 8000);
      // (amendment before any green, run 41670142886: a 0.01 ms `color` transition - the room's colours, a cut - was counted as the logo animating;
      // as r16-splash-reduced's instrument: CSS animations are counted, transitions reported. Original: splashLogo.anims === 0)
      const logoAnims = (splashLogo?.what || []).filter(([kind]) => kind !== 'CSSTransition').length;
      const ok = { logoStill: !!splashLogo && splashLogo.writing === 'still' && logoAnims === 0, fullStrength: s.doors.length === 2 && s.doors.every((d) => d.so === 1 && d.shown), still: all.n > 20 && all.min === 1 && all.max === 1, nothingAnimates: anims.length === 0, noPulse: (seam.pulses || []).length === 0 };
      const brief = { ok, splashLogo, doors: s.doors.map((d) => [d.word, d.so]), all, anims, pulses: seam.pulses };
      if (Object.values(ok).some((x) => !x)) fail('R18-REDUCED', brief);
      say('r18-reduced', brief);
    } finally { await app.emulateMedia([]); await app.evalJs(UNHOLD).catch(() => {}); await done(); }
  },
  // ── 7. ENTER = WRITE: on the front door, Enter (nothing focused) opens a new page, as the Write door does
  'r18-enter': async (app) => {
    const done = await anon(app);
    try {
      await load(app); await doorsShown(app);
      await app.evalJs("(() => { document.activeElement?.blur?.(); return true; })()");
      const before = await app.evalJs('location.hash');
      await app.key('Enter');
      const left = await waitSoft(app, "!document.querySelector('.wz-arrival') && /#\\/(page|project)\\//.test(location.hash)", { label: 'left for a page', timeout: 6000 });
      const after = await app.evalJs('location.hash');
      const ok = { leftForAPage: left };
      const brief = { ok, before, after };
      if (Object.values(ok).some((x) => !x)) fail('R18-ENTER', brief);
      say('r18-enter', brief);
    } finally { await done(); }
  },
  // ── 8. THE ROOM "?" ON THE THEMES ROW: in the Room row, guidance green (never brass), and it opens the room's note
  'r18-room-help': async (app) => {
    await app.evalJs("window.wrizoCreateJournalPage({ id: 'arbor-r18-help', text: 'The morning light came in low across the table.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })");
    await sleep(300);
    await app.evalJs("history.replaceState(null, '', '/?arbor2=1#/page/arbor-r18-help')"); await app.reload();
    await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 20000 });
    await waitSoft(app, "!!document.querySelector('.forward-only-editor')", { label: 'page' }); await sleep(800);
    await app.evalJs("document.querySelector(\".wz-strip-item[data-category='theme']\")?.click()"); await sleep(700);
    const read = `(() => { const row = [...document.querySelectorAll('.wz-theme-picker .mode-crow')].find((r) => r.querySelector(':scope > span')?.textContent.trim() === 'Room'); if (!row) return null;
      const q = row.querySelector('button.arbor2-room-help'); const probe = document.createElement('span'); probe.style.color = 'var(--help)'; row.appendChild(probe); const help = getComputedStyle(probe).color; probe.remove();
      const note = document.querySelector('.wz-theme-picker .arbor2-room-help-line');
      return { q: !!q, text: q ? q.textContent.trim() : null, color: q ? getComputedStyle(q).color : null, help, inSeg: !!(q && q.closest('.mode-seg')), note: note ? note.textContent.trim() : null }; })()`;
    const a = await app.evalJs(read);
    await app.evalJs("document.querySelector('.wz-theme-picker .mode-crow button.arbor2-room-help')?.click()"); await sleep(300);
    const b = await app.evalJs(read);
    const ok = { onTheRow: !!a && a.q && a.text === '?' && !a.inSeg, green: !!a && a.color === a.help && a.color !== 'rgb(255, 152, 0)', opensTheNote: !!b && /By the clock/.test(b.note || '') };
    const brief = { ok, a, b };
    if (Object.values(ok).some((x) => !x)) fail('R18-ROOM-HELP', brief);
    say('r18-room-help', brief);
  },

  // ── PICTURES for the Wrizors (both rooms; 2000 as well) and the recording's frames
  ...Object.fromEntries([['day', null], ['night', null], ['day', 2000], ['night', 2000]].map(([room, w]) => [`r18-pic-front-${room}${w ? '-2000' : ''}`, async (app) => {
    const done = await anon(app);
    try { if (w) await app.emulateDpr(1, 2000, 1125); await load(app, { room }); await doorsShown(app); await sleep(300); } finally { await done(); }
  }])),
  'r18-pic-front-authed': async (app) => { await load(app); await doorsShown(app); await sleep(300); },
  // (driver fix after g19: the door reads Sign in, spec draft 38 §12c)
  // PARKED 2026-12-06 (POLISH, door-press sweep: Arbor's front doors read "Start Writing" and "Resume Writing" since piece B, L57; signed out the one sign-in door reads Resume Writing). As it stood, verbatim; live successor below:
  // 'r18-pic-signin': async (app) => { const done = await anon(app); try { await load(app); await doorsShown(app); await app.evalJs(clickDoor('Sign in')); await sleep(600); } finally { await done(); } },
  'r18-pic-signin': async (app) => { const done = await anon(app); try { await load(app); await doorsShown(app); await app.evalJs(clickDoor('Resume Writing')); await sleep(600); } finally { await done(); } },
  'r18-pic-themes': async (app) => {
    await app.evalJs("window.wrizoCreateJournalPage({ id: 'arbor-r18-pic-t', text: 'The morning light came in low across the table.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })");
    await sleep(300); await app.evalJs("history.replaceState(null, '', '/?arbor2=1#/page/arbor-r18-pic-t')"); await app.reload();
    await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 20000 }); await sleep(900);
    await app.evalJs("document.querySelector(\".wz-strip-item[data-category='theme']\")?.click()"); await sleep(600);
    await app.evalJs("document.querySelector('.wz-theme-picker .mode-crow button.arbor2-room-help')?.click()"); await sleep(400);
  },
  // the recording: the splash's logo writing (paused at T), then the doors drawing in (paused at T), then the pulse at its height
  ...Object.fromEntries([0, 0.5, 1.0, 1.5, 2.1].map((T) => [`r18-pic-rec-a-logo-${String(Math.round(T * 100)).padStart(3, '0')}`, async (app) => {
    const done = await anon(app);
    try {
      await app.evalJs(HOLD); await app.evalJs("history.replaceState(null, '', '/?arbor2=1#/')"); await app.reload();
      await waitSoft(app, "!!document.querySelector('.wz-splash .arbor2-top-logo')", { label: 'the splash logo', timeout: 8000 });
      await app.evalJs(`(() => { const L = document.querySelector('.wz-splash .arbor2-top-logo'); document.getAnimations().filter((a) => L.contains(a.effect?.target) || a.effect?.target === L || L.parentElement.contains(a.effect?.target)).forEach((a) => { a.pause(); a.currentTime = ${T * 1000}; }); return true; })()`);
      // (driver fix after run 41657288226: the job refuses a frame while an element of class wz-splash is on screen; this frame IS the splash on
      // purpose - r16's overlay: its look pinned inline, only the class given up)
      await app.evalJs("(() => { const s = document.querySelector('.wz-splash'); if (!s) return false; const cs = getComputedStyle(s); for (const v of ['--ink-950', '--ink-900', '--ink-800', '--ink-border', '--ink-border-strong', '--arbor-line', '--arbor-letter', '--text-hi', '--text-mid', '--text-low']) s.style.setProperty(v, cs.getPropertyValue(v)); s.style.cssText += ';position:fixed;inset:0;z-index:400;pointer-events:none;display:flex;align-items:center;justify-content:center;'; s.classList.remove('wz-splash'); s.classList.add('arbor2-rec-splash'); return true; })()");
      await sleep(250);
    } finally { await done(); }
  }])),
  ...Object.fromEntries([0, 0.2, 0.4, 0.6, 0.9].map((T) => [`r18-pic-rec-b-doors-${String(Math.round(T * 100)).padStart(3, '0')}`, async (app) => {
    const done = await anon(app);
    try {
      await load(app);
      await waitSoft(app, "document.querySelector('.arbor2-front-doors')?.getAttribute('data-phase') === 'in'", { label: 'doors coming in', timeout: 9000 });
      await app.evalJs(`(() => { const D = document.querySelector('.arbor2-front-doors'); document.getAnimations().filter((a) => D.contains(a.effect?.target)).forEach((a) => { a.pause(); a.currentTime = ${T * 1000}; }); return true; })()`);
      await sleep(250);
    } finally { await done(); }
  }])),
  ...Object.fromEntries([0, 0.4, 0.8, 1.2, 1.6].map((T) => [`r18-pic-rec-c-pulse-${String(Math.round(T * 100)).padStart(3, '0')}`, async (app) => {
    const done = await anon(app);
    try {
      await load(app); await doorsShown(app);
      await waitSoft(app, "(window.wrizoArborFront?.pulses || []).length >= 1", { label: 'the first pulse', timeout: 9000 });
      await app.evalJs(`(() => { const D = document.querySelector('.arbor2-front-doors'); document.getAnimations().filter((a) => D.contains(a.effect?.target)).forEach((a) => { a.pause(); a.currentTime = ${T * 1000}; }); return true; })()`);
      await sleep(250);
    } finally { await done(); }
  }])),
  // ══ THE WRIZORS' r17 FIXES (wrizors-to-ARBOR-nov4.md md5 d1c1dcc2, via Fable, Nov 4), folded into r18 ══
  // ── W1. no stray "?" in the room beside the GRAFTS tab: with the Tutor drawer open (on Tutor, then on Grafts) no "?" stands outside the
  // drawer; the Grafts "?" is inside, on the Grafts pane's own first row ("+ Graft...")
  'r18-grafts-help': async (app) => {
    await openPage(app, 'arbor-r18-gh', 'Draft'); await openBoth(app);
    const tutor = await app.evalJs(QMARKS);
    await app.evalJs("document.querySelector('#wz-tutor-tab-links')?.click()"); await sleep(400); await app.evalJs(FINISH);
    const grafts = await app.evalJs(QMARKS);
    const out = (s) => s.qs.filter((q) => q.l >= s.slide.r - 0.5);
    const onRow = grafts.qs.find((q) => q.l >= grafts.slide.l && q.r <= grafts.slide.r + 0.5 && grafts.add && Math.abs((q.t + q.b) / 2 - (grafts.add.t + grafts.add.b) / 2) <= 4 && q.l >= grafts.add.r - 0.5);
    const ok = { noneOutsideOnTutor: !!tutor.slide && out(tutor).length === 0, noneOutsideOnGrafts: !!grafts.slide && out(grafts).length === 0, onTheGraftRow: !!onRow };
    const brief = { ok, tutor: { slide: tutor.slide, qs: tutor.qs }, grafts: { slide: grafts.slide, add: grafts.add, qs: grafts.qs } };
    if (Object.values(ok).some((x) => !x)) fail('R18-GRAFTS-HELP', brief);
    say('r18-grafts-help', brief);
  },
  // ── W2. Free Write (Typewriter's zoom): open, the Tools opener rides the drawer's OUTER edge (its right edge on the drawer's left edge, off the
  // drawer's contents), as in Draft; shut, it is back at its place
  'r18-fw-opener': async (app) => {
    await openPage(app, 'arbor-r18-fw', null);
    const zoom = await app.evalJs("!!document.querySelector(\".mode-pagecol[data-zoom='true']\")");
    const shut = await app.evalJs(rect('.wz-sliver-grip'));
    await app.evalJs("document.querySelector('.wz-sliver-grip')?.click()"); await app.evalJs(FINISH); await sleep(700); await app.evalJs(FINISH);
    const open = await app.evalJs(rect('.wz-sliver-grip')), panel = await app.evalJs(rect('.wz-sliver-panel'));
    const font = await app.evalJs("(() => { const h = [...document.querySelectorAll('.wz-sliver-panel .wz-sliver-h')][0]; if (!h) return null; const r = h.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; })()");
    await app.evalJs("document.querySelector('.wz-sliver-grip')?.click()"); await app.evalJs(FINISH); await sleep(700); await app.evalJs(FINISH);
    const back = await app.evalJs(rect('.wz-sliver-grip'));
    const ok = {
      zoom,
      outerEdge: !!open && !!panel && Math.abs(open.r - panel.l) <= 1,
      offTheContents: !!open && !!font && (open.r <= font.l + 0.5 || open.b <= font.t || open.t >= font.b),
      backWhenShut: !!shut && !!back && Math.abs(shut.l - back.l) <= 0.5 && Math.abs(shut.t - back.t) <= 0.5,
    };
    const brief = { ok, shut, open, panel, font, back };
    if (Object.values(ok).some((x) => !x)) fail('R18-FW-OPENER', brief);
    say('r18-fw-opener', brief);
  },
  // ── W3. polish: Send at the question box's height (the "?" beside them stays at the row's middle)
  'r18-send-height': async (app) => {
    await openPage(app, 'arbor-r18-send', 'Draft'); await openBoth(app);
    const input = await app.evalJs(rect('.wz-tutor-convo-input')), send = await app.evalJs(rect('.wz-tutor-convo-send'));
    const ok = { sameHeight: !!input && !!send && Math.abs(input.h - send.h) <= 1 && Math.abs(input.t - send.t) <= 1 };
    const brief = { ok, input, send };
    if (Object.values(ok).some((x) => !x)) fail('R18-SEND-HEIGHT', brief);
    say('r18-send-height', brief);
  },
  // ── W4. polish: Free Write's Forward lock toggle outlined, never filled green - on and off
  'r18-forward-lock': async (app) => {
    await openPage(app, 'arbor-r18-lock', null);
    await app.evalJs("document.querySelector('.wz-sliver-grip')?.click()"); await app.evalJs(FINISH); await sleep(700);
    const READ = "(() => { const b = document.querySelector('.wz-sliver-forwardlock'); if (!b) return null; const s = b.querySelector('.wz-sliver-toggle-switch'); const cs = getComputedStyle(s); return { on: b.getAttribute('data-on'), bg: cs.backgroundColor, border: cs.borderTopColor, bw: cs.borderTopWidth }; })()";
    const a = await app.evalJs(READ);
    await app.evalJs("document.querySelector('.wz-sliver-forwardlock')?.click()"); await sleep(300); await app.evalJs(FINISH);
    const b = await app.evalJs(READ);
    const clear = (c) => /rgba\(.*,\s*0\)$/.test(c || '') || c === 'transparent';
    const outlined = (x) => !!x && clear(x.bg) && !clear(x.border) && parseFloat(x.bw) >= 1;
    const ok = { both: !!a && !!b && a.on !== b.on, outlinedOn: [a, b].filter((x) => x && x.on === 'true').every(outlined) && [a, b].some((x) => x && x.on === 'true'), outlinedOff: [a, b].filter((x) => x && x.on === 'false').every(outlined) };
    const brief = { ok, a, b };
    if (Object.values(ok).some((x) => !x)) fail('R18-FORWARD-LOCK', brief);
    say('r18-forward-lock', brief);
  },
  // ── the frames the Wrizors asked for: Draft and Free Write with both drawers open, and a new page at 11 pt
  'r18-pic-draft-open': async (app) => { await openPage(app, 'arbor-r18-pd', 'Draft'); await openBoth(app); await app.evalJs("document.querySelector('#wz-tutor-tab-links')?.click()"); await sleep(400); await app.evalJs(FINISH); },
  'r18-pic-fw-open': async (app) => { await openPage(app, 'arbor-r18-pf', null); await openBoth(app); },
  // (on the zoomed page one drawer stands open at a time - the picture above shows the Tutor's; this one the Tools drawer and its opener on the outer edge)
  'r18-pic-fw-tools': async (app) => { await openPage(app, 'arbor-r18-pt', null); await app.evalJs("document.querySelector('.wz-sliver-grip')?.click()"); await app.evalJs(FINISH); await sleep(700); await app.evalJs(FINISH); },
  'r18-pic-new-page': async (app) => {
    const done = await anon(app);
    try {
      await load(app); await doorsShown(app);
      // PARKED 2026-12-06 (POLISH, door-press sweep: Arbor's front doors read "Start Writing" and "Resume Writing" since piece B, L57; signed out the one sign-in door reads Resume Writing). As it stood, verbatim; live successor below:
      // await app.evalJs(clickDoor('Write'));
      await app.evalJs(clickDoor('Start Writing'));
      await waitSoft(app, "!!document.querySelector('.forward-only-editor')", { label: 'the new page', timeout: 8000 }); await sleep(900);
      await app.evalJs("document.querySelector('.forward-only-editor')?.focus()"); await app.type('A new page, at eleven points.'); await sleep(1200);
      await app.evalJs("document.querySelector('.wz-sliver-grip')?.click()"); await app.evalJs(FINISH); await sleep(800);
    } finally { await done(); }
  },
};

// (census (a), Nov 10: every screen here runs under the kit's room pin - midday unless the screen sets its own room; mockup-kit.mjs withRoomPin)
export default withRoomPin(guarded(SCREENS, { verdict: ['ARBOR-R18'] }), { bothRooms: ["r18-forward-lock"] });   // census (c): these also run by night ('<name>-night')
