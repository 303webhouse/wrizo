// nomad-dash-skeleton-frames.mjs - frames of the owner dashboard's SKELETON (ops/dash-ui-skeleton/, made-up numbers), one screen per name, for the frames job (.github/workflows/frames.yml, "screens_file"):
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f screens=dash-s0,dash-s1,dash-s2,dash-s3,dash-s4,dash-s5,dash-s6,dash-s7 -f widths=1366 -f screens_file=apps/desktop/scripts/frames/nomad-dash-skeleton-frames.mjs
// The job's two tones are the skeleton's two themes (light = light, dark = dark). The skeleton is not part of the app, so each screen is drawn over the job's page: the screen's markup is built here
// (the same render.js and fixtures the skeleton's own page reads) and written into the page with the stylesheet. Nothing is fetched; nothing of the app is touched.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const dir = path.join(fileURLToPath(new URL('../../../../', import.meta.url)), 'ops', 'dash-ui-skeleton');
const read = (f) => readFileSync(path.join(dir, f), 'utf8');
const SCREENS = ['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7'];
const sandbox = vm.createContext({});
for (const f of ['fixtures/cells.js', ...SCREENS.map((s) => `fixtures/${s}.js`)]) vm.runInContext(read(f), sandbox);
vm.runInContext(read('render.js'), sandbox);
const css = read('style.css');

const draw = (id) => async (app, ctx) => {
  const theme = ctx.tone === 'light' ? 'light' : 'dark';
  const body = vm.runInContext(`DASH.render.view(${JSON.stringify(id)}, ${JSON.stringify(theme)})`, sandbox);
  const html = `<!doctype html><html lang="en" data-theme="${theme}"><head><meta charset="utf-8"><title>skeleton ${id}</title><style>${css}</style></head><body><div id="root">${body}</div></body></html>`;
  await app.evalJs(`document.open(); document.write(${JSON.stringify(html)}); document.close(); 1`);
  await sleep(600);
  const seen = await app.evalJs(`(() => { const r = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; };
    const main = r('.content') || r('.signin-card'), rib = r('.ribbon');
    return { theme: document.documentElement.getAttribute('data-theme'), size: [innerWidth, innerHeight], docHeight: document.documentElement.scrollHeight, docWidth: document.documentElement.scrollWidth,
      ribbon: !!rib, ink: getComputedStyle(document.body).color, room: getComputedStyle(document.body).backgroundColor, content: main ? [Math.round(main.left), Math.round(main.top), Math.round(main.width), Math.round(main.height)] : null }; })()`);
  console.log(`dash-${id}`, ctx.tone, JSON.stringify(seen));
  if (!seen.ribbon || seen.theme !== theme) throw new Error(`the skeleton's ${id} did not draw as ${theme}`);
};

export default Object.fromEntries(SCREENS.map((s) => [`dash-${s}`, draw(s)]));
