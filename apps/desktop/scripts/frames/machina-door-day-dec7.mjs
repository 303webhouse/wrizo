// ON MAIN (side branch, never merged; FIX, Dec 7; Fable, 3:53 am: "one frame on main of Machina's front door by day with the sign-in pop-out open: is the ground behind the box the ember scene there too?"):
//   gh workflow run frames.yml -R 303webhouse/wrizo --ref ci/actions-harness -f ref=<this branch> -f themes=machina -f widths=1366 -f tones=dark -f screens_file=apps/desktop/scripts/frames/machina-door-day-dec7.mjs -f screens=main-day,main-night
// Signed out, the front door (production's flags), the room set (machina2Clock), "Log in" pressed by a real pointer, the sign-in pop-out standing, as popout-blur.mjs's machina-blur does by night.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (room) => async (app) => {
  process.env.WS_ANON = '1';
  await app.evalJs("localStorage.setItem('wrizo-theme', 'machina'); sessionStorage.clear(); history.replaceState(null, '', '/#/'); null");
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.wz-arrival')", { label: 'the front door', timeout: 25000 });
  await app.waitFor("typeof window.machina2Clock === 'function'", { label: 'the room clock', timeout: 10000 });
  await app.evalJs(`window.machina2Clock('${room === 'day' ? '12:00' : '23:00'}'); null`);
  await app.waitFor(`document.documentElement.getAttribute('data-machina2-room') === '${room === 'day' ? 'light' : 'dark'}'`, { label: `the ${room} room`, timeout: 8000 });
  const open = await app.evalJs("document.querySelector('.wz-popout')?.getAttribute('data-popout') === 'signin'");
  if (!open) {
    await app.waitFor("!!document.querySelector('button.wz-arrival-signin')", { label: 'the Log in door', timeout: 15000 });
    await sleep(1500);
    const p = await app.evalJs("(() => { const e = document.querySelector('button.wz-arrival-signin'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()");
    if (!p) throw new Error('no Log in door');
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
  }
  await app.waitFor("document.querySelector('.wz-popout')?.getAttribute('data-popout') === 'signin'", { label: 'the sign-in face', timeout: 10000 });
  await app.mouseMove(5, 760);
  await sleep(1200);
};
export default { 'main-day': shot('day'), 'main-night': shot('night') };
