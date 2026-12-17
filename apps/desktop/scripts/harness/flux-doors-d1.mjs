// FLUX'S DOORS, D1 (FIX; Fable, Dec 6, 3:06 am: the Wrizors' v6.1, doors-01 and doors-02, with Nick's change: "move the two buttons up 5-10%, and toward their respective edges 5-10%"; 8% both ways for the first frames).
// THE REAL APP, Flux (the front door, signed out and signed in), 1366 x 768 and 1920 x 1080. The doors are pressed by a real pointer on a spot they can be reached at.
//
//   D1a  the doors are START WRITING (left) and RESUME WRITING (right), in one band: the same baseline, the left one's words ending before the right one's begin
//   D1b  each door stands 8% of the window higher than the v6.1 baseline (1032 of the drawing's 1080 units) and 8% of the window further toward its own edge than v6.1's 72-unit gap (read in the drawing's units, 1366 and 1920)
//   D1c  both doors reach a real pointer (the point is on the door), and pressing START WRITING opens a Page; pressing RESUME WRITING signed out opens the sign-in pop-out
//   D1e  at 360 and 600 px wide both doors stand whole inside the window, 8 px in from each edge, the words not crossing, both reached by a real pointer (Fable, Dec 6, 7:43 pm)
//   D1d  signed in, the right door is still RESUME WRITING and it opens the Shelf's way (leaves the front door); the drawing itself did not move
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/flux-doors-d1.mjs
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const UP = 0.08, OUT = 0.08, GAP = 72, BASE_Y = 1032, AXIS = 675;

// the drawing's box, the two doors' words (rects of the .cmd text) and the window
const READ = `(() => {
  const r = document.querySelector('.wz-flux5');
  if (!r) return null;
  const rb = r.getBoundingClientRect();
  const door = (id) => { const d = r.querySelector('[data-flux-door=' + id + ']'); if (!d) return null; const c = d.querySelector('.cmd').getBoundingClientRect(); const h = d.querySelector('.hit').getBoundingClientRect(); const e = d.querySelector('.cmd'); return { x: Number(e.getAttribute('x')), y: Number(e.getAttribute('y')), len: e.getComputedTextLength(), text: d.querySelector('.cmd').textContent, wait: d.hasAttribute('data-wait'), left: c.left, right: c.right, bottom: c.bottom, top: c.top, hit: { x: h.left + h.width / 2, y: h.top + h.height / 2, w: h.width, h: h.height }, focused: document.activeElement === d }; };
  return { box: { left: rb.left, top: rb.top, width: rb.width, height: rb.height }, vw: innerWidth, vh: innerHeight, theme: document.documentElement.getAttribute('data-theme'), compose: door('compose'), login: door('login'), resume: door('resume') };
})()`;

