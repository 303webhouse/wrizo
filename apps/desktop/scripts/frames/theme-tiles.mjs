// THE FIVE THEME TILES (VISUAL-B, Dec 6; Fable, Dec 6, 2:52 am: "with frames for me before you name it"), the preview page #/intake/tiles (behind ?intake=1), signed out. Not in the suite:
//   gh workflow run frames.yml -R 303webhouse/wrizo --ref ci/actions-harness -f ref=<branch> -f themes=plateau -f widths=1366 -f tones=dark -f screens_file=apps/desktop/scripts/frames/theme-tiles.mjs
//     -f screens=rest,rest-1024,touch-1024,arbor-1,arbor-2,arbor-3,machina-1,machina-2,machina-3,flux-1,flux-2,flux-3,nomad-1,nomad-2,nomad-3,fugue-1,fugue-2,fugue-3
//   rest / rest-1024 / touch-1024    the row at rest at 1366, the same at 1024 (three over two), and 1024 on a touch screen (counts always shown)
//   <tile>-1 .. -3                   the real pointer on the tile, about 1.0 s, 2.0 s and 3.6 s into its play (Fugue: its name and glow build, and it holds)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);

const open = async (app, w = 1366) => {
  await app.emulateDpr(1, w, 768);
  // the camera's browser is kept between screens: a touch screen set by 'touch-1024' stayed on for every screen after it and held the play still (Fable, Dec 6, 4:55 am), so each screen starts on a fine pointer
  await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1&arbor2room=night#/intake/tiles'); null");
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash') && document.querySelectorAll('.wz-tiles .wz-tile').length === 5", { label: 'the five tiles', timeout: 30000 });
  await sleep(1800);
  await app.mouseMove(5, 760);
};
const centre = (id) => `(() => { const r = document.querySelector('.wz-tiles .wz-tile[data-tile="${id}"] .wz-tile-pic').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`;
const play = (id, ms) => async (app) => {
  await open(app);
  const p = await app.evalJs(centre(id));
  await app.mouseMove(p.x - 14, p.y - 10);
  await app.mouseMove(p.x, p.y);
  await sleep(ms);
};

// Flux's bursts are 90 to 140 ms long, too short to catch with a timer: these screens take the page's clock into their own hands (performance.now and the frame callbacks' time), start the play at a
// fixed T0, then set the clock to T0 + the burst's own time, so each frame lands in one burst: flip 500-620, colour split 1100-1240, tear 1700-1790, code 2300-2480, scanline 3000-3500, brass 3500-4600 (ms into the play)
const burst = (ms) => async (app) => {
  await open(app);
  await app.evalJs("(() => { window.__T = 1000000; performance.now = () => window.__T; const raw = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (cb) => raw(() => cb(window.__T)); return true; })()");
  const p = await app.evalJs(centre('flux'));
  await app.mouseMove(p.x - 14, p.y - 10);
  await app.mouseMove(p.x, p.y);
  await sleep(300);
  await app.evalJs(`window.__T = 1000000 + ${ms}; true`);
  await sleep(250);
};

export default {
  'flux-flip': burst(560), 'flux-split': burst(1170), 'flux-tear': burst(1740), 'flux-code': burst(2350), 'flux-scan': burst(3250), 'flux-brass': burst(3900),
  rest: async (app) => { await open(app); await sleep(300); },
  'rest-1024': async (app) => { await open(app, 1024); await sleep(300); },
  'touch-1024': async (app) => {
    await open(app, 1024);
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await app.waitFor("matchMedia('(hover: none) and (pointer: coarse)').matches", { label: 'a touch screen', timeout: 8000 });
    await sleep(900);
  },
  'arbor-1': play('plateau', 1000), 'arbor-2': play('plateau', 2000), 'arbor-3': play('plateau', 3600),
  'machina-1': play('machina', 1000), 'machina-2': play('machina', 2000), 'machina-3': play('machina', 3600),
  'flux-1': play('flux', 1000), 'flux-2': play('flux', 2000), 'flux-3': play('flux', 3600),
  'nomad-1': play('nomad', 1000), 'nomad-2': play('nomad', 2000), 'nomad-3': play('nomad', 3600),
  'fugue-1': play('volant', 1000), 'fugue-2': play('volant', 2000), 'fugue-3': play('volant', 3600),
};
