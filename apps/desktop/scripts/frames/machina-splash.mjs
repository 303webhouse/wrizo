// MACHINA'S SPLASH LOOP (splash-dec5.md §5) held at six moments of the run, in the day room and the night room:
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<branch> -f themes=machina -f widths=1366 -f tones=dark -f screens_file=apps/desktop/scripts/frames/machina-splash.mjs
//     -f screens=night-1-reached,night-2-held,night-3-deleted,night-4-drawing,night-5-arrived,night-6-closed,day-1-reached,day-2-held,day-3-deleted,day-4-drawing,day-5-arrived,day-6-closed
// A moment is held by dropping every timer the app asks for beyond that point (the run is nothing but timers from its start); the half-drawn bracket is its own transition paused half-way.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const UNITS = "document.querySelectorAll('.wz-splash .ma-unit.on').length";
const MOMENTS = {
  '1-reached': { stop: 1700, until: `${UNITS} === 13` },
  '2-held': { stop: 1950, until: "!!document.querySelector('.wz-splash .ma-notch.dim')" },
  '3-deleted': { stop: 2500, first: `${UNITS} === 13`, until: `${UNITS} === 11 && !document.querySelector('.wz-splash .ma-notch.dim')` },
  '4-drawing': { stop: 2700, until: "!!document.querySelector('.wz-splash .ma-loop.on')", pause: 340 },
  '5-arrived': { stop: 3300, until: "!!document.querySelector('.wz-splash .ma-loop.arrived')" },
  '6-closed': { stop: 3400, until: "!!document.querySelector('.wz-splash .ma-strip.closed')" },
};

const shoot = (room, m) => {
  const fn = async (app) => {
    await app.evalJs("history.replaceState(null, '', '/?reorg=1#/'); null");
    await app.reload();
    await app.waitFor("!!window.wrizoPrefs && !!document.documentElement.getAttribute('data-machina2-room')", { label: 'the app up, to hear the room pick', timeout: 15000 });
    await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}')`);
    await app.waitFor(`window.wrizoPrefs.pref('room')?.value === '${room}'`, { label: 'the room pick saved', timeout: 5000 });
    await app.evalJs('sessionStorage.clear()');
    const added = await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { const st = window.setTimeout.bind(window); window.setTimeout = (f, d, ...a) => (typeof d === 'number' && d > ${m.stop} ? 0 : st(f, d, ...a)); })();` });
    try {
      await app.reload();
      await app.waitFor("!!document.querySelector('.wz-splash .wz-splash-machina')", { label: 'the Machina splash', timeout: 15000 });
      if (m.first) await app.waitFor(m.first, { label: 'the furthest point', timeout: 15000 });
      await app.waitFor(m.until, { label: 'the moment', timeout: 15000 });
      if (m.pause) await app.evalJs(`document.getAnimations().forEach((a) => { a.pause(); a.currentTime = ${m.pause}; }); null`);
      else await sleep(700);
      const worn = await app.evalJs("document.documentElement.getAttribute('data-machina2-room')");
      if (worn !== room) throw new Error(`the page wears the ${worn} room, not ${room}`);
      if (!(await app.evalJs("!!document.querySelector('.wz-splash .wz-splash-machina')"))) throw new Error('the splash left before the frame');
    } finally {
      await app.cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: added.identifier });
    }
  };
  fn.liveSplash = true;
  return fn;
};

export default Object.fromEntries(
  [['night', 'dark'], ['day', 'light']].flatMap(([name, room]) => Object.entries(MOMENTS).map(([k, m]) => [`${name}-${k}`, shoot(room, m)])),
);
