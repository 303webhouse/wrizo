// nomad-splash4-frames.mjs - NOMAD'S splash "Braid" v4 and her front door, for the frames job (.github/workflows/frames.yml, "screens_file"): partway through the run, the finished frame, the front door with
// the pointer on Write, and the sign-in panel over the finished picture.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f screens=nomad-run,nomad-rest,nomad-door,nomad-signin,nomad-door-in -f widths=1366,1920 -f screens_file=apps/desktop/scripts/frames/nomad-splash4-frames.mjs
// The job's two tones are Nomad's two rooms (light = day, dark = night). The splash is held up by the app's own test seam so the picture can be taken; the theme and room worn are read back and printed.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const READ = "({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), splash: !!document.querySelector('.wz-splash'), doors: document.querySelectorAll('[data-nomad-door]').length })";
const said = async (app, ctx, name) => console.log(name, ctx.tone, ctx.width, JSON.stringify(await app.evalJs(READ)));

// signed out unless a screen asks otherwise (the harness double signs every boot in unless WS_ANON=1)
async function boot(app, ctx, hold, signedIn = false) {
  process.env.WS_FLOURISH = '1';
  if (signedIn) delete process.env.WS_ANON; else process.env.WS_ANON = '1';
  const room = ctx.tone === 'light' ? 'light' : 'dark';
  await app.evalJs("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.removeItem('wrizo-splash-force-not-ready'); history.replaceState(null, '', '/?nomad=1#/');");
  await app.reload();
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'no splash', timeout: 20000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}')`);
  await sleep(1800);
  if (hold) await app.evalJs("localStorage.setItem('wrizo-splash-force-not-ready', '1')");
  await app.reload();
}
async function splash(app, ctx, wait, name) {
  await boot(app, ctx, true);
  await waitSoft(app, "!!document.querySelector('.wz-splash .wz-nomad-splash')", { label: 'the splash', timeout: 8000 });
  await sleep(wait);
  await said(app, ctx, name);
}
async function front(app, ctx, signedIn) {
  await boot(app, ctx, false, signedIn);
  await waitSoft(app, "!document.querySelector('.wz-splash') && !!document.querySelector('.nomad-front [data-nomad-door] button.hit:not([disabled])')", { label: 'the front door', timeout: 20000 });
  await sleep(900);
}
const centre = (app, id) => app.evalJs(`(() => { const r = document.querySelector('.nomad-front [data-nomad-door="${id}"] .hit').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
async function door(app, ctx) {
  await front(app, ctx);
  const p = await centre(app, 'write');
  await app.mouseMove(p.x, p.y); await sleep(300);
  await said(app, ctx, 'nomad-door');
}
async function signin(app, ctx) {
  await front(app, ctx);
  const p = await centre(app, 'signin');
  await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(60); await app.mouseUp(p.x, p.y);
  await sleep(1200);
  await said(app, ctx, 'nomad-signin');
}
async function doorIn(app, ctx) {
  await front(app, ctx, true);
  await said(app, ctx, 'nomad-door-in');
}

// the first two ARE the opening splash: ci-frames refuses a frame with it on screen unless the screen says so
const live = (wait, name) => Object.assign((app, ctx) => splash(app, ctx, wait, name), { liveSplash: true });
export default { 'nomad-run': live(1700, 'nomad-run'), 'nomad-rest': live(5200, 'nomad-rest'), 'nomad-door': door, 'nomad-signin': signin, 'nomad-door-in': doorIn };
