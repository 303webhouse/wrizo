// THE TEXT TAB'S SECOND PASS (?textv2=1) AND THE TYPE SCALE, FROM THE REAL BUILD (POLISH, Dec 15). Frames only, never merge; the JSON beside each frame is the menu's measured inside width and its column mode.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { boot, click, sleep } from './type-audit-dec13.mjs';

const argv = process.argv;
const OUT = path.resolve(argv.includes('--out') ? argv[argv.indexOf('--out') + 1] : 'frames-out');
async function open(app, ctx, query, grip = '.wz-sliver-grip') {
  const th = ctx.theme || 'plateau'; const w = ctx.width || 1366;
  await boot(app, th, '/page/ta-1', query, w);
  await app.evalJs("localStorage.setItem('wrizo-mode-page-ta-1', 'drafting'); null");
  await app.reload(); await sleep(1800);
  if (await app.evalJs(`document.querySelector(${JSON.stringify(grip)})?.parentElement?.getAttribute('data-open') !== 'true'`)) await click(app, grip, 1200);
  return { th, w };
}
const POS = `(() => { const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; }; const b = document.querySelector('.wz-sliver-panel .wz-sliver-body'); const cs = b ? getComputedStyle(b) : null;
  return { panel: r(document.querySelector('.wz-sliver-panel')), inside: b ? Math.round(b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) : null, mode: b && b.getAttribute('data-v2'), page: r(document.querySelector('.mode-page')), foot: r(document.querySelector('.wz-sliver-instruments')), counts: [...document.querySelectorAll('.wz-pagecount')].map(r), pageIcons: [...document.querySelectorAll('[data-v2-icons=page]')].map(r) }; })()`;
const save = async (app, th, w, name) => { const j = await app.evalJs(POS); mkdirSync(OUT, { recursive: true }); writeFileSync(path.join(OUT, `p2-${name}-${th}-${w}.json`), JSON.stringify({ theme: th, width: w, name, ...j })); console.log(`P2 ${name} ${th} ${w} ${JSON.stringify(j)}`); };
const folds = async (app) => { for (const k of ['more', 'tags']) await click(app, `[data-text-fold="${k}"]`, 500); };
export default {
  'p2-today': async (app, ctx) => { const { th, w } = await open(app, ctx, ''); await save(app, th, w, 'today'); },
  'p2-closed': async (app, ctx) => { const { th, w } = await open(app, ctx, '&textv2=1'); await save(app, th, w, 'closed'); },
  'p2-open': async (app, ctx) => { const { th, w } = await open(app, ctx, '&textv2=1'); await folds(app); await save(app, th, w, 'open'); },
  'p2-page': async (app, ctx) => { const { th, w } = await open(app, ctx, '&textv2=1&texticons=page'); await save(app, th, w, 'page'); },
  'p2-wire': async (app, ctx) => { const th = ctx.theme || 'flux'; const w = ctx.width || 1366; await boot(app, th, '/page/ta-1', '&textv2=1&texticons=page', w); await app.evalJs("localStorage.setItem('wrizo-mode-page-ta-1', 'journal'); null"); await app.reload(); await sleep(2500); await save(app, th, w, 'wire'); },
  'sc-front': async (app, ctx) => { const { th, w } = await open(app, ctx, ''); await save(app, th, w, 'sc-front'); },
  'sc-back': async (app, ctx) => { const { th, w } = await open(app, ctx, '', '.wz-tutor-grip'); await save(app, th, w, 'sc-back'); },
};
