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
const RIGHT = `(() => { const ed = document.querySelector('.forward-only-editor'); if (!ed) return 'no-editor'; ed.focus();
  const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const m = n.data.match(/^\\s*\\S+\\s+\\S+\\s+\\S+/); if (!m) continue; const r = document.createRange(); r.setStart(n, 0); r.setEnd(n, m[0].length); const b = r.getClientRects()[0]; if (!b || b.top < 0 || b.top > innerHeight - 160) continue; const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    ed.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: b.left + 30, clientY: b.top + b.height / 2, button: 2 })); return 'asked'; }
  return 'no-words'; })()`;
export default {
  'p3-closed': async (app, ctx) => { const { th, w } = await open(app, ctx, '&textv2=1'); await save(app, th, w, 'p3-closed'); },
  'p3-open': async (app, ctx) => { const { th, w } = await open(app, ctx, '&textv2=1'); await folds(app); await save(app, th, w, 'p3-open'); },
  'p3-right': async (app, ctx) => { const th = ctx.theme || 'plateau'; const w = ctx.width || 1366;
    await boot(app, th, '/page/ta-1', '&textv2=1', w);
    await app.evalJs("localStorage.setItem('wrizo-mode-page-ta-1', 'drafting'); null");
    await app.reload(); await sleep(2200);
    console.log('P3 right ' + th + ' ' + await app.evalJs(RIGHT)); await sleep(800);
    console.log('P3 menu ' + th + ' ' + await app.evalJs("document.querySelector('.wz-ctx')?.outerHTML.slice(0, 500) || 'no-menu'")); },
};
