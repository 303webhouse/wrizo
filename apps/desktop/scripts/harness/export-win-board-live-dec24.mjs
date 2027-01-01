// EXPORT: A BOARD THAT HOLDS SHEETS GOES OUT (Fable, next-wave-2 §2; VISUAL 4.2).
//   W1  Ctrl + Shift + E on the Board opens "This Board": its Sheets counted and listed in order, the Cards of no Sheet counted as staying out, the preview drawn
//   W2  PDF: one picture for every Sheet, frames six to a page, an upright page on a page of its own, all inside the margins
//   W3  Word: the same pictures, a table for each page, her words, and the page number at the foot
//   W4  the Web Page: the same pictures and words
//   W5  her ink on white, whatever the theme (here in Flux, which is dark)
//   W6  Escape returns to the very same Board, nothing on it changed
//   W7  This Board in the Pages menu opens it too
//   W8  a Board with no Sheet answers the keys with no window
//   W9  her marks go out bare, bold where the file can: the list, the Word file and the web page hold no stars
//   W0  every page and control was reached
// Run: node scripts/harness/export-win-board-live-dec24.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's piece E, one list - Nick's yes; Fable, 1:43 am: "Move, Copy, Trash and Export for this Page: under the Page's ⋯"): "This Page"'s buttons are lines of the
// Page's row menu in the list. Each old line is kept verbatim (//>) with its successor.
import { rowMenu, pick } from './one-list/doors.mjs';

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['W1', 'W2', 'W3', 'W4', 'W9', 'W5', 'W6', 'W7', 'W8', 'W0'];
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(detail).slice(0, 900)}`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

// eight frames, two rows of a storyboard, one upright page, two Cards of no Sheet
const stroke = (pts) => ({ points: pts.map(([x, y]) => ({ x, y, p: 0.5 })) });
const SHEET = (i, shape, x, y) => ({ id: `s${i}`, kind: 'ink', sheet: shape, x, y, w: shape === 'frame' ? 0.3 : 0.2, h: shape === 'frame' ? 0.169 : 0.3, z: i, groupId: `g${i}`, seq: i,
  strokes: [stroke([[0.1, 0.2], [0.5, 0.2], [0.9, 0.2]]), stroke([[0.2, 0.35], [0.3, 0.45], [0.45, 0.35], [0.6, 0.5]])] });
const NOTE = (i, x, y, text) => ({ id: `n${i}`, kind: 'text', x, y, w: 0.3, h: 0.08, z: 20 + i, groupId: `g${i}`, text });
const WORDS = ['The boat at the quay', 'Varn comes down the steps', 'The tide turns', 'Close on the rope', 'The lantern goes out', 'Wide: the harbor', 'Her hand on the tiller', 'They are gone'];
const BOARD = [
  ...WORDS.flatMap((w, k) => { const i = k + 1, x = 0.05 + (k % 2) * 0.35, y = 0.05 + Math.floor(k / 2) * 0.28; return [SHEET(i, 'frame', x, y), NOTE(i, x, y + 0.18, w)]; }),
  SHEET(9, 'page', 0.75, 0.05), NOTE(9, 0.75, 0.37, 'The last page\nHe has **not** slept.'),
  { id: 'loose1', kind: 'text', x: 0.75, y: 0.6, w: 0.2, h: 0.08, z: 40, text: 'ask about the tides' },
  { id: 'loose2', kind: 'text', x: 0.75, y: 0.75, w: 0.2, h: 0.08, z: 41, text: 'the lantern again?' },
];
const PLAIN = [{ id: 'p1', kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.1, z: 1, text: 'No Sheet here' }];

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
/** The PDF's pages, each with its pictures (where each is drawn). */
function pdfPages(b) {
  const s = b.toString('latin1'), objects = new Map(Array.from(s.matchAll(/(\d+) 0 obj\n([\s\S]*?)\nendobj/g), (m) => [+m[1], m[2]]));
  return [...objects.values()].filter((o) => o.startsWith('<< /Type /Page /Parent')).map((o) => {
    const c = objects.get(+(o.match(/\/Contents (\d+) 0 R/) || [])[1]) ?? '';
    return Array.from(c.matchAll(/q ([\d.]+) 0 0 ([\d.]+) ([\d.-]+) ([\d.-]+) cm \/Im\d+ Do Q/g), (m) => ({ w: +m[1], h: +m[2], x: +m[3], y: +m[4] }));
  });
}

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  let html = '';
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 700) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const keep = (name, bytes) => { if (!FRAMES) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, name), bytes); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  const spy = () => ev(`window.__blobs = []; HTMLAnchorElement.prototype.click = function () {};
    if (!window.__kept) { window.__kept = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = window.__kept(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; } null`);
  const goto = async (id, ready) => {
    await ev(`location.hash = '#/page/${id}'; null`);
    if (!(await until(`location.hash.includes(${J('/page/' + id)}) && !!document.querySelector(${J(ready)}) && !document.querySelector('.wz-splash')`, `the Board ${id}`, 60000))) unreached.push(`board ${id}`);
    await sleep(1200);
    await spy();
  };
  const chord = async () => { await app.keyCombo('e', { shift: true }); await sleep(900); };
  const escape = async () => {
    for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
    await sleep(700);
  };
  const boxesOf = (id) => ev(`(() => { window.wrizoFlushNow(); return JSON.stringify(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(id)})?.boxes ?? null); })()`);
  const out = async (way, type) => {
    await ev('window.__blobs.length = 0; null');
    await press(`[data-export-quick="${way}"]`, 400);
    if (!(await until(`window.__blobs.some((b) => b.type.startsWith(${J(type)}))`, `${way} written`, 40000))) { unreached.push(`${way} file`); return Buffer.alloc(0); }
    const got = await ev(`(async () => { const b = window.__blobs.filter((x) => x.type.startsWith(${J(type)})).pop(); const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); })()`);
    return Buffer.from(got || '', 'base64');
  };
  const text = (sel) => ev(`(document.querySelector(${J(sel)})?.textContent ?? '').replace(/\\s+/g, ' ').trim()`);

  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Ninth Boat'); const p = W.wrizoCreateBinder('Draft One', 'book', d.id ?? d); const pid = p.id ?? p;
    const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, ...row });
    mk({ id: 'ch-1', text: 'They left at dusk.', orderIndex: 0, pageType: 'manuscript' }, 0);
    mk({ id: 'story', pageType: 'board', text: 'Storyboard', boxes: ${J(BOARD)} }, 1);
    mk({ id: 'plain', pageType: 'board', text: 'Notes', boxes: ${J(PLAIN)} }, 2);
    W.wrizoFlushNow(); return true; })()`);
  await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
  await fresh();

  // W8 first: a Board with no Sheet
  await goto('plain', '.board-box[data-box-id="p1"]');
  await chord();
  ok('W8', !(await ev("!!document.querySelector('[data-export-window]')")), 'a window opened');

  // W1
  await goto('story', '.board-sheet-canvas');
  await ev("window.__board = document.querySelector('.board-sheet-canvas'); null");
  const before = await boxesOf('story');
  await chord();
  const open = await until("!!document.querySelector('[data-export-window][data-scope=\"board\"] [data-export-board-side]')", 'This Board', 15000);
  await until("!!document.querySelector('[data-export-window] [data-export-sheet=\"pdf\"] image')", 'the preview', 30000);
  const w1 = { sum: await text('[data-export-window] [data-export-sum]'), rows: await ev("[...document.querySelectorAll('[data-export-window] [data-export-sheet-row] b')].map((b) => b.textContent).join(' ')"),
    left: await text('[data-export-window] [data-export-left]'), images: await ev("document.querySelectorAll('[data-export-window] [data-export-sheet=\"pdf\"] image').length"), pager: await text('[data-export-window] [data-export-pager] span') };
  await frame('export-board-machina-2560');
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('W1', open && w1.sum === '9 Sheets' && w1.rows === '1 2 3 4 5 6 7 8 9' && w1.left === '2 Cards stay out: they belong to no Sheet.' && w1.images === 6 && w1.pager.includes('1') && w1.pager.includes('3'), w1);
  ok('W1', open && w1.sum === '9 Sheets' && w1.rows === '1 2 3 4 5 6 7 8 9' && w1.left === '2 Notes stay out: they belong to no Sheet.' && w1.images === 6 && w1.pager.includes('1') && w1.pager.includes('3'), w1);

  // W2
  const pdfBytes = await out('pdf', 'application/pdf');
  keep('export-board.pdf', pdfBytes);
  const pdf = pdfPages(pdfBytes), pics = pdf.flat();
  ok('W2', pdf.map((p) => p.length).join() === '6,2,1' && pics.every((p) => p.x >= 53.9 && p.x + p.w <= 558.1 && p.y >= 53.9 && p.y + p.h <= 738.1), { pages: pdf.map((p) => p.length), pics });

  // W3
  await press('[data-export-way="docx"] .wz-export-pick', 700);
  const docxBytes = await out('docx', 'application/vnd');
  keep('export-board.docx', docxBytes);
  const docx = unzip(docxBytes), xml = (docx['word/document.xml'] ?? Buffer.alloc(0)).toString('utf8');
  const media = Object.keys(docx).filter((n) => n.startsWith('word/media/'));
  ok('W3', media.length === 9 && (xml.match(/<w:tbl>/g) || []).length === 3 && (xml.match(/<w:drawing>/g) || []).length === 9 && WORDS.every((w) => xml.includes(w)) && xml.includes('The last page')
    && !xml.includes('ask about the tides') && (docx['word/footer1.xml'] ?? Buffer.alloc(0)).toString().includes(' PAGE '), { media: media.length, tables: (xml.match(/<w:tbl>/g) || []).length });

  // W4
  await press('[data-export-way="html"] .wz-export-pick', 700);
  html = (await out('html', 'text/html')).toString('utf8');
  keep('export-board.html', html);
  ok('W4', (html.match(/<figure>/g) || []).length === 9 && (html.match(/src="data:image\/jpeg;base64,/g) || []).length === 9 && WORDS.every((w) => html.includes(w)) && /<h1>Storyboard<\/h1>/.test(html) && !html.includes('ask about the tides'), html.slice(0, 200));

  // W9 - her marks: bare in the list and the files, bold where the file can
  const rows = await ev("[...document.querySelectorAll('[data-export-window] [data-export-sheet-row] span')].map((s) => s.textContent)");
  const marks = { row: rows?.[8] ?? '', word: xml.includes('<w:rPr><w:b/><w:bCs/></w:rPr><w:t xml:space="preserve">not</w:t>'), wordStars: xml.includes('**'), web: html.includes('He has <strong>not</strong> slept.'), webStars: html.includes('**') };
  ok('W9', marks.row === 'The last page He has not slept.' && marks.word && !marks.wordStars && marks.web && !marks.webStars, marks);

  // W6 - Escape, and the Board as it was
  await escape();
  const gone = !(await ev("!!document.querySelector('[data-export-window]')"));
  const same = await ev("window.__board === document.querySelector('.board-sheet-canvas')");
  const after = await boxesOf('story');
  ok('W6', gone && same && before === after && before !== 'null', { gone, same, changed: before !== after, before: before?.slice(0, 80) });

  // W5 - her ink on white, in a dark theme
  await ev("window.wrizoTheme.set('flux'); null"); await sleep(1500);
  await spy();
  await chord();
  await until("!!document.querySelector('[data-export-window] [data-export-sheet=\"pdf\"] image')", 'the preview in Flux', 30000);
  await frame('export-board-flux-2560');
  await press('[data-export-way="docx"] .wz-export-pick', 700);
  const flux = unzip(await out('docx', 'application/vnd'));
  const first = flux['word/media/image1.jpeg'] ?? Buffer.alloc(0);
  const seen = !first.length ? { w: 0 } : await ev(`(async () => { const bytes = Uint8Array.from(atob(${J(first.toString('base64'))}), (c) => c.charCodeAt(0)); const img = await createImageBitmap(new Blob([bytes], { type: 'image/jpeg' }));
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const lum = (x, y) => { const d = g.getImageData(x, y, 1, 1).data; return Math.round((d[0] + d[1] + d[2]) / 3); };
    return { w: img.width, h: img.height, paper: lum(Math.round(img.width / 2), Math.round(img.height * 0.9)), line: Math.min(...[-3, -2, -1, 0, 1, 2, 3].map((k) => lum(Math.round(img.width * 0.7), Math.round(img.width * 0.2) + k))) }; })()`);
  ok('W5', seen.w === 1200 && seen.h === 675 && seen.paper > 240 && seen.line < 120, seen);
  await escape();

  // W7 - the Pages menu
  await ev("window.wrizoTheme.set('machina'); null"); await sleep(1200);
  //> await press('[data-reorg-rail] [data-category="reorg-docs"]', 900);
  await press('[data-reorg-rail] [data-category="plan"]', 900);
  //> await until("!!document.querySelector('[data-board-acts]')", 'This Board in the Pages menu', 8000);
  await until("!!document.querySelector('[data-onelist]')", 'the Boards tab', 8000); await rowMenu(app, await ev("(location.hash.match(/#\\/page\\/([^?/]+)/) || [])[1] || null"));
  await frame('export-board-menu-machina-2560');
  //> await press('[data-board-acts] [data-page-act="export"]', 900);
  await pick(app, '/^Export$/'); await sleep(900);
  ok('W7', await ev("!!document.querySelector('[data-export-window][data-scope=\"board\"]')"), 'no window');
  await app.emulateDpr(1, 1366, 768); await sleep(900);
  await frame('export-board-machina-1366');
  ok('W0', unreached.length === 0, unreached);
  // the web page itself, as a browser shows it (last: it takes the app's place)
  if (FRAMES && html) {
    await app.emulateDpr(1, 1366, 768);
    await ev(`document.open(); document.write(${J(html)}); document.close(); null`); await sleep(1500);
    await frame('export-board-webpage-1366');
  }
});

for (const n of NAMES) if (!checks.some((c) => c.name === n)) ok(n, false, 'not reached');
const failed = NAMES.filter((n) => checks.some((c) => c.name === n && !c.pass));
console.log(failed.length ? `\nEXPORT-WIN-BOARD-LIVE VERIFY: FAIL - ${failed.length}/${NAMES.length} failed` : `\nEXPORT-WIN-BOARD-LIVE VERIFY: PASS (${NAMES.length} checks)`);
process.exit(failed.length ? 1 : 0);
