// nomad-five-frames.mjs - a picture of each of the five (Fable, Dec 23, 2:40 pm: "A picture of each to me before you name it"). NEVER MERGE.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z';
const soft = async (app, e, t = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 50), timeout: t }); return true; } catch { return false; } };
const T = (id, i, row, text) => ({ id, kind: 'text', x: 0.05 + i * 0.24, y: 0.05 + row * 0.16, w: 0.2, h: 0.08, z: i + 1, text, updatedAt: AT });
const BOXES = [T('a', 0, 0, 'The bell rings at low water and nobody owns up to it. #odren'), T('b', 1, 0, 'Mara crosses before dawn. She counts the posts on the way out and again on the way home.'), T('c', 2, 0, 'Find out who holds the guild key.'), T('d', 3, 0, 'What the sea lends, it wants back.'), T('e', 0, 1, 'The guild meets on Tuesdays, and lies about it. Three of them voted twice.'), T('f', 1, 1, 'The crown is a bell.'), T('g', 2, 1, 'Hesper keeps the harbour at Varn. Knows the tables by heart and lies about them.'), T('h', 3, 1, 'Jory sails the salt barges.')];
const key = async (app, k, code, vk) => { await app.evalJs('document.activeElement?.blur(); null'); for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: 2 }); await sleep(1300); };
const shoot = (theme, id, act, size) => async (app, ctx) => {
  process.env.WS_ANON = '1'; process.env.WS_REORG = '1'; process.env.WS_FLOURISH = '1';
  await app.emulateDpr(1, size[0], size[1]);
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-ff-page', 'drafting'); history.replaceState(null, '', '/?reorg=1#/'); null`);
  await app.reload(); await soft(app, "typeof window.wrizoCreateJournalPage === 'function'", 20000); await soft(app, "!document.querySelector('.wz-splash')", 20000);
  await app.evalJs(`window.wrizoCreateJournalPage(${J({ id: 'ff-page', text: 'The tide went out farther than anyone in Corrow had seen it go, and it did not come back for three days.\n\nBehind her someone was ringing the harbour bell, the long slow strokes that meant come home.', createdAt: AT, source: 'page', origin: 'loose' })}); window.wrizoCreateJournalPage(${J({ id: 'ff-board', text: 'The Crossing', pageType: 'board', origin: null, source: null, createdAt: AT, boxes: BOXES })}); window.wrizoFlushNow(); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
  await app.reload(); await soft(app, "!!document.querySelector('.board-canvas [data-box-id], .forward-only-editor') && !document.querySelector('.wz-splash')", 20000);
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${ctx.tone === 'dark' ? 'dark' : 'light'}'); null`); await sleep(3200); await act(app); await app.mouseMove(size[0] / 2, 6); await sleep(700);
  console.log('FIVE', theme, id, size[0], await app.evalJs("[document.documentElement.dataset.theme, document.documentElement.dataset.nomadFrontAt, document.documentElement.dataset.nomadBackAt].join(' ')"));
};
const none = async () => {}, front = (a) => key(a, '[', 'BracketLeft', 219), back = (a) => key(a, ']', 'BracketRight', 221), click = (sel) => async (a) => { await a.evalJs(`document.querySelector(${J(sel)})?.click(); null`); await sleep(1500); };
const out = { warm: shoot('nomad', 'ff-board', none, [1366, 768]) };
for (const [s, size] of [['', [2560, 1250]], ['-s', [1366, 768]]]) {
  out[`path${s}`] = shoot('nomad', 'ff-board', none, size); out[`key-front${s}`] = shoot('nomad', 'ff-board', front, size); out[`key-back${s}`] = shoot('nomad', 'ff-board', back, size); out[`search${s}`] = shoot('nomad', 'ff-page', click('[data-top-search]'), size);
  out[`font${s}`] = shoot('nomad', 'ff-page', front, size); out[`font-open${s}`] = shoot('nomad', 'ff-page', async (a) => { await front(a); await click('.reorg-v2-fontbox > .wz-type-face')(a); }, size);
}
for (const [n, t] of [['machina', 'machina'], ['arbor', 'plateau'], ['flux', 'flux']]) out[`door-${n}-s`] = shoot(t, 'ff-board', none, [1366, 768]);
export default out;
