// PROBE (never joined): what a Page with a drawing on it becomes today as a Word file and a PDF. Fable, Dec 25, 9:18: look first, tell before building.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const SEA = 'The ferry had not run since the spring tides, and the keeper of the landing wrote each day in a book that nobody else was meant to read.';
const TEXT = [1, 2, 3, 4].map((i) => `${SEA} That was the ${i} morning.`).join('\n\n');

/** The files of a zip, by name. */
function unzip(buf) {
  let e = buf.length - 22; while (e > 0 && buf.readUInt32LE(e) !== 0x06054b50) e -= 1;
  const n = buf.readUInt16LE(e + 10); let p = buf.readUInt32LE(e + 16); const out = {};
  for (let i = 0; i < n; i += 1) {
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), xl = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), at = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nl), start = at + 30 + buf.readUInt16LE(at + 26) + buf.readUInt16LE(at + 28), data = buf.subarray(start, start + size);
    out[name] = method === 8 ? zlib.inflateRawSync(data) : Buffer.from(data); p += 46 + nl + xl + cl;
  }
  return out;
}

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 900) => { const p = await at(sel); if (!p) { console.log('NOT THERE', sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, name + '.png'), Buffer.from(shot.data ?? shot.result?.data, 'base64')); };
  await app.emulateDpr(1, 1366, 900);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','plateau'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'Desk' });
  await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 'dx', text: ${J(TEXT)}, origin: 'loose', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' }); W.wrizoPatchEntry('dx', { pageSettings: { name: 'The Third Book' } }); localStorage.setItem('wrizo-mode-page-dx', 'drafting'); W.wrizoFlushNow(); return null; })()`);
  await ev("location.hash = '#/page/dx'; null");
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the Page', timeout: 30000 });
  await sleep(2000);
  // a loop round the second paragraph and an arrow in the margin beside the third, where they stand on this screen
  const geo = await ev(`(() => { const ed = document.querySelector('.forward-only-editor'), sheet = ed.closest('.wz-ink-sheet') || document.querySelector('.wz-ink-sheet') || ed.parentElement;
    const walk = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let t; const paras = [];
    while ((t = walk.nextNode())) { const m = /That was the (\\d)/.exec(t.textContent); if (m) { const r = document.createRange(); r.selectNodeContents(t); const rs = [...r.getClientRects()]; paras.push({ n: +m[1], top: Math.min(...rs.map((x) => x.top)), bottom: Math.max(...rs.map((x) => x.bottom)), left: Math.min(...rs.map((x) => x.left)), right: Math.max(...rs.map((x) => x.right)) }); } }
    const s = sheet.getBoundingClientRect(); return { sheet: { left: s.left, top: s.top, width: s.width, cls: sheet.className }, paras }; })()`);
  console.log('GEO', J(geo));
  const S = geo.sheet, n = (x, y) => ({ x: (x - S.left) / S.width, y: (y - S.top) / S.width });
  const p2 = geo.paras[1], p3 = geo.paras[2];
  const cx = (p2.left + p2.right) / 2, cy = (p2.top + p2.bottom) / 2, rx = (p2.right - p2.left) / 2 + 14, ry = (p2.bottom - p2.top) / 2 + 10;
  const loop = { points: Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return n(cx + rx * Math.cos(a), cy + ry * Math.sin(a)); }) };
  const ax = p3.right + 46, ay = (p3.top + p3.bottom) / 2;
  const arrow = [{ points: [n(ax + 40, ay), n(ax + 20, ay), n(ax - 20, ay)] }, { points: [n(ax - 6, ay - 10), n(ax - 20, ay), n(ax - 6, ay + 10)] }];
  await ev(`window.wrizoPatchEntry('dx', { strokes: ${J([loop, ...arrow])} }); window.wrizoFlushNow(); null`);
  await ev("location.hash = '#/'; null"); await sleep(700);
  await ev("location.hash = '#/page/dx'; null");
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the Page again' }); await sleep(2500);
  await frame('drawing-1-on-her-page');

  await ev("window.__blobs = []; const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; HTMLAnchorElement.prototype.click = function () {}; null");
  const bytes = () => ev("(async () => { const b = window.__blobs.at(-1); if (!b) return null; const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return { type: b.type, b64: btoa(s) }; })()");
  await app.keyCombo('e', { shift: true }); await sleep(1500);
  for (const way of ['docx', 'pdf']) {
    await press(`[data-export-way="${way}"] .wz-export-pick`, 2000);
    await frame(`drawing-2-export-window-${way}`);
    if (way === 'pdf') console.log('PDF SHEET', J(await ev("(() => { const s = document.querySelector('[data-export-window] svg[data-export-sheet=\"pdf\"]'); if (!s) return null; return { images: s.querySelectorAll('image').length, paths: s.querySelectorAll('path').length, words: [...s.querySelectorAll('text')].map((t) => t.textContent).join('|').slice(-500) }; })()")));
    const before = await ev('window.__blobs.length');
    await press('[data-export-go]', 4000);
    await app.waitFor(`window.__blobs.length > ${before}`, { label: way + ' file', timeout: 20000 }).catch(() => console.log('NO FILE', way));
    const got = await bytes();
    if (!got) continue;
    const buf = Buffer.from(got.b64, 'base64');
    if (FRAMES) fs.writeFileSync(path.join(FRAMES, 'drawing-file.' + way), buf);
    if (way === 'docx') {
      const z = unzip(buf), doc = z['word/document.xml'].toString('utf8');
      console.log('DOCX files', J(Object.keys(z)));
      console.log('DOCX drawings', (doc.match(/<w:drawing>/g) || []).length);
      console.log('DOCX words', J((doc.match(/<w:p[ >].*?<\/w:p>/g) || []).map((p) => (p.match(/<w:t[^>]*>[^<]*<\/w:t>/g) || []).map((t) => t.replace(/<[^>]+>/g, '')).join('')).filter(Boolean)));
    } else {
      const s = buf.toString('latin1');
      console.log('PDF images', (s.match(/\/Subtype\s*\/Image/g) || []).length, 'pages', (s.match(/\/Type\s*\/Page\b(?!s)/g) || []).length);
      const inflated = []; for (const m of s.matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)) { try { inflated.push(zlib.inflateSync(Buffer.from(m[1], 'latin1')).toString('latin1')); } catch { inflated.push(m[1].slice(0, 20000)); } }
      console.log('PDF path ops', inflated.reduce((a, c) => a + (c.match(/ [ml]\n| c\n/g) || []).length, 0));
    }
  }
});
console.log('PROBE: PASS');
process.exit(0);
