// nomad-walk-frames.mjs - THE WALK (Fable, Dec 23, 12:39 am: "go to every place a writer can reach in Nomad"). One screen for each place; <name> = 2560 x 1250, <name>-s = 1366 x 768. NEVER MERGE until the walk is done.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark,light -f screens_file=apps/desktop/scripts/frames/nomad-walk-frames.mjs -f screens=warm,...
// Every step prints what it pressed and whether it was there, so a picture of nothing says so.
import people from './people.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z';
const soft = async (app, expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 50), timeout }); return true; } catch { return false; } };
const BIG = [2560, 1250], SMALL = [1366, 768];
const KEYS = [['wrizo-nomad', '1'], ['wrizo-theme', 'nomad'], ['wrizo-first-run-complete', '1'], ['wrizo-splash-hold', '50'], ['wrizo-tutor-disclosure-seen', '1'], ['wrizo-tutor-disclosure-seen-version', '4'], ['wrizo-nomad-doors-named', '1'], ['wrizo-notes-journal-told', '1']];
const T = (id, i, text, x = {}) => ({ id, kind: 'text', x: 0.05 + (i % 4) * 0.24, y: 0.05 + Math.floor(i / 4) * 0.13, w: 0.2, h: 0.08, z: i + 1, text, updatedAt: AT, ...x });
const PARAS = ['The tide went out farther than anyone in Corrow had seen it go, and it did not come back for three days.', 'On the second morning Ilse walked out past the last of the mooring posts, past the wreck of the Gull, onto sand that had been sea floor for as long as there had been a town to remember it.', 'Her father had told her the crown was down there. Everyone\'s father had told them that.', 'Behind her someone was ringing the harbour bell, the long slow strokes that meant come home.'];

