// PRESETS-B: COMIC PAGES OUT, LIVE (Fable, Dec 24, 8:06 pm). Machina; a Board seeded through the app's seams; real presses in the Export window.
//   C1  a Board with comic pages has two ways more, Comic Book File and Webtoon Strip, with their number keys; a storyboard Board has the three it had
//   C2  Comic Book File: its pages in the preview, numbered; what stays out is said
//   C3  the .cbz: one picture a page, 001.jpg on, 1600 x 2400, her Card drawn on its page; no screen frame, nothing blank
//   C4  the Webtoon Strip: pictures 800 wide, none taller than 1280, cut between the pages' panels
//   C5  Escape returns to the very same Board, nothing on it changed
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/comic-out-dec24-live.mjs     WR_FRAMES=<dir> for pictures
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WANT = 5;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const FRAMES = process.env.WR_FRAMES;

const line = (a, b, c, d) => ({ points: [{ x: a, y: b }, { x: c, y: d }] });
const panel = (x0, y0, x1, y1) => ({ shape: { kind: 'frame', a: { x: x0, y: y0 }, b: { x: x1, y: y1 } }, points: [[x0, y0], [x1, y0], [x1, y0], [x1, y1], [x1, y1], [x0, y1], [x0, y1], [x0, y0]].map(([x, y]) => ({ x, y })) });
const sheet = (id, shape, seq, x, strokes) => ({ id, kind: 'ink', sheet: shape, x, y: 0.02, w: 0.2, h: shape === 'page' ? 0.3 : 0.1125, z: seq, seq, strokes });
const COMIC = [
  sheet('p1', 'page', 1, 0.02, [panel(0.05, 0.05, 0.95, 0.7), panel(0.05, 0.75, 0.95, 1.45)]),
  { id: 'boom', kind: 'text', x: 0.06, y: 0.07, w: 0.1, h: 0.035, z: 9, text: 'BOOM' },
  sheet('p2', 'page', 2, 0.25, [line(0.1, 0.1, 0.9, 1.4)]),
  sheet('screen', 'frame', 3, 0.48, [line(0.1, 0.1, 0.9, 0.5)]),
  sheet('blank', 'page', 4, 0.71, []),
  { id: 'beside', kind: 'text', x: 0.02, y: 0.6, w: 0.2, h: 0.06, z: 10, text: 'ask about this' },
];
const STORY = [sheet('f1', 'frame', 1, 0.02, [line(0.1, 0.1, 0.9, 0.5)])];

