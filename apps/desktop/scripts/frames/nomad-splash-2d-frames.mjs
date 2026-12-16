// nomad-splash-2d-frames.mjs - FRAMES of Nomad's splash as built to plan 2d (Nick, Dec 16), for his eye and Fable's read. Night and day are the job's two tones (light = day, dark = night).
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f screens=splash-warm,splash-walk,splash-arrive,front-door,front-door-hover,front-door-nick -f widths=1366 -f screens_file=apps/desktop/scripts/frames/nomad-splash-2d-frames.mjs
//   splash-walk      the run held about 3 s in: the path on its way up the dune
//   splash-arrive    the run held about 5.6 s in: Final Draft reached, the tagline drawn, the doors blowing in
//   front-door       the finished frame on the front door
//   front-door-hover the pointer on the first door: its hover word
//   front-door-nick  the front door in Nick's window, 2044 x 998
// Not for any train.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };

// a device wearing Nomad in the tone's room; `hold` keeps the next load's splash up, `size` is the window
async function wear(app, ctx, { hold = false, size = [1366, 768] } = {}) {
  process.env.WS_FLOURISH = '1';
  process.env.WS_ANON = '1';
  const room = ctx.tone === 'light' ? 'light' : 'dark';
  await app.emulateDpr(1, size[0], size[1]);
  await app.evalJs("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.removeItem('wrizo-splash-force-not-ready'); history.replaceState(null, '', '/?nomad=1#/');");
  await app.reload();
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'no splash', timeout: 20000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}')`);
  await sleep(1800);
  if (hold) await app.evalJs("localStorage.setItem('wrizo-splash-force-not-ready', '1')");
  await app.reload();
  return room;
}
const say = async (app, name, ctx, extra = {}) => {
  const seen = await app.evalJs(`JSON.stringify({ room: document.documentElement.getAttribute('data-nomad-room'), splash: !!document.querySelector('.wz-splash .wz-nomad-splash'),
    front: !!document.querySelector('.nomad-front .wz-nomad-splash'), stages: document.querySelectorAll('.wz-nomad-splash .stage').length, w: innerWidth, h: innerHeight })`);
  console.log(name, ctx.tone, seen, JSON.stringify(extra));
};

// the run, held at `ms` from its start: the job will not photograph the opening splash itself, so the front door's own drawing (the same one, finished) is set running again and stopped there
const held = (ms, name) => async (app, ctx) => {
  const room = await wear(app, ctx);
  const up = await waitSoft(app, "!document.querySelector('.wz-splash') && !!document.querySelector('.nomad-front svg.wz-nomad-splash.still') && document.documentElement.getAttribute('data-nomad-room') === '" + room + "'", { label: 'the front door', timeout: 25000 });
  await app.evalJs(`(() => { const s = document.querySelector('.nomad-front svg.wz-nomad-splash'); s.classList.remove('still'); s.getBoundingClientRect();
    s.getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = ${ms}; }); })()`);
  await sleep(300);
  await say(app, name, ctx, { up });
};
const front = (size, hover) => async (app, ctx) => {
  const room = await wear(app, ctx, { size });
  const up = await waitSoft(app, "!document.querySelector('.wz-splash') && !!document.querySelector('.nomad-front [data-nomad-door] button.hit:not([disabled])') && document.documentElement.getAttribute('data-nomad-room') === '" + room + "'", { label: 'the front door', timeout: 25000 });
  await sleep(1200);
  if (hover) {
    const pt = await app.evalJs("(() => { const b = document.querySelector('.nomad-front [data-nomad-door=write] button.hit'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
    if (pt) { await app.mouseMove(pt.x, pt.y); await sleep(400); }
  }
  await say(app, hover ? 'front-door-hover' : 'front-door', ctx, { up });
};

export default {
  // the job's first screen has not always reached the front door: one that only warms it goes first
  'splash-warm': async (app, ctx) => { try { await front([1366, 768], false)(app, ctx); } catch (e) { console.log('warm: ' + e.message); } },
  'splash-walk': held(3000, 'splash-walk'),
  'splash-arrive': held(5600, 'splash-arrive'),
  'front-door': front([1366, 768], false),
  'front-door-hover': front([1366, 768], true),
  'front-door-nick': front([2044, 998], false),
};
