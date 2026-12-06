// FRAMES ONLY, never a tip: Feedback in Workshop (Fable, Dec 5, 6:10 pm): its two lenses open with the counts under them, and the same with No AI on. Made-up writing; no AI is called.
// gh workflow run frames.yml --ref ci/actions-harness -f ref=<this branch> -f screens_file=apps/desktop/scripts/frames/workshop-feedback.mjs -f screens=ws-lenses,ws-noai -f themes=machina,plateau,flux -f widths=1366 -f tones=light
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const mouse = (app, type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1, pointerType: 'mouse' });
const press = async (app, selector, wait = 900) => {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
  if (!at) { console.log(`WS-FRAMES missing ${selector}`); return false; }
  await mouse(app, 'mouseMoved', at.x, at.y); await mouse(app, 'mousePressed', at.x, at.y); await mouse(app, 'mouseReleased', at.x, at.y); await sleep(wait);
  return true;
};

async function shot(app, ctx, noAi) {
  const id = noAi ? 'wsn' : 'wsl';
  await app.evalJs(`localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); (() => { const k = 'wrizo-reorg-prefs'; const v = JSON.parse(localStorage.getItem(k) || '{}'); v.noAi = { on: ${noAi}, at: new Date().toISOString() }; localStorage.setItem(k, JSON.stringify(v)); })(); history.replaceState(null, '', '/?reorg=1&workshop=1&arbor2room=day#/'); null`);
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateProject === 'function' && !document.querySelector('.wz-splash')", { label: 'the Desk', timeout: 20000 });
  await sleep(800);
  await app.evalJs(`(() => {
    const p = window.wrizoCreateProject('The Mill', 'fiction');
    const page = (pid, text, n) => window.wrizoCreateJournalPage({ id: pid, text, createdAt: '2026-04-0' + (n + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: n });
    page('${id}-a', 'The ferry was late and the coat stayed on the seat. She counted the lamps along the quay and lost her place at nine.', 0);
    page('${id}-b', '', 1);
    window.wrizoCreateJournalPage({ id: '${id}-plan', text: 'Plan', pageType: 'board', boxes: [{ id: '${id}-row', kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: 'The harbour at night' }], createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'loose' });
    window.wrizoPatchEntry('${id}-a', { planBoardId: '${id}-plan' });
    window.wrizoPatchEntry('${id}-b', { planBoardId: '${id}-plan' });
    window.wrizoFlushNow();
    return true;
  })()`);
  await app.evalJs(`location.hash = '#/page/${id}-a'; null`);
  await app.waitFor("!!document.querySelector('.reorg-top .desk-mode-tab') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 20000 });
  await sleep(1500);
  await press(app, '.reorg-top .desk-mode-tab[data-mode-key="workshop"]');
  if (await app.evalJs("!!document.querySelector('[data-workshop-close]')")) await press(app, '[data-workshop-close]');
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await press(app, '.desk-frame-host .wz-tutor-grip');
  if (await app.evalJs("!!document.getElementById('wz-tutor-tab-tutor') && document.getElementById('wz-tutor-tab-tutor').getAttribute('aria-selected') !== 'true'")) await press(app, '#wz-tutor-tab-tutor');
  if (!noAi) for (const lens of ['reader', 'sending']) await press(app, `.wz-tutor-panel [data-lens="${lens}"] .wz-lens-head`, 400);
  await sleep(600);
  console.log(`WS-FRAMES ${noAi ? 'noai' : 'lenses'} ${JSON.stringify(await app.evalJs("({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-arbor2-room'), lenses: document.querySelectorAll('.wz-tutor-panel [data-lens]').length, counts: [...document.querySelectorAll('[data-ws-count]')].map((e) => e.textContent) })"))}`);
}

export default {
  'ws-lenses': (app, ctx) => shot(app, ctx, false),
  'ws-noai': (app, ctx) => shot(app, ctx, true),
};
