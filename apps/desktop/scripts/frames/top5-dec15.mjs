// THE FIVE ARBOR FONT CANDIDATES, BEFORE AND AFTER THE TYPE SCALE (POLISH, Dec 15; Fable's order of 2:06 pm). Frames only, never merge. The same five boxed screens as Dec 13, and the measured size and weight of what each boxes.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import ta from './type-audit-dec13.mjs';
const argv = process.argv;
const OUT = path.resolve(argv.includes('--out') ? argv[argv.indexOf('--out') + 1] : 'frames-out');
const read = (app) => app.evalJs(`(() => { const m = (e) => { const cs = getComputedStyle(e); return { text: (e.textContent || '').trim().slice(0, 40), size: cs.fontSize, weight: cs.fontWeight, family: (cs.fontFamily || '').split(',')[0].replace(/["']/g, '') }; };
  const at = (r) => [...document.querySelectorAll('body *')].filter((e) => !e.children.length && !e.hasAttribute('data-ta-box') && (e.textContent || '').trim() && (() => { const b = e.getBoundingClientRect(); return b.width > 0 && b.left >= r.left && b.right <= r.right && b.top >= r.top && b.bottom <= r.bottom; })()).map(m);
  return { boxed: [...document.querySelectorAll('[data-ta-box]')].map((b) => at(b.getBoundingClientRect())),
    fiction: [...document.querySelectorAll('.wz-cascade-panel *')].filter((e) => !e.children.length && (e.textContent || '').trim() === 'Fiction').map(m),
    tabs: [...document.querySelectorAll('.wz-drawer-tab, .desk-mode-tab')].filter((e) => e.getBoundingClientRect().width > 0).map(m) }; })()`);
const out = {};
for (const name of Object.keys(ta).filter((k) => k.startsWith('top5-'))) {
  out[name] = async (app, ctx) => {
    await ta[name](app, ctx);
    const j = await read(app);
    mkdirSync(OUT, { recursive: true });
    writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(j, null, 1));
    console.log(`TOP5 ${name} ${JSON.stringify(j).slice(0, 900)}`);
  };
}
export default out;