process.env.WS_INTAKE = '0';   // FIX, Dec 16: the first-time intake is on for everyone. This file reads the two doors down to 360 px, which a new phone no longer shows, and LAUNCH opening a Page: its device holds the way back, ?intake=0. The first-time doors are read by intake-on-dec16.mjs.
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const open = async (w, h, anon) => {
    process.env.WS_ANON = anon ? '1' : '0';
    await app.emulateDpr(1, w, h);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme', 'flux'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ page: 'dark' }))}); history.replaceState(null, '', '/?flux3=1&reorg=1#/'); null`);
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 25000);
    await soft("(() => { const d = document.querySelector('.wz-flux5 [data-flux-door=compose]'); return !!d && !d.hasAttribute('data-wait'); })()", 25000);
    // the doors are held at a quiet moment of the run: from v6.4 their words switch on a beat, and this file reads where whole words stand
    await ev('(() => { const s = window.wrizoFluxSplash; if (s && s.seek) s.seek(7401); return true; })()');
    await sleep(600);
  };
  const press = async (id) => {
    const s = await ev(READ);
    const d = s && (s[id] || null);
    if (!d) return false;
    const x = Math.round(d.hit.x), y = Math.round(d.hit.y);
    const on = await ev(`(() => { const t = document.elementFromPoint(${x}, ${y}); return !!(t && t.closest('[data-flux-door=${id}]')); })()`);
    if (!on) return false;
    await app.mouseMove(x, y); await app.mouseDown(x, y); await sleep(50); await app.mouseUp(x, y); await sleep(1200);
    return true;
  };

  for (const [w, h] of [[1366, 768], [1920, 1080]]) {
    await open(w, h, true);
    const s = await ev(READ);
    const k = s ? s.box.width / 1350 : 1;
    const wantY = s ? BASE_Y - (UP * s.vh) / k : 0;                       // the drawing's units: the v6.1 baseline, raised by 8% of the window's height
    const startRight = s ? AXIS - GAP / 2 - (OUT * s.vw) / k : 0;         // START WRITING's words end here
    const rightLeft = s ? AXIS + GAP / 2 + (OUT * s.vw) / k : 0;          // RESUME WRITING's words begin here
    const c = s && s.compose, l = s && s.login;
    //>  ok(`D1a [${w}] START WRITING left and RESUME WRITING right, one band, the words not crossing`, !!c && !!l && !s.resume && c.text === '[ START WRITING ]' && l.text === '[ RESUME WRITING ]' && Math.abs(c.bottom - l.bottom) < 1.5 && c.right < l.left && !c.wait && !l.wait && c.focused,   // SUPERSEDED (Dec 9, Flux splash v6.4: the doors read [ LAUNCH ] and [ RELOAD ]), kept verbatim
    // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
    //> ok(`D1a [successor v6.4] [${w}] LAUNCH left and RELOAD right, one band, the words not crossing`, !!c && !!l && !s.resume && c.text === '[ LAUNCH ]' && l.text === '[ RELOAD ]' && Math.abs(c.bottom - l.bottom) < 1.5 && c.right < l.left && !c.wait && !l.wait && c.focused,
    ok(`D1a [successor Dec 16] [${w}] ENTER left and REBOOT right, one band, the words not crossing`, !!c && !!l && !s.resume && c.text === '[ ENTER ]' && l.text === '[ REBOOT ]' && Math.abs(c.bottom - l.bottom) < 1.5 && c.right < l.left && !c.wait && !l.wait && c.focused,
      s && { compose: c && { text: c.text, left: c.left, right: c.right, bottom: c.bottom, focused: c.focused }, login: l && { text: l.text, left: l.left, bottom: l.bottom }, resume: s.resume });
    ok(`D1b [${w}] each door 8% of the window higher and 8% toward its own edge than v6.1 drew it (in the drawing's units, so the same at both sizes)`,
      !!c && !!l && Math.abs(c.y - wantY) < 1 && Math.abs(l.y - wantY) < 1 && Math.abs(c.x + c.len - startRight) < 2 && Math.abs(l.x - rightLeft) < 1,
      s && { wantY: Math.round(wantY * 10) / 10, cY: c && c.y, lY: l && l.y, startRight: Math.round(startRight * 10) / 10, cEnd: c && Math.round((c.x + c.len) * 10) / 10, rightLeft: Math.round(rightLeft * 10) / 10, lX: l && l.x, k });
    const pStart = await ev(`(() => { const t = document.elementFromPoint(${c ? Math.round(c.hit.x) : 0}, ${c ? Math.round(c.hit.y) : 0}); return !!(t && t.closest('[data-flux-door=compose]')); })()`);
    const pRes = await ev(`(() => { const t = document.elementFromPoint(${l ? Math.round(l.hit.x) : 0}, ${l ? Math.round(l.hit.y) : 0}); return !!(t && t.closest('[data-flux-door=login]')); })()`);
    ok(`D1c-reach [${w}] both doors are on a spot a real pointer reaches (hit areas at least 24 px tall)`, pStart && pRes && c.hit.h >= 24 && l.hit.h >= 24, { pStart, pRes, ch: c && c.hit.h, lh: l && l.hit.h });
    if (w === 1366) {
      const boxBefore = s.box;
      const pressedResume = await press('login');
      const pop = await soft("!!document.querySelector('.wz-popout[data-popout=\"signin\"]')", 8000);
      //>  ok('D1c [1366] pressing RESUME WRITING signed out opens the sign-in pop-out', pressedResume && pop, { pressedResume, pop });   // SUPERSEDED (Dec 9, Flux splash v6.4: the doors read [ LAUNCH ] and [ RELOAD ]), kept verbatim
      // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
      //> ok('D1c [1366] pressing RELOAD signed out opens the sign-in pop-out', pressedResume && pop, { pressedResume, pop });
      ok('D1c [1366] pressing REBOOT signed out opens the sign-in pop-out', pressedResume && pop, { pressedResume, pop });
      await open(w, h, true);
      const boxAfter = (await ev(READ)).box;
      const pressedStart = await press('compose');
      const page = await soft("/^#\\/page\\//.test(location.hash) && !!document.querySelector('.forward-only-editor')", 15000);
      //>  ok('D1c [1366] pressing START WRITING opens a Page', pressedStart && page, { pressedStart, hash: await ev('location.hash') });   // SUPERSEDED (Dec 9, Flux splash v6.4: the doors read [ LAUNCH ] and [ RELOAD ]), kept verbatim
      // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
      //> ok('D1c [1366] pressing LAUNCH opens a Page', pressedStart && page, { pressedStart, hash: await ev('location.hash') });
      ok('D1c [1366] pressing ENTER opens a Page', pressedStart && page, { pressedStart, hash: await ev('location.hash') });
      ok('D1d-a [1366] the drawing did not move between two loads (the doors are their own layer)', JSON.stringify(boxBefore) === JSON.stringify(boxAfter), { boxBefore, boxAfter });
    }
  }
  // D1e, the narrow windows (Fable, Dec 6, 7:43 pm: "in a window about 360 px wide the two doors' words come to more than the room"): both doors whole inside the window, 8 px in from each edge, the words not crossing (side by side or one over the other), and both reached by a real pointer
  for (const [w, h] of [[360, 740], [600, 800]]) {
    await open(w, h, true);
    const s = await ev(READ);
    const c = s && s.compose, l = s && s.login;
    const M = 8;
    const inside = (d) => !!d && d.left >= M - 0.5 && d.right <= s.vw - M + 0.5;
    const apart = !!c && !!l && (c.right + 4 <= l.left || c.bottom + 4 <= l.top || l.bottom + 4 <= c.top);
    const reach = async (d, id) => !!d && await ev(`(() => { const t = document.elementFromPoint(${Math.round(d.hit.x)}, ${Math.round(d.hit.y)}); return !!(t && t.closest('[data-flux-door=${id}]')); })()`);
    const pc = await reach(c, 'compose'), pl = await reach(l, 'login');
    ok(`D1e [${w}] both doors whole inside the window (8 px in from each edge), the words not crossing, both reached by a real pointer`, inside(c) && inside(l) && apart && pc && pl,
      s && { vw: s.vw, compose: c && { left: Math.round(c.left), right: Math.round(c.right), bottom: Math.round(c.bottom) }, login: l && { left: Math.round(l.left), right: Math.round(l.right), bottom: Math.round(l.bottom) }, pc, pl });
  }
  // D1d signed in
  await open(1366, 768, false);
  const sIn = await ev(READ);
  //>  ok('D1d [1366] signed in, the right door is RESUME WRITING (the id resume), START WRITING stays on the left', !!sIn && !!sIn.compose && !!sIn.resume && !sIn.login && sIn.resume.text === '[ RESUME WRITING ]' && sIn.compose.right < sIn.resume.left, sIn && { compose: sIn.compose && sIn.compose.text, resume: sIn.resume && sIn.resume.text, login: sIn.login });   // SUPERSEDED (Dec 9, Flux splash v6.4: the doors read [ LAUNCH ] and [ RELOAD ]), kept verbatim
  // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
  //> ok('D1d [1366] signed in, the right door is RELOAD (the id resume), LAUNCH stays on the left', !!sIn && !!sIn.compose && !!sIn.resume && !sIn.login && sIn.resume.text === '[ RELOAD ]' && sIn.compose.right < sIn.resume.left, sIn && { compose: sIn.compose && sIn.compose.text, resume: sIn.resume && sIn.resume.text, login: sIn.login });
  ok('D1d [1366] signed in, the right door is REBOOT (the id resume), ENTER stays on the left', !!sIn && !!sIn.compose && !!sIn.resume && !sIn.login && sIn.resume.text === '[ REBOOT ]' && sIn.compose.right < sIn.resume.left, sIn && { compose: sIn.compose && sIn.compose.text, resume: sIn.resume && sIn.resume.text, login: sIn.login });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nFLUX-DOORS-D1 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nFLUX-DOORS-D1 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