/** A stored zip's files, by name, as bytes. */
function unzip(b) {
  const out = {};
  for (let at = 0; at + 30 <= b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out[b.slice(at + 30, at + 30 + n).toString()] = b.slice(at + 30 + n + x, at + 30 + n + x + size);
    at += 30 + n + x + size;
  }
  return out;
}
/** A JPEG's width and height, from its frame header. */
function sizeOf(b) {
  for (let at = 2; at + 9 < b.length;) {
    const mark = b[at + 1], long = b.readUInt16BE(at + 2);
    if (mark >= 0xc0 && mark <= 0xc3) return [b.readUInt16BE(at + 7), b.readUInt16BE(at + 5)];
    at += 2 + long;
  }
  return null;
}

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 700) => { const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const text = (sel) => ev(`(document.querySelector(${J(sel)})?.textContent ?? '').replace(/\\s+/g, ' ').trim()`);
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000); };
  const spy = () => ev(`window.__blobs = []; HTMLAnchorElement.prototype.click = function () {}; if (!window.__kept) { window.__kept = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = window.__kept(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; } null`);
  const goto = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); await until(`location.hash.includes(${J('/page/' + id)}) && !!document.querySelector('.board-sheet-canvas') && !document.querySelector('.wz-splash')`, `the Board ${id}`, 60000); await sleep(1200); await spy(); };
  const chord = async () => { await app.keyCombo('e', { shift: true }); await sleep(900); };
  const escape = async () => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 }); await sleep(700); };
  const boxesOf = (id) => ev(`(() => { window.wrizoFlushNow(); return JSON.stringify(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(id)})?.boxes ?? null); })()`);
  const ways = () => ev("[...document.querySelectorAll('[data-export-window] [data-export-way]')].map((c) => c.getAttribute('data-export-way')).join(' ')");
  const out = async (way, type) => {
    await ev('window.__blobs.length = 0; null');
    await press(`[data-export-quick="${way}"]`, 400);
    if (!(await until(`window.__blobs.some((b) => b.type === ${J(type)})`, `${way} written`, 40000))) return Buffer.alloc(0);
    const got = await ev(`(async () => { const b = window.__blobs.filter((x) => x.type === ${J(type)}).pop(); const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); })()`);
    return Buffer.from(got || '', 'base64');
  };

  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Ninth Boat'); const p = W.wrizoCreateBinder('Draft One', 'book', d.id ?? d); const pid = p.id ?? p;
    const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, ...row });
    mk({ id: 'comic', pageType: 'board', text: 'Issue One', boxes: ${J(COMIC)} }, 1);
    mk({ id: 'story', pageType: 'board', text: 'Storyboard', boxes: ${J(STORY)} }, 2);
    W.wrizoFlushNow(); return true; })()`);
  await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
  await fresh();

  // C1
  await goto('story'); await chord();
  await until("!!document.querySelector('[data-export-window] [data-export-way]')", 'This Board', 15000);
  const three = await ways();
  await escape();
  await goto('comic');
  const before = await boxesOf('comic');
  await chord();
  await until("!!document.querySelector('[data-export-window] [data-export-way=\"strip\"]')", 'This Board with comic ways', 15000);
  const five = await ways(), keys = await text('[data-export-window] .wz-export-keys');
  ok('C1 a Board with comic pages has two ways more with their number keys; a storyboard has three', three === 'pdf docx html' && five === 'pdf docx html cbz strip' && keys.includes('1–5'), { three, five, keys });

  // C2
  await press('[data-export-way="cbz"] .wz-export-pick', 900);
  await until("!!document.querySelector('[data-export-window] img[data-export-comic=\"cbz\"]')", 'the comic preview', 30000);
  const c2 = { pager: await text('[data-export-window] [data-export-pager] span'), rows: await ev("[...document.querySelectorAll('[data-export-window] [data-export-comic-row] b')].map((b) => b.textContent).join(' ')"), left: await text('[data-export-window] [data-export-left]') };
  await shot('export-cbz-2560');
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note, so one word covers both). The old line:
  //> ok('C2 Comic Book File shows its pages, numbered, and says what stays out', c2.pager === 'Page 1 of 2' && c2.rows === '1 2' && c2.left === 'Your notes, Cards off the page and blank pages stay out.', c2);
  ok('C2 Comic Book File shows its pages, numbered, and says what stays out', c2.pager === 'Page 1 of 2' && c2.rows === '1 2' && c2.left === 'Your Notes and blank pages stay out.', c2);

  // C3
  const cbz = unzip(await out('cbz', 'application/vnd.comicbook+zip'));
  const names = Object.keys(cbz), sizes = names.map((n) => sizeOf(cbz[n]));
  // her Card stands on page one, at 0.2 to 0.7 across and 0.25 to 0.425 down (in page widths): words there, dark on white
  const inked = names.length ? await ev(`(async () => { const img = new Image(); img.src = 'data:image/jpeg;base64,' + ${J((cbz[names[0]] ?? Buffer.alloc(0)).toString('base64'))}; await img.decode(); const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const g = c.getContext('2d'); g.drawImage(img, 0, 0); const W = c.width; const d = g.getImageData(Math.round(W * 0.22), Math.round(W * 0.27), Math.round(W * 0.4), Math.round(W * 0.1)).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 100) n++; return n; })()`) : 0;
  ok('C3 the .cbz is one picture a page, 001.jpg on, 1600 x 2400, her Card drawn on its page', J(names) === J(['001.jpg', '002.jpg']) && sizes.every((s) => J(s) === J([1600, 2400])) && inked > 200, { names, sizes, inked });

  // C4
  await press('[data-export-way="strip"] .wz-export-pick', 900);
  await until("!!document.querySelector('[data-export-window] img[data-export-comic=\"strip\"]')", 'the strip preview', 30000);
  await shot('export-strip-2560');
  const counted = await text('[data-export-window] [data-export-pager] span');
  const strip = unzip(await out('strip', 'application/zip'));
  const pieces = Object.keys(strip).map((n) => sizeOf(strip[n]));
  ok('C4 the Webtoon Strip is pictures 800 wide, none over 1280 tall, cut between the pages', J(Object.keys(strip)) === J(['001.jpg', '002.jpg']) && J(pieces) === J([[800, 1240], [800, 1200]]) && counted === 'Picture 1 of 2', { names: Object.keys(strip), pieces, counted });
  await app.emulateDpr(1, 1366, 768); await sleep(700);
  await shot('export-strip-1366');

  // C5
  await escape();
  const after = await boxesOf('comic');
  ok('C5 Escape returns to the very same Board, nothing on it changed', !(await ev("!!document.querySelector('[data-export-window]')")) && before === after, { same: before === after });

  const good = checks.filter((c) => c.pass).length;
  console.log(good === WANT && checks.length === WANT ? `\nCOMIC-OUT-DEC24-LIVE VERIFY: PASS (${good} checks)` : `\nCOMIC-OUT-DEC24-LIVE VERIFY: FAIL - ${checks.length - good}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);
