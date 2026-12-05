// nomad-s5c-frames.mjs - NOMAD S5c's screens for the frames job (.github/workflows/frames.yml, "screens_file"): the Board in Nomad at rest, with a card selected, and while connecting.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=nomad/s5-board -f themes=machina -f screens=board-rest,board-selected,board-connecting -f widths=1366,1920 -f screens_file=apps/desktop/scripts/frames/nomad-s5c-frames.mjs
// The job's two tones are the two rooms (light = day, dark = night). The room worn is read back and printed.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const press = async (app, x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await sleep(60); await app.mouseUp(x, y); };
const rect = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height, x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);

const ID = 'nf-board';
const card = (id, x, y, w, text, z) => ({ id, kind: 'text', x, y, w, h: 0.07, z, text });
const BOXES = [
  card('nf-a', 0.1, 0.1, 0.2, 'The second well', 1), card('nf-b', 0.48, 0.04, 0.16, 'The rope', 2), card('nf-c', 0.13, 0.34, 0.18, 'What we left', 3),
  card('nf-d', 0.74, 0.14, 0.14, 'The cup', 4), card('nf-e', 0.05, 0.5, 0.24, 'The water is lower than last year. Nobody says so at supper.', 5),
  { id: 'nf-p', kind: 'page-pin', x: 0.46, y: 0.28, w: 0.2, h: 0.12, z: 6, entryId: 'nf-page' },
  { id: 'nf-n', kind: 'page-pin', x: 0.72, y: 0.36, w: 0.2, h: 0.1, z: 7, entryId: 'nf-sub' },
  { id: 'nf-i', kind: 'ink', x: 0.42, y: 0.5, w: 0.2, h: 0.12, z: 8, strokes: [] },
  { id: 'nf-ab', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 9, connA: 'nf-a', connB: 'nf-b' },
  { id: 'nf-ac', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 10, connA: 'nf-a', connB: 'nf-c' },
  { id: 'nf-ap', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 11, connA: 'nf-a', connB: 'nf-p' },
];

async function board(app, ctx) {
  const room = ctx.tone === 'light' ? 'light' : 'dark';
  await app.evalJs("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-first-run-complete', '1'); history.replaceState(null, '', '/?reorg=1&nomad=1#/');");
  await app.reload();
  await waitSoft(app, "!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk', timeout: 15000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'nf-page', text: 'The map\nWhere the old channel ran before the flood.', createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: null })})`);
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'nf-sub', text: 'Night watch', pageType: 'board', boxes: [], createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: null })})`);
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: ID, text: 'The well map', pageType: 'board', boxes: BOXES, createdAt: '2026-04-02T00:00:00.000Z', origin: null, source: null })})`);
  await sleep(500);
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}'); location.hash = '#/page/${ID}'`);
  await waitSoft(app, "!!document.querySelector('.board-canvas [data-box-id=\"nf-i\"]')", { label: 'the board', timeout: 20000 });
  await waitSoft(app, "document.fonts.status === 'loaded'", { label: 'fonts' });
  await app.mouseMove(8, ctx.width > 1366 ? 1070 : 760);
  await sleep(1800);
  console.log('worn', ctx.tone, ctx.width, JSON.stringify(await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-nomad-room')]")));
}
async function selected(app, ctx) {
  await board(app, ctx);
  const a = await rect(app, '[data-box-id="nf-a"]');
  if (a) await press(app, a.l + a.w * 0.3, a.y);
  await sleep(900);
  await app.mouseMove(8, 700);
  await sleep(600);
}
async function connecting(app, ctx) {
  await selected(app, ctx);
  const h = await rect(app, '[data-box-id="nf-a"] .board-handle');
  if (h) { await press(app, h.x, h.y); await sleep(60); await press(app, h.x, h.y); }
  if (h) await app.mouseMove(h.x + 26, h.y + 22);   // the arm follows the pointer: kept short, beside the card
  await sleep(900);
  console.log('threads', ctx.tone, ctx.width, JSON.stringify(await app.evalJs("document.querySelectorAll('path.nomad-thread').length")));
}

export default { 'board-rest': board, 'board-selected': selected, 'board-connecting': connecting };
