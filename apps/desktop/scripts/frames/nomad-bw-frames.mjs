// nomad-bw-frames.mjs - THE BOARD IS THE WINDOW (Fable, Dec 22, 3:56 pm), on N3's frames: a Card as a shape, and turned, laid out as the Wrizors' picture 06 (with -2560: 2560 x 1250, Nick's window; without: 1366 x 768), and the Notes home beside 08a. Not for any train.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f tones=light,dark -f widths=1366 -f screens_file=apps/desktop/scripts/frames/nomad-n3-frames.mjs -f screens=warm,shapes-2560,shapes,...
//   shapes       picture 06: Card 6 selected and turned, its handle and its strip, the pointer over the triangle
//   circle       the circle selected: handle, strip and the small controls
//   triangle     the triangle selected
//   hexagon      the turned hexagon selected
//   none         a borderless Card turned and selected
//   drag         the hexagon mid-drag, the place it left dashed
//   link         the hexagon joined to a plain Card, in connecting mode
//   long         a long Card as a circle and as a triangle
//   notes        the Notes home
//   plain        the same Board in Machina (the tone is the page's own)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 50), timeout }); return true; } catch { return false; } };
const J = JSON.stringify;
const NICK = [2560, 1250], OURS = [1366, 768], R = Math.sqrt(3) / 2, ID = 'n3-board';
const c = (id, x, y, w, h, text, extra = {}) => ({ id, kind: 'text', x, y, w, h, z: Number(id.slice(1)), text, sizedByHand: true, ...extra });
const CARDS = [
  // picture 06's Cards where picture 06 puts them, as shares of the window (its 2000 px drawing; the Board starts 84 down)
  c('n1', 0.0935, 0.036, 0.15, 0.02, 'The bell rings at low water and nobody owns up to it. #odren'),
  c('n2', 0.302, 0.036, 0.15, 0.02, 'Find out who holds the guild key. #todo'),
  c('n3', 0.4945, 0.032, 0.144, 0.0775, 'Mara crosses before dawn. She counts the steps. #mara', { cardShape: 'square' }),
  c('n4', 0.7065, 0.0245, 0.111, 0.111, 'The tide went out like a held breath. #line', { cardShape: 'circle' }),
  c('n5', 0.104, 0.134, 0.159, 0.159 * R, 'Three who know: Ilse, Odren, the Warden.', { cardShape: 'triangle' }),
  c('n6', 0.3145, 0.1705, 0.144, 0.0775, 'What the sea lends, it wants back. #theme', { cardShape: 'square', cardTurn: -8 }),
  c('n7', 0.5285, 0.161, 0.126, 0.126 * R, 'The guild: six captains, one key. #guild', { cardShape: 'hexagon', cardTurn: 12 }),
  c('n8', 0.7025, 0.172, 0.15, 0.02, 'Ilse can\'t swim. Nobody in Corrow knows. #ilse'),
  c('n9', 0.7025, 0.207, 0.15, 0.02, 'The Warden was a diver, once. #warden'),
  { id: 'n10', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 10, connA: 'n7', connB: 'n8' },
];
const LONG = 'The Warden was a diver, once, and the rope he used is still on the hook by the guild door, where nobody has ever asked about it, and nobody will until the third bell has rung over the water.';
const LONGS = [c('n1', 0.06, 0.06, 0.15, 0.15, LONG, { cardShape: 'circle' }), c('n2', 0.4, 0.06, 0.2, 0.2 * R, LONG, { cardShape: 'triangle' }), c('n3', 0.72, 0.06, 0.16, 0.16 * R, LONG, { cardShape: 'hexagon' })];
const NOTES = ['Odren\'s coat: salt dried white on the shoulders. Use it when he meets them at the bell tower. #ch3 #odren', 'What if the Warden was a diver from Corrow, once? The one who didn\'t come up. #idea #warden', 'Low tide at Seal Rock. The colour of the stone road. #corrow', '"The sea doesn\'t give things back. It lends them." #line #hessa'];

async function wear(app, ctx, size, theme = 'nomad') {
  process.env.WS_FLOURISH = '1'; process.env.WS_ANON = '1';
  const room = ctx.tone === 'light' ? 'light' : 'dark';
  await app.emulateDpr(1, size[0], size[1]);
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); for (const [k, v] of [['wrizo-nomad', '1'], ['wrizo-theme', '${theme}'], ['wrizo-first-run-complete', '1'], ['wrizo-splash-hold', '50'], ['wrizo-tutor-disclosure-seen', '1'], ['wrizo-tutor-disclosure-seen-version', '4'], ['wrizo-nomad-doors-named', '1']]) localStorage.setItem(k, v); history.replaceState(null, '', '/#/'); null`);
  await app.reload();
  await waitSoft(app, "typeof window.wrizoCreateJournalPage === 'function'", 20000);
  await waitSoft(app, "!document.querySelector('.wz-splash')", 20000);
  if (theme === 'nomad') { await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}'); null`); await waitSoft(app, `document.documentElement.getAttribute('data-nomad-room') === '${room}'`, 5000); }
}
const board = async (app, ctx, size, boxes = CARDS, theme) => {
  await wear(app, ctx, size, theme);
  await app.evalJs(`window.wrizoCreateJournalPage(${J({ id: ID, text: 'The Crossing', pageType: 'board', boxes, createdAt: '2026-12-02T00:00:00.000Z', origin: null, source: null })}); null`);
  await sleep(400);
  await app.evalJs(`location.hash = '#/page/${ID}'; null`);
  const up = await waitSoft(app, "!!document.querySelector('.board-canvas [data-box-id=\"n3\"]')");
  await waitSoft(app, "document.fonts.status === 'loaded'", 5000); await sleep(1200);
  await app.mouseMove(size[0] - 8, size[1] - 8);
  await sleep(1400);
  return up;
};
const press = (app, type, p, o = {}) => app.cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, ...o });
const at = (app, id, fy = 0.5) => app.evalJs(`(() => { const t = document.querySelector('.board-canvas [data-box-id="${id}"] > .board-text'); if (!t) return null; const r = t.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height * ${fy}) }; })()`);
const click = async (app, p) => { if (!p) return; await app.mouseMove(p.x, p.y); await press(app, 'mousePressed', p); await sleep(40); await press(app, 'mouseReleased', p); await sleep(500); };
const say = async (app, name, ctx, extra = {}) => console.log(name, ctx.tone, await app.evalJs("JSON.stringify({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), w: innerWidth, h: innerHeight, stars: document.querySelectorAll('.nomad-card-star').length, handle: !!document.querySelector('.nomad-turn'), strip: !!document.querySelector('.nomad-shape-strip'), selected: document.querySelector('.board-canvas [data-selected=\"true\"]')?.dataset.boxId ?? null })"), J(extra));

