// THE FRONT MENU'S TEXT TAB, TODAY BESIDE THE PARKED ITEMS BEHIND ?textv2=1 (POLISH, Dec 13; Fable's orders 3:01 am step 6, 10:32 am (c)). Frames only; the JSON is the foot's position (pinned = its bottom is the panel's bottom with both folds open).
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau,machina,flux -f widths=1366 -f tones=light -f screens_file=apps/desktop/scripts/frames/text-v2-dec13.mjs -f screens=v2-today,v2-on,v2-more,v2-setup,v2-pinned
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { boot, click, sleep } from './type-audit-dec13.mjs';

const argv = process.argv;
const OUT = path.resolve(argv.includes('--out') ? argv[argv.indexOf('--out') + 1] : 'frames-out');

async function open(app, ctx, query) {
  const th = ctx.theme || 'plateau'; const w = ctx.width || 1366;
  await boot(app, th, '/page/ta-1', query, w);
  await app.evalJs("localStorage.setItem('wrizo-mode-page-ta-1', 'drafting'); null");
  await app.reload(); await sleep(1800);
  await click(app, '.wz-sliver-grip', 1200);
  return { th, w };
}
const POS = `(() => { const p = document.querySelector('.wz-sliver-panel'); const f = document.querySelector('.wz-sliver-panel .wz-sliver-instruments'); const b = document.querySelector('.wz-sliver-panel .wz-drawer-body');
  const rr = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height) }; };
  return { panel: rr(p), foot: rr(f), body: rr(b), bodyScroll: b ? { sh: b.scrollHeight, ch: b.clientHeight } : null, lit: !!document.querySelector('[data-v2-lit]'), setup: !!document.querySelector('[data-v2-setup]') }; })()`;
const save = async (app, th, w, name) => { const j = await app.evalJs(POS); mkdirSync(OUT, { recursive: true }); writeFileSync(path.join(OUT, `v2-${name}-${th}-${w}.json`), JSON.stringify({ theme: th, width: w, name, ...j })); console.log(`V2 ${name} ${th} ${w} ${JSON.stringify(j)}`); };
const folds = async (app) => { await click(app, '[data-text-fold="more"]', 700); await click(app, '[data-text-fold="symbols"]', 700); };
export default {
  'v2-today': async (app, ctx) => { const { th, w } = await open(app, ctx, ''); await save(app, th, w, 'today'); },
  'v2-on': async (app, ctx) => { const { th, w } = await open(app, ctx, '&textv2=1'); await save(app, th, w, 'on'); },
  'v2-more': async (app, ctx) => { const { th, w } = await open(app, ctx, '&textv2=1'); await click(app, '[data-text-fold="more"]', 800); await save(app, th, w, 'more'); },
  'v2-setup': async (app, ctx) => { const { th, w } = await open(app, ctx, '&textv2=1'); await click(app, '[data-v2-setup]', 900); await save(app, th, w, 'setup'); },
  'v2-pinned': async (app, ctx) => { const { th, w } = await open(app, ctx, '&textv2=1'); await folds(app); await save(app, th, w, 'pinned'); },
  'v2-style': async (app, ctx) => { const { th, w } = await open(app, ctx, '&textv2=1'); await click(app, '[data-v2-style]', 800); await save(app, th, w, 'style'); },
  'v2-today-folds': async (app, ctx) => { const { th, w } = await open(app, ctx, ''); await folds(app); await save(app, th, w, 'today-folds'); },
};
