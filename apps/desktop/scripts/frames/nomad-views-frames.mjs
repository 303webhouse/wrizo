// nomad-views-frames.mjs - EVERY VIEW OF A BOARD TAKES THE WINDOW (Fable, Dec 22, 7:48 pm), in Nomad: <view> = 1366 x 768, <view>-2560 = 2560 x 1250; front-outline = its Front menu open from the lane's handle. NEVER MERGE.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const soft = async (app, expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 50), timeout }); return true; } catch { return false; } };
const J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z';
const T = (id, i, text, extra = {}) => ({ id, kind: 'text', x: 0.05 + (i % 4) * 0.24, y: 0.03 + Math.floor(i / 4) * 0.13, w: 0.2, h: 0.08, z: i + 1, text, updatedAt: AT, ...extra });
const CARDS = [
  T('v1', 0, 'The bell rings at low water and nobody owns up to it. #odren', { laneId: 'l1', seq: 1 }), T('v2', 1, 'Mara crosses before dawn. She counts the steps. #mara', { laneId: 'l1', seq: 2 }), T('v3', 2, 'Find out who holds the guild key. #todo', { laneId: 'l2', seq: 1 }),
  T('v4', 3, 'The tide went out like a held breath. #line', { laneId: 'l2', seq: 2 }), T('v5', 4, 'Three who know: Ilse, Odren, the Warden.', { laneId: 'l3', seq: 1 }), T('v6', 5, 'What the sea lends, it wants back. #theme', { laneId: 'l3', seq: 2 }), T('v7', 6, 'The Warden was a diver, once. #warden', { seq: 1 }),
  { id: 'vmeta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', lanes: [{ id: 'l1', title: 'Low water' }, { id: 'l2', title: 'The guild' }, { id: 'l3', title: 'The flood' }], updatedAt: AT },
];
const view = (name, size, menu) => async (app, ctx) => {
  process.env.WS_ANON = '1'; const room = ctx.tone === 'light' ? 'light' : 'dark';
  await app.emulateDpr(1, size[0], size[1]);
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); for (const [k, v] of [['wrizo-nomad', '1'], ['wrizo-theme', 'nomad'], ['wrizo-first-run-complete', '1'], ['wrizo-splash-hold', '50'], ['wrizo-tutor-disclosure-seen', '1'], ['wrizo-tutor-disclosure-seen-version', '4'], ['wrizo-nomad-doors-named', '1']]) localStorage.setItem(k, v); null");
  await app.reload(); await soft(app, "typeof window.wrizoCreateJournalPage === 'function'", 20000); await soft(app, "!document.querySelector('.wz-splash')", 20000);
  await app.evalJs(`window.wrizoCreateJournalPage({ id: 'vw-board', text: 'The Crossing', pageType: 'board', boxes: ${J(CARDS)}, createdAt: ${J(AT)}, origin: null, source: null }); window.wrizoFlushNow(); history.replaceState(null, '', '/#/page/vw-board'); null`);
  await app.reload(); await soft(app, "!!window.wrizoTheme", 20000); await soft(app, "!document.querySelector('.wz-splash')", 20000);
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}'); null`); await soft(app, `document.documentElement.getAttribute('data-nomad-room') === '${room}'`, 6000);
  await soft(app, "!!document.querySelector('.board-canvas [data-box-id]')"); await soft(app, "document.fonts.status === 'loaded'", 5000); await sleep(900);
  const hit = await app.evalJs(`(() => { const b = document.querySelector('.show-as [data-board-mode-tab="${name}"]'); if (!b) return false; b.click(); return true; })()`); await sleep(1200);
  if (menu) { await app.evalJs("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(1000); }
  await app.mouseMove(size[0] / 2, 4); await sleep(700);
  console.log('view', name, ctx.tone, hit, await app.evalJs("(() => { const a = document.querySelector('.board-area'), r = a && a.getBoundingClientRect(); return JSON.stringify({ theme: document.documentElement.getAttribute('data-theme'), l: r && Math.round(r.left), r: r && Math.round(r.right), w: innerWidth }); })()"));
};
const N = [2560, 1250], O = [1366, 768], both = (n, menu, as = n) => ({ [as]: view(n, O, menu), [`${as}-2560`]: view(n, N, menu) });
export default { warm: view('outline', O), ...both('outline'), ...both('storyboard'), ...both('table'), ...both('walk'), ...both('outline', true, 'front-outline') };
