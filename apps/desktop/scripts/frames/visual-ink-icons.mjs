// ICONS IN THE INK TAB, for looking (Nick, Dec 4). `shapes` is a Board's Studio on Shapes with Box in hand and a pop-up under Circle; `lettering` and `frames` are an open Sheet's rows; `select` is Select's two
// catches over the Brushes row's nibs. Arbor is shot by day (the room pin).
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina,plateau,flux -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/visual-ink-icons.mjs -f screens=shapes,lettering,frames,select
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const mouse = (app, type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1, pointerType: 'mouse' });
const mid = (app, selector) => app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
const press = async (app, selector, wait = 900) => {
  const at = await mid(app, selector);
  if (!at) { console.log(`INK-ICON-FRAMES missing ${selector}`); return false; }
  await mouse(app, 'mouseMoved', at.x, at.y); await mouse(app, 'mousePressed', at.x, at.y); await mouse(app, 'mouseReleased', at.x, at.y); await sleep(wait);
  return true;
};
const rest = async (app, selector) => { const at = await mid(app, selector); if (at) { await mouse(app, 'mouseMoved', at.x - 2, at.y); await mouse(app, 'mouseMoved', at.x, at.y); await sleep(600); } };
const studioRow = async (app, scope, row) => {
  if (await app.evalJs(`document.querySelector(${JSON.stringify(`${scope} .wz-ink-studio`)})?.getAttribute('aria-expanded') !== 'true'`)) await press(app, `${scope} .wz-ink-studio`);
  const open = await app.evalJs(`document.querySelector(${JSON.stringify(`${scope} [data-ink-row][aria-expanded="true"]`)})?.getAttribute('data-ink-row') ?? null`);
  if (open && open !== row) await press(app, `${scope} [data-ink-row="${open}"]`);
  if (open !== row) await press(app, `${scope} [data-ink-row="${row}"]`);
};

async function board(app, ctx, id) {
  if (ctx.theme === 'plateau') { await app.evalJs("history.replaceState(null, '', '/?arbor2room=day#/'); null"); await app.reload(); await sleep(2500); }
  const card = { id: 'wf-card', kind: 'text', x: 0.42, y: 0.1, w: 0.26, h: 0.14, z: 1, text: 'The coat stayed on the seat.' };
  await app.evalJs(`(() => { window.wrizoCreateJournalPage(${JSON.stringify({ id, text: 'Board', pageType: 'board', boxes: [card], origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); return true; })()`);
  await app.evalJs(`location.hash = '#/page/${id}'; null`);
  await app.waitFor("!!document.querySelector('.board-canvas') && !document.querySelector('.wz-splash')", { label: 'the Board', timeout: 20000 });
  await sleep(2000);
  if (await app.evalJs("document.querySelector('.wz-sliver-grip')?.getAttribute('aria-expanded') === 'false'")) await press(app, '.wz-sliver-grip');
  await press(app, '#wz-sliver-tab-ink', 1800);
}
const sheet = async (app, ctx, id) => {
  await board(app, ctx, id);
  await studioRow(app, '.wz-sliver-panel', 'sheets');
  await press(app, '.wz-sliver-panel .wz-sheet-new[data-sheet="page"]', 1800);
};
const say = async (app, name) => console.log(`INK-ICON-FRAMES ${name} ${JSON.stringify(await app.evalJs("({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-arbor2-room'), pop: document.querySelector('[data-ink-pop]')?.textContent ?? null, pictures: document.querySelectorAll('.wz-ink-glyph').length })"))}`);
const scope = '.wz-sheet-tools';

export default {
  shapes: async (app, ctx) => {
    await board(app, ctx, 'wf-shapes');
    await studioRow(app, '.wz-sliver-panel', 'shapes');
    await press(app, '.wz-sliver-panel [data-ink-row-body="shapes"] .wz-ink-form[data-form="box"]');
    await rest(app, '.wz-sliver-panel [data-ink-row-body="shapes"] .wz-ink-form[data-form="circle"]');
    await say(app, 'shapes');
  },
  lettering: async (app, ctx) => {
    await sheet(app, ctx, 'wf-lettering');
    await studioRow(app, scope, 'lettering');
    await press(app, `${scope} [data-ink-row-body="lettering"] .wz-ink-form[data-letter="speech"]`);
    await rest(app, `${scope} [data-ink-row-body="lettering"] .wz-ink-form[data-letter="thought"]`);
    await say(app, 'lettering');
  },
  frames: async (app, ctx) => {
    await sheet(app, ctx, 'wf-frames');
    await studioRow(app, scope, 'frames');
    await press(app, `${scope} .wz-frame-screens .wz-ink-form[data-screen="16:9"]`);
    await rest(app, `${scope} .wz-frame-screens .wz-ink-form[data-screen="2.39:1"]`);
    await say(app, 'frames');
  },
  select: async (app, ctx) => {
    await sheet(app, ctx, 'wf-select');
    await studioRow(app, scope, 'brushes');
    await press(app, `${scope} .wz-ink-select`);
    await rest(app, `${scope} .wz-ink-shape[data-shape="loop"]`);
    await say(app, 'select');
  },
};