// her world: a Drawer with a Project of two Pages, a loose Page, a Board with lanes, notes, and one Page in the Trash
async function world(app, ctx, size) {
  process.env.WS_ANON = '1'; process.env.WS_REORG = '1'; process.env.WS_PLACE = '1'; process.env.WS_FLOURISH = '1'; const room = ctx.tone === 'light' ? 'light' : 'dark';
  await app.emulateDpr(1, size[0], size[1]);
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); for (const [k, v] of ${J(KEYS)}) localStorage.setItem(k, v); history.replaceState(null, '', '/?reorg=1#/'); null`);
  await app.reload(); await soft(app, "typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoCreateDrawer", 20000); await soft(app, "!document.querySelector('.wz-splash')", 20000); await sleep(600);
  const made = await app.evalJs(`(() => { try { const W = window, d = W.wrizoCreateDrawer('Salt Crown'), p = W.wrizoCreateProject('Tidebreak'); W.wrizoSetProjectDrawer(p.id, d.id);
    const page = (o) => W.wrizoCreateJournalPage({ createdAt: ${J(AT)}, source: 'page', ...o });
    page({ id: 'wk-1', text: ${J(PARAS.join('\n\n'))}, projectId: p.id, origin: 'project', pageType: 'chapter' }); page({ id: 'wk-2', text: 'The guild met on Tuesdays, and lied about it.', projectId: p.id, origin: 'project', pageType: 'chapter' }); page({ id: 'wk-3', text: 'A grocery list, and the names of three ships.', origin: 'loose' }); page({ id: 'wk-gone', text: 'A page she threw away.', origin: 'loose' });
    page({ id: 'wk-board', text: 'The Crossing', pageType: 'board', origin: null, source: null, boxes: ${J([T('b1', 0, 'The bell rings at low water and nobody owns up to it. #odren', { laneId: 'l1', seq: 1 }), T('b2', 1, 'Mara crosses before dawn. #mara', { laneId: 'l1', seq: 2 }), T('b3', 2, 'Find out who holds the guild key. #todo', { laneId: 'l2', seq: 1 }), T('b4', 3, 'What the sea lends, it wants back. #theme', { laneId: 'l2', seq: 2 }), { id: 'bmeta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', lanes: [{ id: 'l1', title: 'Low water' }, { id: 'l2', title: 'The guild' }], updatedAt: AT }])} });
    W.wrizoPatchEntry('wk-gone', { deletedAt: new Date().toISOString() }); W.wrizoFlushNow(); return d.id; } catch (e) { return String(e); } })()`);
  console.log('  world', made); await sleep(400);
  return room;
}
async function go(app, room, hash, wait) {
  await app.evalJs(`for (const id of ['wk-1', 'wk-2', 'wk-3']) if (!localStorage.getItem('wrizo-mode-page-' + id)) localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); history.replaceState(null, '', '/?reorg=1${hash}'); null`);
  await app.reload(); await soft(app, "!!window.wrizoTheme && !document.querySelector('.wz-splash')", 20000); await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}'); null`); await soft(app, `document.documentElement.getAttribute('data-nomad-room') === '${room}'`, 6000);
  if (wait) await soft(app, `!!document.querySelector(${J(wait)})`, 12000); await soft(app, "document.fonts.status === 'loaded'", 5000); await sleep(1500);
}
// one press: a selector, or a selector and the words the control must hold. The app's own handlers hear it as a click; a folded rail's doors have no place on the screen to press
const tap = async (app, sel, words = '', wait = 1100) => { const hit = await app.evalJs(`(() => { const all = [...document.querySelectorAll(${J(sel)})].filter((e) => !${J(words)} || new RegExp(${J(words)}, 'i').test((e.textContent || '') + ' ' + (e.getAttribute('aria-label') || ''))); const e = all.find((x) => x.getBoundingClientRect().width > 0) || all[0]; if (!e) return false; e.click(); return true; })()`); console.log(`  ${hit ? 'pressed' : 'ABSENT'}: ${sel}${words ? ' "' + words + '"' : ''}`); await sleep(wait); return hit; };
const key = async (app, k, code, vk, modifiers = 0) => { for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, modifiers }); await sleep(1000); };
const at = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + Math.min(r.width / 2, 60)), y: Math.round(r.top + r.height / 2) }; })()`);
const right = async (app, sel) => { const p = await at(app, sel); console.log(`  ${p ? 'right-pressed' : 'ABSENT'}: ${sel}`); if (p) { await app.mouseMove(p.x, p.y); for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'right', buttons: type === 'mouseReleased' ? 0 : 2, clickCount: 1 }); await sleep(900); } };
const rest = async (app, size) => { await app.mouseMove(size[0] / 2, 4); await sleep(500); };
const rail = (id) => `[data-reorg-rail] [data-category="${id}"]`, mode = (k) => `.desk-mode-tab[data-mode-key="${k}"]`, view = (v) => `.show-as-btn[data-view="${v}"]`;

const PLACES = {
  front: ['#/', null, async () => {}],
  shelf: ['#/page/wk-1', '.forward-only-editor', (a) => tap(a, rail('reorg-unfiled'))],
  projects: ['#/page/wk-1', '.forward-only-editor', (a) => tap(a, rail('reorg-projects'))],
  'project-open': ['#/page/wk-1', '.forward-only-editor', async (a) => { await tap(a, rail('reorg-projects')); await tap(a, '.wz-cascade-panel button, .wz-cascade-panel [role="button"]', 'Salt Crown'); }],
  'project-new': ['#/page/wk-1', '.forward-only-editor', async (a) => { await tap(a, rail('reorg-projects')); await tap(a, '[data-new=project]'); }],
  pages: ['#/page/wk-1', '.forward-only-editor', (a) => tap(a, rail('reorg-docs'))],
  boards: ['#/page/wk-1', '.forward-only-editor', (a) => tap(a, rail('plan'))],
  'board-new': ['#/page/wk-1', '.forward-only-editor', async (a) => { await tap(a, rail('plan')); await tap(a, '.wz-cascade-panel .wz-cascade-action-door'); }],
  'notes-pop': ['#/page/wk-1', '.forward-only-editor', (a) => tap(a, rail('journal'))],
  themes: ['#/page/wk-1', '.forward-only-editor', (a) => tap(a, rail('theme'))],
  customize: ['#/page/wk-1', '.forward-only-editor', async (a) => { await tap(a, rail('theme')); await tap(a, '.wz-cascade-panel button, .wz-theme-picker button', 'Customize'); }],
  settings: ['#/page/wk-1', '.forward-only-editor', (a) => tap(a, rail('settings'))],
  'settings-more': ['#/page/wk-1', '.forward-only-editor', async (a) => { await tap(a, rail('settings')); await tap(a, '[data-settings-more]'); }],
  trash: ['#/trash', null, async () => {}],
  rail: ['#/page/wk-1', '.forward-only-editor', (a) => tap(a, '.nomad-here')],
  draft: ['#/page/wk-1', '.forward-only-editor', async () => {}],
  freewrite: ['#/page/wk-1', '.forward-only-editor', (a) => tap(a, mode('freewrite'))],
  revise: ['#/page/wk-1', '.forward-only-editor', (a) => tap(a, mode('revise'))],
  workshop: ['#/page/wk-1', '.forward-only-editor', (a) => tap(a, mode('workshop'))],
  publish: ['#/page/wk-1', '.forward-only-editor', (a) => tap(a, mode('publish'), '', 1800)],
  modes: ['#/page/wk-1', '.forward-only-editor', async (a) => { const p = await at(a, '.desk-mode-strip'); if (p) await a.mouseMove(p.x, p.y); await sleep(900); }],
  find: ['#/page/wk-1', '.forward-only-editor', async (a) => { await key(a, 'f', 'KeyF', 70, 2); }],
  search: ['#/page/wk-1', '.forward-only-editor', (a) => tap(a, '[data-top-search]')],
  'page-more': ['#/page/wk-1', '.forward-only-editor', async (a) => { await tap(a, rail('reorg-docs')); await tap(a, '.wz-cascade-panel [aria-haspopup="menu"], .wz-cascade-panel button', 'More|…'); }],
  'right-click': ['#/page/wk-1', '.forward-only-editor', (a) => right(a, '.forward-only-editor')],
  'back-menu': ['#/page/wk-1', '.forward-only-editor', (a) => key(a, ']', 'BracketRight', 221, 2)],
  'front-menu': ['#/page/wk-1', '.forward-only-editor', (a) => key(a, '[', 'BracketLeft', 219, 2)],
  export: ['#/page/wk-1', '.forward-only-editor', async (a) => { await tap(a, mode('publish'), '', 1500); await tap(a, 'button', '^ *Export'); }],
  analyze: ['#/page/wk-1', '.forward-only-editor', async (a) => { await key(a, ']', 'BracketRight', 221, 2); await tap(a, '#wz-tutor-tab-tutor'); await tap(a, '[data-analyze-card]'); }],
  board: ['#/page/wk-board', '.board-canvas [data-box-id]', async () => {}],
  'board-card': ['#/page/wk-board', '.board-canvas [data-box-id]', async (a) => { const p = await at(a, '.board-canvas [data-box-id="b2"]'); if (p) await a.doubleClick(p.x, p.y); await sleep(1100); }],
  'board-dice': ['#/page/wk-board', '.board-canvas [data-box-id]', (a) => tap(a, '.wz-dice-mark')],
  'board-kind': ['#/page/wk-board', '.board-canvas [data-box-id]', (a) => tap(a, '.wz-kind-chip')],
  'board-connect': ['#/page/wk-board', '.board-canvas [data-box-id]', (a) => tap(a, '[data-top-connect]')],
  'board-pages': ['#/page/wk-board', '.board-canvas [data-box-id]', (a) => tap(a, '.reorg-top button', '^ *Pages')],
  'board-start': ['#/page/wk-board', '.board-canvas [data-box-id]', (a) => tap(a, '.reorg-top button', 'Start Pages')],
  'board-filter': ['#/page/wk-board', '.board-canvas [data-box-id]', (a) => tap(a, '.board-filter button')],
  'board-right': ['#/page/wk-board', '.board-canvas [data-box-id]', (a) => right(a, '.board-canvas [data-box-id="b2"]')],
  'board-walk': ['#/page/wk-board', '.board-canvas [data-box-id]', (a) => tap(a, view('walk'))],
  'board-table': ['#/page/wk-board', '.board-canvas [data-box-id]', (a) => tap(a, view('table'))],
  storyboard: ['#/page/wk-board', '.board-canvas [data-box-id]', (a) => tap(a, view('storyboard'))],
  'split-board': ['#/page/wk-1', '.forward-only-editor', async (a) => { await a.evalJs("window.wrizoSplit.open('wk-1', { entryId: 'wk-board' }); null"); await sleep(1500); }],
  'split-story': ['#/page/wk-1', '.forward-only-editor', async (a) => { await a.evalJs("window.wrizoSplit.open('wk-1', { entryId: 'wk-board' }); null"); await sleep(1200); await tap(a, '[data-split-view="storyboard"]'); }],
  'split-page': ['#/page/wk-1', '.forward-only-editor', async (a) => { await a.evalJs("window.wrizoSplit.open('wk-1', { entryId: 'wk-3' }); null"); await sleep(1500); }],
  'board-outline': ['#/page/wk-board', '.board-canvas [data-box-id]', (a) => tap(a, view('outline'))],
  'board-front': ['#/page/wk-board', '.board-canvas [data-box-id]', (a) => key(a, '[', 'BracketLeft', 219, 2)],
  'board-back': ['#/page/wk-board', '.board-canvas [data-box-id]', (a) => key(a, ']', 'BracketRight', 221, 2)],
  'board-strip': ['#/page/wk-board', '.board-canvas [data-box-id]', async (a) => { const p = await at(a, '.board-canvas [data-box-id="b2"]'); if (p) { await a.mouseMove(p.x, p.y); await a.mouseDown(p.x, p.y); await a.mouseUp(p.x, p.y); await sleep(900); } }],
  'back-tutor': ['#/page/wk-1', '.forward-only-editor', async (a) => { await key(a, ']', 'BracketRight', 221, 2); await tap(a, '#wz-tutor-tab-tutor'); }],
  'back-plan': ['#/page/wk-1', '.forward-only-editor', async (a) => { await key(a, ']', 'BracketRight', 221, 2); await tap(a, '[id^="wz-tutor-tab-"]', 'Plan'); }],
  'front-sections': ['#/page/wk-1', '.forward-only-editor', async (a) => { await key(a, '[', 'BracketLeft', 219, 2); await tap(a, '#wz-sliver-tab-sections, [id^="wz-sliver-tab-"]:last-of-type'); }],
  'front-ink': ['#/page/wk-1', '.forward-only-editor', async (a) => { await key(a, '[', 'BracketLeft', 219, 2); await tap(a, '#wz-sliver-tab-ink'); }],
  'export-window': ['#/page/wk-1', '.forward-only-editor', async (a) => { await tap(a, mode('publish'), '', 1600); await tap(a, 'button', 'Export', 1600); }],
  'journal': ['#/journal', null, async () => {}],
  'shelf-board': ['#/shelf-board', null, async () => {}],
  'tag-view': ['#/tags/odren', null, async () => {}],
  delete: ['#/page/wk-1', '.forward-only-editor', async (a) => { await tap(a, rail('reorg-docs')); await tap(a, '.wz-cascade-panel button', 'Trash|Delete'); }],
  note: ['#/page/wk-1', '.forward-only-editor', async (a) => { await tap(a, '[data-top-notes]'); await a.evalJs("(() => { const f = document.querySelector('.wz-note-field'); const s = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; s.call(f, 'The lamp on the pier. #later'); f.dispatchEvent(new Event('input', { bubbles: true })); return true; })()"); await sleep(300); await tap(a, '[data-new-note-keep]'); }],
  legal: ['#/privacy', null, async () => {}],
};
const shoot = (name, size) => async (app, ctx) => { console.log(`WALK ${name} ${ctx.tone} ${size[0]}`); const room = await world(app, ctx, size), [hash, wait, steps] = PLACES[name]; await go(app, room, hash, wait); await steps(app); if (!['modes'].includes(name)) await rest(app, size); console.log('  at', await app.evalJs("[location.hash, document.documentElement.dataset.theme, document.documentElement.dataset.nomadRoom, innerWidth].join(' ')")); };
const family = (name, size) => async (app, ctx) => { console.log(`WALK ${name} ${ctx.tone} ${size[0]}`); process.env.WS_REORG = '1'; await app.evalJs(`for (const [k, v] of ${J(KEYS)}) localStorage.setItem(k, v); null`); await people[name](app, { ...ctx, theme: 'nomad', width: size[0] }); };
const out = { warm: shoot('draft', SMALL) };
for (const n of Object.keys(PLACES)) { out[n] = shoot(n, BIG); out[`${n}-s`] = shoot(n, SMALL); }
for (const n of ['face-place', 'face-grid', 'face-house', 'people-family', 'people-houses']) { out[n] = family(n, BIG); out[`${n}-s`] = family(n, SMALL); }
for (const [n, size] of [['people-table', BIG], ['people-table-s', SMALL]]) out[n] = async (app, ctx) => { await family('people-family', size)(app, ctx); await tap(app, '.show-as-btn[data-view="table"]', '', 1500); };
export default out;
