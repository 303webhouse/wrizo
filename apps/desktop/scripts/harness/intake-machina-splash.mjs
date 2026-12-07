// THE INTAKE'S MACHINA SPLASH (FIX, piece E; Nick, Dec 5, ruling 7: "She picks Machina: Machina's splash plays once (a click or key skips it), then Machina's own box over the blurred splash"; Fable, Dec 6, 8:37 pm: build A,
// "the pick is worn at the account step, on the device only; the whole Machina run, skippable by a click, Esc or any key, the finished frame at once under reduced motion; once per visit to the step; Arbor: nothing changes;
// the flash guard on the run, night and day, with the run's pictures counted").
// THE REAL APP, signed out, 1366 x 768, through the whole road (Start Writing, a hundred words, "Pick Your Theme ›", a tile pressed by a real pointer). Machina by night AND by day: the room is set, then read back from the page.
//
//   M1  pressing Machina's tile WEARS Machina at the account step (data-theme "machina", the room the page wears the one asked for), and Machina's own splash run plays over the screen (.wz-intake-splash holding
//       Machina's drawing), the account box not yet shown
//   M2  the run ends by itself (inside 8 s) and the box (.wz-popout) stands over its finished frame, the run's layer gone; the box was never on screen while the run was
//   M3  THE FLASH GUARD (scripts/lib/flash-guard.mjs) over the run: at most 3 turns of the light in any second, with enough pictures taken to have seen them
//   M4  a key (Escape) during the run skips to the finished frame at once: the run's layer gone and the box up inside 1.5 s
//   M5  Arbor's tile: no splash layer at any moment, the box at once, Arbor worn
//   M6  going back to the 100-word screen wears Arbor again (Machina is worn at the account step only, nothing saved)
//   M7  under reduced motion Machina's pick plays no run: the box at once, Machina worn
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/intake-machina-splash.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_ANON: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { flashGuard } = await import('../lib/flash-guard.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const HUNDRED = `${Array.from({ length: 99 }, (_, i) => WORDS[i % 10]).join(' ')} river.`;
const ED = '.wz-intake .forward-only-editor';
const SEEN = `(() => {
  const pop = document.querySelector('.wz-popout');
  const shown = !!pop && (() => { const r = pop.getBoundingClientRect(), s = getComputedStyle(pop); return r.width > 20 && r.height > 20 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05; })();
  const sp = document.querySelector('.wz-intake-splash');
  return { theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-machina2-room'), splash: !!sp, drawing: !!(sp && sp.querySelector('svg.wz-splash-machina')), box: shown, hash: location.hash };
})()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const spot = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2; const top = document.elementFromPoint(x, y); return top && (top === e || e.contains(top)) ? { x, y } : null; })()`);
  const press = async (sel, settle = 1200) => {
    let p = null;
    for (let i = 0; i < 30 && !p; i += 1) { await sleep(500); p = await spot(sel); }
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(settle); return true;
  };
  const toTiles = async (room) => {
    await ev("location.hash = '#/'; null"); await sleep(800);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1&arbor2room=day#/'); null`);
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 25000);
    await soft("!!document.querySelector('.wz-arrival-write:not([disabled])')", 25000);
    await sleep(900);
    await press('.wz-arrival-write');
    await soft(`!!document.querySelector('${ED}')`);
    await sleep(1500);
    await ev(`document.querySelector('${ED}')?.focus(); null`);
    await app.typeKeys(HUNDRED);
    await sleep(3500);
    // the room is the writer's own pick (Always day / Always night: data-room, which lands at once); the clock's own change would wait out the typing above
    await ev(`document.documentElement.setAttribute('data-room', ${J(room)}); null`);
    const picked = await press('.wz-intake-pick');
    await soft("document.querySelectorAll('.wz-tile').length === 5", 15000);
    await sleep(1500);
    return picked;
  };
  // from the press of a tile, a read every 200 ms for ms: when the layer stood, when the box stood, whether they stood together
  const watch = async (ms) => {
    const rows = []; const t0 = Date.now();
    while (Date.now() - t0 < ms) { const s = await ev(SEEN); rows.push({ t: Date.now() - t0, ...s }); await sleep(180); }
    return rows;
  };
  const sum = (rows) => ({
    splashSeen: rows.some((r) => r.splash), drawing: rows.some((r) => r.drawing),
    splashGoneAt: (() => { const seen = rows.findIndex((r) => r.splash); if (seen < 0) return null; const gone = rows.findIndex((r, i) => i > seen && !r.splash); return gone < 0 ? null : rows[gone].t; })(),
    boxFirstAt: (() => { const i = rows.findIndex((r) => r.box); return i < 0 ? null : rows[i].t; })(),
    together: rows.some((r) => r.splash && r.box),
    last: rows[rows.length - 1],
  });

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');

  for (const room of ['dark', 'light']) {
    const tag = room === 'dark' ? 'night' : 'day';
    // M1, M2, M3: Machina's pick, the run, the flash guard over it
    await toTiles(room);
    let rows = [];
    const g = await flashGuard(app, { ms: 7500, during: async () => {
      const p = await spot('.wz-tile[data-tile="machina"]');
      if (!p) return;
      await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
      rows = await watch(7000);
    } });
    const s = sum(rows);
    const early = rows.find((r) => r.t > 500) || {};
    ok(`M1 [${tag}] Machina's pick wears Machina (the room read back: ${room === 'dark' ? 'dark' : 'light'}) and its own run plays over the screen, the box not yet shown`,
      s.splashSeen && s.drawing && early.theme === 'machina' && early.room === room && !early.box, { early, splashSeen: s.splashSeen, drawing: s.drawing });
    ok(`M2 [${tag}] the run ends by itself inside 8 s and the box stands over its finished frame; the box was never on screen while the run was`,
      s.splashGoneAt !== null && s.splashGoneAt < 8000 && !!s.last && s.last.box && !s.last.splash && !s.together, { goneAt: s.splashGoneAt, boxAt: s.boxFirstAt, together: s.together, last: s.last });
    ok(`M3 [${tag}] the flash guard over the run: at most 3 turns of the light in any second, with the pictures counted`, g.pass, { worst: g.worst, turns: g.turns, range: Math.round(g.range * 1000) / 1000, pictures: g.samples, rate: g.rate });

    // M4: a key during the run
    if (room === 'dark') {
      await toTiles(room);
      const p = await spot('.wz-tile[data-tile="machina"]');
      if (p) { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); }
      await sleep(900);
      const during = await ev(SEEN);
      await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
      const after = await watch(1500);
      const sa = sum(after);
      ok('M4 [night] a key during the run skips to the finished frame at once: the layer gone and the box up inside 1.5 s', during.splash && sa.splashGoneAt !== null && sa.boxFirstAt !== null && sa.last.box && !sa.last.splash, { during, goneAt: sa.splashGoneAt, boxAt: sa.boxFirstAt, last: sa.last });
    }
  }

  // M8: a chord and an F-key during the run pass through untouched: they neither skip nor are blocked (Fable, Dec 7, 3:53 am); a plain key still skips (M4)
  await toTiles('dark');
  { const p = await spot('.wz-tile[data-tile="machina"]'); if (p) { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); } }
  await sleep(900);
  await ev("window.__seenKeys = []; window.addEventListener('keydown', (e) => window.__seenKeys.push({ key: e.key, ctrl: e.ctrlKey, prevented: e.defaultPrevented }), false); null");
  await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', modifiers: 2, key: 'k', code: 'KeyK', windowsVirtualKeyCode: 75, nativeVirtualKeyCode: 75 });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', modifiers: 2, key: 'k', code: 'KeyK', windowsVirtualKeyCode: 75, nativeVirtualKeyCode: 75 });
  await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'F6', code: 'F6', windowsVirtualKeyCode: 117, nativeVirtualKeyCode: 117 });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'F6', code: 'F6', windowsVirtualKeyCode: 117, nativeVirtualKeyCode: 117 });
  await sleep(500);
  const chord = await ev("({ keys: window.__seenKeys, splash: !!document.querySelector('.wz-intake-splash'), drawing: !!document.querySelector('.wz-intake-splash svg.wz-splash-machina') })");
  ok('M8 a chord (Ctrl+K) and an F-key (F6) during the run reach the page untouched, not prevented, and do not skip the run', chord.keys.length === 2 && chord.keys.every((k) => !k.prevented) && chord.splash && chord.drawing, chord);

  // M5: Arbor
  await toTiles('dark');
  await (async () => {
    const p = await spot('.wz-tile[data-tile="plateau"]');
    if (p) { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); }
  })();
  const arbor = await watch(2500);
  const sA = sum(arbor);
  ok('M5 Arbor\'s tile: no splash layer at any moment, the box at once, Arbor worn', !sA.splashSeen && sA.boxFirstAt !== null && sA.boxFirstAt < 1500 && sA.last.theme === 'plateau', { splashSeen: sA.splashSeen, boxAt: sA.boxFirstAt, last: sA.last });

  // M6: back to the 100-word screen after Machina
  await toTiles('dark');
  { const p = await spot('.wz-tile[data-tile="machina"]'); if (p) { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); } }
  await watch(6500);
  await ev("location.hash = '#/intake'; null");
  await soft(`!!document.querySelector('${ED}')`, 15000);
  await sleep(800);
  const back = await ev(SEEN);
  ok('M6 going back to the 100-word screen wears Arbor again', back.theme === 'plateau' && /intake/.test(back.hash), back);

  // M7: reduced motion
  await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await toTiles('dark');
  { const p = await spot('.wz-tile[data-tile="machina"]'); if (p) { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); } }
  const red = await watch(2500);
  const sR = sum(red);
  ok('M7 under reduced motion Machina\'s pick plays no run: the box at once, Machina worn', !sR.splashSeen && sR.boxFirstAt !== null && sR.boxFirstAt < 1500 && sR.last.theme === 'machina', { splashSeen: sR.splashSeen, boxAt: sR.boxFirstAt, last: sR.last });
  await app.cdp('Emulation.setEmulatedMedia', { features: [] });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nINTAKE-MACHINA-SPLASH VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nINTAKE-MACHINA-SPLASH VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
