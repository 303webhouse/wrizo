// THE FLASH GUARD (FIX; Fable, Dec 5, 6:10 pm: the screen-picture flash measure, lifted into scripts/lib so every splash and pulse can run it). Lifted from flux-zoom1.mjs's ZFL: the screen is
// photographed again and again while something plays, each picture's mean light is read, and a CHANGE is the light turning round (brighter to darker, or back) by a step worth counting. No second may
// hold more than three of them. It reads the pixels a person sees, so it does not care how the effect is made.
//
//   const r = await flashGuard(app, { ms: 2600, during: async () => { ... } });
//   r.worst    the most turns in any one second      r.pass   r.worst <= 3 AND enough pictures were taken to have seen them
//   r.range    the light's whole span, 0..1          r.rate   pictures a second (a slow machine that cannot see 6 a second fails rather than passing blind)
const MAX_TURNS = 3;
const MIN_RATE = 6;

// in the page: the mean relative light (0..1) of a rectangle of a JPEG screenshot
const MEAN = `(async (b64, r) => {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const img = await createImageBitmap(new Blob([bytes], { type: 'image/jpeg' }));
  const c = new OffscreenCanvas(96, 54), g = c.getContext('2d', { willReadFrequently: true });
  const sx = r ? r.x : 0, sy = r ? r.y : 0, sw = r ? r.w : img.width, sh = r ? r.h : img.height;
  g.drawImage(img, sx, sy, sw, sh, 0, 0, 96, 54);
  const d = g.getImageData(0, 0, 96, 54).data;
  let sum = 0;
  for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
  return sum / (d.length / 4) / 255;
})`;

export function turnsOf(samples) {
  const values = samples.map((s) => s[1]);
  const range = values.length ? Math.max(...values) - Math.min(...values) : 0;
  // a step worth counting: 15% of the light's own span, never less than 0.75% of full scale (the pictures' own noise)
  const step = 0.15 * Math.max(range, 0.05);
  let dir = 0;
  const turns = [];
  for (let i = 1; i < samples.length; i += 1) {
    const d = samples[i][1] - samples[i - 1][1];
    if (Math.abs(d) > step) {
      const next = Math.sign(d);
      if (dir !== 0 && next !== dir) turns.push(samples[i][0]);
      dir = next;
    }
  }
  const worst = turns.length ? Math.max(...turns.map((t) => turns.filter((u) => u >= t && u < t + 1000).length)) : 0;
  return { range, worst, turns: turns.length };
}

export async function flashGuard(app, { ms, rect = null, during = null }) {
  const samples = [];
  let done = false;
  const started = Date.now();
  const play = during ? Promise.resolve().then(during) : Promise.resolve();
  while (!done) {
    const at = Date.now();
    const shot = await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 50 });
    samples.push([at, await app.evalJs(`${MEAN}(${JSON.stringify(shot.data)}, ${JSON.stringify(rect)})`)]);
    done = Date.now() - started >= ms;
  }
  await play;
  const read = turnsOf(samples);
  const rate = samples.length / ((Date.now() - started) / 1000);
  return { ...read, samples: samples.length, rate: Math.round(rate * 10) / 10, pass: read.worst <= MAX_TURNS && rate >= MIN_RATE };
}
