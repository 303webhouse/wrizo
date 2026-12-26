// A FIGURE MADE UNDER HER DRAWING (Fable, Dec 26, 5:21; walk 5: a Table made at the end of her words went straight through her boat). Real presses in the Figures tab; her drawing seeded from where her words stand.
//   FU1  a Table made at the end of her words goes under the drawing, her words untouched; Ctrl+Z takes the table and the room together
//   FU2  a Chart does the same
//   FU3  and a Picture from a file of hers
//   FU4  a figure made in the middle of her words is put where she is, with no room added
//   FU5  in Word the drawing stands between her words and the table, not behind either
//   FU6  a drawing under a table, with a figure made after it: in the web page and in Word the order is table, drawing, figure
// Run: node scripts/harness/figure-under-drawing-dec26.mjs (from apps/desktop, after the web build)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 6;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };
const WORDS = 'The boat came in before light, and nobody on the quay would say what was in it.\nMaren counted the crates twice.';
const DIR = fs.mkdtempSync(path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'figunder-'));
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
  const press = async (sel, wait = 1200) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x - 6, p.y - 6); await app.mouseMove(p.x, p.y); await sleep(600); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const setFiles = async (selector, files) => { const doc = await app.cdp('DOM.getDocument', { depth: 0 }); const node = await app.cdp('DOM.querySelector', { nodeId: doc.root.nodeId, selector }); if (!node.nodeId) return false; await app.cdp('DOM.setFileInputFiles', { nodeId: node.nodeId, files }); return true; };
  const ED = '.forward-only-editor';
  const stored = (id) => ev(`(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(id)})?.text ?? ''; })()`);
  const caretAt = (row, end) => ev(`(() => { const ed = document.querySelector('${ED}'); ed.focus(); const s = getSelection(), r = document.createRange(); if (${end}) { r.selectNodeContents(ed); r.collapse(false); } else { const one = ed.querySelectorAll('.wz-row')[${row}], w = document.createTreeWalker(one, NodeFilter.SHOW_TEXT), n = w.nextNode(); r.setStart(n, 8); r.collapse(true); } s.removeAllRanges(); s.addRange(r); return true; })()`);
  const geo = (id) => ev(`(() => { const ed = document.querySelector('${ED}'), sheet = ed.closest('.wz-ink-sheet').getBoundingClientRect(), rows = [...ed.querySelectorAll('.wz-row')];
    const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)});
    const low = Math.max(0, ...(e?.strokes ?? []).flatMap((s) => s.points.map((p) => sheet.top + p.y * sheet.width))), top = Math.min(9e9, ...(e?.strokes ?? []).flatMap((s) => s.points.map((p) => sheet.top + p.y * sheet.width)));
    const figs = rows.filter((r) => r.querySelector('.md-fig') && r.getBoundingClientRect().height > 2).map((r) => r.getBoundingClientRect().top);
    return { inkTop: top, inkLow: low, figs }; })()`);
  /** A fresh paper Page, with a boat drawn `dy` below her last words. */
  const open = async (id, text = WORDS, dy = 50) => {
    await ev("location.hash = '#/'; null"); await sleep(500);
    await ev(`(() => { const W = window, p = W.wrizoCreateProject('Salt Road ' + ${J(id)}); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'paper', middleTab: 'figures' } });
      W.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(text)}, projectId: p.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-01T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-' + ${J(id)}, 'drafting'); W.wrizoFlushNow(); return null; })()`);
    await ev(`location.hash = '#/page/${id}'; null`);
    await until(`!!document.querySelector('${ED} .wz-row') && !document.querySelector('.wz-splash')`, 'the page', 60000);
    await sleep(1800);
    const pts = await ev(`(() => { const ed = document.querySelector('${ED}'), s = ed.closest('.wz-ink-sheet').getBoundingClientRect(), rows = [...ed.querySelectorAll('.wz-row')].filter((r) => r.getBoundingClientRect().height > 2 && r.textContent.trim()); const b = rows.at(-1).getBoundingClientRect(), x = b.left + 60, y = b.bottom + ${dy};
      return [[x, y], [x + 40, y + 60], [x + 160, y + 60], [x + 200, y], [x, y]].map(([px, py]) => ({ x: (px - s.left) / s.width, y: (py - s.top) / s.width })); })()`);
    await ev("location.hash = '#/'; null"); await sleep(600);
    await ev(`window.wrizoPatchEntry(${J(id)}, { strokes: [{ points: ${J(pts)} }] }); window.wrizoFlushNow(); null`);
    await ev(`location.hash = '#/page/${id}'; null`);
    await until(`!!document.querySelector('${ED} .wz-row')`, 'the page again'); await sleep(1800);
  };
  const figures = async () => { await app.mouseMove(140, 420); await sleep(500); await menuAt(app, 'left', 'figures'); await until("!!document.querySelector('[data-figure-make=table]')", 'the makes', 9000); };
  const make = {
    table: async () => { await figures(); await press('[data-figure-make="table"]', 1800); },
    chart: async () => { await figures(); await press('[data-figure-make="chart"]', 1500); await press('[data-chart-row="0"] [data-chart-name]', 300); await app.typeKeys('First'); await app.key('Tab'); await app.typeKeys('41'); await sleep(1500); },
    picture: async () => {
      await figures();
      const k = await ev(`(() => { const c = document.createElement('canvas'); c.width = 320; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#2C6E8F'; g.fillRect(0, 0, 320, 200); return c.toDataURL('image/png').split(',')[1]; })()`);
      const file = path.join(DIR, 'p.png'); fs.writeFileSync(file, Buffer.from(k, 'base64'));
      await setFiles('[data-figure-file]', [file]);
      await until(`document.querySelector('${ED}').textContent.includes('file:')`, 'the picture line', 15000); await sleep(1500);
    },
  };

  await app.emulateDpr(1, 1366, 900);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await until("typeof window.wrizoCreateProject === 'function'", 'the seams');
  await ev("const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('offline')) : real(u, o)); null");

  for (const [n, kind] of [['FU1', 'table'], ['FU2', 'chart'], ['FU3', 'picture']]) {
    const id = `fu-${kind}`;
    await open(id);
    await caretAt(0, true); await make[kind]();
    const g = await geo(id), text = await stored(id);
    const under = g.figs.length > 0 && g.figs[0] >= g.inkLow - 2, kept = text.startsWith(WORDS + '\n\n\n');
    if (n !== 'FU1') { ok(`${n}: a ${kind === 'chart' ? 'Chart' : 'Picture'} made at the end of her words goes under the drawing`, under && kept, { g, text }); continue; }
    await caretAt(0, true); await app.keyCombo('z'); await sleep(900);
    const back = await stored(id);
    ok('FU1: a Table made at the end of her words goes under the drawing, and Ctrl+Z takes the table and the room together', under && kept && back.replace(/\n+$/, '') === WORDS && back.split('\n').length <= 3, { g, text, back });
  }

  await open('fu-mid');
  await caretAt(0, false); await make.table();
  const mid = await stored('fu-mid');
  ok('FU4: made in the middle of her words, a figure is put there with no room added', mid.startsWith('The boat came in before light, and nobody on the quay would say what was in it.\n\n```figure:table') && !/\n{4}/.test(mid), mid);

  const fileOf = async (way) => {
    await ev("window.__blobs = []; if (!window.__kept) { window.__kept = 1; const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; HTMLAnchorElement.prototype.click = function () {}; } null");
    if (!(await ev("!!document.querySelector('[data-export-window]')"))) { await app.keyCombo('e', { shift: true }); await until("!!document.querySelector('[data-export-window] [data-export-way=\"docx\"]')", 'the window', 20000); await sleep(900); }
    await press(`[data-export-way="${way}"] .wz-export-pick`, 1800);
    await press('[data-export-go]', 3000);
    await until('window.__blobs.length > 0', way + ' file', 30000);
    const b64 = await ev("(async () => { const b = window.__blobs.at(-1); if (!b) return ''; const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); })()");
    return Buffer.from(b64 ?? '', 'base64');
  };
  const word = async () => (unzip(await fileOf('docx'))['word/document.xml']?.toString('utf8') ?? '');

  await open('fu-file');
  await caretAt(0, true); await make.table(); await sleep(1500);
  let xml = await word();
  const at = { words: xml.indexOf('counted'), ink: xml.indexOf('<wp:inline '), table: xml.indexOf('<w:tbl>'), behind: xml.includes('behindDoc="1"') };
  ok('FU5: in Word the drawing stands between her words and the table, behind neither', at.words > 0 && at.ink > at.words && at.table > at.ink && !at.behind, at);
  await ev("document.querySelector('[data-export-close]')?.click(); null"); await sleep(600);

  await open('fu-under', `${WORDS}\n\n\`\`\`figure:table Cargo\n| Port | Tons |\n| --- | --- |\n| Hull | 12 |\n\`\`\``);
  await caretAt(0, true); await app.key('Enter'); await sleep(300); await make.chart(); await sleep(1200);
  xml = await word();
  const web = (await fileOf('html')).toString('utf8');
  const w = { table: xml.indexOf('<w:tbl>'), ink: xml.indexOf('<wp:inline '), chart: xml.indexOf('<wp:inline ', xml.indexOf('<wp:inline ') + 5), drawings: (xml.match(/<wp:inline /g) ?? []).length };
  const h = { table: web.indexOf('<table'), ink: web.indexOf('alt="Her drawing"'), chart: web.indexOf('<svg', web.indexOf('<table')) };
  ok('FU6: a drawing under a table, then a figure after it: the order in Word and the web page is table, drawing, figure', w.drawings === 2 && w.table > 0 && w.ink > w.table && w.chart > w.ink && h.table > 0 && h.ink > h.table && h.chart > h.ink, { w, h });
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFIGURE-UNDER-DRAWING VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFIGURE-UNDER-DRAWING VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
