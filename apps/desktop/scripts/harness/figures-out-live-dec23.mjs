// SCRIPT, Figures tip 7, LIVE (Fable, Dec 23, 7:35 pm): a Page with a picture, a table, a chart and a picture whose file is not here, read in Publish and sent out every way. Machina, 1366.
// The picture is a real one, drawn in the page and held on the device by the app's own file store; the files are the very bytes the app hands the browser.
//   FL1 Publish's reading page: the picture drawn, a real table, the chart's drawing, a line for the missing picture, and no line of a block's own writing
//   FL2 Word: two images (the picture and the chart), one table, each caption's number in order, the missing picture's line
//   FL3 PDF: two images in the file, and the Export window's page shows one
//   FL4 Web page: the picture inside the file, the chart's drawing, a table, the figure rules
//   FL5 Markdown and plain text: the picture named by its Description, the table and the chart's numbers as tables
//   FL6 the reading page in Arbor, Flux and Nomad: every figure drawn, the chart on white paper, the table's words readable on their sheet
// Run: node scripts/harness/figures-out-live-dec23.mjs (from apps/desktop, after the web build)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['FL1', 'FL2', 'FL3', 'FL4', 'FL5', 'FL6'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const GONE = 'This picture isn’t on this device.';

/** A stored zip's files, by name. */
function unzip(b) {
  const out = {};
  for (let at = 0; at + 30 <= b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out[b.slice(at + 30, at + 30 + n).toString()] = b.slice(at + 30 + n + x, at + 30 + n + x + size).toString('utf8');
    at += 30 + n + x + size;
  }
  return out;
}

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 600) => { const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoFiles && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };

  await app.emulateDpr(1, 1366, 768);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  await ev("window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1#/'); null");
  await fresh();
  // no file server answers here: her picture stays on the device, as it does when she has no connection (the stub stands until the page is gone; nothing reloads after this)
  await ev("const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('offline')) : real(u, o)); null");
  const added = await ev(`(async () => { const k = document.createElement('canvas'); k.width = 640; k.height = 400; const g = k.getContext('2d'); g.fillStyle = '#2C6E8F'; g.fillRect(0, 0, 640, 400); g.fillStyle = '#E8C547'; g.fillRect(60, 250, 520, 90);
    const blob = await new Promise((r) => k.toBlob(r, 'image/png')); return window.wrizoFiles.addFile(new File([blob], 'harbour.png', { type: 'image/png' })); })()`);
  const ref = added && added.ok ? added.ref : null;
  const id = ref ? ref.replace(/^file:/, '') : 'none';
  const PAGE = ['Opening words about the harbour.', `![The harbour](file:${id}){w=640 h=400 alt=A%20harbour%20at%20dawn}`,
    '```figure:table Cargo landed\n| Port | Tons |\n| --- | --- |\n| Hull | 12 |\n| Leith | 140 |\n```', '```figure:chart bars Boats counted\nMay | 12\nJune | 40\n```', '![Gone](file:zzzzzzzzzzzz12){w=400 h=300}', 'Closing words.'].join('\n\n');
  const page = `fo-${Date.now().toString(36)}`;
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Salt Road'); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'paper', styleGuide: 'apa' } });
    W.wrizoCreateJournalPage({ id: ${J(page)}, text: ${J(PAGE)}, projectId: p.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-01T00:00:00.000Z' });
    localStorage.setItem('wrizo-mode-page-' + ${J(page)}, 'drafting'); W.wrizoFlushNow(); return null; })()`);
  await ev(`location.hash = '#/page/${page}'; null`);
  await until("!!document.querySelector('.reorg-top .desk-mode-strip [data-mode-key=\"publish\"]') && !document.querySelector('.wz-splash')", 'the page', 60000);
  await sleep(1200);
  await ev(`window.__dl = []; window.__blobs = []; HTMLAnchorElement.prototype.click = function () { window.__dl.push(this.download); };
    const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; null`);

  await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]', 900);
  await until("(() => { const i = document.querySelector('[data-reorg-pub] .reorg-pub-words img'); return !!i && i.complete && i.naturalWidth > 0; })()", 'the picture on the reading page');
  await sleep(600);
  const sheet = await ev(`(() => { const w = document.querySelector('[data-reorg-pub] .reorg-pub-words'); if (!w) return null; const t = w.innerText;
    return { rows: w.querySelectorAll('figure.wz-fig table tr').length, svg: w.querySelectorAll('figure.wz-fig svg').length, img: [...w.querySelectorAll('figure.wz-fig img')].map((i) => i.naturalWidth), gone: t.includes(${J(GONE)}), raw: /figure:|\\]\\(file:|\\| --- \\|/.test(t), text: t.slice(0, 500) }; })()`);
  await frame('figures-publish-machina-1366');
  await ev("document.querySelector('[data-reorg-pub] .reorg-pub-words figure svg')?.closest('figure').scrollIntoView({ block: 'start' }); null"); await sleep(300);
  await frame('figures-publish-chart-machina-1366');
  ok('FL1 the reading page draws every figure', !!ref && added.waiting === true && !!sheet && sheet.rows === 3 && sheet.svg === 1 && J(sheet.img) === J([640]) && sheet.gone && !sheet.raw, { added, sheet });

  await press('[data-pub-window]', 900);
  /** Press a way's own arrow and give back what it wrote, as bytes. */
  const out = async (way, type) => {
    await ev('window.__blobs.length = 0; window.__dl.length = 0; null');
    await press(`[data-export-quick="${way}"]`, 400);
    await until(`window.__blobs.some((b) => b.type.startsWith(${J(type)}))`, `${way} written`, 30000);
    const got = await ev(`(async () => { const b = window.__blobs.filter((x) => x.type.startsWith(${J(type)})).pop(); if (!b) return null; const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return { name: window.__dl[window.__dl.length - 1], data: btoa(s) }; })()`);
    return got ? { name: got.name, bytes: Buffer.from(got.data, 'base64') } : null;
  };

  const word = await out('docx', 'application/vnd');
  const z = word ? unzip(word.bytes) : {};
  const x = z['word/document.xml'] ?? '';
  const said = [...x.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((m) => m[1]);
  ok('FL2 Word: two images, one table, the numbers in order, the missing picture a line',
    'word/media/image1.jpeg' in z && 'word/media/image2.jpeg' in z && !('word/media/image3.jpeg' in z) && (x.match(/<w:tbl>/g) ?? []).length === 1 && (x.match(/<w:drawing>/g) ?? []).length === 2
    && J(said.filter((s) => /^(Figure|Table) \d+$/.test(s))) === J(['Figure 1', 'Table 1', 'Figure 2', 'Figure 3']) && said.includes(GONE) && !x.includes('figure:'), { name: word?.name, parts: Object.keys(z), said });

  const pdf = await out('pdf', 'application/pdf');
  await sleep(600);
  const raw = pdf ? pdf.bytes.toString('latin1') : '';
  const seen = await ev("document.querySelectorAll('[data-export-window] [data-export-sheet=\"pdf\"] image').length");
  await frame('figures-window-pdf-machina-1366');
  await press('[data-export-pager] button:last-child', 600);
  await frame('figures-window-pdf-p2-machina-1366');
  ok('FL3 PDF: two images, and the window shows the page with one', (raw.match(/\/Subtype \/Image/g) ?? []).length === 2 && seen >= 1, { name: pdf?.name, images: (raw.match(/\/Subtype \/Image/g) ?? []).length, seen });

  const web = await out('html', 'text/html');
  const h = web ? web.bytes.toString('utf8') : '';
  ok('FL4 the web page holds the picture, the chart, the table and their rules',
    (h.match(/data:image\/jpeg;base64,/g) ?? []).length === 1 && (h.match(/<svg/g) ?? []).length === 1 && (h.match(/<table>/g) ?? []).length === 1 && h.includes('figure.wz-fig{') && h.includes(GONE) && !h.includes('data-fig-file') && !h.includes('figure:'), { name: web?.name, head: h.slice(0, 200), length: h.length });

  const md = await out('md', 'text/markdown'), txt = await out('txt', 'text/plain');
  const m = md ? md.bytes.toString('utf8') : '', t = txt ? txt.bytes.toString('utf8') : '';
  ok('FL5 Markdown and plain text: the picture named, the tables as tables',
    m.includes('[Picture: A harbour at dawn]') && m.includes('| Port | Tons |') && m.includes('| Leith | 140 |') && m.includes('| June | 40 |') && !m.includes('```') && !m.includes('](file:')
    && t.includes('[Picture: A harbour at dawn]') && /Leith\s+140/.test(t) && !t.includes('figure:') && !t.includes('](file:'), { m, t: t.slice(0, 300) });

  await press('[data-export-close]', 500);
  const themes = [];
  for (const theme of ['plateau', 'flux', 'nomad']) {
    await ev(`window.wrizoTheme.set(${J(theme)}); null`); await sleep(900);
    if (!(await ev("!!document.querySelector('[data-reorg-pub] .reorg-pub-words')"))) await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]', 900);
    await until("!!document.querySelector('[data-reorg-pub] .reorg-pub-words figure svg')", `${theme} reading page`);
    await ev("document.querySelector('[data-reorg-pub] .reorg-pub-words figure table')?.closest('figure').scrollIntoView({ block: 'start' }); null"); await sleep(600);
    themes.push(await ev(`(() => { const w = document.querySelector('[data-reorg-pub] .reorg-pub-words'); if (!w) return null;
      const rgb = (c) => (c.match(/[\\d.]+/g) || []).map(Number); const lum = (c) => { const [r, g, b] = rgb(c).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const td = w.querySelector('figure.wz-fig td'); let e = td, bg = null; while (e && !bg) { const c = getComputedStyle(e).backgroundColor, v = rgb(c); if (v.length === 3 || v[3] > 0.5) bg = c; e = e.parentElement; }
      const a = lum(getComputedStyle(td).color), b = lum(bg || 'rgb(255,255,255)');
      return { theme: document.documentElement.getAttribute('data-theme'), rows: w.querySelectorAll('figure.wz-fig table tr').length, paper: getComputedStyle(w.querySelector('figure.wz-fig svg')).backgroundColor,
        img: [...w.querySelectorAll('figure.wz-fig img')].map((i) => i.naturalWidth), ratio: Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 10) / 10, raw: /figure:|\\]\\(file:/.test(w.innerText) }; })()`));
    await frame(`figures-publish-${theme}-1366`);
  }
  ok('FL6 Arbor, Flux and Nomad: every figure drawn, the chart on white, the table readable',
    themes.length === 3 && themes.every((v, i) => v && v.theme === ['plateau', 'flux', 'nomad'][i] && v.rows === 3 && v.paper === 'rgb(255, 255, 255)' && J(v.img) === J([640]) && v.ratio >= 4.5 && !v.raw), themes);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1400)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const all = checks.length === NAMES.length;
console.log(passed === checks.length && all ? `\nFIGURES-OUT-LIVE VERIFY: PASS (${checks.length} checks)` : `\nFIGURES-OUT-LIVE VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
process.exit(passed === checks.length && all ? 0 : 1);
