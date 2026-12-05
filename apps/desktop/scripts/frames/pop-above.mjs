// FRAMES ONLY, never a tip: the Ink tab's name pop-up, below its control and above it, before and after the one-rule tidy (Fable, Dec 4, 11:10 pm: with VISUAL-B's line that it looks the same).
// Made-up writing. "No room under it" is said to the app alone (window.innerHeight), so both screens have the same layout.
// gh workflow run frames.yml --ref ci/actions-harness -f ref=<this branch> -f screens_file=apps/desktop/scripts/frames/pop-above.mjs -f screens=ink-below,ink-above -f themes=machina,plateau,flux -f widths=1366 -f tones=dark
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const mouse = (app, type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1, pointerType: 'mouse' });
const mid = (app, selector) => app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
const press = async (app, selector, wait = 900) => {
  const at = await mid(app, selector);
  if (!at) { console.log(`POP-FRAMES missing ${selector}`); return false; }
  await mouse(app, 'mouseMoved', at.x, at.y); await mouse(app, 'mousePressed', at.x, at.y); await mouse(app, 'mouseReleased', at.x, at.y); await sleep(wait);
  return true;
};
const CIRCLE = '.wz-sliver-panel [data-ink-row-body="shapes"] .wz-ink-form[data-form="circle"]';

async function shot(app, ctx, id, above) {
  if (ctx.theme === 'plateau') { await app.evalJs("history.replaceState(null, '', '/?arbor2room=day#/'); null"); await app.reload(); await sleep(2500); }
  const card = { id: 'wf-card', kind: 'text', x: 0.42, y: 0.1, w: 0.26, h: 0.14, z: 1, text: 'The coat stayed on the seat.' };
  await app.evalJs(`(() => { window.wrizoCreateJournalPage(${JSON.stringify({ id, text: 'Board', pageType: 'board', boxes: [card], origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); return true; })()`);
  await app.evalJs(`location.hash = '#/page/${id}'; null`);
  await app.waitFor("!!document.querySelector('.board-canvas') && !document.querySelector('.wz-splash')", { label: 'the Board', timeout: 20000 });
  await sleep(2000);
  if (await app.evalJs("document.querySelector('.wz-sliver-grip')?.getAttribute('aria-expanded') === 'false'")) await press(app, '.wz-sliver-grip');
  await press(app, '#wz-sliver-tab-ink', 1800);
  const scope = '.wz-sliver-panel';
  if (await app.evalJs(`document.querySelector('${scope} .wz-ink-studio')?.getAttribute('aria-expanded') !== 'true'`)) await press(app, `${scope} .wz-ink-studio`);
  const open = await app.evalJs(`document.querySelector('${scope} [data-ink-row][aria-expanded="true"]')?.getAttribute('data-ink-row') ?? null`);
  if (open && open !== 'shapes') await press(app, `${scope} [data-ink-row="${open}"]`);
  if (open !== 'shapes') await press(app, `${scope} [data-ink-row="shapes"]`);
  if (above) await app.evalJs("window.__realInnerHeight = Object.getOwnPropertyDescriptor(window, 'innerHeight'); Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => 0 }); null");
  const at = await mid(app, CIRCLE);
  if (at) { await mouse(app, 'mouseMoved', at.x - 2, at.y); await mouse(app, 'mouseMoved', at.x, at.y); await sleep(600); }
  console.log(`POP-FRAMES ${above ? 'above' : 'below'} ${JSON.stringify(await app.evalJs("({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-arbor2-room'), pop: (() => { const p = document.querySelector('[data-ink-pop]'); if (!p) return null; const r = p.getBoundingClientRect(); return [p.textContent, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), p.hasAttribute('data-above')]; })() })"))}`);
  if (above) await app.evalJs("Object.defineProperty(window, 'innerHeight', window.__realInnerHeight); null");
}

export default {
  'ink-below': (app, ctx) => shot(app, ctx, 'wf-pb', false),
  'ink-above': (app, ctx) => shot(app, ctx, 'wf-pa', true),
};
