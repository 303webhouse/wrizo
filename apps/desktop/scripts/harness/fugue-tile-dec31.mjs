// WHAT FUGUE SHOWS TO SOMEONE WHO IS NOT IN IT, AND A FIRST VISITOR'S PROFILE (Fable, Dec 31; seen by CHAT 1 on the live site at L134: the fifth tile was a black slab in every theme but its own, because its colors came with Fugue's sheets).
//   T1  in each of the other four looks its tile is two slashes on the light, with no name; under the pointer the name is there, in Fugue's own letters
//   T2  the line that says how its menus open waits while a list stands open where it would lie, and is there when that list shuts
//   T3  Your Profile opens for somebody with no Page yet, and no Page is made of it (the app's own Notes stand at every start)          T4  Fugue is one of the themes the profile can name
// RED on f83be45c6 (T1 in all four, T2, T3, T4). Run: node scripts/harness/fugue-tile-dec31.mjs (from apps/desktop; Actions or the box).
import fs from 'node:fs';
const { hand, sleep } = await import('../nomad-hand.mjs');
const THEMES = '.wz-strip-item[data-category="theme"]', OPEN = "!!document.querySelector('.wz-cascade-panel[data-visible=\"true\"]')";
const TILE = "(() => { const l = document.querySelector('.wz-theme-card-fugue .wz-fugue-plate line'), g = document.querySelector('.wz-theme-card-fugue .fg-light'), n = document.querySelector('.wz-theme-card-fugue .wz-theme-wm-fugue'), c = document.querySelector('.wz-theme-card-fugue .wz-theme-plate')?.getBoundingClientRect(); if (!l || !g || !n) return null; const s = getComputedStyle(l), r = document.querySelector('.wz-fugue-plate').getBoundingClientRect(); return { line: s.stroke, wide: s.strokeWidth, light: getComputedStyle(g).fill, name: Number(getComputedStyle(n).opacity), whole: Math.abs(r.width - c.width) < 4 && Math.abs(r.height - c.height) < 4 }; })()";
const HOW = "(() => { const e = document.querySelector('.fugue-how'); return e ? getComputedStyle(e).visibility : null; })()";
await hand('FUGUE-TILE-DEC31', 11, async (k) => {
  const { app, ev, ok } = k; await k.window(1536, 864, 1.25); await k.fresh(); await ev("localStorage.setItem('wrizo-fugue', '1'); localStorage.setItem('wrizo-fugue-knows', '1'); null"); await app.reload(); await sleep(1200);
  for (const theme of ['plateau', 'machina', 'flux', 'nomad']) {
    await k.go('zp', { theme }); await sleep(700); await k.press(THEMES, 1300); await app.mouseMove(1200, 700); await sleep(600);
    const rest = await ev(TILE); ok(`T1 [${theme}] two slashes on the light, no name`, !!rest && rest.whole && rest.wide === '2.2px' && /^rgb/.test(rest.line) && rest.light !== 'rgb(0, 0, 0)' && rest.name === 0, rest); await k.shot(`fugue-tile-${theme}`);
    const at = await k.at('.wz-theme-card-fugue'); await app.mouseMove(at[0] - 6, at[1]); await sleep(60); await app.mouseMove(...at); await sleep(1500); const under = await ev(TILE), face = await ev("[...document.fonts].some((f) => /Fugue Jost/.test(f.family) && f.status === 'loaded')");
    ok(`T1 [${theme}] under the pointer its name, in its own letters`, !!under && under.name === 1 && face, { under, face });
  }
  await ev("localStorage.removeItem('wrizo-fugue-knows'); null"); await k.go('zp', { theme: 'volant' }); await k.press(THEMES, 600); await app.waitFor("!!document.querySelector('.fugue-how')", { label: 'the line', timeout: 9000 }).catch(() => {}); const during = await ev(HOW), was = await ev(OPEN); await k.key('Escape', 'Escape', 27, 0, 900);
  // Esc is a key, and the first key takes the line away for this visit: shut the list with the mouse instead
  await k.go('zp', { theme: 'volant' }); await k.press(THEMES, 600); await app.waitFor("!!document.querySelector('.fugue-how')", { label: 'the line', timeout: 9000 }).catch(() => {}); await k.press(THEMES, 900); const after = await ev(HOW), shut = !(await ev(OPEN));
  ok('T2 the line that says how waits while Themes stands open, and is there when it is shut', was && during === 'hidden' && shut && after === 'visible', { was, during, shut, after });
  const none = "(() => { try { window.wrizoFlushNow(); } catch { /* none yet */ } return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => !(e.boxes || []).some((b) => b.systemKind)).map((e) => e.id + ' ' + (e.pageType || '') + ' ' + String(e.text || '').slice(0, 20)); })()";
  // a first visitor's browser: emptied, and the app begun again on it
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-intake', '0'); null"); await app.goto('/profile'); await app.reload(); await app.waitFor("!!document.querySelector('.wz-you')", { label: 'her profile', timeout: 12000 }).catch(() => {}); await sleep(900);
  // SUCCESSOR (FIX, Jan 1: vw1 check 7, a rail button is named by its data-category or its own door, never by the class alone). The old line:
  //> const you = await ev("({ stands: !!document.querySelector('.wz-you'), rail: !!document.querySelector('.desk-frame-strip .wz-strip-item'), at: location.hash })"), kept = await ev(none); ok('T3 with no Page yet Your Profile opens, with the rail beside it, and nothing is made', you.stands && you.rail && /profile/.test(you.at) && kept.length === 0, { you, kept }); await k.shot('profile-no-page');
  const you = await ev("({ stands: !!document.querySelector('.wz-you'), rail: !!document.querySelector('.desk-frame-strip .wz-strip-item[data-category=theme]'), at: location.hash })"), kept = await ev(none); ok('T3 with no Page yet Your Profile opens, with the rail beside it, and nothing is made', you.stands && you.rail && /profile/.test(you.at) && kept.length === 0, { you, kept }); await k.shot('profile-no-page');
  ok("T4 the profile can name Fugue among her themes", /volant: 'Fugue'/.test(fs.readFileSync('src/profile/ProfileRoom.tsx', 'utf8')));
});
