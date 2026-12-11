// BOARD PRESETS, as frames (PRESETS-B; mockups A1 and A2; behind ?plans=1, Machina night, 1366 wide):
//   a2-board-save    a Board's menu, Save as Preset: two first lines ticked
//   a1-board-mine    New Page, My Presets: a Board preset beside a Page preset
//   bp-panel         a Board's Presets with the My Presets door
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/board-preset-save.mjs -f screens=a2-board-save,a1-board-mine,bp-panel
// A frame is a LOOK (a PNG a person reads), never a verdict: it writes no assertion. Seeded through the app's own seams, never raw storage.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, at, lane, extra = {}) => ({ id, kind: 'text', x: 0.04 + lane * 0.32, y: 0.05 + at * 0.16, w: 0.26, h: 0.12, z: 1, text, laneId: `l${lane}`, seq: lane * 10 + at, updatedAt: AT, ...extra });
const BOXES = [
  card('odren', 'Ser Odren\nCaptain of the Eel Guild.', 0, 0, { color: 'b', cardKind: 'person' }),
  card('ilse', 'Ilse Varro\nReads the tide.', 1, 0, { cardKind: 'person' }),
  card('brea', 'Brea Moss', 2, 0, { cardKind: 'person' }),
  card('corrow', 'Corrow', 0, 1, { color: 'c' }),
  card('greyholm', 'Greyholm', 1, 1, { color: 'c', prompt: 'What does this place cost to leave?' }),
  card('guild', 'The Eel Guild', 0, 2, { color: 'd' }),
  card('chapel', 'The Tide Chapel', 1, 2, { color: 'd' }),
  { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, lanes: [{ id: 'l0', title: 'People' }, { id: 'l1', title: 'Places' }, { id: 'l2', title: 'Factions' }] },
  { id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id: 'person', name: 'Person', fields: [{ id: 'role', name: 'Role', type: 'text' }] } },
];

async function open(app, id) {
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); null");
  try { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  await app.evalJs(`(() => { const have = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'));
    if (!have.some((e) => e.id === 'bp-board')) window.wrizoCreateJournalPage({ id: 'bp-board', text: 'Kingdom of Corrow', pageType: 'board', boxes: ${q(BOXES)}, createdAt: ${q(AT)}, source: 'page', origin: 'loose' });
    if (!have.some((e) => e.id === 'bp-loose')) window.wrizoCreateJournalPage({ id: 'bp-loose', text: 'The Tide Book', createdAt: ${q(AT)}, source: 'page', origin: 'loose' });
    localStorage.setItem('wrizo-mode-page-bp-loose', 'drafting'); window.wrizoTheme.set('machina'); window.wrizoFlushNow(); return null; })()`);
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/${id}')`);
  await app.reload();
  try { await app.waitFor("!!document.querySelector('.board-canvas, .forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the surface', timeout: 20000 }); } catch { /* the frame shows what is there */ }
  await sleep(1000);
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark'); null"); await sleep(900);   // night, whatever the runner's clock says
}
const click = async (app, sel, wait = 700) => { await app.evalJs(`document.querySelector(${q(sel)})?.click(); null`); await sleep(wait); };
async function saveBox(app) {
  await open(app, 'bp-board');
  const at = await app.evalJs("(() => { const r = (document.querySelector('.board-canvas-wrap') || document.body).getBoundingClientRect(); return { x: Math.round(r.left + r.width * 0.5), y: Math.round(Math.min(r.bottom, innerHeight) - 60) }; })()");
  await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: at.x, y: at.y, button: 'right', buttons: 2, clickCount: 1, pointerType: 'mouse' });
  await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: at.x, y: at.y, button: 'right', buttons: 0, clickCount: 1, pointerType: 'mouse' });
  await sleep(500);
  await app.evalJs("[...document.querySelectorAll('.wz-ctx-item')].find((x) => x.textContent.trim() === 'Save as Preset')?.click(); null");
  await sleep(700);
  for (const ch of 'Kingdom Starter') await app.typeKeys(ch);
  await app.evalJs("(() => { const t = [...document.querySelectorAll('[data-sap-tick]')]; t[3]?.click(); t[5]?.click(); return null; })()");
  await sleep(500);
}

const SCREENS = {
  'a2-board-save': async (app) => { await saveBox(app); },
  'a1-board-mine': async (app) => {
    await saveBox(app); await click(app, '[data-save-preset-save]');
    await open(app, 'bp-loose');
    await app.evalJs("window.wrizoMyPresets?.list().length || window.wrizoMyPresets?.save('bp-loose', 'Weekly Column'); null");
    await click(app, '[data-reorg-rail] [data-category="reorg-docs"]', 900);
    await click(app, '[data-new-kind="mine"]');
    await click(app, '[data-mine-board]');
  },
  'bp-panel': async (app) => {
    await saveBox(app); await click(app, '[data-save-preset-save]');
    if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await click(app, '.wz-sliver-grip');
    await app.evalJs("[...document.querySelectorAll('.wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/i.test(x.textContent || ''))?.click(); null");
    await sleep(900);
  },
};
export default SCREENS;
