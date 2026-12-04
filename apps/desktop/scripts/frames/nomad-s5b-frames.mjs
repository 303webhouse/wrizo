// nomad-s5b-frames.mjs - NOMAD S5b's screens for the frames job (.github/workflows/frames.yml, "screens_file"): the splash partway through its run and finished, by day and by night.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=nomad/s5-splash -f themes=machina -f screens=nomad-splash-mid,nomad-splash-done -f widths=1366,1920 -f screens_file=apps/desktop/scripts/frames/nomad-s5b-frames.mjs
// The job's two tones are Nomad's two rooms (light = day, dark = night). The splash is held up to its ceiling by the app's own test seam so the picture can be taken.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };

async function splash(app, ctx, wait) {
  process.env.WS_FLOURISH = '1';
  const room = ctx.tone === 'light' ? 'light' : 'dark';
  await app.evalJs("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.removeItem('wrizo-splash-force-not-ready'); history.replaceState(null, '', '/?nomad=1#/');");
  await app.reload();
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'no splash', timeout: 20000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}')`);
  await sleep(1800);
  await app.evalJs("localStorage.setItem('wrizo-splash-force-not-ready', '1')");
  await app.reload();
  await waitSoft(app, "!!document.querySelector('.wz-splash .wz-nomad-splash')", { label: 'the splash', timeout: 8000 });
  await sleep(wait);
  console.log('splash', wait, ctx.tone, JSON.stringify(await app.evalJs("({ art: !!document.querySelector('.wz-nomad-splash'), still: !!document.querySelector('.wz-nomad-splash.still'), room: document.documentElement.getAttribute('data-nomad-room') })")));
}

// these screens ARE the opening splash: ci-frames refuses a frame with it on screen unless the screen says so
const live = (wait) => Object.assign((app, ctx) => splash(app, ctx, wait), { liveSplash: true });
export default { 'nomad-splash-mid': live(1300), 'nomad-splash-done': live(3700) };
