// ENTER TAKES HER UNDER HER DRAWING (Fable, Dec 26, 3:30; walk 5: words written after a drawing ran straight through it). Real strokes with the pointer, real keys.
//   EU1  at the end of her words, a drawing wholly below: one Enter begins the next line under it
//   EU2  one Backspace straight after takes the whole step back to the line right under her words
//   EU3  from then Enter is an ordinary Enter until she draws again
//   EU4  she draws again, Enter clears it, and Ctrl+Z brings her back to the line right under her words
//   EU5  in the middle of her words, and under a drawing that runs into her last line, Enter is an ordinary Enter
//   EU6  in Word the drawing stands in its own room between her paragraphs, not behind them; in the PDF her next words stand under it
// Run: node scripts/harness/enter-under-drawing-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
import zlib from 'node:zlib';
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 6;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };
const WORDS = 'The boat came in before light, and nobody on the quay would say what was in it.\nMaren counted the crates twice.';
const unzip = (buf) => {
  let e = buf.length - 22; while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e -= 1;
  const out = {}; let p = buf.readUInt32LE(e + 16);
  for (let i = 0; i < buf.readUInt16LE(e + 10); i += 1) {
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), at = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nl), start = at + 30 + buf.readUInt16LE(at + 26) + buf.readUInt16LE(at + 28), data = buf.subarray(start, start + size);
    out[name] = method === 8 ? zlib.inflateRawSync(data) : Buffer.from(data); p += 46 + nl + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  return out;
};

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const press = async (sel, wait = 900) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
  const drag = async (pts) => { await mouse('mousePressed', pts[0][0], pts[0][1]); for (const p of pts.slice(1)) { await mouse('mouseMoved', p[0], p[1]); await sleep(16); } await mouse('mouseReleased', pts.at(-1)[0], pts.at(-1)[1]); await sleep(500); };
  const ED = '.forward-only-editor';
  const text = () => ev(`[...document.querySelector('${ED}').querySelectorAll('.wz-row')].map((r) => r.textContent.replace(/\\u200b/g, '')).join('\\n')`);   // (her Page's own: the page count keeps a hidden copy)
  const toEnd = async () => { await ev(`(() => { const ed = document.querySelector('${ED}'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`); await sleep(300); };
  // where the last words stand, and where her caret's row and the lowest ink are, on the screen
  const geo = () => ev(`(() => { const ed = document.querySelector('${ED}'), sheet = ed.closest('.wz-ink-sheet').getBoundingClientRect(), rows = [...ed.querySelectorAll('.wz-row')];
    const words = rows.filter((r) => r.textContent.replace(/\\u200b/g, '').trim()).at(-1).getBoundingClientRect(), a = getSelection().anchorNode, row = (a?.nodeType === 1 ? a : a?.parentElement)?.closest('.wz-row');
    const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === window.__id);
    const inkLow = Math.max(0, ...(e?.strokes ?? []).filter((s) => !s.eraser).flatMap((s) => s.points.map((p) => sheet.top + p.y * sheet.width)));
    return { wordsBottom: words.bottom, left: words.left, rowTop: row ? row.getBoundingClientRect().top : null, inkLow }; })()`);
  const open = async (id) => {
    await ev("location.hash = '#/'; null"); await sleep(500);
    await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(WORDS)}, origin: 'loose', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-' + ${J(id)}, 'drafting'); W.wrizoFlushNow(); window.__id = ${J(id)}; return null; })()`);
    await ev(`location.hash = '#/page/${id}'; null`);
    await until(`!!document.querySelector('${ED} .wz-row') && !document.querySelector('.wz-splash')`, 'the page', 60000);
    await sleep(1500);
  };
  /** A boat (or a line) drawn with the Ink tab; then the Text tab, and her caret at the end. `dy` from the last words' foot. */
  const draw = async (dy, tall = 70) => {
    await menuAt(app, 'left', 'ink'); await sleep(700);
    const g = await geo(), panel = await ev("Math.round(document.querySelector('.wz-sliver-panel')?.getBoundingClientRect().right ?? 0)");
    const x = Math.max(Math.round(g.left) + 60, panel + 40), y = Math.round(g.wordsBottom + dy);
    await drag([[x, y], [x + 40, y + tall], [x + 160, y + tall], [x + 200, y], [x, y]]);
    await sleep(2600);
    await menuAt(app, 'left', 'text'); await sleep(300);
    await toEnd();
  };

  await app.emulateDpr(1, 1366, 900);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');

  await open('eu');
  await draw(60);
  await app.key('Enter'); await sleep(600);
  let g = await geo(), t = await text();
  ok('EU1: one Enter begins the next line under her drawing', g.rowTop !== null && g.inkLow > g.wordsBottom + 40 && g.rowTop >= g.inkLow - 1 && g.rowTop - g.inkLow < 45 && t.startsWith(WORDS + '\n\n\n') && t.replace(/\n+$/, '') === WORDS, { g, t });
  await app.key('Backspace'); await sleep(600);
  t = await text();
  ok('EU2: one Backspace straight after takes the whole step back', t === WORDS + '\n', t);
  await app.key('Enter'); await sleep(600);
  t = await text();
  ok('EU3: then Enter is an ordinary Enter', t === WORDS + '\n\n', t);

  await draw(200);
  const before = await text();
  await app.key('Enter'); await sleep(600);
  g = await geo(); const jumped = await text(), under = g.rowTop >= g.inkLow - 1;
  await app.keyCombo('z'); await sleep(700);
  t = await text();
  ok('EU4: she draws again, Enter clears it, and Ctrl+Z brings her back under her words', under && jumped.length > before.length + 1 && t === before + '\n', { under, before, jumped, t });

  await open('eu5');
  await draw(60);
  await ev(`(() => { const row = document.querySelector('${ED} .wz-row'), w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT), n = w.nextNode(); document.querySelector('${ED}').focus(); const s = getSelection(); s.removeAllRanges(); const r = document.createRange(); r.setStart(n, 8); r.collapse(true); s.addRange(r); return true; })()`);
  await sleep(300); await app.key('Enter'); await sleep(600);
  const middle = await text();
  await open('eu5b');
  await draw(-14, 90);
  await app.key('Enter'); await sleep(600);
  const over = await text();
  ok('EU5: in the middle of her words, and under a drawing that runs into her last line, Enter is ordinary', middle.split('\n').length === 3 && middle.replace('\n', '') === WORDS && over === WORDS + '\n', { middle, over });

  await open('eu6');
  await draw(50);
  await app.key('Enter'); await sleep(500);
  await app.typeKeys('Under the boat she wrote this.'); await sleep(2800);
  await ev("window.__blobs = []; const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; HTMLAnchorElement.prototype.click = function () {}; null");
  await app.keyCombo('e', { shift: true });
  await until("!!document.querySelector('[data-export-window] [data-export-way=\"docx\"]')", 'the window', 20000); await sleep(900);
  await press('[data-export-way="docx"] .wz-export-pick', 2000);
  await press('[data-export-go]', 3500);
  await until('window.__blobs.length > 0', 'the Word file', 30000);
  const b64 = await ev("(async () => { const b = window.__blobs.at(-1); if (!b) return ''; const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); })()");
  const xml = b64 ? unzip(Buffer.from(b64, 'base64'))['word/document.xml']?.toString('utf8') ?? '' : '';
  const paras = (xml.match(/<w:p>[\s\S]*?<\/w:p>/g) ?? []).map((p) => (/<wp:inline /.test(p) ? 'DRAWING' : /behindDoc="1"/.test(p) ? 'BEHIND' : p.replace(/<[^>]+>/g, '').slice(0, 14)));
  await press('[data-export-way="pdf"] .wz-export-pick', 3000);
  await until("!!document.querySelector('[data-export-window] svg[data-export-sheet=\"pdf\"] image[data-drawing]')", 'the drawn page', 20000);
  const pdf = await ev(`(() => { const s = document.querySelector('[data-export-window] svg[data-export-sheet="pdf"]'); if (!s) return null;
    const i = s.querySelector('image[data-drawing]'), words = [...s.querySelectorAll('text')].find((t) => t.textContent.startsWith('Under the boat'));
    return i && words ? { inkTop: +i.getAttribute('y'), inkBottom: +i.getAttribute('y') + +i.getAttribute('height'), words: +words.getAttribute('y') } : null; })()`);
  ok('EU6: Word gives the drawing its own room between her paragraphs; in the PDF her next words stand under it', J(paras.slice(-3)) === J(['The boat came ', 'DRAWING', 'Under the boat']) && !!pdf && pdf.words - 8 >= pdf.inkBottom, { paras, pdf });
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nENTER-UNDER-DRAWING VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nENTER-UNDER-DRAWING VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
