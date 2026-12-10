// FLUX'S SPLASH v6.4, as frames (FIX; Fable, Dec 9, 4:24 pm). Held with the splash's own seek seam on the front door (the frames job refuses a frame with the splash on screen; the drawing there is the same one):
//   v64-opening-glitch   0.25 s: the faint glitch as it opens
//   v64-run              3.86 s: the boxes' new names, N.01 · SOURCE, the current in IDEAS, the doors typed
//   v64-rest             at rest: [ LAUNCH ] and [ RELOAD ]
//   v64-door-glitch      6.84 s: LAUNCH's word switching
//   v64-rest-glitch      12 s: the see-through lines
//   v64-signed-in        at rest, signed in
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=flux -f tones=dark -f widths=1366,1920 \
//      -f screens_file=apps/desktop/scripts/frames/flux-splash-v64.mjs -f screens=v64-opening-glitch,v64-run,v64-rest,v64-door-glitch,v64-rest-glitch,v64-signed-in
// A frame is a LOOK (a PNG a person reads), never a verdict.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LIVE = "(() => { const d = document.querySelector('.wz-flux5 [data-flux-door=compose]'); return !!d && !d.hasAttribute('data-wait'); })()";

const held = (ms, { anon = true } = {}) => async (app) => {
  process.env.WS_ANON = anon ? '1' : '0';
  await app.evalJs("history.replaceState(null, '', '/?flux3=1&reorg=1#/'); null");
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await app.waitFor(LIVE, { label: 'the doors', timeout: 15000 });
  await app.evalJs(`window.wrizoFluxSplash.seek(${ms}); null`);
  await sleep(400);
};

export default {
  'v64-opening-glitch': held(250),
  'v64-run': held(3855),
  'v64-rest': held(7401),
  'v64-door-glitch': held(6840),
  'v64-rest-glitch': held(12000),
  'v64-signed-in': held(7401, { anon: false }),
};
