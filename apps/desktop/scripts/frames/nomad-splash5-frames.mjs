// nomad-splash5-frames.mjs - NOMAD'S splash "Braid" v5.1 and her front door, for the frames job (.github/workflows/frames.yml, "screens_file"): partway through the run, the finished frame, the front door with
// the pointer on each glyph, signed in, the sign-in panel over the finished picture; and the run, the rest and a pressed-for name on a 390 x 844 phone.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f screens=nomad-run,nomad-rest,nomad-door,nomad-hover-start,nomad-hover-resume,nomad-door-in,nomad-signin,nomad-run-phone,nomad-rest-phone,nomad-door-phone,nomad-tab-phone -f widths=1366 -f screens_file=apps/desktop/scripts/frames/nomad-splash5-frames.mjs
// The job's two tones are Nomad's two rooms (light = day, dark = night). The job knows only wide windows, so a phone screen sizes the window itself. The splash is held up by the app's own test seam so the
// picture can be taken; the theme and room worn, and the doors' press areas in screen px, are read back and printed.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const READ = `({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), splash: !!document.querySelector('.wz-splash'), size: [innerWidth, innerHeight],
  doors: [...document.querySelectorAll('.nomad-front [data-nomad-door] .hit')].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }) })`;
const said = async (app, ctx, name) => console.log(name, ctx.tone, ctx.width, JSON.stringify(await app.evalJs(READ)));
const PHONE = [390, 844], WIDE = [1366, 768];

// signed out unless a screen asks otherwise (the harness double signs every boot in unless WS_ANON=1)
async function boot(app, ctx, { hold = false, signedIn = false, size = WIDE } = {}) {
  process.env.WS_FLOURISH = '1';
  if (signedIn) delete process.env.WS_ANON; else process.env.WS_ANON = '1';
  const room = ctx.tone === 'light' ? 'light' : 'dark';
  await app.emulateDpr(1, ...size);
  await app.evalJs("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.removeItem('wrizo-splash-force-not-ready'); history.replaceState(null, '', '/?nomad=1#/');");
  await app.reload();
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'no splash', timeout: 20000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}')`);
  await sleep(1800);
  if (hold) await app.evalJs("localStorage.setItem('wrizo-splash-force-not-ready', '1')");
  await app.reload();
}
async function splash(app, ctx, wait, name, size) {
  await boot(app, ctx, { hold: true, size });
  await waitSoft(app, "!!document.querySelector('.wz-splash .wz-nomad-splash')", { label: 'the splash', timeout: 8000 });
  await sleep(wait);
  await said(app, ctx, name);
}
async function front(app, ctx, opts) {
  await boot(app, ctx, opts);
  await waitSoft(app, "!document.querySelector('.wz-splash') && !!document.querySelector('.nomad-front [data-nomad-door] button.hit:not([disabled])')", { label: 'the front door', timeout: 20000 });
  await sleep(900);
}
const centre = (app, id) => app.evalJs(`(() => { const r = document.querySelector('.nomad-front [data-nomad-door="${id}"] .hit').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
const door = (name, opts) => async (app, ctx) => { await front(app, ctx, opts); await said(app, ctx, name); };
const hover = (name, id) => async (app, ctx) => {
  await front(app, ctx);
  const p = await centre(app, id);
  await app.mouseMove(p.x, p.y); await sleep(400);
  await said(app, ctx, name);
};
async function signin(app, ctx) {
  await front(app, ctx);
  const p = await centre(app, 'signin');
  await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(60); await app.mouseUp(p.x, p.y);
  await sleep(1200);
  await said(app, ctx, 'nomad-signin');
}
// the keyboard's way to a door's name, on the phone's size (no pointer to rest on it there)
async function tabPhone(app, ctx) {
  await front(app, ctx, { size: PHONE });
  for (let i = 0; i < 6 && !(await app.evalJs("!!(document.activeElement && document.activeElement.closest('[data-nomad-door]'))")); i += 1) { await app.key('Tab'); await sleep(120); }
  await sleep(400);
  await said(app, ctx, 'nomad-tab-phone');
}

// the run and rest screens ARE the opening splash: ci-frames refuses a frame with it on screen unless the screen says so
const live = (wait, name, size) => Object.assign((app, ctx) => splash(app, ctx, wait, name, size), { liveSplash: true });
export default {
  'nomad-run': live(1700, 'nomad-run', WIDE), 'nomad-rest': live(5200, 'nomad-rest', WIDE), 'nomad-door': door('nomad-door'), 'nomad-hover-start': hover('nomad-hover-start', 'write'), 'nomad-hover-resume': hover('nomad-hover-resume', 'signin'),
  'nomad-door-in': door('nomad-door-in', { signedIn: true }), 'nomad-signin': signin,
  'nomad-run-phone': live(1700, 'nomad-run-phone', PHONE), 'nomad-rest-phone': live(5200, 'nomad-rest-phone', PHONE), 'nomad-door-phone': door('nomad-door-phone', { size: PHONE }), 'nomad-tab-phone': tabPhone,
};