const picked = (size, id, over = null, name = id) => async (app, ctx) => {
  const up = await board(app, ctx, size);
  await click(app, await at(app, id, id === 'n5' ? 0.7 : 0.5));
  const p = over ? await at(app, over, 0.7) : { x: size[0] - 8, y: size[1] - 8 };
  if (p) await app.mouseMove(p.x, p.y);
  await sleep(600);
  await say(app, name, ctx, { up });
};
const turnedNone = (size) => async (app, ctx) => {
  const up = await board(app, ctx, size, CARDS.map((b) => (b.id === 'n1' ? { ...b, x: 0.06, y: 0.08, cardTurn: 15 } : b)));
  await click(app, await at(app, 'n1')); await app.mouseMove(size[0] - 8, size[1] - 8); await sleep(500);
  await say(app, 'none', ctx, { up });
};
const dragged = (size) => async (app, ctx) => {
  const up = await board(app, ctx, size); const p = await at(app, 'n7');
  if (p) { await app.mouseMove(p.x, p.y); await press(app, 'mousePressed', p); for (let i = 1; i <= 8; i += 1) { await press(app, 'mouseMoved', { x: p.x + i * 14, y: p.y + i * 16 }); await sleep(40); } await sleep(500); }
  await say(app, 'drag', ctx, { up, held: await app.evalJs("document.querySelectorAll('.nomad-held-place').length") });
};
const linked = (size) => async (app, ctx) => {
  const up = await board(app, ctx, size); await click(app, await at(app, 'n7'));
  const h = await app.evalJs("(() => { const e = document.querySelector('.board-handle'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  if (h) { await app.mouseMove(h.x, h.y); await press(app, 'mousePressed', h); await press(app, 'mouseReleased', h); await sleep(80); await press(app, 'mousePressed', h, { clickCount: 2 }); await press(app, 'mouseReleased', h, { clickCount: 2 }); await sleep(200); await app.mouseMove(h.x + 80, h.y + 130); await sleep(500); }
  await say(app, 'link', ctx, { up });
};
const long = (size) => async (app, ctx) => { const up = await board(app, ctx, size, LONGS); await say(app, 'long', ctx, { up }); };
const notes = (size) => async (app, ctx) => {
  await wear(app, ctx, size);
  await app.evalJs(`for (const n of ${J(NOTES)}) window.wrizoNotes.add(n); location.hash = '#/page/' + (window.wrizoNotes.list()[0] || {}).boardId; null`);
  await sleep(2200); await app.mouseMove(size[0] - 8, size[1] - 8); await sleep(400);
  await say(app, 'notes', ctx, { hash: await app.evalJs('location.hash') });
};
const menu = (size, side) => async (app, ctx) => { const up = await board(app, ctx, size); await sleep(1500); const d = await app.evalJs(`(() => { const e = document.querySelector('.nomad-door[data-side="${side}"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`); await click(app, d); await sleep(900); await say(app, 'menu ' + side, ctx, { up, d }); };
const full = (size) => async (app, ctx) => { const up = await board(app, ctx, size, Array.from({ length: 40 }, (_, i) => c('n' + (i + 1), 0.005 + (i % 8) * 0.124, Math.floor(i / 8) * 0.1, 0.118, 0.092, 'A Board with a Card everywhere.'))); await sleep(1500); await say(app, 'full', ctx, { up }); };
const plain = (size, theme) => async (app, ctx) => { const up = await board(app, ctx, size, CARDS, theme); await say(app, 'plain ' + theme, ctx, { up }); };

const both = (name, make) => ({ [`${name}-2560`]: make(NICK), [name]: make(OURS) });
export default {
  warm: async (app, ctx) => { try { await board(app, ctx, OURS); } catch (e) { console.log('warm: ' + e.message); } },
  ...both('shapes', (s) => picked(s, 'n6', 'n5', 'shapes')),
  ...both('circle', (s) => picked(s, 'n4', null, 'circle')),
  ...both('triangle', (s) => picked(s, 'n5', null, 'triangle')),
  ...both('hexagon', (s) => picked(s, 'n7', null, 'hexagon')),
  ...both('none', turnedNone),
  ...both('drag', dragged),
  ...both('link', linked),
  ...both('long', long),
  ...both('front', (s) => menu(s, 'left')),
  ...both('back', (s) => menu(s, 'right')),
  ...both('full', full),
  ...both('notes', notes),
  ...both('plain', (s) => plain(s, 'machina')),
  ...both('arbor', (s) => plain(s, 'plateau')),
};
