// LETTERING GOES OUT AT ONE SIZE FROM EITHER VIEW OF THE BOARD (EXPORT; Fable, Dec 26, 7:52 pm: from the Storyboard view it went out twice too large; that is the view she exports a storyboard from)
//   LV0  premise: from each view, the Board's PDF holds her two comic pages and the comic book file two pictures
//   LV1  from the Board's Cards, a Card set larger goes out larger (the reference for the two below)
//   LV2  from the Storyboard view, the Board's PDF: each lettering is the size it was from Cards
//   LV3  from the Storyboard view, the comic book file: the same
//   LV4  every page and control was reached
//   LV5  from the Storyboard view each lettering is within a tenth of its size from Cards (the Board is narrower than the window)
//   LV6  the same on a Board whose canvas she widened
// Run: node scripts/harness/export-lettering-view-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['LV0', 'LV1', 'LV2', 'LV3', 'LV4', 'LV5', 'LV6'];
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(detail).slice(0, 900)}`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

const stroke = (pts) => ({ points: pts.map(([x, y]) => ({ x, y, p: 0.5 })) });
const W = 0.2, H = 0.3, at = (i) => ({ x: 0.02 + i * 0.23, y: 0.02 });
const LAID = { boom: { x: 0.05, y: 0.05, w: 0.12, h: 0.04 }, crash: { x: 0.27, y: 0.05, w: 0.15, h: 0.055 } };
const card = (id, b, z, more) => ({ id, kind: 'text', ...b, z, ...more });
const BOARD = [{ id: 'm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'storyboard', homeView: 'open' },
  ...[0, 1].map((i) => ({ id: `p${i}`, kind: 'ink', sheet: 'page', ...at(i), w: W, h: H, z: i + 1, seq: i + 1, strokes: [stroke([[0.05, 1.4], [0.95, 1.4]])] })),
  card('boom', LAID.boom, 40, { text: 'BOOM' }), card('crash', LAID.crash, 41, { text: 'CRASH', fontSize: 16 })];   // 11 is the standard size

/** The app's own PDF (store/pdfWriter.ts: uncompressed): every page's pictures, top to bottom and left to right. */
function pictures(b) {
  const s = b.toString('latin1'), objs = new Map();
  for (const m of s.matchAll(/(\d+) 0 obj\n/g)) {
    const p = m.index + m[0].length, h = s.slice(p, p + 4000).match(/^<<([\s\S]*?)>>\nstream\n/);
    if (h) objs.set(Number(m[1]), { d: h[1], st: b.subarray(p + h[0].length, p + h[0].length + Number(h[1].match(/\/Length (\d+)/)[1])) });
    else objs.set(Number(m[1]), { d: s.slice(p, s.indexOf('\nendobj', p)) });
  }
  const tree = [...objs.values()].find((o) => /\/Type \/Pages\b/.test(o.d));
  if (!tree) return [];
  return [...tree.d.match(/\/Kids \[([^\]]*)\]/)[1].matchAll(/(\d+) 0 R/g)].flatMap((k) => {
    const page = objs.get(Number(k[1]));
    const xo = new Map([...(page.d.match(/\/XObject << ([\s\S]*?) >>/)?.[1] ?? '').matchAll(/\/Im(\d+) (\d+) 0 R/g)].map((m) => [m[1], Number(m[2])]));
    const ops = objs.get(Number(page.d.match(/\/Contents (\d+) 0 R/)[1])).st.toString('latin1');
    return [...ops.matchAll(/([\d.]+) 0 0 ([\d.]+) (-?[\d.]+) (-?[\d.]+) cm \/Im(\d+) Do/g)].map((m) => ({ x: Number(m[3]), y: Number(m[4]), jpeg: objs.get(xo.get(m[5])).st })).sort((m, n) => n.y - m.y || m.x - n.x).map((p) => p.jpeg);
  });
}
/** A stored zip's files, by name, as bytes. */
function unzip(b) {
  const out = {};
  for (let p = 0; p + 30 <= b.length && b.readUInt32LE(p) === 0x04034b50;) {
    const size = b.readUInt32LE(p + 18), n = b.readUInt16LE(p + 26), x = b.readUInt16LE(p + 28);
    out[b.slice(p + 30, p + 30 + n).toString()] = b.slice(p + 30 + n + x, p + 30 + n + x + size);
    p += 30 + n + x + size;
  }
  return out;
}

const unreached = [];
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const point = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
    const press = async (sel, wait = 700) => { const p = await point(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const keep = (name, bytes) => { if (!FRAMES) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, name), bytes); };
    const fresh = async () => {
      await ev('window.__was = 1; null');
      await app.reload();
      return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
    };
    const chord = async () => { await app.keyCombo('e', { shift: true }); await sleep(900); return until("!!document.querySelector('[data-export-window] [data-export-way=\"cbz\"]')", 'the window with its comic ways', 30000); };
    const escape = async () => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 }); await sleep(900); };
    const out = async (way, type, name) => {
      await ev('window.__blobs.length = 0; null');
      await press(`[data-export-quick="${way}"]`, 400);
      if (!(await until(`window.__blobs.some((b) => b.type === ${J(type)})`, `${name} written`, 40000))) { unreached.push(name); return Buffer.alloc(0); }
      const got = await ev(`(async () => { const b = window.__blobs.filter((x) => x.type === ${J(type)}).pop(); const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); })()`);
      return Buffer.from(got || '', 'base64');
    };
    /** Both files as they go out of the view she is in: each one's two page pictures. */
    const both = async (view) => {
      if (!(await chord())) unreached.push(`the window from ${view}`);
      const pdf = pictures(await out('pdf', 'application/pdf', `${view} PDF`));
      const book = unzip(await out('cbz', 'application/vnd.comicbook+zip', `${view} comic book file`));
      const cbz = Object.keys(book).sort().map((n) => book[n]);
      pdf.forEach((j, i) => keep(`view-${view}-pdf-${i + 1}.jpg`, j));
      cbz.forEach((j, i) => keep(`view-${view}-cbz-${i + 1}.jpg`, j));
      await escape();
      return { pdf, cbz };
    };
    /** The height of a laid Card's lettering on its page's picture, as a share of the picture's width (the Card's thin edge is lighter than the letters and is left out). */
    const tall = (jpeg, b, f) => (jpeg ? ev(`(async () => { const bytes = Uint8Array.from(atob(${J(jpeg.toString('base64'))}), (c) => c.charCodeAt(0)); const img = await createImageBitmap(new Blob([bytes], { type: 'image/jpeg' })); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const x0 = Math.round(${(b.x - f.x) / W + 0.012} * img.width), y0 = Math.round(${(b.y - f.y) / H + 0.01} * img.height), w = Math.round(${b.w / W - 0.024} * img.width), h = Math.round(${b.h / H - 0.02} * img.height);
      const d = g.getImageData(x0, y0, w, h).data; let top = -1, foot = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i] + d[i + 1] + d[i + 2] < 250) { if (top < 0) top = y; foot = y; } }
      return top < 0 ? 0 : (foot - top + 1) / img.width; })()`) : 0);
    const sizes = async (pages) => ({ boom: await tall(pages[0], LAID.boom, at(0)), crash: await tall(pages[1], LAID.crash, at(1)) });
    const near = (a, b) => b > 0 && Math.abs(a - b) / b <= 0.25;
    const shares = (v) => ({ boom: Number(v.boom.toFixed(4)), crash: Number(v.crash.toFixed(4)) });
    const close = (a, b) => ['boom', 'crash'].every((k) => b[k] > 0 && Math.abs(a[k] - b[k]) / b[k] <= 0.1);
    const widthOf = (sel) => ev(`document.querySelector(${J(sel)})?.clientWidth ?? 0`);

    await app.emulateDpr(1, 2560, 1250);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await fresh();
    await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 'comic', pageType: 'board', text: 'Issue One', origin: 'loose', source: 'page', createdAt: '2026-12-26T00:00:01.000Z', boxes: ${J(BOARD)} });
      W.wrizoCreateJournalPage({ id: 'wide', pageType: 'board', text: 'Issue Two', origin: 'loose', source: 'page', createdAt: '2026-12-26T00:00:02.000Z', boxes: ${J([{ ...BOARD[0], canvasW: 3200, canvasH: 2400 }, ...BOARD.slice(1)])} }); W.wrizoFlushNow(); return true; })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await fresh();

    await ev("location.hash = '#/page/comic'; null");
    if (!(await until("location.hash.includes('/page/comic') && !!document.querySelector('.board-box[data-box-id=\"boom\"] .board-text') && !document.querySelector('.wz-splash')", 'the Board and its Cards', 60000))) unreached.push('the Board');
    await sleep(2000);
    await ev(`window.__blobs = []; HTMLAnchorElement.prototype.click = function () {}; if (!window.__kept) { window.__kept = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = window.__kept(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; } null`);
    const cards = await both('cards');
    const wrapInCards = await widthOf('.board-canvas-wrap');
    await press('.wz-view-words:not(.wz-view-menu) [data-view="storyboard"]', 1500);
    const faces = await ev("!!document.querySelector('.board-box[data-box-id=\"boom\"] .board-text')");
    const story = await both('storyboard');
    const areaInStoryboard = await widthOf('.board-area');

    ok('LV0 premise: from each view, two page pictures in the PDF and two in the comic book file', [cards.pdf, cards.cbz, story.pdf, story.cbz].every((v) => v.length === 2), { cards: [cards.pdf.length, cards.cbz.length], story: [story.pdf.length, story.cbz.length] });
    const a = await sizes(cards.pdf), b = await sizes(cards.cbz), c = await sizes(story.pdf), d = await sizes(story.cbz);
    ok("LV1 from the Board's Cards, a Card set larger goes out larger", [a, b].every((v) => v.boom > 0 && v.crash / v.boom > 1.25 && v.crash / v.boom < 1.7), { pdf: shares(a), cbz: shares(b) });
    ok("LV2 from the Storyboard view, the Board's PDF: each lettering is the size it was from Cards", near(c.boom, a.boom) && near(c.crash, a.crash), { cards: shares(a), storyboard: shares(c), facesInStoryboardView: faces });
    ok('LV3 from the Storyboard view, the comic book file: the same', near(d.boom, b.boom) && near(d.crash, b.crash), { cards: shares(b), storyboard: shares(d) });
    ok('LV5 from the Storyboard view each lettering is within a tenth of its size from Cards', close(c, a) && close(d, b), { cards: shares(a), storyboard: shares(c), comic: shares(d), wrapInCards, areaInStoryboard });
    await ev("location.hash = '#/page/wide'; null");
    if (!(await until("location.hash.includes('/page/wide') && !!document.querySelector('.board-box[data-box-id=\"boom\"] .board-text') && !document.querySelector('.wz-splash')", 'the widened Board and its Cards', 60000))) unreached.push('the widened Board');
    await sleep(2000);
    const wideCards = await both('wide-cards');
    await press('.wz-view-words:not(.wz-view-menu) [data-view="storyboard"]', 1500);
    const wideStory = await both('wide-storyboard');
    const e = await sizes(wideCards.pdf), f = await sizes(wideStory.pdf), g = await sizes(wideCards.cbz), h = await sizes(wideStory.cbz);
    ok('LV6 the same on a Board whose canvas she widened', close(f, e) && close(h, g), { cards: shares(e), storyboard: shares(f), comicCards: shares(g), comic: shares(h) });
    ok('LV4 every page and control was reached', unreached.length === 0, unreached);
  });
} catch (e) {
  ok('the run ended', false, String(e));
}
const failed = checks.filter((c) => !c.pass).length;
const missing = NAMES.filter((n) => !checks.some((c) => c.name.startsWith(`${n} `)));
console.log(`EXPORT-LETTERING-VIEW-LIVE-DEC26 VERIFY: ${failed || missing.length ? 'FAIL' : 'PASS'} - ${checks.length - failed} of ${NAMES.length}`);
process.exit(failed || missing.length ? 1 : 0);
