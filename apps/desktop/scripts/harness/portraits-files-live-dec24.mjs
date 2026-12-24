// EXPORT: CHARACTERS WITH PORTRAITS LEAVE WITH THEM (Fable, Dec 24). A Doc with a Characters Section (Maren with her picture and a line let in; Jory with none; Tam with a kept Silhouette) and a
// chapter. In the Export window:
//   PF1  Word: the sheet sets each person in a row, Maren's picture loaded and left of her words, the other two places empty
//   PF2  Web page: the file holds the three rows with Maren's picture inside it (450 x 600, cut 3 by 4 from a wide one) and no file's id
//   PF3  Word: the file holds that one picture and three rows
//   PF4  PDF: the sheet draws the picture at the left of her words
//   PF0  every page and control was reached
// Run: node scripts/harness/portraits-files-live-dec24.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['PF1', 'PF2', 'PF3', 'PF4', 'PF0'];
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(detail).slice(0, 900)}`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const AT = '2026-12-24T01:00:00.000Z';
const card = (id, i, cardKind, text, extra = {}) => ({ id, kind: 'text', x: 40, y: 40 + i * 120, w: 240, h: 100, z: i + 1, ...(cardKind ? { cardKind } : {}), text, ...extra });
const on = { on: true, at: AT };
const CAST = { kind: 'characters', board: { id: 'ppl', at: AT }, cards: {
  maren: { show: { line: on, portrait: on }, held: { line: { mine: 'Harbourmaster of Varn.', at: AT } } },
  jory: { show: { portrait: on }, held: {} }, tam: { show: { portrait: on }, held: {} } } };
/** A JPEG's width and height, from its frame header. */
const jpegSize = (b) => { for (let i = 2; i + 9 < b.length;) { if (b[i] !== 0xff) return null; const m = b[i + 1], len = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + len; } return null; };
function unzip(b) {
  const out = {};
  for (let at = 0; at + 30 < b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out[b.slice(at + 30, at + 30 + n).toString()] = b.slice(at + 30 + n + x, at + 30 + n + x + size);
    at += 30 + n + x + size;
  }
  return out;
}

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 700) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoFiles && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  /** A file the window wrote, taken from the download it asked for. */
  const written = async (type, label) => {
    if (!(await until(`window.__blobs.some((b) => b.type.startsWith(${J(type)}))`, label, 30000))) return null;
    return Buffer.from(await ev(`(async () => { const b = window.__blobs.filter((x) => x.type.startsWith(${J(type)})).pop(); const bytes = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < bytes.length; i += 4096) s += String.fromCharCode(...bytes.subarray(i, i + 4096)); return btoa(s); })()`), 'base64');
  };
  /** The sheet's rows of people: where each picture place and its words stand, and whether a picture loaded. */
  const rows = () => ev(`(() => [...document.querySelectorAll('[data-export-window] [data-export-sheet] figure.wz-cast-entry')].map((f) => { const p = f.querySelector('.wz-cast-picture'), w = f.querySelector('.wz-cast-words'), img = p.querySelector('img'); const a = p.getBoundingClientRect(), b = w.getBoundingClientRect(); return { words: w.textContent.replace(/\\s+/g, ' ').trim(), img: !!img, loaded: !!img && img.complete && img.naturalWidth > 0, left: a.right <= b.left + 1, box: [Math.round(a.width), Math.round(a.height)], overlap: a.top < b.bottom && b.top < a.bottom }; }))()`);

  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  // no file server answers here: her picture stays on the device, as it does when she has no connection
  await ev("const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('offline')) : real(u, o)); null");
  const added = await ev("(async () => { const k = document.createElement('canvas'); k.width = 400; k.height = 300; const g = k.getContext('2d'); g.fillStyle = '#C5CBD3'; g.fillRect(0, 0, 400, 300); g.fillStyle = '#3A424B'; g.beginPath(); g.arc(200, 100, 60, 0, 7); g.fill(); g.fillRect(130, 170, 140, 130); const blob = await new Promise((r) => k.toBlob(r, 'image/png')); return window.wrizoFiles.addFile(new File([blob], 'maren.png', { type: 'image/png' })); })()");
  const ref = added && added.ok ? added.ref : 'file:none';
  const PEOPLE = [card('maren', 0, 'person', 'Maren\nHarbourmaster of Varn.', { fields: { portrait: { e: 'ppl', b: 'pic' } } }), card('jory', 1, 'person', 'Jory'), card('tam', 2, 'person', 'Tam', { fields: { portrait: { e: '', v: 1 } } }), card('pic', 3, undefined, 'A photograph', { file: ref })];
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Draft One'); const pid = p.id ?? p;
    const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, ...row });
    mk({ id: 'cast', text: '', orderIndex: 0, pageType: 'manuscript' }, 0); mk({ id: 'ch-1', text: 'Maren waited for Jory and Tam by the hook.', orderIndex: 1, pageType: 'manuscript' }, 1);
    mk({ id: 'ppl', pageType: 'board', text: 'People', boxes: ${J(PEOPLE)} }, 2);
    W.wrizoPatchEntry('cast', { orderIndex: 0, pageSettings: { name: 'Characters', builds: ${J(CAST)} } });
    W.wrizoPatchEntry('ch-1', { orderIndex: 1, pageSettings: { name: 'The Ninth Berth' } }); W.wrizoFlushNow(); return true; })()`);
  const had = await ev(`window.wrizoFiles.fileUrl(${J(ref)}).then((u) => String(u))`);
  if (!had.startsWith('blob:')) unreached.push(`her picture is not on this device: ${had}`);
  await ev("window.wrizoTheme?.set('machina'); window.machina2Clock?.('23:00'); window.__blobs = []; const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; HTMLAnchorElement.prototype.click = function () {}; null");
  await ev("localStorage.setItem('wrizo-mode-page-cast', 'drafting'); location.hash = '#/page/cast'; null");
  if (!(await until("!!document.querySelector('[data-built-list]') && !document.querySelector('.wz-splash')", 'the Characters page', 60000))) unreached.push('cast page');
  await sleep(1200);
  await app.keyCombo('e', { shift: true }); await sleep(900);
  if (!(await until("!!document.querySelector('[data-export-window] [data-export-way=\"docx\"]')", 'the window', 10000))) unreached.push('window');
  await press('[data-export-way="docx"] .wz-export-pick', 900);
  await until("!!document.querySelector('[data-export-window] [data-export-sheet] figure.wz-cast-entry img')", 'the sheet', 15000);
  await sleep(1500);
  const word = await rows();
  await frame('portraits-word-machina-2560');
  ok('PF1 Word: each person in a row, her picture loaded and left of her words, the other places empty',
    word.length === 3 && word[0].img && word[0].loaded && /Harbourmaster/.test(word[0].words) && !word[1].img && !word[2].img && word.every((r) => r.left && r.overlap && r.box[0] > 20 && r.box[1] > r.box[0]), word);

  await press('[data-export-way="html"] .wz-export-pick', 900);
  await press('[data-export-window] [data-export-go]', 400);
  const web = (await written('text/html', 'the web page'))?.toString('utf8') ?? '';
  const src = /<div class="wz-cast-picture"><img src="data:image\/jpeg;base64,([^"]+)" alt="Maren"/.exec(web);
  ok('PF2 Web page: three rows, Maren\'s picture inside the file at 450 x 600, and no file\'s id',
    (web.match(/<figure class="wz-fig wz-cast-entry">/g) ?? []).length === 3 && !!src && J(jpegSize(Buffer.from(src[1], 'base64'))) === J([450, 600]) && web.includes('figure.wz-cast-entry{display:flex') && !web.includes('file:') && !web.includes('data-fig-file') && !web.includes('\u0003'),
    { rows: (web.match(/wz-cast-entry/g) ?? []).length, size: src ? jpegSize(Buffer.from(src[1], 'base64')) : null, bytes: web.length });

  await ev("window.__blobs = []; null");
  if (!(await ev("!!document.querySelector('[data-export-window]')"))) { await app.keyCombo('e', { shift: true }); await sleep(900); }
  await press('[data-export-way="docx"] .wz-export-pick', 900);
  await press('[data-export-window] [data-export-go]', 400);
  const docx = await written('application/vnd.openxmlformats', 'the Word file');
  const z = docx ? unzip(docx) : {};
  const xml = z['word/document.xml']?.toString('utf8') ?? '';
  const media = Object.keys(z).filter((n) => n.startsWith('word/media/'));
  ok('PF3 Word: one picture, 450 x 600, and three rows',
    (xml.match(/<w:tbl>/g) ?? []).length === 3 && media.length === 1 && J(jpegSize(z[media[0]])) === J([450, 600]) && xml.includes('descr="Maren"') && xml.includes('Harbourmaster'),
    { tables: (xml.match(/<w:tbl>/g) ?? []).length, media });

  if (!(await ev("!!document.querySelector('[data-export-window]')"))) { await app.keyCombo('e', { shift: true }); await sleep(900); }
  await press('[data-export-way="pdf"] .wz-export-pick', 900);
  await until("!!document.querySelector('[data-export-window] svg[data-export-sheet=\"pdf\"] image')", 'the PDF sheet', 25000);
  await sleep(1000);
  const sheet = await ev(`(() => { const s = document.querySelector('[data-export-window] svg[data-export-sheet="pdf"]'); if (!s) return null; const img = [...s.querySelectorAll('image')].map((i) => ({ x: +i.getAttribute('x'), y: +i.getAttribute('y'), w: +i.getAttribute('width'), h: +i.getAttribute('height') })); const t = [...s.querySelectorAll('text')].filter((e) => e.textContent.trim() === 'Maren' || /Harbourmaster/.test(e.textContent)).map((e) => ({ x: +e.getAttribute('x'), y: +e.getAttribute('y'), s: e.textContent.trim().slice(0, 40) })); return { img, t }; })()`);
  await frame('portraits-pdf-machina-2560');
  ok('PF4 PDF: the sheet draws the picture at the left of her words',
    !!sheet && sheet.img.length === 1 && Math.abs(sheet.img[0].w - 54) < 0.5 && Math.abs(sheet.img[0].h - 72) < 0.5 && sheet.t.length >= 1 && sheet.t.every((t) => t.x >= sheet.img[0].x + sheet.img[0].w + 10 && t.y > sheet.img[0].y && t.y < sheet.img[0].y + sheet.img[0].h + 2),
    sheet);

  await app.emulateDpr(1, 1366, 768);
  await press('[data-export-way="docx"] .wz-export-pick', 900);
  await sleep(1200);
  await frame('portraits-word-machina-1366');
  await ev("window.wrizoTheme?.set('flux'); null"); await sleep(1500);
  await frame('portraits-word-flux-1366');
  ok('PF0 every page and control was reached', unreached.length === 0, unreached);
});

const failed = NAMES.filter((n) => !checks.some((c) => c.name.startsWith(n + ' ') && c.pass));
console.log(failed.length ? `\nPORTRAITS-FILES-LIVE VERIFY: FAIL - ${failed.length}/${NAMES.length} failed` : `\nPORTRAITS-FILES-LIVE VERIFY: PASS (${NAMES.length} checks)`);
process.exitCode = failed.length ? 1 : 0;
