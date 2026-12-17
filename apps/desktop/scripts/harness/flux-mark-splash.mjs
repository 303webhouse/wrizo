// FLUX'S MARK AND SPLASH (S5, v5; the Wrizors' build sheet flux-mark-splash-build-sheet.md, Nov 22, 9:35 pm; Fable's Flux-live order, Nov 22, 10:52 pm). RED FIRST: the app draws the old schematic today.
// Written from the sheet and the approved v5 page ("Flux splash"). The spec's §7 outranks the sheet and was not readable from this lane when this was written, so two values on which the sheet and the v5 source differ are
// deliberately NOT held here until §7 is read: the mark's tracking (sheet .32 em; the source's gap works out near .38 em) and the length of signal loss (sheet about 0.3 s; the source runs 420 ms).
//
// What the build gives this file to read (a contract, no styling hangs on it):
//   .wz-flux5                       the v5 drawing, on the splash and on the front door's held frame
//   [data-flux-mark] [data-flux-letter] [data-flux-cursor]   the mark, as type, and its brass block; data-glitch on the mark while a glitch runs (tear, decode, signal)
//   [data-flux-tagline] [data-flux-status] [data-flux-wire] [data-flux-dot] [data-flux-node]   the tagline, the status line, the wires, their dots, the boxes
//   [data-flux-door=login|compose|resume]   a door (the whole node); data-wait until it is live; .cmd is its command, .ring its focus ring
//   window.wrizoFluxSplash.seek(ms), .DONE   holds the run at a moment (the v5 page's own __seek), DONE = 4300 (3750 before the power cut, Dec 2), .END = 4650 (the ghost is gone)
//   [data-f5-body]                  everything but the doors (opacity 1, then .4 at the brownout, then .07 fading to 0); [data-f5-tear] [data-f5-band]   the six sliding copies of the whole drawing while it tears (3.4 to 3.85 s)
//   svg[data-out]                   the power is out (4.25 s): the room is #010507
//   [data-flux-appmark]             the in-app mark, top-left; window.__f3MarkIdleShift adds seconds to its idle clock (as __f3IdleShift does for the idle glitch). Never set by product code.
//
// Run: node scripts/harness/flux-mark-splash.mjs (from apps/desktop; a box turn or Actions)
import { inflateSync } from 'node:zlib';
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const BRASS = 'rgb(255, 152, 0)';
// PARKED, NOT DELETED (FIX, Dec 2; Nick, Dec 1: after the doors type the drawing tears, browns out and goes dark; the doors go live at about 4.3 s). The old line, verbatim, then the successor.
//>  const DONE = 3750;
// PARKED, NOT DELETED (FIX, Dec 5; the Flux v6 ending (Fable, Dec 5, 3:07 pm: the failing monitor and the old-TV switch-off replace the tear, the brownout and the power-out); the doors are live as soon as they have typed, the ending rests at 7.4 s). The old lines, verbatim, then the successors.
//>const DONE = 4300;
//>const END = 4650;
const DONE = 3735;
const END = 7400;
const LINES = ['BOOTING THE TERMINAL…', 'CALIBRATING SIGNAL…', 'DECRYPTING THE ARCHIVE…', 'PATCHING THE UPLINK…'];
const wasAnon = process.env.WS_ANON;

const ROOT = "[...document.querySelectorAll('.wz-flux5')].filter((n) => n.getBoundingClientRect().width > 0).pop()";
const READ = `(() => { const root = ${ROOT}; if (!root) return null;
  const all = (s) => [...root.querySelectorAll(s)], one = (s) => root.querySelector(s), text = (n) => (n ? n.textContent : '').trim();
  const px = (n) => parseFloat(getComputedStyle(n).fontSize) * Math.abs(n.getScreenCTM().a);
  const door = (id) => { const d = one('[data-flux-door=' + id + ']'); return d ? { cmd: text(d.querySelector('.cmd')), wait: d.hasAttribute('data-wait'), focused: document.activeElement === d, px: px(d.querySelector('.cmd')) } : null; };
  const cur = one('[data-flux-cursor]'), ring = one('[data-flux-door=compose] .ring');
  return { letters: all('[data-flux-letter]').map((n) => ({ ch: n.textContent, tag: n.tagName.toLowerCase(), family: getComputedStyle(n).fontFamily, weight: getComputedStyle(n).fontWeight })),
    cursor: cur ? { fill: getComputedStyle(cur).fill, shown: getComputedStyle(cur).visibility !== 'hidden' } : null, glitch: (one('[data-flux-mark]') || { getAttribute() { return null; } }).getAttribute('data-glitch'),
    tagline: text(one('[data-flux-tagline]')), status: text(one('[data-flux-status]')), wires: all('[data-flux-wire]').length, dots: all('[data-flux-dot]').length,
    arrowheads: all('path').filter((p) => /M386,532|M686,532|M996,532|M822,491/.test(p.getAttribute('d') || '')).length,
    brassBoxes: all('[data-flux-node] rect').filter((r) => getComputedStyle(r).stroke === '${BRASS}').length, nodeMotion: all('[data-flux-node]').reduce((k, n) => k + n.getAnimations().length, 0),
    login: door('login'), compose: door('compose'), resume: door('resume'), ringPx: ring ? parseFloat(getComputedStyle(ring).strokeWidth) * Math.abs(ring.getScreenCTM().a) : null,
    smallest: all('text').filter((n) => n.textContent.trim() && !n.closest('[data-flux-door]') && !n.closest('[data-flux-mark]')).reduce((m, n) => Math.min(m, px(n)), 999) }; })()`;

