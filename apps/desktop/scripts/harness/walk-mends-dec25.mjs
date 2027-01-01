// THE WALK'S MENDS (INK, Dec 25: one writer who draws and writes, from an empty account, no reload).
// (Fable, Dec 31: no Board shows the die to a writer any more. 'wrizo-die' = '1' is a builder's key that shows it, so that what is in the tray stays checked here; that no writer sees it is import-board-dec31's to say.)
//   W1  Free Write's microphone lies on no word of the foot row, in the four looks at 1366
//   W2  a person kept from the Silhouettes lands clear of the squares on the Board's edges
//   W3  Trace Over says itself with a sign, and puts the pen in her hand, the picture dimmed
//   W4  an open Sheet's tools stay where they are when her first stroke brings Undo and Redo; in every look its Undo and Redo stand in the line of the size (the box is only as wide as that line needs: at 1100 beside her
//       Script the three stand whole, visual-2-script S7)
//   W5  two drawings pinned on a Board are told apart: each card draws its own (MOBILE-B's walk, 8)
//   W6  a very large drawing (160,000 points) draws its card, and the Board stands (Fable, 3:29)
//   W7  Frames opens with the plain rectangle in hand: a drag makes a panel, and pressing it again keeps it (Fable, 3:29)
//   W8  the Board she was sent to from a Page leaves by Export under that Page's name, not as "Untitled"
//   W9  a drawing's little picture is not painted again while its card is dragged (Fable, 3:54)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt, oldSign } = await import('../menu-at.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const EXPECTED = 12;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const js = (app, code) => { return app.evalJs(code); };   // braced: the seam guard (item141) reads a helper from its own braces
const one = async (name, fn) => { try { await fn(); } catch (e) { ok(name, false, String((e && e.message) || e).slice(0, 400)); } };
const press = async (app, expr, button = 'left') => {
  if (button === 'left') { const by = await oldSign(app, expr); if (by !== null) return by; }   // NOMAD, Dec 26: a Board's squares stand round Nomad's one floating sign
  const at = await js(app, `(() => { const e = ${expr}; if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  if (!at) return false;
  await app.mouseMove(at.x, at.y); await sleep(40);
  if (button === 'left') { await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); } else {
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: at.x, y: at.y, button: 'right', buttons: 2, clickCount: 1 });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: at.x, y: at.y, button: 'right', buttons: 0, clickCount: 1 });
  }
  await sleep(900);
  return true;
};
const q = (sel) => `document.querySelector(${JSON.stringify(sel)})`;
/** a small plain picture, written where a file chooser can take it */
const picture = () => {
  const W = 120, H = 90, px = Buffer.alloc((W * 3 + 1) * H, 150);
  for (let y = 0; y < H; y++) px[y * (W * 3 + 1)] = 0;
  const crc = (b) => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } let r = 0xffffffff; for (const v of b) r = t[(r ^ v) & 255] ^ (r >>> 8); return (r ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const body = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(body)); return Buffer.concat([len, body, c]); };
  const head = Buffer.alloc(13); head.writeUInt32BE(W, 0); head.writeUInt32BE(H, 4); head[8] = 8; head[9] = 2;
  const file = path.join(os.tmpdir(), 'walk-mends-dec25.png');
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(px)), chunk('IEND', Buffer.alloc(0))]));
  return file;
};

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await js(app, "localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-die','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','plateau'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'Desk' });
  await js(app, "window.wrizoCreateJournalPage({ id: 'wm-p', text: 'one two three four five six seven eight nine ten eleven twelve', source: 'page', origin: 'loose' }); window.wrizoCreateJournalPage({ id: 'wm-b', text: 'Sketch', pageType: 'board', boxes: [], strokes: [], createdAt: '2026-01-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");

  for (const theme of ['plateau', 'machina', 'flux', 'nomad']) {
    await one(`W1 [${theme}]`, async () => {
      await js(app, `window.wrizoTheme.set('${theme}'); location.hash = '#/'; null`);
      await sleep(900);
      await js(app, "location.hash = '#/page/wm-p'; null");
      await sleep(2000);
      await js(app, "(() => { const m = document.querySelector('.reorg-top [data-mode-key=\"freewrite\"], .desk-mode-tab[data-mode-key=\"freewrite\"]'); if (m && m.getAttribute('aria-pressed') !== 'true') m.click(); return null; })()");
      await sleep(1200);
      await app.mouseMove(700, 300); await sleep(2200);
      const got = await js(app, "(() => { const b = document.querySelector('[data-dictate-button]'); if (!b) return { mic: null }; const r = (e) => { const x = e.getBoundingClientRect(); return [Math.round(x.left), Math.round(x.top), Math.round(x.right), Math.round(x.bottom)]; }; const words = [...document.querySelectorAll('.desk-frame-stage *, .desk-frame *')].filter((e) => !e.children.length && !e.closest('.wz-dictate') && (e.textContent || '').trim() && e.getBoundingClientRect().width && e.getBoundingClientRect().top > innerHeight - 140 && getComputedStyle(e).visibility !== 'hidden'); const mic = r(b); const over = words.filter((e) => { const c = r(e); return c[0] < mic[2] && mic[0] < c[2] && c[1] < mic[3] && mic[1] < c[3]; }).map((e) => (e.textContent || '').trim().slice(0, 20)); return { mic, words: words.length, over }; })()");
      ok(`W1 [${theme}]: Free Write's microphone lies on no word of the foot row`, !!got.mic && got.words > 0 && got.over.length === 0, got);
    });
  }

  await one('W2', async () => {
    await js(app, "window.wrizoTheme.set('plateau'); location.hash = '#/page/wm-b'; null");
    await app.waitFor("!!document.querySelector('[data-dice-mark]')", { label: 'the dice', timeout: 20000 });
    await sleep(1500);
    await press(app, q('[data-dice-mark]'));
    await press(app, "[...document.querySelectorAll('button, [role=\"tab\"]')].find((b) => (b.getAttribute('aria-label') || b.getAttribute('title') || '') === 'Silhouettes')");
    await sleep(2500);
    const sheet = await js(app, "(() => { const b = document.querySelector('.wz-ppl-sheet svg')?.getBoundingClientRect(); return b ? { x: b.left, y: b.top, w: b.width, h: b.height } : null; })()");
    if (sheet) { const x = Math.round(sheet.x + sheet.w * 0.37), y = Math.round(sheet.y + sheet.h * 0.6); await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(1500); }
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> const kept = await press(app, "[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Keep as a New Person')");
    const kept = await press(app, "[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Keep as New Person')");
    await sleep(2000);
    const got = await js(app, "(() => { const cards = [...document.querySelectorAll('.board-canvas .board-box')].map((c) => c.getBoundingClientRect()); const squares = [...document.querySelectorAll('.wz-edge')].map((e) => e.getBoundingClientRect()); const hit = cards.filter((c) => squares.some((s) => c.left < s.right && s.left < c.right && c.top < s.bottom && s.top < c.bottom)); return { cards: cards.length, squares: squares.length, under: hit.length, at: cards.map((c) => [Math.round(c.left), Math.round(c.top)]) }; })()");
    ok('W2: a person kept from the Silhouettes lands clear of the squares on the Board\'s edges', kept && got.cards === 1 && got.squares >= 2 && got.under === 0, { kept, sheet: !!sheet, ...got });
  });

  await one('W3', async () => {
    await js(app, "window.wrizoCreateJournalPage({ id: 'wm-t', text: 'Trace', pageType: 'board', boxes: [], strokes: [], createdAt: '2026-01-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); location.hash = '#/page/wm-t'; null");
    await app.waitFor("!!document.querySelector('[data-board-edge=\"picture\"]')", { label: 'the Picture square', timeout: 20000 });
    await sleep(1500);
    await press(app, q('[data-board-edge="picture"]'));
    const input = await app.cdp('Runtime.evaluate', { expression: "document.querySelector('input[type=file][accept=\"image/*\"]')" });
    await app.cdp('DOM.setFileInputFiles', { files: [picture()], objectId: input.result.objectId });
    await app.waitFor("!!document.querySelector('img.board-photo')", { label: 'the picture', timeout: 15000 });
    await sleep(1500);
    await press(app, "document.querySelector('img.board-photo')", 'right');
    const row = await js(app, "(() => { const b = [...document.querySelectorAll('[role=\"menuitem\"], button')].find((x) => x.textContent.trim() === 'Trace Over'); return b ? { sign: !!b.querySelector('svg') } : null; })()");
    await press(app, "[...document.querySelectorAll('[role=\"menuitem\"], button')].find((x) => x.textContent.trim() === 'Trace Over')");
    await sleep(1500);
    const got = await js(app, "({ pen: document.querySelector('.wz-board-ink-sheet')?.getAttribute('data-ink') === 'true', tools: !!document.querySelector('.wz-sliver-panel[data-open=\"true\"] .wz-ink-face'), dimmed: !!document.querySelector('.board-box[data-traced]') })");
    ok('W3: Trace Over says itself with a sign, and puts the pen in her hand over the dimmed picture', !!row && row.sign && got.pen && got.tools && got.dimmed, { row, ...got });
  });

  await one('W4', async () => {
    await js(app, "window.wrizoCreateJournalPage({ id: 'wm-s', text: 'Pages', pageType: 'board', boxes: [], strokes: [], createdAt: '2026-01-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); location.hash = '#/page/wm-s'; null");
    await app.waitFor("!!document.querySelector('[data-board-edge=\"draw\"]')", { label: 'the Draw square', timeout: 20000 });
    await sleep(1500);
    await press(app, q('[data-board-edge="draw"]'));
    await app.waitFor("!!document.querySelector('.wz-sliver-panel .wz-ink-face')", { label: 'the Ink tools', timeout: 15000 });
    if (await js(app, "document.querySelector('.wz-sliver-panel .wz-ink-studio')?.getAttribute('aria-expanded') === 'false'")) await press(app, q('.wz-sliver-panel .wz-ink-studio'));
    if (await js(app, "document.querySelector('.wz-sliver-panel [data-ink-row=\"sheets\"]')?.getAttribute('aria-expanded') !== 'true'")) await press(app, q('.wz-sliver-panel [data-ink-row="sheets"]'));   // the row may stand open from the Board before
    await press(app, q('.wz-sliver-panel .wz-sheet-new[data-sheet="page"]'));
    await app.waitFor("!!document.querySelector('.wz-sheet-pop .wz-sheet-draw') && !!document.querySelector('.wz-sheet-tools [data-ink-row]')", { label: 'the Sheet', timeout: 15000 });
    await sleep(1500);
    const top = () => js(app, "Math.round(document.querySelector('.wz-sheet-tools [data-ink-row]').getBoundingClientRect().top)");
    const before = await top();
    await app.penStroke('.wz-sheet-draw', [{ x: 0.2, y: 0.2 }, { x: 0.4, y: 0.3 }, { x: 0.6, y: 0.2 }]);
    await sleep(1500);
    const after = await top();
    const undo = await js(app, "!!document.querySelector('.wz-sheet-tools .wz-ink-turns button')");
    const rows = [];
    for (const theme of ['plateau', 'machina', 'flux', 'nomad']) {
      await js(app, `window.wrizoTheme.set('${theme}'); null`); await sleep(1200);
      rows.push(await js(app, `(() => { const b = document.querySelector('.wz-sheet-tools'), s = b?.querySelector('.wz-ink-size'), t = b?.querySelector('.wz-ink-turns'); if (!b || !s || !t) return { theme: '${theme}', there: false }; const sr = s.getBoundingClientRect(), tr = t.getBoundingClientRect(); return { theme: '${theme}', there: true, off: Math.round((tr.top + tr.height / 2) - (sr.top + sr.height / 2)), wide: Math.round(b.getBoundingClientRect().width) }; })()`));
    }
    await js(app, "window.wrizoTheme.set('plateau'); null");
    ok('W4: an open Sheet\'s tools stay where they are when her first stroke brings Undo and Redo, and in every look those stand in the line of the size', undo && Math.abs(after - before) <= 2 && rows.every((r) => r.there && Math.abs(r.off) <= 6), { before, after, undo, rows });
  });

  await one('W5', async () => {
    await js(app, `(() => {
      const W = window, at = '2026-01-01T00:00:00.000Z';
      W.wrizoCreateJournalPage({ id: 'wm-pins', text: 'Pinned', pageType: 'board', boxes: [], strokes: [], createdAt: at, source: 'page', origin: 'loose' });
      const line = (pts) => [{ points: pts.map(([x, y]) => ({ x, y })) }];
      W.wrizoCreateJournalPage({ id: 'wm-d1', text: '', createdAt: at, source: 'page', origin: 'loose' });
      W.wrizoCreateJournalPage({ id: 'wm-d2', text: '', createdAt: at, source: 'page', origin: 'loose' });
      W.wrizoPatchEntry('wm-d1', { strokes: line([[0.2, 0.2], [0.5, 0.5], [0.8, 0.2]]) });
      W.wrizoPatchEntry('wm-d2', { strokes: line([[0.2, 0.5], [0.8, 0.5]]) });
      W.wrizoPinPageToBoard('wm-d1', 'wm-pins', { display: true }); W.wrizoPinPageToBoard('wm-d2', 'wm-pins', { display: true }); W.wrizoFlushNow(); return true;
    })()`);
    await js(app, "location.hash = '#/page/wm-pins'; null");
    await app.waitFor("document.querySelectorAll('.board-box').length >= 2", { label: 'the two pins', timeout: 20000 });
    await sleep(2000);
    const got = await js(app, "(() => [...document.querySelectorAll('.board-box')].map((b) => { const c = b.querySelector('[data-sketch-thumb]'); if (!c) return { thumb: false, words: b.textContent.trim().slice(0, 30) }; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, sum = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) { n += 1; sum += (i % (c.width * 4)) + Math.floor(i / (c.width * 4)) * 7; } return { thumb: true, painted: n, mark: sum }; }))()");
    ok('W5: two drawings pinned on a Board each draw their own', got.length === 2 && got.every((g) => g.thumb && g.painted > 30) && got[0].mark !== got[1].mark, got);
    // a red corner on the first picture: a repaint would wipe it
    const at = await js(app, "(() => { const c = document.querySelector('[data-sketch-thumb]'); const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#ff0000'; x.fillRect(0, 0, 4, 4); const r = c.closest('.board-box').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + 14) }; })()");
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y);
    for (let i = 1; i <= 8; i++) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x + i * 8, y: at.y + i * 6, button: 'left', buttons: 1 }); await sleep(60); }
    await app.mouseUp(at.x + 64, at.y + 48); await sleep(1200);
    const after = await js(app, "(() => { const c = document.querySelector('[data-sketch-thumb]'); const p = c.getContext('2d').getImageData(1, 1, 1, 1).data; const r = c.closest('.board-box').getBoundingClientRect(); return { red: p[0] > 200 && p[1] < 60 && p[3] > 200, moved: Math.round(r.left + r.width / 2) }; })()");
    ok("W9: a drawing's little picture is not painted again while its card is dragged", after.red && after.moved - at.x > 30, { ...after, from: at.x });
  });

  await one('W6', async () => {
    await js(app, `(() => {
      const W = window, at = '2026-01-01T00:00:00.000Z';
      W.wrizoCreateJournalPage({ id: 'wm-big', text: 'Big', pageType: 'board', boxes: [], strokes: [], createdAt: at, source: 'page', origin: 'loose' });
      W.wrizoCreateJournalPage({ id: 'wm-d3', text: '', createdAt: at, source: 'page', origin: 'loose' });
      W.wrizoPatchEntry('wm-d3', { strokes: Array.from({ length: 4000 }, (_, i) => ({ points: Array.from({ length: 40 }, (_, k) => ({ x: 0.1 + 0.8 * ((k / 40 + i * 0.013) % 1), y: 0.05 + 0.9 * ((i * 0.0071) % 1) })) })) });
      W.wrizoPinPageToBoard('wm-d3', 'wm-big', { display: true }); W.wrizoFlushNow(); return true;
    })()`);
    await js(app, "location.hash = '#/page/wm-big'; null");
    await app.waitFor("document.querySelectorAll('.board-box').length >= 1", { label: 'the big pin', timeout: 30000 });
    await sleep(3000);
    const got = await js(app, "(() => { const c = document.querySelector('[data-sketch-thumb]'); if (!c) return { thumb: false, words: document.body.innerText.slice(0, 80) }; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n += 1; return { thumb: true, painted: n }; })()");
    ok('W6: a drawing of 160,000 points draws its card, and the Board stands', got.thumb && got.painted > 30, got);
  });

  await one('W7', async () => {
    await js(app, "window.wrizoCreateJournalPage({ id: 'wm-f', text: 'Frames', pageType: 'board', boxes: [], strokes: [], createdAt: '2026-01-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); location.hash = '#/page/wm-f'; null");
    await app.waitFor("!!document.querySelector('[data-board-edge=\"draw\"]')", { label: 'the Draw square', timeout: 20000 });
    await sleep(1500);
    await press(app, q('[data-board-edge="draw"]'));
    await app.waitFor("!!document.querySelector('.wz-sliver-panel .wz-ink-face')", { label: 'the Ink tools', timeout: 15000 });
    if (await js(app, "document.querySelector('.wz-sliver-panel .wz-ink-studio')?.getAttribute('aria-expanded') === 'false'")) await press(app, q('.wz-sliver-panel .wz-ink-studio'));
    if (await js(app, "document.querySelector('.wz-sliver-panel [data-ink-row=\"sheets\"]')?.getAttribute('aria-expanded') !== 'true'")) await press(app, q('.wz-sliver-panel [data-ink-row="sheets"]'));   // the row may stand open from the Board before
    await press(app, q('.wz-sliver-panel .wz-sheet-new[data-sheet="page"]'));
    await app.waitFor("!!document.querySelector('.wz-sheet-pop .wz-sheet-draw') && !!document.querySelector('.wz-sheet-tools [data-ink-row=\"frames\"]')", { label: 'the Sheet', timeout: 15000 });
    await sleep(1500);
    await press(app, q('.wz-sheet-tools [data-ink-row="frames"]'));
    const armed = await js(app, "document.querySelector('.wz-sheet-tools [data-screen=\"free\"]')?.getAttribute('aria-pressed') === 'true'");
    await press(app, q('.wz-sheet-tools [data-screen="free"]'));
    const still = await js(app, "document.querySelector('.wz-sheet-tools [data-screen=\"free\"]')?.getAttribute('aria-pressed') === 'true'");
    await app.penStroke('.wz-sheet-draw', [{ x: 0.2, y: 0.2 }, { x: 0.5, y: 0.3 }, { x: 0.8, y: 0.45 }]);
    await sleep(2500);
    const kinds = await js(app, "(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'wm-f'); return (e?.boxes || []).filter((b) => b.sheet).flatMap((b) => (b.strokes || []).map((s) => s.shape?.kind || 'line')); })()");
    ok('W7: Frames opens with the plain rectangle in hand; pressing it keeps it; a drag makes a panel', armed && still && kinds.length === 1 && kinds[0] === 'frame', { armed, still, kinds });
  });

  await one('W8', async () => {
    await js(app, "window.wrizoCreateJournalPage({ id: 'wm-exp', text: 'Low water at the third step', createdAt: '2026-01-01T00:00:00.000Z', source: 'page', origin: 'loose' }); localStorage.setItem('wrizo-mode-page-wm-exp', 'drafting'); window.wrizoFlushNow(); location.hash = '#/page/wm-exp'; null");
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the Page', timeout: 20000 });
    await sleep(1500);
    await menuAt(app, 'left', 'ink');
    await app.waitFor("!!document.querySelector('.wz-sliver-panel .wz-ink-face')", { label: 'the Ink tools', timeout: 15000 });
    if (await js(app, "document.querySelector('.wz-sliver-panel .wz-ink-studio')?.getAttribute('aria-expanded') === 'false'")) await press(app, q('.wz-sliver-panel .wz-ink-studio'));
    await press(app, q('.wz-ink-door'));
    await app.waitFor("!!document.querySelector('.board-canvas') && !!document.querySelector('.wz-sliver-panel [data-ink-row=\"sheets\"]')", { label: 'the Board', timeout: 20000 });
    await sleep(1500);
    if (await js(app, "document.querySelector('.wz-sliver-panel [data-ink-row=\"sheets\"]')?.getAttribute('aria-expanded') !== 'true'")) await press(app, q('.wz-sliver-panel [data-ink-row="sheets"]'));   // the row may stand open from the Board before
    await press(app, q('.wz-sliver-panel .wz-sheet-new[data-sheet="page"]'));
    await app.waitFor("!!document.querySelector('.wz-sheet-pop .board-popup-done')", { label: 'the Sheet', timeout: 15000 });
    await sleep(1000);
    await press(app, q('.wz-sheet-pop .board-popup-done'));
    await sleep(2500);
    // SUCCESSOR (Fable, Dec 30; Nick, 7:14 am: the top row is the views' alone): a Board that goes out has Export under More. As it stood, verbatim:
    //> await press(app, "document.querySelector('[aria-label^=\"Download\"]')");
    await press(app, q('[data-board-more]')); await sleep(500); await press(app, q('[data-board-export-door]'));
    await app.waitFor("!!document.querySelector('[data-export-doc]')", { label: 'the Export window', timeout: 15000 });
    const name = await js(app, "document.querySelector('[data-export-doc]').textContent");
    ok('W8: the Board she was sent to from a Page leaves under that Page\'s name, not as Untitled', /Low water at the third step/.test(name) && !/Untitled/.test(name), { name });
  });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`); if (!c.pass) bad += 1; }
if (checks.length !== EXPECTED) { bad += 1; console.log(`FAIL  ${checks.length} checks ran; ${EXPECTED} expected`); }
console.log(bad ? `\nWALK-MENDS-DEC25 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nWALK-MENDS-DEC25 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
