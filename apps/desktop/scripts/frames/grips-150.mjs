// #150 frames: the Plan and the Parts list at rest, hovered and mid-drag, at 1366 and at 1536 x 706. Run on Actions:
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau,flux,machina -f tones=light -f widths=1366 -f screens_file=apps/desktop/scripts/frames/grips-150.mjs -f screens=<the names below>
// (the workflow's own widths are 1366 and 1920; the -1536 screens set their own window).
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const card = (id, text, seq, y) => ({ id, kind: 'text', x: 0.05, y, w: 0.3, h: 0.1, z: seq + 1, text, seq });
const CARDS = [card('a1', 'The opening', 0, 0.05), card('a2', 'What goes wrong', 1, 0.2), card('a3', 'The long middle', 2, 0.35), card('a4', 'The turn', 3, 0.5), card('a5', 'The close', 4, 0.65)];
const PS = "{ margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }";

async function openPage(app, ctx, size) {
  if (size) await app.emulateDpr(1, size[0], size[1]);
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
  await app.evalJs(`(() => {
    const W = window;
    W.wrizoCreateJournalPage({ id: 'f-own', text: 'Own board', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'board', boxes: ${JSON.stringify(CARDS)} });
    const drawer = W.wrizoCreateDrawer('Fiction');
    const doc = W.wrizoCreateProject('The Ferry'); W.wrizoSetProjectDrawer(doc.id, drawer.id);
    ['Arrival', 'The crossing', 'Fog', 'The other side', 'Home again'].forEach((name, i) => {
      W.wrizoCreateJournalPage({ id: 'f-' + (i + 1), text: 'The morning light came in low across the water.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: doc.id, orderIndex: i });
      W.wrizoPatchEntry('f-' + (i + 1), { pageSettings: ${PS}, name, level: 0 } });
    });
    W.wrizoPatchEntry('f-3', { planBoardId: 'f-own' });
    W.wrizoFlushNow();
    return true;
  })()`);
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-f-3', 'drafting'); history.replaceState(null, '', '/?reorg=1${ctx.theme === 'flux' ? '&flux3=1' : ''}#/page/f-3'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 15000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await sleep(1000);
}

const centre = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, t: r.top, h: r.height }; })()`);
const ROW = '[data-back-plan] > .wz-back-plan-list > [data-plan-row="a4"]';
const PART = '.wz-sliver [data-reorg-parts] [data-part-row="f-4"]';

const plan = (state, size) => async (app, ctx) => {
  await openPage(app, ctx, size);
  await app.evalJs("document.querySelector('.wz-tutor-grip').click(); null"); await sleep(800);
  await app.evalJs("document.getElementById('wz-tutor-tab-plan').click(); null"); await sleep(700);
  await app.mouseMove(5, 5); await sleep(200);
  if (state === 'rest') return;
  const row = await centre(app, ROW);
  if (!row) throw new Error('no Plan row');
  if (state === 'hover') { await app.mouseMove(row.x, row.y); await sleep(500); return; }
  const grip = await centre(app, `${ROW} [data-row-grip]`), top = await centre(app, '[data-back-plan] > .wz-back-plan-list > [data-plan-row="a2"]');
  const m = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
  await app.mouseMove(grip.x, grip.y); await m('mousePressed', grip.x, grip.y);
  for (let i = 1; i <= 5; i += 1) { await m('mouseMoved', grip.x + 6, grip.y + (top.t + 6 - grip.y) * i / 5); await sleep(60); }
  await sleep(400);
};

const parts = (state, size) => async (app, ctx) => {
  await openPage(app, ctx, size);
  await app.evalJs("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(800);
  if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('[data-menus-handle]')?.click(); null"); await sleep(800); }
  await app.evalJs("document.getElementById('wz-sliver-tab-parts')?.click(); null"); await sleep(700);
  await app.mouseMove(5, 5); await sleep(200);
  const row = await centre(app, PART);
  if (!row) throw new Error('no Parts row');
  if (state === 'rest') return;
  if (state === 'hover') { await app.mouseMove(row.x, row.y); await sleep(500); return; }
  // the Parts list drags with the browser's own drag and drop: the drop line is drawn from the same events a drag sends
  await app.mouseMove(row.x, row.y); await sleep(300);
  await app.evalJs(`(() => {
    const L = (id) => document.querySelector('.wz-sliver [data-reorg-parts] [data-part-row="' + id + '"]');
    const s = L('f-4'), t = L('f-2'), h = s.querySelector('[data-row-grip]'), dt = new DataTransfer(), r = h.getBoundingClientRect(), tr = t.getBoundingClientRect();
    h.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, button: 0, clientX: r.left + 2, clientY: r.top + 2 }));
    h.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
    t.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt, clientX: tr.left + tr.width / 2, clientY: tr.top + 2 }));
    return true;
  })()`);
  await sleep(500);
};

const screens = {};
for (const state of ['rest', 'hover', 'drag']) {
  screens[`plan-${state}`] = plan(state, null);
  screens[`plan-${state}-1536`] = plan(state, [1536, 706]);
  screens[`parts-${state}`] = parts(state, null);
  screens[`parts-${state}-1536`] = parts(state, [1536, 706]);
}
export default screens;