// SNAP: what the splash's size, its ending and its room look like at one held moment (read from the drawing and the veil, never from the run's own numbers)
const SNAP = `(() => { const root = ${ROOT}; if (!root) return null;
  const r = root.getBoundingClientRect(), body = root.querySelector('[data-f5-body]'), live = root.querySelector('[data-f5-live]'), tear = root.querySelector('[data-f5-tear]');
  const veil = document.querySelector('.wz-splash-veil'), front = document.querySelector('.flux5-front');
  const dx = (g) => parseFloat(((g.getAttribute('transform') || '').match(/-?[0-9.]+/) || ['0'])[0]);
  const inDoor = (n) => !!n.closest('[data-flux-door]');
  const lit = (n) => getComputedStyle(n).visibility !== 'hidden' && n.getClientRects().length > 0;
  const door = (id) => { const d = root.querySelector('[data-flux-door=' + id + ']'); if (!d) return null; const b = d.querySelector('.cmd').getBoundingClientRect(); return { l: Math.round(b.left * 10) / 10, t: Math.round(b.top * 10) / 10, fill: getComputedStyle(d.querySelector('.cmd')).fill, shown: lit(d.querySelector('.cmd')) }; };
  return { win: { w: innerWidth, h: innerHeight }, rect: { l: r.left, t: r.top, w: r.width, h: r.height },
    ground: veil ? getComputedStyle(veil).backgroundColor : front ? getComputedStyle(front).backgroundColor : null, out: root.hasAttribute('data-out'),
    bodyOp: body ? parseFloat(body.getAttribute('opacity')) : null, bodyShown: body ? lit(body) : null, liveShown: live ? lit(live) : null, tearShown: tear ? lit(tear) : null,
    bands: tear ? [...tear.querySelectorAll('[data-f5-band]')].map(dx) : [], bandClips: tear ? [...tear.querySelectorAll('[data-f5-band]')].filter((g) => g.parentNode.getAttribute('clip-path')).length : 0,
    ghosts: tear ? [...tear.querySelectorAll(':scope > use')].map((u) => parseFloat(u.getAttribute('opacity'))) : [],
    wires: [...root.querySelectorAll('[data-flux-wire]')].map((p) => getComputedStyle(p).stroke), dots: [...root.querySelectorAll('[data-flux-dot]')].map((c) => getComputedStyle(c).fill),
    words: [...root.querySelectorAll('text')].filter((n) => n.textContent.trim() && !inDoor(n) && lit(n)).length,
    login: door('login'), compose: door('compose'), resume: door('resume') }; })()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 5000) => { try { await app.waitFor(expr, { timeout, label: expr.slice(0, 60) }); return true; } catch { return false; } };
  const open = async ({ w = 1366, h = 768, anon = true, reduced = false, quiet = false, flicker = true, theme = 'flux', tone = 'dark', query = 'flux3=1&reorg=1', hold = null, route = '' } = {}) => {
    process.env.WS_ANON = anon ? '1' : '0';
    process.env.WS_FLOURISH = quiet ? '1' : '0';   // the harness pins the flourish facts off unless asked (runtime-verify.mjs): Distraction Free needs them read
    await app.emulateDpr(1, w, h);
    await app.emulateMedia([{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }]);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4');
      localStorage.setItem('wrizo-theme', ${JSON.stringify(theme)}); localStorage.setItem('wrizo-theme-prefs', ${JSON.stringify(JSON.stringify({ page: tone }))}); ${hold ? `localStorage.setItem('wrizo-splash-hold', '${hold}');` : ''}
      ${quiet ? "localStorage.setItem('wrizo-reorg-prefs', JSON.stringify({ distractionFree: { on: true, at: new Date().toISOString() } }));" : ''}
      ${flicker ? '' : "localStorage.setItem('wrizo-writing-settings', JSON.stringify({ flicker: false }));"}
      history.replaceState(null, '', ${JSON.stringify(`/?${query}#/${route}`)}); null`);
    await app.reload();
    await soft("!!document.querySelector('.wz-splash') || !!document.querySelector('.wz-arrival')", 15000);
  };
  const seek = (ms) => ev(`(() => { const s = window.wrizoFluxSplash; if (!s || !s.seek) return false; s.seek(${ms}); return true; })()`);
  const at = async (ms) => { const held = await seek(ms); await sleep(60); return held ? ev(READ) : null; };
  const live = () => soft(`(() => { const r = ${ROOT}; const d = r && r.querySelector('[data-flux-door=compose]'); return !!d && !d.hasAttribute('data-wait'); })()`, 7000);
  const pressDoor = async (id) => {
    const p = await ev(`(() => { const r = ${ROOT}; const d = r && r.querySelector('[data-flux-door=${id}]'); if (!d) return null; const b = d.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; })()`);
    if (!p) return false;
    await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y);
    return true;
  };

  // THE RUN, held at its moments (signed out, 1366)
  await open();
  await soft('!!document.querySelector(".wz-flux5")');

  // THE SIZE, THE LOGO AND THE ENDING (FIX, Dec 2; Nick, Dec 1, 6:59 pm and 7:48 pm; fable-orders/splash-dec1.md). RED FIRST.
  const snap = async (ms) => { const held = await seek(ms); await sleep(60); return held ? ev(SNAP) : null; };
  const ROUND = (n) => Math.round(n * 10) / 10;
  const sp = await snap(1000);
  // PARKED, NOT DELETED (FIX, Dec 5; the Flux v6 ending (Fable, Dec 5, 3:07 pm: the failing monitor and the old-TV switch-off replace the tear, the brownout and the power-out)). The old line, verbatim, then the successor.
  //>  ok('SP0 the run ends at 4.3 s, the ghost at 4.65 s', await ev('(window.wrizoFluxSplash || {}).DONE') === DONE && await ev('(window.wrizoFluxSplash || {}).END') === END, await ev('JSON.stringify(window.wrizoFluxSplash || null)'));
  ok('SP0 [successor] the doors are live at 3.735 s and the ending rests at 7.4 s', await ev('(window.wrizoFluxSplash || {}).DONE') === DONE && await ev('(window.wrizoFluxSplash || {}).END') === END, await ev('JSON.stringify(window.wrizoFluxSplash || null)'));
  ok('SP1 [1366x768] the drawing is a portion of the screen: 75% of the window height, centred, the room round it', sp && Math.abs(sp.rect.h - 0.75 * sp.win.h) <= 1 && sp.rect.w <= sp.win.w && Math.abs(sp.rect.l + sp.rect.w / 2 - sp.win.w / 2) <= 1 && Math.abs(sp.rect.t + sp.rect.h / 2 - sp.win.h / 2) <= 1, sp && { rect: sp.rect, win: sp.win });
  const CAP = `(() => { const root = ${ROOT}; const cur = root.querySelector('[data-flux-cursor]'); if (!cur) return null;
    return { capPx: cur.getBoundingClientRect().height / 1.12, tagY: parseFloat(root.querySelector('[data-flux-tagline]').getAttribute('y')) }; })()`;   // the brass cursor is 1.12 x the letters' cap height, whatever the face measures
  await open({ w: 1536, h: 864 });
  await soft('!!document.querySelector(".wz-flux5")');
  await seek(1000); await sleep(60);
  const big = await ev(SNAP), cap = await ev(CAP);
  ok('SP2 [1536x864] the drawing is 810 x 648', big && Math.abs(big.rect.w - 810) <= 1 && Math.abs(big.rect.h - 648) <= 1, big && big.rect);
  ok('SP3 [1536x864] the WRIZ letters are about 37 px tall (half of 72) and the tagline sits at 262', cap && cap.capPx >= 35 && cap.capPx <= 39 && cap.tagY === 262, cap);
  // PARKED, NOT DELETED (FIX, Dec 5; the Flux v6 ending (Fable, Dec 5, 3:07 pm: the failing monitor and the old-TV switch-off replace the tear, the brownout and the power-out); SP4 to SP7 read the tear, the brownout and the power-out; SP8's flash law lives on as V6-FLASH, measured from the screen). The old lines, verbatim.
  //>  await open();
  //>  await soft('!!document.querySelector(".wz-flux5")');
  //>  const fx = [];
  //>  for (const ms of [3380, 3500, 3620, 3740, 3830, 3870]) fx.push([ms, await snap(ms)]);
  //>  const tearing = fx.filter(([ms]) => ms >= 3500 && ms <= 3830).map(([, s]) => s), whole = fx[0][1], after = fx[5][1];
  //>  ok('SP4 the whole drawing tears (3.4 to 3.85 s): six clipped copies slide sideways, up to 26 units, and the drawing is whole again after', tearing.every((s) => s && s.tearShown && !s.liveShown && s.bandClips === 6 && s.bands.length === 6 && s.bands.every((d) => Math.abs(d) <= 26)) && tearing.some((s) => s.bands.some((d) => Math.abs(d) >= 8)) && whole && whole.liveShown && !whole.tearShown && after && after.liveShown && !after.tearShown, { tearing: tearing.map((s) => s && s.bands), whole: whole && [whole.liveShown, whole.tearShown], after: after && [after.liveShown, after.tearShown] });
  //>  ok('SP5 the tear moves pixels and never flashes: the drawing stays at full level and the room at its ground, with a faint red and cyan split', tearing.every((s) => s && s.bodyOp === 1 && s.ground === 'rgb(2, 12, 16)' && s.ghosts.length === 2 && s.ghosts.every((o) => o > 0 && o <= 0.4)), tearing.map((s) => s && { op: s.bodyOp, ground: s.ground, ghosts: s.ghosts }));
  //>  const BR = 'rgb(255, 152, 0)', OFF = 'rgb(42, 106, 118)';
  //>  const pre = await snap(3890), brown = await snap(3910);
  //>  ok('SP6 brownout (3.9 s): the brass on every wire and dot dies to #2A6A76 and the drawing drops to 40% in one step', pre && brown && pre.bodyOp === 1 && pre.wires.some((c) => c === BR) && brown.bodyOp === 0.4 && brown.wires.length === 10 && brown.wires.every((c) => c === OFF) && brown.dots.length === 12 && brown.dots.every((c) => c === OFF), pre && brown && { pre: pre.bodyOp, brown: brown.bodyOp, wires: brown.wires, dots: brown.dots });
  //>  const dark = await snap(4240), out = await snap(4260), mid2 = await snap(4290);
  //>  ok('SP7 power out (4.25 s): the room goes darker (#020C10 to #010507) and a ghost of about 7% fades out over 0.4 s', dark && out && mid2 && dark.ground === 'rgb(2, 12, 16)' && !dark.out && out.ground === 'rgb(1, 5, 7)' && out.out && out.bodyOp <= 0.07 && out.bodyOp > 0.06 && mid2.bodyOp > 0 && mid2.bodyOp < out.bodyOp, dark && out && mid2 && { dark: [dark.ground, dark.out], out: [out.ground, out.bodyOp], mid: mid2.bodyOp });
  //>  // the flash law: one tear, then two single steps down (under 3 changes a second); pixels move and brightness only ever falls
  //>  const run = await ev("(() => { const s = window.wrizoFluxSplash, rows = []; for (let t = 3300; t <= 4290; t += 10) { s.seek(t); const root = [...document.querySelectorAll('.wz-flux5')].filter((n) => n.getBoundingClientRect().width > 0).pop(), body = root.querySelector('[data-f5-body]'), veil = document.querySelector('.wz-splash-veil'); rows.push([t, parseFloat(body.getAttribute('opacity')), veil ? getComputedStyle(veil).backgroundColor : '']); } return rows; })()");
  //>  const lum = (c) => { const m = (c || '').match(/\d+/g); return m ? (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255 : 0; };
  //>  const steps = []; let rises = 0;
  //>  for (let i = 1; i < run.length; i += 1) { const [t1, o1, g1] = run[i], [, o0, g0] = run[i - 1]; if (Math.abs(o1 - o0) >= 0.3 || Math.abs(lum(g1) - lum(g0)) >= 0.02) steps.push(t1); if (o1 > o0 + 1e-9 || lum(g1) > lum(g0) + 1e-9) rises += 1; }
  //>  const worst = steps.reduce((m, t1) => Math.max(m, steps.filter((u) => u >= t1 && u < t1 + 1000).length), 0);
  //>  ok('SP8 the flash law: two single steps down (3.9 s and 4.25 s), none up, never three changes in a second', run.length > 90 && steps.length === 2 && rises === 0 && worst < 3, { steps, rises, worst, samples: run.length });
  //>  const rest = await snap(3870);   // after the tear (3.4 to 3.85 s), before the brownout
  await open();
  await soft('!!document.querySelector(".wz-flux5")');
  const first = await at(0), mid = await at(1000), wired = await at(3000), before = await at(3300), late = await at(DONE - 100), end = await at(DONE + 1);
  ok('MS1 the mark is type: W R I Z in Rajdhani 700', end && end.letters.map((l) => l.ch).join('') === 'WRIZ' && end.letters.every((l) => l.tag === 'text' && /Rajdhani/.test(l.family) && l.weight === '700'), end && end.letters);
  ok('MS2 the O is a brass block cursor, there from the first frame, with no letters yet', first && first.cursor && first.cursor.fill === BRASS && first.cursor.shown && first.letters.every((l) => !l.ch), first && { cursor: first.cursor, letters: first.letters });
  ok('MS3 the status line reads WIRING IN and one of the four loading lines, and clears when the doors open', mid && /^WIRING IN/.test(mid.status) && LINES.some((l) => mid.status.toUpperCase().includes(l)) && end.status === '', { mid: mid && mid.status, end: end && end.status });
  ok('MS4 the tagline types in and ends as // FOR HUMANS WHO WRITE', mid && end && mid.tagline.length < end.tagline.length && end.tagline === '// FOR HUMANS WHO WRITE', { mid: mid && mid.tagline, end: end && end.tagline });
  ok('MS5 signal loss hits the mark as the last wire lands (2.9 s), and the cursor does not glitch', wired && wired.glitch === 'signal' && wired.cursor.fill === BRASS && wired.cursor.shown, wired && { glitch: wired.glitch, cursor: wired.cursor });
  ok('MS6 the chart: ten wires, twelve dots, no arrowheads', end && end.wires === 10 && end.dots === 12 && end.arrowheads === 0, end && { wires: end.wires, dots: end.dots, arrowheads: end.arrowheads });
  ok('MS7 brass is on the wires and dots only, never on a box, and FINAL DRAFT does not pop', end && end.brassBoxes === 0 && end.nodeMotion === 0, end && { brassBoxes: end.brassBoxes, nodeMotion: end.nodeMotion });
  // PARKED, NOT DELETED (FIX, Dec 2; the doors now go live at about 4.3 s). The old line, verbatim, then the successor.
  //>  ok('MS8 the doors are not live before 3.75 s', before && before.compose && before.compose.wait, before && before.compose);
  // PARKED, NOT DELETED (FIX, Dec 5; the Flux v6 ending (Fable, Dec 5, 3:07 pm: the failing monitor and the old-TV switch-off replace the tear, the brownout and the power-out); the doors are live as soon as they have typed). The old line, verbatim, then the successor.
  //>  ok('MS8 [successor] the doors are not live before 4.3 s', late && late.compose && late.compose.wait, late && late.compose);
  //>  ok('MS8 [successor 2] the doors are not live while they are still typing (3.64 s)', late && late.compose && late.compose.wait && late.compose.cmd !== '[ COMPOSE ]', late && late.compose);   // SUPERSEDED (Dec 6, FIX D1: the word is [ START WRITING ]), kept verbatim
  //>  ok('MS8 [successor 3] the doors are not live while they are still typing (3.64 s)', late && late.compose && late.compose.wait && late.compose.cmd !== '[ START WRITING ]', late && late.compose);   // SUPERSEDED (Dec 9, Flux splash v6.4: the doors read [ LAUNCH ] and [ RELOAD ]), kept verbatim
  // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
  //> ok('MS8 [successor 4] the doors are not live while they are still typing (3.64 s)', late && late.compose && late.compose.wait && late.compose.cmd !== '[ LAUNCH ]', late && late.compose);
  // PARKED Dec 16 (the doors' new words; read from the first run). Was, verbatim:
  //> ok('MS8 [successor 5] the doors are not live while they are still typing (3.64 s)', late && late.compose && late.compose.wait && late.compose.cmd !== '[ NEW ]', late && late.compose);
  ok('MS8 [successor 6] the doors are not live a tenth of a second before they open (3.64 s; the short word has typed by then)', late && late.compose && late.compose.wait && '[ ENTER ]'.startsWith(late.compose.cmd), late && late.compose);
  //>  ok('MS9 signed out: [ LOG IN ] and [ COMPOSE ], live, with focus on COMPOSE', end && end.login && end.login.cmd === '[ LOG IN ]' && !end.login.wait && end.compose && end.compose.cmd === '[ COMPOSE ]' && !end.compose.wait && end.compose.focused && !end.resume, end && { login: end.login, compose: end.compose, resume: end.resume });   // SUPERSEDED (Dec 6, FIX D1: the doors are START WRITING and RESUME WRITING), kept verbatim
  //>  ok('MS9 [successor D1] signed out: [ RESUME WRITING ] and [ START WRITING ], live, with focus on START WRITING', end && end.login && end.login.cmd === '[ RESUME WRITING ]' && !end.login.wait && end.compose && end.compose.cmd === '[ START WRITING ]' && !end.compose.wait && end.compose.focused && !end.resume, end && { login: end.login, compose: end.compose, resume: end.resume });   // SUPERSEDED (Dec 9, Flux splash v6.4: the doors read [ LAUNCH ] and [ RELOAD ]), kept verbatim
  // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
  //> ok('MS9 [successor v6.4] signed out: [ RELOAD ] and [ LAUNCH ], live, with focus on LAUNCH', end && end.login && end.login.cmd === '[ RELOAD ]' && !end.login.wait && end.compose && end.compose.cmd === '[ LAUNCH ]' && !end.compose.wait && end.compose.focused && !end.resume, end && { login: end.login, compose: end.compose, resume: end.resume });
  ok('MS9 [successor Dec 16] signed out: [ REBOOT ] and [ ENTER ], live, with focus on ENTER', end && end.login && end.login.cmd === '[ REBOOT ]' && !end.login.wait && end.compose && end.compose.cmd === '[ ENTER ]' && !end.compose.wait && end.compose.focused && !end.resume, end && { login: end.login, compose: end.compose, resume: end.resume });
  // PARKED, NOT DELETED (FIX, Dec 5; the Flux v6 ending (Fable, Dec 5, 3:07 pm: the failing monitor and the old-TV switch-off replace the tear, the brownout and the power-out); "doors with no box": the ring is gone, V6-DOORS and V6-TAB below are its successors). The old line, verbatim.
  //>  ok('MS10 the focus ring is 2 px or more on screen', end && end.ringPx >= 2, end && end.ringPx);
  // PARKED, NOT DELETED (FIX, Dec 5; the Flux v6 ending (Fable, Dec 5, 3:07 pm: the failing monitor and the old-TV switch-off replace the tear, the brownout and the power-out); V6-REST below is the successor: the doors stand where they stood through the whole ending). The old lines, verbatim.
  //>  const later = await ev(SNAP);
  //>  ok('SP9 only the doors stay lit, where they already stood: signed out, [ LOG IN ] and [ COMPOSE ] in the same place before and after the power cut, and nothing else is shown', rest && later && rest.login && later.login && rest.compose && later.compose && ROUND(rest.login.l) === ROUND(later.login.l) && ROUND(rest.login.t) === ROUND(later.login.t) && ROUND(rest.compose.l) === ROUND(later.compose.l) && ROUND(rest.compose.t) === ROUND(later.compose.t) && later.login.fill === 'rgb(227, 241, 236)' && ['rgb(227, 241, 236)', 'rgb(0, 194, 255)'].includes(later.compose.fill) && later.login.shown && later.compose.shown && later.words === 0 && later.bodyShown === false, { rest: rest && [rest.login, rest.compose], later: later && [later.login, later.compose], words: later && later.words });

  // THE DOORS, for real
  await open();
  const inRun = await soft('!!document.querySelector(".wz-flux5")', 4000);
  if (inRun) { await sleep(300); await app.key('Enter'); }
  //>  ok('MS11 Enter during the run means COMPOSE', inRun && await soft("/^#\\/page\\//.test(location.hash) && !!document.querySelector('.forward-only-editor')", 6000), await ev('location.hash'));   // SUPERSEDED (FIX, Dec 16: the first-time intake is on for everyone), kept verbatim
  ok('MS11 [successor, Dec 16] Enter during the run means LAUNCH: a new writer gets the 100-word screen', inRun && await soft("location.hash === '#/intake' && /0 of 100 words/.test(document.body.innerText)", 6000), await ev('location.hash'));

  await open();
  const skipRun = await soft('!!document.querySelector(".wz-flux5")', 4000);
  if (skipRun) { await sleep(300); await app.mouseDown(683, 720); await sleep(40); await app.mouseUp(683, 720); }
  const skipped = skipRun && await live();
  ok('MS12 a click during the run skips to the finished frame and goes nowhere', skipped && /^#\/?$/.test(await ev('location.hash')), await ev('location.hash'));
  const skipRest = skipped ? await ev(SNAP) : null;
  ok('SP10 a skip lands on the same at-rest frame at once: the doors alone on #010507', skipRest && skipRest.words === 0 && skipRest.ground === 'rgb(1, 5, 7)' && skipRest.login && skipRest.login.shown && skipRest.compose && skipRest.compose.shown, skipRest && { words: skipRest.words, ground: skipRest.ground });

  await open();
  const canLogin = await live();
  // PARKED, NOT DELETED (FIX, Dec 5; the Flux v6 ending (Fable, Dec 5, 3:07 pm: the failing monitor and the old-TV switch-off replace the tear, the brownout and the power-out); the front door now plays the ending to 7.4 s). The old lines, verbatim, then the successor.
  //>  await sleep(800);   // the front door plays the ghost's last moments after the hand-over (4.3 to 4.65 s)
  //>  const natural = canLogin ? await ev(SNAP) : null;
  //>  ok('SP11 the natural end: a moment after the doors go live the ghost is gone and the doors stand alone on #010507', natural && natural.words === 0 && natural.bodyShown === false && natural.ground === 'rgb(1, 5, 7)' && natural.compose && natural.compose.shown, natural && { words: natural.words, body: natural.bodyShown, ground: natural.ground });
  await sleep(4300);   // the front door plays the ending after the hand-over (3.735 to 7.4 s)
  const natural = canLogin ? await ev(SNAP) : null;
  ok('SP11 [successor] the natural end: once the ending has played the picture is gone and the doors stand alone on #010507', natural && natural.words === 0 && natural.bodyShown === false && natural.ground === 'rgb(1, 5, 7)' && natural.compose && natural.compose.shown, natural && { words: natural.words, body: natural.bodyShown, ground: natural.ground });
  ok('MS13 LOG IN opens the sign-in pop-out', canLogin && await pressDoor('login') && await soft("!!document.querySelector('.wz-popout[data-popout=signin]')", 3000), await ev("!!document.querySelector('.wz-popout')"));
  const behind = await ev("(() => { const c = document.querySelector('.wz-popout-chart .wz-flux5'); if (!c) return null; const lit = (n) => getComputedStyle(n).visibility !== 'hidden' && n.getClientRects().length > 0; return { doors: [...c.querySelectorAll('[data-flux-door] .cmd')].map((n) => n.textContent.trim()), words: [...c.querySelectorAll('text')].filter((n) => n.textContent.trim() && !n.closest('[data-flux-door]') && lit(n)).length }; })()");
  //>  ok('SP12 the sign-in pop-out opens over the at-rest frame: its picture is the doors alone', behind && behind.words === 0 && behind.doors.includes('[ LOG IN ]') && behind.doors.includes('[ COMPOSE ]'), behind);   // SUPERSEDED (Dec 6, FIX D1: the doors are START WRITING and RESUME WRITING), kept verbatim
  //>  ok('SP12 [successor D1] the sign-in pop-out opens over the at-rest frame: its picture is the doors alone', behind && behind.words === 0 && behind.doors.includes('[ RESUME WRITING ]') && behind.doors.includes('[ START WRITING ]'), behind);   // SUPERSEDED (Dec 9, Flux splash v6.4: the doors read [ LAUNCH ] and [ RELOAD ]), kept verbatim
  // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
  //> ok('SP12 [successor v6.4] the sign-in pop-out opens over the at-rest frame: its picture is the doors alone', behind && behind.words === 0 && behind.doors.includes('[ RELOAD ]') && behind.doors.includes('[ LAUNCH ]'), behind);
  ok('SP12 [successor Dec 16] the sign-in pop-out opens over the at-rest frame: its picture is the doors alone', behind && behind.words === 0 && behind.doors.includes('[ REBOOT ]') && behind.doors.includes('[ ENTER ]'), behind);

  await open({ anon: false, hold: '50' });
  await soft("typeof window.wrizoCreateJournalPage === 'function'", 20000);
  await ev(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'ms-last', text: 'Her last doc.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })}); localStorage.setItem('wrizo-mode-page-ms-last', 'drafting'); window.wrizoFlushNow && window.wrizoFlushNow(); location.hash = '#/page/ms-last'; null`);
  await soft("!!document.querySelector('.forward-only-editor')", 10000);
  await sleep(600);
  await ev("localStorage.removeItem('wrizo-splash-hold'); location.hash = '#/'; null");
  await sleep(300);
  await app.reload();
  const inLive = await live();
  const signedIn = inLive ? await at(DONE + 1) : null;
  //>  ok('MS14 signed in: [ RESUME ] takes LOG IN\'s place', signedIn && signedIn.resume && signedIn.resume.cmd === '[ RESUME ]' && !signedIn.login, signedIn && { resume: signedIn.resume, login: signedIn.login });   // SUPERSEDED (Dec 6, FIX D1: the doors are START WRITING and RESUME WRITING), kept verbatim
  //>  ok('MS14 [successor D1] signed in: [ RESUME WRITING ] takes the right-hand door place', signedIn && signedIn.resume && signedIn.resume.cmd === '[ RESUME WRITING ]' && !signedIn.login, signedIn && { resume: signedIn.resume, login: signedIn.login });   // SUPERSEDED (Dec 9, Flux splash v6.4: the doors read [ LAUNCH ] and [ RELOAD ]), kept verbatim
  // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
  //> ok('MS14 [successor v6.4] signed in: [ RELOAD ] takes the right-hand door place', signedIn && signedIn.resume && signedIn.resume.cmd === '[ RELOAD ]' && !signedIn.login, signedIn && { resume: signedIn.resume, login: signedIn.login });
  ok('MS14 [successor Dec 16] signed in: [ REBOOT ] takes the right-hand door place', signedIn && signedIn.resume && signedIn.resume.cmd === '[ REBOOT ]' && !signedIn.login, signedIn && { resume: signedIn.resume, login: signedIn.login });
  ok('MS15 RESUME opens her last doc', inLive && await pressDoor('resume') && await soft("location.hash === '#/page/ms-last'", 5000), await ev('location.hash'));

  // REDUCED MOTION AND SMALL WINDOWS
  await open({ reduced: true });
  await soft('!!document.querySelector(".wz-flux5")', 3000);
  await live();   // the doors wait only for the session's answer here, never for a run: MS16 below still reads no status, no glitch
  const still = await ev(READ);
  await sleep(1200);
  const stillLater = await ev(READ), stillRest = await ev(SNAP);
  // PARKED, NOT DELETED (FIX, Dec 2; at rest the chart and the mark are gone and only the doors stay lit). The old line, verbatim, then the successor.
  //>  ok('MS16 reduced motion: the finished frame at once, a steady cursor, no glitch', still && still.compose && !still.compose.wait && still.status === '' && still.cursor.shown && stillLater.cursor.shown && !still.glitch && !stillLater.glitch, still && { compose: still.compose, status: still.status, glitch: still.glitch });
  ok('MS16 [successor] reduced motion: the finished frame at once, the doors alone on a dark room, no chart and no mark, no status, no glitch', still && still.compose && !still.compose.wait && still.status === '' && stillRest && stillRest.words === 0 && stillRest.bodyShown === false && stillRest.ground === 'rgb(1, 5, 7)' && !still.glitch && !stillLater.glitch, still && { compose: still.compose, status: still.status, glitch: still.glitch, rest: stillRest && { words: stillRest.words, body: stillRest.bodyShown, ground: stillRest.ground } });

  // DISTRACTION FREE (Fable, Dec 2, 12:56 pm): her switch skips the run like reduced motion does: no splash, no tear, the doors alone on the dark room at once
  await open({ quiet: true });
  await soft('!!document.querySelector(".wz-flux5")', 3000);
  await live();
  const calm = await ev(SNAP), calmSplash = await ev("!!document.querySelector('.wz-splash')"), calmOn = await ev("!!(JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}').distractionFree || {}).on");
  // PARKED, NOT DELETED (FIX, Dec 5; the Flux v6 ending (Fable, Dec 5, 3:07 pm: the failing monitor and the old-TV switch-off replace the tear, the brownout and the power-out); there is no tear layer to read any more). The old line, verbatim, then the successor.
  //>  ok('SP13 Distraction Free (motion allowed): no run and no tear, the at-rest frame at once, the doors alone', calmOn && !calmSplash && calm && calm.words === 0 && calm.bodyShown === false && calm.tearShown === false && calm.ground === 'rgb(1, 5, 7)' && calm.compose && calm.compose.shown, { calmOn, calmSplash, rest: calm && { words: calm.words, body: calm.bodyShown, tear: calm.tearShown, ground: calm.ground } });
  ok('SP13 [successor] Distraction Free (motion allowed): no run and no ending, the at-rest frame at once, the doors alone', calmOn && !calmSplash && calm && calm.words === 0 && calm.bodyShown === false && calm.ground === 'rgb(1, 5, 7)' && calm.compose && calm.compose.shown, { calmOn, calmSplash, rest: calm && { words: calm.words, body: calm.bodyShown, ground: calm.ground } });

  // PARKED, NOT DELETED (FIX, Dec 5; the Flux v6 ending (Fable, Dec 5, 3:07 pm: the failing monitor and the old-TV switch-off replace the tear, the brownout and the power-out); Flicker off is now a 0.9 s fade: V6-CALM below). The old lines, verbatim.
  //>  // FLICKER OFF (Fable, Dec 2, 11:14 pm): she turned flicker off, and a tear is the same kind of motion: the run skips it and goes on to the brownout and the power-out on the same clock
  //>  await open({ flicker: false });
  //>  await soft('!!document.querySelector(".wz-flux5")');
  //>  const quietRun = [];
  //>  for (const ms of [3380, 3500, 3620, 3740, 3830, 3950, 4260]) quietRun.push(await snap(ms));
  //>  const noTear = quietRun.slice(0, 5), [dimmed, cut] = quietRun.slice(5);
  //>  ok('SP14 Flicker off: no tear at any moment, then the brownout (40%) and the power-out as before', noTear.every((s) => s && !s.tearShown && s.liveShown && s.bodyOp === 1) && dimmed && dimmed.bodyOp === 0.4 && !dimmed.tearShown && cut && cut.out && cut.bodyOp > 0 && cut.bodyOp <= 0.07, { tear: noTear.map((s) => s && s.tearShown), dimmed: dimmed && dimmed.bodyOp, cut: cut && [cut.out, cut.bodyOp] });

  for (const [w, h] of [[1366, 768], [1024, 560]]) {
    await open({ w, h, reduced: true });
    await soft('!!document.querySelector(".wz-flux5")', 3000);
    const r = await ev(READ);
    ok(`MS17 [${w}x${h}] the door commands are 12 px or more, every other word 10 px or more`, r && r.compose && r.login && r.compose.px >= 12 && r.login.px >= 12 && r.smallest >= 10, r && { compose: r.compose && r.compose.px, login: r.login && r.login.px, smallest: r.smallest });
  }

  // THE IN-APP MARK, both page tones
  for (const tone of ['dark', 'light']) {
    await open({ tone, hold: '50' });
    await soft("typeof window.wrizoCreateJournalPage === 'function'", 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    await ev(`window.wrizoCreateJournalPage(${JSON.stringify({ id: `ms-${tone}`, text: 'A page.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })}); localStorage.setItem('wrizo-mode-page-ms-${tone}', 'drafting'); window.wrizoFlushNow && window.wrizoFlushNow(); location.hash = '#/page/ms-${tone}'; null`);
    await soft("!!document.querySelector('.forward-only-editor')", 10000);
    const has = await soft("!!document.querySelector('[data-flux-appmark]')", 3000);
    const m = has ? await ev(`(() => { const n = document.querySelector('[data-flux-appmark]'), b = n.getBoundingClientRect(), c = n.querySelector('[data-flux-cursor]'); return { left: b.left, top: b.top, word: [...n.querySelectorAll('[data-flux-letter]')].map((l) => l.textContent).join(''), cursor: c ? getComputedStyle(c).fill || getComputedStyle(c).backgroundColor : null }; })()`) : null;
    ok(`MS18 [${tone}] the in-app mark stands top-left, WRIZ with a brass cursor`, m && m.left < 200 && m.top < 80 && m.word === 'WRIZ' && m.cursor === BRASS, m);
    // data-glitch stands on the mark itself (this file's contract) and is rewritten every frame of a glitch, so one glitch is counted once: when the attribute goes from absent to present
    await ev("window.__msSeen = []; window.__msPrev = null; { const m = document.querySelector('[data-flux-appmark] [data-flux-mark]'); if (m) new MutationObserver(() => { const g = m.getAttribute('data-glitch'); if (g && !window.__msPrev) window.__msSeen.push(g); window.__msPrev = g; }).observe(m, { attributes: true, attributeFilter: ['data-glitch'] }); } null");
    await sleep(1200);
    await app.mouseMove(600, 400); await sleep(40);
    await ev('window.__f3MarkIdleShift = 59.2; null');
    await sleep(350);
    const quiet = await ev('window.__msSeen.length');
    ok(`MS19 [${tone}] moving the pointer restarts its 60 s clock`, has && quiet === 0, { fired: quiet });
    await ev('window.__f3MarkIdleShift = 61; null');
    await sleep(3500);
    const seen = await ev('window.__msSeen');
    await ev('window.__f3MarkIdleShift = 0; null');
    ok(`MS20 [${tone}] idle, it glitches, never the same way twice running`, has && seen.length >= 2 && seen.every((g, i) => ['tear', 'decode', 'signal'].includes(g) && g !== seen[i - 1]), seen);
  }

  // ---- THE v6 ENDING (FIX, Dec 5; Fable, 3:07 pm; the Wrizors' flux-splash-v6-concept.html, its paint(ms) timings). RED FIRST. ----
  // the front door holds a moment of the ending: past DONE the splash hands over, and the same seek seam holds the door's drawing
  const openFront = async (o = {}) => {
    await open(o);
    await soft('!!document.querySelector(".wz-flux5")');
    await seek(DONE + 1);
    await soft("!document.querySelector('.wz-splash') && !!document.querySelector('.flux5-front .wz-flux5')", 8000);
    await app.mouseMove(5, 5);
    await sleep(300);
  };
  const SNAP6 = `(() => { const root = ${ROOT}; if (!root) return null;
    const q = (s) => root.querySelector(s), cs = (n) => getComputedStyle(n), op = (s) => { const n = q(s); return n ? Math.round(parseFloat(cs(n).opacity) * 1000) / 1000 : null; };
    const lit = (n) => !!n && cs(n).visibility !== 'hidden' && n.getClientRects().length > 0;
    const screen = q('[data-f5-screen]'), roll = q('[data-f5-roll]'), beam = q('[data-f5-beam]'), skew = q('[data-f5-skew]'), cur = q('[data-flux-cursor]'), name = q('[data-flux-node=feedback] [data-name]'), loop = q('[data-f5-looptag]'), front = document.querySelector('.flux5-front'), veil = document.querySelector('.wz-splash-veil');
    const m = screen ? new DOMMatrix(cs(screen).transform) : null, b = beam ? beam.getBoundingClientRect() : null;
    const at = (id) => { const t = q('[data-flux-door=' + id + '] .cmd'); if (!t) return null; const r = t.getBoundingClientRect(); return { l: Math.round(r.left * 10) / 10, t: Math.round(r.top * 10) / 10, fill: cs(t).fill }; };
    return { w: root.getBoundingClientRect().width, picture: op('[data-f5-picture]'), bodyShown: lit(q('[data-f5-body]')), sx: m && Math.round(m.a * 1000) / 1000, sy: m && Math.round(m.d * 1000) / 1000, ty: m && Math.round(m.f * 100) / 100, filter: screen ? screen.style.filter : null,
      scan: op('[data-f5-scan]'), vig: op('[data-f5-vig]'), grain: op('[data-f5-grain]'), rollOp: op('[data-f5-roll]'), rollTop: roll ? parseFloat(roll.style.top) : null, beam: op('[data-f5-beam]'), bw: b && Math.round(b.width), bh: b && Math.round(b.height), doorsOp: op('[data-f5-doors]'), skew: skew ? cs(skew).display !== 'none' : null,
      wires: Object.fromEntries([...root.querySelectorAll('[data-flux-wire]')].map((p) => [p.getAttribute('data-flux-wire'), { op: Math.round(parseFloat(cs(p).opacity) * 1000) / 1000, stroke: cs(p).stroke }])), cursor: cur ? Math.round(parseFloat(cs(cur).opacity) * 1000) / 1000 : null,
      dot9: (root.querySelectorAll('[data-flux-dot]')[9] ? cs(root.querySelectorAll('[data-flux-dot]')[9]).fill : null), feedback: name ? cs(name).fill : null, looptag: loop ? loop.textContent : null, lone: op('[data-f5-lone]'), letters: [...root.querySelectorAll('[data-flux-letter]')].map((n) => n.textContent).join(''),
      status: (q('[data-flux-status]') || { textContent: null }).textContent, ground: veil ? cs(veil).backgroundColor : front ? cs(front).backgroundColor : null,
      words: [...root.querySelectorAll('text')].filter((n) => n.textContent.trim() && !n.closest('[data-flux-door]') && lit(n)).length, login: at('login'), compose: at('compose') }; })()`;
  const m6 = async (t) => { const held = await seek(t); await sleep(90); return held ? ev(SNAP6) : null; };
  const near = (a, b, tol = 0.02) => typeof a === 'number' && Math.abs(a - b) <= tol;
  const OFF6 = 'rgb(42, 106, 118)', INK6 = 'rgb(227, 241, 236)', CYAN6 = 'rgb(0, 194, 255)', MID6 = 'rgb(143, 180, 172)', GROUND6 = 'rgb(2, 12, 16)', DARK6 = 'rgb(1, 5, 7)';

  // LIVE AS SOON AS THEY HAVE TYPED, timed on the real clock (no seek): from the run's first frame to the first live COMPOSE
  const spy = await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "window.__f6 = {}; new MutationObserver(() => { const t = performance.now(); if (!window.__f6.run && document.querySelector('.wz-splash .wz-flux5')) window.__f6.run = t; const d = document.querySelector('[data-flux-door=compose]:not([data-wait])'); if (d && !window.__f6.live) { window.__f6.live = t; window.__f6.cmd = d.querySelector('.cmd').textContent; } }).observe(document, { subtree: true, childList: true, attributes: true });" });
  await open();
  await soft('!!(window.__f6 && window.__f6.live)', 12000);
  const clock = await ev('window.__f6');
  await app.cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: spy.identifier });
  const took = clock && clock.run && clock.live ? Math.round(clock.live - clock.run) : null;
  console.log(`INFO live after ${took} ms, reading "${clock && clock.cmd}"`);
  //>  ok('V6-LIVE the doors are live as soon as they have typed: about 3.74 s after the run starts, the command whole', took !== null && took >= 3600 && took <= 4150 && clock.cmd === '[ COMPOSE ]', { took, cmd: clock && clock.cmd });   // SUPERSEDED (Dec 6, FIX D1: the doors are START WRITING and RESUME WRITING), kept verbatim
  //>  ok('V6-LIVE [successor D1] the doors are live as soon as they have typed: about 3.74 s after the run starts, the command whole', took !== null && took >= 3600 && took <= 4150 && clock.cmd === '[ START WRITING ]', { took, cmd: clock && clock.cmd });   // SUPERSEDED (Dec 9, Flux splash v6.4: the doors read [ LAUNCH ] and [ RELOAD ]), kept verbatim
  // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
  //> ok('V6-LIVE [successor v6.4] the doors are live as soon as they have typed: about 3.74 s after the run starts, the command whole', took !== null && took >= 3600 && took <= 4150 && clock.cmd === '[ LAUNCH ]', { took, cmd: clock && clock.cmd });
  ok('V6-LIVE [successor Dec 16] the doors are live as soon as they have typed: about 3.74 s after the run starts, the command whole', took !== null && took >= 3600 && took <= 4150 && clock.cmd === '[ ENTER ]', { took, cmd: clock && clock.cmd });

  // THE DOORS: no box; cyan on hover, brass on press, the hover colour on Tab focus only
  await openFront();
  await seek(END + 50); await sleep(120);
  const boxes = await ev(`(() => { const r = ${ROOT}; return ['login', 'compose'].map((id) => { const d = r.querySelector('[data-flux-door=' + id + ']'); if (!d) return null; return { id, shapes: [...d.querySelectorAll('rect, path, line, circle')].filter((n) => { const s = getComputedStyle(n); const paints = (v) => v && v !== 'none' && v !== 'transparent' && v !== 'rgba(0, 0, 0, 0)'; return Number(s.opacity) > 0 && s.visibility !== 'hidden' && (paints(s.fill) || paints(s.stroke)); }).length, boxed: d.querySelectorAll('.ring, .bar').length }; }); })()`);
  ok('V6-DOORS the doors have no box: nothing but the command is painted in either door, and the ring and the bar are gone', boxes && boxes.every((d) => d && d.shapes === 0 && d.boxed === 0), boxes);
  const fillOf = (id) => ev(`(() => { const r = ${ROOT}; return getComputedStyle(r.querySelector('[data-flux-door=${id}] .cmd')).fill; })()`);
  const reach = (id) => ev(`(() => { const r = ${ROOT}; const d = r && r.querySelector('[data-flux-door=${id}]'); if (!d) return null; const b = d.querySelector('.cmd').getBoundingClientRect(), x = Math.round(b.left + b.width / 2), y = Math.round(b.top + b.height / 2), t = document.elementFromPoint(x, y); return t && d.contains(t) && b.width > 1 ? { x, y } : null; })()`);
  const rest0 = { compose: await fillOf('compose'), login: await fillOf('login'), focused: await ev("!!(document.activeElement && document.activeElement.getAttribute('data-flux-door') === 'compose')") };
  const pc = await reach('compose'), pl = await reach('login');
  let hover = null, pressed = null, other = null;
  if (pc && pl) {
    await app.mouseMove(pc.x, pc.y); await sleep(300); hover = await fillOf('compose'); other = await fillOf('login');
    await app.mouseDown(pc.x, pc.y); await sleep(120); pressed = await fillOf('compose');
    await app.mouseMove(5, 5); await app.mouseUp(5, 5); await sleep(300);
  }
  ok('V6-HOVER a real pointer on a door turns its command cyan, and only that one', !!pc && !!pl && hover === CYAN6 && other === INK6, { reach: [!!pc, !!pl], hover, other });
  ok('V6-PRESS pressed, the command is brass; released elsewhere, nothing opens', pressed === BRASS && /^#?\/?$/.test(await ev('location.hash')), { pressed, hash: await ev('location.hash') });
  await app.key('Tab'); await sleep(300);
  const tabbed = await ev("(() => { const a = document.activeElement, d = a && a.closest && a.closest('[data-flux-door]'); return d ? { door: d.getAttribute('data-flux-door'), fill: getComputedStyle(d.querySelector('.cmd')).fill } : null; })()");
  ok('V6-TAB focus on COMPOSE shows nothing by itself; Tab focus wears the hover colour', rest0.focused && rest0.compose === INK6 && rest0.login === INK6 && tabbed && tabbed.fill === CYAN6, { rest0, tabbed });

  // THE ENDING, held at its moments
  await openFront();
  const a38 = await m6(3850), a49 = await m6(4950);
  ok('V6-HUM from 3.9 s scanlines, vignette, grain and one rolling bar come up; none of them before', a38 && a49 && a38.scan === 0 && a38.vig === 0 && a38.grain === 0 && a38.rollOp === 0 && a38.picture === 1 && near(a49.scan, 1) && near(a49.vig, 0.9) && a49.grain > 0.02 && a49.grain <= 0.056 && a49.rollOp === 1 && a49.rollTop > -25 && a49.rollTop < 103, { a38, a49 });
  const s0 = await m6(4190), s1 = await m6(4240), s2 = await m6(4300);
  ok('V6-STUTTER at 4.2 s two wires lose their current for 90 ms, once', s0 && s1 && s2 && s0.wires.bus2.op === 1 && s1.wires.bus2.op === 0 && s1.wires.out.op === 0 && s1.wires.bus1.op === 1 && s2.wires.bus2.op === 1 && s2.wires.out.op === 1, s1 && { before: s0 && s0.wires.bus2, during: [s1.wires.bus2, s1.wires.out, s1.wires.bus1], after: s2 && s2.wires.bus2 });
  const w0 = await m6(4590), w1 = await m6(4650), w2 = await m6(4800);
  ok('V6-WRONG at 4.6 s FEEDBACK\'s last dot dies and stays dead, its name goes quiet, and LOOP\'s tag scrambles for a moment', w0 && w1 && w2 && w0.dot9 === BRASS && w0.feedback === INK6 && w0.looptag === 'N.04 · LOOP' && w1.dot9 === OFF6 && w1.feedback === MID6 && /^N\.04 · .{4}$/.test(w1.looptag) && w1.looptag !== 'N.04 · LOOP' && w2.dot9 === OFF6 && w2.looptag === 'N.04 · LOOP', { w0: w0 && [w0.dot9, w0.looptag], w1: w1 && [w1.dot9, w1.feedback, w1.looptag], w2: w2 && [w2.dot9, w2.looptag] });
  const c0 = await m6(4350), c1 = await m6(4450), c2 = await m6(4950), c3 = await m6(5450);
  ok('V6-LONE from 4.4 s a lone lime cursor blinks at the empty status line, once a second', c0 && c1 && c2 && c3 && c0.lone === 0 && near(c1.lone, 0.9) && c2.lone === 0 && near(c3.lone, 0.9) && c1.status === '', { c: [c0 && c0.lone, c1 && c1.lone, c2 && c2.lone, c3 && c3.lone], status: c1 && c1.status });
  const l1 = await m6(4900), l2 = await m6(5000);
  ok('V6-LETTER at 4.85 s one letter of WRIZ shows as code, then itself again', l1 && l2 && l1.letters === 'WR|Z' && l2.letters === 'WRIZ', { l1: l1 && l1.letters, l2: l2 && l2.letters });
  const v1 = await m6(5020), v2 = await m6(5050), v3 = await m6(5200), S6 = (v1 && v1.w / 1350) || 0;
  ok('V6-SLIP at 5.0 s the picture jumps up and settles, and one thin line tears sideways', v1 && v2 && v3 && near(v1.ty, -7 * S6, 0.3) && v2.skew === true && v1.skew === true && v3.skew === false && v3.ty === 0, { ty: [v1 && v1.ty, v3 && v3.ty], skew: [v1 && v1.skew, v2 && v2.skew, v3 && v3.skew], S: S6 });
  const g0 = await m6(5280), g1 = await m6(5590), g2 = await m6(5660), g3 = await m6(6050);
  ok('V6-SAG from 5.3 s the brass sags like a dying bulb, catches once and sags further, and the drawing dims a little', g0 && g1 && g2 && g3 && g0.wires.bus1.op === 1 && g0.cursor === 1 && near(g1.wires.bus1.op, 0.55) && near(g2.wires.bus1.op, 0.85) && near(g3.wires.bus1.op, 0.35) && near(g3.cursor, 0.35) && near(g3.picture, 0.82) && g3.wires.bus1.stroke === BRASS, { brass: [g0 && g0.wires.bus1.op, g1 && g1.wires.bus1.op, g2 && g2.wires.bus1.op, g3 && g3.wires.bus1.op], picture: g3 && g3.picture });
  const x0 = await m6(6140), x1 = await m6(6399), x2 = await m6(6619), x3 = await m6(7000), x4 = await m6(END);
  ok('V6-SURGE at 6.1 s the picture surges', x0 && /brightness\(1\.3\)/.test(x0.filter) && x0.sy === 1 && x0.beam === 0 && near(x0.doorsOp, 0.62), x0 && { filter: x0.filter, sy: x0.sy, beam: x0.beam, doors: x0.doorsOp });
  ok('V6-LINE then squeezes to a bright line across the drawing', x1 && x1.sy < 0.05 && x1.sx > 1 && near(x1.beam, 1) && x1.bw >= x1.w && x1.bh <= 30, x1 && { sy: x1.sy, sx: x1.sx, beam: x1.beam, bw: x1.bw, bh: x1.bh, w: x1.w });
  ok('V6-DOT then to a dot', x2 && x2.picture === 0 && x2.sx < 0.05 && x2.beam === 1 && x2.bw <= 30 && x2.bh <= 8, x2 && { picture: x2.picture, sx: x2.sx, bw: x2.bw, bh: x2.bh });
  ok('V6-GLOW the dot\'s afterglow fades and is gone by 7.4 s, with the scanlines and grain', x3 && x4 && x3.beam > 0 && x3.beam < 1 && x3.bw <= 8 && x3.scan === 0 && x3.grain === 0 && x4.beam === 0 && x4.scan === 0 && x4.vig === 0 && x4.grain === 0, { x3: x3 && [x3.beam, x3.bw, x3.scan], x4: x4 && [x4.beam, x4.scan, x4.vig, x4.grain] });
  const r0 = await m6(6390), r1 = await m6(6410);
  ok('V6-ROOM the room goes from #020C10 to #010507 as the line closes (6.4 s)', r0 && r1 && r0.ground === GROUND6 && r1.ground === DARK6, { r0: r0 && r0.ground, r1: r1 && r1.ground });
  const still6 = [await m6(3800), await m6(5020), await m6(5050), await m6(6250), x2, x4];
  const where = still6.map((s) => s && s.login && s.compose && [s.login.l, s.login.t, s.compose.l, s.compose.t].join(','));
  ok('V6-REST through the whole ending the doors stand where they stood (never squeezed or slid with the picture), and at rest they are all there is', where[0] && where.every((w) => w === where[0]) && x4.words === 0 && x4.bodyShown === false && x4.doorsOp === 1 && x4.login.fill === INK6 && x4.compose.fill === INK6 && x4.ground === DARK6, { where, rest: x4 && { words: x4.words, body: x4.bodyShown, doors: x4.doorsOp, ground: x4.ground } });

  // THE FLASH GUARD, measured from the screen itself: a picture every 20 ms of the ending, relative luminance (WCAG) averaged over 64 x 64 px cells
  const LUT = Array.from({ length: 256 }, (_, v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  const cellsOf = (buf) => {
    let o = 8, w = 0, h = 0, ct = 0; const idat = [];
    while (o < buf.length) { const n = buf.readUInt32BE(o), ty = buf.toString('latin1', o + 4, o + 8), d = buf.subarray(o + 8, o + 8 + n); if (ty === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; if (d[8] !== 8 || d[12] !== 0 || (ct !== 2 && ct !== 6)) throw new Error('unsupported PNG'); } else if (ty === 'IDAT') idat.push(d); o += 12 + n; }
    const bpp = ct === 6 ? 4 : 3, stride = w * bpp, raw = inflateSync(Buffer.concat(idat)), px = Buffer.alloc(stride * h);
    for (let y = 0; y < h; y += 1) { const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, row = y * stride;
      for (let i = 0; i < stride; i += 1) { const x = raw[src + i], a = i >= bpp ? px[row + i - bpp] : 0, b = y ? px[row - stride + i] : 0, c = y && i >= bpp ? px[row - stride + i - bpp] : 0;
        let p = 0; if (f === 1) p = a; else if (f === 2) p = b; else if (f === 3) p = (a + b) >> 1; else if (f === 4) { const q0 = a + b - c, pa = Math.abs(q0 - a), pb = Math.abs(q0 - b), pc = Math.abs(q0 - c); p = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
        px[row + i] = (x + p) & 255; } }
    const nx = Math.floor(w / 16), ny = Math.floor(h / 16), sum = new Array(nx * ny).fill(0);
    for (let y = 0; y < ny * 16; y += 1) for (let x = 0; x < nx * 16; x += 1) { const i = y * stride + x * bpp; sum[Math.floor(y / 16) * nx + Math.floor(x / 16)] += 0.2126 * LUT[px[i]] + 0.7152 * LUT[px[i + 1]] + 0.0722 * LUT[px[i + 2]]; }
    return sum.map((v) => v / 256);
  };
  const film = async () => {
    const rows = [];
    for (let t = 3700; t <= END + 80; t += 20) {
      await seek(t);
      await ev('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(1))))');
      const shot = await app.cdp('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1366, height: 768, scale: 0.25 } });
      rows.push([t, cellsOf(Buffer.from(shot.data, 'base64'))]);
    }
    return rows;
  };
  const measure = (rows) => {
    const n = rows[0][1].length; let worst = 0, swing = 0, flashing = 0;
    for (let c = 0; c < n; c += 1) {
      let lo = rows[0][1][c], hi = lo, dir = 0, min = lo, max = lo; const turns = [];
      for (const [t, cells] of rows) {
        const v = cells[c]; min = Math.min(min, v); max = Math.max(max, v);
        if (dir <= 0 && v - lo >= 0.1) { turns.push(t); dir = 1; hi = v; } else if (dir >= 0 && hi - v >= 0.1) { turns.push(t); dir = -1; lo = v; } else { if (dir >= 0) hi = Math.max(hi, v); if (dir <= 0) lo = Math.min(lo, v); }
      }
      worst = Math.max(worst, turns.reduce((m, t) => Math.max(m, turns.filter((u) => u >= t && u < t + 1000).length), 0));
      swing = Math.max(swing, max - min); if (turns.length) flashing += 1;
    }
    const mean = rows.map(([, c]) => c.reduce((a, b) => a + b, 0) / n), round = (v) => Math.round(v * 10000) / 10000;
    return { frames: rows.length, cells: n, worstChangesInASecond: worst, cellsThatChangeByATenth: flashing, largestCellSwing: round(swing), screenMeanLow: round(Math.min(...mean)), screenMeanHigh: round(Math.max(...mean)), screenLargestRise: round(mean.reduce((m, v, i) => (i ? Math.max(m, v - mean[i - 1]) : m), 0)) };
  };
  await openFront();
  const full = measure(await film());
  console.log('INFO flash guard, full ending: ' + JSON.stringify(full));
  const beamSeen = full.screenMeanHigh - full.screenMeanLow;
  ok('V6-FLASH the flash law on the new ending, measured from the screen: no 64 px square changes brightness by a tenth more than twice in any second (one flash at most; three are allowed), and the switch-off is in the pictures', full.frames > 180 && full.worstChangesInASecond <= 2 && beamSeen > 0.01, full);

  // FLICKER OFF: a plain 0.9 s fade
  await openFront({ flicker: false });
  const f0 = await m6(3890), f1 = await m6(4350), f2 = await m6(4400), f3 = await m6(4820), q1 = await m6(5050), q2 = await m6(6250), q3 = await m6(6395);
  const plain = [f0, f1, f2, f3, q1, q2, q3];
  ok('V6-CALM Flicker off: the drawing fades over 0.9 s from 3.9 s and the room darkens at its middle; no scanlines, grain, slip, skew or beam at any moment', plain.every((s) => s && s.scan === 0 && s.vig === 0 && s.grain === 0 && s.rollOp === 0 && s.beam === 0 && s.ty === 0 && s.sy === 1 && !s.filter && s.skew === false && s.doorsOp === 1) && f0.picture === 1 && near(f1.picture, 0.5, 0.03) && f1.ground === GROUND6 && f2.ground === DARK6 && f2.picture > 0 && f2.picture < f1.picture && f3.picture === 0 && f3.bodyShown === false && q2.lone === 0 && q2.letters === 'WRIZ', { picture: plain.map((s) => s && s.picture), ground: plain.map((s) => s && s.ground), beam: plain.map((s) => s && s.beam) });
  await openFront({ flicker: false });
  const calmFilm = measure(await film());
  console.log('INFO flash guard, Flicker off: ' + JSON.stringify(calmFilm));
  ok('V6-FLASH-CALM Flicker off, measured: the screen only ever darkens', calmFilm.worstChangesInASecond <= 1 && calmFilm.screenLargestRise < 0.002, calmFilm);

  // THE SMALL WINDOW'S PRESS AREAS (Fable, Dec 5, 6:01 pm: "never under 24 px tall: pad the press area, not the look"). Measured with the pointer's own hit test, straight down through each command
  const tall = [];
  for (const [w, h] of [[1024, 560], [1100, 480]]) {
    await openFront({ w, h });
    await sleep(300);
    tall.push({ w, h, doors: await ev(`(() => { const r = ${ROOT}; return ['login', 'compose'].map((id) => { const d = r.querySelector('[data-flux-door=' + id + ']'); const b = d.querySelector('.cmd').getBoundingClientRect(), x = Math.round(b.left + b.width / 2); let run = 0, best = 0; for (let y = Math.round(b.top) - 60; y <= Math.round(b.bottom) + 60; y += 1) { const t = document.elementFromPoint(x, y); run = t && d.contains(t) ? run + 1 : 0; best = Math.max(best, run); } return best; }); })()`) });
  }
  ok('V6-SMALL in a small window each door answers the pointer over at least 24 px of height (1024 x 560 and 1100 x 480)', tall.every((t) => t.doors && t.doors.every((n) => n >= 24)), tall);

  // CONTROLS (these pass today: they show the harness is driving the app, and the build must keep them)
  await open({ query: 'flux3=0', hold: '4000' });
  ok('MC1 control: with ?flux3=0 Flux keeps the schematic it has today', await soft("!!document.querySelector('.wz-splash-flux')", 4000) && !(await ev("!!document.querySelector('.wz-flux5')")), await ev("document.querySelector('.wz-splash') ? document.querySelector('.wz-splash').dataset.splashTheme : null"));
  await open({ theme: 'plateau', hold: '4000' });
  ok('MC2 control: Arbor draws none of it', await soft("!!document.querySelector('.wz-splash')", 4000) && !(await ev("!!document.querySelector('.wz-flux5')")));
  await open({ theme: 'machina', hold: '4000' });
  ok('MC3 control: Machina draws none of it', await soft("!!document.querySelector('.wz-splash-machina')", 4000) && !(await ev("!!document.querySelector('.wz-flux5')")));
}); } catch (e) { console.log('HARNESS ERROR', e && e.stack || e); checks.push({ name: 'HARNESS', pass: false, detail: String(e && e.message || e) }); }
if (wasAnon === undefined) delete process.env.WS_ANON; else process.env.WS_ANON = wasAnon;

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nFLUX-MARK-SPLASH VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nFLUX-MARK-SPLASH VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
